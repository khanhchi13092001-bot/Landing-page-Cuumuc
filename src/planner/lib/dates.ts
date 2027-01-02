/** Ngày lịch địa phương dạng yyyy-mm-dd; tính toán qua UTC để không lệch múi giờ. */
const p = (n: number) => String(n).padStart(2, '0');
export const isDate = (s: unknown): s is string => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
export const addDays = (s: string, n: number) => new Date(Date.parse(`${s}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const diffDays = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 864e5);
/** Cộng tháng, kẹp về ngày cuối tháng (31/01 + 1 tháng = 28/02). */
export function addMonths(s: string, n: number): string {
  const [y, m, d] = s.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1 + n, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return `${first.getUTCFullYear()}-${p(first.getUTCMonth() + 1)}-${p(Math.min(d, last))}`;
}
export const monthOf = (s: string) => s.slice(0, 7);
export const addMonthKey = (m: string, n: number) => monthOf(addMonths(`${m}-01`, n));
export function monthRange(from: string, to: string): string[] {
  const out: string[] = [];
  for (let m = from; m <= to && out.length < 36; m = addMonthKey(m, 1)) out.push(m);
  return out;
}
export const fmt = (s: string) => (isDate(s) ? s.split('-').reverse().join('/') : '—');
export const fmtMonth = (m: string) => `${m.slice(5)}/${m.slice(0, 4)}`;
/** Thứ Hai của tuần chứa ngày s. */
export const weekStart = (s: string) => addDays(s, -((new Date(`${s}T00:00:00Z`).getUTCDay() + 6) % 7));
