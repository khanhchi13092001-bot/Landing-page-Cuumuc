import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BaseEdge, getBezierPath, getSmoothStepPath, Handle, Position, ReactFlow, ReactFlowProvider, useReactFlow, type Edge, type EdgeProps, type Node, type NodeProps } from '@xyflow/react';
import { Activity, AlertTriangle, Baby, CalendarRange, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Flower2, HeartPulse, Maximize, Minus, Plus, RotateCcw, Salad, Search, Stethoscope, Syringe, UnfoldVertical, FoldVertical, User } from 'lucide-react';
import { descendants, NODES, pathOf, ROOT } from '../content/mindmap';
import { layout, type Placed } from '../lib/layout';
import { nodeTasks, rollup } from '../lib/progress';
import { go } from '../lib/router';
import { useStore } from '../lib/store';
import { fold, STATUS_LABEL, WHO_LABEL } from '../lib/text';
import { useMedia } from '../lib/useMedia';
import type { KNode, Status, Task, Who } from '../types';
import { DetailPanel } from './DetailPanel';
import { toggleTask } from './tasks';
import { Modal, notify, StatusIcon, STATUS_COLOR } from './ui';

/** Màu nhận diện 9 nhánh; luôn đi cùng biểu tượng và tên nhánh. */
export const BRANCH: { c: string; bg: string; icon: typeof User }[] = [
  { c: '#7c68ae', bg: '#efebf8', icon: Flower2 }, { c: '#4f7fa8', bg: '#e6eff6', icon: User }, { c: '#12737a', bg: '#dff0f0', icon: Syringe },
  { c: '#3d8463', bg: '#e1f0e7', icon: Stethoscope }, { c: '#7d8a2e', bg: '#f0f2dc', icon: Salad }, { c: '#b07a1e', bg: '#f9eed6', icon: Activity },
  { c: '#b3587c', bg: '#f9e7ee', icon: HeartPulse }, { c: '#4a63a8', bg: '#e6eaf6', icon: CalendarRange }, { c: '#a86243', bg: '#f7e9e1', icon: Baby },
];

type Data = { p: Placed; open: boolean; hasKids: boolean; kidCount: number; selected: boolean; dim: boolean; status: Status | null; tasks: Task[]; done: number; total: number; mobile: boolean; onPick: (id: string) => void; onToggle: (id: string) => void };
type MapNodeT = Node<Data, 'map'>;

