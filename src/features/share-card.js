/* Shareable 2D Cartoon Career & Mastery Card (Canvas PNG Exporter) —
   Generates a crisp 880x460 comic-panel paper-office card players can preview & download as PNG. */

import { academyDoneCount, currentRoleIdx, unlockedCollectibles } from '../core/state.js';
import { LESSONS } from '../data/curriculum.js';
import { LEVELS, PLAYABLE_PERSONAS } from '../data/office-data.js';
import { drawPortrait } from './characters.js';

export function renderShareCardCanvas(state) {
  const cv = document.createElement('canvas');
  cv.width = 880;
  cv.height = 460;
  const ctx = cv.getContext('2d');
  const INK = '#1A1A1A';
  const li = currentRoleIdx(state);
  const persona = PLAYABLE_PERSONAS[state.persona] || PLAYABLE_PERSONAS.tim;
  const lessonsDone = academyDoneCount(state);
  const collectibles = unlockedCollectibles(state);

  // Sage-green wall backdrop with Venetian blind lines
  ctx.fillStyle = '#8B9A7B';
  ctx.fillRect(0, 0, 880, 460);
  ctx.fillStyle = 'rgba(26, 26, 26, 0.05)';
  for (let y = 0; y < 460; y += 20) ctx.fillRect(0, y, 880, 4);

  // Comic-panel paper card with hard offset shadow
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.roundRect(38, 34, 810, 398, 22); ctx.fill();
  ctx.fillStyle = '#F4F1EA';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(30, 26, 810, 398, 22); ctx.fill(); ctx.stroke();

  // Corporate door-sign header placard
  ctx.fillStyle = '#141414';
  ctx.beginPath(); ctx.roundRect(56, 50, 370, 50, 14); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 22px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('SOMEHOW', 76, 83);
  ctx.fillStyle = '#8FB8DE';
  ctx.fillText('WE MANAGE', 202, 83);

  // Role badge pill on top right
  ctx.fillStyle = '#F9DF9B';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(576, 54, 236, 44, 22); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '900 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(LEVELS[li].name.toUpperCase(), 694, 82);
  ctx.textAlign = 'left';

  // Left sage-green cutout portrait of Tim or Dale (rendered crisp at native portrait scale)
  const port = document.createElement('canvas');
  port.width = 64;
  port.height = 64;
  drawPortrait(port, persona);
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.roundRect(62, 128, 170, 170, 18); ctx.fill();
  ctx.fillStyle = '#8B9A7B';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(56, 122, 170, 170, 18); ctx.fill(); ctx.stroke();
  ctx.drawImage(port, 60, 126, 162, 162);

  // Character name placard under portrait
  ctx.fillStyle = '#141414';
  ctx.beginPath(); ctx.roundRect(56, 306, 170, 34, 10); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${persona.name.toUpperCase()} · DAY ${state.day}`, 141, 328);
  ctx.textAlign = 'left';

  // 4 Colorful Comic Stat Blocks
  const stats = [
    ['EXPERIENCE', `${state.xp} XP`, '#BBD8F2'],
    ['REPUTATION', `${state.rep} / 100`, '#BBE0C2'],
    ['VISUAL GUIDE', `${lessonsDone} / ${LESSONS.length}`, '#D8CBF2'],
    ['BADGES & STREAK', `${state.badges.length} · ${state.streakDays || 0}d`, '#F6C3B8'],
  ];
  stats.forEach(([lbl, val, bg], idx) => {
    const x = 258 + (idx % 2) * 284;
    const y = 122 + Math.floor(idx / 2) * 102;
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.roundRect(x + 4, y + 4, 266, 84, 14); ctx.fill();
    ctx.fillStyle = bg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x, y, 266, 84, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4E555D';
    ctx.font = '800 12px system-ui, sans-serif';
    ctx.fillText(lbl, x + 18, y + 28);
    ctx.fillStyle = INK;
    ctx.font = '900 28px system-ui, sans-serif';
    ctx.fillText(val, x + 18, y + 66);
  });

  // Bottom progress ribbon + collectibles + URL
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(258, 328, 550, 66, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '800 14px system-ui, sans-serif';
  ctx.fillText(`Tickets Closed: ${state.closed}  ·  Concepts: ${state.concepts.length}  ·  Whiteboards: ${state.whiteboardDone.length}  ·  Collectibles: ${collectibles.length}/6`, 276, 355);
  ctx.fillStyle = '#4E555D';
  ctx.font = '700 13px Consolas, monospace';
  ctx.fillText('unigalactix.github.io/Somehow-We-Manage', 276, 380);

  return cv;
}
