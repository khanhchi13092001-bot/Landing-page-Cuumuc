import type { KNode } from '../types';

export interface Placed { node: KNode; depth: number; side: 1 | -1; x: number; y: number; w: number; h: number; parent?: string; branch: number }
const size = (depth: number): [number, number] => (depth === 0 ? [276, 104] : depth === 1 ? [236, 78] : [236, 62]);
const COL = 84, ROW = 14;

/** Cây hai phía quanh tâm (desktop) hoặc cây thụt lề một cột (mobile). Chỉ tính các node đang mở. */
export function layout(root: KNode, open: Set<string>, visible: (n: KNode) => boolean, mobile: boolean): Placed[] {
  const out: Placed[] = [];
  const kids = (n: KNode) => (open.has(n.id) ? (n.children ?? []).filter(visible) : []);
  const top = (root.children ?? []).filter(visible);
  const branchIndex = new Map((root.children ?? []).map((c, i) => [c.id, i]));

  if (mobile) {
    const W = 312;
    out.push({ node: root, depth: 0, side: 1, x: 18, y: 0, w: 276, h: 92, branch: -1 });
    let y = 92 + 26;
    const walk = (n: KNode, depth: number, parent: string, branch: number) => {
      const h = depth === 1 ? 72 : 58, x = (depth - 1) * 22;
      out.push({ node: n, depth, side: 1, x, y, w: W - x, h, parent, branch });
      y += h + 12;
      kids(n).forEach((c) => walk(c, depth + 1, n.id, branch));
    };
    top.forEach((n) => walk(n, 1, root.id, branchIndex.get(n.id)!));
    return out;
  }

  // Khi mở rất nhiều nhánh, xếp các node lá thành lưới để bản đồ không thành một cột dài.
  const dense = open.size > 20;
  const grid = (c: KNode[]) => (dense && c.length > 3 && c.every((x) => !kids(x).length) ? Math.min(3, Math.ceil(c.length / 3)) : 1);
  const height = (n: KNode, d: number): number => {
    const c = kids(n), cols = grid(c);
    if (cols > 1) { const rows = Math.ceil(c.length / cols); return Math.max(size(d)[1], rows * size(d + 1)[1] + (rows - 1) * ROW); }
    return Math.max(size(d)[1], c.reduce((a, x) => a + height(x, d + 1), 0) + ROW * Math.max(0, c.length - 1));
  };
  const [rw, rh] = size(0);
  out.push({ node: root, depth: 0, side: 1, x: -rw / 2, y: -rh / 2, w: rw, h: rh, branch: -1 });
  const place = (n: KNode, d: number, side: 1 | -1, inner: number, y0: number, parent: string, branch: number) => {
    const [w, h] = size(d), total = height(n, d);
    out.push({ node: n, depth: d, side, x: side === 1 ? inner : inner - w, y: y0 + total / 2 - h / 2, w, h, parent, branch });
    const c = kids(n), cols = grid(c);
    if (cols > 1) {
      const [cw, ch] = size(d + 1), rows = Math.ceil(c.length / cols), gy = y0 + (total - rows * ch - (rows - 1) * ROW) / 2;
      c.forEach((x, i) => place(x, d + 1, side, inner + side * (w + COL + Math.floor(i / rows) * (cw + 20)), gy + (i % rows) * (ch + ROW), n.id, branch));
      return;
    }
    let y = y0 + (total - (c.reduce((a, x) => a + height(x, d + 1), 0) + ROW * Math.max(0, c.length - 1))) / 2;
    c.forEach((x) => { place(x, d + 1, side, inner + side * (w + COL), y, n.id, branch); y += height(x, d + 1) + ROW; });
  };
  // Vị trí cố định theo nhánh: 1–5 bên phải, 6–9 bên trái, để nhánh không nhảy bên khi lọc.
  ([1, -1] as const).forEach((side) => {
    const list = top.filter((n) => (branchIndex.get(n.id)! < 5) === (side === 1));
    const gap = ROW * 1.8;
    let y = -(list.reduce((a, n) => a + height(n, 1), 0) + gap * Math.max(0, list.length - 1)) / 2;
    list.forEach((n) => { place(n, 1, side, side * (rw / 2 + COL * 1.15), y, root.id, branchIndex.get(n.id)!); y += height(n, 1) + gap; });
  });
  return out;
}
