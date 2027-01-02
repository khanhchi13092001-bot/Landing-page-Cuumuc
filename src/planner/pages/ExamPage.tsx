import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { LABS, type Lab } from '../content/labs';
import { fmt, today } from '../lib/dates';
import { deleteFile } from '../lib/files';
import { newId } from '../lib/normalize';
import { update, useStore } from '../lib/store';
import type { LabResult, Person } from '../types';
import { blankTask, FileField, TaskEditor, TaskRow } from '../components/tasks';
import { H2, Modal, Note, notify, Page, PriorityBadge, Segmented, SourceList, WhoBadge } from '../components/ui';

function ResultEditor({ value, onClose }: { value: LabResult; onClose: () => void }) {
  const s = useStore();
  const isNew = !value.id;
  const [r, setR] = useState(value);
  const [err, setErr] = useState('');
  const set = (p: Partial<LabResult>) => setR((x) => ({ ...x, ...p }));
  const save = () => {
    if (!r.test.trim() || !r.value.trim()) { setErr('Hãy nhập tên xét nghiệm và kết quả.'); return; }
    if (r.date > today()) { setErr('Ngày xét nghiệm không thể ở tương lai.'); return; }
    const next = { ...r, id: r.id || newId('l') };
    update((x) => { if (isNew) x.labs.push(next); else x.labs = x.labs.map((l) => (l.id === next.id ? next : l)); });
    value.files.filter((f) => !next.files.some((g) => g.id === f.id)).forEach((f) => void deleteFile(f.id).catch(() => undefined));
    notify('Đã lưu kết quả'); onClose();
  };
  return (
    <Modal title={isNew ? 'Nhập kết quả xét nghiệm' : 'Sửa kết quả'} onClose={onClose}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="label">Của ai</span><select className="field" value={r.person} onChange={(e) => set({ person: e.target.value as Person })}><option value="wife">{s.profile.wifeName}</option><option value="husband">{s.profile.husbandName}</option></select></label>
          <label><span className="label">Ngày lấy mẫu</span><input type="date" className="field" max={today()} value={r.date} onChange={(e) => set({ date: e.target.value })} /></label>
          <label className="sm:col-span-2"><span className="label">Tên xét nghiệm</span><input className="field" list="lab-names" value={r.test} onChange={(e) => set({ test: e.target.value })} /><datalist id="lab-names">{LABS.map((l) => <option key={l.id} value={l.name} />)}</datalist></label>
          <label><span className="label">Kết quả</span><input className="field" value={r.value} onChange={(e) => set({ value: e.target.value })} placeholder="Ví dụ: 12,8 hoặc Âm tính" /></label>
          <label><span className="label">Đơn vị</span><input className="field" value={r.unit} onChange={(e) => set({ unit: e.target.value })} placeholder="g/dL" /></label>
          <label className="sm:col-span-2"><span className="label">Khoảng tham chiếu in trên phiếu</span><input className="field" value={r.range} onChange={(e) => set({ range: e.target.value })} /></label>
        </div>
        <label className="flex items-start gap-3"><input type="checkbox" className="mt-0.5 size-5" checked={r.review} onChange={(e) => set({ review: e.target.checked })} /><span>Cần hỏi bác sĩ về kết quả này</span></label>
        <label className="block"><span className="label">Ghi chú</span><textarea className="field min-h-16" value={r.note} onChange={(e) => set({ note: e.target.value })} /></label>
        <FileField files={r.files} onChange={(files) => set({ files })} />
        {err && <p role="alert" className="text-sm font-medium text-coral-800">{err}</p>}
        <div className="flex justify-between gap-2 border-t border-line pt-4">{isNew ? <span /> : <button type="button" className="btn btn-danger" onClick={() => { update((x) => { x.labs = x.labs.filter((l) => l.id !== value.id); }); notify('Đã xóa kết quả', { undo: () => update((x) => { x.labs.push(value); }) }); onClose(); }}>Xóa</button>}<div className="flex gap-2"><button type="button" className="btn btn-soft" onClick={onClose}>Hủy</button><button className="btn btn-main">Lưu kết quả</button></div></div>
      </form>
    </Modal>
  );
}
const GROUP: [Lab['group'], string, string][] = [['basic', 'Xét nghiệm cơ bản', 'Bác sĩ chọn mục phù hợp với từng người.'], ['immunity', 'Kiểm tra miễn dịch', 'Giúp quyết định về vaccine, không bắt buộc nếu đã có giấy tờ tiêm.'], ['conditional', 'Chỉ khi có chỉ định', 'Không cần cho người khỏe mạnh, chưa từng khó có thai.']];
const blank: LabResult = { id: '', person: 'wife', test: '', value: '', unit: '', range: '', date: '', note: '', review: false, files: [] };

