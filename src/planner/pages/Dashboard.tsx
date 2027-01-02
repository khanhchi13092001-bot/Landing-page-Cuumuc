import { useState, type ReactNode } from 'react';
import { AlertTriangle, ArrowRight, Pencil } from 'lucide-react';
import { addDays, diffDays, fmt, fmtMonth, today } from '../lib/dates';
import { byWho, dosesGiven, examsDone, progressOf } from '../lib/progress';
import { useStore } from '../lib/store';
import { VAX_LABEL } from '../lib/text';
import { checkDoses, checkLiveSpacing, liveWindow, ttcCheck, hpvTtcCheck } from '../lib/vaccineRules';
import { VACCINES } from '../content/vaccines';
import type { Person, Status, Task } from '../types';
import { TaskRow } from '../components/tasks';
import { H2, Note, ProgressBar, StatusIcon } from '../components/ui';

function Tile({ label, value, of, status, sub, href }: { label: string; value: ReactNode; of?: number; status?: Status; sub?: ReactNode; href: string }) {
  return <a href={href} className="card block p-4 transition-colors hover:border-teal-500"><span className="flex items-center gap-1.5 text-sm text-ink-2">{status && <StatusIcon status={status} />}{label}</span><span className="mt-1 block font-head text-3xl font-bold text-teal-950">{value}{of !== undefined && <span className="text-lg font-semibold text-ink-2">/{of}</span>}</span>{sub && <span className="mt-2 block">{sub}</span>}</a>;
}
const List = ({ tasks, empty }: { tasks: Task[]; empty: string }) => tasks.length ? <ul className="card px-3">{tasks.map((t) => <TaskRow key={t.id} task={t} compact />)}</ul> : <p className="card p-4 text-sm text-ink-2">{empty}</p>;

