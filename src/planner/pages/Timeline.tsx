import { useState } from 'react';
import { ChevronDown, Pencil, Plus } from 'lucide-react';
import { MONTHS } from '../content/timeline';
import { addMonths, fmtMonth, monthOf, monthRange, today } from '../lib/dates';
import { progressOf } from '../lib/progress';
import { update, useStore } from '../lib/store';
import { hpvTtcCheck, ttcCheck } from '../lib/vaccineRules';
import type { Task, Who } from '../types';
import { blankTask, TaskEditor, TaskRow } from '../components/tasks';
import { Confirm, DraftInput, Note, notify, Page, ProgressBar, SourceList } from '../components/ui';

export default function Timeline() {
  const s = useStore();
  const now = monthOf(today());
  const months = monthRange(s.profile.startMonth, [s.profile.ttcMonth, ...s.tasks.filter((t) => t.due).map((t) => monthOf(t.due))].reduce((a, b) => (b > a ? b : a)));
  const [open, setOpen] = useState<Record<string, boolean>>({ [months.includes(now) ? now : months[0]]: true });
  const [adding, setAdding] = useState<Partial<Task> | null>(null);
  const [goal, setGoal] = useState('');
  const [shift, setShift] = useState(false);
  const [n, setN] = useState(1);
  const movable = s.tasks.filter((t) => t.status !== 'completed' && t.due);
  const ttc = ttcCheck(s), hpv = s.pregnancy ? null : hpvTtcCheck(s);
  const early = s.tasks.filter((t) => t.due && monthOf(t.due) < s.profile.startMonth);
  const doShift = () => {
    const before = { tasks: s.tasks, ttc: s.profile.ttcMonth };
    update((x) => { x.tasks.forEach((t) => { if (t.status !== 'completed' && t.due) t.due = addMonths(t.due, n); }); x.profile.ttcMonth = monthOf(addMonths(`${x.profile.ttcMonth}-01`, n)); });
    notify(`Đã lùi ${movable.length} nhiệm vụ thêm ${n} tháng`, { undo: () => update((x) => { const due = new Map(before.tasks.map((t) => [t.id, t.due])); x.tasks.forEach((t) => { if (due.has(t.id)) t.due = due.get(t.id)!; }); x.profile.ttcMonth = before.ttc; }) });
  };
  return (
    <Page title="Kế hoạch 6 tháng" en={`${fmtMonth(s.profile.startMonth)} – ${fmtMonth(s.profile.ttcMonth)}`} lead="Sáu tháng chuẩn bị, sau đó là mốc dự kiến. Ngày và mục tiêu đều sửa được; vaccine, khám và kết quả mới là thứ quyết định nhịp thật." actions={<button className="btn btn-soft" onClick={() => setShift(true)}>Lùi kế hoạch</button>}>
      <div className="card grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
        <label><span className="label">Tháng bắt đầu chuẩn bị</span><input type="month" className="field" value={s.profile.startMonth} max={s.profile.ttcMonth} onChange={(e) => { const v = e.target.value; if (v && v <= s.profile.ttcMonth) update((x) => { x.profile.startMonth = v; }); }} /></label>
        <label><span className="label">Tháng dự kiến có thể thả bầu</span><input type="month" className="field" value={s.profile.ttcMonth} min={s.profile.startMonth} onChange={(e) => { const v = e.target.value; if (v && v >= s.profile.startMonth) update((x) => { x.profile.ttcMonth = v; }); }} /></label>
        <p className="text-sm text-ink-2 sm:col-span-2">Mốc này là kế hoạch, không phải chỉ định. Checklist chưa xong không có nghĩa phải hoãn, và checklist xong không có nghĩa đã đủ điều kiện.</p>
      </div>
      {hpv && <div className="mt-3"><Note kind="warn">{hpv.text}</Note></div>}
      {ttc && <div className="mt-3"><Note kind={ttc.level === 'error' ? 'error' : 'warn'}>{ttc.text}</Note></div>}
      {early.length > 0 && <div className="mt-3"><Note>{early.length} nhiệm vụ có ngày trước tháng bắt đầu nên không hiện ở đây. <a className="link" href="#/checklist">Xem trong Checklist</a></Note></div>}
      <ol className="relative mt-6 space-y-3 before:absolute before:top-6 before:bottom-6 before:left-[19px] before:w-0.5 before:bg-line sm:before:left-[27px]">
        {months.map((m) => {
          const plan = MONTHS.find((x) => x.month === m), tasks = s.tasks.filter((t) => t.due && monthOf(t.due) === m).sort((a, b) => a.due.localeCompare(b.due)), p = progressOf(tasks), isOpen = !!open[m];
          const text = s.monthGoals[m] ?? plan?.goal ?? (m === s.profile.ttcMonth ? 'Mốc dự kiến có thể bắt đầu thả bầu, nếu bác sĩ xác nhận.' : 'Chưa đặt mục tiêu cho tháng này.');
          return (
            <li key={m} className="relative grid grid-cols-[40px_minmax(0,1fr)] gap-3 sm:grid-cols-[56px_minmax(0,1fr)] sm:gap-4">
              <div className={`z-10 mt-2 grid size-10 place-items-center rounded-full font-head font-bold sm:size-14 sm:text-lg ${m === s.profile.ttcMonth ? 'bg-lav-500 text-white' : m === now ? 'bg-teal-800 text-white' : 'border border-line bg-card text-teal-900'}`}>{m.slice(5)}</div>
              <section className="card min-w-0">
                <button className="flex w-full items-start gap-3 p-4 text-left sm:p-5" aria-expanded={isOpen} onClick={() => setOpen((o) => ({ ...o, [m]: !o[m] }))}>
                  <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><b className="font-head text-lg text-teal-950">Tháng {fmtMonth(m)}</b>{m === now && <span className="chip bg-teal-100 text-teal-900">Hiện tại</span>}{m === s.profile.ttcMonth && <span className="chip bg-lav-100 text-lav-800">Mốc dự kiến</span>}</span><span className="mt-1 block leading-relaxed">{text}</span>{tasks.length > 0 && <span className="mt-3 flex items-center gap-3"><span className="w-32"><ProgressBar p={p} height={6} /></span><span className="text-sm text-ink-2 tabular-nums">{p.counts.completed}/{p.total} việc</span></span>}</span>
                  <ChevronDown className={`mt-1 shrink-0 text-ink-2 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
                </button>
                {isOpen && <div className="border-t border-line px-4 pb-5 sm:px-5">
                  <div className="mt-4">{goal === m ? <div><DraftInput area aria-label="Mục tiêu tháng" value={text} onSave={(v) => update((x) => { if (v.trim() && v !== plan?.goal) x.monthGoals[m] = v.trim(); else delete x.monthGoals[m]; })} /><button className="btn btn-soft mt-2" onClick={() => setGoal('')}>Xong</button></div> : <button className="inline-flex min-h-8 items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline" onClick={() => setGoal(m)}><Pencil size={14} />Sửa mục tiêu tháng</button>}</div>
                  {plan && <><p className="mt-2 text-sm leading-relaxed text-ink-2">{plan.why}</p>
                    <dl className="mt-4 grid gap-3 rounded-xl bg-paper p-4 text-sm leading-relaxed sm:grid-cols-3"><div><dt className="font-semibold text-teal-900">Vaccine</dt><dd>{plan.vaccines}</dd></div><div><dt className="font-semibold text-teal-900">Vi chất</dt><dd>{plan.supplements}</dd></div><div><dt className="font-semibold text-teal-900">Xét nghiệm</dt><dd>{plan.labs}</dd></div></dl></>}
                  {([['wife', s.profile.wifeName, 'wife'], ['husband', s.profile.husbandName, 'husband'], ['couple', 'Cả hai', 'couple']] as [Who, string, 'wife' | 'husband' | 'couple'][]).map(([w, name, key]) => { const rows = tasks.filter((t) => t.who === w), hints = plan?.[key] ?? []; return (
                    <div key={w} className="mt-5"><div className="flex items-center justify-between gap-2 border-b border-line pb-1"><h3 className="font-bold text-teal-950">{name}</h3><button className="icon-btn" aria-label={`Thêm việc cho ${name} trong tháng ${fmtMonth(m)}`} onClick={() => setAdding({ who: w, due: `${m}-15` })}><Plus size={18} /></button></div>{rows.length ? <ul>{rows.map((t) => <TaskRow key={t.id} task={t} hideWho />)}</ul> : <p className="py-3 text-sm text-ink-2">{hints.length ? `Gợi ý: ${hints.join('; ')}.` : 'Không có việc nào trong tháng này.'}</p>}</div>); })}
                  {plan && <details className="mt-5"><summary className="text-sm font-medium text-teal-700">Nguồn của tháng này</summary><div className="mt-3"><SourceList ids={plan.src} /></div></details>}
                </div>}
              </section>
            </li>
          );
        })}
      </ol>
      {adding && <TaskEditor task={blankTask(adding)} onClose={() => setAdding(null)} />}
      {shift && <Confirm title="Lùi kế hoạch" action="Lùi kế hoạch" onConfirm={doShift} onClose={() => setShift(false)}><p>Dời {movable.length} nhiệm vụ chưa hoàn thành và mốc dự kiến thả bầu. Việc đã xong giữ nguyên ngày.</p><label className="mt-4 block max-w-40"><span className="label">Lùi thêm</span><select className="field" value={n} onChange={(e) => setN(+e.target.value)}>{[1, 2, 3, 4, 5, 6].map((x) => <option key={x} value={x}>{x} tháng</option>)}</select></label><p className="mt-4 text-ink-2">Axit folic nên bắt đầu sớm dù kế hoạch lùi lại. Sau khi dời, kiểm tra lại lịch vaccine ở trang Tiêm chủng.</p></Confirm>}
    </Page>
  );
}
