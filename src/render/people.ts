import type { Look } from '../types';
import { type Ctx, box, dot, faceX, faceY, ground, ix, iy, poly, shade, shadow } from './iso';

export interface PersonPose {
  hx: number; hy: number; walk: number; moving: boolean; time: number;
  apron?: string; vest?: boolean; cap?: string; suit?: boolean;
  arms?: 'down' | 'push' | 'work' | 'carry'; slip?: number; tired?: boolean; mad?: boolean; carry?: string | null; mop?: boolean; scanner?: boolean; clipboard?: boolean;
}

/** A chunky little shopper, about 40px tall at 1x. */
export function drawPerson(c: Ctx, x: number, y: number, look: Look, p: PersonPose) {
  shadow(c, x, y, 10, 0.24);
  // Screen-space facing derived from tile heading.
  const sx = p.hx - p.hy;
  const sy = p.hx + p.hy;
  const flip = sx < 0 ? -1 : 1;
  const front = sy >= -0.15;
  const s = Math.sin(p.walk * 1.7);
  const bob = p.moving ? Math.abs(Math.cos(p.walk * 1.7)) * 1.8 : Math.sin(p.time * 2.4 + x * 3) * 0.5;
  c.save();
  c.translate(ix(x, y), iy(x, y));
  if (p.slip && p.slip > 0) c.rotate(Math.sin(p.slip * 9) * 0.45 * Math.min(1, p.slip));
  c.scale(flip * 1.12, 1.12);
  c.lineCap = 'round';
  // legs
  const swing = p.moving ? s * 3.6 : 0;
  c.lineWidth = 4.4;
  c.strokeStyle = shade(look.pants, -0.12);
  c.beginPath(); c.moveTo(-2.6, -10); c.lineTo(-2.6 - swing * 0.7, -1.5); c.stroke();
  c.strokeStyle = look.pants;
  c.beginPath(); c.moveTo(2.6, -10); c.lineTo(2.6 + swing * 0.7, -1.5); c.stroke();
  dot(c, '#2a2320', -2 - swing * 0.7, -0.6, 3, 1.7);
  dot(c, '#2a2320', 3.2 + swing * 0.7, -0.6, 3, 1.7);
  c.translate(0, -bob);
  const shirt = p.suit ? '#39404f' : look.shirt;
  const arm = (ox: number, dark: boolean) => {
    c.strokeStyle = shade(shirt, dark ? -0.22 : -0.1);
    c.lineWidth = 3.8;
    let hx = ox;
    let hy = -11.5;
    if (p.arms === 'push') { hx = ox * 0.4 + 8; hy = -15; }
    else if (p.arms === 'carry') { hx = ox * 0.5 + 6; hy = -14; }
    else if (p.arms === 'work') { hx = ox * 0.5 + 6 + Math.sin(p.time * 15 + ox) * 2.6; hy = -15 + Math.cos(p.time * 15 + ox) * 2.6; }
    else if (p.moving) hx = ox + (dark ? s : -s) * 3.4;
    c.beginPath(); c.moveTo(ox * 0.86, -20.5); c.lineTo(hx, hy); c.stroke();
    dot(c, look.skin, hx, hy, 2.1);
  };
  arm(-6.6, true);
  // torso
  c.fillStyle = shirt;
  c.beginPath(); c.roundRect(-6.6, -24, 13.2, 15.4, 5); c.fill();
  c.fillStyle = 'rgba(0,0,0,.09)';
  c.beginPath(); c.roundRect(-6.6, -24, 5, 15.4, [5, 0, 0, 5]); c.fill();
  if (p.apron) {
    c.fillStyle = p.apron;
    if (p.vest) {
      c.beginPath(); c.roundRect(-6.8, -23.6, 13.6, 12.6, 4); c.fill();
      c.fillStyle = '#f6f3b0';
      c.fillRect(-6.8, -17.6, 13.6, 2.1);
      c.fillRect(-4, -23.4, 1.8, 12);
      c.fillRect(2.4, -23.4, 1.8, 12);
    } else if (front) {
      c.beginPath(); c.roundRect(-4.6, -21.6, 10.2, 14.4, 3); c.fill();
      c.fillStyle = 'rgba(255,255,255,.85)';
      c.fillRect(1.6, -20, 3, 1.8);
      c.strokeStyle = shade(p.apron, -0.25);
      c.lineWidth = 0.8;
      c.strokeRect(-2, -13.4, 5.4, 3.4);
    } else {
      c.fillRect(-6.6, -15.4, 13.2, 2.2);
      c.fillRect(-4, -23.6, 1.8, 9);
      c.fillRect(2.4, -23.6, 1.8, 9);
    }
  }
  if (p.suit && front) {
    poly(c, '#fff', -1, -24, 4, -24, 1.6, -17);
    poly(c, '#b8321f', 0.9, -23, 2.5, -23, 2.2, -16, 1.2, -16);
  }
  arm(6.4, false);
  // head
  c.translate(0.8, p.tired ? -29.6 : -31);
  if (look.hairStyle === 1) dot(c, shade(look.hair, -0.15), -3, 2.2, 6.8, 6.8);
  dot(c, look.skin, 0, 0, 7.2);
  c.fillStyle = look.hair;
  if (front) {
    c.beginPath(); c.arc(0, -0.8, 7.5, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(3, -5, -2, -3.6); c.quadraticCurveTo(-6, -3, -7.4, -0.6); c.fill();
    if (look.hairStyle === 2) dot(c, look.hair, -1, -8.6, 3.6);
    if (look.hairStyle === 3) for (const [a, b] of [[-6, -2], [-4, -6], [0, -7.5], [4, -6], [6.2, -2.6]]) dot(c, look.hair, a, b, 3.1);
    const blink = Math.sin(p.time * 1.3 + look.skin.charCodeAt(3) + look.hairStyle * 2) > 0.985;
    c.fillStyle = '#2a211c';
    if (blink || p.tired) { c.fillRect(0, 0.3, 2.2, 0.9); c.fillRect(4, 0.3, 2.2, 0.9); }
    else { dot(c, '#2a211c', 1, 0.4, 1.05, 1.4); dot(c, '#2a211c', 4.9, 0.4, 1.05, 1.4); }
    c.strokeStyle = '#7a3b2c';
    c.lineWidth = 0.9;
    c.beginPath();
    if (p.mad) c.arc(3, 5, 1.7, Math.PI * 1.1, Math.PI * 1.9);
    else c.arc(3, 2.8, 1.7, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();
    if (p.mad) { c.strokeStyle = '#2a211c'; c.beginPath(); c.moveTo(-0.4, -2.2); c.lineTo(1.8, -1.2); c.moveTo(6, -2.2); c.lineTo(4.200, -1.2); c.stroke(); }
    else dot(c, 'rgba(230,110,90,.28)', -0.8, 2.4, 1.6, 1);
  } else {
    dot(c, look.hair, -0.4, -0.8, 7.4);
    if (look.hairStyle === 2) dot(c, shade(look.hair, 0.1), 0, -8.4, 3.6);
  }
  const cap = p.cap ?? look.hat;
  if (cap) {
    c.fillStyle = cap;
    c.beginPath(); c.arc(0, -1.6, 7.7, Math.PI, 0); c.fill();
    if (front) { c.fillStyle = shade(cap, -0.2); c.beginPath(); c.ellipse(4.6, -1.8, 6, 1.7, 0.08, 0, 7); c.fill(); }
  }
  c.translate(-0.8, 31);
  if (p.carry) {
    c.fillStyle = shade(p.carry, -0.1); c.fillRect(3, -19, 11, 9);
    c.fillStyle = shade(p.carry, 0.25); c.fillRect(3, -20.5, 11, 2.4);
    c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(7.6, -19, 1.8, 9);
  }
  if (p.scanner) { c.fillStyle = '#20262e'; c.fillRect(8, -19, 4, 6.4); c.fillStyle = '#7ef0c0'; c.fillRect(8.7, -18.2, 2.6, 2.6); }
  if (p.clipboard) { c.fillStyle = '#b98a4e'; c.fillRect(5, -20, 7, 9); c.fillStyle = '#fff'; c.fillRect(5.900, -18.6, 5.2, 7); c.fillStyle = '#8a8f98'; c.fillRect(6.8, -17, 3.4, 0.8); c.fillRect(6.8, -15, 3.4, 0.8); }
  if (p.mop) {
    const m = Math.sin(p.time * 8) * 7;
    c.strokeStyle = '#b98a4e'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(7, -20); c.lineTo(13 + m, -1); c.stroke();
    c.strokeStyle = '#eef6fa'; c.lineWidth = 2;
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(13 + m, -3); c.lineTo(13 + m + i * 1.6 - m * 0.2, 1.6); c.stroke(); }
  }
  c.restore();
}

/** Wire cart. `along` picks the grid axis it is lined up with. */
export function drawCart(c: Ctx, x: number, y: number, along: 'x' | 'y', goods: string[] = [], handle = '#d9412b') {
  const w = along === 'x' ? 0.56 : 0.38;
  const d = along === 'x' ? 0.38 : 0.56;
  const x0 = x - w / 2;
  const y0 = y - d / 2;
  shadow(c, x, y, 10, 0.15);
  for (const [a, b] of [[x0 + 0.05, y0 + d - 0.05], [x0 + w - 0.05, y0 + d - 0.05], [x0 + w - 0.05, y0 + 0.05]]) {
    dot(c, '#2f3338', ix(a, b), iy(a, b, 1.5), 1.7);
    c.strokeStyle = '#8b959c'; c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(ix(a, b), iy(a, b, 2)); c.lineTo(ix(a, b), iy(a, b, 8)); c.stroke();
  }
  ground(c, 'rgba(120,132,140,.55)', x0, y0, w, d, 8);
  goods.slice(0, 7).forEach((g, i) => {
    const gx = x0 + 0.1 + (i % 2) * (w - 0.24) + (i > 3 ? 0.05 : 0);
    const gy = y0 + 0.08 + (Math.floor(i / 2) % 2) * (d - 0.24);
    box(c, g, gx, gy, 0.14, 0.14, 6, 8 + Math.floor(i / 4) * 5);
  });
  faceY(c, 'rgba(205,215,221,.5)', x0, x0 + w, y0 + d, 8, 18);
  faceX(c, 'rgba(172,184,192,.55)', x0 + w, y0, y0 + d, 8, 18);
  c.strokeStyle = 'rgba(95,107,115,.75)';
  c.lineWidth = 0.7;
  c.beginPath();
  for (let i = 0; i <= 4; i++) {
    const a = x0 + (w * i) / 4;
    c.moveTo(ix(a, y0 + d), iy(a, y0 + d, 8)); c.lineTo(ix(a, y0 + d), iy(a, y0 + d, 18));
    const b = y0 + (d * i) / 4;
    c.moveTo(ix(x0 + w, b), iy(x0 + w, b, 8)); c.lineTo(ix(x0 + w, b), iy(x0 + w, b, 18));
  }
  c.moveTo(ix(x0, y0 + d), iy(x0, y0 + d, 13)); c.lineTo(ix(x0 + w, y0 + d), iy(x0 + w, y0 + d, 13)); c.lineTo(ix(x0 + w, y0), iy(x0 + w, y0, 13));
  c.stroke();
  c.strokeStyle = '#7f8b93'; c.lineWidth = 1.3;
  c.beginPath();
  c.moveTo(ix(x0, y0), iy(x0, y0, 18)); c.lineTo(ix(x0 + w, y0), iy(x0 + w, y0, 18)); c.lineTo(ix(x0 + w, y0 + d), iy(x0 + w, y0 + d, 18)); c.lineTo(ix(x0, y0 + d), iy(x0, y0 + d, 18)); c.closePath(); c.stroke();
  c.strokeStyle = handle; c.lineWidth = 2.4;
  c.beginPath();
  if (along === 'x') { c.moveTo(ix(x0, y0), iy(x0, y0, 21)); c.lineTo(ix(x0, y0 + d), iy(x0, y0 + d, 21)); }
  else { c.moveTo(ix(x0, y0), iy(x0, y0, 21)); c.lineTo(ix(x0 + w, y0), iy(x0 + w, y0, 21)); }
  c.stroke();
}

/** along 'x' = driving the lane, 'y' = parked in a stall. */
export function drawCar(c: Ctx, x: number, y: number, along: 'x' | 'y', color: string, alpha = 1, lights = false) {
  const w = along === 'x' ? 2.5 : 1.2;
  const d = along === 'x' ? 1.2 : 2.5;
  const x0 = x - w / 2;
  const y0 = y - d / 2;
  c.save();
  c.globalAlpha = alpha;
  ground(c, 'rgba(30,25,25,.25)', x0 - 0.08, y0 - 0.05, w + 0.2, d + 0.2);
  box(c, color, x0, y0, w, d, 12, 5, 0.1);
  const wheel = (a: number, b: number) => { dot(c, '#23262b', ix(a, b), iy(a, b, 5), 4.6, 5.4); dot(c, '#aab2b8', ix(a, b), iy(a, b, 5), 2, 2.5); };
  if (along === 'x') { wheel(x0 + 0.5, y0 + d); wheel(x0 + w - 0.5, y0 + d); } else { wheel(x0 + w, y0 + 0.5); wheel(x0 + w, y0 + d - 0.5); }
  const cw = along === 'x' ? 1.3 : 1.0;
  const cd = along === 'x' ? 1.0 : 1.3;
  const cx = x0 + (along === 'x' ? 0.55 : 0.1);
  const cy = y0 + (along === 'x' ? 0.1 : 0.65);
  box(c, color, cx, cy, cw, cd, 12, 17, 0.28);
  faceY(c, '#bfe0ec', cx + 0.09, cx + cw - 0.09, cy + cd, 19, 27);
  faceX(c, '#8fb9cb', cx + cw, cy + 0.09, cy + cd - 0.09, 19, 27);
  if (along === 'x') {
    faceX(c, lights ? '#fff6c0' : '#f3efdc', x0 + w, y0 + 0.1, y0 + 0.35, 10, 14);
    faceX(c, lights ? '#fff6c0' : '#f3efdc', x0 + w, y0 + d - 0.35, y0 + d - 0.1, 10, 14);
  } else {
    faceY(c, '#c8402e', x0 + 0.1, x0 + 0.35, y0 + d, 10, 14);
    faceY(c, '#c8402e', x0 + w - 0.35, x0 + w - 0.1, y0 + d, 10, 14);
    faceY(c, '#f4f1e6', x0 + 0.42, x0 + w - 0.42, y0 + d, 7, 11);
  }
  c.restore();
}
