/* Regions are stored as fractions (0..1) of the picture, so they line up at any size.
   Rectangle: { type: 'rect', x, y, w, h }   Polygon: { type: 'poly', points: [[x, y], ...] } */
(function () {
  'use strict';
  const FLH = (window.FLH = window.FLH || {});

  function points(region) {
    if (region.type === 'poly') return region.points;
    const { x, y, w, h } = region;
    return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  }

  /* Points of a region in pixels, for a picture drawn at `box` = { x, y, w, h }. */
  function toPixels(region, box) {
    return points(region).map(([x, y]) => [box.x + x * box.w, box.y + y * box.h]);
  }

  function bounds(pts) {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  }

  function contains(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function distanceToEdge(pts, x, y) {
    let best = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, ay] = pts[j];
      const dx = pts[i][0] - ax;
      const dy = pts[i][1] - ay;
      const len = dx * dx + dy * dy;
      const t = len ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len)) : 0;
      best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    }
    return best;
  }

  /* True when (x, y) is in the shape, or within `slack` pixels of it. */
  function hit(pts, x, y, slack) {
    return contains(pts, x, y) || (slack > 0 && distanceToEdge(pts, x, y) <= slack);
  }

  /* Largest centred box with the picture's proportions that fits inside `area`. */
  function fit(picW, picH, area) {
    const s = Math.min(area.w / picW, area.h / picH);
    const w = picW * s;
    const h = picH * s;
    return { x: area.x + (area.w - w) / 2, y: area.y + (area.h - h) / 2, w, h };
  }

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  FLH.geo = { points, toPixels, bounds, hit, fit, clamp };
})();
