/* Walkable Studio-Crafted Sitcom Office Renderer & BFS Pathfinding.
   Features Reception (Penny), Mitch's Manager Office, expressive human characters,
   animated monitors, blinking racks, wall clock, shifting daylight, and smooth 60fps camera. */

import { sStep } from '../core/sfx.js';
import { levelIdxFor, unlockedCollectibles } from '../core/state.js';
import { CAST, OFFICES, PLAYABLE_PERSONAS, PROPS, STATIONS } from '../data/office-data.js';
import { drawHumanCharacter } from './characters.js';

export const WORLD_W = 960;
export const WORLD_H = 600;
export const VIEW_W = 800;
export const VIEW_H = 500;
export const ZOOM = 1.2;

const OBSTACLES = [
  { x: 64, y: 288, w: 96, h: 48 },   // reception desk
  { x: 196, y: 336, w: 100, h: 60 }, // your desk
  { x: 418, y: 336, w: 106, h: 64 }, // teammate desk (Renee)
  { x: 210, y: 452, w: 106, h: 60 }, // extra desk (Kev)
  { x: 646, y: 452, w: 106, h: 60 }, // extra desk (Omar)
  { x: 96, y: 196, w: 108, h: 52 },  // Mitch's desk
  { x: 76, y: 462, w: 120, h: 50 },  // meeting table
  { x: 772, y: 474, w: 116, h: 52 }, // sofa
];

const CELL = 20;
const GW = WORLD_W / CELL;
const GH = WORLD_H / CELL;

export function cellBlocked(cx, cy) {
  if (cx < 1 || cy < 1 || cx >= GW - 1 || cy >= GH - 1) return true;
  const x = cx * CELL + 10;
  const y = cy * CELL + 10;
  return OBSTACLES.some(o => x > o.x + 4 && x < o.x + o.w - 4 && y > o.y + 4 && y < o.y + o.h - 4);
}

function nearestFree(cx, cy) {
  if (!cellBlocked(cx, cy)) return [cx, cy];
  for (let r = 1; r < 8; r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dy = -r; dy <= r; dy++) {
        if (!cellBlocked(cx + dx, cy + dy)) return [cx + dx, cy + dy];
      }
    }
  }
  return [cx, cy];
}

export function routePath(x0, y0, x1, y1) {
  const s = nearestFree(Math.floor(x0 / CELL), Math.floor(y0 / CELL));
  const g = nearestFree(Math.floor(x1 / CELL), Math.floor(y1 / CELL));
  const key = (x, y) => `${x},${y}`;
  const prev = {};
  const seen = { [key(s[0], s[1])]: true };
  const q = [s];
  while (q.length) {
    const cur = q.shift();
    if (cur[0] === g[0] && cur[1] === g[1]) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur[0] + dx; const ny = cur[1] + dy; const k = key(nx, ny);
      if (!seen[k] && !cellBlocked(nx, ny)) {
        seen[k] = true; prev[k] = cur; q.push([nx, ny]);
      }
    }
  }
  if (!seen[key(g[0], g[1])]) return [{ x: x1, y: y1 }];
  const path = [];
  let cur = g;
  while (cur) {
    path.unshift({ x: cur[0] * CELL + 10, y: cur[1] * CELL + 10 });
    cur = prev[key(cur[0], cur[1])];
  }
  path.push({ x: x1, y: y1 });
  const out = [];
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    if (i > 0 && i < path.length - 1) {
      const a = out[out.length - 1]; const b = path[i + 1];
      if ((a.x === p.x && p.x === b.x) || (a.y === p.y && p.y === b.y)) continue;
    }
    out.push(p);
  }
  return out;
}

export function createWorldEntities() {
  const player = { x: 245, y: 315, vx: 0, vy: 0, dir: 'down', dist: 0, moving: false };
  const npcs = CAST.map((c, i) => ({
    ...c,
    x: c.home.x,
    y: c.home.y,
    dir: 'down',
    dist: 0,
    moving: false,
    state: 'seated',
    timer: 3.5 + i * 2.8 + Math.random() * 5,
    path: [],
    wait: 0,
    talkIdx: 0,
    carryingMug: c.id === 'mitch',
  }));
  const cam = { x: 40, y: 50 };
  return { player, npcs, cam };
}

