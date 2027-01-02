import { describe, expect, it } from 'vitest';
import { LABS } from '../content/labs';
import { NODES, ROOT } from '../content/mindmap';
import { MORE } from '../content/more';
import { SOURCES } from '../content/sources';
import { NUTRIENTS } from '../content/supplements';
import { VACCINES } from '../content/vaccines';
import type { Task, VaccineId } from '../types';
import { cycleStats } from './cycle';
import { addDays, addMonths, isDate, monthRange, weekStart } from './dates';
import { defaultState } from './defaults';
import { normalize } from './normalize';
import { nodeTasks, progressOf, rollup, withExam, withStatus } from './progress';
import { checkDoses, checkLiveSpacing, dosesOf, liveWindow, suggestHpv, ttcCheck, hpvTtcCheck } from './vaccineRules';

const NOW = '2027-01-02';
const dose = (vaccine: VaccineId, n: number, due: string, who: Task['who'] = 'wife', done = false): Task => ({ id: `${who}${vaccine}${n}`, title: 'x', desc: '', who, category: 'vaccine', status: done ? 'completed' : 'not_started', due, doneDate: done ? due : '', note: '', files: [], dose: { vaccine, n } });

describe('ngày', () => {
  it('kẹp cuối tháng và không nhận ngày sai', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
    expect(addMonths('2027-11-30', 3)).toBe('2028-02-29');
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
    expect(isDate('2027-02-30')).toBe(false);
    expect(monthRange('2027-11', '2028-02')).toHaveLength(4);
    expect(weekStart('2027-01-03')).toBe('2026-12-28');
  });
});

