import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Circle, ExternalLink, Info, LoaderCircle, Stethoscope, X } from 'lucide-react';
import { SOURCES, type SourceId } from '../content/sources';
import type { Progress } from '../lib/progress';
import { STATUSES } from '../lib/progress';
import { EVIDENCE_LABEL, PRIORITY_LABEL, STATUS_LABEL, WHO_LABEL } from '../lib/text';
import type { Evidence, Priority, Status, Who } from '../types';

export const STATUS_ICON = { not_started: Circle, in_progress: LoaderCircle, completed: CheckCircle2, medical_review: Stethoscope } as const;
export const STATUS_COLOR: Record<Status, string> = { completed: 'var(--color-done)', in_progress: 'var(--color-doing)', medical_review: 'var(--color-review)', not_started: 'var(--color-todo)' };

export function StatusIcon({ status, size = 16 }: { status: Status; size?: number }) {
  const I = STATUS_ICON[status];
  return <I size={size} color={STATUS_COLOR[status]} aria-hidden className="shrink-0" />;
}
export function StatusBadge({ status }: { status: Status }) {
  return <span className="chip border border-line bg-white text-ink"><StatusIcon status={status} size={14} />{STATUS_LABEL[status][0]}</span>;
}
const WHO_CLASS: Record<Who, string> = { wife: 'bg-lav-100 text-lav-800', husband: 'bg-sky-100 text-sky-800', couple: 'bg-sage-100 text-sage-700' };
export const WhoBadge = ({ who }: { who: Who }) => <span className={`chip ${WHO_CLASS[who]}`}>{WHO_LABEL[who]}</span>;
const PRI_CLASS: Record<Priority, string> = { essential: 'bg-teal-800 text-white', recommended: 'bg-teal-100 text-teal-900', conditional: 'bg-amber-100 text-amber-800', medical: 'bg-coral-100 text-coral-800' };
export const PriorityBadge = ({ p }: { p: Priority }) => <span className={`chip ${PRI_CLASS[p]}`} title={PRIORITY_LABEL[p][1]}>{PRIORITY_LABEL[p][0]}</span>;
export const EvidenceBadge = ({ e }: { e: Evidence }) => <span className="chip border border-line bg-white text-ink-2" title={EVIDENCE_LABEL[e][1]}>Bằng chứng: {EVIDENCE_LABEL[e][0]}</span>;

export function Page({ title, en, lead, actions, children }: { title: string; en?: string; lead?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 lg:px-8 lg:pt-9">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl min-w-0">
          <h1 className="text-2xl font-bold text-teal-950 sm:text-3xl">{title}</h1>
          {en && <p className="mt-0.5 text-sm text-ink-2" lang="en">{en}</p>}
          {lead && <p className="mt-2 leading-relaxed text-ink-2">{lead}</p>}
        </div>
        {actions && <div className="no-print flex flex-wrap gap-2">{actions}</div>}
      </header>
      {children}
    </div>
  );
}
export const H2 = ({ children, aside }: { children: ReactNode; aside?: ReactNode }) => <div className="mt-9 mb-3 flex flex-wrap items-end justify-between gap-2"><h2 className="text-lg font-bold text-teal-950">{children}</h2>{aside}</div>;

export function Note({ kind = 'info', children }: { kind?: 'info' | 'warn' | 'error'; children: ReactNode }) {
  const I = kind === 'info' ? Info : AlertTriangle;
  const c = { info: 'border-teal-500/30 bg-teal-50', warn: 'border-amber-800/25 bg-amber-100', error: 'border-coral-600/40 bg-coral-50' }[kind];
  return <div role={kind === 'error' ? 'alert' : undefined} className={`flex gap-3 rounded-xl border p-3.5 text-sm leading-relaxed ${c}`}><I size={18} className={`mt-0.5 shrink-0 ${kind === 'info' ? 'text-teal-700' : kind === 'warn' ? 'text-amber-800' : 'text-coral-600'}`} aria-hidden /><div className="min-w-0">{children}</div></div>;
}

