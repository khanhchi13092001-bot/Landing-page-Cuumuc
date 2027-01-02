import { useState, type ReactNode } from 'react';
import { AlertTriangle, ChevronRight, Pencil, Plus, RotateCcw, X } from 'lucide-react';
import { NODES, pathOf } from '../content/mindmap';
import { fmt, today } from '../lib/dates';
import { update, useStore } from '../lib/store';
import { BASIS_LABEL, PRIORITY_LABEL, VAX_LABEL, WHO_LABEL } from '../lib/text';
import { nodeTasks, progressOf } from '../lib/progress';
import { LABS } from '../content/labs';
import { blankTask, TaskEditor, TaskRow } from './tasks';
import { DraftInput, EvidenceBadge, PriorityBadge, ProgressBar, SourceList, WhoBadge } from './ui';

const LAB_IDS = new Set(LABS.map((l) => l.id));
const Section = ({ title, children }: { title: string; children: ReactNode }) => <section className="border-t border-line py-4"><h3 className="mb-1.5 text-sm font-bold text-teal-900">{title}</h3><div className="text-[15px] leading-relaxed">{children}</div></section>;

/** Nội dung chi tiết của một node, dùng chung cho cột phải (desktop) và bottom sheet (mobile). */
export function DetailPanel({ id, onSelect, onClose }: { id: string; onSelect: (id: string) => void; onClose?: () => void }) {
  const s = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const n = NODES.get(id);
  if (!n) return <p className="p-5">Không tìm thấy nội dung này. Hãy chọn một mục khác trên bản đồ.</p>;
  const path = pathOf(id).slice(1, -1);
  const own = s.tasks.filter((t) => t.nodeId === id);
  const all = nodeTasks(s.tasks, id);
  const edit = s.nodeEdits[id];
  const vax = n.vaccine && s.vaccines[n.vaccine.person][n.vaccine.id];
  const isNutrient = n.dose !== undefined;
  const isLab = id.startsWith('b1.labs.') && LAB_IDS.has(id.split('.').at(-1)!);
  return (
    <article className="px-5 pb-8" aria-label={n.title}>
      <div className="flex items-start justify-between gap-2 pt-4">
        <nav aria-label="Vị trí" className="flex min-w-0 flex-wrap items-center gap-1 pt-2 text-xs text-ink-2">{path.map((p, i) => <span key={p.id} className="inline-flex items-center gap-1"><button className="hover:text-teal-700 hover:underline" onClick={() => onSelect(p.id)}>{p.title}</button>{i < path.length - 1 && <ChevronRight size={12} aria-hidden />}</span>)}</nav>
        {onClose && <button className="icon-btn -mr-2" aria-label="Đóng chi tiết" onClick={onClose}><X size={20} /></button>}
      </div>
      <h2 className="mt-1 text-xl font-bold text-teal-950">{n.title}</h2>
      {n.en && <p className="text-sm text-ink-2">{n.en}</p>}
      <div className="mt-3 flex flex-wrap gap-1.5"><WhoBadge who={n.who} /><PriorityBadge p={n.priority} /><EvidenceBadge e={n.evidence} /></div>
      {(n.alert || n.basis === 'confirm') && <p className="mt-3 flex gap-2 rounded-xl bg-coral-100 p-3 text-sm font-medium text-coral-800"><AlertTriangle size={17} className="mt-0.5 shrink-0" aria-hidden />{n.basis === 'confirm' ? 'Cần bác sĩ xác nhận trước khi làm theo.' : 'Nội dung có cảnh báo y tế – đọc kỹ phần lưu ý.'}</p>}
      {vax && <p className="mt-3 rounded-xl bg-paper p-3 text-sm">Tình trạng của {WHO_LABEL[n.vaccine!.person].toLowerCase()}: <b>{VAX_LABEL[vax.state]}</b>. <a href="#/tiem-chung" className="link">Cập nhật</a></p>}

      <section className="py-4">
        <div className="mb-1.5 flex items-center justify-between gap-2"><h3 className="text-sm font-bold text-teal-900">Giải thích</h3>{editing === null && <button className="inline-flex min-h-8 items-center gap-1 text-xs font-medium text-ink-2 hover:text-teal-700" onClick={() => setEditing(edit?.explain ?? n.explain.join('\n\n'))}><Pencil size={13} />Sửa nội dung</button>}</div>
        {editing !== null ? (
          <div><textarea aria-label="Nội dung giải thích" className="field min-h-44" value={editing} onChange={(e) => setEditing(e.target.value)} /><p className="mt-1.5 text-xs text-ink-2">Bản sửa chỉ lưu trên thiết bị của bạn và được đánh dấu là nội dung tự chỉnh.</p><div className="mt-2 flex gap-2"><button className="btn btn-main" disabled={!editing.trim()} onClick={() => { update((x) => { x.nodeEdits[id] = { explain: editing.trim(), at: today() }; }); setEditing(null); }}>Lưu</button><button className="btn btn-soft" onClick={() => setEditing(null)}>Hủy</button></div></div>
        ) : (
          <div className="space-y-2.5 text-[15px] leading-relaxed">{(edit ? edit.explain.split(/\n{2,}/) : n.explain).map((p, i) => <p key={i} className="whitespace-pre-wrap">{p}</p>)}{edit && <p className="flex flex-wrap items-center gap-2 rounded-lg bg-amber-100 px-3 py-2 text-xs text-amber-800">Bạn đã tự sửa ngày {fmt(edit.at)}; phần này không còn theo nguồn bên dưới.<button className="inline-flex items-center gap-1 font-semibold underline" onClick={() => update((x) => { delete x.nodeEdits[id]; })}><RotateCcw size={12} />Khôi phục bản gốc</button></p>}</div>
        )}
      </section>

      {n.table && <section className="border-t border-line py-4"><dl className="divide-y divide-line/70 rounded-xl bg-paper px-3.5">{n.table.map(([a, b]) => <div key={a} className="py-2.5"><dt className="text-xs font-semibold text-ink-2">{a}</dt><dd className="mt-0.5 text-[15px] leading-relaxed">{b}</dd></div>)}</dl></section>}
      {n.children && <Section title="Nội dung con"><ul className="-mx-2">{n.children.map((c) => <li key={c.id}><button onClick={() => onSelect(c.id)} className="flex min-h-10 w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-teal-50"><span className="flex-1">{c.title}</span>{c.alert && <AlertTriangle size={14} className="text-coral-600" aria-label="Có cảnh báo y tế" />}<ChevronRight size={16} className="text-ink-2" aria-hidden /></button></li>)}</ul></Section>}
      {n.why && <Section title={isNutrient && n.who === 'husband' ? 'Bằng chứng nói gì?' : isNutrient ? 'Có cần thực hiện không?' : 'Tại sao cần thực hiện?'}>{n.why}</Section>}
      <Section title="Ai thực hiện, khi nào, mức ưu tiên">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5"><dt className="text-ink-2">Ai</dt><dd>{WHO_LABEL[n.who]}</dd>{n.when && <><dt className="text-ink-2">Khi nào</dt><dd>{n.when}</dd></>}<dt className="text-ink-2">Ưu tiên</dt><dd>{PRIORITY_LABEL[n.priority][0]} – {PRIORITY_LABEL[n.priority][1].toLowerCase()}</dd><dt className="text-ink-2">Loại</dt><dd>{BASIS_LABEL[n.basis]}</dd></dl>
      </Section>
      {n.dose && <Section title="Liều lượng">{n.dose}</Section>}
      {n.avoid && <Section title={isNutrient ? 'Khi nào không nên tự bổ sung' : isLab ? 'Khi nào không cần làm' : 'Không nên'}>{n.avoid}</Section>}
      {n.risks && <Section title="Tác dụng phụ và rủi ro">{n.risks}</Section>}
      {n.steps && <Section title="Các bước thực hiện"><ul className="space-y-1">{n.steps.map((st, i) => { const key = `${id}#${i}`; return <li key={key}><label className="flex min-h-8 items-start gap-2.5 py-0.5"><input type="checkbox" className="mt-1 size-4 shrink-0" checked={!!s.gates[key]} onChange={(e) => update((x) => { if (e.target.checked) x.gates[key] = true; else delete x.gates[key]; })} /><span className={s.gates[key] ? 'text-ink-2 line-through' : ''}>{st}</span></label></li>; })}</ul></Section>}
      {id !== 'root' && <Section title="Trong checklist của bạn">
        {n.children && all.length > 0 && <div className="mb-3"><ProgressBar p={progressOf(all)} /><p className="mt-1.5 text-sm text-ink-2">{progressOf(all).counts.completed}/{all.length} nhiệm vụ của nhánh này đã hoàn thành.</p></div>}
        {own.length > 0 && <ul>{own.map((t) => <TaskRow key={t.id} task={t} compact />)}</ul>}
        {own.length === 0 && !n.children && <p className="text-sm text-ink-2">Chưa có nhiệm vụ nào gắn với mục này.</p>}
        {!n.vaccine && <button className="btn btn-soft mt-3" onClick={() => setAdding(true)}><Plus size={16} />Thêm vào checklist</button>}
      </Section>}
      <Section title="Ghi chú riêng"><DraftInput area value={s.nodeNotes[id] ?? ''} aria-label="Ghi chú riêng" placeholder="Câu hỏi cho bác sĩ, điều cần nhớ…" onSave={(v) => update((x) => { if (v.trim()) x.nodeNotes[id] = v; else delete x.nodeNotes[id]; })} /></Section>
      <Section title="Nguồn tài liệu y khoa"><SourceList ids={n.sources} /><p className="mt-3 text-xs text-ink-2">Kiểm tra thông tin lần cuối: {fmt(n.verified)}</p></Section>
      {adding && <TaskEditor task={blankTask({ title: n.title, desc: n.when ?? '', who: n.who, nodeId: id, category: isLab ? 'lab' : isNutrient ? 'supplement' : 'prep', ...(isLab ? { exam: 'unbooked' as const } : {}), status: n.priority === 'medical' ? 'medical_review' : 'not_started', ...(isLab && n.priority === 'medical' ? { exam: 'review' as const } : {}) })} onClose={() => setAdding(false)} />}
    </article>
  );
}
