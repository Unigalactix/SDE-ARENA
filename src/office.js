import { NPC_PROFILES } from './content.js';
import { formatClock, levelFor, ticketFinished } from './engine.js';

const escape = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export const OFFICE_STATIONS = [
  { id: 'board', label: 'Your Desk', sub: 'Sprint Board', x: 195, y: 295, color: '#26d0b1', stationKey: 'board' },
  { id: 'code', label: 'Code & CLI Lab', sub: 'PR Review & Shell', x: 655, y: 315, color: '#38bdf8', stationKey: 'code' },
  { id: 'tradeoff', label: 'Whiteboard', sub: 'Design & Trade-Offs', x: 420, y: 120, color: '#f5b056', stationKey: 'whiteboard' },
  { id: 'stations', label: 'Server Room', sub: 'Sevs & Health', x: 715, y: 145, color: '#a78bfa', stationKey: 'server' },
  { id: 'profile', label: "Manager's Office", sub: '1:1s & Career', x: 155, y: 145, color: '#f472b6', stationKey: 'manager' },
];

export const OFFICE_PROPS = [
  { id: 'coffee', label: 'Coffee Bar', sub: '+3 Rep', x: 745, y: 245, color: '#f59e0b' },
  { id: 'printer', label: 'SOP Printer', sub: '+3 XP', x: 465, y: 390, color: '#38bdf8' },
  { id: 'sofa', label: 'Break Sofa', sub: '+4 Rep / 20m', x: 640, y: 405, color: '#a78bfa' },
  { id: 'plant', label: 'Office Plant', sub: '+1 Rep', x: 115, y: 390, color: '#34d399' },
];

export function nearestOfficeTarget(game, player) {
  let best = null;
  for (const st of OFFICE_STATIONS) {
    const dist = Math.hypot(player.x - st.x, player.y - st.y);
    if (dist < 76 && (!best || dist < best.dist)) best = { type: 'station', id: st.id, label: st.label, dist };
  }
  const lv = levelFor(game.xp);
  for (const pr of OFFICE_PROPS) {
    if (pr.id === 'sofa' && !lv.sofa) continue;
    const dist = Math.hypot(player.x - pr.x, player.y - pr.y);
    if (dist < 62 && (!best || dist < best.dist)) best = { type: 'prop', id: pr.id, label: pr.label, dist };
  }
  for (const npc of NPC_PROFILES) {
    const dist = Math.hypot(player.x - npc.home.x, player.y - npc.home.y);
    if (dist < 64 && (!best || dist < best.dist)) best = { type: 'npc', id: npc.id, label: npc.name, dist };
  }
  return best;
}

function humanAvatarSvg(id, x, y, jacket, accent, stateClass, label, bubble = '') {
  const isPlayer = id === 'player-avatar';
  const badgeBg = isPlayer ? '#0b2430' : '#1b2838';
  const badgeStroke = isPlayer ? '#2ee2c0' : accent;
  const badgeText = isPlayer ? '#aef7e8' : '#e6f4f8';
  return `<g id="${id}" class="human-avatar ${stateClass}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
    <ellipse cy="13" rx="14" ry="5.5" fill="#04131d" opacity=".72"/>
    <circle cy="10" r="16" fill="none" stroke="${badgeStroke}" stroke-width="1.2" opacity="${isPlayer ? '.72' : '.3'}"/>
    <g class="human-body">
      <g class="leg-l"><path d="M-3.5 1 L-4.5 11" stroke="#2c4959" stroke-width="4" stroke-linecap="round"/><ellipse cx="-4.5" cy="12" rx="2.8" ry="1.6" fill="#102029"/></g>
      <g class="leg-r"><path d="M3.5 1 L4.5 11" stroke="#3c6073" stroke-width="4" stroke-linecap="round"/><ellipse cx="4.5" cy="12" rx="2.8" ry="1.6" fill="#102029"/></g>
      <rect x="-7" y="-12" width="14" height="14" rx="4.5" fill="${jacket}" stroke="#0a1f2b" stroke-width=".8"/>
      <path d="M-4 -10 v10 M4 -10 v10" stroke="${accent}" stroke-width="1.5" opacity=".75"/>
      <g class="arm-l"><path d="M-7 -9 L-11 -1" stroke="${jacket}" stroke-width="3.2" stroke-linecap="round"/><circle cx="-11" cy="0" r="2" fill="#f1d5b0"/></g>
      <g class="arm-r"><path d="M7 -9 L11 -1" stroke="${jacket}" stroke-width="3.2" stroke-linecap="round"/><circle cx="11" cy="0" r="2" fill="#f1d5b0"/></g>
      <circle cy="-19" r="6" fill="#f1d5b0"/>
      <circle cx="-2" cy="-19.5" r=".8" fill="#172c38"/><circle cx="2" cy="-19.5" r=".8" fill="#172c38"/>
      <path d="M-6.5 -21 Q0 -29 6.5 -21 Q3 -23 -6.5 -21 Z" fill="#1b3a4b"/>
    </g>
    <rect x="-25" y="-42" width="50" height="14" rx="4" fill="${badgeBg}" stroke="${badgeStroke}" stroke-width=".9"/>
    <text y="-32" text-anchor="middle" fill="${badgeText}" font-size="7.5" font-weight="700" font-family="Consolas,monospace">${escape(label)}</text>
    ${bubble ? `<g transform="translate(0 -57)"><rect x="-18" y="-11" width="36" height="18" rx="9" fill="#0d2b3a" stroke="${badgeStroke}" stroke-width="1.2"/><text y="1.5" text-anchor="middle" fill="#ffe9a3" font-size="10" font-weight="800">${escape(bubble)}</text></g>` : ''}
  </g>`;
}

