import type { AppState, SupplementEntry, VaccineId, VaccineState } from '../types';
import { DEFAULT_TASKS } from '../content/defaultTasks';
import { defaultMenu } from '../content/meals';
import { NUTRIENTS } from '../content/supplements';

const supp = (): SupplementEntry => ({ state: 'not_using', product: '', doseNote: '', start: '', note: '' });
const vax = (m: Record<VaccineId, VaccineState>) => Object.fromEntries(Object.entries(m).map(([id, state]) => [id, { state, note: '' }])) as Record<VaccineId, { state: VaccineState; note: string }>;

export function defaultState(): AppState {
  return {
    version: 1,
    profile: {
      wifeName: 'Vợ', husbandName: 'Chồng', wifeAge: '25–29 tuổi', husbandAge: '25–29 tuổi',
      wifeHistory: 'Chưa từng mang thai. Chưa ghi nhận bệnh lý đáng chú ý.', husbandHistory: 'Chưa ghi nhận bệnh lý đáng chú ý.',
      cycleNote: 'Đều', goal: 'Tối ưu sức khỏe sinh sản và chuẩn bị thai kỳ khỏe mạnh. Sẵn sàng lùi kế hoạch để hoàn thành tiêm chủng.',
      startMonth: '2027-01', ttcMonth: '2027-08',
    },
    tasks: structuredClone(DEFAULT_TASKS),
    vaccines: {
      wife: vax({ hpv: 'none', mmr: 'none', varicella: 'had_disease', hepb: 'declared_complete', flu: 'unknown', covid: 'unknown' }),
      husband: vax({ hpv: 'none', mmr: 'unknown', varicella: 'unknown', hepb: 'declared_complete', flu: 'unknown', covid: 'unknown' }),
    },
    supplements: {
      wife: Object.fromEntries(NUTRIENTS.filter((n) => n.person === 'wife').map((n) => [n.id, supp()])),
      husband: Object.fromEntries(NUTRIENTS.filter((n) => n.person === 'husband').map((n) => [n.id, supp()])),
    },
    labs: [], cycles: [], typicalCycle: null, observations: [],
    logs: { wife: {}, husband: {} }, waterGoal: { wife: null, husband: null },
    menu: { wife: defaultMenu(), husband: defaultMenu() }, separateMenu: false,
    shopping: { checked: {}, custom: [] },
    monthGoals: {}, nodeNotes: {}, nodeEdits: {}, gates: {}, pregnancy: null, lastBackup: '',
  };
}
