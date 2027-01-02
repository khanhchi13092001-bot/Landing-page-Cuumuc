import type { AppState, Person, Task, VaccineId } from '../types';
import { HPV_D1_D3_MONTHS, HPV_MOH_WAIT, LIVE_SPACING_DAYS, LIVE_WAIT, vaccine, VACCINES } from '../content/vaccines';
import { addDays, addMonths, diffDays, fmt, isDate } from './dates';

/** Ngày dùng để tính: ngày tiêm thực tế nếu có, nếu không là ngày dự kiến. */
export const doseDate = (t: Task) => (t.status === 'completed' && isDate(t.doneDate) ? t.doneDate : t.due);
export const isGiven = (t: Task) => t.status === 'completed' && isDate(t.doneDate);

export function dosesOf(tasks: Task[], person: Person, id: VaccineId): Task[] {
  return tasks.filter((t) => t.dose?.vaccine === id && t.who === person).sort((a, b) => a.dose!.n - b.dose!.n);
}

export interface Issue { level: 'error' | 'warn'; text: string }

/** Kiểm tra khoảng cách tối thiểu. Chỉ cảnh báo để người dùng hỏi lại cơ sở tiêm. */
export function checkDoses(tasks: Task[], person: Person, id: VaccineId, now: string): Issue[] {
  const v = vaccine(id);
  const doses = dosesOf(tasks, person, id);
  const issues: Issue[] = [];
  doses.forEach((d, i) => {
    const date = doseDate(d);
    if (isGiven(d) && d.doneDate > now) issues.push({ level: 'error', text: `Mũi ${d.dose!.n}: ngày tiêm thực tế ${fmt(d.doneDate)} nằm trong tương lai.` });
    if (d.status === 'completed' && !isDate(d.doneDate)) issues.push({ level: 'warn', text: `Mũi ${d.dose!.n}: đã đánh dấu hoàn thành nhưng thiếu ngày tiêm.` });
    const prev = doses[i - 1];
    if (!prev || !isDate(date) || !isDate(doseDate(prev))) return;
    if (!isGiven(prev) && isGiven(d)) issues.push({ level: 'warn', text: `Mũi ${d.dose!.n} đã ghi nhận nhưng mũi ${prev.dose!.n} chưa.` });
    const gap = diffDays(doseDate(prev), date);
    const min = v.minGap[i - 1];
    if (gap < 0) issues.push({ level: 'error', text: `Mũi ${d.dose!.n} có ngày trước mũi ${prev.dose!.n}.` });
    else if (min && gap < min) issues.push({ level: 'error', text: `Mũi ${prev.dose!.n} và mũi ${d.dose!.n} cách nhau ${gap} ngày, ngắn hơn khoảng tối thiểu ${min} ngày. Hỏi cơ sở tiêm.` });
  });
  if (id === 'hpv' && doses.length >= 3 && isDate(doseDate(doses[0])) && isDate(doseDate(doses[2]))) {
    const min = addMonths(doseDate(doses[0]), HPV_D1_D3_MONTHS);
    if (doseDate(doses[2]) < min) issues.push({ level: 'error', text: `Mũi 3 phải cách mũi 1 ít nhất ${HPV_D1_D3_MONTHS} tháng (từ ${fmt(min)}).` });
  }
  return issues;
}

/** Hai vaccine sống khác loại: cùng ngày hoặc cách nhau ≥ 28 ngày. */
export function checkLiveSpacing(tasks: Task[], person: Person): Issue[] {
  const live = VACCINES.filter((v) => v.live).flatMap((v) => dosesOf(tasks, person, v.id).map((t) => ({ v, t, d: doseDate(t) }))).filter((x) => isDate(x.d));
  const out: Issue[] = [];
  live.forEach((a, i) => live.slice(i + 1).forEach((b) => {
    if (a.v.id === b.v.id) return;
    const gap = Math.abs(diffDays(a.d, b.d));
    if (gap > 0 && gap < LIVE_SPACING_DAYS) out.push({ level: 'error', text: `${a.v.name} (${fmt(a.d)}) và ${b.v.name} (${fmt(b.d)}) là hai vaccine sống: tiêm cùng ngày hoặc cách nhau ít nhất ${LIVE_SPACING_DAYS} ngày.` });
  }));
  return out;
}

