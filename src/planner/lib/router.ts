import { useSyncExternalStore } from 'react';

const sub = (l: () => void) => { window.addEventListener('hashchange', l); return () => window.removeEventListener('hashchange', l); };
const get = () => location.hash;
/** #/trang/tham-so */
export function useRoute(): { page: string; param: string } {
  const [page = '', ...rest] = useSyncExternalStore(sub, get).replace(/^#\/?/, '').split('/');
  let param = rest.join('/');
  try { param = decodeURIComponent(param); } catch { /* giữ nguyên nếu mã hóa sai */ }
  return { page: page || 'tong-quan', param };
}
export const go = (path: string) => { location.hash = `#/${path}`; };