describe('lịch vaccine', () => {
  it('lịch HPV mặc định 01–03–07/2027 hợp lệ cho cả hai', () => {
    const s = defaultState();
    for (const p of ['wife', 'husband'] as const) {
      const d = dosesOf(s.tasks, p, 'hpv');
      expect(d.map((t) => t.due.slice(0, 7))).toEqual(['2027-01', '2027-03', '2027-07']);
      expect(checkDoses(s.tasks, p, 'hpv', NOW)).toEqual([]);
    }
  });
  it('bắt lỗi khoảng cách HPV: 4 tuần, 12 tuần, 5 tháng', () => {
    expect(checkDoses([dose('hpv', 1, '2027-01-15'), dose('hpv', 2, '2027-02-11')], 'wife', 'hpv', NOW)).toHaveLength(1);
    expect(checkDoses([dose('hpv', 1, '2027-01-15'), dose('hpv', 2, '2027-02-12')], 'wife', 'hpv', NOW)).toHaveLength(0);
    // mũi 2→3 đủ 84 ngày nhưng mũi 1→3 chưa đủ 5 tháng
    const t = [dose('hpv', 1, '2027-01-15'), dose('hpv', 2, '2027-02-12'), dose('hpv', 3, '2027-05-10')];
    expect(checkDoses(t, 'wife', 'hpv', NOW).map((i) => i.text).join()).toContain('5 tháng');
  });
  it('bắt ngày tiêm thực tế ở tương lai', () => {
    expect(checkDoses([dose('hpv', 1, '2027-06-01', 'wife', true)], 'wife', 'hpv', NOW)[0].level).toBe('error');
  });
  it('không có vaccine sống nào được xếp lịch mặc định, không tạo thời gian chờ', () => {
    const s = defaultState();
    expect(s.tasks.filter((t) => t.dose && VACCINES.find((v) => v.id === t.dose!.vaccine)!.live)).toEqual([]);
    expect(liveWindow(s.tasks)).toBeNull();
    expect(ttcCheck(s)).toBeNull();
  });
  it('HPV không tạo thời gian tránh thai', () => {
    expect(liveWindow([dose('hpv', 3, '2027-07-31', 'wife', true)])).toBeNull();
  });
  it('vaccine sống của vợ tạo khoảng chờ 1–3 tháng, của chồng thì không', () => {
    expect(liveWindow([dose('mmr', 1, '2027-06-20', 'husband')])).toBeNull();
    const w = liveWindow([dose('mmr', 1, '2027-02-10'), dose('varicella', 1, '2027-06-20')])!;
    expect([w.last, w.min, w.max]).toEqual(['2027-06-20', '2027-07-20', '2027-09-20']);
  });
  it('cảnh báo mốc thả bầu', () => {
    const s = defaultState();
    s.tasks = [dose('mmr', 1, '2027-07-15')];
    expect(ttcCheck(s)?.level).toBe('error');
    s.tasks = [dose('mmr', 1, '2027-06-15')];
    expect(ttcCheck(s)?.level).toBe('warn');
    s.tasks = [dose('mmr', 1, '2027-04-15')];
    expect(ttcCheck(s)).toBeNull();
  });
  it('hai vaccine sống: cùng ngày hoặc ≥ 28 ngày', () => {
    const f = (d: string) => checkLiveSpacing([dose('mmr', 1, '2027-02-01'), dose('varicella', 1, d)], 'wife').length;
    expect([f('2027-02-01'), f('2027-02-15'), f('2027-02-28'), f('2027-03-01')]).toEqual([0, 1, 1, 0]);
  });
  it('HPV: cảnh báo mốc 1–3 tháng của Bộ Y tế, không bao giờ chặn', () => {
    const at = (ttcMonth: string) => hpvTtcCheck({ tasks: [dose('hpv', 3, '2027-07-15')], profile: { ...defaultState().profile, ttcMonth } });
    expect(at('2027-08')).toMatchObject({ level: 'warn' });
    expect(at('2027-08')!.text).toContain('chưa đủ 1 tháng');
    expect(at('2027-09')!.text).toContain('chưa đủ 3 tháng');
    expect(at('2027-11')).toBeNull();
  });
  it('đề xuất lại lịch HPV theo ngày thực tế, tôn trọng khoảng tối thiểu', () => {
    const d = [dose('hpv', 1, '2027-02-20', 'wife', true), dose('hpv', 2, '2027-03-15'), dose('hpv', 3, '2027-07-15')];
    expect(Object.values(suggestHpv(d))).toEqual(['2027-04-20', '2027-08-20']);
    const late = [dose('hpv', 1, '2027-01-10', 'wife', true), dose('hpv', 2, '2027-06-10', 'wife', true), dose('hpv', 3, '2027-07-15')];
    expect(Object.values(suggestHpv(late))).toEqual(['2027-09-02']);
  });
});

describe('dữ liệu mặc định đúng yêu cầu', () => {
  const s = defaultState();
  it('không suy diễn tình trạng của chồng, không kết luận miễn dịch', () => {
    expect(s.vaccines.husband.mmr.state).toBe('unknown');
    expect(s.vaccines.husband.varicella.state).toBe('unknown');
    expect(s.vaccines.wife.varicella.state).toBe('had_disease');
    expect(s.vaccines.wife.mmr.state).toBe('none');
    expect(s.vaccines.wife.hepb.state).toBe('declared_complete');
  });
  it('chưa ai dùng vi chất và chưa việc nào hoàn thành', () => {
    expect([...Object.values(s.supplements.wife), ...Object.values(s.supplements.husband)].every((e) => e.state === 'not_using')).toBe(true);
    expect(progressOf(s.tasks).counts.completed).toBe(0);
  });
  it('mọi nhiệm vụ trỏ đến node có thật', () => s.tasks.forEach((t) => expect(NODES.has(t.nodeId!), t.nodeId).toBe(true)));
});

