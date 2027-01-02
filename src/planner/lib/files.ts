import type { Attachment } from '../types';
import { newId } from './normalize';

/** Tệp đính kèm nằm trong IndexedDB của trình duyệt (localStorage quá nhỏ cho ảnh/PDF). */
const DB = 'preconception-planner', STORE = 'files';
export const MAX_FILE = 10 * 1024 * 1024;

function open(): Promise<IDBDatabase> {
  return new Promise((ok, fail) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
}
async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((ok, fail) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => ok(req.result);
      tx.onerror = tx.onabort = () => fail(tx.error);
    });
  } finally { db.close(); }
}
export async function saveFile(f: File): Promise<Attachment> {
  if (f.size > MAX_FILE) throw new Error(`“${f.name}” lớn hơn 10 MB.`);
  const id = newId('f');
  await run('readwrite', (s) => s.put(f, id));
  return { id, name: f.name, type: f.type, size: f.size };
}
export const getFile = (id: string) => run<Blob | undefined>('readonly', (s) => s.get(id));
export const deleteFile = (id: string) => run('readwrite', (s) => s.delete(id));
export const clearFiles = () => run('readwrite', (s) => s.clear());

const toDataUrl = (b: Blob) => new Promise<string>((ok, fail) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = () => fail(r.error); r.readAsDataURL(b); });
export async function exportFiles(list: Attachment[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const a of list) { const b = await getFile(a.id); if (b) out[a.id] = await toDataUrl(b); }
  return out;
}
export async function importFiles(data: unknown): Promise<void> {
  if (!data || typeof data !== 'object') return;
  for (const [id, url] of Object.entries(data)) {
    const m = typeof url === 'string' && /^data:([^;,]*)[^,]*;base64,(.*)$/s.exec(url);
    if (!m) continue;
    const bytes = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
    await run('readwrite', (s) => s.put(new Blob([bytes], { type: m[1] }), id));
  }
}
/** Chỉ mở trực tiếp ảnh và PDF; loại khác tải xuống để không chạy HTML lạ trong nguồn gốc của ứng dụng. */
export async function openFile(a: Attachment) {
  const b = await getFile(a.id);
  if (!b) throw new Error('Không tìm thấy tệp trên thiết bị này.');
  const url = URL.createObjectURL(b);
  const link = document.createElement('a');
  link.href = url;
  if (/^image\/(png|jpe?g|webp|gif)$|^application\/pdf$/.test(b.type)) link.target = '_blank'; else link.download = a.name;
  link.rel = 'noopener';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
