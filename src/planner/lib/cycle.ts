import type { Cycle } from '../types';
import { addDays, diffDays, isDate } from './dates';

export const LUTEAL = 14;
export interface CycleStats {
  lengths: number[]; avg: number | null; min: number | null; max: number | null;
  next: string | null; ovulation: string | null; windowStart: string | null; windowEnd: string | null;
  /** Biên rộng khi chu kỳ dao động. */
  wideStart: string | null; wideEnd: string | null;
  source: 'data' | 'typical' | null; flags: string[];
}

export function cycleStats(cycles: Cycle[], typical: number | null): CycleStats {
  const sorted = cycles.filter((c) => isDate(c.start)).sort((a, b) => a.start.localeCompare(b.start));
  const all = sorted.slice(1).map((c, i) => diffDays(sorted[i].start, c.start)).filter((n) => n > 0);
  // Khoảng > 90 ngày nhiều khả năng do quên ghi, không đưa vào trung bình nhưng vẫn cảnh báo.
  const lengths = all.filter((n) => n <= 90).slice(-6);
  const avg = lengths.length ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length) : null;
  const len = avg ?? typical;
  const last = sorted.at(-1)?.start ?? null;
  const flags: string[] = [];
  if (all.some((n) => n > 90)) flags.push('Có khoảng cách trên 90 ngày giữa hai kỳ kinh. Nếu không phải do quên ghi, hãy đi khám.');
  if (lengths.some((n) => n < 25 || n > 35)) flags.push('Có chu kỳ dưới 25 hoặc trên 35 ngày. ASRM xem đây là lý do nên trao đổi sớm với bác sĩ.');
  if (lengths.length > 1 && Math.max(...lengths) - Math.min(...lengths) > 9) flags.push('Độ dài chu kỳ dao động nhiều, ước tính rụng trứng kém tin cậy.');
  if (sorted.some((c) => isDate(c.end) && diffDays(c.start, c.end) + 1 > 8)) flags.push('Có kỳ kinh kéo dài trên 8 ngày. Nên trao đổi với bác sĩ.');
  const next = last && len ? addDays(last, len) : null;
  const ovulation = next ? addDays(next, -LUTEAL) : null;
  const min = lengths.length ? Math.min(...lengths) : null, max = lengths.length ? Math.max(...lengths) : null;
  return {
    lengths, avg, min, max, next, ovulation, flags, source: avg ? 'data' : typical ? 'typical' : null,
    windowStart: ovulation && addDays(ovulation, -5), windowEnd: ovulation,
    wideStart: last && min ? addDays(last, min - LUTEAL - 5) : null,
    wideEnd: last && max ? addDays(last, max - LUTEAL) : null,
  };
}
