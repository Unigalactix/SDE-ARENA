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

/* Real solid interior walls (with open doorways at x=120..188, 420..500, 760..845) + furniture obstacles */
const WALL_OBSTACLES = [
  { x: 280, y: 0, w: 20, h: 250 },   // Mitch <-> Conference dividing wall
  { x: 665, y: 0, w: 20, h: 250 },   // Conference <-> Server dividing wall
  { x: 0, y: 240, w: 120, h: 20 },   // Mitch front wall left (doorway 120..188 open!)
  { x: 188, y: 240, w: 102, h: 20 }, // Mitch front glass wall right
  { x: 290, y: 225, w: 130, h: 20 }, // Conference front glass wall left (doorway 420..500 open!)
  { x: 500, y: 225, w: 175, h: 20 }, // Conference front glass wall right
  { x: 675, y: 240, w: 85, h: 20 },  // Server front wall left (doorway 760..845 open!)
  { x: 845, y: 240, w: 115, h: 20 }, // Server front wall right
];

const OBSTACLES = [
  ...WALL_OBSTACLES,
  { x: 64, y: 292, w: 92, h: 36 },   // reception desk
  { x: 202, y: 336, w: 86, h: 46 },  // Tim's desk
  { x: 305, y: 336, w: 86, h: 46 },  // Dale's desk
  { x: 427, y: 336, w: 86, h: 46 },  // Renee's desk
  { x: 599, y: 326, w: 86, h: 46 },  // Devon's desk
  { x: 219, y: 450, w: 86, h: 46 },  // Kev's desk
  { x: 313, y: 452, w: 86, h: 46 },  // Chloe's desk
  { x: 482, y: 432, w: 86, h: 46 },  // Priya's desk
  { x: 647, y: 450, w: 86, h: 46 },  // Omar's desk
  { x: 105, y: 146, w: 86, h: 44 },  // Mitch's desk
  { x: 385, y: 92, w: 170, h: 74 },  // conference table
  { x: 772, y: 462, w: 116, h: 46 }, // sofa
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
  if (wx >= 750 && wy > 495) return 'HR Annex';
  if (wx >= 750 && wy > 250) return 'Break Room & Kitchen';
  if (wx >= 540 && wx <= 665 && wy >= 490) return 'Copy Station';
  return 'Engineering Bullpen';
}

/* Ambient seated office colleagues (conference room, break room, Mitch's visitor chair) */
const AMBIENT_FOLKS = [
  { x: 422, y: 102, dir: 'down', hair: '#3b2b20', hairStyle: 'short', skin: '#e6be9a', shirt: '#6c7c8c', tie: '#3a4a5a', pants: '#343840', outfit: 'buttondown' },
  { x: 506, y: 102, dir: 'down', hair: '#8d5330', hairStyle: 'bob', skin: '#efd0b4', shirt: '#b6695d', tie: null, pants: '#3c3b45', outfit: 'cardigan' },
  { x: 462, y: 174, dir: 'up', hair: '#252124', hairStyle: 'short', skin: '#9d6b48', shirt: '#5b7f6e', tie: null, pants: '#2d3138', outfit: 'buttondown' },
  { x: 806, y: 404, dir: 'right', hair: '#d2aa6d', hairStyle: 'bob', skin: '#f1d4b8', shirt: '#7b8aa8', tie: null, pants: '#3c4048', outfit: 'cardigan' },
  { x: 870, y: 404, dir: 'left', hair: '#2d241e', hairStyle: 'parted', skin: '#c58c63', shirt: '#8f6b56', tie: '#4a3528', pants: '#2e3139', outfit: 'vest' },
  { x: 215, y: 196, dir: 'left', hair: '#c9a36b', hairStyle: 'bob', skin: '#f0d2b4', shirt: '#4f5d73', tie: null, pants: '#2e3138', outfit: 'blazer' },
];