describe('nội dung', () => {
  it('đủ 9 nhánh; node lá có giải thích, lý do, thời điểm và nguồn', () => {
    expect(ROOT.children).toHaveLength(9);
    Object.keys(MORE).forEach((id) => expect(NODES.has(id), id).toBe(true));
    for (const n of NODES.values()) {
      expect(n.sources.length, n.id).toBeGreaterThan(0);
      n.sources.forEach((x) => expect(SOURCES[x], `${n.id}:${x}`).toBeTruthy());
      if (!n.children) { expect(n.explain.join(' ').length, n.id).toBeGreaterThan(100); expect(n.why && n.when, n.id).toBeTruthy(); }
    }
  });
  it('chỉ axit folic là vi chất “Essential”', () => expect(NUTRIENTS.filter((n) => n.priority === 'essential').map((n) => n.id)).toEqual(['folic']));
  it('xét nghiệm có đủ 5 mục và URL nguồn là https', () => {
    LABS.forEach((l) => expect([l.purpose, l.meaning, l.when, l.notRoutine, l.discuss].every(Boolean)).toBe(true));
    Object.values(SOURCES).forEach((x) => expect(x.url).toMatch(/^https:\/\//));
  });
});

describe('tiến độ', () => {
  it('đồng bộ trạng thái khám và trạng thái tổng quan', () => {
    const lab = defaultState().tasks.find((t) => t.id === 'w-rubella')!;
    expect(withExam(lab, 'awaiting', NOW).status).toBe('in_progress');
    const done = withExam(lab, 'resulted', NOW);
    expect([done.status, done.doneDate]).toEqual(['completed', NOW]);
    expect(withStatus(done, 'not_started', NOW)).toMatchObject({ exam: 'unbooked', doneDate: '' });
    const exam = defaultState().tasks.find((t) => t.id === 'w-checkup')!;
    expect(withStatus(exam, 'completed', NOW).exam).toBe('done');
  });
  it('node cha tổng hợp từ node con', () => {
    const s = defaultState();
    expect(nodeTasks(s.tasks, 'root')).toHaveLength(s.tasks.length);
    expect(rollup(nodeTasks(s.tasks, 'b1.nutri.folic'))).toBe('not_started');
    expect(rollup([])).toBeNull();
  });
});

describe('chu kỳ', () => {
  const c = (...starts: string[]) => starts.map((start, i) => ({ id: `${i}`, start, end: '', symptoms: '' }));
  it('tính trung bình và cửa sổ 6 ngày', () => {
    const r = cycleStats(c('2027-01-01', '2027-01-29', '2027-02-26'), null);
    expect([r.avg, r.next, r.ovulation, r.windowStart]).toEqual([28, '2027-03-26', '2027-03-12', '2027-03-07']);
  });
  it('không đoán khi thiếu dữ liệu; cảnh báo khi bất thường', () => {
    expect(cycleStats(c('2027-01-01'), null).ovulation).toBeNull();
    expect(cycleStats(c('2027-01-01'), 30).ovulation).toBe('2027-01-17');
    expect(cycleStats(c('2027-01-01', '2027-02-12'), null).flags).toHaveLength(1);
  });
});

describe('khôi phục dữ liệu', () => {
  it('giữ nguyên dữ liệu hợp lệ qua JSON', () => {
    const s = defaultState();
    s.tasks[0].status = 'completed'; s.logs.wife['2027-01-02'] = { sleepHours: 7, habits: { smoke: true }, supplements: { folic: true }, strength: false };
    expect(JSON.parse(JSON.stringify(normalize(JSON.parse(JSON.stringify(s)))))).toEqual(JSON.parse(JSON.stringify(s)));
  });
  it('chịu được dữ liệu hỏng', () => {
    for (const bad of [null, 1, [], { tasks: 'x' }, { tasks: [null, { title: 'A', status: 'hack', due: '2027-99-99' }], logs: { wife: { bad: 1 } }, profile: { ttcMonth: 'xx' } }]) expect(() => normalize(bad)).not.toThrow();
    expect(normalize({ tasks: [{ title: 'A', status: 'hack', due: '2027-99-99' }] }).tasks[0]).toMatchObject({ status: 'not_started', due: '' });
  });
});