function isoDesk(x, y, label, accent, screenOn = true) {
  return `<g class="office-desk" transform="translate(${x} ${y})">
    <ellipse cx="0" cy="20" rx="42" ry="15" fill="#04111a" opacity=".58"/>
    <polygon points="-38,0 0,-18 38,0 0,18" fill="#1e3f4e" stroke="#477586" stroke-width="1.2"/>
    <polygon points="-38,0 0,18 0,25 -38,7" fill="#132c38" stroke="#305666" stroke-width=".9"/>
    <polygon points="38,0 0,18 0,25 38,7" fill="#0e222d" stroke="#284a59" stroke-width=".9"/>
    <rect x="-16" y="-27" width="32" height="20" rx="3" fill="#0a1924" stroke="${accent}" stroke-width="1.3"/>
    <rect x="-13" y="-24" width="26" height="14" rx="1.5" fill="${screenOn ? '#123d4f' : '#182b36'}"/>
    ${screenOn ? `<path d="M-10 -20 h14 M-10 -16 h19 M-10 -12 h10" stroke="${accent}" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>` : ''}
    <rect x="-3" y="-7" width="6" height="6" fill="#2c4e5e"/>
    <polygon points="-14,1 0,-5 14,1 0,7" fill="#102530" stroke="#3c6778" stroke-width=".7"/>
    <text y="38" text-anchor="middle" fill="#a2cad5" font-size="8.5" font-weight="700" font-family="Consolas,monospace" letter-spacing=".8">${escape(label)}</text>
  </g>`;
}

function isoRack(x, y, alert) {
  const color = alert ? '#ff6b72' : '#3ee0be';
  const slots = Array.from({ length: 5 }, (_, j) => `<path d="m${x - 18} ${y - 54 + j * 8} 20 9" stroke="#36626f" stroke-width="3.2"/><circle cx="${x - 15}" cy="${y - 54 + j * 8}" r="1.4" fill="${j === 1 ? color : '#38b89f'}" class="${alert ? 'blink-light' : ''}"/>`).join('');
  return `<g>
    <polygon points="${x - 24},${y + 3} ${x + 4},${y + 17} ${x + 28},${y + 4} ${x + 4},${y - 9}" fill="#05131c" opacity=".65"/>
    <path d="m${x - 22} ${y - 62} 26 12v58l-26-12Z" fill="#1a3b47" stroke="#477080" stroke-width=".9"/>
    <path d="m${x + 4} ${y - 50} 21-10v58L${x + 4} ${y + 8}Z" fill="#0d2330" stroke="#2b5262" stroke-width=".9"/>
    <path d="m${x - 22} ${y - 62} 21-10 26 12-21 10Z" fill="#2b4e5a" stroke="#648c98" stroke-width=".9"/>
    ${slots}
    <path d="m${x - 18} ${y - 12} 18 8" stroke="${color}" stroke-width="2.5"/>
  </g>`;
}

function isoPlant(x, y) {
  return `<g transform="translate(${x} ${y})">
    <ellipse cy="10" rx="11" ry="4.5" fill="#04111a" opacity=".6"/>
    <path d="M-7 0 L7 0 L5 10 L-5 10 Z" fill="#9a5c3a" stroke="#6d3c23" stroke-width=".8"/>
    <path d="M0 1 C-12 -10 -10 -22 0 -14 C10 -22 12 -10 0 1 Z" fill="#2fa377"/>
    <path d="M0 0 C-7 -15 0 -27 0 -27 C0 -27 7 -15 0 0 Z" fill="#43c594"/>
  </g>`;
}