const MindmapNode = memo(function MindmapNode({ data: d }: NodeProps<MapNodeT>) {
  const { node: n, depth, side, branch, w, h } = d.p;
  const b = BRANCH[branch];
  const handle = '!size-1 !min-h-0 !min-w-0 !border-0 !bg-transparent !pointer-events-none';
  if (depth === 0) return (
    <div style={{ width: w, height: h }}>
      <button onClick={() => d.onPick(n.id)} className={`grid h-full w-full place-content-center rounded-[28px] bg-teal-800 px-4 text-center text-white shadow-lg shadow-teal-900/20 ${d.selected ? 'ring-4 ring-teal-500/40' : ''}`}>
        <span className="font-head text-[17px] leading-tight font-bold">{n.title}</span>
        <span className="mt-1 text-xs text-teal-100">{n.en} · {d.done}/{d.total} việc</span>
      </button>
      <Handle type="source" id="r" position={Position.Right} className={handle} /><Handle type="source" id="l" position={Position.Left} className={handle} /><Handle type="source" id="b" position={Position.Bottom} className={handle} style={{ left: 10 }} />
    </div>
  );
  const single = d.tasks.length === 1 ? d.tasks[0] : null;
  const Icon = b.icon;
  const Chevron = d.mobile ? (d.open ? ChevronUp : ChevronDown) : (d.open === (side === 1) ? ChevronLeft : ChevronRight);
  // Nhánh chính giữ màu nhận diện cho tới khi có tiến độ thật; node con hiện cả mục cần bác sĩ.
  const stripe = d.status && d.status !== 'not_started' && !(depth === 1 && d.status === 'medical_review') ? STATUS_COLOR[d.status] : undefined;
  return (
    <div style={{ width: w, height: h, opacity: d.dim ? .7 : 1 }} className="relative">
      <div className={`flex h-full w-full items-stretch overflow-hidden rounded-2xl border bg-white transition-shadow ${d.selected ? 'shadow-lg' : 'shadow-sm hover:shadow-md'}`} style={{ borderColor: d.selected ? b.c : depth === 1 ? `${b.c}88` : '#ddd4c5', boxShadow: d.selected ? `0 0 0 3px ${b.c}44` : undefined, background: d.status === 'completed' ? '#eef7f1' : depth === 1 ? b.bg : undefined }}>
        <span className="w-1.5 shrink-0" style={{ background: stripe ?? b.c, opacity: stripe ? 1 : .45 }} aria-hidden />
        {single && depth > 1 && <label className="grid w-9 shrink-0 place-items-center"><input type="checkbox" className="size-[18px]" checked={single.status === 'completed'} onChange={() => toggleTask(single)} aria-label={`Hoàn thành: ${single.title}`} /></label>}
        <button onClick={() => d.onPick(n.id)} className="flex min-w-0 flex-1 items-center gap-2.5 py-1.5 pr-1 pl-2.5 text-left" aria-label={`${n.title}${n.alert ? ', có cảnh báo y tế' : ''}${d.status ? `, ${STATUS_LABEL[d.status][0]}` : ''}`}>
          {depth === 1 && <Icon size={22} color={b.c} className="shrink-0" aria-hidden />}
          <span className="min-w-0 flex-1">
            <span className={`line-clamp-2 leading-snug ${depth === 1 ? 'font-head text-[15px] font-bold' : 'text-[13.5px] font-semibold'}`}>{n.title}</span>
            {(depth === 1 || d.total > 1 || (d.total === 1 && !single)) && d.total > 0 && <span className="mt-0.5 flex items-center gap-1 text-[11.5px] text-ink-2 tabular-nums">{d.status && <StatusIcon status={d.status} size={12} />}{d.done}/{d.total} việc</span>}
            {single && depth > 1 && single.status !== 'completed' && single.status !== 'not_started' && <span className="mt-0.5 flex items-center gap-1 text-[11.5px] text-ink-2"><StatusIcon status={single.status} size={12} />{STATUS_LABEL[single.status][0]}</span>}
          </span>
          {n.alert && <AlertTriangle size={16} className="shrink-0 text-coral-600" aria-hidden />}
        </button>
        {d.hasKids && <button onClick={() => d.onToggle(n.id)} aria-expanded={d.open} aria-label={`${d.open ? 'Thu gọn' : 'Mở rộng'} ${n.title}`} className="flex w-10 shrink-0 flex-col items-center justify-center text-ink-2 hover:bg-black/5"><Chevron size={18} /><span className="text-[10.5px] tabular-nums">{d.kidCount}</span></button>}
      </div>
      <Handle type="target" id="in" position={d.mobile ? Position.Left : side === 1 ? Position.Left : Position.Right} className={handle} />
      <Handle type="source" id="out" position={d.mobile ? Position.Bottom : side === 1 ? Position.Right : Position.Left} className={handle} style={d.mobile ? { left: 10 } : undefined} />
    </div>
  );
});
function MapEdge(e: EdgeProps) {
  const args = { sourceX: e.sourceX, sourceY: e.sourceY, targetX: e.targetX, targetY: e.targetY, sourcePosition: e.sourcePosition, targetPosition: e.targetPosition };
  const [path] = e.sourcePosition === Position.Bottom ? getSmoothStepPath({ ...args, borderRadius: 8 }) : getBezierPath(args);
  return <BaseEdge path={path} style={e.style} />;
}
const nodeTypes = { map: MindmapNode }, edgeTypes = { map: MapEdge };

const INDEX = [...NODES.values()].filter((n) => n.id !== 'root').map((n) => ({ n, title: fold(`${n.title} ${n.en ?? ''}`), body: fold([...n.explain, n.why, n.when, n.dose, n.risks, ...(n.table ?? []).flat()].filter(Boolean).join(' ')) }));
export function searchNodes(q: string, limit = 12): KNode[] {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return INDEX.map((x) => ({ n: x.n, s: words.every((w) => x.title.includes(w)) ? (x.title.startsWith(words.join(' ')) ? 3 : 2) : words.every((w) => x.title.includes(w) || x.body.includes(w)) ? 1 : 0 })).filter((x) => x.s).sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.n);
}

type Filter = 'all' | Who;
const ALL_PARENTS = [...NODES.values()].filter((n) => n.children).map((n) => n.id);
const matches = (n: KNode, f: Filter): boolean => f === 'all' || n.who === f || !!n.children?.some((c) => matches(c, f));