export function stepNpc(n, dt) {
  // Even Mitch steps out from his desk to pace his office doorway and chat!
  if (n.id === 'penny') return;
  if (n.state === 'seated') {
    n.timer -= dt;
    if (n.timer <= 0) {
      const dests = n.id === 'mitch'
        ? [{ x: 225, y: 196 }, { x: 165, y: 248 }, { x: 112, y: 256 }]
        : [{ x: 840, y: 338 }, { x: 430, y: 218 }, { x: 590, y: 502 }, { x: 165, y: 342 }, { x: 820, y: 405 }];
      const d = dests[Math.floor(Math.random() * dests.length)];
      n.path = routePath(n.x, n.y, d.x, d.y);
      n.state = 'out';
      n.moving = true;
    }
    return;
  }
  if (n.state === 'away') {
    n.wait -= dt;
    if (n.wait <= 0) {
      n.path = routePath(n.x, n.y, n.home.x, n.home.y);
      n.state = 'back';
      n.moving = true;
    }
    return;
  }
  if (!n.path.length) {
    n.moving = false;
    if (n.state === 'out') {
      n.state = 'away';
      n.wait = 2.6 + Math.random() * 2.8;
      n.carryingMug = n.id === 'mitch' || n.x > 790;
    } else if (n.state === 'back') {
      n.state = 'seated';
      n.timer = 6 + Math.random() * 9;
      n.dir = 'down';
    }
    return;
  }
  const t = n.path[0];
  const dx = t.x - n.x; const dy = t.y - n.y; const d = Math.hypot(dx, dy);
  const sp = 96 * dt;
  if (d < 4) { n.path.shift(); return; }
  n.x += (dx / d) * Math.min(sp, d);
  n.y += (dy / d) * Math.min(sp, d);
  n.dist += Math.min(sp, d);
  n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
}

export function stepPlayer(player, cam, keys, walkPath, onPathDone, dt) {
  let wantX = 0; let wantY = 0; let moving = false;
  if (keys.dx || keys.dy) {
    walkPath.length = 0;
    wantX = keys.dx; wantY = keys.dy; moving = true;
  } else if (walkPath.length) {
    const t = walkPath[0];
    const dx = t.x - player.x; const dy = t.y - player.y; const d = Math.hypot(dx, dy);
    if (d < 6) {
      walkPath.shift();
      if (!walkPath.length) {
        player.vx = 0; player.vy = 0; player.moving = false;
        onPathDone?.();
        return;
      }
    } else {
      wantX = dx / d; wantY = dy / d; moving = true;
    }
  }
  const SPEED = 178; const ACC = 10;
  player.vx += (wantX * SPEED - player.vx) * Math.min(1, ACC * dt);
  player.vy += (wantY * SPEED - player.vy) * Math.min(1, ACC * dt);
  if (!moving && Math.hypot(player.vx, player.vy) < 8) { player.vx = 0; player.vy = 0; }
  const nx = player.x + player.vx * dt;
  const ny = player.y + player.vy * dt;
  if (!cellBlocked(Math.floor(nx / CELL), Math.floor(player.y / CELL))) player.x = Math.max(28, Math.min(WORLD_W - 28, nx));
  if (!cellBlocked(Math.floor(player.x / CELL), Math.floor(ny / CELL))) player.y = Math.max(118, Math.min(WORLD_H - 28, ny));
  const spd = Math.hypot(player.vx, player.vy);
  player.moving = spd > 18;
  if (player.moving) {
    const prevD = player.dist;
    player.dist += spd * dt;
    if (Math.floor(prevD / 26) !== Math.floor(player.dist / 26)) sStep();
    if (Math.abs(player.vx) > Math.abs(player.vy)) player.dir = player.vx < 0 ? 'left' : 'right';
    else if (Math.abs(player.vy) > 4) player.dir = player.vy < 0 ? 'up' : 'down';
  }
  const tx = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W / 2));
  const ty = Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - VIEW_H / 2));
  cam.x += (tx - cam.x) * Math.min(1, 5.5 * dt);
  cam.y += (ty - cam.y) * Math.min(1, 5.5 * dt);
}

const ISO_X = 0.78;
const ISO_Y = 0.42;

export function computeIsoViewport(cw, ch, player = null) {
  const fitScale = Math.min((cw * 0.94) / 1220, (ch * 0.84) / 765);
  const scale = Math.max(0.58, Math.min(1.65, fitScale));
  const fullFits = cw >= 900;
  const focusX = fullFits || !player ? WORLD_W * 0.5 : Math.max(180, Math.min(WORLD_W - 180, player.x));
  const focusY = fullFits || !player ? WORLD_H * 0.5 : Math.max(140, Math.min(WORLD_H - 140, player.y));
  return {
    scale,
    originX: cw * 0.5 - (focusX - focusY) * ISO_X * scale,
    originY: ch * 0.53 - (focusX + focusY) * ISO_Y * scale,
  };
}

export function worldToIso(wx, wy, vp) {
  return {
    x: (wx - wy) * ISO_X * vp.scale + vp.originX,
    y: (wx + wy) * ISO_Y * vp.scale + vp.originY,
  };
}

