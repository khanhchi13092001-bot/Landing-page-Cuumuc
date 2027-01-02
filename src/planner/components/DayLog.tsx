import { Minus, Plus } from 'lucide-react';
import { update, useStore } from '../lib/store';
import type { DayLog, Person } from '../types';
import { DraftInput } from './ui';

export const setLog = (p: Person, day: string, fn: (l: DayLog) => void) => update((s) => { fn((s.logs[p][day] ??= { habits: {}, supplements: {} })); });

/** Đếm nước dùng chung cho trang Dinh dưỡng và Lối sống. Mục tiêu do người dùng đặt. */
export function Water({ person, day }: { person: Person; day: string }) {
  const s = useStore();
  const ml = s.logs[person][day]?.waterMl ?? 0, goal = s.waterGoal[person];
  const add = (n: number) => setLog(person, day, (l) => { l.waterMl = Math.max(0, (l.waterMl ?? 0) + n); });
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2"><button className="icon-btn border border-line" aria-label="Bớt 250 ml" disabled={!ml} onClick={() => add(-250)}><Minus size={17} /></button><span className="min-w-28 text-center"><b className="font-head text-xl tabular-nums">{ml.toLocaleString('vi-VN')}</b>{goal ? <span className="text-ink-2"> / {goal.toLocaleString('vi-VN')}</span> : ''} ml</span><button className="icon-btn border border-line" aria-label="Thêm 250 ml" onClick={() => add(250)}><Plus size={17} /></button></div>
      {goal ? <div className="mt-2.5 h-2 max-w-xs overflow-hidden rounded-full bg-paper-2"><div className="h-full rounded-full bg-sky-500 transition-[width]" style={{ width: `${Math.min(100, (ml / goal) * 100)}%` }} /></div> : null}
      <label className="mt-3 flex items-center gap-2 text-sm text-ink-2">Mục tiêu riêng (ml)<DraftInput className="!w-24 !py-1.5" inputMode="numeric" value={goal ? String(goal) : ''} onSave={(v) => update((x) => { const n = parseInt(v.replace(/\D/g, ''), 10); x.waterGoal[person] = n >= 250 && n <= 6000 ? n : null; })} /></label>
    </div>
  );
}
