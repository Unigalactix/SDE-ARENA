/* Interactive System Design Whiteboard Lab —
   Pick components from the palette to assemble a real architecture for classic SDE prompts,
   watch the live 2D comic SVG architecture wire itself, and get instant engineering evaluation! */

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const WB_COMPONENTS = [
  { id: 'cdn', label: 'CDN / Edge', glyph: '◎', tier: 0, color: '#BBD8F2' },
  { id: 'lb', label: 'Load Balancer', glyph: '⇄', tier: 0, color: '#B3E2E0' },
  { id: 'gateway', label: 'API / AI Gateway', glyph: '🛡', tier: 1, color: '#D8CBF2' },
  { id: 'app', label: 'Stateless API', glyph: '⚙', tier: 1, color: '#BBE0C2' },
  { id: 'cache', label: 'Redis Cache', glyph: '⚡', tier: 2, color: '#F9DF9B' },
  { id: 'queue', label: 'Message Queue', glyph: '▤', tier: 2, color: '#F6C3B8' },
  { id: 'db', label: 'Primary DB', glyph: '▦', tier: 3, color: '#BBD8F2' },
  { id: 'vector', label: 'Hybrid Search / Vec', glyph: '✦', tier: 3, color: '#D8CBF2' },
  { id: 'llm', label: 'LLM Pool + Guard', glyph: '◇', tier: 3, color: '#F9DF9B' },
];

export const WB_PROMPTS = [
  {
    id: 'wb-url',
    title: 'URL Shortener (100k Reads/sec)',
    brief: 'Read-heavy 100:1 workload. Short links must redirect in <15ms globally while keeping durable mappings.',
    required: ['lb', 'app', 'cache', 'db'],
    bonus: ['cdn'],
    tips: {
      lb: 'Add a Load Balancer to spread 100k RPS horizontally across stateless workers.',
      app: 'Add Stateless API workers to generate Base62 codes and handle redirects.',
      cache: 'Add Redis Cache — 100:1 hot reads should hit RAM in ~1ms, not hammer the database!',
      db: 'Add a Primary DB as durable source of truth for short_code -> long_url mappings.',
      cdn: 'Bonus: Edge CDN caches ultra-hot public redirects closest to users!',
    },
  },
  {
    id: 'wb-chat',
    title: 'Real-Time Team Chat & Notifications',
    brief: 'Millions of users sending bursts of messages with offline delivery, ordering, and fan-out.',
    required: ['lb', 'app', 'queue', 'db'],
    bonus: ['cache', 'gateway'],
    tips: {
      lb: 'Add a Load Balancer for sticky WebSocket / SSE connections across chat nodes.',
      app: 'Add Stateless API / WebSocket servers to manage live rooms.',
      queue: 'Add a Message Queue (Kafka/Service Bus) to buffer spikes and fan out push notifications asynchronously!',
      db: 'Add a Primary DB to persist ordered message history reliably.',
      cache: 'Bonus: Redis pub/sub & presence cache accelerates online status checks.',
    },
  },
  {
    id: 'wb-rag',
    title: 'Enterprise RAG AI Assistant',
    brief: 'Employees ask policy questions over 50k internal PDFs. Must cite exact pages, enforce token budgets, and block prompt injection.',
    required: ['gateway', 'app', 'vector', 'llm'],
    bonus: ['cache', 'db'],
    tips: {
      gateway: 'Add an API / AI Gateway (APIM + Content Safety) for token quotas, prompt shields, and 429 failover!',
      app: 'Add a Stateless API orchestrator to run retrieval, build grounded prompts, and verify citations.',
      vector: 'Add Hybrid Search / Vector Index (BM25 + embeddings) to retrieve top-K grounded chunks.',
      llm: 'Add an LLM Pool + Guardrails to synthesize cited answers cleanly.',
      cache: 'Bonus: Semantic cache avoids re-paying LLM tokens for repeated FAQ questions.',
    },
  },
];

export function evaluateWhiteboard(promptId, selectedIds) {
  const prompt = WB_PROMPTS.find(p => p.id === promptId) || WB_PROMPTS[0];
  const sel = new Set(selectedIds);
  const missing = prompt.required.filter(r => !sel.has(r));
  const hitReq = prompt.required.length - missing.length;
  const hitBonus = prompt.bonus.filter(b => sel.has(b)).length;
  const score = Math.min(100, Math.round((hitReq / prompt.required.length) * 85 + (hitBonus / Math.max(1, prompt.bonus.length)) * 15));
  const passed = missing.length === 0;
  const feedback = passed
    ? [
        `Strong architecture (${score}/100)! All core pillars are present for "${prompt.title}".`,
        ...prompt.bonus.filter(b => !sel.has(b)).map(b => prompt.tips[b]),
      ]
    : missing.map(m => prompt.tips[m]);
  return { passed, score, missing, feedback, prompt };
}

export function renderWhiteboardSvg(prompt, selectedIds) {
  const items = WB_COMPONENTS.filter(c => selectedIds.includes(c.id));
  const cols = [0, 1, 2, 3].map(t => items.filter(c => c.tier === t));
  const xs = [95, 235, 375, 510];
  const positioned = [];
  cols.forEach((group, ci) => {
    group.forEach((c, gi) => {
      const y = group.length === 1 ? 120 : group.length === 2 ? 78 + gi * 86 : 56 + gi * 64;
      positioned.push({ ...c, x: xs[ci], y, col: ci });
    });
  });

  const edges = [];
  for (let i = 0; i < positioned.length; i++) {
    for (let j = 0; j < positioned.length; j++) {
      if (positioned[j].col === positioned[i].col + 1) {
        const a = positioned[i]; const b = positioned[j];
        edges.push(`<line x1="${a.x + 52}" y1="${a.y}" x2="${b.x - 54}" y2="${b.y}" stroke="#D96B27" stroke-width="2.8" stroke-dasharray="6 4"/>
          <polygon points="${b.x - 52},${b.y} ${b.x - 60},${b.y - 5} ${b.x - 60},${b.y + 5}" fill="#D96B27"/>`);
      }
    }
  }

  const nodes = positioned.map(n => `<g>
    <rect x="${n.x - 50}" y="${n.y - 23}" width="104" height="50" rx="10" fill="#1A1A1A"/>
    <rect x="${n.x - 53}" y="${n.y - 26}" width="104" height="50" rx="10" fill="${n.color}" stroke="#1A1A1A" stroke-width="2.2"/>
    <text x="${n.x - 1}" y="${n.y - 6}" text-anchor="middle" fill="#141414" font-size="13" font-weight="800">${esc(n.glyph)}</text>
    <text x="${n.x - 1}" y="${n.y + 13}" text-anchor="middle" fill="#141414" font-size="9.5" font-weight="800">${esc(n.label)}</text>
  </g>`).join('');

  const empty = !positioned.length
    ? '<text x="300" y="128" text-anchor="middle" fill="#5A626A" font-size="13" font-weight="700">Click components below to place them on the whiteboard!</text>'
    : '';

  return `<svg class="sandbox-svg" viewBox="0 0 600 225" role="img" aria-label="System Design Whiteboard Canvas">
    <rect x="0" y="0" width="600" height="225" rx="10" fill="#F4F1EA"/>
    <rect x="18" y="10" width="380" height="22" rx="8" fill="#141414"/>
    <text x="30" y="25" fill="#FFFFFF" font-size="10.2" font-weight="800" font-family="Consolas,monospace">WHITEBOARD · ${esc(prompt.title.toUpperCase())}</text>
    ${edges.join('')}${nodes}${empty}
  </svg>`;
}