export default function ExamPage() {
  const s = useStore();
  const [who, setWho] = useState<'all' | Person>('all');
  const [result, setResult] = useState<LabResult | null>(null);
  const [adding, setAdding] = useState<Lab | 'exam' | null>(null);
  const has = (w: string) => who === 'all' || w === who || w === 'couple';
  const tasks = (c: string) => s.tasks.filter((t) => t.category === c && has(t.who)).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
  const labs = s.labs.filter((l) => who === 'all' || l.person === who).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <Page title="Khám sức khỏe" en="Health check-up" lead="Theo dõi lịch khám, xét nghiệm và lưu kết quả. Danh mục bên dưới để trao đổi với bác sĩ, không phải danh sách bắt buộc." actions={<><button className="btn btn-soft" onClick={() => setAdding('exam')}><Plus size={16} />Thêm lịch khám</button><button className="btn btn-main" onClick={() => setResult({ ...blank, person: who === 'husband' ? 'husband' : 'wife', date: today() })}><Plus size={16} />Nhập kết quả</button></>}>
      <Segmented label="Chọn người" value={who} onChange={setWho} options={[['all', 'Cả hai'], ['wife', s.profile.wifeName], ['husband', s.profile.husbandName]]} />
      <div className="grid gap-x-6 lg:grid-cols-2">{([['exam', 'Lịch khám'], ['lab', 'Xét nghiệm đang theo dõi']] as const).map(([c, title]) => <section key={c}><H2>{title}</H2>{tasks(c).length ? <ul className="card px-3">{tasks(c).map((t) => <TaskRow key={t.id} task={t} />)}</ul> : <p className="card p-4 text-sm text-ink-2">Chưa có mục nào.</p>}</section>)}</div>
      <H2>Kết quả của hai bạn</H2>
      <Note>Ứng dụng chỉ lưu lại, không đánh giá cao hay thấp. Khoảng tham chiếu khác nhau giữa các phòng xét nghiệm; bác sĩ là người đọc kết quả.</Note>
      {labs.length ? <ul className="card mt-3 divide-y divide-line">{labs.map((l) => <li key={l.id} className="flex items-start gap-3 p-4"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><b>{l.test}</b><WhoBadge who={l.person} />{l.review && <span className="chip bg-coral-100 text-coral-800">Cần hỏi bác sĩ</span>}</div><p className="mt-1"><span className="text-lg font-semibold">{l.value}</span> {l.unit}{l.range && <span className="text-sm text-ink-2"> · tham chiếu {l.range}</span>}</p><p className="text-sm text-ink-2">{fmt(l.date)}{l.files.length > 0 && ` · ${l.files.length} tệp`}{l.note && ` · ${l.note}`}</p></div><button className="icon-btn" aria-label={`Sửa kết quả ${l.test}`} onClick={() => setResult(l)}><Pencil size={16} /></button></li>)}</ul> : <p className="mt-3 text-sm text-ink-2">Chưa có kết quả nào được nhập.</p>}
      {GROUP.map(([g, title, lead]) => { const list = LABS.filter((l) => l.group === g && has(l.who)); return list.length > 0 && <section key={g}><H2>{title}</H2><p className="-mt-2 mb-3 text-sm text-ink-2">{lead}</p><div className="card divide-y divide-line">{list.map((l) => <details key={l.id} className="group px-4 sm:px-5"><summary className="flex min-h-14 flex-wrap items-center gap-2 py-3"><span className="font-semibold text-teal-950">{l.name}</span><span className="text-sm text-ink-2">{l.en}</span><span className="ml-auto flex gap-1.5"><WhoBadge who={l.who} /><PriorityBadge p={l.priority} /></span></summary><dl className="space-y-2.5 pb-4 text-[15px] leading-relaxed">{([['Mục đích', l.purpose], ['Ý nghĩa', l.meaning], ['Khi nào cần', l.when], ['Khi nào không cần làm thường quy', l.notRoutine], ['Cần trao đổi với bác sĩ khi', l.discuss]] as const).map(([a, b]) => <div key={a}><dt className="text-sm font-semibold text-teal-900">{a}</dt><dd>{b}</dd></div>)}</dl><SourceList ids={l.src} /><button className="btn btn-soft my-4" onClick={() => setAdding(l)}><Plus size={16} />Theo dõi xét nghiệm này</button></details>)}</div></section>; })}
      {result && <ResultEditor value={result} onClose={() => setResult(null)} />}
      {adding && <TaskEditor task={adding === 'exam' ? blankTask({ who: who === 'all' ? 'couple' : who, category: 'exam', exam: 'unbooked' }) : blankTask({ title: adding.name, desc: adding.purpose, who: adding.who, category: 'lab', exam: 'unbooked', conditional: adding.group === 'conditional', nodeId: `b1.labs.${adding.id}` })} onClose={() => setAdding(null)} />}
    </Page>
  );
}
