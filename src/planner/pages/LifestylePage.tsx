import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, fmt, today, weekStart } from '../lib/dates';
import { useStore } from '../lib/store';
import type { DayLog, Person } from '../types';
import { setLog, Water } from '../components/DayLog';
import { DraftInput, H2, Note, Page, Segmented, SourceList } from '../components/ui';

const HABITS: [string, string, string][] = [['smoke', 'Không thuốc lá, không vape', 'Cả khói thuốc thụ động'], ['alcohol', 'Không rượu bia', 'Hoặc giữ ở mức đã thống nhất'], ['meds', 'Không tự ý dùng thuốc mới', 'Gồm thuốc nam và thực phẩm chức năng'], ['fixed', 'Ngủ và dậy đúng giờ', 'Lệch không quá 1 giờ'], ['heat', 'Tránh nhiệt cao kéo dài', 'Chồng: xông hơi, bồn nước nóng, laptop trên đùi'], ['relax', 'Có ít nhất 15 phút thư giãn', 'Thở, đi dạo, trò chuyện không bàn kế hoạch']];
const avg = (v: (number | undefined)[]) => { const n = v.filter((x): x is number => x !== undefined); return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null; };
const vi = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 1 });

function Scale({ value, onChange, label, ends }: { value?: number; onChange: (v: number | undefined) => void; label: string; ends: [string, string] }) {
  return <fieldset><legend className="label">{label}</legend><div className="flex gap-1.5">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-pressed={value === n} aria-label={`${label}: ${n} trên 5`} onClick={() => onChange(value === n ? undefined : n)} className={`h-10 flex-1 rounded-lg border font-semibold ${value === n ? 'border-teal-800 bg-teal-800 text-white' : 'border-line bg-white hover:border-teal-500'}`}>{n}</button>)}</div><div className="mt-1 flex justify-between text-xs text-ink-2"><span>{ends[0]}</span><span>{ends[1]}</span></div></fieldset>;
}