export function isoToWorld(sx, sy, vp) {
  const dx = (sx - vp.originX) / (ISO_X * vp.scale);
  const dy = (sy - vp.originY) / (ISO_Y * vp.scale);
  return { x: (dx + dy) / 2, y: (dy - dx) / 2 };
}

/* Ambient seated office colleagues (conference room, break room, waiting sofa) matching the bustling cutaway diorama */
const AMBIENT_FOLKS = [
  { x: 420, y: 112, dir: 'down', hair: '#3b2b20', hairStyle: 'short', skin: '#e6be9a', shirt: '#6c7c8c', tie: '#3a4a5a', pants: '#343840' },
  { x: 505, y: 112, dir: 'down', hair: '#8d5330', hairStyle: 'bob', skin: '#efd0b4', shirt: '#b6695d', tie: null, pants: '#3c3b45' },
  { x: 462, y: 170, dir: 'up', hair: '#252124', hairStyle: 'short', skin: '#9d6b48', shirt: '#5b7f6e', tie: null, pants: '#2d3138' },
  { x: 812, y: 404, dir: 'right', hair: '#d2aa6d', hairStyle: 'bob', skin: '#f1d4b8', shirt: '#7b8aa8', tie: null, pants: '#3c4048' },
  { x: 866, y: 404, dir: 'left', hair: '#2d241e', hairStyle: 'parted', skin: '#c58c63', shirt: '#8f6b56', tie: '#4a3528', pants: '#2e3139' },
  { x: 222, y: 194, dir: 'left', hair: '#c9a36b', hairStyle: 'bob', skin: '#f0d2b4', shirt: '#4f5d73', tie: null, pants: '#2e3138' },
];

