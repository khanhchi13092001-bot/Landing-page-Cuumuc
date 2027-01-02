import { useMemo, useState } from 'react';
import { Plus, Printer } from 'lucide-react';
import { fmtMonth, monthOf } from '../lib/dates';
import { progressOf, STATUSES } from '../lib/progress';
import { useStore } from '../lib/store';
import { CATEGORY_LABEL, fold, STATUS_LABEL } from '../lib/text';
import type { Category, Status, Who } from '../types';
import { blankTask, TaskEditor, TaskRow } from '../components/tasks';
import { Page, ProgressBar, Segmented } from '../components/ui';

export default function Checklist({ param }: { param: string }) {
  const { tasks, profile } = useStore();
  const [who, setWho] = useState<'all' | Who>(['wife', 'husband', 'couple'].includes(param) ? (param as Who) : 'all');
  const [status, setStatus] = useState<'' | Status>(STATUSES.includes(param as Status) ? (param as Status) : '');
  const [month, setMonth] = useState('');
  const [cat, setCat] = useState<'' | Category>('');
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const months = useMemo(() => [...new Set(tasks.filter((t) => t.due).map((t) => monthOf(t.due)))].sort(), [tasks]);
  const list = tasks.filter((t) => (who === 'all' || t.who === who) && (!status || t.status === status) && (!month || (month === 'none' ? !t.due : monthOf(t.due) === month)) && (!cat || t.category === cat) && (!q.trim() || fold(`${t.title} ${t.desc} ${t.note}`).includes(fold(q.trim()))))
    .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
  const groups: [Who, string][] = [['wife', `Checklist của ${profile.wifeName}`], ['husband', `Checklist của ${profile.husbandName}`], ['couple', 'Checklist của hai vợ chồng']];
  const filtered = status || month || cat || q || who !== 'all';
  return (
    <Page title="Checklist" lead="Bấm vào tên nhiệm vụ để đổi ngày, ghi chú hoặc đính kèm giấy tờ. Mọi thay đổi cập nhật ngay ở Tổng quan và mindmap." actions={<><button className="btn btn-soft" onClick={() => window.print()}><Printer size={16} />In</button><button className="btn btn-main" onClick={() => setAdding(true)}><Plus size={17} />Thêm nhiệm vụ</button></>}>
      <div className="no-print space-y-3">
        <Segmented label="Lọc theo người" value={who} onChange={setWho} options={[['all', 'Tất cả'], ['wife', 'Vợ'], ['husband', 'Chồng'], ['couple', 'Cả hai']]} />
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          <input type="search" className="field" placeholder="Tìm nhiệm vụ…" aria-label="Tìm nhiệm vụ" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="field" aria-label="Lọc theo tháng" value={month} onChange={(e) => setMonth(e.target.value)}><option value="">Mọi tháng</option>{months.map((m) => <option key={m} value={m}>Tháng {fmtMonth(m)}</option>)}<option value="none">Chưa có ngày</option></select>
          <select className="field" aria-label="Lọc theo trạng thái" value={status} onChange={(e) => setStatus(e.target.value as Status)}><option value="">Mọi trạng thái</option>{STATUSES.map((x) => <option key={x} value={x}>{STATUS_LABEL[x][0]}</option>)}</select>
          <select className="field" aria-label="Lọc theo nhóm" value={cat} onChange={(e) => setCat(e.target.value as Category)}><option value="">Mọi nhóm</option>{Object.entries(CATEGORY_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </div>
        {filtered && <p className="text-sm text-ink-2" aria-live="polite">Đang hiện {list.length}/{tasks.length} nhiệm vụ. <button className="link" onClick={() => { setWho('all'); setStatus(''); setMonth(''); setCat(''); setQ(''); }}>Bỏ lọc</button></p>}
      </div>
      {groups.filter(([w]) => who === 'all' || who === w).map(([w, title]) => {
        const rows = list.filter((t) => t.who === w), p = progressOf(tasks.filter((t) => t.who === w));
        if (!rows.length && filtered) return null;
        return <section key={w} className="card mt-5 p-4 sm:p-5"><div className="mb-3 flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-lg font-bold text-teal-950">{title}</h2><span className="text-sm text-ink-2 tabular-nums">{p.counts.completed}/{p.total} hoàn thành</span></div><ProgressBar p={p} height={7} />{rows.length ? <ul className="mt-2">{rows.map((t) => <TaskRow key={t.id} task={t} hideWho />)}</ul> : <p className="mt-4 text-sm text-ink-2">Chưa có nhiệm vụ nào. Bấm “Thêm nhiệm vụ” để bắt đầu.</p>}</section>;
      })}
      {filtered && !list.length && <p className="card mt-5 p-6 text-center text-ink-2">Không có nhiệm vụ nào khớp bộ lọc.</p>}
      {adding && <TaskEditor task={blankTask({ who: who === 'all' ? 'couple' : who, due: month && month !== 'none' ? `${month}-15` : '' })} onClose={() => setAdding(false)} />}
    </Page>
  );
}