export interface LiveWindow { last: string; name: string; given: boolean; min: string; max: string }

/** Khoảng tránh thai tính từ mũi vaccine sống CUỐI của người vợ. null nếu không có mũi nào. */
export function liveWindow(tasks: Task[]): LiveWindow | null {
  const live = VACCINES.filter((v) => v.live).flatMap((v) => dosesOf(tasks, 'wife', v.id).map((t) => ({ name: v.name, d: doseDate(t), given: isGiven(t) }))).filter((x) => isDate(x.d));
  if (!live.length) return null;
  const last = live.reduce((a, b) => (b.d >= a.d ? b : a));
  return { last: last.d, name: last.name, given: last.given, min: addMonths(last.d, LIVE_WAIT.minMonths), max: addMonths(last.d, LIVE_WAIT.maxMonths) };
}

/** So mốc thả bầu dự kiến với khoảng tránh thai. Không bao giờ trả về “đủ điều kiện”. */
export function ttcCheck(state: Pick<AppState, 'tasks' | 'profile'>): Issue | null {
  const w = liveWindow(state.tasks);
  const ttc = `${state.profile.ttcMonth}-01`;
  if (!w || !isDate(ttc)) return null;
  if (ttc < w.min) return { level: 'error', text: `Mốc dự kiến thả bầu sớm hơn 1 tháng sau mũi ${w.name} (${fmt(w.last)}). Cần lùi ít nhất đến ${fmt(w.min)} và hỏi bác sĩ.` };
  if (ttc < w.max) return { level: 'warn', text: `Mốc dự kiến thả bầu cách mũi ${w.name} trên 1 tháng nhưng chưa đủ 3 tháng (${fmt(w.max)}). Hỏi cơ sở tiêm thời gian áp dụng cho loại vaccine đã tiêm.` };
  return null;
}

/** HPV của người vợ: CDC không nêu khoảng chờ, Bộ Y tế nêu 1–3 tháng. Luôn chỉ là cảnh báo để hỏi bác sĩ. */
export function hpvTtcCheck(state: Pick<AppState, 'tasks' | 'profile'>): Issue | null {
  const last = dosesOf(state.tasks, 'wife', 'hpv').map(doseDate).filter(isDate).sort().at(-1);
  const ttc = `${state.profile.ttcMonth}-01`;
  if (!last || !isDate(ttc)) return null;
  const min = addMonths(last, HPV_MOH_WAIT.minMonths), max = addMonths(last, HPV_MOH_WAIT.maxMonths);
  if (ttc >= max) return null;
  return { level: 'warn', text: `Mũi HPV cuối của người vợ (${fmt(last)}) cách mốc dự kiến thả bầu chưa đủ ${ttc < min ? '1 tháng' : '3 tháng'}. Bộ Y tế (QĐ 1139/2026) khuyên tiêm HPV trước khi có thai 1–3 tháng theo nhà sản xuất, tức ${fmt(min)} – ${fmt(max)}; CDC không nêu khoảng chờ. Hỏi bác sĩ hoặc cơ sở tiêm nên theo mốc nào.` };
}

/** Ngày dự kiến các mũi HPV còn lại theo lịch 0–2–6, không sớm hơn khoảng tối thiểu từ mũi trước. */
export function suggestHpv(doses: Task[]): Record<string, string> {
  const out: Record<string, string> = {};
  if (!doses.length || !isDate(doseDate(doses[0]))) return out;
  const d1 = doseDate(doses[0]);
  let prev = d1;
  doses.slice(1).forEach((t, i) => {
    if (isGiven(t)) { prev = t.doneDate; return; }
    const target = [addMonths(d1, 2), addMonths(d1, 6)][i] ?? addDays(prev, 84);
    const floor = i === 0 ? addDays(prev, 28) : addDays(prev, 84);
    const date = target > floor ? target : floor;
    out[t.id] = date;
    prev = date;
  });
  return out;
}
