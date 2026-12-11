/* 60-Second Live Sev-1 Incident War Room Triage Mini-Game —
   Inspect telemetry, correlate an alert storm, execute safe rollback, and lock in a blameless guard. */

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const WAR_ROOM_STEPS = [
  {
    phase: '1 · TELEMETRY TRIAGE',
    headline: 'API 5xx spiked to 22%! Look at the live telemetry — which signal is the actual bottleneck?',
    metrics: [
      { label: 'Frontend CPU', val: '24%', status: 'ok' },
      { label: 'DB Conn Pool', val: '100% SATURATED', status: 'bad' },
      { label: 'Disk Free', val: '71%', status: 'ok' },
    ],
    choices: [
      ['DB Connection Pool saturation after deploy v483 (new N+1 query)', true, 'Spot on! Pinpointing saturation beats guessing at healthy CPU graphs.'],
      ['Frontend CPU at 24% — scale static CDN immediately', false, 'CPU is totally healthy — scaling static assets wastes critical Sev-1 minutes!'],
      ['Wait 15 minutes to see if traffic drops', false, 'Users are failing right now — never wait out a 22% 5xx storm.'],
    ],
  },
  {
    phase: '2 · CORRELATE ALERT STORM',
    headline: '19 pages just fired across checkout, search, and billing. What is your Incident Commander move?',
    metrics: [
      { label: 'Raw Pages', val: '19 FIRING', status: 'bad' },
      { label: 'Shared Dep', val: 'orders-db', status: 'warn' },
      { label: 'Status Comms', val: 'DUE NOW', status: 'warn' },
    ],
    choices: [
      ['Group all 19 alerts under 1 Sev-1 root cause (orders-db) and post a clear status update', true, 'Calm Incident Command: single source of truth + honest comms cadence!'],
      ['Open 19 separate Slack channels so every alert feels special', false, 'Splitting responders across 19 channels guarantees chaos and duplicate work.'],
      ['Mute PagerDuty globally until tomorrow morning', false, 'Silencing telemetry blinds the entire team during a live outage.'],
    ],
  },
  {
    phase: '3 · MITIGATE FAST',
    headline: 'Error budget is burning at 14x! Deploy v483 went out 8 minutes ago. Fastest safe mitigation?',
    metrics: [
      { label: 'SLO Burn', val: '14.4x FAST', status: 'bad' },
      { label: 'Last Deploy', val: 'v483 (8m ago)', status: 'warn' },
      { label: 'Rollback ETA', val: '45 sec', status: 'ok' },
    ],
    choices: [
      ['Execute instant canary rollback to v482 & flip feature flag OFF', true, '5xx dropped from 22% to 0.1% in 45 seconds! Users are unblocked!'],
      ['SSH into prod and hand-edit compiled JS live without tests', false, 'Live hot-edits on prod servers risk corrupting state and losing rollback parity.'],
      ['Restart all 40 Kubernetes pods simultaneously', false, 'Thundering-herd cold restarts worsen DB connection exhaustion!'],
    ],
  },
  {
    phase: '4 · BLAMELESS POSTMORTEM',
    headline: 'Production is green! Pick the preventive action item that actually stops this from ever happening again:',
    metrics: [
      { label: 'API 5xx', val: '0.1% GREEN', status: 'ok' },
      { label: 'Recovery RTO', val: 'UNDER 60s', status: 'ok' },
      { label: 'Action Gate', val: 'REQUIRED', status: 'warn' },
    ],
    choices: [
      ['Add automated Canary auto-rollback on 5xx > 1% + CI query-count budget gate', true, 'Systemic automated guardrails fix the system, not blame! War Room Victory!'],
      ['Send an angry email telling engineers to "be more careful"', false, 'Blame emails decay in a week and do nothing to protect future deploys.'],
      ['Ban all deployments on Wednesdays and Thursdays', false, 'Deploy freezes increase batch size and make the next release even riskier.'],
    ],
  },
];

export function renderWarRoomMetricsSvg(step, timeLeft) {
  const m = step.metrics;
  const boxes = m.map((it, i) => {
    const x = 20 + i * 190;
    const fill = it.status === 'bad' ? '#F6C3B8' : it.status === 'warn' ? '#F9DF9B' : '#BBE0C2';
    return `<rect x="${x + 3}" y="49" width="176" height="72" rx="10" fill="#1A1A1A"/>
      <rect x="${x}" y="46" width="176" height="72" rx="10" fill="${fill}" stroke="#1A1A1A" stroke-width="2.2"/>
      <text x="${x + 88}" y="74" text-anchor="middle" fill="#141414" font-size="11" font-weight="800">${esc(it.label)}</text>
      <text x="${x + 88}" y="99" text-anchor="middle" fill="#141414" font-size="13.5" font-weight="800" font-family="Consolas,monospace">${esc(it.val)}</text>`;
  }).join('');
  return `<svg class="sandbox-svg" viewBox="0 0 600 135" role="img" aria-label="War Room Telemetry">
    <rect x="0" y="0" width="600" height="135" rx="10" fill="#F4F1EA"/>
    <rect x="20" y="10" width="320" height="22" rx="8" fill="#141414"/>
    <text x="32" y="25" fill="#FFFFFF" font-size="10.2" font-weight="800" font-family="Consolas,monospace">SEV-1 WAR ROOM · ${esc(step.phase)}</text>
    <rect x="466" y="10" width="114" height="22" rx="8" fill="${timeLeft <= 15 ? '#C93B3B' : '#141414'}"/>
    <text x="523" y="25" text-anchor="middle" fill="#FFFFFF" font-size="10.5" font-weight="800" font-family="Consolas,monospace">TIMER: ${timeLeft}s</text>
    ${boxes}
  </svg>`;
}