export function drawOfficeScene(ctx, cv, state, world, opts) {
  const { tsec, hoverTarget, nearSt, bubble, emotes, activeEvent, cssW, cssH, dpr = 1 } = opts;
  const { player, npcs } = world;
  const lv = levelIdxFor(state.xp);
  const of = OFFICES[lv];
  const INK = '#23201E';

  const W = cssW || cv.width / dpr;
  const H = cssH || cv.height / dpr;
  const vp = computeIsoViewport(W, H, player);
  const s = vp.scale;
  const P = (wx, wy, wz = 0) => {
    const p = worldToIso(wx, wy, vp);
    return { x: p.x, y: p.y - wz * s };
  };

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#EFEAD9';
  ctx.fillRect(0, 0, W, H);

  const poly = (pts, fill, stroke = INK, lw = 1.6) => {
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  };

  const floorQuad = (x, y, w, h, fill, stroke = INK, lw = 1.4) => {
    poly([P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], fill, stroke, lw);
  };

  const isoBox = (x, y, w, d, h, topCol, leftCol, rightCol, lw = 1.45) => {
    const p00 = P(x, y, h);
    const p10 = P(x + w, y, h);
    const p11 = P(x + w, y + d, h);
    const p01 = P(x, y + d, h);
    const b10 = P(x + w, y, 0);
    const b11 = P(x + w, y + d, 0);
    const b01 = P(x, y + d, 0);
    poly([p01, p11, b11, b01], leftCol, INK, lw);
    poly([p10, p11, b11, b10], rightCol, INK, lw);
    poly([p00, p10, p11, p01], topCol, INK, lw);
  };

  const placard = (text, wx, wy, wz = 0) => {
    const pt = P(wx, wy, wz);
    ctx.save();
    ctx.font = `800 ${Math.max(8.5, 9.5 * s)}px "Inter", "Segoe UI", sans-serif`;
    const w = ctx.measureText(text).width + 14;
    ctx.fillStyle = '#141414';
    ctx.beginPath(); ctx.roundRect(pt.x - w / 2, pt.y - 8.5, w, 17, 7); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(text, pt.x, pt.y + 3.2);
    ctx.restore();
  };

  const nameTag = (text, sx, sy) => {
    ctx.save();
    ctx.font = '800 9.5px system-ui, -apple-system, Segoe UI, sans-serif';
    const w = ctx.measureText(text).width + 12;
    ctx.fillStyle = '#F4F1EA';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(sx - w / 2, sy - 8, w, 15, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.fillText(text, sx, sy + 2.5);
    ctx.restore();
  };

  // ---- 1. Architectural Cutaway Floor Slab + Shadow ----
  ctx.save();
  ctx.globalAlpha = 0.13;
  poly([P(10, 14, -18), P(WORLD_W + 10, 14, -18), P(WORLD_W + 10, WORLD_H + 14, -18), P(10, WORLD_H + 14, -18)], '#1A1A1A', null);
  ctx.restore();

  poly([P(0, WORLD_H, 0), P(WORLD_W, WORLD_H, 0), P(WORLD_W, WORLD_H, -18), P(0, WORLD_H, -18)], '#C5BCA9', INK, 1.8);
  poly([P(WORLD_W, 0, 0), P(WORLD_W, WORLD_H, 0), P(WORLD_W, WORLD_H, -18), P(WORLD_W, 0, -18)], '#A89F8D', INK, 1.8);

  // ---- 2. Distinct Architectural Room Floors ----
  floorQuad(0, 0, WORLD_W, WORLD_H, '#A6B9A0', INK, 2);      // Sage-green bullpen & reception carpet
  floorQuad(0, 0, 290, 250, '#B9C7B0', INK, 1.4);            // Mitch's sage corner office
  floorQuad(290, 0, 385, 235, '#CFC9B8', INK, 1.4);          // Conference room carpet
  floorQuad(675, 0, 285, 250, '#C7CDD1', INK, 1.4);          // Server room slate floor
  floorQuad(750, 250, 210, 350, '#ECE4D2', INK, 1.4);        // Break room cream tile

  // Break room checkerboard tile grid
  ctx.strokeStyle = 'rgba(35, 32, 30, 0.1)';
  ctx.lineWidth = 1;
  for (let gx = 750; gx <= 960; gx += 35) {
    const a = P(gx, 250); const b = P(gx, 600);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  for (let gy = 250; gy <= 600; gy += 35) {
    const a = P(750, gy); const b = P(960, gy);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }

  // ---- 3. Tall Back Cutaway Walls + Venetian Blind Windows + Certificates + Whiteboard ----
  const WH = 80;
  const WT = 12;
  poly([P(0, 0, 0), P(0, WORLD_H, 0), P(0, WORLD_H, WH), P(0, 0, WH)], '#DED5C0', INK, 1.8);
  poly([P(0, 0, WH), P(-WT, 0, WH), P(-WT, WORLD_H, WH), P(0, WORLD_H, WH)], '#F4EEE2', INK, 1.6);
  poly([P(-WT, WORLD_H, WH), P(0, WORLD_H, WH), P(0, WORLD_H, 0), P(-WT, WORLD_H, 0)], '#C7BEA9', INK, 1.6);

  poly([P(0, 0, 0), P(290, 0, 0), P(290, 0, WH), P(0, 0, WH)], '#99AE91', INK, 1.8);
  poly([P(290, 0, 0), P(675, 0, 0), P(675, 0, WH), P(290, 0, WH)], '#E6DEC9', INK, 1.8);
  poly([P(675, 0, 0), P(WORLD_W, 0, 0), P(WORLD_W, 0, WH), P(675, 0, WH)], '#C9D0D4', INK, 1.8);
  poly([P(-WT, -WT, WH), P(WORLD_W, -WT, WH), P(WORLD_W, 0, WH), P(0, 0, WH), P(-WT, 0, WH)], '#F4EEE2', INK, 1.6);

  const drawWindow = (a1, a2, fixed, isXWall = false) => {
    const z1 = 22; const z2 = 64;
    if (!isXWall) {
      poly([P(a1, fixed, z1), P(a2, fixed, z1), P(a2, fixed, z2), P(a1, fixed, z2)], '#DCE8F0', INK, 1.6);
      for (let z = z1 + 6; z < z2; z += 6) {
        const p1 = P(a1 + 2, fixed, z); const p2 = P(a2 - 2, fixed, z);
        ctx.strokeStyle = 'rgba(35,32,30,0.34)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      }
    } else {
      poly([P(fixed, a1, z1), P(fixed, a2, z1), P(fixed, a2, z2), P(fixed, a1, z2)], '#DCE8F0', INK, 1.6);
      for (let z = z1 + 6; z < z2; z += 6) {
        const p1 = P(fixed, a1 + 2, z); const p2 = P(fixed, a2 - 2, z);
        ctx.strokeStyle = 'rgba(35,32,30,0.34)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      }
    }
  };
  drawWindow(72, 178, 0, false);
  drawWindow(510, 635, 0, false);
  drawWindow(735, 855, 0, false);
  drawWindow(70, 170, 0, true);

  // Framed wall certificates & Reception art + wall clock
  [[198, 224, 34, 58], [234, 260, 34, 58]].forEach(([x1, x2, z1, z2]) => {
    poly([P(x1, 0, z1), P(x2, 0, z1), P(x2, 0, z2), P(x1, 0, z2)], '#F4F1EA', '#6E4730', 2);
  });
  poly([P(0, 315, 30), P(0, 365, 30), P(0, 365, 58), P(0, 315, 58)], '#BBD8F2', '#6E4730', 2);
  const clk = P(0, 272, 54);
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.arc(clk.x, clk.y, 9 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Conference Room Whiteboard on back wall
  poly([P(330, 2, 20), P(485, 2, 20), P(485, 2, 66), P(330, 2, 66)], '#FFFFFF', '#6E4730', 2.4);
  const wbLine = (x1, x2, z, col) => {
    const a = P(x1, 3, z); const b = P(x2, 3, z);
    ctx.strokeStyle = col; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  };
  wbLine(348, 418, 52, '#D45B52');
  wbLine(348, 400, 42, '#4A78A3');
  wbLine(348, 434, 32, '#5EA06E');

  // Interior Room Partition Walls with glass slats & doorways
  const drawWallY = (x1, x2, y, h, glass = false) => {
    if (glass) {
      poly([P(x1, y, 0), P(x2, y, 0), P(x2, y, h), P(x1, y, h)], 'rgba(187, 216, 242, 0.36)', INK, 1.6);
      for (let z = 14; z < h - 6; z += 8) {
        const a = P(x1 + 3, y, z); const b = P(x2 - 3, y, z);
        ctx.strokeStyle = 'rgba(35,32,30,0.22)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    } else {
      poly([P(x1, y, 0), P(x2, y, 0), P(x2, y, h), P(x1, y, h)], '#DDD4BF', INK, 1.6);
    }
    poly([P(x1, y - 5, h), P(x2, y - 5, h), P(x2, y, h), P(x1, y, h)], '#F4EEE2', INK, 1.3);
  };
  const drawWallX = (x, y1, y2, h) => {
    poly([P(x, y1, 0), P(x, y2, 0), P(x, y2, h), P(x, y1, h)], '#CEC5B0', INK, 1.6);
    poly([P(x - 5, y1, h), P(x, y1, h), P(x, y2, h), P(x - 5, y2, h)], '#F4EEE2', INK, 1.3);
  };

  drawWallX(290, 0, 235, 68);
  drawWallX(675, 0, 235, 68);
  drawWallY(0, 120, 250, 56, false);
  drawWallY(188, 290, 250, 56, true);
  drawWallY(290, 420, 235, 56, true);
  drawWallY(500, 675, 235, 56, true);
  drawWallY(675, 760, 250, 56, false);
  drawWallY(845, 960, 250, 56, false);

  // Double Glass Entry Doors + Welcome Mat at Reception
  poly([P(0, 428, 0), P(0, 502, 0), P(0, 502, 58), P(0, 428, 58)], 'rgba(187, 216, 242, 0.72)', INK, 2);
  const dm1 = P(0, 465, 0); const dm2 = P(0, 465, 58);
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dm1.x, dm1.y); ctx.lineTo(dm2.x, dm2.y); ctx.stroke();
  floorQuad(12, 438, 28, 56, '#5A626A', INK, 1.5);

  // ---- 4. Station & Prop Interactive Floor Highlights ----
  STATIONS.forEach(st => {
    const active = (hoverTarget && hoverTarget.kind === 'station' && hoverTarget.ref === st) || nearSt === st;
    if (active) floorQuad(st.x - 42, st.y - 36, 84, 72, 'rgba(242, 196, 90, 0.34)', '#D96B27', 2.4);
  });
  PROPS.forEach(p => {
    if (p.id === 'sofa' && !of.sofa) return;
    if (hoverTarget && hoverTarget.kind === 'prop' && hoverTarget.ref === p) {
      floorQuad(p.x - 32, p.y - 28, 64, 56, 'rgba(143, 184, 222, 0.38)', '#1A1A1A', 2.2);
    }
  });

  // ---- 5. Depth-Sorted Isometric 3D Furniture & Expressive Characters ----
  const items = [];
  const pushItem = (depth, draw) => items.push({ depth, draw });

  const addIsoDesk = (cx, cy, label, isPlayerDesk = false, seed = 1) => {
    pushItem(cx + cy, () => {
      isoBox(cx - 42, cy - 22, 84, 44, 22, '#CFA06E', '#A87749', '#8C6038', 1.55);
      isoBox(cx - 12, cy - 10, 24, 8, 38, '#5A626A', '#3D444B', '#2C3137', 1.3);
      const pulse = Math.sin(tsec * 2.5 + seed) > 0 ? '#A5D8B3' : '#BBD8F2';
      poly([P(cx - 10, cy - 1, 26), P(cx + 10, cy - 1, 26), P(cx + 10, cy - 1, 36), P(cx - 10, cy - 1, 36)], pulse, INK, 1);
      isoBox(cx + 22, cy - 14, 14, 14, 26, '#FFFFFF', '#E2DDD0', '#D0C9BA', 1.1);
      isoBox(cx - 34, cy + 4, 8, 8, 28, '#F9DF9B', '#D9A744', '#B8892E', 1);

      if (isPlayerDesk) {
        const cols = unlockedCollectibles(state);
        if (cols.includes('duck')) isoBox(cx - 34, cy - 14, 9, 9, 30, '#F9DF9B', '#F2C45A', '#D9A744', 1.2);
        if (cols.includes('gold_mug')) isoBox(cx + 26, cy + 6, 9, 9, 30, '#F2C45A', '#D99E30', '#B37E1E', 1.2);
        if (cols.includes('trophy')) isoBox(cx + 10, cy - 18, 10, 10, 34, '#F9DF9B', '#E5B23E', '#B88924', 1.2);
        if (cols.includes('mech_kb')) isoBox(cx - 14, cy + 8, 28, 10, 24, '#D8CBF2', '#B29EE0', '#9680C7', 1.1);
        if (cols.includes('blueprint')) isoBox(cx - 38, cy + 12, 18, 12, 24, '#8FB8DE', '#699AC7', '#537FA8', 1.1);
        if (cols.includes('principal_plaque')) placard('★ PRINCIPAL', cx, cy, 46);
      }
      if (label) placard(label, cx, cy + 32, 0);
    });
  };

  // Mitch's Executive Desk & Trophy Shelf
  addIsoDesk(152, 165, null, false, 1);
  pushItem(60 + 60, () => {
    isoBox(22, 18, 34, 58, 38, '#B88554', '#94653B', '#7A502C', 1.5);
    isoBox(28, 26, 10, 10, 48, '#F2C45A', '#D99E30', '#B57F1C', 1.2);
    isoBox(28, 46, 10, 10, 48, '#F2C45A', '#D99E30', '#B57F1C', 1.2);
  });

  // Conference Room Table + Chairs + Podium
  pushItem(470 + 135, () => {
    isoBox(385, 92, 170, 74, 22, '#D4A878', '#B38252', '#94663B', 1.7);
    isoBox(568, 52, 24, 24, 38, '#B88554', '#94653B', '#7A502C', 1.4); // Podium
    [[405, 78], [460, 78], [515, 78], [405, 174], [460, 174], [515, 174]].forEach(([cx, cy]) => {
      isoBox(cx, cy, 18, 18, 16, '#5A626A', '#444B52', '#33383D', 1.2);
    });
  });

  // Server Room Racks (animated blinking LEDs)
  for (let i = 0; i < Math.max(2, of.racks + 1); i++) {
    const rx = 710 + i * 68;
    const ry = 76;
    pushItem(rx + ry, () => {
      isoBox(rx, ry, 42, 34, 62, '#6A737C', '#4A5159', '#353B42', 1.6);
      for (let k = 0; k < 5; k++) {
        const z = 14 + k * 9;
        const on = Math.floor(tsec * 4 + i * 2 + k) % 3 === 0;
        const led = P(rx + 12 + k * 5, ry + 34, z);
        ctx.fillStyle = activeEvent && activeEvent.ev.station === 'server'
          ? (on ? '#E6534B' : '#F2C45A')
          : (on ? '#66C782' : '#8FB8DE');
        ctx.beginPath(); ctx.arc(led.x, led.y, 2.3 * s, 0, Math.PI * 2); ctx.fill();
      }
    });
  }

  // Reception Desk Counter (Penny) + Waiting Sofa
  pushItem(112 + 310, () => {
    isoBox(62, 282, 92, 46, 26, '#D4A878', '#AD7D4D', '#8C6038', 1.7);
    isoBox(72, 288, 22, 10, 38, '#5A626A', '#3D444B', '#2C3137', 1.2);
    isoBox(128, 294, 14, 14, 34, '#84B57E', '#5F8F5A', '#487044', 1.1);
    placard('RECEPTION', 112, 355, 0);
  });

  // Bullpen Desk Pods + Bookcase, Filing Cabinets & Coat Rack
  addIsoDesk(245, 355, 'YOUR DESK', true, 2);
  addIsoDesk(470, 355, 'RENEE · QA', false, 5);
  addIsoDesk(642, 346, 'DEVON · OPS', false, 8);
  addIsoDesk(356, 472, 'CHLOE · UX', false, 6);
  addIsoDesk(545, 476, 'PRIYA · DATA', false, 9);
  if (of.desks >= 3) addIsoDesk(690, 470, 'OMAR · ARCH', false, 3);
  if (of.desks >= 4) addIsoDesk(262, 470, 'KEV · DEV', false, 7);

  // Reception waiting sofa, bookcase & filing cabinets
  pushItem(68 + 388, () => {
    isoBox(24, 382, 32, 74, 18, '#7A7D82', '#5F6368', '#4A4E52', 1.5);
    isoBox(24, 382, 10, 74, 32, '#7A7D82', '#5F6368', '#4A4E52', 1.4);
  });
  pushItem(305 + 258, () => {
    isoBox(294, 248, 48, 22, 46, '#B88554', '#94653B', '#7A502C', 1.5); // Bullpen bookcase
    isoBox(350, 248, 26, 22, 38, '#5A626A', '#434A51', '#31363B', 1.4); // Filing cabinet
  });

  // Break Room: Vending Machines, Upper Kitchen Cabinets, Coffee Counter + Steam, Fridge, Water Cooler, Bistro Tables
  pushItem(860 + 310, () => {
    isoBox(764, 268, 34, 26, 58, '#5A626A', '#3B424A', '#2B3036', 1.6);
    isoBox(804, 268, 34, 26, 58, '#8FB8DE', '#6994BC', '#52799E', 1.6);
    isoBox(846, 296, 86, 36, 26, '#D4A878', '#AD7D4D', '#8C6038', 1.6);
    isoBox(854, 302, 22, 18, 40, '#5A626A', '#3E454C', '#2B3036', 1.3);
    isoBox(886, 300, 24, 18, 38, '#EAE4D6', '#CEC7B8', '#B5AE9F', 1.3); // Microwave
    const stPt = P(865, 310, 44);
    ctx.strokeStyle = '#6E747B'; ctx.lineWidth = 1.6;
    for (let st = 0; st < 2; st++) {
      const sy = (tsec * 14 + st * 7) % 14;
      ctx.beginPath(); ctx.moveTo(stPt.x - 4 + st * 8, stPt.y - sy);
      ctx.quadraticCurveTo(stPt.x - 1 + st * 8, stPt.y - 5 - sy, stPt.x - 5 + st * 8, stPt.y - 10 - sy); ctx.stroke();
    }
    isoBox(904, 340, 36, 34, 60, '#FFFFFF', '#E5E0D5', '#CFC9BC', 1.6);
    isoBox(786, 332, 22, 22, 34, '#FFFFFF', '#DDD8CE', '#C8C2B6', 1.4);
    isoBox(790, 336, 14, 14, 50, '#BBD8F2', '#8FB8DE', '#6C98C2', 1.3);
  });

  // Copy Station paper stacks beside Printer
  pushItem(590 + 530, () => {
    isoBox(566, 514, 48, 36, 30, '#F4F1EA', '#D4CFC3', '#B8B2A5', 1.6);
    isoBox(574, 520, 32, 24, 36, '#5A626A', '#414850', '#2E3339', 1.3);
    isoBox(620, 524, 22, 22, 18, '#CFA06E', '#AD7D4D', '#8C6038', 1.3);
    placard('COPY STATION', 592, 566, 0);
  });

  // Break Room Bistro Table + Sofa
  pushItem(838 + 412, () => {
    isoBox(822, 395, 36, 36, 20, '#D4A878', '#AD7D4D', '#8C6038', 1.4);
  });
  pushItem(830 + 480, () => {
    if (of.sofa) {
      isoBox(792, 464, 96, 40, 18, '#8FB8DE', '#6D9AC2', '#5780A6', 1.6);
      isoBox(792, 464, 96, 12, 32, '#8FB8DE', '#6D9AC2', '#5780A6', 1.5);
    }
  });

  // Potted Ficus Plants
  pushItem(96 + 540, () => {
    isoBox(74, 522, 28, 28, 16, '#B56E4B', '#965738', '#7A452B', 1.4);
    const lp = P(88, 536, 34);
    ctx.fillStyle = '#6EA37B'; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.arc(lp.x, lp.y, 16 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8BC096';
    ctx.beginPath(); ctx.arc(lp.x - 5 * s, lp.y - 6 * s, 10 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });
  for (let p = 1; p < of.plants; p++) {
    const px = 310 + p * 145; const py = 548;
    pushItem(px + py, () => {
      isoBox(px - 12, py - 12, 24, 24, 14, '#B56E4B', '#965738', '#7A452B', 1.3);
      const lp = P(px, py, 28);
      ctx.fillStyle = '#6EA37B'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(lp.x, lp.y, 13 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
  }

  // Ambient bustling coworkers in Conference Room, Mitch's visitor chair & Break Room
  AMBIENT_FOLKS.forEach((af, idx) => {
    pushItem(af.x + af.y + 4, () => {
      const sp = P(af.x, af.y, 0);
      ctx.save();
      ctx.translate(sp.x, sp.y - 7 * s);
      ctx.scale(s * 0.86, s * 0.86);
      drawHumanCharacter(ctx, 0, 0, af, {
        dir: af.dir, tsec, seated: true, typing: idx < 3, expression: 'smile', seed: 20 + idx,
      });
      ctx.restore();
    });
  });

  // Main Interactive Cast (Penny, Mitch, Renee, Kev, Omar, Terry)
  const personaStyle = PLAYABLE_PERSONAS[state.persona] || PLAYABLE_PERSONAS.tim;
  const sevActive = !!activeEvent;

  npcs.forEach((n, idx) => {
    pushItem(n.x + n.y + 8, () => {
      const sp = P(n.x, n.y, 0);
      const closeToPlayer = Math.hypot(player.x - n.x, player.y - n.y) < 105;
      const faceDir = !n.moving && closeToPlayer
        ? (Math.abs(player.x - n.x) > Math.abs(player.y - n.y) ? (player.x < n.x ? 'left' : 'right') : (player.y < n.y ? 'up' : 'down'))
        : n.dir;
      ctx.save();
      ctx.translate(sp.x, sp.y - 8 * s);
      ctx.scale(s * 0.94, s * 0.94);
      drawHumanCharacter(ctx, 0, 0, n, {
        dir: faceDir,
        walkPhase: n.dist / 7,
        moving: n.moving,
        tsec,
        expression: sevActive ? 'surprised' : (closeToPlayer ? 'smile' : n.mood),
        seated: n.state === 'seated',
        typing: n.state === 'seated' && !closeToPlayer,
        waving: closeToPlayer && !n.moving && (n.id === 'penny' || n.id === 'mitch'),
        mug: !!n.carryingMug,
        seed: idx + 1,
      });
      ctx.restore();
      nameTag(n.name, sp.x, sp.y + 16 * s);
      if (bubble && bubble.npc === idx) drawSpeechBubbleIso(ctx, sp.x, sp.y - 54 * s, bubble.text, W);
    });
  });

  // Playable Character (Tim or Dale)
  pushItem(player.x + player.y + 8, () => {
    const sp = P(player.x, player.y, 0);
    ctx.save();
    ctx.translate(sp.x, sp.y - 8 * s);
    ctx.scale(s * 0.98, s * 0.98);
    drawHumanCharacter(ctx, 0, 0, personaStyle, {
      dir: player.dir,
      walkPhase: player.dist / 7,
      moving: player.moving,
      tsec,
      expression: sevActive ? 'surprised' : (player.moving ? 'smile' : 'smirk'),
      seed: 0,
    });
    ctx.restore();
    nameTag(`${personaStyle.name} (You)`, sp.x, sp.y + 17 * s);
  });

  items.sort((a, b) => a.depth - b.depth);
  items.forEach(it => it.draw());

  // ---- 6. Room Door-Sign Placards ----
  placard("MITCH'S OFFICE", 145, 36, 80);
  placard('CONFERENCE · WHITEBOARD', 475, 32, 80);
  placard('SERVER ROOM', 815, 36, 80);
  placard('BREAK ROOM', 855, 275, 58);

  // ---- 7. Emotes over Heads ----
  const nowMs = performance.now();
  emotes.forEach(em => {
    if (em.until <= nowMs) return;
    const target = em.who === 'player' ? player : npcs[em.who];
    if (!target) return;
    const sp = P(target.x, target.y, 0);
    const ex = sp.x;
    const ey = sp.y - 52 * s - Math.sin((1 - (em.until - nowMs) / 2200) * Math.PI) * 6;
    ctx.fillStyle = em.glyph === '!' ? '#F6C3B8' : '#F9DF9B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(ex - 14, ey - 11, 28, 22, 11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '800 12.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(em.glyph, ex, ey + 4);
  });
}

function drawSpeechBubbleIso(ctx, x, y, text, viewW) {
  ctx.save();
  ctx.font = '700 11.5px system-ui, -apple-system, Segoe UI, sans-serif';
  const w = Math.min(220, ctx.measureText(text).width + 20);
  const bx = Math.max(12, Math.min(viewW - w - 12, x - w / 2));
  const by = Math.max(66, y - 24);
  ctx.fillStyle = '#1A1A1A';
  ctx.beginPath(); ctx.roundRect(bx + 3, by + 3, w, 26, 11); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#1A1A1A';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(bx, by, w, 26, 11); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1A1A1A';
  ctx.textAlign = 'center';
  ctx.fillText(text, bx + w / 2, by + 16.5, w - 14);
  ctx.restore();
}
