/* Walkable Studio-Crafted Sitcom Office Renderer & BFS Pathfinding.
   Features Reception (Penny), Mitch's Manager Office, expressive human characters,
   animated monitors, blinking racks, wall clock, shifting daylight, and smooth 60fps camera. */

import { sStep } from '../core/sfx.js';
import { levelIdxFor } from '../core/state.js';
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

function skyColor(mins) {
  const h = mins / 60;
  const stops = [[9, '#B9D6EE'], [12, '#CDE4F5'], [15, '#BFD6EA'], [17, '#F2C38E']];
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i]; const b = stops[i + 1];
    if (h >= a[0] && h <= b[0]) {
      const f = (h - a[0]) / (b[0] - a[0]);
      const pa = parseInt(a[1].slice(1), 16); const pb = parseInt(b[1].slice(1), 16);
      const r = Math.round(((pa >> 16) & 255) + (((pb >> 16) & 255) - ((pa >> 16) & 255)) * f);
      const g = Math.round(((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * f);
      const bl = Math.round((pa & 255) + ((pb & 255) - (pa & 255)) * f);
      return `rgb(${r},${g},${bl})`;
    }
  }
  return '#F2C38E';
}

export function drawOfficeScene(ctx, cv, state, world, opts) {
  const { tsec, hoverTarget, nearSt, bubble, emotes, activeEvent } = opts;
  const { player, npcs, cam } = world;
  const lv = levelIdxFor(state.xp);
  const of = OFFICES[lv];
  const INK = '#1A1A1A';

  const rect = (x, y, w, h, c, stroke = null, lw = 2) => {
    ctx.fillStyle = c; ctx.fillRect(x, y, w, h);
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h); }
  };
  const placard = (text, x, y) => {
    ctx.save();
    ctx.font = '800 9.5px "Inter", "Segoe UI", sans-serif';
    const w = ctx.measureText(text).width + 16;
    ctx.fillStyle = '#141414';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 10, w, 17, 7); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y + 2);
    ctx.restore();
  };
  const txt = (s, x, y, c = '#1A1A1A', size = 10.5, align = 'left') => {
    ctx.fillStyle = c;
    ctx.font = `800 ${size}px "Inter", "Segoe UI", sans-serif`;
    ctx.textAlign = align;
    ctx.fillText(s, x, y);
  };
  const shadow = (x, y, w) => {
    ctx.fillStyle = 'rgba(26,26,26,0.16)';
    ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.28, 0, 0, Math.PI * 2); ctx.fill();
  };

  const drawChair = (x, y) => {
    ctx.fillStyle = '#5A626A'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(x - 13, y - 11, 26, 17, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#474E55';
    ctx.beginPath(); ctx.ellipse(x, y + 7, 13, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  };

  const drawFilingCabinet = (x, y) => {
    rect(x, y, 28, 44, '#5A626A', INK, 2);
    rect(x + 3, y + 4, 22, 11, '#737C85', INK, 1.4);
    rect(x + 3, y + 17, 22, 11, '#737C85', INK, 1.4);
    rect(x + 3, y + 30, 22, 11, '#737C85', INK, 1.4);
    rect(x + 11, y + 8, 6, 3, '#F4F1EA');
    rect(x + 11, y + 21, 6, 3, '#F4F1EA');
    rect(x + 11, y + 34, 6, 3, '#F4F1EA');
  };

  const drawDesk = (x, y, on, seed, hasDivider = true) => {
    drawChair(x, y - 16);
    if (hasDivider) {
      ctx.fillStyle = '#A8B1A2'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x - 46, y - 36, 98, 22, 4); ctx.fill(); ctx.stroke();
      rect(x - 46, y - 36, 98, 5, '#5A626A', INK, 1.5);
    }
    shadow(x + 2, y + 36, 50);
    // Warm wood-brown 2D cartoon desk (#6E4730) with thick #1A1A1A outline
    ctx.fillStyle = '#86583D'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(x - 44, y - 10, 96, 22, 5); ctx.fill(); ctx.stroke();
    rect(x - 44, y + 6, 96, 6, '#6E4730', INK, 1.8);
    rect(x - 40, y + 12, 8, 22, '#6E4730', INK, 1.8);
    rect(x + 18, y + 12, 26, 22, '#6E4730', INK, 1.8);
    rect(x + 22, y + 16, 18, 6, '#86583D', INK, 1.2);
    rect(x + 22, y + 25, 18, 6, '#86583D', INK, 1.2);
    // Monitor + keyboard + paper stack + mug
    rect(x - 10, y - 31, 30, 21, '#2D3238', INK, 2);
    rect(x - 7, y - 28, 24, 15, on ? '#8FB8DE' : '#5A626A');
    if (on) {
      ctx.fillStyle = '#FFFFFF';
      const off = Math.floor(tsec * 2 + seed) % 3;
      for (let i = 0; i < 3; i++) ctx.fillRect(x - 4, y - 24 + i * 4.5, [13, 18, 10][(i + off) % 3], 2.4);
    }
    rect(x + 2, y - 10, 6, 4, '#2D3238', INK, 1.2);
    rect(x - 14, y - 2, 34, 5, '#D8D4CA', INK, 1.4);
    rect(x - 36, y - 5, 13, 10, '#F4F1EA', INK, 1.3);
    ctx.fillStyle = '#E8B44B'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(x + 34, y - 1, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  };

  const drawReception = (x, y) => {
    ctx.fillStyle = '#D0D6C9'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(x - 54, y + 48, 108, 26, 6); ctx.fill(); ctx.stroke();
    drawChair(x - 34, y + 96);
    drawChair(x + 24, y + 96);
    drawChair(x, y - 14);
    shadow(x, y + 28, 56);
    ctx.fillStyle = '#6E4730'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(x - 48, y - 10, 96, 34, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8A5C40';
    ctx.beginPath(); ctx.roundRect(x - 46, y - 8, 92, 12, 6); ctx.fill(); ctx.stroke();
    rect(x - 28, y - 26, 22, 16, '#2D3238', INK, 1.8);
    rect(x - 26, y - 24, 18, 12, '#8FB8DE');
    ctx.fillStyle = '#E8B44B'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x + 25, y - 4, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    rect(x + 5, y - 6, 10, 6, '#3B4046', INK, 1.3);
    placard('RECEPTION', x, y + 46);
  };

  const drawPlant = (x, y) => {
    shadow(x, y + 18, 14);
    rect(x - 9, y + 7, 18, 13, '#A66341', INK, 1.8);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.fillStyle = '#5D8F63';
    ctx.beginPath(); ctx.ellipse(x - 7, y - 4, 6.5, 9.5, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6FA874';
    ctx.beginPath(); ctx.ellipse(x + 7, y - 5, 6.5, 9.5, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#83BA84';
    ctx.beginPath(); ctx.ellipse(x, y - 11, 5.5, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  };

  const drawRack = (x, y) => {
    rect(x - 21, y - 50, 42, 82, '#3B424A', INK, 2.2);
    rect(x - 17, y - 46, 34, 74, '#4E565F', INK, 1.5);
    for (let i = 0; i < 5; i++) {
      rect(x - 14, y - 41 + i * 14, 28, 9, '#2B3036', INK, 1.2);
      const blink = Math.sin(tsec * 2.2 + i * 1.7 + x) > 0;
      const alert = activeEvent && (activeEvent.ev.type === 'outage' || activeEvent.ev.type === 'security');
      rect(x - 11, y - 38 + i * 14, 4.5, 4.5, alert ? (blink ? '#E05A50' : '#7D2824') : (blink ? '#6CCB78' : '#396E42'));
      rect(x - 4, y - 38 + i * 14, 13, 3, '#8FB8DE');
    }
  };

  const drawBoard = (x, y) => {
    shadow(x, y + 24, 80);
    rect(x - 78, y - 56, 156, 70, '#FFFFFF', INK, 2.4);
    rect(x - 78, y - 56, 156, 6, '#6E4730', INK, 1.6);
    rect(x - 78, y + 8, 156, 6, '#6E4730', INK, 1.6);
    rect(x - 66, y - 42, 54, 3.5, '#D45B52');
    rect(x - 66, y - 31, 42, 3.5, '#4A78A3');
    rect(x - 66, y - 20, 50, 3.5, '#5EA06E');
    ctx.strokeStyle = '#4A78A3'; ctx.lineWidth = 2.4; ctx.strokeRect(x + 10, y - 42, 54, 32);
    txt('DESIGN', x, -26, '#1A1A1A', 10, 'center');
  };

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#F4F1EA';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(ZOOM, 0, 0, ZOOM, -cam.x * ZOOM, -cam.y * ZOOM);

  // Sage-green back wall (#8B9A7B) + Venetian blinds windows + framed certificates + wall clock
  rect(0, 0, WORLD_W, 96, of.wall);
  const sky = skyColor(state.mins);
  [70, 370, 670].forEach((wx, i) => {
    rect(wx, 12, 220, 72, '#F4F1EA', INK, 2.2);
    rect(wx + 5, 17, 210, 62, sky, INK, 1.4);
    ctx.fillStyle = 'rgba(90, 98, 106, 0.32)';
    for (let b = 0; b < 7; b++) {
      const bw = 18 + ((b * 37 + i * 13) % 20);
      const bh = 16 + ((b * 29 + i * 7) % 28);
      ctx.fillRect(wx + 12 + b * 29, 79 - bh, bw, bh);
    }
    // Crisp horizontal Venetian window blinds
    ctx.fillStyle = '#F4F1EA';
    for (let y = 22; y < 74; y += 7) {
      ctx.fillRect(wx + 5, y, 210, 3);
      ctx.fillStyle = 'rgba(26,26,26,0.22)'; ctx.fillRect(wx + 5, y + 3, 210, 1);
      ctx.fillStyle = '#F4F1EA';
    }
    rect(wx + 106, 17, 5, 62, '#F4F1EA', INK, 1.4);
  });
  // Framed wall certificates between windows!
  [[312, 24], [612, 24], [912, 24]].forEach(([fx, fy]) => {
    rect(fx, fy, 36, 44, '#6E4730', INK, 2);
    rect(fx + 5, fy + 5, 26, 34, '#F4F1EA', INK, 1.2);
    rect(fx + 9, fy + 11, 18, 3, '#5A626A');
    rect(fx + 9, fy + 18, 14, 2.5, '#8FB8DE');
    ctx.fillStyle = '#E8B44B'; ctx.beginPath(); ctx.arc(fx + 18, fy + 30, 3.5, 0, Math.PI * 2); ctx.fill();
  });
  // Baseboard trim
  rect(0, 90, WORLD_W, 8, '#6E4730', INK, 2);

  // Wall clock
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(480, 52, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const hA = ((state.mins / 60) % 12) / 12 * Math.PI * 2 - Math.PI / 2;
  const mA = (state.mins % 60) / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(480, 52); ctx.lineTo(480 + Math.cos(hA) * 8.5, 52 + Math.sin(hA) * 8.5); ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(480, 52); ctx.lineTo(480 + Math.cos(mA) * 12, 52 + Math.sin(mA) * 12); ctx.stroke();

  // Bright daytime floor + clean carpet area
  rect(0, 98, WORLD_W, 502, of.floor);
  ctx.fillStyle = 'rgba(26,26,26,0.045)';
  for (let x = 0; x < WORLD_W; x += 48) ctx.fillRect(x, 98, 1.5, 502);
  for (let y = 98; y < WORLD_H; y += 48) ctx.fillRect(0, y, WORLD_W, 1.5);
  rect(112, 182, 736, 316, of.carpet, '#B9BFA9', 2);

  // Manager's Office (Mitch) — glass walls, wood frame, filing cabinet & executive desk
  rect(36, 108, 236, 138, 'rgba(244, 241, 234, 0.72)', INK, 2.5);
  ctx.strokeStyle = '#5A626A'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(115, 108); ctx.lineTo(115, 246); ctx.stroke();
  drawFilingCabinet(46, 120);
  drawDesk(156, 206, true, 1, false);
  placard("MITCH'S OFFICE", 154, 122);

  // Conference Room & Whiteboard (Top-Center)
  rect(308, 108, 330, 138, 'rgba(255, 255, 255, 0.56)', INK, 2.2);
  drawBoard(470, 168);
  shadow(470, 224, 72);
  ctx.fillStyle = '#6E4730'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(470, 214, 66, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Server Room (Top-Right)
  rect(676, 108, 248, 152, '#DCE3EA', INK, 2.5);
  for (let i = 0; i < of.racks; i++) drawRack(724 + i * 72, 190);
  placard('SERVER ROOM', 798, 122);

  // Tiled Kitchen / Break Nook (Right-Bottom)
  rect(770, 290, 156, 260, '#F4F1EA', INK, 2.2);
  ctx.fillStyle = '#E4DFD2';
  for (let x = 770; x < 926; x += 26) for (let y = 290; y < 550; y += 26) if (((x + y) / 26) % 2 === 0) ctx.fillRect(x, y, 26, 26);
  placard('BREAK NOOK', 848, 302);

  // Filing cabinets along bullpen wall
  drawFilingCabinet(314, 256);
  drawFilingCabinet(346, 256);

  // Reception + Engineering Bullpen Desks
  drawReception(112, 310);
  drawDesk(245, 355, true, 2); placard('YOUR DESK', 245, 412);
  drawDesk(470, 355, true, 5); placard('RENEE · QA', 470, 412);
  if (of.desks >= 3) { drawDesk(690, 470, true, 3); placard('OMAR · ARCH', 690, 526); }
  if (of.desks >= 4) { drawDesk(262, 470, true, 7); placard('KEV · DEV', 262, 526); }

  if (of.sofa) {
    shadow(846, 518, 54);
    ctx.fillStyle = '#8FB8DE'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(792, 478, 108, 38, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#A8CBEB';
    ctx.beginPath(); ctx.roundRect(798, 488, 96, 22, 5); ctx.fill(); ctx.stroke();
  }

  // Steaming Coffee Counter + Water Cooler + Printer + Plants
  shadow(868, 356, 18);
  rect(846, 314, 44, 42, '#5A626A', INK, 2); rect(852, 318, 32, 12, '#8FB8DE', INK, 1.4);
  rect(855, 335, 8, 9, '#F4F1EA', INK, 1.3); rect(869, 335, 8, 9, '#E8B44B', INK, 1.3);
  ctx.strokeStyle = '#5A626A'; ctx.lineWidth = 1.6;
  for (let s = 0; s < 2; s++) {
    const sy = (tsec * 12 + s * 6) % 12;
    ctx.beginPath(); ctx.moveTo(860 + s * 12, 313 - sy); ctx.quadraticCurveTo(863 + s * 12, 308 - sy, 859 + s * 12, 303 - sy); ctx.stroke();
  }
  txt('COFFEE', 868, 370, '#1A1A1A', 9.5, 'center');

  shadow(808, 356, 13);
  rect(798, 328, 20, 28, '#FFFFFF', INK, 1.8);
  ctx.fillStyle = '#8FB8DE'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.roundRect(801, 310, 14, 19, 5); ctx.fill(); ctx.stroke();
  if (Math.sin(tsec * 3) > 0.7) {
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(808, 321 - ((tsec * 8) % 8), 2, 0, Math.PI * 2); ctx.fill();
  }

  shadow(590, 562, 24);
  rect(566, 542, 48, 20, '#5A626A', INK, 2); rect(574, 533, 32, 9, '#F4F1EA', INK, 1.6); rect(604, 546, 5, 5, '#5EA06E');
  txt('PRINTER', 590, 574, '#1A1A1A', 9.5, 'center');

  for (let i = 0; i < of.plants; i++) drawPlant(64 + i * 210, 560);

  // Crisp comic station/prop hover & proximity frames
  STATIONS.forEach(st => {
    const active = (hoverTarget && hoverTarget.kind === 'station' && hoverTarget.ref === st) || nearSt === st;
    if (active) {
      ctx.strokeStyle = nearSt === st ? '#1A1A1A' : '#4A78A3';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(st.x - 54, st.y - 54, 108, 100);
      ctx.setLineDash([]);
      if (hoverTarget && hoverTarget.kind === 'station' && hoverTarget.ref === st) {
        placard(`E · ${st.short.toUpperCase()}`, st.x, st.y - 62);
      }
    }
  });
  PROPS.forEach(p => {
    if (p.id === 'sofa' && !of.sofa) return;
    if (hoverTarget && hoverTarget.kind === 'prop' && hoverTarget.ref === p) {
      ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 2.4;
      ctx.strokeRect(p.x - 36, p.y - 36, 72, 72);
      placard(p.label.toUpperCase(), p.x, p.y - 44);
    }
  });

  // Sort characters by Y for natural depth overlap + lively typing & greeting waves
  const personaStyle = PLAYABLE_PERSONAS[state.persona] || PLAYABLE_PERSONAS.tim;
  const sevActive = !!activeEvent;
  const nameTag = (label, x, y) => {
    ctx.font = '800 9.5px system-ui, -apple-system, Segoe UI, sans-serif';
    const w = ctx.measureText(label).width + 12;
    ctx.fillStyle = '#F4F1EA';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 9, w, 15, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 2);
  };
  const drawList = [
    ...npcs.map((n, idx) => ({
      y: n.y,
      draw: () => {
        const closeToPlayer = Math.hypot(player.x - n.x, player.y - n.y) < 105;
        const faceDir = !n.moving && closeToPlayer
          ? (Math.abs(player.x - n.x) > Math.abs(player.y - n.y) ? (player.x < n.x ? 'left' : 'right') : (player.y < n.y ? 'up' : 'down'))
          : n.dir;
        drawHumanCharacter(ctx, n.x, n.y, n, {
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
        nameTag(n.name, n.x, n.y + 24);
        if (bubble && bubble.npc === idx) drawSpeechBubble(ctx, n.x, n.y - 58, bubble.text, cam);
      },
    })),
    {
      y: player.y,
      draw: () => {
        drawHumanCharacter(ctx, player.x, player.y, personaStyle, {
          dir: player.dir,
          walkPhase: player.dist / 7,
          moving: player.moving,
          tsec,
          expression: sevActive ? 'surprised' : personaStyle.mood,
          seed: 0,
        });
        placard(personaStyle.name.toUpperCase(), player.x, player.y + 24);
      },
    },
  ];
  drawList.sort((a, b) => a.y - b.y).forEach(item => item.draw());

  // Comic emotes over heads
  const now = performance.now();
  emotes.forEach(e => {
    if (now >= e.until) return;
    const pos = e.who === 'player' ? player : npcs[e.who];
    if (pos) drawEmotePill(ctx, pos.x, pos.y - 58, e.glyph, cam);
  });

  placard(of.name.toUpperCase(), 480, 586);

  // Subtle daytime sunbeam glow (flat daylight, crisp edges)
  const h = state.mins / 60;
  const wash = h >= 15.5 ? 'rgba(232, 180, 75, 0.08)' : 'rgba(255, 255, 255, 0)';
  if (h >= 15.5) rect(cam.x - 10, cam.y - 10, VIEW_W + 20, VIEW_H + 20, wash);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function drawSpeechBubble(ctx, x, y, text, cam) {
  ctx.save();
  ctx.font = '700 11.5px "Inter", "Segoe UI", sans-serif';
  const w = ctx.measureText(text).width + 20;
  const bx = Math.min(Math.max(x - w / 2, cam.x + 8), cam.x + VIEW_W - w - 8);
  ctx.fillStyle = '#1A1A1A';
  ctx.beginPath(); ctx.roundRect(bx + 3, y - 19, w, 24, 12); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(bx, y - 22, w, 24, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1A1A1A';
  ctx.textAlign = 'left';
  ctx.fillText(text, bx + 10, y - 6);
  ctx.restore();
}

function drawEmotePill(ctx, x, y, glyph, cam) {
  ctx.save();
  ctx.font = '800 13.5px "Inter", "Segoe UI", sans-serif';
  const w = Math.max(30, ctx.measureText(glyph).width + 18);
  const bx = Math.min(Math.max(x - w / 2, cam.x + 8), cam.x + VIEW_W - w - 8);
  ctx.fillStyle = '#1A1A1A';
  ctx.beginPath(); ctx.roundRect(bx + 2.5, y - 21.5, w, 22, 11); ctx.fill();
  ctx.fillStyle = '#E8B44B'; ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(bx, y - 24, w, 22, 11); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1A1A1A';
  ctx.textAlign = 'center';
  ctx.fillText(glyph, bx + w / 2, y - 8);
  ctx.restore();
}
