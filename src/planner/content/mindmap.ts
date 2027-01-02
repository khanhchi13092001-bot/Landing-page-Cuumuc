import type { KNode } from '../types';
import { female, male } from './branch-female-male';
import { checkup, lifestyle, nutrition, vaccination } from './branch-3-6';
import { fertility, pregnancy, timelineBranch } from './branch-7-9';
import { k } from './build';
import { MORE } from './more';

export const ROOT: KNode = k('root', 'PRECONCEPTION PLAN 2027', 'couple', 'essential', {
  en: 'Bản đồ chuẩn bị mang thai', src: ['moh1139', 'acogPre'],
  explain: ['Chín nhánh kiến thức và việc cần làm, từ sức khỏe của từng người đến ba tháng đầu thai kỳ. Chạm một nhánh để mở, chạm một mục để đọc chi tiết.', 'Nội dung mang tính giáo dục sức khỏe, không thay thế khám bệnh, chẩn đoán hay chỉ định của bác sĩ.'],
}, [female, male, vaccination, checkup, nutrition, lifestyle, fertility, timelineBranch, pregnancy]);

export const NODES = new Map<string, KNode>();
export const PARENT = new Map<string, string>();
(function walk(n: KNode, parent?: string) {
  if (NODES.has(n.id)) throw new Error(`Trùng id node: ${n.id}`);
  if (MORE[n.id]) n.explain.push(MORE[n.id]);
  NODES.set(n.id, n);
  if (parent) PARENT.set(n.id, parent);
  n.children?.forEach((c) => walk(c, n.id));
})(ROOT);

export function pathOf(id: string): KNode[] {
  const out: KNode[] = [];
  for (let cur: string | undefined = id; cur; cur = PARENT.get(cur)) out.unshift(NODES.get(cur)!);
  return out;
}
export const branchOf = (id: string) => pathOf(id)[1]?.id ?? 'root';
export function descendants(id: string): string[] {
  const n = NODES.get(id);
  return n ? [id, ...(n.children ?? []).flatMap((c) => descendants(c.id))] : [];
}
