/* Walkable Studio-Crafted Sitcom Office Renderer & BFS Pathfinding.
   Features Reception (Penny), Mitch's Manager Office, expressive human characters,
   animated monitors, blinking racks, wall clock, shifting daylight, and smooth 60fps camera. */

import { sStep } from '../core/sfx.js';
import { currentRoleIdx, unlockedCollectibles } from '../core/state.js';
import { CAST, OFFICES, PLAYABLE_PERSONAS, PROPS, STATIONS } from '../data/office-data.js';
import { drawHumanCharacter } from './characters.js';

export const WORLD_W = 960;
export const WORLD_H = 600;
export const VIEW_W = 800;
export const VIEW_H = 500;
export const ZOOM = 1.2;

/* Real solid interior walls (with open doorways at Mitch, Conference, Server & HR Annex!) + furniture obstacles */
const WALL_OBSTACLES = [
  { x: 280, y: 0, w: 20, h: 250 },   // Mitch <-> Conference dividing wall
  { x: 665, y: 0, w: 20, h: 250 },   // Conference <-> Server dividing wall
  { x: 0, y: 240, w: 120, h: 20 },   // Mitch front wall left (doorway 120..188 open!)
  { x: 188, y: 240, w: 102, h: 20 }, // Mitch front glass wall right
  { x: 290, y: 225, w: 130, h: 20 }, // Conference front glass wall left (doorway 420..500 open!)
  { x: 500, y: 225, w: 175, h: 20 }, // Conference front glass wall right
  { x: 675, y: 240, w: 85, h: 20 },  // Server front wall left (doorway 760..845 100% clear!)
  { x: 845, y: 240, w: 115, h: 20 }, // Server front wall right
  { x: 746, y: 462, w: 214, h: 18 }, // Solid Cafe <-> HR Annex dividing wall!
  { x: 740, y: 468, w: 16, h: 36 },  // HR Annex west wall north segment (doorway 504..566 open!)
  { x: 740, y: 566, w: 16, h: 34 },  // HR Annex west wall south segment
];

const OBSTACLES = [
  ...WALL_OBSTACLES,
  { x: 64, y: 292, w: 92, h: 36 },   // Reception desk
  { x: 240, y: 312, w: 80, h: 84 },  // Pod 1: Tim & Dale face-to-face desks
  { x: 466, y: 316, w: 84, h: 80 },  // Pod 2: Renee & Devon face-to-face desks (E/W)
  { x: 246, y: 460, w: 84, h: 80 },  // Pod 3: Kev & Chloe face-to-face desks (E/W)
  { x: 445, y: 466, w: 80, h: 84 },  // Pod 4: Priya & Omar face-to-face desks (N/S)
  { x: 112, y: 88, w: 80, h: 42 },   // Mitch's desk (pushed back from doorway!)
  { x: 385, y: 92, w: 170, h: 74 },  // Conference table
  { x: 858, y: 496, w: 40, h: 80 },  // Neil's HR Annex desk
  { x: 906, y: 266, w: 44, h: 86 },  // Break Room vending machines on East wall
  { x: 768, y: 416, w: 178, h: 44 }, // Break Room kitchen counter & fridge along Cafe/HR wall
];

const CELL = 20;
const GW = WORLD_W / CELL;
const GH = WORLD_H / CELL;

export function cellBlocked(cx, cy) {
  if (cx < 1 || cy < 1 || cx >= GW - 1 || cy >= GH - 1) return true;
  const x = cx * CELL + 10;
  const y = cy * CELL + 10;
  return OBSTACLES.some(o => x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h);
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
    dir: c.homeDir || 'down',
    dist: 0,
    moving: false,
    state: 'seated',
    timer: c.stationary ? 9999 : 22 + i * 9 + Math.random() * 14,
    path: [],
    wait: 0,
    talkIdx: 0,
    carryingMug: c.id === 'mitch',
  }));
  const partner = {
    id: 'dale',
    home: { x: 280, y: 404 },
    homeDir: 'up',
    x: 280, y: 404,
    dir: 'up',
    dist: 0,
    moving: false,
    state: 'seated',
    timer: 28,
    path: [],
    wait: 0,
    carryingMug: false,
  };
  const cam = { x: 40, y: 50 };
  return { player, npcs, partner, cam };
}

