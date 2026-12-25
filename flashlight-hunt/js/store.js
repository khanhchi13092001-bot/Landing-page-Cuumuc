/* Saving. Words, regions and settings go in localStorage. The picture and recordings are too
   big for it, so they go in IndexedDB, with localStorage as the fallback. */
(function () {
  'use strict';
  const FLH = (window.FLH = window.FLH || {});
  const KEY = 'flashlight-hunt';
  const MEDIA_PREFIX = KEY + ':media:';
  const RADIUS = { min: 90, max: 120, start: 105 };

  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const blank = () => ({ version: 1, radius: RADIUS.start, image: null, words: [] });

  let dbPromise = null;
  function db() {
    dbPromise = dbPromise || new Promise((resolve, reject) => {
      const open = indexedDB.open(KEY, 1);
      open.onupgradeneeded = () => open.result.createObjectStore('media');
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
      open.onblocked = () => reject(new Error('blocked'));
    });
    return dbPromise;
  }

  async function run(mode, action) {
    const store = (await db()).transaction('media', mode).objectStore('media');
    return new Promise((resolve, reject) => {
      const request = action(store);
      store.transaction.oncomplete = () => resolve(request.result);
      store.transaction.onerror = store.transaction.onabort = () => reject(store.transaction.error);
    });
  }

  const toDataUrl = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

  function fromDataUrl(url) {
    const comma = url.indexOf(',');
    const bytes = Uint8Array.from(atob(url.slice(comma + 1)), (c) => c.charCodeAt(0));
    return new Blob([bytes], { type: url.slice(5, url.indexOf(';')) });
  }

  /* Resolves to true when the file was really saved. */
  async function putMedia(id, blob) {
    try {
      await run('readwrite', (s) => s.put(blob, id));
      return true;
    } catch (_) {
      try {
        localStorage.setItem(MEDIA_PREFIX + id, await toDataUrl(blob));
        return true;
      } catch (__) {
        return false;
      }
    }
  }

  async function getMedia(id) {
    try {
      const blob = await run('readonly', (s) => s.get(id));
      if (blob) return blob;
    } catch (_) { /* try the fallback */ }
    try {
      const url = localStorage.getItem(MEDIA_PREFIX + id);
      return url ? fromDataUrl(url) : null;
    } catch (_) {
      return null;
    }
  }

  /* Remove pictures and recordings that the saved game no longer uses. */
  async function sweep(project) {
    const used = new Set(project.words.filter((w) => w.audio).map((w) => w.audio.id));
    if (project.image) used.add(project.image.id);
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(MEDIA_PREFIX) && !used.has(k.slice(MEDIA_PREFIX.length)))
        .forEach((k) => localStorage.removeItem(k));
      const ids = await run('readonly', (s) => s.getAllKeys());
      for (const id of ids) if (!used.has(id)) await run('readwrite', (s) => s.delete(id));
    } catch (_) { /* leftovers are harmless */ }
  }

  function save(project) {
    try {
      localStorage.setItem(KEY, JSON.stringify(project));
      return true;
    } catch (_) {
      return false;
    }
  }

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      if (data && data.version === 1 && Array.isArray(data.words)) {
        const project = Object.assign(blank(), data);
        project.radius = FLH.geo.clamp(Number(project.radius) || RADIUS.start, RADIUS.min, RADIUS.max);
        return project;
      }
    } catch (_) { /* start fresh */ }
    return blank();
  }

  const readyWords = (project) => project.words.filter((w) => w.text.trim() && w.region);

  FLH.store = { RADIUS, newId, blank, load, save, putMedia, getMedia, sweep, readyWords };
})();