const Tool = ({ label, icon: I, onClick, text }: { label: string; icon: typeof Plus; onClick: () => void; text?: string }) => <button onClick={onClick} title={label} aria-label={label} className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-medium text-ink-2 hover:bg-teal-50 hover:text-teal-900"><I size={18} />{text && <span className="hidden xl:inline">{text}</span>}</button>;

function Canvas({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const s = useStore();
  const flow = useReactFlow();
  const mobile = useMedia('(max-width: 767px)');
  const wrap = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Set<string>>(() => new Set(['root', ...(selected ? pathOf(selected).slice(0, -1).map((n) => n.id) : [])]));
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const results = useMemo(() => searchNodes(q), [q]);
  const visible = useCallback((n: KNode) => matches(n, filter), [filter]);
  const placed = useMemo(() => layout(ROOT, open, visible, mobile), [open, visible, mobile]);
  const placedRef = useRef(placed); placedRef.current = placed;

  // ---- Khung nhìn
  const fit = useCallback((ids: string[] | null, duration = 420) => {
    const el = wrap.current;
    const list = placedRef.current.filter((p) => !ids || ids.includes(p.node.id));
    if (!el || !list.length) return;
    const x1 = Math.min(...list.map((p) => p.x)), x2 = Math.max(...list.map((p) => p.x + p.w)), y1 = Math.min(...list.map((p) => p.y)), y2 = Math.max(...list.map((p) => p.y + p.h));
    const pad = mobile ? 20 : 48, { clientWidth: W, clientHeight: H } = el;
    const byWidth = (W - pad * 2) / (x2 - x1);
    // Mobile: khớp chiều ngang rồi cuộn dọc; desktop: khớp cả hai chiều.
    const zoom = Math.max(.05, Math.min(mobile ? 1.1 : 1.05, mobile ? byWidth : Math.min(byWidth, (H - pad * 2) / (y2 - y1))));
    const tall = (y2 - y1) * zoom > H - pad * 2;
    void flow.setViewport({ x: W / 2 - ((x1 + x2) / 2) * zoom, y: tall ? pad - y1 * zoom : H / 2 - ((y1 + y2) / 2) * zoom, zoom }, { duration });
  }, [flow, mobile]);
  /** Đưa một node và các con trực tiếp vào tầm nhìn, không thu nhỏ quá mức đọc được. */
  const focus = useCallback((id: string) => {
    const el = wrap.current; const list = placedRef.current; const me = list.find((p) => p.node.id === id);
    if (!el || !me) return;
    const near = [me, ...list.filter((p) => p.parent === id)];
    const { clientWidth: W, clientHeight: H } = el;
    if (mobile) { const zoom = Math.min(1.1, (W - 40) / 312); void flow.setViewport({ x: 20, y: 76 - me.y * zoom, zoom }, { duration: 380 }); return; }
    const x1 = Math.min(...near.map((p) => p.x)), x2 = Math.max(...near.map((p) => p.x + p.w)), y1 = Math.min(...near.map((p) => p.y)), y2 = Math.max(...near.map((p) => p.y + p.h));
    const zoom = Math.max(.72, Math.min(1, (W - 120) / (x2 - x1), (H - 120) / (y2 - y1)));
    const cy = (y2 - y1) * zoom > H - 100 ? me.y + me.h / 2 : (y1 + y2) / 2;
    void flow.setViewport({ x: W / 2 - ((x1 + x2) / 2) * zoom, y: H / 2 - cy * zoom, zoom }, { duration: 420 });
  }, [flow, mobile]);

  const pending = useRef<(() => void) | null>(null);
  const after = (fn: () => void) => { pending.current = fn; setTick((t) => t + 1); };
  const [tick, setTick] = useState(0);
  useEffect(() => { const fn = pending.current; pending.current = null; if (fn) { const r = requestAnimationFrame(fn); return () => cancelAnimationFrame(r); } }, [tick, placed]);

  // Khung nhìn ban đầu và khi đổi bố cục/kích thước.
  const first = useRef(true);
  const selectedRef = useRef(selected); selectedRef.current = selected;
  useEffect(() => {
    const el = wrap.current!; let w = 0;
    const ro = new ResizeObserver(() => { if (Math.abs(el.clientWidth - w) < 60) return; w = el.clientWidth; const initial = first.current; first.current = false; if (selectedRef.current) focus(selectedRef.current); else fit(null, initial ? 0 : 300); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [mobile]); // eslint-disable-line react-hooks/exhaustive-deps

  const reveal = useCallback((id: string, o = { expand: true }) => {
    const path = pathOf(id).map((n) => n.id);
    setOpen((prev) => { const next = new Set(prev); path.slice(0, -1).forEach((p) => next.add(p)); if (o.expand) next.add(id); return next; });
    after(() => focus(id));
  }, [focus]);

  // Chọn từ ngoài (liên kết, tìm kiếm, panel) → mở đường dẫn tới node.
  const lastPick = useRef(selected);
  useEffect(() => { if (selected && selected !== lastPick.current) { if (!visible(NODES.get(selected)!)) setFilter('all'); reveal(selected); } lastPick.current = selected; }, [selected, reveal, visible]);

  const toggle = useCallback((id: string) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) descendants(id).forEach((x) => next.delete(x));
      else {
        next.add(id);
        // Mở một nhánh lớn thì gập các nhánh lớn khác để bản đồ luôn dễ đọc.
        if (ROOT.children!.some((c) => c.id === id) && prev.size < 20) ROOT.children!.filter((c) => c.id !== id).forEach((c) => descendants(c.id).forEach((x) => next.delete(x)));
      }
      return next;
    });
    after(() => focus(id));
  }, [focus]);
  const pick = useCallback((id: string) => {
    lastPick.current = id;
    onSelect(id);
    if (id !== 'root' && NODES.get(id)!.children && !open.has(id)) toggle(id);
  }, [onSelect, open, toggle]);

  const nodes = useMemo<MapNodeT[]>(() => placed.map((p) => {
    const all = nodeTasks(s.tasks, p.node.id);
    const own = s.tasks.filter((t) => t.nodeId === p.node.id);
    const kids = (p.node.children ?? []).filter(visible);
    return { id: p.node.id, type: 'map', position: { x: p.x, y: p.y }, width: p.w, height: p.h, className: 'enter', draggable: false, selectable: false, focusable: false, data: { p, open: open.has(p.node.id), hasKids: kids.length > 0, kidCount: kids.length, selected: p.node.id === selected, dim: filter !== 'all' && p.node.who !== filter && p.depth > 0, status: rollup(all), tasks: own, done: all.filter((t) => t.status === 'completed').length, total: all.length, mobile, onPick: pick, onToggle: toggle } };
  }), [placed, s.tasks, selected, open, filter, mobile, pick, toggle, visible]);
  const edges = useMemo<Edge[]>(() => placed.filter((p) => p.parent).map((p) => ({ id: `e-${p.node.id}`, type: 'map', source: p.parent!, target: p.node.id, sourceHandle: p.parent === 'root' ? (mobile ? 'b' : p.side === 1 ? 'r' : 'l') : 'out', targetHandle: 'in', focusable: false, selectable: false, style: { stroke: BRANCH[p.branch].c, strokeWidth: p.depth === 1 ? 2.5 : 1.5, opacity: p.depth === 1 ? .6 : .45 } })), [placed, mobile]);

  const choose = (id: string) => { setQ(''); setSearchOpen(false); if (!visible(NODES.get(id)!)) setFilter('all'); lastPick.current = id; onSelect(id); reveal(id); };
  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className="z-20 flex flex-wrap items-center gap-2 border-b border-line bg-card px-3 py-2">
        <div className="relative min-w-40 flex-1 lg:max-w-xs">
          <Search size={17} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-2" aria-hidden />
          <input type="search" role="combobox" aria-expanded={searchOpen && !!q} aria-controls="map-results" className="field !pl-9" placeholder="Tìm trong mindmap…" aria-label="Tìm trong mindmap" value={q} onFocus={() => setSearchOpen(true)} onBlur={() => setTimeout(() => setSearchOpen(false), 150)} onChange={(e) => { setQ(e.target.value); setSearchOpen(true); }} onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) choose(results[0].id); if (e.key === 'Escape') setQ(''); }} />
          {searchOpen && q.trim() && <ul id="map-results" role="listbox" className="absolute top-full right-0 left-0 z-30 mt-1 max-h-80 overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-xl">{results.length ? results.map((n) => <li key={n.id} role="option" aria-selected={false}><button onMouseDown={(e) => e.preventDefault()} onClick={() => choose(n.id)} className="w-full rounded-lg px-3 py-2 text-left hover:bg-teal-50"><span className="block text-sm font-medium">{n.title}</span><span className="block truncate text-xs text-ink-2">{pathOf(n.id).slice(1, -1).map((p) => p.title).join(' › ') || 'Nhánh chính'}</span></button></li>) : <li className="px-3 py-3 text-sm text-ink-2">Không có mục nào khớp. Thử từ khác, ví dụ “folic”, “rubella”.</li>}</ul>}
        </div>
        <div role="group" aria-label="Lọc theo người thực hiện" className="flex gap-1">{(['all', 'wife', 'husband', 'couple'] as Filter[]).map((f) => <button key={f} aria-pressed={filter === f} onClick={() => { setFilter(f); after(() => fit(null)); }} className={`min-h-10 rounded-lg px-2.5 text-sm font-semibold sm:px-3 ${filter === f ? 'bg-teal-800 text-white' : 'text-ink-2 hover:bg-teal-50'}`}>{f === 'all' ? 'Tất cả' : WHO_LABEL[f]}</button>)}</div>
        <div role="toolbar" aria-label="Điều khiển bản đồ" className="flex lg:ml-auto">
          <Tool label="Mở tất cả (Expand All)" text="Mở hết" icon={UnfoldVertical} onClick={() => { setOpen(new Set(ALL_PARENTS)); after(() => fit(null)); notify('Đã mở toàn bộ. Phóng to để đọc, hoặc dùng ô tìm kiếm.'); }} />
          <Tool label="Thu gọn tất cả (Collapse All)" text="Thu gọn" icon={FoldVertical} onClick={() => { setOpen(new Set(['root'])); after(() => fit(null)); }} />
          <Tool label="Vừa màn hình (Fit to Screen)" icon={Maximize} onClick={() => fit(null)} />
          <Tool label="Phóng to" icon={Plus} onClick={() => void flow.zoomIn({ duration: 200 })} />
          <Tool label="Thu nhỏ" icon={Minus} onClick={() => void flow.zoomOut({ duration: 200 })} />
          <Tool label="Đặt lại (Reset View)" icon={RotateCcw} onClick={() => { setOpen(new Set(['root'])); setFilter('all'); setQ(''); onSelect(''); after(() => fit(null)); }} />
        </div>
      </div>
      <div ref={wrap} className="relative min-h-0 flex-1 bg-paper" data-testid="map">
        <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes} minZoom={.05} maxZoom={2} nodesDraggable={false} nodesConnectable={false} elementsSelectable={false} panOnScroll={mobile} zoomOnDoubleClick={false} onlyRenderVisibleElements={false} deleteKeyCode={null} />
        <div className="pointer-events-none absolute bottom-3 left-3 hidden gap-3 rounded-lg bg-card/90 px-3 py-1.5 text-xs text-ink-2 md:flex">{(['completed', 'in_progress', 'medical_review', 'not_started'] as Status[]).map((x) => <span key={x} className="inline-flex items-center gap-1"><StatusIcon status={x} size={13} />{STATUS_LABEL[x][0]}</span>)}<span className="inline-flex items-center gap-1"><AlertTriangle size={13} className="text-coral-600" />Cảnh báo y tế</span></div>
      </div>
    </div>
  );
}

export default function MindmapPage({ param }: { param: string }) {
  const wide = useMedia('(min-width: 1024px)');
  const selected = NODES.has(param) ? param : '';
  const select = useCallback((id: string) => go(id ? `mindmap/${id}` : 'mindmap'), []);
  return (
    <div className="flex h-full min-h-0">
      <h1 className="sr-only">Mindmap tương tác</h1>
      <div className="min-w-0 flex-1"><ReactFlowProvider><Canvas selected={selected} onSelect={select} /></ReactFlowProvider></div>
      {wide && selected && <aside aria-label="Chi tiết" className="w-[25rem] shrink-0 overflow-y-auto border-l border-line bg-card"><DetailPanel key={selected} id={selected} onSelect={select} onClose={() => select('')} /></aside>}
      {!wide && selected && <Modal variant="sheet" title={NODES.get(selected)!.title} onClose={() => select('')}><div className="-mx-5 -mt-5"><DetailPanel key={selected} id={selected} onSelect={select} /></div></Modal>}
      {param && !selected && <p className="sr-only" role="alert">Không tìm thấy mục được liên kết.</p>}
    </div>
  );
}