export default function LifestylePage() {
  const s = useStore();
  const [who, setWho] = useState<Person>('wife');
  const [day, setDay] = useState(today());
  const l: DayLog = s.logs[who][day] ?? { habits: {}, supplements: {} };
  const set = (p: Partial<DayLog>) => setLog(who, day, (x) => { Object.assign(x, p); });
  const number = (v: string, max: number) => { const n = parseFloat(v.replace(',', '.')); return Number.isFinite(n) && n >= 0 && n <= max ? n : undefined; };
  const start = weekStart(day), days = Array.from({ length: 7 }, (_, i) => addDays(start, i)), logs = days.map((d) => s.logs[who][d]);
  const move = logs.reduce((a, x) => a + (x?.moveMinutes ?? 0), 0), strength = logs.filter((x) => x?.strength).length, sleep = avg(logs.map((x) => x?.sleepHours)), quality = avg(logs.map((x) => x?.sleepQuality)), stress = avg(logs.map((x) => x?.stress));
  const max = Math.max(10, ...logs.map((x) => x?.sleepHours ?? 0));
  return (
    <Page title="Lối sống" en="Daily and weekly check-in" lead="Mỗi ngày một phút. Bỏ trống ngày nào cũng không sao; xem xu hướng cả tuần.">
      <div className="flex flex-wrap items-center justify-between gap-3"><Segmented label="Chọn người" value={who} onChange={setWho} options={[['wife', s.profile.wifeName], ['husband', s.profile.husbandName]]} /><div className="flex items-center gap-1"><button className="icon-btn" aria-label="Ngày trước" onClick={() => setDay(addDays(day, -1))}><ChevronLeft size={20} /></button><input type="date" aria-label="Ngày ghi" className="field !w-auto" max={today()} value={day} onChange={(e) => { if (e.target.value && e.target.value <= today()) setDay(e.target.value); }} /><button className="icon-btn" aria-label="Ngày sau" disabled={day >= today()} onClick={() => setDay(addDays(day, 1))}><ChevronRight size={20} /></button></div></div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card space-y-5 p-5"><h2 className="font-bold text-teal-950">{day === today() ? 'Hôm nay' : fmt(day)}</h2>
          <div className="grid gap-4 sm:grid-cols-2"><label><span className="label">Ngủ đêm qua (giờ)</span><DraftInput key={`s${who}${day}`} inputMode="decimal" value={l.sleepHours === undefined ? '' : vi(l.sleepHours)} onSave={(v) => set({ sleepHours: number(v, 24) })} /></label><label><span className="label">Vận động (phút)</span><DraftInput key={`m${who}${day}`} inputMode="numeric" value={l.moveMinutes === undefined ? '' : String(l.moveMinutes)} onSave={(v) => set({ moveMinutes: number(v, 1440) })} /></label></div>
          <Scale label="Chất lượng giấc ngủ" ends={['Rất kém', 'Rất tốt']} value={l.sleepQuality} onChange={(sleepQuality) => set({ sleepQuality })} />
          <Scale label="Mức căng thẳng" ends={['Thoải mái', 'Rất căng']} value={l.stress} onChange={(x) => set({ stress: x })} />
          <label className="flex items-center gap-3"><input type="checkbox" className="size-5" checked={!!l.strength} onChange={(e) => set({ strength: e.target.checked })} />Có tập sức mạnh</label>
          <div><span className="label">Nước uống</span><Water person={who} day={day} /></div>
        </section>
        <section className="card p-5"><h2 className="mb-2 font-bold text-teal-950">Thói quen trong ngày</h2><ul>{HABITS.filter(([id]) => id !== 'heat' || who === 'husband').map(([id, title, sub]) => <li key={id} className="border-b border-line/70 last:border-0"><label className="flex items-start gap-3 py-3"><input type="checkbox" className="mt-0.5 size-5 shrink-0" checked={!!l.habits[id]} onChange={(e) => setLog(who, day, (x) => { x.habits[id] = e.target.checked; })} /><span><span className="font-medium">{title}</span><span className="block text-sm text-ink-2">{sub}</span></span></label></li>)}</ul></section>
      </div>
      <H2>Tuần {fmt(days[0]).slice(0, 5)} – {fmt(days[6])}</H2>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <figure className="card p-5"><figcaption className="mb-4 text-sm font-semibold">Giờ ngủ mỗi đêm, vạch ngang là mốc 7 giờ của CDC</figcaption><div className="relative mt-6 flex h-40 items-end gap-2"><div data-goal className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-ink-2/60" style={{ bottom: `${(7 / max) * 100}%` }} />{logs.map((x, i) => <div key={days[i]} className="flex h-full flex-1 flex-col items-center justify-end" title={`${fmt(days[i])}: ${x?.sleepHours === undefined ? 'chưa ghi' : `${vi(x.sleepHours)} giờ`}`}><div data-bar className="relative w-full max-w-8 rounded-t bg-teal-500" style={{ height: `${((x?.sleepHours ?? 0) / max) * 100}%` }}>{x?.sleepHours !== undefined && <span className="absolute bottom-full left-1/2 z-20 -translate-x-1/2 bg-card px-0.5 text-xs font-semibold tabular-nums">{vi(x.sleepHours)}</span>}</div></div>)}</div><div className="mt-2 flex gap-2 border-t border-line pt-1.5 text-xs text-ink-2">{days.map((d, i) => <span key={d} className={`flex-1 text-center ${d === day ? 'font-bold text-teal-800' : ''}`}>{i === 6 ? 'CN' : `T${i + 2}`}</span>)}</div></figure>
        <dl className="card divide-y divide-line px-5">{([['Vận động', `${move} phút`, 'WHO: từ 150 phút cường độ vừa'], ['Tập sức mạnh', `${strength} ngày`, 'WHO: từ 2 ngày'], ['Ngủ trung bình', sleep === null ? 'Chưa ghi' : `${vi(sleep)} giờ`, 'CDC: từ 7 giờ cho người lớn'], ['Chất lượng ngủ', quality === null ? 'Chưa ghi' : `${vi(quality)}/5`, 'Tự đánh giá'], ['Căng thẳng', stress === null ? 'Chưa ghi' : `${vi(stress)}/5`, 'Tự đánh giá']] as const).map(([a, b, c]) => <div key={a} className="flex items-baseline justify-between gap-3 py-3"><dt>{a}<span className="block text-xs text-ink-2">{c}</span></dt><dd className="font-head font-bold whitespace-nowrap">{b}</dd></div>)}</dl>
      </div>
      <div className="mt-4"><Note>Buồn bã, lo âu hoặc mất ngủ kéo dài trên 2 tuần và ảnh hưởng sinh hoạt: hãy gặp chuyên gia tâm lý hoặc bác sĩ. Nếu có ý nghĩ tự làm hại bản thân, gọi 115 hoặc đến bệnh viện gần nhất.</Note></div>
      <details className="mt-6"><summary className="font-medium text-teal-700">Nguồn</summary><div className="mt-3"><SourceList ids={['whoActivity', 'cdcSleep', 'asrmTobacco', 'acogPre']} /></div></details>
    </Page>
  );
}