export function drawOfficeScene(ctx, cv, state, world, opts) {
  const { tsec, hoverTarget, nearSt, bubble, emotes, activeEvent, cssW, cssH, dpr = 1, rot = 0 } = opts;
  const { player, npcs } = world;
  const lv = currentRoleIdx(state);
  const of = OFFICES[lv];
  const INK = '#23201E';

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
  ctx.fillStyle = '#EFEAD9';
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

  isoPrism(0, 0, -16, WORLD_W, WORLD_H, 16, '#A6B9A0', '#C5BCA9', '#A89F8D', 1.8);

  // ---- 2. Distinct Room Floor Zones ----
  floorQuad(0, 0, 290, 250, '#B9C7B0', INK, 1.3);            // Mitch's sage corner office
  floorQuad(290, 0, 385, 235, '#CFC9B8', INK, 1.3);          // Conference room carpet
  floorQuad(675, 0, 285, 250, '#C7CDD1', INK, 1.3);          // Server room slate floor
  floorQuad(750, 250, 210, 350, '#ECE4D2', INK, 1.3);        // Break room cream tile

  for (let gx = 750; gx <= 960; gx += 35) line3(P(gx, 250), P(gx, 600), 'rgba(35,32,30,0.1)', 1);
  for (let gy = 250; gy <= 600; gy += 35) line3(P(750, gy), P(960, gy), 'rgba(35,32,30,0.1)', 1);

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

  floorQuad(12, 438, 28, 56, '#5A626A', INK, 1.3);

  // ---- 4. Station & Prop Highlight Rings ----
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

  // ---- 5. Depth-Sorted Solid Interior Walls, Doorframes, Real Furniture & Expressive Characters ----
  const items = [];
  const pushItem = (wx, wy, draw, bias = 0) => items.push({ depth: depthOf(wx, wy) + bias, draw });

  // Solid interior partition walls + wooden doorframes at every open doorway!
  const addWallSeg = (x, y, w, d, h, glass = false) => {
    pushItem(x + w / 2, y + d / 2, () => {
      if (glass) isoPrism(x, y, 0, w, d, h, '#F4EEE2', 'rgba(187, 216, 242, 0.48)', 'rgba(165, 196, 224, 0.48)', 1.4);
      else isoPrism(x, y, 0, w, d, h, '#F4EEE2', '#DDD4BF', '#C7BEA9', 1.45);
    });
  };
  const addDoorFrame = (x1, x2, y) => {
    pushItem((x1 + x2) / 2, y, () => {
      isoPrism(x1 - 3, y - 4, 0, 5, 10, 54, '#9B6E43', '#825832', '#6E4726', 1.1);
      isoPrism(x2 - 2, y - 4, 0, 5, 10, 54, '#9B6E43', '#825832', '#6E4726', 1.1);
      isoPrism(x1 - 3, y - 4, 52, x2 - x1 + 6, 10, 4, '#B88554', '#9B6E43', '#825832', 1.1);
    }, -4);
  };
  addWallSeg(286, 0, 8, 242, 62, false);
  addWallSeg(671, 0, 8, 242, 62, false);
  addWallSeg(0, 244, 118, 8, 54, false);
  addWallSeg(188, 244, 100, 8, 54, true);
  addDoorFrame(118, 188, 248);
  addWallSeg(290, 231, 130, 8, 54, true);
  addWallSeg(500, 231, 175, 8, 54, true);
  addDoorFrame(420, 500, 235);
  addWallSeg(675, 244, 85, 8, 54, false);
  addWallSeg(845, 244, 115, 8, 54, false);
  addDoorFrame(760, 845, 248);

  // REAL Wooden Office Desk with legs, open knee space, drawer pedestal with pulls, overhanging oak top, chair & slim monitor!
  const addRealDesk = (cx, cy, label, isPlayerDesk = false, seed = 1, hasChair = true) => {
    if (hasChair) {
      pushItem(cx - 4, cy - 26, () => drawOfficeChair(cx - 4, cy - 26, 'back'));
    }
    pushItem(cx, cy, () => {
      // Under-desk blue recycling wastebasket
      isoPrism(cx - 44, cy + 4, 0, 10, 10, 11, '#8FB8DE', '#6994BC', '#52799E', 1);
      // Left slender wood panel / legs + open knee well
      isoPrism(cx - 40, cy - 20, 0, 5, 40, 20, '#9B6E43', '#865B34', '#6E4726', 1.2);
      // Right 3-drawer oak pedestal cabinet with crisp drawer seams & metallic handles
      isoPrism(cx + 14, cy - 20, 0, 26, 40, 20, '#B58352', '#9B6E43', '#825832', 1.25);
      [6, 13].forEach(z => line3(P(cx + 15, cy + 20, z), P(cx + 39, cy + 20, z), INK, 1));
      [3.5, 9.5, 16.5].forEach(z => line3(P(cx + 24, cy + 20.5, z), P(cx + 30, cy + 20.5, z), '#EAE4D6', 1.6));
      // Overhanging thin oak tabletop slab (z = 20..23.5)
      isoPrism(cx - 43, cy - 23, 20, 86, 46, 3.5, '#D9AD7B', '#B88755', '#966A3E', 1.45);
      // Slim flatscreen monitor on stand (sits cleanly ON tabletop z = 23.5!)
      drawMonitor(cx - 6, cy - 10, 23.5, seed, 'front');
      // Flat keyboard + mouse pad + paper stack + tiny mug on desk top
      isoPrism(cx - 18, cy + 4, 23.5, 22, 8, 1.2, '#4A5159', '#32373D', '#262A2F', 0.9);
      isoPrism(cx + 18, cy - 12, 23.5, 14, 16, 2.2, '#FFFFFF', '#E5E0D5', '#D2CCC0', 0.9);
      isoPrism(cx - 34, cy + 5, 23.5, 6, 6, 4.5, '#F9DF9B', '#D9A744', '#B5862A', 0.9);

      if (isPlayerDesk) {
        const cols = unlockedCollectibles(state);
        if (cols.includes('duck')) isoPrism(cx - 34, cy - 12, 23.5, 6, 6, 5.5, '#F9DF9B', '#F2C45A', '#D9A744', 1);
        if (cols.includes('gold_mug')) isoPrism(cx + 28, cy + 8, 23.5, 6, 6, 5.5, '#F2C45A', '#D99E30', '#B37E1E', 1);
        if (cols.includes('trophy')) isoPrism(cx + 12, cy - 18, 23.5, 7, 7, 9, '#F9DF9B', '#E5B23E', '#B88924', 1);
        if (cols.includes('mech_kb')) isoPrism(cx - 18, cy + 4, 23.5, 24, 9, 1.8, '#D8CBF2', '#B29EE0', '#9680C7', 1);
        if (cols.includes('blueprint')) isoPrism(cx - 38, cy + 12, 23.5, 16, 10, 1.4, '#8FB8DE', '#699AC7', '#537FA8', 0.9);
      }
    });
  };

  // Mitch's Executive Corner Desk (mahogany tones!) + Credenza with small golden trophies
  addRealDesk(148, 166, null, false, 1, true);
  pushItem(36, 48, () => {
    isoPrism(20, 18, 0, 32, 62, 26, '#B88554', '#94653B', '#7A502C', 1.4); // Wooden credenza
    line3(P(52, 38, 2), P(52, 38, 24), INK, 1.1);
    line3(P(52, 58, 2), P(52, 58, 24), INK, 1.1);
    // 3 cute little golden trophies sitting ON top (z = 26..33)
    [28, 46, 64].forEach(ty => {
      isoPrism(30, ty, 26, 7, 7, 2, '#3B2D23', '#2A1F18', '#1F1611', 0.9);
      isoPrism(31, ty + 1, 28, 5, 5, 5.5, '#F9DF9B', '#E5B23E', '#BA8B24', 0.9);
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
    // Wooden lectern podium
    isoPrism(574, 52, 0, 16, 16, 32, '#B88554', '#94653B', '#7A502C', 1.3);
    isoPrism(571, 49, 32, 22, 22, 3, '#D4A878', '#B38252', '#94663B', 1.2);
  });
  [[415, 182], [468, 182], [520, 182]].forEach(([cx, cy]) => {
    pushItem(cx, cy, () => drawOfficeChair(cx, cy, 'front', '#464E56'));
  });

  // Server Room Vented Cabinets with 1U Slots & Blinking Status LEDs
  for (let i = 0; i < Math.max(2, of.racks + 1); i++) {
    const rx = 710 + i * 68;
    const ry = 76;
    pushItem(rx + 20, ry + 16, () => {
      isoPrism(rx, ry, 0, 40, 32, 62, '#6A737C', '#4A5159', '#343A40', 1.5);
      for (let k = 0; k < 6; k++) {
        const z = 10 + k * 8.5;
        line3(P(rx + 4, ry + 32.3, z), P(rx + 36, ry + 32.3, z), '#22262B', 1.6);
        const on = Math.floor(tsec * 4 + i * 2 + k) % 3 === 0;
        const led = P(rx + 10 + k * 4.5, ry + 32.5, z + 3);
        ctx.fillStyle = activeEvent && activeEvent.ev.station === 'server'
          ? (on ? '#E6534B' : '#F2C45A')
          : (on ? '#66C782' : '#8FB8DE');
        ctx.beginPath(); ctx.arc(led.x, led.y, 2.2 * s, 0, Math.PI * 2); ctx.fill();
      }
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

  // Bullpen Desk Pods (BOTH Tim's Desk & Dale's Desk right beside each other + HR Annex desk for Neil!)
  addRealDesk(245, 355, "TIM'S DESK", state.persona === 'tim', 2, true);
  addRealDesk(348, 355, "DALE'S DESK", state.persona === 'dale', 4, true);
  addRealDesk(470, 355, 'RENEE · QA', false, 5, true);
  addRealDesk(642, 346, 'DEVON · OPS', false, 8, true);
  addRealDesk(356, 472, 'CHLOE · UX', false, 6, true);
  addRealDesk(525, 452, 'PRIYA · DATA', false, 9, true);
  addRealDesk(858, 558, 'HR · NEIL', false, 11, true);
  if (of.desks >= 3) addRealDesk(690, 470, 'OMAR · ARCH', false, 3, true);
  if (of.desks >= 4) addRealDesk(262, 470, 'KEV · DEV', false, 7, true);

  // Real Cushioned Reception Lobby Sofa (legs + cushions + backrest + armrests!)
  pushItem(40, 418, () => {
    isoPrism(26, 384, 0, 28, 70, 4, '#5A3D28', '#4A311F', '#382416', 1); // Short wood base
    isoPrism(24, 382, 4, 30, 74, 10, '#8A9199', '#6D747C', '#585F66', 1.3); // Seat cushions
    line3(P(26, 419, 14), P(52, 419, 14), INK, 1.1); // Cushion split
    isoPrism(24, 382, 14, 10, 74, 14, '#7A8189', '#616870', '#4E545B', 1.3); // Backrest
    isoPrism(24, 380, 10, 30, 7, 10, '#7A8189', '#616870', '#4E545B', 1.2); // Left armrest
    isoPrism(24, 451, 10, 30, 7, 10, '#7A8189', '#616870', '#4E545B', 1.2); // Right armrest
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

  // Real Break Room: Glass-Front Vending Machines, Kitchen Counter + Sink + Coffee Maker + Microwave + Fridge + Water Cooler!
  pushItem(855, 315, () => {
    // Snack & Drink Vending Machines with colorful glass window display!
    isoPrism(764, 268, 0, 32, 24, 56, '#5A626A', '#3B424A', '#2B3036', 1.45);
    poly([P(768, 292.3, 20), P(792, 292.3, 20), P(792, 292.3, 50), P(768, 292.3, 50)], '#DCE8F0', INK, 1.1);
    for (let r = 0; r < 3; r++) line3(P(770, 292.5, 26 + r * 9), P(790, 292.5, 26 + r * 9), ['#D96B27', '#5EA06E', '#E8B44B'][r], 2.5);
    poly([P(769, 292.3, 6), P(791, 292.3, 6), P(791, 292.3, 14), P(769, 292.3, 14)], '#1F2328', INK, 1);

    isoPrism(802, 268, 0, 32, 24, 56, '#8FB8DE', '#6994BC', '#52799E', 1.45);
    poly([P(806, 292.3, 20), P(830, 292.3, 20), P(830, 292.3, 50), P(806, 292.3, 50)], '#F4F8FC', INK, 1.1);

    // Kitchen Counter + Cream Countertop + Sink + Coffee Maker + Microwave
    isoPrism(846, 296, 0, 84, 34, 22, '#B88554', '#9B6E43', '#825832', 1.4);
    isoPrism(844, 294, 22, 88, 38, 2.5, '#F4EFE4', '#DDD6C7', '#C9C1B2', 1.3);
    // Compact Coffee Maker with steam
    isoPrism(852, 302, 24.5, 16, 14, 13, '#4A5159', '#32373D', '#22262A', 1.1);
    const stPt = P(860, 309, 41);
    ctx.strokeStyle = '#6E747B'; ctx.lineWidth = 1.5;
    for (let st = 0; st < 2; st++) {
      const sy = (tsec * 14 + st * 7) % 14;
      ctx.beginPath(); ctx.moveTo(stPt.x - 4 + st * 7, stPt.y - sy);
      ctx.quadraticCurveTo(stPt.x - 1 + st * 7, stPt.y - 5 - sy, stPt.x - 5 + st * 7, stPt.y - 10 - sy); ctx.stroke();
    }
    // Compact Microwave with dark glass door
    isoPrism(884, 300, 24.5, 22, 14, 11, '#F4F1EA', '#D8D2C5', '#C2BBB0', 1.1);
    poly([P(887, 314.3, 26.5), P(901, 314.3, 26.5), P(901, 314.3, 33.5), P(887, 314.3, 33.5)], '#2E343B', INK, 0.9);
    // White Refrigerator with freezer split & vertical silver handles
    isoPrism(904, 342, 0, 34, 32, 58, '#FFFFFF', '#EAE5DA', '#D6D0C4', 1.5);
    line3(P(904, 374.3, 40), P(938, 374.3, 40), INK, 1.3);
    line3(P(908, 374.5, 44), P(908, 374.5, 53), '#7A838C', 2);
    line3(P(908, 374.5, 22), P(908, 374.5, 36), '#7A838C', 2);
    // Water Cooler with rounded blue water jug
    isoPrism(784, 332, 0, 18, 18, 26, '#FFFFFF', '#E2DDD2', '#CCC6BA', 1.3);
    isoPrism(787, 335, 26, 12, 12, 16, '#BBD8F2', '#8FB8DE', '#6C98C2', 1.2);
  });

  // Real Pedestal Bistro Table + Cushioned Break Sofa
  pushItem(838, 412, () => {
    isoPrism(835, 408, 0, 8, 8, 20, '#5A626A', '#414850', '#31363B', 1.1);
    isoPrism(820, 393, 20, 38, 38, 3, '#DDB282', '#BA8A59', '#9B6F43', 1.35);
  });
  pushItem(840, 480, () => {
    if (of.sofa) {
      isoPrism(794, 466, 0, 92, 36, 4, '#5A3D28', '#4A311F', '#382416', 1);
      isoPrism(792, 464, 4, 96, 40, 10, '#8FB8DE', '#6D9AC2', '#5780A6', 1.35);
      isoPrism(792, 464, 14, 96, 11, 14, '#7AA5CC', '#5D88B0', '#4B7296', 1.35);
      isoPrism(790, 464, 10, 8, 40, 9, '#7AA5CC', '#5D88B0', '#4B7296', 1.2);
      isoPrism(882, 464, 10, 8, 40, 9, '#7AA5CC', '#5D88B0', '#4B7296', 1.2);
    }
  });

  // Real Office Copier / Copy Station (paper drawer lines + dark scanner lid + cardboard paper box!)
  pushItem(592, 534, () => {
    isoPrism(566, 514, 0, 46, 34, 24, '#F4F1EA', '#DBD6CA', '#C5BFB2', 1.45);
    [8, 16].forEach(z => line3(P(568, 548.3, z), P(610, 548.3, z), INK, 1));
    isoPrism(568, 516, 24, 42, 30, 5, '#5A626A', '#414850', '#2E3339', 1.2);
    isoPrism(618, 524, 0, 20, 20, 15, '#D4A878', '#B38252', '#94663B', 1.2); // Box of paper reams
  });

  // Real Potted Ficus Plants (terracotta pot + woody trunk + lush layered leaves!)
  const addPlant = (px, py, rad = 14) => {
    pushItem(px, py, () => {
      isoPrism(px - 10, py - 10, 0, 20, 20, 14, '#C47B57', '#A66343', '#8A4F33', 1.3);
      line3(P(px, py, 14), P(px, py, 26), '#6E4730', 3);
      const c = P(px, py, 32);
      [[-7, 2, 0.72, '#558A63'], [7, 1, 0.72, '#558A63'], [0, -5, 0.85, '#6EA37B'], [-4, -9, 0.65, '#8BC096'], [5, -8, 0.62, '#8BC096']].forEach(([ox, oy, sc, col]) => {
        ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(c.x + ox * s, c.y + oy * s, rad * sc * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    });
  };
  addPlant(88, 536, 15);
  for (let p = 1; p < of.plants; p++) addPlant(310 + p * 145, 550, 12);

  // Ambient seated colleagues
  AMBIENT_FOLKS.forEach((af, idx) => {
    pushItem(af.x, af.y, () => {
      const sp = P(af.x, af.y, 0);
      ctx.save();
      ctx.translate(sp.x, sp.y - 7 * s);
      ctx.scale(s * 0.86, s * 0.86);
      drawHumanCharacter(ctx, 0, 0, af, {
        dir: af.dir, tsec, seated: true, typing: idx < 3, expression: 'smile', seed: 20 + idx,
      });
      ctx.restore();
    }, 4);
  });

  // Main Interactive Cast (11 coworkers — Penny & Mitch seated visibly behind their desks!)
  const personaStyle = PLAYABLE_PERSONAS[state.persona] || PLAYABLE_PERSONAS.tim;
  const sevActive = !!activeEvent;

  npcs.forEach((n, idx) => {
    const depthOffset = (n.id === 'penny' || n.id === 'mitch') ? -4 : 8;
    pushItem(n.x, n.y, () => {
      const sp = P(n.x, n.y, (n.id === 'penny' || n.id === 'mitch') ? 6 : 0);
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

  // BOTH Playable Characters (Tim AND Dale) present in the office at the same time!
  const partnerId = state.persona === 'dale' ? 'tim' : 'dale';
  const partnerStyle = PLAYABLE_PERSONAS[partnerId];
  const partnerPos = state.charPos?.[partnerId] || (partnerId === 'dale' ? { x: 348, y: 315 } : { x: 245, y: 315 });

  pushItem(partnerPos.x, partnerPos.y, () => {
    const sp = P(partnerPos.x, partnerPos.y, 0);
    ctx.save();
    ctx.translate(sp.x, sp.y - 8 * s);
    ctx.scale(s * 0.96, s * 0.96);
    drawHumanCharacter(ctx, 0, 0, partnerStyle, {
      dir: 'down',
      tsec,
      seated: true,
      typing: true,
      expression: sevActive ? 'surprised' : partnerStyle.mood,
      seed: 99,
    });
    ctx.restore();
  }, 8);

  pushItem(player.x, player.y, () => {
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
