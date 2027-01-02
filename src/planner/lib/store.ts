import { useSyncExternalStore } from 'react';
import type { AppState, Attachment, Task } from '../types';
import { defaultState } from './defaults';
import { today } from './dates';
import { clearFiles, exportFiles, importFiles } from './files';
import { looksLikeBackup, normalize } from './normalize';

const KEY = 'preconception-planner:v1';
let error = '';
let state = load();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function load(): AppState {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
    return raw ? normalize(JSON.parse(raw)) : defaultState();
  } catch {
    error = raw ? 'Dữ liệu đã lưu bị hỏng. Bản gốc được giữ lại trong trình duyệt; bạn có thể khôi phục từ tệp sao lưu.' : 'Trình duyệt đang chặn lưu trữ. Dữ liệu sẽ mất khi đóng trang – hãy xuất bản sao lưu.';
    try { if (raw) localStorage.setItem(`${KEY}:corrupt`, raw); } catch { /* không lưu được thì thôi */ }
    return defaultState();
  }
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); error = ''; } catch {
    error = 'Không lưu được dữ liệu vào trình duyệt (hết dung lượng hoặc bị chặn). Hãy xuất bản sao lưu ngay.';
  }
}
/** Mutator nhận bản sao sâu, sửa trực tiếp rồi lưu. */
export function update(fn: (s: AppState) => void) {
  const next = structuredClone(state);
  fn(next);
  state = next;
  persist(); emit();
}
export const getState = () => state;
export function setTask(id: string, fn: (t: Task) => Task) { update((s) => { s.tasks = s.tasks.map((t) => (t.id === id ? fn(t) : t)); }); }

if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); emit(); } });

const sub = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useStore = () => useSyncExternalStore(sub, () => state);
export const useStoreError = () => useSyncExternalStore(sub, () => error);

const attachments = (s: AppState): Attachment[] => [...s.tasks.flatMap((t) => t.files), ...s.labs.flatMap((l) => l.files)];
export async function exportBackup(): Promise<Blob> {
  update((s) => { s.lastBackup = today(); });
  const files = await exportFiles(attachments(state));
  return new Blob([JSON.stringify({ app: 'preconception-planner', version: 1, exportedAt: new Date().toISOString(), state, files }, null, 2)], { type: 'application/json' });
}
export function parseBackup(text: string): { state: AppState; files: unknown; exportedAt: string } {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { throw new Error('Tệp không phải JSON hợp lệ.'); }
  if (!looksLikeBackup(raw)) throw new Error('Đây không phải bản sao lưu của Preconception Planner.');
  const r = raw as { state: unknown; files?: unknown; exportedAt?: unknown };
  return { state: normalize(r.state), files: r.files, exportedAt: typeof r.exportedAt === 'string' ? r.exportedAt : '' };
}
export async function restoreBackup(b: ReturnType<typeof parseBackup>) {
  await importFiles(b.files);
  state = b.state; persist(); emit();
}
export async function resetAll() {
  await clearFiles().catch(() => undefined);
  state = defaultState(); persist(); emit();
}
