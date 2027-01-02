import type { AppState, DayLog, ExamStatus, Person, Status, Task, VaccineId } from '../types';
import { DISH } from '../content/meals';
import { VACCINES } from '../content/vaccines';
import { defaultState } from './defaults';
import { isDate } from './dates';

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown, d = '') => (typeof v === 'string' ? v : d);
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const one = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);
const date = (v: unknown) => (isDate(v) ? v : '');
const month = (v: unknown, d: string) => (typeof v === 'string' && isDate(`${v}-01`) ? v : d);
const bools = (v: unknown) => Object.fromEntries(Object.entries(obj(v)).filter(([, b]) => typeof b === 'boolean')) as Record<string, boolean>;
const strs = (v: unknown) => Object.fromEntries(Object.entries(obj(v)).filter(([, b]) => typeof b === 'string')) as Record<string, string>;
const files = (v: unknown) => arr(v).map(obj).filter((f) => str(f.id)).map((f) => ({ id: str(f.id), name: str(f.name, 'tệp'), type: str(f.type), size: num(f.size) ?? 0 }));
const PEOPLE: Person[] = ['wife', 'husband'];
const STATUS: Status[] = ['not_started', 'in_progress', 'completed', 'medical_review'];
const EXAM: ExamStatus[] = ['unbooked', 'booked', 'done', 'awaiting', 'resulted', 'review'];
const VAX_STATE = ['unknown', 'none', 'partial', 'declared_complete', 'had_disease', 'immune_confirmed', 'not_indicated'] as const;
let seq = 0;
export const newId = (p = 'x') => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function task(v: unknown): Task | null {
  const t = obj(v);
  if (!str(t.title)) return null;
  const category = one(t.category, ['exam', 'lab', 'vaccine', 'supplement', 'nutrition', 'lifestyle', 'fertility', 'prep'] as const, 'prep');
  const dose = obj(t.dose);
  const hasDose = VACCINES.some((x) => x.id === dose.vaccine) && num(dose.n) !== undefined;
  const isExam = category === 'exam' || category === 'lab';
  return {
    id: str(t.id) || newId('t'), title: str(t.title), desc: str(t.desc), who: one(t.who, ['wife', 'husband', 'couple'] as const, 'couple'), category,
    status: one(t.status, STATUS, 'not_started'), due: date(t.due), doneDate: date(t.doneDate), note: str(t.note), files: files(t.files),
    ...(str(t.nodeId) ? { nodeId: str(t.nodeId) } : {}), ...(t.conditional === true ? { conditional: true } : {}),
    ...(isExam ? { exam: one(t.exam, EXAM, 'unbooked') } : {}),
    ...(hasDose ? { dose: { vaccine: dose.vaccine as VaccineId, n: num(dose.n)! } } : {}),
  };
}

function log(v: unknown): DayLog {
  const l = obj(v);
  return { sleepHours: num(l.sleepHours), sleepQuality: num(l.sleepQuality), moveMinutes: num(l.moveMinutes), strength: l.strength === true, stress: num(l.stress), waterMl: num(l.waterMl), habits: bools(l.habits), supplements: bools(l.supplements) };
}

/** Ép mọi dữ liệu đọc từ bộ nhớ hoặc tệp nhập về đúng cấu trúc; phần hỏng dùng giá trị mặc định. */
export function normalize(raw: unknown): AppState {
  const d = defaultState();
  const r = obj(raw);
  const prof = obj(r.profile);
  const profile = { ...d.profile };
  (Object.keys(profile) as (keyof typeof profile)[]).forEach((key) => { profile[key] = str(prof[key], profile[key]); });
  profile.startMonth = month(prof.startMonth, d.profile.startMonth);
  profile.ttcMonth = month(prof.ttcMonth, d.profile.ttcMonth);
  const vaccines = d.vaccines, supplements = d.supplements, logs = d.logs, menu = d.menu, waterGoal = d.waterGoal;
  PEOPLE.forEach((p) => {
    VACCINES.forEach(({ id }) => {
      const v = obj(obj(obj(r.vaccines)[p])[id]);
      vaccines[p][id] = { state: one(v.state, VAX_STATE, d.vaccines[p][id].state), note: str(v.note) };
    });
    Object.entries(obj(obj(r.supplements)[p])).forEach(([id, raw2]) => {
      const e = obj(raw2);
      supplements[p][id] = { state: one(e.state, ['not_using', 'discuss', 'using', 'stopped'] as const, 'not_using'), product: str(e.product), doseNote: str(e.doseNote), start: date(e.start), note: str(e.note) };
    });
    Object.entries(obj(obj(r.logs)[p])).forEach(([day, l]) => { if (isDate(day)) logs[p][day] = log(l); });
    arr(obj(r.menu)[p]).slice(0, 7).forEach((day, i) => (Object.keys(menu[p][i]) as (keyof (typeof menu)['wife'][number])[]).forEach((m) => { const id = str(obj(day)[m]); if (DISH.has(id)) menu[p][i][m] = id; }));
    waterGoal[p] = num(obj(r.waterGoal)[p]) ?? null;
  });
  const preg = obj(r.pregnancy);
  const shop = obj(r.shopping);
  const seen = new Set<string>();
  const unique = (t: Task) => { if (seen.has(t.id)) t.id = newId('t'); seen.add(t.id); return t; };
  return {
    version: 1, profile, vaccines, supplements, logs, menu, waterGoal,
    tasks: Array.isArray(r.tasks) ? r.tasks.map(task).filter((t): t is Task => !!t).map(unique) : d.tasks,
    labs: arr(r.labs).map(obj).filter((l) => str(l.test)).map((l) => ({ id: str(l.id) || newId('l'), person: one(l.person, PEOPLE, 'wife'), test: str(l.test), value: str(l.value), unit: str(l.unit), range: str(l.range), date: date(l.date), note: str(l.note), review: l.review === true, files: files(l.files) })),
    cycles: arr(r.cycles).map(obj).filter((c) => isDate(c.start)).map((c) => ({ id: str(c.id) || newId('c'), start: str(c.start), end: date(c.end), symptoms: str(c.symptoms) })),
    typicalCycle: num(r.typicalCycle) ?? null,
    observations: arr(r.observations).map(obj).filter((o) => isDate(o.date)).map((o) => ({ id: str(o.id) || newId('o'), date: str(o.date), lh: one(o.lh, ['', 'neg', 'pos'] as const, ''), mucus: one(o.mucus, ['', 'dry', 'sticky', 'creamy', 'eggwhite'] as const, ''), bbt: str(o.bbt), note: str(o.note) })),
    separateMenu: r.separateMenu === true,
    shopping: { checked: bools(shop.checked), custom: arr(shop.custom).filter((x): x is string => typeof x === 'string') },
    monthGoals: strs(r.monthGoals), nodeNotes: strs(r.nodeNotes), gates: bools(r.gates),
    nodeEdits: Object.fromEntries(Object.entries(obj(r.nodeEdits)).map(([id, e]) => [id, { explain: str(obj(e).explain), at: date(obj(e).at) }] as const).filter(([, e]) => e.explain)),
    pregnancy: r.pregnancy ? { positiveDate: date(preg.positiveDate), lmp: date(preg.lmp) } : null,
    lastBackup: date(r.lastBackup),
  };
}
/** Tệp có phải bản sao lưu của ứng dụng này không. */
export const looksLikeBackup = (raw: unknown) => { const r = obj(raw); return r.app === 'preconception-planner' && Array.isArray(obj(r.state).tasks); };
