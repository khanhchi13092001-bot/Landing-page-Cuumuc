import { useRef, useState } from 'react';
import { CalendarDays, FileText, Paperclip, Pencil, Trash2 } from 'lucide-react';
import { NODES } from '../content/mindmap';
import { fmt, today } from '../lib/dates';
import { deleteFile, openFile, saveFile } from '../lib/files';
import { newId } from '../lib/normalize';
import { withExam, withStatus } from '../lib/progress';
import { setTask, update } from '../lib/store';
import { CATEGORY_LABEL, EXAM_LABEL, STATUS_LABEL, WHO_LABEL } from '../lib/text';
import type { Attachment, Category, ExamStatus, Status, Task, Who } from '../types';
import { Modal, notify, StatusIcon, WhoBadge } from './ui';

export const blankTask = (o: Partial<Task> = {}): Task => ({ id: '', title: '', desc: '', who: 'couple', category: 'prep', status: 'not_started', due: '', doneDate: '', note: '', files: [], ...o });
export const toggleTask = (t: Task) => setTask(t.id, (x) => withStatus(x, x.status === 'completed' ? 'not_started' : 'completed', today()));
export function removeTask(t: Task) {
  let index = 0;
  update((s) => { index = s.tasks.findIndex((x) => x.id === t.id); s.tasks = s.tasks.filter((x) => x.id !== t.id); });
  notify(`Đã xóa “${t.title}”`, { undo: () => update((s) => { s.tasks.splice(index, 0, t); }) });
}