export function officeFloorMarkup(game, player, emotes = {}) {
  const lv = levelFor(game.xp);
  const accent = lv.accent;
  const openTickets = game.tickets.filter(t => !ticketFinished(t)).length;
  const serverAlert = game.activeEvent && ['outage', 'security'].includes(game.activeEvent.type);
  const progress = Math.min(1, game.tick / 480);
  const skyColor = progress < 0.35 ? '#1b4965' : progress < 0.72 ? '#1f5e78' : '#5e3c4c';

  const project = (c, r) => [430 + (c - r) * 34, 42 + (c + r) * 16];
  const polygon = pts => pts.map(p => p.join(',')).join(' ');
  let tiles = '';
  for (let r = 0; r < 11; r++) {
    for (let c = 0; c < 11; c++) {
      const pts = [project(c, r), project(c + 1, r), project(c + 1, r + 1), project(c, r + 1)];
      const aisle = r === 5 || c === 5;
      tiles += `<polygon points="${polygon(pts)}" fill="${aisle ? '#123846' : '#0d2633'}" stroke="#1b3e4d" stroke-width=".65"/>`;
    }
  }

  const rackNodes = Array.from({ length: lv.racks }, (_, i) => isoRack(685 + i * 38, 128 + i * 16, serverAlert)).join('');
  const plantNodes = Array.from({ length: Math.min(lv.plants, 4) }, (_, i) => {
    const coords = [[115, 390], [748, 355], [305, 86], [565, 86]][i];
    return isoPlant(coords[0], coords[1]);
  }).join('');

  const stationsMarkup = OFFICE_STATIONS.map(st => {
    const alertHere = game.activeEvent && (
      (game.activeEvent.station === 'server' && st.id === 'stations')
      || (game.activeEvent.station === 'board' && st.id === 'board')
      || (game.activeEvent.station === 'code' && st.id === 'code')
      || (game.activeEvent.station === 'manager' && st.id === 'profile')
      || (game.activeEvent.station === 'whiteboard' && st.id === 'tradeoff')
      || (game.activeEvent.station === 'teammate' && st.id === 'stations')
    );
    const stroke = alertHere ? '#ff6b72' : st.color;
    return `<g class="floor-station ${alertHere ? 'alert-station' : ''}" role="button" tabindex="0" data-station="${st.id}" aria-label="Open ${st.label}: ${st.sub}">
      <ellipse cx="${st.x}" cy="${st.y + 15}" rx="46" ry="18" fill="${stroke}" opacity="${alertHere ? '.24' : '.12'}" stroke="${stroke}" stroke-width="1.3" stroke-dasharray="4 3"/>
      <rect x="${st.x - 48}" y="${st.y - 18}" width="96" height="31" rx="8" fill="#0f2a38" stroke="${stroke}" stroke-width="${alertHere ? '2' : '1.4'}"/>
      <text x="${st.x}" y="${st.y - 4}" text-anchor="middle" fill="#edf8f6" font-size="10" font-weight="700">${escape(st.label)}</text>
      <text x="${st.x}" y="${st.y + 7}" text-anchor="middle" fill="${stroke}" font-size="7.6" letter-spacing=".4">${escape(alertHere ? 'URGENT ALERT!' : st.sub)}</text>
      ${alertHere ? `<g class="alert-beacon"><circle cx="${st.x + 42}" cy="${st.y - 20}" r="10" fill="#4c1d24" stroke="#ff6b72" stroke-width="1.8"/><text x="${st.x + 42}" y="${st.y - 16}" text-anchor="middle" fill="#ff8f94" font-size="12" font-weight="800">!</text></g>` : ''}
    </g>`;
  }).join('');

  const propsMarkup = OFFICE_PROPS.filter(p => p.id !== 'sofa' || lv.sofa).map(pr => {
    const used = game.propsUsed[pr.id] === game.day;
    return `<g class="floor-prop ${used ? 'used-prop' : ''}" role="button" tabindex="0" data-prop="${pr.id}" aria-label="Use ${pr.label} (${pr.sub})">
      <circle cx="${pr.x}" cy="${pr.y}" r="16" fill="#0e2a38" stroke="${used ? '#355666' : pr.color}" stroke-width="1.4" opacity=".95"/>
      <text x="${pr.x}" y="${pr.y + 3}" text-anchor="middle" fill="${used ? '#6d909e' : pr.color}" font-size="8.5" font-weight="800" font-family="Consolas,monospace">${pr.id === 'coffee' ? 'CAFE' : pr.id === 'printer' ? 'SOP' : pr.id === 'sofa' ? 'REST' : 'LEAF'}</text>
      <text x="${pr.x}" y="${pr.y + 27}" text-anchor="middle" fill="${used ? '#688996' : '#a8ced8'}" font-size="8" font-weight="600">${escape(pr.label)}</text>
    </g>`;
  }).join('');

  const npcsMarkup = NPC_PROFILES.map(npc => {
    const emote = emotes[npc.id] || (game.activeEvent ? '!' : '');
    return `<g class="floor-npc" role="button" tabindex="0" data-npc="${npc.id}" aria-label="Talk to ${npc.name} (${npc.role})">
      ${humanAvatarSvg(`npc-${npc.id}`, npc.home.x, npc.home.y, npc.jacket, npc.accent, '', npc.name.toUpperCase(), emote)}
    </g>`;
  }).join('');

  const playerState = player && Math.hypot(player.tx - player.x, player.ty - player.y) > 3 ? 'walking' : '';
  const near = player ? nearestOfficeTarget(game, player) : null;

  return `<svg class="datacenter-map walkable-map" viewBox="0 0 860 450" aria-label="Interactive isometric engineering office: ${escape(lv.office)}" role="img">
    <defs>
      <radialGradient id="office-glow"><stop stop-color="${accent}" stop-opacity=".22"/><stop offset="1" stop-color="#081822" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="430" cy="225" rx="410" ry="205" fill="url(#office-glow)"/>
    <!-- Panoramic skyline window strip -->
    <g opacity=".85">
      <rect x="260" y="10" width="340" height="24" rx="6" fill="${skyColor}" stroke="#2b5568" stroke-width="1.2"/>
      <text x="430" y="25" text-anchor="middle" fill="#d9f2f7" font-size="9.5" font-weight="700" font-family="Consolas,monospace" letter-spacing="1.6">${escape(lv.office.toUpperCase())} · ${escape(lv.floorCode)} · ${formatClock(game.tick)}</text>
    </g>
    ${tiles}
    <!-- Architectural zone overlays -->
    <polygon points="90,130 220,75 270,115 140,170" fill="#f472b6" opacity=".06" stroke="#f472b6" stroke-width=".9" stroke-dasharray="3 3"/>
    <polygon points="620,95 790,145 735,195 570,145" fill="#a78bfa" opacity=".08" stroke="${serverAlert ? '#ff6b72' : '#a78bfa'}" stroke-width="1.1"/>
    <!-- Data lines connecting desks to server room -->
    <path d="M235 280 Q430 205 660 155" fill="none" stroke="${accent}" stroke-width="1.8" stroke-dasharray="6 6" opacity=".45" class="flow-line"/>
    <path d="M625 295 Q570 220 685 160" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="5 6" opacity=".4" class="flow-line"/>
    <!-- Desks & hardware -->
    ${isoDesk(195, 255, `YOUR DESK (${openTickets})`, accent, true)}
    ${isoDesk(465, 232, 'PRIYA · QA', '#e879a8', true)}
    ${isoDesk(655, 275, 'CODE & CLI', '#38bdf8', true)}
    ${lv.desks >= 4 ? isoDesk(265, 328, 'MARCO · DEV', '#34d399', true) : ''}
    ${rackNodes}
    ${plantNodes}
    <!-- Interactive floor stations & props -->
    ${stationsMarkup}
    ${propsMarkup}
    <!-- Animated coworker & player avatars -->
    ${npcsMarkup}
    ${player ? humanAvatarSvg('player-avatar', player.x, player.y, '#12b89a', '#99f6e4', playerState, 'YOU', emotes.player || (game.activeEvent ? '!' : '')) : ''}
    <text x="155" y="425" fill="#5e96a6" font-size="9" font-weight="700" letter-spacing="2.5">ENGINEERING FLOOR</text>
    <text x="585" y="425" fill="#7fa2b8" font-size="9" font-weight="700" letter-spacing="2.5">${escape(lv.name.toUpperCase())} WING</text>
    ${near ? `<g class="interact-prompt" transform="translate(${player.x.toFixed(1)} ${(player.y - 56).toFixed(1)})"><rect x="-82" y="-13" width="164" height="22" rx="11" fill="#079c83" stroke="#9cf5e3"/><text y="2" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="700">[E] Open ${escape(near.label)}</text></g>` : ''}
  </svg>`;
}
