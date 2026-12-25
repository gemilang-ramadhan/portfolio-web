// Browser-only sandbox. Inflate each obstacle by a clearance margin, then
// search the 0.5 m grid. The recorded replay never uses this planner.
export function plan(start, target, hazards) {
  function visible([x, y], [u, v]) {
    const dx = u - x,
      dy = v - y;
    const len = dx * dx + dy * dy;
    return hazards.every(([a, b, r]) => {
      const t = len ? Math.max(0, Math.min(1, ((a - x) * dx + (b - y) * dy) / len)) : 0;
      return Math.hypot(x + dx * t - a, y + dy * t - b) >= r;
    });
  }
  const open = [start];
  const parent = new Map([[start, null]]);
  const seen = new Set();
  const distance = ([x, y]) => Math.hypot(x - target[0], y - target[1]);
  let best = start;
  for (const p of open) {
    if (distance(p) < distance(best)) best = p;
    if (distance(best) < 0.26) break;
    const x = Math.round(p[0] * 2),
      y = Math.round(p[1] * 2);
    for (let i = x - 1; i <= x + 1; i++)
      for (let j = y - 1; j <= y + 1; j++) {
        const key = i * 100 + j;
        if (i < 2 || i > 98 || j < 2 || j > 64 || seen.has(key)) continue;
        const q = [i / 2, j / 2];
        if (!visible(p, q)) continue;
        parent.set(q, p);
        open.push(q);
        seen.add(key);
      }
  }
  const path = [best];
  for (let p = parent.get(best); p; p = parent.get(p)) {
    while (parent.get(p) && visible(parent.get(p), best)) p = parent.get(p);
    path.unshift(p);
    best = p;
  }
  return path;
}
