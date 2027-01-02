import type { SourceId } from './content/sources';

export type Person = 'wife' | 'husband';
export type Who = Person | 'couple';
export type Status = 'not_started' | 'in_progress' | 'completed' | 'medical_review';
export type Priority = 'essential' | 'recommended' | 'conditional' | 'medical';
/** Mức độ tin cậy của bằng chứng – nhãn do ứng dụng quy ước, xem trang Tài liệu. */
export type Evidence = 'guideline' | 'moderate' | 'limited' | 'insufficient';
/** Phân loại nội dung: kiến thức chính thức / tùy trường hợp / cần bác sĩ xác nhận. */
export type Basis = 'official' | 'case' | 'confirm';

export type Row = [label: string, text: string];

export interface KNode {
  id: string;
  title: string;
  en?: string;
  who: Who;
  priority: Priority;
  basis: Basis;
  evidence: Evidence;
  /** Các đoạn giải thích chi tiết. */
  explain: string[];
  why?: string;
  when?: string;
  dose?: string;
  avoid?: string;
  risks?: string;
  table?: Row[];
  steps?: string[];
  sources: SourceId[];
  verified: string;
  alert?: boolean;
  /** Node vaccine: hiển thị tình trạng khai báo của người này. */
  vaccine?: { id: VaccineId; person: Person };
  children?: KNode[];
}

export type VaccineId = 'hpv' | 'mmr' | 'varicella' | 'hepb' | 'flu' | 'covid';
export type VaccineState =
  | 'unknown' | 'none' | 'partial' | 'declared_complete' | 'had_disease' | 'immune_confirmed' | 'not_indicated';

export type Category = 'exam' | 'lab' | 'vaccine' | 'supplement' | 'nutrition' | 'lifestyle' | 'fertility' | 'prep';

export type ExamStatus = 'unbooked' | 'booked' | 'done' | 'awaiting' | 'resulted' | 'review';

export interface Attachment { id: string; name: string; type: string; size: number }

export interface Task {
  id: string;
  title: string;
  desc: string;
  who: Who;
  category: Category;
  status: Status;
  /** yyyy-mm-dd; '' nếu chưa lên lịch. */
  due: string;
  doneDate: string;
  note: string;
  nodeId?: string;
  /** Chỉ dùng cho exam/lab. */
  exam?: ExamStatus;
  /** Chỉ dùng cho vaccine: mũi số mấy. */
  dose?: { vaccine: VaccineId; n: number };
  /** Chỉ cần trong một số trường hợp. */
  conditional?: boolean;
  files: Attachment[];
}

export type SupplementState = 'not_using' | 'discuss' | 'using' | 'stopped';
export interface SupplementEntry {
  state: SupplementState;
  product: string;
  doseNote: string;
  start: string;
  note: string;
}

export interface LabResult {
  id: string; person: Person; test: string; value: string; unit: string;
  range: string; date: string; note: string; review: boolean; files: Attachment[];
}

export interface Cycle { id: string; start: string; end: string; symptoms: string }
export interface FertilityObs {
  id: string; date: string; lh: '' | 'neg' | 'pos';
  mucus: '' | 'dry' | 'sticky' | 'creamy' | 'eggwhite'; bbt: string; note: string;
}

export interface DayLog {
  sleepHours?: number; sleepQuality?: number; moveMinutes?: number; strength?: boolean;
  stress?: number; waterMl?: number; habits: Record<string, boolean>; supplements: Record<string, boolean>;
}

export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type MenuDay = Record<Meal, string>;

export interface AppState {
  version: 1;
  profile: {
    wifeName: string; husbandName: string; wifeAge: string; husbandAge: string;
    wifeHistory: string; husbandHistory: string; cycleNote: string; goal: string;
    startMonth: string;
    /** Tháng dự kiến bắt đầu thả bầu – kế hoạch, không phải chỉ định. */
    ttcMonth: string;
  };
  tasks: Task[];
  vaccines: Record<Person, Record<VaccineId, { state: VaccineState; note: string }>>;
  supplements: Record<Person, Record<string, SupplementEntry>>;
  labs: LabResult[];
  cycles: Cycle[];
  typicalCycle: number | null;
  observations: FertilityObs[];
  logs: Record<Person, Record<string, DayLog>>;
  waterGoal: Record<Person, number | null>;
  menu: Record<Person, MenuDay[]>;
  separateMenu: boolean;
  shopping: { checked: Record<string, boolean>; custom: string[] };
  monthGoals: Record<string, string>;
  nodeNotes: Record<string, string>;
  nodeEdits: Record<string, { explain: string; at: string }>;
  gates: Record<string, boolean>;
  pregnancy: { positiveDate: string; lmp: string } | null;
  lastBackup: string;
}
