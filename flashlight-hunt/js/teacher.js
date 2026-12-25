/* Teacher mode: picture, words, recordings and regions. */
(function () {
  'use strict';
  const FLH = (window.FLH = window.FLH || {});
  const { geo, store, audio } = FLH;
  const $ = (id) => document.getElementById(id);
  const SVG = 'http://www.w3.org/2000/svg';
  const MAX_SIDE = 2400;     // bigger pictures are scaled down
  const MIN_SIZE = 14;       // smallest region, in screen pixels
  const CLOSE_AT = 16;       // tapping this near the first point closes a polygon

  let app;                   // { project, imageUrl, unsaved }
  let selected = null;       // word id
  let tool = 'rect';
  let drawing = false;       // waiting for, or in the middle of, a new region
  let draft = null;          // { type: 'rect', from, to } or { type: 'poly', points, at }
  let drag = null;           // region being moved or resized
  let toastTimer = 0;

  const project = () => app.project;
  const word = (id) => project().words.find((w) => w.id === id);
  const size = () => ({ x: 0, y: 0, w: $('board').clientWidth, h: $('board').clientHeight });

  function node(tag, props, ...kids) {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  }

  function icon(name) {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(SVG, 'use');
    use.setAttribute('href', '#i-' + name);
    svg.append(use);
    return svg;
  }

  /* ---------- saving and messages ---------- */

  function save() {
    const ok = store.save(project());
    $('saved').textContent = ok && !app.unsaved ? 'Saved on this device' : 'Not saved. Keep this tab open.';
    $('saved').classList.toggle('is-bad', !ok || !!app.unsaved);
    showReady();
  }

  function toast(message, action, onAction) {
    clearTimeout(toastTimer);
    const box = $('toast');
    box.replaceChildren(node('span', { textContent: message }));
    if (action) box.append(node('button', { type: 'button', textContent: action, onclick: () => { box.hidden = true; onAction(); } }));
    box.hidden = false;
    toastTimer = setTimeout(() => { box.hidden = true; }, action ? 9000 : 5000);
  }

  async function keep(id, blob) {
    if (!(await store.putMedia(id, blob))) {
      app.unsaved = true;
      toast('This browser has no room to save that file. It works until you close the tab.');
    }
  }

  function showReady() {
    const { words, image } = project();
    const ready = store.readyWords(project()).length;
    let text = '';
    if (!image) text = 'Add a picture to begin.';
    else if (!words.length) text = 'Add the words students will hunt for.';
    else if (ready < words.length) {
      const left = words.length - ready;
      text = left + (left === 1 ? ' word still needs' : ' words still need') + ' a name or an area, and won’t be in the game.';
    } else text = ready + (ready === 1 ? ' word' : ' words') + ' ready to play.';
    $('ready').textContent = text;
    $('play').disabled = $('preview').disabled = !image || !ready;
  }

  /* ---------- picture ---------- */

  function measure(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => resolve({ img, url, w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
      img.src = url;
    });
  }

  async function shrink(pic, blob) {
    const scale = MAX_SIDE / Math.max(pic.w, pic.h);
    if (scale >= 1) return blob;
    const c = document.createElement('canvas');
    c.width = Math.round(pic.w * scale);
    c.height = Math.round(pic.h * scale);
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(pic.img, 0, 0, c.width, c.height);
    return (await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88))) || blob;
  }

  async function setPicture(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      toast('Please choose a JPG, PNG or WEBP picture.');
      return;
    }
    try {
      const first = await measure(file);
      const blob = await shrink(first, file);
      URL.revokeObjectURL(first.url);
      await usePicture(blob);
    } catch (_) {
      toast('That picture could not be opened. Please try another file.');
    }
  }

  async function usePicture(blob) {
    const pic = await measure(blob);
    const id = store.newId();
    await keep(id, blob);
    if (app.imageUrl) URL.revokeObjectURL(app.imageUrl);
    app.imageUrl = pic.url;
    project().image = { id, w: pic.w, h: pic.h };
    // The old areas belong to the old picture.
    const old = project().words.filter((w) => w.region).map((w) => [w.id, w.region]);
    project().words.forEach((w) => { w.region = null; });
    stopDrawing();
    save();
    render();
    if (old.length) {
      toast('New picture added. Draw the areas again.', 'Keep old areas', () => {
        for (const [wordId, region] of old) if (word(wordId)) word(wordId).region = region;
        stopDrawing();
        save();
        render();
      });
    }
  }

  async function loadSample() {
    const sample = FLH.sample;
    project().words = sample.words.map((w) => ({ id: store.newId(), text: w.text, region: null, audio: null }));
    await usePicture(new Blob([sample.svg], { type: 'image/svg+xml' }));
    project().words.forEach((w, i) => { w.region = sample.words[i].region; });
    $('toast').hidden = true;
    selected = null;
    stopDrawing();
    save();
    render();
  }

  /* ---------- words ---------- */

  function addWord(text) {
    const w = { id: store.newId(), text, region: null, audio: null };
    project().words.push(w);
    save();
    select(w.id);
    $('words').lastElementChild.scrollIntoView({ block: 'nearest' });
  }

  function select(id) {
    selected = id;
    draft = null;
    drawing = !!(id && project().image && !word(id).region);
    render();
  }

  function removeWord(id) {
    const list = project().words;
    const at = list.findIndex((w) => w.id === id);
    const [gone] = list.splice(at, 1);
    if (selected === id) { selected = null; stopDrawing(); }
    save();
    render();
    toast('Deleted “' + (gone.text || 'word') + '”.', 'Undo', () => {
      project().words.splice(Math.min(at, project().words.length), 0, gone);
      save();
      render();
    });
  }

  async function setRecording(w, file) {
    const id = store.newId();
    try {
      await audio.prepare(id, file);
    } catch (_) {
      toast('This browser can’t play that file. Try an MP3, M4A or WAV.');
      return;
    }
    await keep(id, file);
    w.audio = { id, name: file.name };
    save();
    renderWords();
  }

  function wordCard(w) {
    const name = node('input', { type: 'text', value: w.text, maxLength: 40, className: 'word-name', autocomplete: 'off' });
    name.setAttribute('aria-label', 'Word');
    name.addEventListener('focus', () => {
      if (selected === w.id) return;
      // Select without redrawing the list, so the cursor stays put.
      selected = w.id;
      draft = null;
      drawing = !!(project().image && !w.region);
      document.querySelectorAll('.word').forEach((c) => c.classList.toggle('is-on', c.dataset.id === w.id));
      renderBoard();
    });
    name.addEventListener('input', () => { w.text = name.value; save(); renderBoard(); });
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') name.blur(); });

    const listen = node('button', { type: 'button', className: 'btn icon-btn', title: 'Listen' }, icon('speaker'));
    listen.setAttribute('aria-label', 'Listen to ' + (w.text || 'word'));
    listen.addEventListener('click', () => { audio.unlock(); if (w.text.trim() || w.audio) audio.say(w); });

    const trash = node('button', { type: 'button', className: 'btn icon-btn danger', title: 'Delete' }, icon('trash'));
    trash.setAttribute('aria-label', 'Delete ' + (w.text || 'word'));
    trash.addEventListener('click', () => removeWord(w.id));

    const area = node('button', { type: 'button', className: 'btn small area' + (w.region ? '' : ' todo') },
      icon(w.region ? 'check' : 'pen'), w.region ? 'Redraw area' : 'Draw area');
    area.disabled = !project().image;
    area.addEventListener('click', () => {
      selected = w.id;
      draft = null;
      drawing = true;
      render();
      $('board-wrap').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });

    const file = node('input', { type: 'file', accept: 'audio/*,.mp3,.m4a,.wav,.ogg', className: 'visually-hidden' });
    file.addEventListener('change', () => { if (file.files[0]) setRecording(w, file.files[0]); });
    const upload = node('label', { className: 'btn small' }, icon('mic'), node('span', { textContent: w.audio ? w.audio.name : 'Upload audio' }), file);
    const row = node('div', { className: 'word-row' }, area, upload);
    if (w.audio) {
      upload.title = 'Replace ' + w.audio.name;
      const clear = node('button', { type: 'button', className: 'btn small', textContent: 'Use computer voice' });
      clear.addEventListener('click', () => { w.audio = null; save(); renderWords(); });
      row.append(clear);
    }

    const card = node('li', { className: 'word' + (selected === w.id ? ' is-on' : '') },
      node('div', { className: 'word-row' }, name, listen, trash), row);
    card.dataset.id = w.id;
    return card;
  }

  function renderWords() {
    $('words').replaceChildren(...project().words.map(wordCard));
    $('no-words').hidden = project().words.length > 0;
  }

  /* ---------- drawing board ---------- */

  function stopDrawing() {
    draft = null;
    drawing = false;
  }

  function draw(tag, attrs, parent) {
    const n = document.createElementNS(SVG, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    (parent || $('regions')).append(n);
    return n;
  }

  const list = (pts) => pts.map((p) => p.join(',')).join(' ');

  function handle(x, y, kind, index) {
    const g = draw('g', { class: 'handle ' + kind, 'data-index': index });
    draw('circle', { cx: x, cy: y, r: 20, class: 'reach' }, g);
    if (kind === 'point') draw('circle', { cx: x, cy: y, r: 7 }, g);
    else draw('rect', { x: x - 7, y: y - 7, width: 14, height: 14, rx: 3 }, g);
  }

  function renderBoard() {
    const has = !!project().image;
    $('drop').hidden = has;
    $('board-wrap').hidden = !has;
    $('tools').hidden = !has;
    if (!has) return;

    const area = { x: 0, y: 0, w: $('board-wrap').clientWidth, h: Math.max(260, window.innerHeight * 0.68) };
    const fit = geo.fit(project().image.w, project().image.h, area);
    $('board').style.width = fit.w + 'px';
    $('board').style.height = fit.h + 'px';
    if ($('picture').src !== app.imageUrl) $('picture').src = app.imageUrl;

    const svg = $('regions');
    svg.replaceChildren();
    svg.classList.toggle('is-drawing', drawing);
    const box = { x: 0, y: 0, w: fit.w, h: fit.h };
    const on = word(selected);

    const ordered = project().words.filter((w) => w.region && !(drawing && w === on)).sort((a, b) => (a === on) - (b === on));
    for (const w of ordered) {
      const pts = geo.toPixels(w.region, box);
      const b = geo.bounds(pts);
      draw('polygon', { points: list(pts), class: 'region' + (w === on ? ' is-on' : ''), 'data-id': w.id });
      const text = draw('text', { x: b.x + b.w / 2, y: b.y + b.h / 2, class: 'region-name' });
      text.textContent = w.text;
    }
    if (on && on.region && !drawing) {
      const pts = geo.toPixels(on.region, box);
      if (on.region.type === 'rect') pts.forEach(([x, y], i) => handle(x, y, 'corner', i));
      else {
        const b = geo.bounds(pts);
        draw('path', { d: `M${b.x} ${b.y}h${b.w + 14}v${b.h + 14}h${-b.w - 14}z`, class: 'frame' });
        handle(b.x + b.w + 14, b.y + b.h + 14, 'scale', 0);
        pts.forEach(([x, y], i) => handle(x, y, 'point', i));
      }
    }
    if (draft && draft.type === 'rect') {
      const b = geo.bounds([draft.from, draft.to]);
      draw('rect', { x: b.x, y: b.y, width: b.w, height: b.h, class: 'draft' });
    }
    if (draft && draft.type === 'poly') {
      draw('polyline', { points: list(draft.at ? [...draft.points, draft.at] : draft.points), class: 'draft' });
      draft.points.forEach(([x, y], i) => draw('circle', { cx: x, cy: y, r: i ? 5 : 9, class: i ? 'dot' : 'dot first' }));
    }
    renderTools(on);
  }

  function renderTools(on) {
    $('tool-rect').setAttribute('aria-pressed', tool === 'rect');
    $('tool-poly').setAttribute('aria-pressed', tool === 'poly');
    const name = on && on.text.trim() ? '“' + on.text.trim() + '”' : 'this word';
    const points = draft && draft.type === 'poly' ? draft.points.length : 0;
    let hint = 'Choose a word, then draw its area on the picture.';
    if (drawing && tool === 'rect') hint = 'Drag a box around ' + name + '.';
    else if (drawing) hint = points > 2 ? 'Tap the first point to finish.' : 'Tap points around ' + name + '.';
    else if (on && on.region) hint = 'Drag ' + name + ' to move it. Drag a handle to change its shape.';
    $('hint').textContent = hint;
    $('poly-undo').hidden = !points;
    $('poly-done').hidden = points < 3;
    $('draw-cancel').hidden = !(drawing && on && (on.region || points));
  }

  function render() {
    renderWords();
    renderBoard();
    showReady();
    $('radius').value = project().radius;
    $('radius-value').textContent = project().radius + ' px';
    $('new-game').hidden = !project().image && !project().words.length;
  }

  function setRegion(region) {
    word(selected).region = region;
    stopDrawing();
    save();
    render();
  }

  const inBoard = (e) => {
    const r = $('regions').getBoundingClientRect();
    return [geo.clamp(e.clientX - r.left, 0, r.width), geo.clamp(e.clientY - r.top, 0, r.height)];
  };

  function finishPolygon() {
    if (!draft || draft.points.length < 3) return;
    const { w, h } = size();
    const b = geo.bounds(draft.points);
    if (b.w < MIN_SIZE || b.h < MIN_SIZE) { toast('That area is too small. Try a bigger one.'); return; }
    setRegion({ type: 'poly', points: draft.points.map(([x, y]) => [x / w, y / h]) });
  }

  function onDown(e) {
    if (!e.isPrimary || e.button !== 0) return;
    const at = inBoard(e);
    if (drawing && word(selected)) {
      e.preventDefault();
      if (tool === 'rect') {
        draft = { type: 'rect', from: at, to: at };
        $('regions').setPointerCapture(e.pointerId);
      } else if (!draft) {
        draft = { type: 'poly', points: [at], at: null };
      } else if (draft.points.length > 2 && Math.hypot(at[0] - draft.points[0][0], at[1] - draft.points[0][1]) < CLOSE_AT) {
        finishPolygon();
        return;
      } else {
        const end = draft.points[draft.points.length - 1];
        // The second tap of a double tap is not a new point.
        if (Math.hypot(at[0] - end[0], at[1] - end[1]) > 4) draft.points.push(at);
        draft.at = null;
      }
      renderBoard();
      return;
    }
    const grip = e.target.closest('.handle');
    const id = grip ? selected : e.target.dataset.id;
    if (!id) { if (selected) select(null); return; }
    e.preventDefault();
    if (id !== selected) select(id);
    drag = {
      from: at, index: grip ? Number(grip.dataset.index) : -1, moved: false,
      kind: !grip ? 'move' : ['corner', 'scale', 'point'].find((k) => grip.classList.contains(k)),
      points: geo.toPixels(word(id).region, size()),
    };
    $('regions').setPointerCapture(e.pointerId);
  }

  function onMove(e) {
    if (!e.isPrimary) return;
    if (draft) {
      if (draft.type === 'rect') draft.to = inBoard(e);
      else draft.at = e.pointerType === 'mouse' ? inBoard(e) : null;
      renderBoard();
    } else if (drag) {
      const at = inBoard(e);
      if (!drag.moved && Math.hypot(at[0] - drag.from[0], at[1] - drag.from[1]) < 3) return;
      drag.moved = true;
      reshape(at);
      renderBoard();
    }
  }

  function reshape(at) {
    const { w, h } = size();
    const region = word(selected).region;
    const b = geo.bounds(drag.points);
    let pts = drag.points;
    if (drag.kind === 'move') {
      const dx = geo.clamp(at[0] - drag.from[0], -b.x, w - b.x - b.w);
      const dy = geo.clamp(at[1] - drag.from[1], -b.y, h - b.y - b.h);
      pts = pts.map(([x, y]) => [x + dx, y + dy]);
    } else if (drag.kind === 'corner') {
      const fixed = pts[(drag.index + 2) % 4];
      const away = (v, f, start) => (start < f ? Math.min(v, f - MIN_SIZE) : Math.max(v, f + MIN_SIZE));
      const corner = pts[drag.index];
      const moved = geo.bounds([fixed, [away(at[0], fixed[0], corner[0]), away(at[1], fixed[1], corner[1])]]);
      Object.assign(region, { x: moved.x / w, y: moved.y / h, w: moved.w / w, h: moved.h / h });
      return;
    } else if (drag.kind === 'scale') {
      const sx = geo.clamp((b.w + at[0] - drag.from[0]) / b.w, MIN_SIZE / b.w, (w - b.x) / b.w);
      const sy = geo.clamp((b.h + at[1] - drag.from[1]) / b.h, MIN_SIZE / b.h, (h - b.y) / b.h);
      pts = pts.map(([x, y]) => [b.x + (x - b.x) * sx, b.y + (y - b.y) * sy]);
    } else {
      pts = pts.map((p, i) => (i === drag.index ? at : p));
    }
    if (region.type === 'rect') { region.x = pts[0][0] / w; region.y = pts[0][1] / h; }
    else region.points = pts.map(([x, y]) => [x / w, y / h]);
  }

  function onUp() {
    if (draft && draft.type === 'rect') {
      const b = geo.bounds([draft.from, draft.to]);
      const { w, h } = size();
      if (b.w >= MIN_SIZE && b.h >= MIN_SIZE) setRegion({ type: 'rect', x: b.x / w, y: b.y / h, w: b.w / w, h: b.h / h });
      else { draft = null; renderBoard(); }
    } else if (drag) {
      if (drag.moved) save();
      drag = null;
    }
  }

  function setTool(next) {
    tool = next;
    draft = null;
    renderBoard();
  }

  /* ---------- start ---------- */

  function init(shared) {
    app = shared;

    $('file').addEventListener('change', (e) => { if (e.target.files[0]) setPicture(e.target.files[0]); e.target.value = ''; });
    $('choose').addEventListener('click', () => $('file').click());
    $('change').addEventListener('click', () => $('file').click());
    $('sample').addEventListener('click', loadSample);
    const drop = $('stage-panel');
    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('is-over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('is-over'));
    drop.addEventListener('drop', (e) => {
      e.preventDefault();
      drop.classList.remove('is-over');
      if (e.dataTransfer.files[0]) setPicture(e.dataTransfer.files[0]);
    });

    $('add-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = $('new-word').value.trim();
      if (!text) { $('new-word').focus(); return; }
      $('new-word').value = '';
      addWord(text);
    });

    $('tool-rect').addEventListener('click', () => setTool('rect'));
    $('tool-poly').addEventListener('click', () => setTool('poly'));
    $('poly-undo').addEventListener('click', () => { draft.points.pop(); if (!draft.points.length) draft = null; renderBoard(); });
    $('poly-done').addEventListener('click', finishPolygon);
    const cancel = () => { draft = null; if (word(selected) && word(selected).region) drawing = false; renderBoard(); };
    $('draw-cancel').addEventListener('click', cancel);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawing && !$('teacher').hidden) cancel(); });

    const svg = $('regions');
    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', () => {
      if (draft && draft.type === 'rect') draft = null;
      if (drag && drag.moved) save();
      drag = null;
      renderBoard();
    });

    $('radius').addEventListener('input', (e) => {
      project().radius = Number(e.target.value);
      $('radius-value').textContent = project().radius + ' px';
      save();
    });

    $('new-game').addEventListener('click', () => $('clear').showModal());
    $('clear').addEventListener('close', () => {
      if ($('clear').returnValue !== 'clear') return;
      $('clear').returnValue = '';
      if (app.imageUrl) URL.revokeObjectURL(app.imageUrl);
      app.imageUrl = null;
      app.unsaved = false;
      app.project = store.blank();
      selected = null;
      stopDrawing();
      $('toast').hidden = true;
      save();
      store.sweep(project());
      render();
    });

    // `render` replaces the word list, so on resize only the board is redrawn.
    new ResizeObserver(() => { if (!$('teacher').hidden && !drag) { if (draft) draft = null; renderBoard(); } }).observe($('board-wrap'));
    window.addEventListener('resize', () => { if (!$('teacher').hidden) renderBoard(); });

    const checkVoice = () => { $('no-voice').hidden = audio.hasEnglishVoice(); };
    setTimeout(checkVoice, 2000); // voices load late in some browsers
    if (window.speechSynthesis && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', checkVoice);
  }

  function open() {
    $('teacher').hidden = false;
    stopDrawing();
    render();
  }

  function close() {
    audio.stop();
    $('toast').hidden = true;
    $('teacher').hidden = true;
  }

  FLH.teacher = { init, open, close, toast };
})();
