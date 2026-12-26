import { BIN_TILES, DESK_TILES, FIXTURES, KIOSKS, LANE_X, STAGING_TILES } from './config';
import type { Pt } from './types';

const W = 26;
const H = 20;
const OPEN = 0;
const BLOCKED = 1;
const COUNTER = 2; // crew may squeeze behind registers, shoppers may not
const LANE = 3; // passable but discouraged

const grid = new Uint8Array(W * H);
const at = (x: number, y: number) => y * W + x;

(function build() {
  const block = (p: Pt) => { grid[at(p.x, p.y)] = BLOCKED; };
  Object.values(FIXTURES).flat().forEach(block);
  [{ x: 0, y: 0 }, { x: 7, y: 0 }, { x: 8, y: 0 }, { x: 19, y: 0 }].forEach(block);
  [...DESK_TILES, ...BIN_TILES, ...STAGING_TILES, ...KIOSKS.map((k) => k.tile)].forEach(block);
  for (let x = 0; x < 4; x++) block({ x, y: 14 });
  for (const lx of LANE_X) {
    for (let y = 10; y <= 12; y++) {
      grid[at(lx, y)] = COUNTER;
      grid[at(lx + 1, y)] = LANE;
    }
  }
  // front wall with IN (4,5) and OUT (10,11) doors
  for (let x = 0; x < W; x++) if (![4, 5, 10, 11].includes(x)) block({ x, y: 15 });
  // backroom wall with a swinging door at y 4-5
  for (let y = 0; y < 16; y++) if (y !== 4 && y !== 5) block({ x: 20, y });
  for (let x = 21; x < W; x++) {
    for (let y = 0; y < 16; y++) if (x > 23 || y < 1 || y > 8) block({ x, y });
  }
  block({ x: 22, y: 7 });
  block({ x: 21, y: 8 });
  block({ x: 22, y: 8 });
})();

const cost = new Float32Array(W * H);
const from = new Int32Array(W * H);
const closed = new Uint8Array(W * H);
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

const clampTile = (p: Pt) => ({
  x: Math.max(0, Math.min(W - 1, Math.floor(p.x))),
  y: Math.max(0, Math.min(H - 1, Math.floor(p.y))),
});

/** A* over the store grid. Start and goal tiles are always allowed. */
export function findPath(start: Pt, goal: Pt, crew: boolean): Pt[] {
  const s = clampTile(start);
  const g = clampTile(goal);
  const si = at(s.x, s.y);
  const gi = at(g.x, g.y);
  if (si === gi) return [{ x: goal.x, y: goal.y }];
  cost.fill(Infinity);
  closed.fill(0);
  from.fill(-1);
  cost[si] = 0;
  const open: { i: number; f: number }[] = [{ i: si, f: 0 }];
  const passable = (i: number) => i === gi || i === si || grid[i] === OPEN || grid[i] === LANE || (crew && grid[i] === COUNTER);
  while (open.length) {
    let bi = 0;
    for (let k = 1; k < open.length; k++) if (open[k].f < open[bi].f) bi = k;
    const cur = open[bi].i;
    open[bi] = open[open.length - 1];
    open.pop();
    if (cur === gi) break;
    if (closed[cur]) continue;
    closed[cur] = 1;
    const cx = cur % W;
    const cy = (cur / W) | 0;
    for (const [dx, dy] of DIRS) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const ni = at(nx, ny);
      if (closed[ni] || !passable(ni)) continue;
      if (dx && dy && !(passable(at(nx, cy)) && passable(at(cx, ny)))) continue;
      const step = (dx && dy ? 1.42 : 1) + (grid[ni] === LANE ? 4 : grid[ni] === COUNTER ? 3 : 0);
      const c = cost[cur] + step;
      if (c < cost[ni]) {
        cost[ni] = c;
        from[ni] = cur;
        const hx = Math.abs(nx - g.x);
        const hy = Math.abs(ny - g.y);
        open.push({ i: ni, f: c + Math.max(hx, hy) + 0.42 * Math.min(hx, hy) });
      }
    }
  }
  if (from[gi] < 0) return [{ x: goal.x, y: goal.y }];
  const tiles: Pt[] = [];
  for (let i = from[gi]; i !== si && i >= 0; i = from[i]) tiles.push({ x: (i % W) + 0.5, y: ((i / W) | 0) + 0.5 });
  tiles.reverse();
  // Drop collinear points and add a little personal wobble so crowds do not walk in single file.
  const jx = (Math.random() - 0.5) * 0.36;
  const jy = (Math.random() - 0.5) * 0.36;
  const out: Pt[] = [];
  for (let i = 0; i < tiles.length; i++) {
    const a = tiles[i - 1];
    const b = tiles[i];
    const c = tiles[i + 1];
    if (a && c && Math.sign(b.x - a.x) === Math.sign(c.x - b.x) && Math.sign(b.y - a.y) === Math.sign(c.y - b.y)) continue;
    out.push({ x: b.x + jx, y: b.y + jy });
  }
  out.push({ x: goal.x, y: goal.y });
  return out;
}