export function StatusSelect({ task }: { task: Task }) {
  if (task.exam) return <select aria-label={`Trạng thái: ${task.title}`} className="field !w-auto !py-1.5" value={task.exam} onChange={(e) => setTask(task.id, (x) => withExam(x, e.target.value as ExamStatus, today()))}>{Object.entries(EXAM_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
  return <select aria-label={`Trạng thái: ${task.title}`} className="field !w-auto !py-1.5" value={task.status} onChange={(e) => setTask(task.id, (x) => withStatus(x, e.target.value as Status, today()))}>{Object.entries(STATUS_LABEL).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}</select>;
}

export function TaskRow({ task: t, compact, hideWho }: { task: Task; compact?: boolean; hideWho?: boolean }) {
  const [edit, setEdit] = useState(false);
  const late = t.status !== 'completed' && t.due && t.due < today();
  return (
    <li className="flex items-start gap-3 border-b border-line/70 px-1 py-3 last:border-0">
      <input type="checkbox" className="mt-0.5 size-5 shrink-0" checked={t.status === 'completed'} onChange={() => toggleTask(t)} aria-label={`Hoàn thành: ${t.title}`} />
      <div className="min-w-0 flex-1">
        <button className="text-left font-medium leading-snug hover:text-teal-700" onClick={() => setEdit(true)}><span className={t.status === 'completed' ? 'text-ink-2 line-through' : ''}>{t.title}</span></button>
        {!compact && t.desc && <p className="mt-0.5 text-sm leading-snug text-ink-2">{t.desc}</p>}
        {!compact && t.note && <p className="mt-1 rounded-lg bg-paper px-2.5 py-1.5 text-sm whitespace-pre-wrap">{t.note}</p>}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-2">
          {!hideWho && <WhoBadge who={t.who} />}
          {t.status !== 'completed' && <span className={`inline-flex items-center gap-1 ${compact ? '' : 'sm:hidden'}`}><StatusIcon status={t.status} size={13} />{t.exam ? EXAM_LABEL[t.exam] : STATUS_LABEL[t.status][0]}</span>}
          <span className={`inline-flex items-center gap-1 tabular-nums ${late ? 'font-semibold text-coral-800' : ''}`}><CalendarDays size={13} aria-hidden />{t.status === 'completed' ? `Xong ${fmt(t.doneDate)}` : t.due ? `${late ? 'Quá ngày dự kiến ' : ''}${fmt(t.due)}` : 'Chưa có ngày'}</span>
          {t.conditional && <span>Chỉ khi có chỉ định</span>}
          {t.files.length > 0 && <span className="inline-flex items-center gap-1"><Paperclip size={13} aria-hidden />{t.files.length}</span>}
        </div>
      </div>
      {!compact && <div className="hidden shrink-0 sm:block"><StatusSelect task={t} /></div>}
      <button className="icon-btn -my-1" onClick={() => setEdit(true)} aria-label={`Sửa: ${t.title}`}><Pencil size={16} /></button>
      {edit && <TaskEditor task={t} onClose={() => setEdit(false)} />}
    </li>
  );
}

export function FileField({ files, onChange }: { files: Attachment[]; onChange: (f: Attachment[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const add = async (list: FileList | null) => {
    const out: Attachment[] = [];
    for (const f of list ?? []) { try { out.push(await saveFile(f)); } catch (e) { notify(e instanceof Error && e.message ? e.message : 'Không lưu được tệp.', { error: true }); } }
    if (out.length) onChange([...files, ...out]);
    if (input.current) input.current.value = '';
  };
  return (
    <div>
      <ul className="mb-2 space-y-1">{files.map((f) => <li key={f.id} className="flex items-center gap-2 text-sm"><FileText size={15} className="shrink-0 text-ink-2" aria-hidden /><button type="button" className="link min-w-0 truncate" onClick={() => openFile(f).catch((e: Error) => notify(e.message, { error: true }))}>{f.name}</button><span className="shrink-0 text-xs text-ink-2">{Math.max(1, Math.round(f.size / 1024))} KB</span><button type="button" className="icon-btn !size-8 ml-auto" aria-label={`Gỡ ${f.name}`} onClick={() => onChange(files.filter((x) => x.id !== f.id))}><Trash2 size={14} /></button></li>)}</ul>
      <input ref={input} type="file" multiple accept="image/*,application/pdf" className="sr-only" id="file-input" tabIndex={-1} aria-hidden onChange={(e) => void add(e.target.files)} />
      <button type="button" className="btn btn-soft" onClick={() => input.current?.click()}><Paperclip size={16} />Đính kèm ảnh hoặc PDF</button>
      <p className="mt-1.5 text-xs text-ink-2">Tối đa 10 MB mỗi tệp, chỉ lưu trên thiết bị này.</p>
    </div>
  );
}

export function TaskEditor({ task, onClose }: { task: Task; onClose: () => void }) {
  const isNew = !task.id;
  const [t, setT] = useState(task);
  const [err, setErr] = useState('');
  const set = (p: Partial<Task>) => setT((x) => ({ ...x, ...p }));
  const save = () => {
    if (!t.title.trim()) { setErr('Hãy nhập tên nhiệm vụ.'); return; }
    if (t.status === 'completed' && t.doneDate > today()) { setErr('Ngày hoàn thành không thể ở tương lai.'); return; }
    const next = { ...t, title: t.title.trim(), id: t.id || newId('t') };
    update((s) => { if (isNew) s.tasks.push(next); else s.tasks = s.tasks.map((x) => (x.id === next.id ? next : x)); });
    task.files.filter((f) => !next.files.some((g) => g.id === f.id)).forEach((f) => void deleteFile(f.id).catch(() => undefined));
    notify(isNew ? 'Đã thêm nhiệm vụ' : 'Đã lưu thay đổi');
    onClose();
  };
  const locked = !!t.dose;
  const node = t.nodeId ? NODES.get(t.nodeId) : undefined;
  return (
    <Modal title={isNew ? 'Thêm nhiệm vụ' : 'Chi tiết nhiệm vụ'} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4">
        <label className="block"><span className="label">Tên nhiệm vụ</span><input className="field" value={t.title} onChange={(e) => set({ title: e.target.value })} autoFocus={isNew} /></label>
        <label className="block"><span className="label">Mô tả</span><textarea className="field min-h-16" value={t.desc} onChange={(e) => set({ desc: e.target.value })} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="label">Người thực hiện</span><select className="field" disabled={locked} value={t.who} onChange={(e) => set({ who: e.target.value as Who })}>{Object.entries(WHO_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label><span className="label">Nhóm</span><select className="field" disabled={locked} value={t.category} onChange={(e) => { const category = e.target.value as Category; set(withStatus({ ...t, category, exam: category === 'exam' || category === 'lab' ? t.exam ?? 'unbooked' : undefined }, t.status, today())); }}>{Object.entries(CATEGORY_LABEL).filter(([v]) => locked || v !== 'vaccine').map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label><span className="label">Ngày dự kiến</span><input type="date" className="field" value={t.due} onChange={(e) => set({ due: e.target.value })} /></label>
          <label><span className="label">Trạng thái</span>{t.exam
            ? <select className="field" value={t.exam} onChange={(e) => setT(withExam(t, e.target.value as ExamStatus, today()))}>{Object.entries(EXAM_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            : <select className="field" value={t.status} onChange={(e) => setT(withStatus(t, e.target.value as Status, today()))}>{Object.entries(STATUS_LABEL).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}</select>}</label>
          {t.status === 'completed' && <label><span className="label">{t.dose ? 'Ngày tiêm thực tế' : 'Ngày hoàn thành thực tế'}</span><input type="date" className="field" max={today()} value={t.doneDate} onChange={(e) => set({ doneDate: e.target.value })} /></label>}
        </div>
        <label className="block"><span className="label">Ghi chú</span><textarea className="field min-h-20" value={t.note} onChange={(e) => set({ note: e.target.value })} placeholder="Nơi khám, bác sĩ, số lô vaccine, câu hỏi cần hỏi…" /></label>
        <div><span className="label">Tài liệu đính kèm</span><FileField files={t.files} onChange={(files) => set({ files })} /></div>
        {node && <p className="text-sm">Kiến thức liên quan: <a className="link" href={`#/mindmap/${node.id}`} onClick={onClose}>{node.title}</a></p>}
        {err && <p role="alert" className="text-sm font-medium text-coral-800">{err}</p>}
        <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-4">
          {isNew ? <span /> : <button type="button" className="btn btn-danger" onClick={() => { onClose(); removeTask(task); }}><Trash2 size={16} />Xóa</button>}
          <div className="flex gap-2"><button type="button" className="btn btn-soft" onClick={onClose}>Hủy</button><button className="btn btn-main">{isNew ? 'Thêm nhiệm vụ' : 'Lưu'}</button></div>
        </div>
      </form>
    </Modal>
  );
}