export default function Dashboard() {
  const s = useStore();
  const now = today();
  const p = progressOf(s.tasks), wife = progressOf(byWho(s.tasks, 'wife')), husband = progressOf(byWho(s.tasks, 'husband')), couple = progressOf(byWho(s.tasks, 'couple'));
  const open = s.tasks.filter((t) => t.status !== 'completed' && t.due).sort((a, b) => a.due.localeCompare(b.due));
  const late = open.filter((t) => t.due < now), soon = open.filter((t) => t.due >= now && t.due <= addDays(now, 30));
  const review = s.tasks.filter((t) => t.status === 'medical_review');
  const [allSoon, setAllSoon] = useState(false);
  const w = liveWindow(s.tasks), ttc = ttcCheck(s), hpv = s.pregnancy ? null : hpvTtcCheck(s);
  const issues = (['wife', 'husband'] as Person[]).flatMap((x) => [...VACCINES.flatMap((v) => checkDoses(s.tasks, x, v.id, now)), ...checkLiveSpacing(s.tasks, x)]);
  const sinceBackup = s.lastBackup ? diffDays(s.lastBackup, now) : null;
  const doses = s.tasks.filter((t) => t.dose), exams = s.tasks.filter((t) => t.category === 'exam');
  const Person = ({ who, name, age, history }: { who: Person; name: string; age: string; history: string }) => (
    <div className={`rounded-2xl p-4 ${who === 'wife' ? 'bg-lav-100' : 'bg-sky-100'}`}>
      <h3 className={`font-bold ${who === 'wife' ? 'text-lav-800' : 'text-sky-800'}`}>{name}{age && <span className="font-sans text-sm font-medium"> · {age}</span>}</h3>
      <p className="mt-1 text-sm leading-relaxed">{history}</p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">{(['hpv', 'mmr', 'varicella', 'hepb'] as const).map((id) => <div key={id} className="contents"><dt className="text-ink-2">{{ hpv: 'HPV', mmr: 'MMR', varicella: 'Thủy đậu', hepb: 'Viêm gan B' }[id]}</dt><dd className="font-medium">{VAX_LABEL[s.vaccines[who][id].state]}</dd></div>)}</dl>
    </div>
  );
  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 pb-12 sm:px-6 lg:px-8 lg:pt-8">
      <header className="overflow-hidden rounded-3xl bg-teal-800 px-5 py-7 text-white sm:px-8 sm:py-9">
        <h1 className="text-[1.6rem] leading-tight font-bold sm:text-4xl">PRECONCEPTION PLANNER 2027</h1>
        <p className="mt-1.5 text-lg text-teal-100" lang="en">Our Journey to Parenthood</p>
        <p className="text-sm text-teal-100/85" lang="en">Healthy Parents, Healthy Pregnancy, Happy Baby.</p>
        <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 text-sm">
          <div><dt className="text-teal-100/80">Bắt đầu chuẩn bị</dt><dd className="text-base font-semibold">{fmtMonth(s.profile.startMonth)}</dd></div>
          <div><dt className="text-teal-100/80">Dự kiến có thể thả bầu</dt><dd className="text-base font-semibold">{fmtMonth(s.profile.ttcMonth)}, nếu bác sĩ xác nhận</dd></div>
          <div className="max-w-md"><dt className="text-teal-100/80">Mục tiêu</dt><dd>{s.profile.goal}</dd></div>
        </dl>
      </header>

      <section aria-labelledby="tien-do" className="card mt-4 p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2"><h2 id="tien-do" className="font-bold text-teal-950">Tiến độ checklist</h2><p className="text-sm text-ink-2"><b className="text-ink">{p.pct}%</b> hoàn thành</p></div>
        <ProgressBar p={p} legend height={14} />
        <p className="mt-4 border-t border-line pt-3 text-sm leading-relaxed text-ink-2">Con số này chỉ đếm việc đã đánh dấu. Nó không cho biết hai bạn đã sẵn sàng mang thai về mặt y khoa; điều đó cần bác sĩ đánh giá.</p>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Tổng nhiệm vụ" value={p.total} href="#/checklist" />
        <Tile label="Hoàn thành" value={p.counts.completed} status="completed" href="#/checklist/completed" />
        <Tile label="Đang thực hiện" value={p.counts.in_progress} status="in_progress" href="#/checklist/in_progress" />
        <Tile label="Chưa bắt đầu" value={p.counts.not_started} status="not_started" href="#/checklist/not_started" />
        <Tile label="Mũi vaccine đã tiêm" value={dosesGiven(s)} of={doses.length} href="#/tiem-chung" />
        <Tile label="Lần khám hoàn thành" value={examsDone(s)} of={exams.length} href="#/kham" />
        <Tile label={`Tiến độ của ${s.profile.wifeName}`} value={`${wife.pct}%`} sub={<ProgressBar p={wife} height={6} />} href="#/checklist/wife" />
        <Tile label={`Tiến độ của ${s.profile.husbandName}`} value={`${husband.pct}%`} sub={<ProgressBar p={husband} height={6} />} href="#/checklist/husband" />
      </div>
      <p className="mt-2 text-sm text-ink-2">Việc làm chung: {couple.counts.completed}/{couple.total} hoàn thành. Cần bác sĩ đánh giá: {review.length} mục.</p>

      <div className="mt-4 space-y-2.5">
        {w && <Note kind="warn"><b>Thời gian tránh thai sau {w.name} {w.given ? '(đã tiêm' : '(dự kiến'} {fmt(w.last)}).</b> Ít nhất đến {fmt(w.min)} theo CDC; có loại cần đến {fmt(w.max)} theo hướng dẫn của Bộ Y tế và nhà sản xuất. Hỏi cơ sở tiêm mốc chính xác.</Note>}
        {hpv && <Note kind="warn">{hpv.text}</Note>}
        {ttc && <Note kind={ttc.level === 'error' ? 'error' : 'warn'}>{ttc.text}</Note>}
        {issues.map((i) => <Note key={i.text} kind={i.level === 'error' ? 'error' : 'warn'}>{i.text} <a className="link" href="#/tiem-chung">Kiểm tra lịch</a></Note>)}
        {(sinceBackup === null ? p.counts.completed > 0 : sinceBackup > 30) && <Note>{sinceBackup === null ? 'Bạn chưa sao lưu lần nào.' : `Bản sao lưu gần nhất cách đây ${sinceBackup} ngày.`} Dữ liệu chỉ nằm trên trình duyệt này. <a className="link" href="#/cai-dat">Sao lưu ngay</a></Note>}
      </div>

      <div className="grid gap-x-6 lg:grid-cols-2">
        <section><H2 aside={<a href="#/checklist" className="link text-sm">Toàn bộ checklist</a>}>30 ngày tới</H2>
          <List tasks={allSoon ? soon : soon.slice(0, 6)} empty="Không có việc nào đến hạn trong 30 ngày tới." />
          {soon.length > 6 && !allSoon && <button className="btn btn-soft mt-3" onClick={() => setAllSoon(true)}>Xem thêm {soon.length - 6} việc</button>}
        </section>
        <section>
          {late.length > 0 && <><H2>Quá ngày dự kiến</H2><List tasks={late} empty="" /></>}
          <H2><span className="inline-flex items-center gap-2"><AlertTriangle size={18} className="text-coral-600" aria-hidden />Cần hỏi bác sĩ</span></H2>
          <List tasks={review} empty="Không còn mục nào chờ bác sĩ đánh giá." />
        </section>
      </div>

      <H2 aside={<a href="#/cai-dat" className="link inline-flex items-center gap-1 text-sm"><Pencil size={13} />Sửa thông tin</a>}>Thông tin hai vợ chồng</H2>
      <div className="grid gap-3 md:grid-cols-2">
        <Person who="wife" name={s.profile.wifeName} age={s.profile.wifeAge} history={`${s.profile.wifeHistory} Chu kỳ: ${s.profile.cycleNote.toLowerCase()}.`} />
        <Person who="husband" name={s.profile.husbandName} age={s.profile.husbandAge} history={s.profile.husbandHistory} />
      </div>
      <a href="#/mindmap" className="card mt-4 flex items-center justify-between gap-4 p-5 transition-colors hover:border-teal-500"><span><b className="font-head text-teal-950">Mở mindmap</b><span className="mt-0.5 block text-sm text-ink-2">9 nhánh kiến thức, từ tiêm chủng đến ba tháng đầu thai kỳ.</span></span><ArrowRight className="shrink-0 text-teal-700" aria-hidden /></a>
    </div>
  );
}