/** Thanh tiến độ 4 trạng thái; chú giải luôn kèm số và biểu tượng, không chỉ dựa vào màu. */
export function ProgressBar({ p, legend = false, height = 10 }: { p: Progress; legend?: boolean; height?: number }) {
  const label = STATUSES.map((s) => `${STATUS_LABEL[s][0]}: ${p.counts[s]}`).join(', ');
  return (
    <div>
      <div role="img" aria-label={label} className="flex gap-0.5 overflow-hidden rounded-full bg-paper-2" style={{ height }}>
        {p.total > 0 && STATUSES.map((s) => p.counts[s] > 0 && <span key={s} title={`${STATUS_LABEL[s][0]}: ${p.counts[s]}`} style={{ flexGrow: p.counts[s], flexBasis: 0, background: s === 'not_started' ? '#d8d1c3' : STATUS_COLOR[s] }} className="transition-[flex-grow] duration-500" />)}
      </div>
      {legend && <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">{STATUSES.map((s) => <li key={s} className="flex items-center gap-1.5"><StatusIcon status={s} /><span className="text-ink-2">{STATUS_LABEL[s][0]}</span><b className="tabular-nums">{p.counts[s]}</b></li>)}</ul>}
    </div>
  );
}

export function SourceList({ ids }: { ids: SourceId[] }) {
  const list = [...new Set(ids)].map((id) => ({ id, ...SOURCES[id] })).sort((a, b) => a.rank - b.rank);
  return (
    <ul className="space-y-2.5">
      {list.map((s) => (
        <li key={s.id} className="text-sm leading-snug">
          <a className="link break-words" href={s.url} target="_blank" rel="noopener noreferrer">{s.title} <ExternalLink size={12} className="inline" aria-label="mở trang mới" /></a>
          <div className="mt-0.5 text-xs text-ink-2">{s.org}{s.date ? ` · ${s.date}` : ' · chưa xác định ngày cập nhật'}</div>
        </li>
      ))}
    </ul>
  );
}

export function Modal({ title, onClose, children, variant = 'modal' }: { title: string; onClose: () => void; children: ReactNode; variant?: 'modal' | 'sheet' }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);
  return (
    <dialog ref={ref} className={variant} aria-label={title} onCancel={(e) => { if (e.target === ref.current) { e.preventDefault(); onClose(); } }} onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}>
      <div onMouseDown={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-card px-5 py-3">
          <h2 className="min-w-0 font-bold text-teal-950">{title}</h2>
          <button className="icon-btn -mr-2" onClick={onClose} aria-label="Đóng"><X size={20} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </dialog>
  );
}

export function Confirm({ title, children, action, onConfirm, onClose, danger }: { title: string; children: ReactNode; action: string; onConfirm: () => void; onClose: () => void; danger?: boolean }) {
  return <Modal title={title} onClose={onClose}><div className="text-sm leading-relaxed">{children}</div><div className="mt-5 flex flex-wrap justify-end gap-2"><button className="btn btn-soft" onClick={onClose}>Hủy</button><button className={`btn ${danger ? 'bg-coral-600 text-white hover:bg-coral-800' : 'btn-main'}`} onClick={() => { onConfirm(); onClose(); }}>{action}</button></div></Modal>;
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: [NoInfer<T>, string][]; onChange: (v: NoInfer<T>) => void; label: string }) {
  return <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap gap-1 rounded-xl border border-line bg-card p-1">{options.map(([v, t]) => <button key={v} aria-pressed={v === value} onClick={() => onChange(v)} className={`min-h-9 rounded-lg px-3 text-sm font-semibold transition-colors ${v === value ? 'bg-teal-800 text-white' : 'text-ink-2 hover:bg-teal-50'}`}>{t}</button>)}</div>;
}

// ---- Toast có hoàn tác
interface Toast { id: number; text: string; undo?: () => void; error?: boolean }
let toast: Toast | null = null;
const ls = new Set<() => void>();
let timer: ReturnType<typeof setTimeout>;
const show = (t: Toast | null) => { toast = t; ls.forEach((l) => l()); };
export function notify(text: string, o: { undo?: () => void; error?: boolean } = {}) {
  clearTimeout(timer); show({ id: Date.now(), text, ...o });
  timer = setTimeout(() => show(null), o.undo || o.error ? 8000 : 3500);
}
export function Toaster() {
  const t = useSyncExternalStore((l) => { ls.add(l); return () => { ls.delete(l); }; }, () => toast);
  return <div aria-live="polite" className="no-print pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 lg:bottom-6">{t && <div key={t.id} className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-xl px-4 py-3 text-sm text-white shadow-lg ${t.error ? 'bg-coral-800' : 'bg-teal-950'}`}><span>{t.text}</span>{t.undo && <button className="font-bold underline underline-offset-2" onClick={() => { t.undo!(); show(null); }}>Hoàn tác</button>}</div>}</div>;
}

/** Ô nhập giữ nháp, chỉ lưu khi rời ô – tránh ghi bộ nhớ theo từng phím. */
export function DraftInput({ value, onSave, area, ...rest }: { value: string; onSave: (v: string) => void; area?: boolean } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'onBlur'>) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const save = () => { if (v !== value) onSave(v); };
  if (area) return <textarea className="field min-h-20" value={v} placeholder={rest.placeholder} aria-label={rest['aria-label']} id={rest.id} onChange={(e) => setV(e.target.value)} onBlur={save} />;
  return <input {...rest} className={`field ${rest.className ?? ''}`} value={v} onChange={(e) => setV(e.target.value)} onBlur={save} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />;
}
