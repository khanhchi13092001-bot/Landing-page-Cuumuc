/* Student game: the dark picture, the flashlight and the hunt. */
(function () {
  'use strict';
  const FLH = (window.FLH = window.FLH || {});
  const { geo, audio } = FLH;
  const $ = (id) => document.getElementById(id);
  const NAVY = '#0a1236';
  const FOLLOW_MS = 45;      // how quickly the light catches up with the pointer
  const TAP_SLOP = 16;       // a finger may wobble this far and still be a tap
  const TOUCH_SLACK = 12;    // fingers may land this far outside a shape
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  let el, dark, fx;
  let project, words, preview, onExit;
  let phase = 'closed';      // closed | ready | asking | praising | ending | done
  let round = 0;             // changes to cancel anything still waiting
  let talk = 0;              // same, for the speaker button's animation
  let target = null;
  let found = new Map();     // word id -> how lit its region is, 0..1
  let box = { x: 0, y: 0, w: 1, h: 1 };
  let view = { w: 0, h: 0, dpr: 1 };
  let light = { x: 0, y: 0, tx: 0, ty: 0, size: 0 };
  let darkness = 1;
  let sparks = [];
  let press = null;
  let dirty = true;
  let frame = 0;
  let last = 0;

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const radius = () => Math.min(project.radius, 0.35 * Math.min(box.w, box.h));

  /* ---------- layout and drawing ---------- */

  function layout() {
    if (phase === 'closed') return;
    const w = el.game.clientWidth;
    const h = el.game.clientHeight;
    if (!w || !h) return;
    // Keep the light over the same part of the picture.
    const at = (x, y) => [(x - box.x) / box.w, (y - box.y) / box.h];
    const [lx, ly] = at(light.x, light.y);
    const [tx, ty] = at(light.tx, light.ty);
    const top = el.hud.offsetHeight;
    const pad = Math.min(16, w * 0.02);
    box = geo.fit(project.image.w, project.image.h, { x: pad, y: top, w: w - pad * 2, h: h - top - pad });
    light.x = box.x + lx * box.w;
    light.y = box.y + ly * box.h;
    light.tx = box.x + tx * box.w;
    light.ty = box.y + ty * box.h;

    Object.assign(el.scene.style, { left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px' });
    view = { w, h, dpr: Math.min(window.devicePixelRatio || 1, 2) };
    for (const c of [el.dark, el.fx]) {
      c.width = Math.round(w * view.dpr);
      c.height = Math.round(h * view.dpr);
    }
    drawOutlines();
    draw();
  }

  function trace(ctx, pts) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  }

  function draw() {
    dirty = false;
    dark.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    dark.clearRect(0, 0, view.w, view.h);
    if (darkness > 0) {
      dark.globalAlpha = darkness;
      dark.fillStyle = NAVY;
      dark.fillRect(0, 0, view.w, view.h);
      dark.globalCompositeOperation = 'destination-out';
      for (const word of words) {
        if (!found.has(word.id)) continue;
        dark.globalAlpha = found.get(word.id);
        trace(dark, geo.toPixels(word.region, box));
        dark.fill();
      }
      dark.globalAlpha = 1;
      const r = radius() * light.size;
      if (r > 1) {
        const beam = dark.createRadialGradient(light.x, light.y, 0, light.x, light.y, r);
        beam.addColorStop(0, 'rgba(0,0,0,1)');
        beam.addColorStop(0.68, 'rgba(0,0,0,1)');
        beam.addColorStop(0.86, 'rgba(0,0,0,.55)');
        beam.addColorStop(1, 'rgba(0,0,0,0)');
        dark.fillStyle = beam;
        dark.beginPath();
        dark.arc(light.x, light.y, r, 0, Math.PI * 2);
        dark.fill();
      }
      dark.globalCompositeOperation = 'source-over';
    }
    drawSparks();
  }

  function drawOutlines() {
    el.glow.replaceChildren();
    for (const word of words) {
      const lit = found.has(word.id);
      if (!lit && !preview) continue;
      const shape = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      shape.setAttribute('points', geo.toPixels(word.region, box).map((p) => p.join(',')).join(' '));
      shape.setAttribute('class', lit ? 'lit' : 'guide');
      el.glow.append(shape);
    }
  }

  function drawSparks() {
    fx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    fx.clearRect(0, 0, view.w, view.h);
    for (const s of sparks) {
      fx.save();
      fx.translate(s.x, s.y);
      fx.rotate(s.turn);
      fx.globalAlpha = Math.min(1, s.life / 300);
      fx.fillStyle = s.color;
      if (s.star) {
        fx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 ? s.size * 0.32 : s.size;
          fx.lineTo(Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r);
        }
        fx.closePath();
        fx.fill();
      } else {
        fx.fillRect(-s.size / 2, -s.size / 4, s.size, s.size / 2);
      }
      fx.restore();
    }
  }

  const COLORS = ['#ffd23f', '#ff6f61', '#3ddbb3', '#6cc4ff', '#ffffff', '#ff9de2'];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const between = (a, b) => a + Math.random() * (b - a);

  function sparkle(b) {
    if (calm.matches) return;
    for (let i = 0; i < 46; i++) {
      const a = between(0, Math.PI * 2);
      const speed = between(60, 260);
      sparks.push({
        x: b.x + b.w / 2 + Math.cos(a) * b.w * 0.45, y: b.y + b.h / 2 + Math.sin(a) * b.h * 0.45,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 60, fall: 160,
        turn: a, spin: between(-4, 4), size: between(5, 15), life: between(700, 1500), color: pick(COLORS), star: true,
      });
    }
  }

  function confetti(count) {
    if (calm.matches) return;
    for (let i = 0; i < count; i++) {
      sparks.push({
        x: between(0, view.w), y: between(-view.h * 0.5, -10), vx: between(-40, 40), vy: between(110, 260), fall: 30,
        turn: between(0, 6), spin: between(-6, 6), size: between(9, 18), life: 5500, color: pick(COLORS), star: i % 4 === 0,
      });
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(now - last, 60);
    last = now;

    const dx = light.tx - light.x;
    const dy = light.ty - light.y;
    if (dx || dy) {
      const k = Math.abs(dx) + Math.abs(dy) < 0.3 ? 1 : 1 - Math.exp(-dt / FOLLOW_MS);
      light.x += dx * k;
      light.y += dy * k;
      dirty = true;
    }
    if (phase !== 'ready' && light.size < 1) {
      light.size = Math.min(1, light.size + dt / 350);
      dirty = true;
    }
    for (const [id, lit] of found) {
      if (lit < 1) { found.set(id, Math.min(1, lit + dt / 450)); dirty = true; }
    }
    if ((phase === 'ending' || phase === 'done') && darkness > 0) {
      darkness = Math.max(0, darkness - dt / 2600);
      dirty = true;
    }
    if (sparks.length) {
      const s = dt / 1000;
      sparks = sparks.filter((p) => (p.life -= dt) > 0 && p.y < view.h + 30);
      for (const p of sparks) {
        p.vy += p.fall * s;
        p.x += p.vx * s;
        p.y += p.vy * s;
        p.turn += p.spin * s;
      }
      dirty = true;
    }
    if (dirty) draw();
  }

  /* ---------- the hunt ---------- */

  function showProgress() {
    const n = found.size;
    el.count.textContent = n + ' / ' + words.length;
    el.fill.style.width = (n / words.length) * 100 + '%';
    el.bar.setAttribute('aria-valuemax', words.length);
    el.bar.setAttribute('aria-valuenow', n);
  }

  function reset() {
    round++;
    audio.stop();
    found = new Map();
    target = null;
    darkness = 1;
    sparks = [];
    press = null;
    light.size = 0;
    phase = 'ready';
    el.end.hidden = true;
    el.tag.hidden = true;
    el.game.classList.remove('is-ending', 'is-playing');
    showProgress();
    layout();
  }

  function start() {
    audio.unlock();
    if (!preview) FLH.fullscreen(true);
    reset();
    el.start.hidden = true;
    el.game.classList.add('is-playing');
    ask();
  }

  function ask() {
    target = pick(words.filter((w) => !found.has(w.id)));
    phase = 'asking';
    el.listen.disabled = false;
    repeat();
  }

  function repeat() {
    if (phase !== 'asking') return;
    const mine = ++talk;
    el.listen.classList.add('is-talking');
    audio.say(target).then(() => {
      if (mine === talk) el.listen.classList.remove('is-talking');
    });
  }

  function answer(x, y, slack) {
    if (phase !== 'asking') return;
    // Two regions may share a word (two cats): either one is right.
    const name = target.text.trim().toLowerCase();
    const match = [target, ...words].find((w) => !found.has(w.id) && w.text.trim().toLowerCase() === name
      && geo.hit(geo.toPixels(w.region, box), x, y, slack));
    if (match) correct(match);
    else wrong();
  }

  function wrong() {
    audio.oops();
    for (const [node, name] of [[el.stage, 'shake'], [el.flash, 'flash']]) {
      node.classList.remove(name);
      void node.offsetWidth; // restart the animation
      node.classList.add(name);
    }
  }

  async function correct(word) {
    const mine = round;
    const stale = () => mine !== round;
    phase = 'praising';
    target = null;
    audio.stop();
    el.listen.disabled = true;
    el.listen.classList.remove('is-talking');
    found.set(word.id, 0);
    const b = geo.bounds(geo.toPixels(word.region, box));
    drawOutlines();
    showProgress();
    sparkle(b);
    audio.cheer();
    await wait(850);
    if (stale()) return;
    showTag(word);
    await audio.say(word);
    if (stale()) return;
    await wait(350);
    if (stale()) return;
    await audio.say(word);
    if (stale()) return;
    await wait(900);
    if (stale()) return;
    el.tag.hidden = true;
    if (found.size === words.length) finish();
    else ask();
  }

  /* The word appears only after its picture has been found. */
  function showTag(word) {
    const b = geo.bounds(geo.toPixels(word.region, box));
    el.tag.textContent = word.text.trim();
    el.tag.hidden = false;
    const w = el.tag.offsetWidth;
    const h = el.tag.offsetHeight;
    const above = b.y - h - 10;
    const y = above > el.hud.offsetHeight ? above : b.y + b.h + 10;
    el.tag.style.left = geo.clamp(b.x + b.w / 2 - w / 2, 8, view.w - w - 8) + 'px';
    el.tag.style.top = geo.clamp(y, 8, view.h - h - 8) + 'px';
  }

  async function finish() {
    const mine = round;
    phase = 'ending';
    el.game.classList.remove('is-playing');
    el.game.classList.add('is-ending');
    audio.fanfare();
    confetti(90);
    await wait(2600);
    if (mine !== round) return;
    phase = 'done';
    confetti(120);
    el.end.hidden = false;
    el.again.focus({ preventScroll: true });
  }

  /* ---------- pointer ---------- */

  function aim(e) {
    light.tx = e.clientX;
    light.ty = e.clientY;
  }

  function onDown(e) {
    if (!e.isPrimary || e.button !== 0) return;
    const inLight = Math.hypot(e.clientX - light.x, e.clientY - light.y) <= radius();
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, mouse: e.pointerType === 'mouse', inLight, moved: false };
    try { el.stage.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ }
    aim(e);
  }

  function onMove(e) {
    if (!e.isPrimary) return;
    aim(e);
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > TAP_SLOP) press.moved = true;
  }

  function onUp(e) {
    if (!press || e.pointerId !== press.id) return;
    const p = press;
    press = null;
    if (p.mouse) return answer(p.x, p.y, 0);
    // With a finger, dragging moves the light, and tapping in the dark only brings it over.
    if (!p.moved && p.inLight) answer(p.x, p.y, TOUCH_SLACK);
  }

  /* ---------- open and close ---------- */

  function init() {
    const ids = { game: 'game', stage: 'stage', scene: 'scene', dark: 'dark', glow: 'glow', fx: 'fx', hud: 'hud', flash: 'flash',
      count: 'count', bar: 'bar', fill: 'bar-fill', listen: 'listen', start: 'start', end: 'end', tag: 'tag', again: 'again', leave: 'leave' };
    el = Object.fromEntries(Object.entries(ids).map(([k, id]) => [k, $(id)]));
    dark = el.dark.getContext('2d');
    fx = el.fx.getContext('2d');
    el.stage.addEventListener('pointerdown', onDown);
    // On the whole screen, because the stage slides away from its edges while it shakes.
    el.game.addEventListener('pointermove', onMove);
    el.stage.addEventListener('pointerup', onUp);
    el.stage.addEventListener('pointercancel', () => { press = null; });
    el.game.addEventListener('contextmenu', (e) => e.preventDefault());
    el.listen.addEventListener('click', () => { audio.unlock(); repeat(); });
    $('start-button').addEventListener('click', start);
    el.again.addEventListener('click', start);
    $('back').addEventListener('click', () => onExit());
    $('quit').addEventListener('click', () => (phase === 'ready' ? onExit() : el.leave.showModal()));
    el.leave.addEventListener('close', () => { if (el.leave.returnValue === 'leave') onExit(); el.leave.returnValue = ''; });
    new ResizeObserver(() => { if (phase !== 'closed') { el.tag.hidden = true; layout(); } }).observe(el.game);
  }

  function open(options) {
    project = options.project;
    words = FLH.store.readyWords(project);
    preview = options.preview;
    onExit = options.onExit;
    el.scene.src = options.imageUrl;
    el.game.hidden = false;
    el.start.hidden = false;
    $('preview-note').hidden = !preview;
    phase = 'ready';
    reset();
    light.x = light.tx = box.x + box.w / 2;
    light.y = light.ty = box.y + box.h / 2;
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(tick);
    $('start-button').focus({ preventScroll: true });
  }

  function close() {
    if (phase === 'closed') return;
    round++;
    phase = 'closed';
    audio.stop();
    cancelAnimationFrame(frame);
    if (el.leave.open) el.leave.close();
    el.game.hidden = true;
    el.scene.removeAttribute('src');
  }

  FLH.game = { init, open, close };
})();