export function stepNpc(n, dt) {
  if (n.stationary) { n.moving = false; n.state = 'seated'; return; }
  if (n.state === 'seated') {
    n.timer -= dt;
    if (n.timer <= 0) {
      const dests = [
        { x: 825, y: 392 }, // Cafe coffee counter (clear of doorway!)
        { x: 615, y: 505 }, // Copy station
        { x: 165, y: 350 }, // Reception visit
        { x: 385, y: 340 }, // Center bullpen corridor
      ];
      const d = dests[Math.floor(Math.random() * dests.length)];
      n.path = routePath(n.x, n.y, d.x, d.y);
      n.state = n.path.length ? 'out' : 'seated';
      n.moving = n.path.length > 0;
      if (!n.path.length) n.timer = 18;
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
      n.wait = 2.4 + Math.random() * 2.2;
      n.carryingMug = n.x > 780;
    } else if (n.state === 'back') {
      n.state = 'seated';
      n.x = n.home.x;
      n.y = n.home.y;
      n.timer = 26 + Math.random() * 28;
      n.dir = n.homeDir || 'down';
      n.carryingMug = false;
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
  if (!cellBlocked(Math.floor(player.x / CELL), Math.floor(ny / CELL))) player.y = Math.max(36, Math.min(WORLD_H - 28, ny));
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

export function rotWorld(wx, wy, rot = 0) {
  const r = ((rot % 4) + 4) % 4;
  if (r === 1) return { x: WORLD_H - wy, y: wx };
  if (r === 2) return { x: WORLD_W - wx, y: WORLD_H - wy };
  if (r === 3) return { x: wy, y: WORLD_W - wx };
  return { x: wx, y: wy };
}

export function unrotWorld(rx, ry, rot = 0) {
  const r = ((rot % 4) + 4) % 4;
  if (r === 1) return { x: ry, y: WORLD_H - rx };
  if (r === 2) return { x: WORLD_W - rx, y: WORLD_H - ry };
  if (r === 3) return { x: WORLD_W - ry, y: rx };
  return { x: rx, y: ry };
}

export function computeIsoViewport(cw, ch, player = null, rot = 0) {
  const r = ((rot % 4) + 4) % 4;
  const fitScale = Math.min((cw * 0.94) / 1220, (ch * 0.84) / 765);
  const scale = Math.max(0.56, Math.min(1.65, fitScale));
  const fullFits = cw >= 900;
  const focusX = fullFits || !player ? WORLD_W * 0.5 : Math.max(180, Math.min(WORLD_W - 180, player.x));
  const focusY = fullFits || !player ? WORLD_H * 0.5 : Math.max(140, Math.min(WORLD_H - 140, player.y));
  const rp = rotWorld(focusX, focusY, r);
  return {
    rot: r,
    scale,
    originX: cw * 0.5 - (rp.x - rp.y) * ISO_X * scale,
    originY: ch * 0.53 - (rp.x + rp.y) * ISO_Y * scale,
  };
}

export function worldToIso(wx, wy, vp) {
  const rp = rotWorld(wx, wy, vp.rot || 0);
  return {
    x: (rp.x - rp.y) * ISO_X * vp.scale + vp.originX,
    y: (rp.x + rp.y) * ISO_Y * vp.scale + vp.originY,
  };
}

export function isoToWorld(sx, sy, vp) {
  const dx = (sx - vp.originX) / (ISO_X * vp.scale);
  const dy = (sy - vp.originY) / (ISO_Y * vp.scale);
  return unrotWorld((dx + dy) / 2, (dy - dx) / 2, vp.rot || 0);
}

export function roomAt(wx, wy) {
  if (wx < 0 || wx > WORLD_W || wy < 0 || wy > WORLD_H) return null;
  if (wx <= 290 && wy <= 250) return "Mitch's Office";
  if (wx > 290 && wx <= 675 && wy <= 235) return 'Conference Room · Whiteboard';
  if (wx > 675 && wy <= 250) return 'Server Room';
  if (wx <= 185 && wy > 250) return 'Reception Lobby';
  if (wx >= 746 && wy >= 468) return 'HR Annex';
  if (wx >= 746 && wy > 250) return 'Cafe & Break Room';
  if (wx >= 595 && wx <= 710 && wy >= 490) return 'Copy Station';
  return 'Engineering Bullpen';
}

/* Ambient seated office colleagues snapped directly onto Conference chairs, Cafe bistro chairs & Mitch's visitor chair! */
const AMBIENT_FOLKS = [
  { x: 415, y: 76, dir: 'down', hair: '#3b2b20', hairStyle: 'short', skin: '#e6be9a', shirt: '#6c7c8c', tie: '#3a4a5a', pants: '#343840', outfit: 'buttondown' },
  { x: 520, y: 76, dir: 'down', hair: '#8d5330', hairStyle: 'bob', skin: '#efd0b4', shirt: '#b6695d', tie: null, pants: '#3c3b45', outfit: 'cardigan' },
  { x: 468, y: 182, dir: 'up', hair: '#252124', hairStyle: 'short', skin: '#9d6b48', shirt: '#5b7f6e', tie: null, pants: '#2d3138', outfit: 'buttondown' },
  { x: 794, y: 342, dir: 'right', hair: '#d2aa6d', hairStyle: 'bob', skin: '#f1d4b8', shirt: '#7b8aa8', tie: null, pants: '#3c4048', outfit: 'cardigan' },
  { x: 856, y: 342, dir: 'left', hair: '#2d241e', hairStyle: 'parted', skin: '#c58c63', shirt: '#8f6b56', tie: '#4a3528', pants: '#2e3139', outfit: 'vest' },
  { x: 178, y: 154, dir: 'up', hair: '#c9a36b', hairStyle: 'bob', skin: '#f0d2b4', shirt: '#4f5d73', tie: null, pants: '#2e3138', outfit: 'blazer' },
];

export function drawOfficeScene(ctx, cv, state, world, opts) {
  const { tsec, hoverTarget, nearSt, bubble, emotes, activeEvent, cssW, cssH, dpr = 1, rot = 0 } = opts;
  const { player, npcs } = world;
  const lv = currentRoleIdx(state);
  const of = OFFICES[lv];
  const INK = '#1F1F1D';

  const W = cssW || cv.width / dpr;
  const H = cssH || cv.height / dpr;
  const vp = computeIsoViewport(W, H, player, rot);
  const r = vp.rot;
  const s = vp.scale;
  const P = (wx, wy, wz = 0) => {
    const p = worldToIso(wx, wy, vp);
    return { x: p.x, y: p.y - wz * s };
  };
  const depthOf = (wx, wy) => {
    const rp = rotWorld(wx, wy, r);
    return rp.x + rp.y;
  };

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#F3EFE6';
  ctx.fillRect(0, 0, W, H);

  const poly = (pts, fill, stroke = INK, lw = 1.45) => {
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  };

  const line3 = (a, b, stroke = INK, lw = 1.4) => {
    ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  };

  const floorQuad = (x, y, w, h, fill, stroke = INK, lw = 1.3) => {
    poly([P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)], fill, stroke, lw);
  };

  // Rotation-proof 3D isometric prism: automatically culls back faces for any 0°/90°/180°/270° angle!
  const isoPrism = (x, y, z0, w, d, h, topCol, leftCol, rightCol, lw = 1.3) => {
    const z1 = z0 + h;
    const faces = [
      { d: depthOf(x + w / 2, y), pts: [P(x, y, z1), P(x + w, y, z1), P(x + w, y, z0), P(x, y, z0)], col: leftCol },
      { d: depthOf(x + w / 2, y + d), pts: [P(x, y + d, z1), P(x + w, y + d, z1), P(x + w, y + d, z0), P(x, y + d, z0)], col: leftCol },
      { d: depthOf(x, y + d / 2), pts: [P(x, y, z1), P(x, y + d, z1), P(x, y + d, z0), P(x, y, z0)], col: rightCol },
      { d: depthOf(x + w, y + d / 2), pts: [P(x + w, y, z1), P(x + w, y + d, z1), P(x + w, y + d, z0), P(x + w, y, z0)], col: rightCol },
    ];
    faces.sort((a, b) => a.d - b.d);
    poly(faces[2].pts, faces[2].col, INK, lw);
    poly(faces[3].pts, faces[3].col, INK, lw);
    poly([P(x, y, z1), P(x + w, y, z1), P(x + w, y + d, z1), P(x, y + d, z1)], topCol, INK, lw);
  };

  // Real office swivel chair (caster cross base, stem, cushioned seat, slim curved backrest)
  const drawOfficeChair = (cx, cy, backSide = 'back', seatCol = '#535B64') => {
    const base = P(cx, cy, 1);
    line3(P(cx - 8, cy, 1), P(cx + 8, cy, 1), '#2E3339', 1.8);
    line3(P(cx, cy - 8, 1), P(cx, cy + 8, 1), '#2E3339', 1.8);
    line3(base, P(cx, cy, 10), '#2E3339', 2.4);
    isoPrism(cx - 9, cy - 9, 10, 18, 18, 3.5, seatCol, '#3E454C', '#30363C', 1.2);
    if (backSide === 'back') {
      isoPrism(cx - 9, cy - 9, 13.5, 18, 4, 13, seatCol, '#3E454C', '#30363C', 1.2);
    } else if (backSide === 'front') {
      isoPrism(cx - 9, cy + 5, 13.5, 18, 4, 13, seatCol, '#3E454C', '#30363C', 1.2);
    } else if (backSide === 'left') {
      isoPrism(cx - 9, cy - 9, 13.5, 4, 18, 13, seatCol, '#3E454C', '#30363C', 1.2);
    } else {
      isoPrism(cx + 5, cy - 9, 13.5, 4, 18, 13, seatCol, '#3E454C', '#30363C', 1.2);
    }
  };

  // Real slim flatscreen monitor sitting ON a desk at elevation z0!
  const drawMonitor = (cx, cy, z0, seed = 1, facing = 'front') => {
    isoPrism(cx - 6, cy - 4, z0, 12, 8, 1.5, '#4A5159', '#353B42', '#262A30', 1); // Base foot
    isoPrism(cx - 2, cy - 2, z0 + 1.5, 4, 4, 5, '#4A5159', '#353B42', '#262A30', 0.9); // Neck
    if (facing === 'front') {
      isoPrism(cx - 13, cy - 2, z0 + 6.5, 26, 3.2, 14, '#4A5159', '#2E343B', '#23272D', 1.2);
      const pulse = Math.sin(tsec * 2.5 + seed) > 0 ? '#A9DBB7' : '#BBD8F2';
      poly([P(cx - 11, cy + 1.3, z0 + 8), P(cx + 11, cy + 1.3, z0 + 8), P(cx + 11, cy + 1.3, z0 + 19), P(cx - 11, cy + 1.3, z0 + 19)], pulse, INK, 0.9);
    } else {
      isoPrism(cx - 2, cy - 12, z0 + 6.5, 3.2, 24, 14, '#4A5159', '#2E343B', '#23272D', 1.2);
      const pulse = Math.sin(tsec * 2.5 + seed) > 0 ? '#A9DBB7' : '#BBD8F2';
      poly([P(cx + 1.3, cy - 10, z0 + 8), P(cx + 1.3, cy + 10, z0 + 8), P(cx + 1.3, cy + 10, z0 + 19), P(cx + 1.3, cy - 10, z0 + 19)], pulse, INK, 0.9);
    }
  };

  const placard = (text, wx, wy, wz = 0) => {
    const pt = P(wx, wy, wz);
    ctx.save();
    ctx.font = `800 ${Math.max(8, 9 * s)}px "Inter", "Segoe UI", sans-serif`;
    const w = ctx.measureText(text).width + 13;
    ctx.fillStyle = '#141414';
    ctx.beginPath(); ctx.roundRect(pt.x - w / 2, pt.y - 8, w, 16, 7); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(text, pt.x, pt.y + 3);
    ctx.restore();
  };

  const nameTag = (text, sx, sy) => {
    ctx.save();
    ctx.font = '800 9.2px system-ui, -apple-system, Segoe UI, sans-serif';
    const w = ctx.measureText(text).width + 11;
    ctx.fillStyle = '#F4F1EA';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(sx - w / 2, sy - 7.5, w, 14.5, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.fillText(text, sx, sy + 2.4);
    ctx.restore();
  };

  // ---- 1. Architectural Cutaway Floor Slab + Shadow (rotation-proof!) ----
  ctx.save();
  ctx.globalAlpha = 0.13;
  poly([P(0, 0, -18), P(WORLD_W, 0, -18), P(WORLD_W, WORLD_H, -18), P(0, WORLD_H, -18)], '#1A1A1A', null);
  ctx.restore();

  isoPrism(0, 0, -16, WORLD_W, WORLD_H, 16, '#B8C4B0', '#CFC7B6', '#B5AD9C', 1.8);

  // ---- 2. Distinct Room Floor Zones ----
  floorQuad(0, 0, 290, 250, '#D8C29E', INK, 1.3);            // Mitch's warm tan executive office
  floorQuad(290, 0, 385, 235, '#D8C29E', INK, 1.3);          // Conference room tan/wood floor
  floorQuad(675, 0, 285, 250, '#D6D3CB', INK, 1.3);          // Server room light gray-beige tile
  floorQuad(750, 250, 210, 218, '#EAE4D7', INK, 1.3);        // Cafe / Break room kitchen tile
  floorQuad(750, 468, 210, 132, '#DFD8C8', INK, 1.3);        // Private HR Annex carpet

  for (let gx = 750; gx <= 960; gx += 35) line3(P(gx, 250), P(gx, 468), 'rgba(35,32,30,0.1)', 1);
  for (let gy = 250; gy <= 468; gy += 35) line3(P(750, gy), P(960, gy), 'rgba(35,32,30,0.1)', 1);

  // ---- 3. Dynamic Back Cutaway Outer Walls (always behind the camera for 0°, 90°, 180°, 270°!) ----
  const WH = 78;
  const WT = 10;
  const drawNorthWall = () => {
    isoPrism(0, -WT, 0, 290, WT, WH, '#F4EEE2', '#99AE91', '#879B80', 1.5);
    isoPrism(290, -WT, 0, 385, WT, WH, '#F4EEE2', '#E6DEC9', '#CFC7B2', 1.5);
    isoPrism(675, -WT, 0, WORLD_W - 675, WT, WH, '#F4EEE2', '#C9D0D4', '#B4BCC0', 1.5);
    if (r === 0 || r === 3) {
      [[72, 178], [510, 635], [735, 855]].forEach(([a1, a2]) => {
        poly([P(a1, 1, 22), P(a2, 1, 22), P(a2, 1, 64), P(a1, 1, 64)], '#DCE8F0', INK, 1.5);
        for (let z = 28; z < 64; z += 6) line3(P(a1 + 2, 1, z), P(a2 - 2, 1, z), 'rgba(35,32,30,0.32)', 1);
      });
      [[198, 224, 34, 58], [234, 260, 34, 58]].forEach(([x1, x2, z1, z2]) => {
        poly([P(x1, 1, z1), P(x2, 1, z1), P(x2, 1, z2), P(x1, 1, z2)], '#F4F1EA', '#6E4730', 1.8);
      });
      poly([P(330, 1, 20), P(485, 1, 20), P(485, 1, 66), P(330, 1, 66)], '#FFFFFF', '#6E4730', 2.2);
      line3(P(348, 2, 52), P(418, 2, 52), '#D45B52', 2.1);
      line3(P(348, 2, 42), P(400, 2, 42), '#4A78A3', 2.1);
      line3(P(348, 2, 32), P(434, 2, 32), '#5EA06E', 2.1);
    }
  };
  const drawWestWall = () => {
    isoPrism(-WT, 0, 0, WT, WORLD_H, WH, '#F4EEE2', '#DED5C0', '#C9C0AB', 1.5);
    if (r === 0 || r === 1) {
      poly([P(1, 70, 22), P(1, 170, 22), P(1, 170, 64), P(1, 70, 64)], '#DCE8F0', INK, 1.5);
      for (let z = 28; z < 64; z += 6) line3(P(1, 72, z), P(1, 168, z), 'rgba(35,32,30,0.32)', 1);
      poly([P(1, 315, 30), P(1, 365, 30), P(1, 365, 58), P(1, 315, 58)], '#BBD8F2', '#6E4730', 1.8);
      poly([P(1, 428, 0), P(1, 502, 0), P(1, 502, 58), P(1, 428, 58)], 'rgba(187, 216, 242, 0.72)', INK, 1.8);
      line3(P(1, 465, 0), P(1, 465, 58), INK, 1.8);
    }
  };
  const drawSouthWall = () => isoPrism(0, WORLD_H, 0, WORLD_W, WT, WH, '#F4EEE2', '#DED5C0', '#C9C0AB', 1.5);
  const drawEastWall = () => isoPrism(WORLD_W, 0, 0, WT, WORLD_H, WH, '#F4EEE2', '#DED5C0', '#C9C0AB', 1.5);

  if (r === 0) { drawNorthWall(); drawWestWall(); }
  else if (r === 1) { drawWestWall(); drawSouthWall(); }
  else if (r === 2) { drawSouthWall(); drawEastWall(); }
  else { drawEastWall(); drawNorthWall(); }

  // Lobby storytelling rug + entrance mat
  floorQuad(12, 438, 28, 56, '#5A626A', INK, 1.3);
  floorQuad(62, 392, 92, 108, '#E4D4B5', '#9C8A6D', 1.4);
  floorQuad(70, 400, 76, 92, '#EFE3CA', '#B5A284', 1);

  // ---- 4. Subtle Interactive Station Affordance Floor Pads + Hover/Active Highlights ----
  STATIONS.forEach(st => {
    const isSevTarget = activeEvent && activeEvent.ev.station === st.id;
    const active = (hoverTarget && hoverTarget.kind === 'station' && hoverTarget.ref === st) || nearSt === st;
    if (active || isSevTarget) {
      floorQuad(st.x - 36, st.y - 30, 72, 60, isSevTarget ? 'rgba(217, 91, 74, 0.28)' : 'rgba(242, 196, 90, 0.34)', isSevTarget ? '#C93B3B' : '#D96B27', 2.2);
    } else {
      // Subtle ambient floor pad dot so interactive stations have clear natural visual affordance
      const pt = P(st.x, st.y, 1);
      ctx.fillStyle = 'rgba(217, 167, 68, 0.55)';
      ctx.strokeStyle = 'rgba(31, 31, 29, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(pt.x, pt.y, 9 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  });
  PROPS.forEach(p => {
    if (p.id === 'sofa' && !of.sofa) return;
    if (hoverTarget && hoverTarget.kind === 'prop' && hoverTarget.ref === p) {
      floorQuad(p.x - 32, p.y - 28, 64, 56, 'rgba(143, 184, 222, 0.38)', '#1F1F1D', 2.0);
    }
  });

  // ---- 5. Depth-Sorted Uniform-Height Solid Interior Walls, Real Open Doors, Furniture & Seated Characters ----
  const items = [];
  const pushItem = (wx, wy, draw, bias = 0) => items.push({ depth: depthOf(wx, wy) + bias, draw });

  // Uniform 56px interior partition walls (solid lower wainscoting + crisp glass window band for glass rooms!)
  const IW = 56;
  const addWallSeg = (x, y, w, d, h = IW, glass = false) => {
    pushItem(x + w / 2, y + d / 2, () => {
      if (glass) {
        isoPrism(x, y, 0, w, d, 24, '#EAE2D2', '#DDD4BF', '#C7BEA9', 1.35);
        isoPrism(x, y, 24, w, d, 26, '#F4EEE2', 'rgba(187, 216, 242, 0.38)', 'rgba(165, 196, 224, 0.38)', 1.2);
        isoPrism(x, y, 50, w, d, 6, '#F4EEE2', '#CFC6B2', '#B8B09E', 1.25);
      } else {
        isoPrism(x, y, 0, w, d, h, '#F4EEE2', '#DDD4BF', '#C7BEA9', 1.4);
      }
    });
  };
  // Real wooden doorframe + open hinged oak door leaf + brass doorknob!
  const addDoorFrame = (x1, x2, y) => {
    pushItem((x1 + x2) / 2, y, () => {
      floorQuad(x1, y - 4, x2 - x1, 8, '#B88554', INK, 1); // Threshold strip
      isoPrism(x1 - 3, y - 4, 0, 5, 10, IW, '#9B6E43', '#825832', '#6E4726', 1.1);
      isoPrism(x2 - 2, y - 4, 0, 5, 10, IW, '#9B6E43', '#825832', '#6E4726', 1.1);
      isoPrism(x1 - 3, y - 4, IW - 4, x2 - x1 + 6, 10, 4, '#B88554', '#9B6E43', '#825832', 1.1);
      // Hinged open wooden door leaf swung inward cleanly so walkway stays unobstructed!
      isoPrism(x1 + 2, y - 34, 0, 4.5, 32, IW - 5, '#C99663', '#A67546', '#8A5E34', 1.15);
      const knob = P(x1 + 4, y - 26, 26);
      ctx.fillStyle = '#F2C45A'; ctx.strokeStyle = INK; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(knob.x, knob.y, 2.2 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }, -4);
  };
  addWallSeg(286, 0, 8, 242, IW, false);
  addWallSeg(671, 0, 8, 242, IW, false);
  addWallSeg(0, 244, 118, 8, IW, false);
  addWallSeg(188, 244, 100, 8, IW, true);
  addDoorFrame(118, 188, 248);
  addWallSeg(290, 231, 130, 8, IW, true);
  addWallSeg(500, 231, 175, 8, IW, true);
  addDoorFrame(420, 500, 235);
  addWallSeg(675, 244, 85, 8, IW, false);
  addWallSeg(845, 244, 115, 8, IW, false);
  addDoorFrame(760, 845, 248);

  // Solid uniform-height dividing wall between Cafe & HR Annex + private HR west partition with real open door!
  addWallSeg(746, 466, 214, 8, IW, false);
  addWallSeg(746, 466, 8, 38, IW, false);
  addWallSeg(746, 566, 8, 34, IW, false);
  pushItem(750, 535, () => {
    floorQuad(746, 504, 8, 62, '#B88554', INK, 1);
    isoPrism(745, 502, 0, 10, 5, IW, '#9B6E43', '#825832', '#6E4726', 1.1);
    isoPrism(745, 563, 0, 10, 5, IW, '#9B6E43', '#825832', '#6E4726', 1.1);
    isoPrism(745, 502, IW - 4, 10, 66, 4, '#B88554', '#9B6E43', '#825832', 1.1);
    isoPrism(754, 505, 0, 30, 4.5, IW - 5, '#C99663', '#A67546', '#8A5E34', 1.15); // Open HR door leaf
  }, -4);

  // Multi-orientation REAL Wooden Office Desk ('south' | 'north' | 'east' | 'west') for face-to-face pods!
  const addRealDesk = (cx, cy, orient = 'south', isPlayerDesk = false, seed = 1, hasChair = true) => {
    const horiz = orient === 'south' || orient === 'north';
    const w = horiz ? 80 : 40;
    const d = horiz ? 40 : 80;
    const x0 = cx - w / 2;
    const y0 = cy - d / 2;

    if (hasChair) {
      if (orient === 'south') pushItem(cx, cy - 28, () => drawOfficeChair(cx, cy - 28, 'back'));
      else if (orient === 'north') pushItem(cx, cy + 28, () => drawOfficeChair(cx, cy + 28, 'front'));
      else if (orient === 'east') pushItem(cx - 28, cy, () => drawOfficeChair(cx - 28, cy, 'left'));
      else pushItem(cx + 28, cy, () => drawOfficeChair(cx + 28, cy, 'right'));
    }

    pushItem(cx, cy, () => {
      if (horiz) {
        // Legs + 3-drawer pedestal + overhanging oak slab
        isoPrism(x0 + 2, y0 + 2, 0, 5, d - 4, 20, '#9B6E43', '#865B34', '#6E4726', 1.15);
        isoPrism(x0 + w - 26, y0 + 2, 0, 24, d - 4, 20, '#B58352', '#9B6E43', '#825832', 1.2);
        isoPrism(x0, y0, 20, w, d, 3.5, '#D9AD7B', '#B88755', '#966A3E', 1.4);
        const my = orient === 'south' ? cy + 8 : cy - 8;
        const ky = orient === 'south' ? cy - 7 : cy + 7;
        drawMonitor(cx - 6, my, 23.5, seed, 'front');
        isoPrism(cx - 17, ky - 4, 23.5, 22, 8, 1.2, '#4A5159', '#32373D', '#262A2F', 0.9);
        isoPrism(x0 + w - 18, y0 + 8, 23.5, 13, 15, 2, '#FFFFFF', '#E5E0D5', '#D2CCC0', 0.9);
        isoPrism(x0 + 6, y0 + 8, 23.5, 6, 6, 4.5, '#F9DF9B', '#D9A744', '#B5862A', 0.9);
      } else {
        isoPrism(x0 + 2, y0 + 2, 0, w - 4, 5, 20, '#9B6E43', '#865B34', '#6E4726', 1.15);
        isoPrism(x0 + 2, y0 + d - 26, 0, w - 4, 24, 20, '#B58352', '#9B6E43', '#825832', 1.2);
        isoPrism(x0, y0, 20, w, d, 3.5, '#D9AD7B', '#B88755', '#966A3E', 1.4);
        const mx = orient === 'east' ? cx + 8 : cx - 8;
        const kx = orient === 'east' ? cx - 7 : cx + 7;
        drawMonitor(mx, cy - 6, 23.5, seed, 'side');
        isoPrism(kx - 4, cy - 17, 23.5, 8, 22, 1.2, '#4A5159', '#32373D', '#262A2F', 0.9);
        isoPrism(x0 + 8, y0 + d - 18, 23.5, 15, 13, 2, '#FFFFFF', '#E5E0D5', '#D2CCC0', 0.9);
        isoPrism(x0 + 8, y0 + 6, 23.5, 6, 6, 4.5, '#F9DF9B', '#D9A744', '#B5862A', 0.9);
      }

      if (isPlayerDesk) {
        const cols = unlockedCollectibles(state);
        if (cols.includes('duck')) isoPrism(cx - 28, cy - 10, 23.5, 6, 6, 5.5, '#F9DF9B', '#F2C45A', '#D9A744', 1);
        if (cols.includes('gold_mug')) isoPrism(cx + 22, cy + 6, 23.5, 6, 6, 5.5, '#F2C45A', '#D99E30', '#B37E1E', 1);
        if (cols.includes('trophy')) isoPrism(cx + 10, cy - 14, 23.5, 7, 7, 9, '#F9DF9B', '#E5B23E', '#B88924', 1);
        if (cols.includes('blueprint')) isoPrism(cx - 32, cy + 8, 23.5, 15, 10, 1.4, '#8FB8DE', '#699AC7', '#537FA8', 0.9);
      }
    });
  };

  // Mitch's Corner Office: Executive Desk moved cleanly BACK to y=108 + 2 Visitor Chairs + Visitor Lounge Table & Corner Plant!
  addRealDesk(152, 108, 'south', false, 1, true);
  pushItem(126, 154, () => drawOfficeChair(126, 154, 'front', '#7D5C4A')); // Visitor chair 1
  pushItem(178, 154, () => drawOfficeChair(178, 154, 'front', '#7D5C4A')); // Visitor chair 2
  pushItem(242, 178, () => {
    // Executive visitor side table + lounge chair
    isoPrism(224, 158, 0, 34, 24, 15, '#D4A878', '#B38252', '#94663B', 1.25);
    isoPrism(232, 164, 15, 14, 10, 1.5, '#FFFFFF', '#DDD', '#CCC', 0.8);
    drawOfficeChair(242, 198, 'front', '#5B7062');
  });
  pushItem(36, 58, () => {
    isoPrism(18, 26, 0, 32, 62, 26, '#B88554', '#94653B', '#7A502C', 1.35);
    [36, 54, 72].forEach(ty => {
      isoPrism(28, ty, 26, 7, 7, 2, '#3B2D23', '#2A1F18', '#1F1611', 0.9);
      isoPrism(29, ty + 1, 28, 5, 5, 5.5, '#F9DF9B', '#E5B23E', '#BA8B24', 0.9);
    });
  });

  // Conference Room Table (legs + thin overhanging oak slab + notebooks) + 6 Real Office Chairs + Podium!
  [[415, 76], [468, 76], [520, 76]].forEach(([cx, cy]) => {
    pushItem(cx, cy, () => drawOfficeChair(cx, cy, 'back', '#464E56'));
  });
  pushItem(470, 132, () => {
    isoPrism(405, 114, 0, 14, 30, 21, '#8C6038', '#734D2A', '#5E3E21', 1.3); // Left trestle leg
    isoPrism(520, 114, 0, 14, 30, 21, '#8C6038', '#734D2A', '#5E3E21', 1.3); // Right trestle leg
    isoPrism(385, 92, 21, 170, 74, 3.8, '#DDB282', '#BA8A59', '#9B6F43', 1.55); // Thin oak tabletop
    // Scattered white legal pads on the table
    isoPrism(412, 106, 24.8, 16, 12, 1, '#FFFFFF', '#DDD', '#CCC', 0.8);
    isoPrism(492, 134, 24.8, 16, 12, 1, '#F9DF9B', '#E0C275', '#C9AA5E', 0.8);
    // Wooden lectern podium cleanly tucked in upper-right Conference corner away from chairs
    isoPrism(604, 52, 0, 16, 16, 32, '#B88554', '#94653B', '#7A502C', 1.25);
    isoPrism(601, 49, 32, 22, 22, 3, '#D4A878', '#B38252', '#94663B', 1.15);
  });
  [[415, 182], [468, 182], [520, 182]].forEach(([cx, cy]) => {
    pushItem(cx, cy, () => drawOfficeChair(cx, cy, 'front', '#464E56'));
  });

  // Unmistakably IT Server Room: Dark Charcoal Vented 1U Blade Racks + Glowing LED Strips + Overhead Cable Tray!
  const rackCount = Math.max(2, of.racks + 1);
  for (let i = 0; i < rackCount; i++) {
    const rx = 712 + i * 68;
    const ry = 74;
    pushItem(rx + 20, ry + 16, () => {
      // Dark matte-charcoal steel enclosure (#252A30) + top ventilation grill
      isoPrism(rx, ry, 0, 42, 34, 62, '#343B44', '#252A30', '#1C2026', 1.5);
      // 6 crisp 1U server blades with cyan/emerald telemetry LEDs
      for (let k = 0; k < 6; k++) {
        const z = 8 + k * 8.5;
        isoPrism(rx + 3, ry + 32, z, 36, 3, 5.5, '#3E4752', '#2E353E', '#20252C', 0.9);
        const on = Math.floor(tsec * 4 + i * 2 + k) % 3 === 0;
        const led = P(rx + 9 + (k % 3) * 8, ry + 35.5, z + 3);
        ctx.fillStyle = activeEvent && activeEvent.ev.station === 'server'
          ? (on ? '#FF595E' : '#FFCA3A')
          : (on ? '#3DDC84' : '#4CC9F0');
        ctx.beginPath(); ctx.arc(led.x, led.y, 2.3 * s, 0, Math.PI * 2); ctx.fill();
      }
      // Overhead metal cable tray linking racks
      if (i < rackCount - 1) isoPrism(rx + 36, ry + 12, 62, 38, 10, 3, '#4A5460', '#38404A', '#2B313A', 1);
    });
  }

  // REAL L-Shaped Reception Desk — Penny sits BEHIND it at (102, 274) and stays 100% VISIBLE above the counter!
  pushItem(100, 266, () => drawOfficeChair(100, 266, 'back', '#7D5C6E'));
  pushItem(112, 312, () => {
    // Low main desk wrap + front privacy counter lip (height 26, leaves Penny's torso & face fully above!)
    isoPrism(66, 294, 0, 88, 22, 20, '#B58352', '#9B6E43', '#825832', 1.4);
    isoPrism(64, 292, 20, 92, 26, 3.5, '#D9AD7B', '#B88755', '#966A3E', 1.45);
    // Low raised transaction ledge on visitor side only (z = 23.5..28, thin 8px)
    isoPrism(66, 310, 23.5, 88, 8, 4.5, '#E2BE92', '#C29362', '#9E7347', 1.3);
    // Slim monitor tucked to left side so it NEVER blocks Penny's face!
    drawMonitor(78, 300, 23.5, 4, 'front');
    // Tiny reception desk succulent pot on right corner
    isoPrism(138, 311, 28, 7, 7, 5, '#C47B57', '#A66343', '#8C4F32', 0.9);
    const pt = P(141.5, 314.5, 35);
    ctx.fillStyle = '#6EA37B'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 4.5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });

  // 4 Face-to-Face Bullpen Pods in varied directions (Tim<->Dale N/S, Renee<->Devon E/W, Kev<->Chloe E/W, Priya<->Omar N/S) + Neil in Private HR Annex!
  addRealDesk(280, 332, 'south', state.persona === 'tim', 2, true);   // Tim faces Dale!
  addRealDesk(280, 376, 'north', state.persona === 'dale', 4, true);  // Dale faces Tim!
  addRealDesk(486, 356, 'east', false, 5, true);                      // Renee faces Devon (E/W)!
  addRealDesk(530, 356, 'west', false, 8, true);                      // Devon faces Renee (E/W)!
  addRealDesk(266, 500, 'east', false, 7, true);                      // Kev faces Chloe (E/W)!
  addRealDesk(310, 500, 'west', false, 6, true);                      // Chloe faces Kev (E/W)!
  addRealDesk(485, 486, 'south', false, 9, true);                     // Priya faces Omar (N/S)!
  addRealDesk(485, 530, 'north', false, 3, true);                     // Omar faces Priya (N/S)!

  // Private HR Annex Desk (Neil faces West with visitor chair across from him!)
  addRealDesk(878, 536, 'west', false, 11, true);
  pushItem(836, 536, () => drawOfficeChair(836, 536, 'left', '#7A6F5D'));

  // Reception Lobby Sofa + Visitor Coffee Table with Magazines + Wooden Coat Rack (fills foreground warmly!)
  pushItem(40, 418, () => {
    isoPrism(26, 384, 0, 28, 70, 4, '#5A3D28', '#4A311F', '#382416', 1);
    isoPrism(24, 382, 4, 30, 74, 10, '#8A9199', '#6D747C', '#585F66', 1.3);
    line3(P(26, 419, 14), P(52, 419, 14), INK, 1.1);
    isoPrism(24, 382, 14, 10, 74, 14, '#7A8189', '#616870', '#4E545B', 1.3);
    isoPrism(24, 380, 10, 30, 7, 10, '#7A8189', '#616870', '#4E545B', 1.2);
    isoPrism(24, 451, 10, 30, 7, 10, '#7A8189', '#616870', '#4E545B', 1.2);
    // Wooden visitor coffee table + colorful magazines in front of lobby sofa!
    isoPrism(74, 404, 0, 30, 46, 13, '#D4A878', '#B38252', '#94663B', 1.25);
    isoPrism(82, 412, 13, 12, 14, 1.5, '#F6C3B8', '#D89E92', '#B88176', 0.8);
    isoPrism(86, 428, 13, 12, 14, 1.5, '#BBD8F2', '#8FB8DE', '#6C94BA', 0.8);
    // Wooden standing coat rack near Reception entrance
    isoPrism(24, 356, 0, 10, 10, 3, '#6E4730', '#583724', '#42291A', 1);
    line3(P(29, 361, 3), P(29, 361, 46), '#6E4730', 2.8);
    line3(P(23, 361, 40), P(35, 361, 44), '#6E4730', 1.8);
  });

  // Real Bullpen Bookcase (colorful book shelves!) + Metal Filing Cabinet (3 drawers + handles!)
  pushItem(336, 260, () => {
    // Bookcase
    isoPrism(294, 248, 0, 48, 20, 46, '#C49363', '#A17347', '#825B36', 1.4);
    const bookCols = ['#C75E57', '#638BB5', '#6EA37B', '#E5B95C', '#917EB5', '#D98659'];
    [10, 23, 35].forEach((sz, row) => {
      poly([P(297, 268.2, sz), P(339, 268.2, sz), P(339, 268.2, sz + 9), P(297, 268.2, sz + 9)], '#4D3725', INK, 0.9);
      for (let b = 0; b < 6; b++) {
        const bx = 299 + b * 6.5;
        poly([P(bx, 268.4, sz), P(bx + 5, 268.4, sz), P(bx + 5, 268.4, sz + 7.5), P(bx, 268.4, sz + 7.5)], bookCols[(b + row * 2) % bookCols.length], INK, 0.7);
      }
    });
    // 3-Drawer Metal Filing Cabinet
    isoPrism(352, 248, 0, 26, 22, 38, '#7A838C', '#5A626A', '#444B52', 1.4);
    [12, 25].forEach(z => line3(P(353, 270.3, z), P(377, 270.3, z), INK, 1.1));
    [6, 18.5, 31].forEach(z => line3(P(362, 270.5, z), P(368, 270.5, z), '#EAE4D6', 1.8));
  });

  // Cafe / Break Room: Clearly Kitchen-Styled Appliances (distinct from charcoal IT Server Racks!)
  pushItem(926, 308, () => {
    // Colorful Snack & Cold-Drink Vending Machines on East wall (with warm snack-window displays)
    isoPrism(912, 268, 0, 32, 34, 54, '#C9635B', '#A64D46', '#873C36', 1.35); // Red-coral Snack Vending
    isoPrism(910, 274, 18, 3, 22, 26, '#FFFDF8', '#DCE8F0', '#BBD8F2', 1);     // Glass snack window
    isoPrism(912, 310, 0, 32, 34, 54, '#6CA689', '#52876C', '#3F6B54', 1.35); // Sage-mint Beverage Vending
    isoPrism(910, 316, 18, 3, 22, 26, '#FFFDF8', '#EAF5EC', '#BBE0C2', 1);     // Glass drink window
    // Water Cooler with bright translucent blue jug
    isoPrism(874, 262, 0, 18, 18, 25, '#FAF7F0', '#E2DDD2', '#CCC6BA', 1.2);
    isoPrism(877, 265, 25, 12, 12, 16, '#BBD8F2', '#8FB8DE', '#6C98C2', 1.15);
  });

  pushItem(855, 438, () => {
    // Warm Wood Kitchen Cabinets + Cream Countertop + Stainless Sink with Chrome Faucet + Coffee + Vintage Cream Fridge!
    isoPrism(774, 422, 0, 118, 34, 22, '#C89868', '#A8794C', '#8C623B', 1.35);
    isoPrism(772, 420, 22, 122, 38, 2.5, '#FAF6EC', '#E2DBC9', '#CEC6B4', 1.25);
    // Stainless steel kitchen sink basin + curved faucet
    isoPrism(784, 428, 24.5, 24, 18, 1.2, '#C2CCD4', '#9FAAB3', '#849099', 1);
    line3(P(796, 444, 25.5), P(796, 444, 34), '#8A949E', 2.2);
    line3(P(796, 444, 34), P(796, 436, 33), '#8A949E', 2.2);
    // Drip Coffee Maker with glass carafe + animated rising steam
    isoPrism(826, 428, 24.5, 16, 14, 13, '#4A5159', '#32373D', '#22262A', 1.1);
    const stPt = P(834, 435, 41);
    ctx.strokeStyle = '#6E747B'; ctx.lineWidth = 1.5;
    for (let st = 0; st < 2; st++) {
      const sy = (tsec * 14 + st * 7) % 14;
      ctx.beginPath(); ctx.moveTo(stPt.x - 4 + st * 7, stPt.y - sy);
      ctx.quadraticCurveTo(stPt.x - 1 + st * 7, stPt.y - 5 - sy, stPt.x - 5 + st * 7, stPt.y - 10 - sy); ctx.stroke();
    }
    // Compact Microwave
    isoPrism(858, 428, 24.5, 22, 14, 11, '#F4F1EA', '#D8D2C5', '#C2BBB0', 1.1);
    // Vintage Cream Refrigerator with freezer seam & chrome handles
    isoPrism(904, 420, 0, 36, 36, 56, '#FFFDF8', '#F2ECDF', '#DED6C6', 1.45);
    line3(P(904, 420, 38), P(940, 420, 38), INK, 1.3);
  });

  // Cafe Pedestal Bistro Table + Two Real Wooden Bistro Chairs (for the seated Cafe colleagues!)
  pushItem(794, 342, () => drawOfficeChair(794, 342, 'left', '#B88554'));
  pushItem(856, 342, () => drawOfficeChair(856, 342, 'right', '#B88554'));
  pushItem(825, 342, () => {
    isoPrism(821, 338, 0, 8, 8, 20, '#5A626A', '#414850', '#31363B', 1.1);
    isoPrism(806, 323, 20, 38, 38, 3, '#DDB282', '#BA8A59', '#9B6F43', 1.3);
  });
  pushItem(652, 412, () => {
    if (of.sofa) {
      isoPrism(614, 400, 0, 74, 32, 4, '#5A3D28', '#4A311F', '#382416', 1);
      isoPrism(612, 398, 4, 78, 34, 10, '#8FB8DE', '#6D9AC2', '#5780A6', 1.3);
      isoPrism(612, 398, 14, 78, 10, 14, '#7AA5CC', '#5D88B0', '#4B7296', 1.3);
    }
  });

  // Real Office Copier / Copy Station cleanly placed in lower-right bullpen
  pushItem(645, 530, () => {
    isoPrism(618, 510, 0, 46, 34, 24, '#F4F1EA', '#DBD6CA', '#C5BFB2', 1.4);
    isoPrism(620, 512, 24, 42, 30, 5, '#5A626A', '#414850', '#2E3339', 1.15);
    isoPrism(670, 520, 0, 20, 20, 15, '#D4A878', '#B38252', '#94663B', 1.15);
  });

  // Real Potted Ficus Plants (Reception + Mitch's Corner Office + Bullpen!)
  const addPlant = (px, py, rad = 14) => {
    pushItem(px, py, () => {
      isoPrism(px - 10, py - 10, 0, 20, 20, 14, '#C47B57', '#A66343', '#8A4F33', 1.25);
      line3(P(px, py, 14), P(px, py, 26), '#6E4730', 3);
      const c = P(px, py, 32);
      [[-7, 2, 0.72, '#558A63'], [7, 1, 0.72, '#558A63'], [0, -5, 0.85, '#6EA37B'], [-4, -9, 0.65, '#8BC096'], [5, -8, 0.62, '#8BC096']].forEach(([ox, oy, sc, col]) => {
        ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 1.35;
        ctx.beginPath(); ctx.arc(c.x + ox * s, c.y + oy * s, rad * sc * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    });
  };
  addPlant(88, 536, 15);
  addPlant(256, 38, 11); // Mitch's corner office plant!
  for (let p = 1; p < of.plants; p++) addPlant(310 + p * 145, 560, 12);

  // Ambient seated colleagues
  AMBIENT_FOLKS.forEach((af, idx) => {
    pushItem(af.x, af.y, () => {
      const sp = P(af.x, af.y, 6);
      ctx.save();
      ctx.translate(sp.x, sp.y - 7 * s);
      ctx.scale(s * 0.86, s * 0.86);
      drawHumanCharacter(ctx, 0, 0, af, {
        dir: af.dir, tsec, seated: true, typing: idx < 3, expression: 'smile', seed: 20 + idx,
      });
      ctx.restore();
    }, 4);
  });

  // Main Interactive Cast (11 coworkers — seated cleanly IN their chairs with bent-knee posture!)
  const personaStyle = PLAYABLE_PERSONAS[state.persona] || PLAYABLE_PERSONAS.tim;
  const sevActive = !!activeEvent;

  npcs.forEach((n, idx) => {
    const depthOffset = (n.id === 'penny' || n.id === 'mitch') ? -4 : 6;
    pushItem(n.x, n.y, () => {
      const isSeated = n.state === 'seated';
      const sp = P(n.x, n.y, isSeated ? 6 : 0);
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
      if (bubble && bubble.npc === idx) drawSpeechBubbleIso(ctx, sp.x, sp.y - 60 * s, bubble.text, W);
    }, depthOffset);
  });

  // Living Partner NPC (Tim or Dale — whichever one you aren't currently controlling acts like a real NPC and sits in their chair!)
  const partnerId = state.persona === 'dale' ? 'tim' : 'dale';
  const partnerStyle = PLAYABLE_PERSONAS[partnerId];
  const partnerNpc = world.partner;
  const pX = partnerNpc ? partnerNpc.x : (partnerId === 'dale' ? 280 : 280);
  const pY = partnerNpc ? partnerNpc.y : (partnerId === 'dale' ? 404 : 304);
  const pSeated = partnerNpc ? partnerNpc.state === 'seated' : true;
  const pDir = partnerNpc ? partnerNpc.dir : (partnerId === 'dale' ? 'up' : 'down');

  pushItem(pX, pY, () => {
    const sp = P(pX, pY, pSeated ? 6 : 0);
    ctx.save();
    ctx.translate(sp.x, sp.y - 8 * s);
    ctx.scale(s * 0.95, s * 0.95);
    drawHumanCharacter(ctx, 0, 0, partnerStyle, {
      dir: pDir,
      walkPhase: partnerNpc ? partnerNpc.dist / 7 : 0,
      moving: partnerNpc ? partnerNpc.moving : false,
      tsec,
      seated: pSeated,
      typing: pSeated,
      mug: partnerNpc ? !!partnerNpc.carryingMug : false,
      expression: sevActive ? 'surprised' : partnerStyle.mood,
      seed: 99,
    });
    ctx.restore();
  }, 6);

  // Active Controlled Character (Tim or Dale) — sits cleanly in their chair when at desk + golden selection ring & overhead pointer!
  const ownSeat = state.persona === 'dale' ? { x: 280, y: 404, dir: 'up' } : { x: 280, y: 304, dir: 'down' };
  const playerSeated = !player.moving && Math.hypot(player.x - ownSeat.x, player.y - ownSeat.y) < 18;
  pushItem(player.x, player.y, () => {
    const floorPt = P(player.x, player.y, 1);
    // Subtle golden selection ring under the active player so you can always spot yourself instantly!
    ctx.save();
    ctx.strokeStyle = '#D99B26';
    ctx.fillStyle = 'rgba(242, 196, 90, 0.25)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(floorPt.x, floorPt.y + 3 * s, 16 * s, 8.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const sp = P(player.x, player.y, playerSeated ? 6 : 0);
    ctx.save();
    ctx.translate(sp.x, sp.y - 8 * s);
    ctx.scale(s * 0.98, s * 0.98);
    drawHumanCharacter(ctx, 0, 0, personaStyle, {
      dir: playerSeated ? ownSeat.dir : player.dir,
      walkPhase: player.dist / 7,
      moving: player.moving,
      tsec,
      seated: playerSeated,
      typing: playerSeated,
      expression: sevActive ? 'surprised' : (player.moving ? 'smile' : 'smirk'),
      seed: 0,
    });
    ctx.restore();

    // Subtle bouncing golden downward indicator triangle above the active player's head
    const arrowY = sp.y - 54 * s - Math.sin(tsec * 4.5) * 3 * s;
    ctx.fillStyle = '#F2C45A';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sp.x, arrowY + 7 * s);
    ctx.lineTo(sp.x - 5.5 * s, arrowY);
    ctx.lineTo(sp.x + 5.5 * s, arrowY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }, 8);

  items.sort((a, b) => a.depth - b.depth);
  items.forEach(it => it.draw());

  // ---- 6. Emotes over Heads ----
  const nowMs = performance.now();
  emotes.forEach(em => {
    if (em.until <= nowMs) return;
    const target = em.who === 'player' ? player : npcs[em.who];
    if (!target) return;
    const sp = P(target.x, target.y, 0);
    const ex = sp.x;
    const ey = sp.y - 54 * s - Math.sin((1 - (em.until - nowMs) / 2200) * Math.PI) * 6;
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
