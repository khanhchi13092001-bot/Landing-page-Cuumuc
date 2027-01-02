import { useSyncExternalStore } from 'react';
export const useMedia = (q: string) => useSyncExternalStore((l) => { const m = matchMedia(q); m.addEventListener('change', l); return () => m.removeEventListener('change', l); }, () => matchMedia(q).matches);
