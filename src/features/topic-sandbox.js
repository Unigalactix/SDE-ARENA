/* Interactive Visual Sandbox Engine — gives EVERY single topic (all 90 lessons)
   its own live, hands-on SVG playground styled in the light-theme 2D cartoon paper-office aesthetic. */

import { createSandboxState, renderSandboxSvg, stepSandbox } from './dsa-sandbox.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const COLORS = ['#BBD8F2', '#BBE0C2', '#F9DF9B', '#D8CBF2', '#F6C3B8', '#B3E2E0'];

const wrapSvg = (title, badge, inner) => `<svg class="sandbox-svg" viewBox="0 0 600 215" role="img" aria-label="${esc(title)}">
  <rect x="0" y="0" width="600" height="215" rx="10" fill="#F4F1EA"/>
  <rect x="18" y="10" width="${Math.min(564, Math.max(210, badge.length * 7.6 + 26))}" height="22" rx="8" fill="#141414"/>
  <text x="30" y="25" fill="#FFFFFF" font-size="10.2" font-weight="800" font-family="Consolas,monospace">${esc(badge)}</text>
  ${inner}
</svg>`;

const DSA_MAP = {
  'dsa-arrays': 'array',
  'dsa-linked-list': 'linkedlist',
  'dsa-stack-queue': 'stack',
  'dsa-hashmap': 'hashmap',
  'dsa-trees': 'bst',
  'dsa-heaps': 'heap',
  'dsa-graphs': 'graph',
  'dsa-trie-bloom': 'trie',
};

export function sandboxEngineFor(lesson) {
  const id = lesson.id;
  if (DSA_MAP[id]) return { type: 'dsa', sub: DSA_MAP[id] };
  if (['sql-joins', 'dm-normalization', 'dm-star-schema', 'sql-windows'].includes(id)) return { type: 'sql-join', sub: id };
  if (['dm-btree-lsm', 'sql-acid-mvcc', 'indexes'].includes(id)) return { type: 'sql-storage', sub: id };
  if (['proto-tcp-tls', 'proto-http-dns', 'azure-networking-privatelink'].includes(id)) return { type: 'net-handshake', sub: id };
  if (['proto-oauth-jwt', 'sec-owasp', 'proto-api-styles', 'mcp-auth-security', 'memory-privacy-tenancy'].includes(id)) return { type: 'sec-auth', sub: id };
  if (['caching', 'memory-gc'].includes(id)) return { type: 'cache-lru', sub: id };
  if (['load-balancing', 'queues', 'event-driven-cqrs', 'azure-messaging-eventing', 'strangler-fig-migration', 'multi-region-dr', 'api-contracts', 'system-design-questions'].includes(id)) return { type: 'cluster-lb', sub: id };
  if (['cicd-pipeline', 'deployment-strategies', 'containers-kubernetes', 'iac-gitops', 'observability-otel', 'azure-compute-choices', 'azure-data-choices', 'azure-identity-observability', 'paved-roads', 'build-vs-buy'].includes(id)) return { type: 'devops-rollout', sub: id };
  if (['how-llm-works', 'context-window', 'prompt-structured-output', 'llm-evals-finetuning', 'memory-summarization'].includes(id)) return { type: 'llm-tokens', sub: id };
  if (['embeddings-rag', 'azure-ai-search-rag', 'memory-vector-hybrid', 'azure-doc-speech-vision'].includes(id)) return { type: 'rag-hybrid', sub: id };
  if (['agent-loop', 'tool-calling', 'multi-agent', 'agent-routing-handoffs', 'agent-observability-evals', 'react-planning', 'guardrails-hitl', 'pattern-reflection', 'pattern-orchestrator-workers', 'pattern-durable-workflows', 'mcp-architecture', 'mcp-primitives', 'mcp-transports', 'mcp-sampling-roots', 'memory-types', 'memory-pipeline', 'azure-openai-foundry', 'azure-ai-agents-eval', 'azure-content-safety-gateway'].includes(id)) return { type: 'agent-sim', sub: id };
  if (['test-pyramid', 'bug-report', 'flaky-tests', 'contract-testing', 'load-chaos-testing'].includes(id)) return { type: 'eng-test', sub: id };
  if (['bisect-debugging', 'git-workflow', 'big-o', 'concurrency-async'].includes(id)) return { type: 'eng-algo', sub: id };
  if (['incident-command', 'alert-correlation', 'root-cause-analysis', 'sli-slo-error-budgets', 'blameless-postmortems'].includes(id)) return { type: 'eng-slo', sub: id };
  return { type: 'eng-strategy', sub: id };
}

export function createTopicSandbox(lesson) {
  const { type, sub } = sandboxEngineFor(lesson);
  if (type === 'dsa') {
    const inner = createSandboxState(sub);
    return { type, sub, lessonId: lesson.id, title: lesson.t, dsa: inner, log: inner.log };
  }
  const base = { type, sub, lessonId: lesson.id, title: lesson.t, log: 'Click any action below to test this concept live!' };
  if (type === 'sql-join') {
    return { ...base, mode: 'INNER', extraOrder: false, log: 'Switch JOIN types or toggle an orphan order to watch matched rows update live.' };
  }
  if (type === 'sql-storage') {
    return { ...base, indexed: true, writes: 3, sstables: 2, isolation: 'REPEATABLE READ', tx2Committed: false, log: 'Write keys, toggle indexes or MVCC isolation, and compare page I/O live.' };
  }
  if (type === 'net-handshake') {
    return { ...base, cacheHit: false, packetLoss: false, rtt: 45, hops: 3, log: 'Simulate a live request: toggle DNS/0-RTT cache or inject packet loss to see latency change.' };
  }
  if (type === 'sec-auth') {
    return { ...base, scenario: 'valid', guardOn: true, log: 'Send valid requests or simulated attacks (SQLi / expired JWT / cross-tenant) against the security gate.' };
  }
  if (type === 'cache-lru') {
    return { ...base, slots: ['A', 'B', 'C'], hits: 4, misses: 2, lastKey: 'A', lastHit: true, log: 'Request keys A–E to see LRU eviction order and hit-ratio change in real time.' };
  }
  if (type === 'cluster-lb') {
    return { ...base, strategy: 'round-robin', loads: [3, 3, 2], downIdx: -1, queueDepth: 2, rr: 0, log: 'Send traffic bursts, fail a node, or switch routing strategy to watch load redistribute.' };
  }
  if (type === 'devops-rollout') {
    return { ...base, canary: 10, pods: ['OK', 'OK', 'OK', 'OK'], errRate: 0.2, stage: 2, log: 'Shift canary traffic, kill a pod to watch K8s auto-heal, or inject a 5xx spike to trigger rollback.' };
  }
  if (type === 'llm-tokens') {
    return { ...base, sys: 900, rag: 1800, chat: 1600, max: 8000, jsonMode: true, log: 'Add RAG chunks or chat turns to watch the context budget fill, then compact into a checkpoint.' };
  }
  if (type === 'rag-hybrid') {
    return { ...base, mode: 'hybrid', topK: 3, exactId: false, log: 'Toggle BM25 vs Vector vs Hybrid RRF and test exact error-code queries!' };
  }
  if (type === 'agent-sim') {
    return { ...base, step: 1, tokens: 420, errorHit: false, guardTripped: false, approved: false, log: 'Step the agent/MCP loop, approve side-effect tools, or trigger a tool failure / guardrail.' };
  }
  if (type === 'eng-test') {
    return { ...base, unit: 48, integ: 14, e2e: 4, flaky: false, log: 'Balance Unit, Integration & E2E tests or inject flakiness to observe speed vs confidence.' };
  }
  if (type === 'eng-algo') {
    return { ...base, lo: 1, hi: 16, scaleN: 100, lockOrdered: true, log: 'Halve a 16-commit range with Git Bisect or scale N to compare O(1) vs O(n²).' };
  }
  if (type === 'eng-slo') {
    return { ...base, alerts: 3, correlated: true, budgetLeft: 86, burnRate: 1.0, log: 'Inject an alert storm, correlate noisy alerts into 1 root cause, and protect your SLO error budget.' };
  }
  return { ...base, pavedRoad: true, busSafe: true, debtBudget: 20, log: 'Toggle architecture & leadership levers to see delivery speed, incident risk, and cognitive load react.' };
}

export function stepTopicSandbox(sb, op, rawVal = '') {
  if (sb.type === 'dsa') {
    stepSandbox(sb.dsa, op, rawVal);
    sb.log = sb.dsa.log;
    return sb;
  }
  if (op === 'reset') {
    const fresh = createTopicSandbox({ id: sb.lessonId, t: sb.title });
    Object.assign(sb, fresh);
    return sb;
  }

  switch (sb.type) {
    case 'sql-join': {
      if (['INNER', 'LEFT', 'RIGHT', 'FULL'].includes(op)) {
        sb.mode = op;
        sb.log = op === 'INNER' ? 'INNER JOIN keeps only Users & Orders with matching user_id (2 rows).'
          : op === 'LEFT' ? 'LEFT JOIN keeps ALL Users — unmatched user gets NULL on the Orders side.'
          : op === 'RIGHT' ? 'RIGHT JOIN keeps ALL Orders — orphan order gets NULL on the Users side.'
          : 'FULL OUTER JOIN keeps every row from both tables, filling unmatched columns with NULL.';
      } else if (op === 'toggle') {
        sb.extraOrder = !sb.extraOrder;
        sb.log = sb.extraOrder ? 'Added orphan Order #99 (user_id=NULL) to test LEFT vs RIGHT/FULL behavior!' : 'Removed orphan Order #99.';
      }
      break;
    }
    case 'sql-storage': {
      if (op === 'write') {
        sb.writes += 1;
        if (sb.writes % 4 === 0) sb.sstables = Math.min(4, sb.sstables + 1);
        sb.log = `Committed write #${sb.writes} to WAL + MemTable (O(1) sequential append). SSTables: ${sb.sstables}.`;
      } else if (op === 'compact') {
        sb.sstables = 1;
        sb.log = 'Compacted SSTables into 1 sorted run — reclaimed tombstones & sped up point reads!';
      } else if (op === 'toggle-index') {
        sb.indexed = !sb.indexed;
        sb.log = sb.indexed ? 'B+ Tree Index ENABLED: lookup reads 3 tree pages (~1ms) instead of scanning the full table.'
          : 'Index DISABLED: Forced Full Table Scan reading 1,200 pages (~180ms)!';
      } else if (op === 'toggle-iso') {
        sb.isolation = sb.isolation === 'REPEATABLE READ' ? 'READ COMMITTED' : 'REPEATABLE READ';
        sb.tx2Committed = !sb.tx2Committed;
        sb.log = sb.isolation === 'REPEATABLE READ'
          ? 'MVCC REPEATABLE READ: TX1 reads its consistent snapshot [v1] even after TX2 commits [v2]!'
          : 'READ COMMITTED: TX1 immediately sees TX2’s newly committed row version [v2].';
      }
      break;
    }
    case 'net-handshake': {
      if (op === 'send') {
        sb.hops = sb.cacheHit ? 1 : 3;
        sb.rtt = (sb.cacheHit ? 14 : 48) + (sb.packetLoss ? 65 : 0);
        sb.log = sb.packetLoss
          ? `Packet dropped! Retransmission added +65ms stall (Total RTT = ${sb.rtt}ms). QUIC avoids head-of-line blocking across streams.`
          : `Completed ${sb.hops}-hop request in ${sb.rtt}ms (${sb.cacheHit ? 'DNS + TLS 0-RTT cache hit!' : 'Fresh DNS + TCP + TLS 1.3 handshake'}).`;
      } else if (op === 'cache') {
        sb.cacheHit = !sb.cacheHit;
        sb.rtt = (sb.cacheHit ? 14 : 48) + (sb.packetLoss ? 65 : 0);
        sb.log = sb.cacheHit ? 'Enabled DNS cache + TLS 1.3 0-RTT resumption — saved 2 round trips!' : 'Cleared DNS/TLS caches — full cold handshake required.';
      } else if (op === 'loss') {
        sb.packetLoss = !sb.packetLoss;
        sb.rtt = (sb.cacheHit ? 14 : 48) + (sb.packetLoss ? 65 : 0);
        sb.log = sb.packetLoss ? 'Injected 5% packet loss — TCP retries stall queued streams.' : 'Network healthy (0% packet loss).';
      }
      break;
    }
    case 'sec-auth': {
      if (['valid', 'sqli', 'expired', 'tenant'].includes(op)) {
        sb.scenario = op;
        sb.log = op === 'valid' ? 'Valid OAuth 2.1 + PKCE token with least-privilege scope -> ALLOWED (200 OK).'
          : op === 'sqli' ? (sb.guardOn ? 'Parameterized query + prompt shield BLOCKED injection payload before DB/tool!' : 'WARNING: Guard OFF — raw string concatenation exposed sensitive rows!')
          : op === 'expired' ? 'Expired JWT signature rejected at Gateway (401 Unauthorized) — zero backend load.'
          : (sb.guardOn ? 'Mandatory DB tenant_id filter BLOCKED cross-tenant data access (403)!' : 'WARNING: Missing DB tenant filter leaked Tenant B records!');
      } else if (op === 'guard') {
        sb.guardOn = !sb.guardOn;
        sb.log = sb.guardOn ? 'Deterministic security guard ENABLED (parameterized SQL + strict RBAC/tenant filter).' : 'Guard DISABLED — test an attack payload to see why defense-in-depth matters!';
      }
      break;
    }
    case 'cache-lru': {
      if (op === 'flush') {
        sb.slots = []; sb.lastKey = null; sb.lastHit = false;
        sb.log = 'Flushed cache — next requests will cold-miss to the database.';
      } else {
        const key = op;
        const idx = sb.slots.indexOf(key);
        if (idx >= 0) {
          sb.slots.splice(idx, 1);
          sb.slots.unshift(key);
          sb.hits += 1; sb.lastKey = key; sb.lastHit = true;
          sb.log = `CACHE HIT("${key}") in 1ms! Promoted "${key}" to MRU slot [0].`;
        } else {
          const evicted = sb.slots.length >= 3 ? sb.slots.pop() : null;
          sb.slots.unshift(key);
          sb.misses += 1; sb.lastKey = key; sb.lastHit = false;
          sb.log = `CACHE MISS("${key}") -> loaded from DB (35ms).${evicted ? ` Evicted LRU key "${evicted}".` : ''}`;
        }
      }
      break;
    }
    case 'cluster-lb': {
      if (op === 'burst') {
        for (let k = 0; k < 5; k++) {
          const healthy = [0, 1, 2].filter(i => i !== sb.downIdx);
          if (!healthy.length) { sb.queueDepth += 1; continue; }
          let pick = healthy[0];
          if (sb.strategy === 'least-conn') {
            pick = healthy.reduce((best, i) => (sb.loads[i] < sb.loads[best] ? i : best), healthy[0]);
          } else {
            pick = healthy[sb.rr % healthy.length];
            sb.rr += 1;
          }
          sb.loads[pick] = Math.min(12, sb.loads[pick] + 1);
        }
        sb.queueDepth = Math.min(12, sb.queueDepth + (sb.downIdx >= 0 ? 3 : 1));
        sb.log = `Routed +5 requests via ${sb.strategy.toUpperCase()} across healthy nodes (Queue depth: ${sb.queueDepth}).`;
      } else if (op === 'fail') {
        sb.downIdx = sb.downIdx === 1 ? -1 : 1;
        if (sb.downIdx === 1) sb.loads[1] = 0;
        sb.log = sb.downIdx === 1 ? 'Node B marked UNHEALTHY! Load balancer evacuated traffic to Nodes A & C.' : 'Node B recovered and rejoined the healthy pool!';
      } else if (op === 'strategy') {
        sb.strategy = sb.strategy === 'round-robin' ? 'least-conn' : 'round-robin';
        sb.log = `Switched load balancer to ${sb.strategy.toUpperCase()} routing.`;
      } else if (op === 'drain') {
        sb.loads = sb.loads.map(v => Math.max(1, v - 3));
        sb.queueDepth = Math.max(0, sb.queueDepth - 4);
        sb.log = 'Workers drained queued jobs and reduced server load cleanly!';
      }
      break;
    }
    case 'devops-rollout': {
      if (op === 'canary') {
        sb.canary = sb.canary >= 100 ? 10 : Math.min(100, sb.canary + 30);
        sb.stage = Math.min(4, sb.stage + 1);
        sb.errRate = 0.2;
        sb.log = sb.canary === 100 ? 'Canary promoted to 100% traffic — v2 rollout complete with zero downtime!' : `Shifted ${sb.canary}% traffic to v2 Canary (error rate steady at 0.2%).`;
      } else if (op === 'kill') {
        sb.pods = ['OK', 'HEALING', 'OK', 'OK'];
        sb.log = 'Pod-2 crashed -> Kubernetes ReplicaSet detected drift and scheduled replacement pod automatically!';
      } else if (op === 'spike') {
        sb.errRate = 6.8;
        sb.canary = 0;
        sb.pods = ['OK', 'OK', 'OK', 'OK'];
        sb.log = '5xx error rate spiked to 6.8% (>1% gate) -> Automated Rollback shifted traffic back to 100% v1!';
      }
      break;
    }
    case 'llm-tokens': {
      if (op === 'add-rag') {
        sb.rag = Math.min(4500, sb.rag + 1200);
        sb.log = `Added +1,200 RAG tokens (Total: ${sb.sys + sb.rag + sb.chat}/${sb.max}).`;
      } else if (op === 'add-turn') {
        sb.chat = Math.min(4500, sb.chat + 900);
        sb.log = `Added +900 conversation tokens. ${sb.sys + sb.rag + sb.chat > sb.max ? 'OVERFLOW! Compact context now!' : 'Within context window.'}`;
      } else if (op === 'compact') {
        sb.chat = 700; sb.rag = 1100;
        sb.log = 'Compacted old turns into a structured checkpoint — reclaimed >50% context window & cut latency!';
      } else if (op === 'json') {
        sb.jsonMode = !sb.jsonMode;
        sb.log = sb.jsonMode ? 'Structured JSON Schema mode ON -> guaranteed typed output fields.' : 'Free-text prose mode ON -> parser risks syntax failures.';
      }
      break;
    }
    case 'rag-hybrid': {
      if (['bm25', 'vector', 'hybrid'].includes(op)) {
        sb.mode = op;
        sb.log = op === 'hybrid' ? 'Hybrid RRF fuses BM25 exact IDs + Vector semantic meaning for highest recall!'
          : op === 'bm25' ? 'BM25 excels at exact error codes (ERR_504) but misses paraphrased concepts.'
          : 'Vector search catches paraphrases well but can miss exact rare IDs/symbols.';
      } else if (op === 'topk') {
        sb.topK = sb.topK >= 4 ? 1 : sb.topK + 1;
        sb.log = `Set retrieval Top-K = ${sb.topK} chunk(s) sent into the LLM context window.`;
      } else if (op === 'exact') {
        sb.exactId = !sb.exactId;
        sb.log = sb.exactId ? 'Query switched to exact code "ERR_4092 timeout" — compare BM25/Hybrid vs Vector-only!' : 'Query switched to semantic question "how to prevent cascading retries".';
      }
      break;
    }
    case 'agent-sim': {
      if (op === 'step') {
        sb.step = sb.step >= 4 ? 1 : sb.step + 1;
        sb.tokens += 260;
        sb.errorHit = false;
        const names = ['Think & Plan', 'Call Typed Tool / MCP', 'Observe Grounded Result', 'Synthesize Verified Answer'];
        sb.log = `Step ${sb.step}/4: ${names[sb.step - 1]} (Cumulative tokens: ${sb.tokens}).`;
      } else if (op === 'approve') {
        sb.approved = true; sb.guardTripped = false;
        sb.log = 'Human-in-the-loop approved side-effect tool call with least-privilege scope!';
      } else if (op === 'err') {
        sb.errorHit = true; sb.step = 2; sb.tokens += 180;
        sb.log = 'Tool returned 503 Timeout -> Agent bounded retry / Saga compensation handled gracefully!';
      } else if (op === 'guard') {
        sb.guardTripped = true; sb.approved = false;
        sb.log = 'Deterministic Guardrail intercepted risky prompt/delete action before execution!';
      }
      break;
    }
    case 'eng-test': {
      if (op === 'unit') { sb.unit = Math.min(80, sb.unit + 10); sb.log = `Added +10 fast Unit tests (Total unit: ${sb.unit}, +15ms).`; }
      else if (op === 'e2e') { sb.e2e = Math.min(24, sb.e2e + 4); sb.log = `Added +4 heavy E2E tests (Total E2E: ${sb.e2e}) — notice suite time jumps!`; }
      else if (op === 'flaky') { sb.flaky = !sb.flaky; sb.log = sb.flaky ? 'Injected arbitrary sleep(500) -> Suite reliability dropped! Fix with deterministic waits.' : 'Removed sleep() & isolated fixtures -> 99.9% deterministic CI!'; }
      break;
    }
    case 'eng-algo': {
      const mid = Math.floor((sb.lo + sb.hi) / 2);
      if (op === 'good') {
        sb.lo = Math.min(sb.hi, mid + 1);
        sb.log = `Git Bisect: Commit #${mid} is GOOD -> bug is in [#${sb.lo}..#${sb.hi}] (O(log n) halving!).`;
      } else if (op === 'bad') {
        sb.hi = Math.max(sb.lo, mid);
        sb.log = `Git Bisect: Commit #${mid} is BAD -> narrowed to [#${sb.lo}..#${sb.hi}]!`;
      } else if (op === 'scale') {
        sb.scaleN = sb.scaleN === 10 ? 100 : sb.scaleN === 100 ? 1000 : 10;
        sb.log = `Scaled input N = ${sb.scaleN}: O(log n) ≈ ${Math.round(Math.log2(sb.scaleN))} ops vs O(n²) = ${(sb.scaleN * sb.scaleN).toLocaleString()} ops!`;
      }
      break;
    }
    case 'eng-slo': {
      if (op === 'storm') {
        sb.alerts = 18; sb.correlated = false; sb.burnRate = 14.4; sb.budgetLeft = Math.max(12, sb.budgetLeft - 28);
        sb.log = 'ALERT STORM! 18 raw pages fired — 14.4x SLO burn rate! Click Correlate & Mitigate!';
      } else if (op === 'correlate') {
        sb.correlated = true; sb.alerts = 1;
        sb.log = 'AIOps correlated 18 symptoms into 1 Root Cause Incident (DB connection pool exhaustion).';
      } else if (op === 'mitigate') {
        sb.burnRate = 0.8; sb.alerts = 0; sb.correlated = true;
        sb.log = 'Mitigated via Rollback -> Burn rate dropped to 0.8x, protecting remaining Error Budget!';
      }
      break;
    }
    case 'eng-strategy': {
      if (op === 'paved') { sb.pavedRoad = !sb.pavedRoad; sb.log = sb.pavedRoad ? 'Paved Road ON: teams inherit CI, telemetry & auth defaults.' : 'Paved Road OFF: every team reinvents infra (high cognitive load).'; }
      else if (op === 'bus') { sb.busSafe = !sb.busSafe; sb.log = sb.busSafe ? 'Paired Ownership (Bus Factor >= 2): zero single-person bottlenecks.' : 'WARNING: Bus Factor = 1 on critical billing path!'; }
      else if (op === 'debt') { sb.debtBudget = sb.debtBudget === 20 ? 0 : 20; sb.log = sb.debtBudget ? 'Allocated 20% sprint capacity to high-churn tech debt paydown!' : '0% debt budget -> delivery drag & incident risk climbing!'; }
      break;
    }
  }
  return sb;
}

export function renderTopicSandboxSvg(sb) {
  if (sb.type === 'dsa') return renderSandboxSvg(sb.dsa);

  if (sb.type === 'sql-join') {
    const uRows = [['1', 'Tim'], ['2', 'Penny'], ['3', 'Dale']];
    const oRows = [['A', '1', '$90'], ['B', '2', '$45'], ...(sb.extraOrder ? [['99', 'NULL', '$12']] : [])];
    const matched = sb.mode === 'INNER' ? [['1', 'Tim', 'A ($90)'], ['2', 'Penny', 'B ($45)']]
      : sb.mode === 'LEFT' ? [['1', 'Tim', 'A ($90)'], ['2', 'Penny', 'B ($45)'], ['3', 'Dale', 'NULL']]
      : sb.mode === 'RIGHT' ? [['1', 'Tim', 'A ($90)'], ['2', 'Penny', 'B ($45)'], ...(sb.extraOrder ? [['NULL', 'NULL', '99 ($12)']] : [])]
      : [['1', 'Tim', 'A ($90)'], ['2', 'Penny', 'B ($45)'], ['3', 'Dale', 'NULL'], ...(sb.extraOrder ? [['NULL', 'NULL', '99 ($12)']] : [])];
    const leftSvg = uRows.map((r, i) => `<rect x="20" y="${62 + i * 32}" width="132" height="26" rx="6" fill="${COLORS[0]}" stroke="#1A1A1A" stroke-width="1.8"/><text x="86" y="${79 + i * 32}" text-anchor="middle" fill="#141414" font-size="11" font-weight="800" font-family="Consolas,monospace">id=${r[0]} · ${r[1]}</text>`).join('');
    const rightSvg = oRows.map((r, i) => `<rect x="174" y="${62 + i * 32}" width="144" height="26" rx="6" fill="${COLORS[1]}" stroke="#1A1A1A" stroke-width="1.8"/><text x="246" y="${79 + i * 32}" text-anchor="middle" fill="#141414" font-size="11" font-weight="800" font-family="Consolas,monospace">#${r[0]} u=${r[1]} ${r[2]}</text>`).join('');
    const outSvg = matched.map((r, i) => `<rect x="366" y="${60 + i * 34}" width="214" height="28" rx="7" fill="${r.includes('NULL') ? COLORS[2] : COLORS[3]}" stroke="#1A1A1A" stroke-width="2"/><text x="473" y="${78 + i * 34}" text-anchor="middle" fill="#141414" font-size="10.8" font-weight="800" font-family="Consolas,monospace">${r[1]} -> ${r[2]}</text>`).join('');
    return wrapSvg('SQL Join Visual Sandbox', `SQL ${sb.mode} JOIN · ${matched.length} RESULT ROW(S)`,
      `<text x="86" y="52" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="800" font-family="Consolas,monospace">USERS</text>
       <text x="246" y="52" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="800" font-family="Consolas,monospace">ORDERS</text>
       <text x="473" y="52" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="800" font-family="Consolas,monospace">JOIN RESULT</text>
       <line x1="324" y1="112" x2="358" y2="112" stroke="#D96B27" stroke-width="3.5"/><polygon points="362,112 352,106 352,118" fill="#D96B27"/>
       ${leftSvg}${rightSvg}${outSvg}`);
  }

  if (sb.type === 'sql-storage') {
    const pages = sb.indexed ? 3 : 1200;
    const ms = sb.indexed ? 1 : 180;
    const sstBoxes = Array.from({ length: sb.sstables }, (_, i) => `<rect x="${208 + i * 86}" y="128" width="76" height="44" rx="8" fill="${COLORS[(i + 1) % 6]}" stroke="#1A1A1A" stroke-width="2"/><text x="${246 + i * 86}" y="154" text-anchor="middle" fill="#141414" font-size="11" font-weight="800" font-family="Consolas,monospace">SST-${i + 1}</text>`).join('');
    return wrapSvg('SQL Storage & MVCC Sandbox', `${sb.indexed ? 'INDEX ON (3 PAGES)' : 'FULL SCAN (1200 PAGES)'} · ${sb.isolation}`,
      `<rect x="24" y="48" width="160" height="58" rx="10" fill="${COLORS[0]}" stroke="#1A1A1A" stroke-width="2.2"/>
       <text x="104" y="72" text-anchor="middle" fill="#141414" font-size="11.5" font-weight="800" font-family="Consolas,monospace">WAL + MemTable</text>
       <text x="104" y="92" text-anchor="middle" fill="#141414" font-size="11" font-weight="700" font-family="Consolas,monospace">Writes: ${sb.writes}</text>
       <rect x="208" y="48" width="368" height="58" rx="10" fill="${sb.indexed ? COLORS[1] : COLORS[4]}" stroke="#1A1A1A" stroke-width="2.2"/>
       <text x="392" y="72" text-anchor="middle" fill="#141414" font-size="12" font-weight="800" font-family="Consolas,monospace">Query Cost: ${pages} pages (~${ms}ms)</text>
       <text x="392" y="92" text-anchor="middle" fill="#141414" font-size="10.8" font-weight="700" font-family="Consolas,monospace">MVCC TX1 sees: ${sb.isolation === 'REPEATABLE READ' ? '[v1 snapshot]' : sb.tx2Committed ? '[v2 committed]' : '[v1]'}</text>
       <rect x="24" y="128" width="160" height="44" rx="8" fill="${COLORS[2]}" stroke="#1A1A1A" stroke-width="2"/>
       <text x="104" y="154" text-anchor="middle" fill="#141414" font-size="11" font-weight="800" font-family="Consolas,monospace">MVCC [v1] -> [v2]</text>
       ${sstBoxes}`);
  }

  if (sb.type === 'net-handshake') {
    const hops = [
      ['Client', 78, COLORS[0]],
      ['DNS / Edge', 238, sb.cacheHit ? COLORS[1] : COLORS[2]],
      ['TLS Gateway', 398, COLORS[3]],
      ['Origin API', 530, COLORS[5]],
    ];
    const boxes = hops.map(([lbl, x, bg]) => `<rect x="${x - 52}" y="48" width="104" height="36" rx="9" fill="${bg}" stroke="#1A1A1A" stroke-width="2.2"/><text x="${x}" y="70" text-anchor="middle" fill="#141414" font-size="11.5" font-weight="800">${lbl}</text><line x1="${x}" y1="84" x2="${x}" y2="195" stroke="#5A626A" stroke-dasharray="4 4" stroke-width="1.8"/>`).join('');
    const arrows = `
      <line x1="84" y1="112" x2="232" y2="112" stroke="${sb.cacheHit ? '#2D7A4E' : '#1A1A1A'}" stroke-width="2.8"/>
      <text x="158" y="106" text-anchor="middle" fill="#141414" font-size="10" font-weight="800" font-family="Consolas,monospace">${sb.cacheHit ? 'DNS CACHE HIT' : 'DNS LOOKUP'}</text>
      <line x1="84" y1="145" x2="392" y2="145" stroke="${sb.packetLoss ? '#C93B3B' : '#D96B27'}" stroke-width="3"/>
      <text x="238" y="139" text-anchor="middle" fill="${sb.packetLoss ? '#C93B3B' : '#141414'}" font-size="10.2" font-weight="800" font-family="Consolas,monospace">${sb.packetLoss ? 'PACKET DROP -> RETRY (+65ms)' : sb.cacheHit ? 'TLS 1.3 0-RTT' : 'TCP SYN + TLS 1.3'}</text>
      <line x1="398" y1="176" x2="526" y2="176" stroke="#2D7A4E" stroke-width="3"/>
      <text x="462" y="170" text-anchor="middle" fill="#141414" font-size="10" font-weight="800" font-family="Consolas,monospace">200 OK</text>`;
    return wrapSvg('Network & Protocol Sandbox', `TOTAL RTT: ${sb.rtt}ms · ${sb.cacheHit ? 'CACHED/0-RTT' : 'COLD'} · ${sb.packetLoss ? 'LOSS!' : 'CLEAN'}`, boxes + arrows);
  }

  if (sb.type === 'sec-auth') {
    const isAttack = sb.scenario !== 'valid';
    const blocked = isAttack && (sb.guardOn || sb.scenario === 'expired');
    const verdict = !isAttack ? '200 ALLOWED' : blocked ? 'BLOCKED SAFELY' : 'DATA LEAKED!';
    const vColor = !isAttack ? COLORS[1] : blocked ? COLORS[2] : COLORS[4];
    const reqLabel = sb.scenario === 'valid' ? 'Valid OAuth JWT' : sb.scenario === 'sqli' ? "' OR 1=1 --" : sb.scenario === 'expired' ? 'Expired JWT' : 'Cross-Tenant ID';
    return wrapSvg('Security & Auth Gate Sandbox', `GUARD: ${sb.guardOn ? 'STRICT ON' : 'OFF'} · RESULT: ${verdict}`,
      `<rect x="24" y="72" width="154" height="72" rx="12" fill="${isAttack ? COLORS[4] : COLORS[0]}" stroke="#1A1A1A" stroke-width="2.4"/>
       <text x="101" y="102" text-anchor="middle" fill="#141414" font-size="11.5" font-weight="800">Incoming Request</text>
       <text x="101" y="122" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="700" font-family="Consolas,monospace">${esc(reqLabel)}</text>
       <line x1="178" y1="108" x2="220" y2="108" stroke="#1A1A1A" stroke-width="3"/>
       <rect x="224" y="64" width="156" height="88" rx="12" fill="${sb.guardOn ? COLORS[3] : '#E2E0DA'}" stroke="#1A1A1A" stroke-width="2.6"/>
       <text x="302" y="98" text-anchor="middle" fill="#141414" font-size="12" font-weight="800">Auth + RBAC</text>
       <text x="302" y="118" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="700">Param SQL + Tenant</text>
       <text x="302" y="136" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="800" font-family="Consolas,monospace">${sb.guardOn ? 'ACTIVE' : 'DISABLED'}</text>
       <line x1="380" y1="108" x2="418" y2="108" stroke="${blocked ? '#C93B3B' : '#2D7A4E'}" stroke-width="3"/>
       <rect x="422" y="72" width="154" height="72" rx="12" fill="${vColor}" stroke="#1A1A1A" stroke-width="2.4"/>
       <text x="499" y="104" text-anchor="middle" fill="#141414" font-size="12.5" font-weight="800">${verdict}</text>
       <text x="499" y="124" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="700">Protected Data</text>`);
  }

  if (sb.type === 'cache-lru') {
    const total = sb.hits + sb.misses || 1;
    const ratio = Math.round((sb.hits / total) * 100);
    const slotSvg = [0, 1, 2].map(i => {
      const k = sb.slots[i];
      const x = 36 + i * 130;
      return `<rect x="${x + 3}" y="77" width="108" height="70" rx="12" fill="#1A1A1A"/>
        <rect x="${x}" y="74" width="108" height="70" rx="12" fill="${k ? (i === 0 ? COLORS[2] : COLORS[i]) : '#FFFFFF'}" stroke="#1A1A1A" stroke-width="2.4"/>
        <text x="${x + 54}" y="108" text-anchor="middle" fill="#141414" font-size="18" font-weight="800" font-family="Consolas,monospace">${k || 'empty'}</text>
        <text x="${x + 54}" y="130" text-anchor="middle" fill="#4E555D" font-size="10" font-weight="800">${i === 0 ? 'MRU (HOT)' : i === 2 ? 'LRU (NEXT EVICT)' : 'WARM'}</text>`;
    }).join('');
    return wrapSvg('LRU Cache Visual Sandbox', `HIT RATIO: ${ratio}% (${sb.hits} hits / ${sb.misses} misses)`,
      `${slotSvg}
       <rect x="444" y="74" width="132" height="70" rx="12" fill="${sb.lastHit ? COLORS[1] : COLORS[4]}" stroke="#1A1A1A" stroke-width="2.4"/>
       <text x="510" y="104" text-anchor="middle" fill="#141414" font-size="13" font-weight="800">${sb.lastKey ? (sb.lastHit ? `HIT "${sb.lastKey}"` : `MISS "${sb.lastKey}"`) : 'READY'}</text>
       <text x="510" y="124" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="700">${sb.lastHit ? '1ms RAM' : '35ms DB'}</text>`);
  }

  if (sb.type === 'cluster-lb') {
    const nodes = ['Node A', 'Node B', 'Node C'].map((lbl, i) => {
      const y = 48 + i * 52;
      const down = sb.downIdx === i;
      const w = Math.min(180, sb.loads[i] * 15);
      return `<rect x="218" y="${y}" width="210" height="40" rx="9" fill="${down ? COLORS[4] : COLORS[i]}" stroke="#1A1A1A" stroke-width="2.2"/>
        <text x="230" y="${y + 25}" fill="#141414" font-size="12" font-weight="800">${lbl} ${down ? '(DOWN)' : `(${sb.loads[i]} req)`}</text>
        <rect x="336" y="${y + 12}" width="80" height="14" rx="5" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="1.5"/>
        <rect x="336" y="${y + 12}" width="${Math.min(80, Math.round((w / 180) * 80))}" height="14" rx="5" fill="#141414"/>`;
    }).join('');
    return wrapSvg('Cluster Load Balancer & Queue Sandbox', `STRATEGY: ${sb.strategy.toUpperCase()} · QUEUE DEPTH: ${sb.queueDepth}`,
      `<rect x="24" y="80" width="144" height="74" rx="12" fill="${COLORS[2]}" stroke="#1A1A1A" stroke-width="2.4"/>
       <text x="96" y="112" text-anchor="middle" fill="#141414" font-size="12.5" font-weight="800">Load Balancer</text>
       <text x="96" y="132" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="700" font-family="Consolas,monospace">${sb.strategy}</text>
       <line x1="168" y1="116" x2="216" y2="68" stroke="#1A1A1A" stroke-width="2.2"/>
       <line x1="168" y1="116" x2="216" y2="118" stroke="${sb.downIdx === 1 ? '#C93B3B' : '#1A1A1A'}" stroke-dasharray="${sb.downIdx === 1 ? '4 4' : ''}" stroke-width="2.2"/>
       <line x1="168" y1="116" x2="216" y2="168" stroke="#1A1A1A" stroke-width="2.2"/>
       ${nodes}
       <rect x="454" y="54" width="124" height="136" rx="12" fill="${COLORS[5]}" stroke="#1A1A1A" stroke-width="2.4"/>
       <text x="516" y="82" text-anchor="middle" fill="#141414" font-size="11.5" font-weight="800">Async Queue</text>
       <text x="516" y="128" text-anchor="middle" fill="#141414" font-size="26" font-weight="800" font-family="Consolas,monospace">${sb.queueDepth}</text>
       <text x="516" y="152" text-anchor="middle" fill="#141414" font-size="10" font-weight="700">queued jobs</text>`);
  }

  if (sb.type === 'devops-rollout') {
    const v1 = 100 - sb.canary;
    const podsSvg = sb.pods.map((st, i) => `<rect x="${30 + i * 136}" y="126" width="120" height="58" rx="10" fill="${st === 'OK' ? COLORS[1] : COLORS[2]}" stroke="#1A1A1A" stroke-width="2.2"/>
      <text x="${90 + i * 136}" y="152" text-anchor="middle" fill="#141414" font-size="12" font-weight="800">Pod-${i + 1}</text>
      <text x="${90 + i * 136}" y="170" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="800" font-family="Consolas,monospace">${st}</text>`).join('');
    return wrapSvg('Canary & Kubernetes Rollout Sandbox', `TRAFFIC SPLIT: v1 ${v1}% / v2 CANARY ${sb.canary}% · 5xx: ${sb.errRate}%`,
      `<rect x="30" y="52" width="540" height="38" rx="10" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="2.4"/>
       <rect x="30" y="52" width="${Math.round(5.4 * v1)}" height="38" rx="8" fill="${COLORS[0]}" stroke="#1A1A1A" stroke-width="2"/>
       <rect x="${30 + Math.round(5.4 * v1)}" y="52" width="${Math.round(5.4 * sb.canary)}" height="38" rx="8" fill="${COLORS[2]}" stroke="#1A1A1A" stroke-width="2"/>
       <text x="300" y="76" text-anchor="middle" fill="#141414" font-size="12" font-weight="800" font-family="Consolas,monospace">v1 Stable (${v1}%)   |   v2 Canary (${sb.canary}%)</text>
       <text x="30" y="114" fill="#141414" font-size="11" font-weight="800" font-family="Consolas,monospace">KUBERNETES REPLICASET (DESIRED = 4 PODS)</text>
       ${podsSvg}`);
  }

  if (sb.type === 'llm-tokens') {
    const used = sb.sys + sb.rag + sb.chat;
    const over = used > sb.max;
    const scale = v => Math.min(540, Math.round((v / sb.max) * 540));
    const wSys = scale(sb.sys);
    const wRag = Math.min(540 - wSys, scale(sb.rag));
    const wChat = Math.min(540 - wSys - wRag, scale(sb.chat));
    return wrapSvg('LLM Context Window Budget Sandbox', `TOKENS: ${used} / ${sb.max} ${over ? '(OVERFLOW!)' : ''} · JSON MODE: ${sb.jsonMode ? 'ON' : 'OFF'}`,
      `<rect x="30" y="58" width="540" height="46" rx="10" fill="#FFFFFF" stroke="${over ? '#C93B3B' : '#1A1A1A'}" stroke-width="2.8"/>
       <rect x="30" y="58" width="${wSys}" height="46" rx="8" fill="${COLORS[0]}" stroke="#1A1A1A" stroke-width="1.8"/>
       <rect x="${30 + wSys}" y="58" width="${wRag}" height="46" fill="${COLORS[1]}" stroke="#1A1A1A" stroke-width="1.8"/>
       <rect x="${30 + wSys + wRag}" y="58" width="${wChat}" height="46" rx="6" fill="${over ? COLORS[4] : COLORS[2]}" stroke="#1A1A1A" stroke-width="1.8"/>
       <rect x="30" y="126" width="166" height="58" rx="10" fill="${COLORS[0]}" stroke="#1A1A1A" stroke-width="2"/><text x="113" y="150" text-anchor="middle" fill="#141414" font-size="11.5" font-weight="800">System Prompt</text><text x="113" y="170" text-anchor="middle" fill="#141414" font-size="11" font-family="Consolas,monospace">${sb.sys} tok</text>
       <rect x="216" y="126" width="166" height="58" rx="10" fill="${COLORS[1]}" stroke="#1A1A1A" stroke-width="2"/><text x="299" y="150" text-anchor="middle" fill="#141414" font-size="11.5" font-weight="800">RAG Context</text><text x="299" y="170" text-anchor="middle" fill="#141414" font-size="11" font-family="Consolas,monospace">${sb.rag} tok</text>
       <rect x="402" y="126" width="168" height="58" rx="10" fill="${over ? COLORS[4] : COLORS[2]}" stroke="#1A1A1A" stroke-width="2"/><text x="486" y="150" text-anchor="middle" fill="#141414" font-size="11.5" font-weight="800">Chat History</text><text x="486" y="170" text-anchor="middle" fill="#141414" font-size="11" font-family="Consolas,monospace">${sb.chat} tok</text>`);
  }

  if (sb.type === 'rag-hybrid') {
    const docs = sb.exactId
      ? [
          ['Runbook: ERR_4092 DB Timeout', sb.mode === 'vector' ? 54 : 96],
          ['Incident Guide: Pool Exhaustion', sb.mode === 'bm25' ? 42 : 84],
          ['Architecture: Connection Pooling', sb.mode === 'bm25' ? 35 : 77],
          ['General Retry Backoff Note', 61],
        ]
      : [
          ['Exponential Backoff + Jitter Guide', sb.mode === 'bm25' ? 62 : 95],
          ['Circuit Breakers & Bulkheads', sb.mode === 'bm25' ? 58 : 89],
          ['Timeout Budgets Across Hops', 79],
          ['Old Static Retry Script', 48],
        ];
    docs.sort((a, b) => b[1] - a[1]);
    const rows = docs.map((d, i) => {
      const y = 48 + i * 38;
      const picked = i < sb.topK;
      return `<rect x="26" y="${y}" width="548" height="30" rx="8" fill="${picked ? COLORS[i % 6] : '#FFFFFF'}" stroke="#1A1A1A" stroke-width="${picked ? 2.2 : 1.5}"/>
        <text x="40" y="${y + 19}" fill="#141414" font-size="11.5" font-weight="800">${picked ? '✓ ' : '· '}${esc(d[0])}</text>
        <rect x="410" y="${y + 8}" width="110" height="14" rx="5" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="1.4"/>
        <rect x="410" y="${y + 8}" width="${Math.round(d[1] * 1.1)}" height="14" rx="5" fill="#141414"/>
        <text x="532" y="${y + 19}" fill="#141414" font-size="10.5" font-weight="800" font-family="Consolas,monospace">${d[1]}%</text>`;
    }).join('');
    return wrapSvg('Hybrid RAG Retrieval Sandbox', `MODE: ${sb.mode.toUpperCase()} · TOP-K=${sb.topK} · QUERY: ${sb.exactId ? 'EXACT ID' : 'SEMANTIC'}`, rows);
  }

  if (sb.type === 'agent-sim') {
    const stages = ['1. Plan', '2. Tool / MCP', '3. Observe', '4. Answer'];
    const boxes = stages.map((lbl, i) => {
      const x = 24 + i * 142;
      const on = sb.step === i + 1;
      const fill = on ? (sb.errorHit || sb.guardTripped ? COLORS[4] : COLORS[2]) : COLORS[i % 6];
      return `<rect x="${x + 3}" y="69" width="124" height="62" rx="11" fill="#1A1A1A"/>
        <rect x="${x}" y="66" width="124" height="62" rx="11" fill="${fill}" stroke="#1A1A1A" stroke-width="${on ? 3 : 2}"/>
        <text x="${x + 62}" y="101" text-anchor="middle" fill="#141414" font-size="12" font-weight="800">${lbl}</text>
        ${i < 3 ? `<line x1="${x + 124}" y1="97" x2="${x + 142}" y2="97" stroke="#1A1A1A" stroke-width="2.4"/>` : ''}`;
    }).join('');
    const status = sb.guardTripped ? 'GUARDRAIL BLOCKED RISKY ACTION' : sb.errorHit ? 'TOOL 503 -> SAFE RETRY / SAGA' : sb.approved ? 'HITL CONSENT APPROVED' : `ACTIVE STEP ${sb.step}/4`;
    return wrapSvg('Agent & MCP Execution Sandbox', `${status} · TOKENS: ${sb.tokens}`,
      `${boxes}
       <rect x="24" y="150" width="552" height="44" rx="10" fill="${sb.guardTripped || sb.errorHit ? COLORS[4] : COLORS[1]}" stroke="#1A1A1A" stroke-width="2.2"/>
       <text x="300" y="177" text-anchor="middle" fill="#141414" font-size="12" font-weight="800" font-family="Consolas,monospace">${status}</text>`);
  }

  if (sb.type === 'eng-test') {
    const sec = Math.round(sb.unit * 0.05 + sb.integ * 0.8 + sb.e2e * 12);
    const conf = sb.flaky ? 58 : Math.min(99, 68 + Math.min(20, Math.round(sb.unit / 3)) + Math.min(11, sb.integ));
    return wrapSvg('Test Pyramid Visual Sandbox', `SUITE RUNTIME: ~${sec}s · CONFIDENCE: ${conf}% ${sb.flaky ? '(FLAKY!)' : ''}`,
      `<polygon points="180,46 130,90 230,90" fill="${COLORS[4]}" stroke="#1A1A1A" stroke-width="2.4"/>
       <polygon points="130,94 90,138 270,138 230,94" fill="${COLORS[2]}" stroke="#1A1A1A" stroke-width="2.4"/>
       <polygon points="90,142 50,188 310,188 270,142" fill="${COLORS[1]}" stroke="#1A1A1A" stroke-width="2.4"/>
       <text x="180" y="80" text-anchor="middle" fill="#141414" font-size="11" font-weight="800">E2E: ${sb.e2e}</text>
       <text x="180" y="122" text-anchor="middle" fill="#141414" font-size="11.5" font-weight="800">Integration: ${sb.integ}</text>
       <text x="180" y="171" text-anchor="middle" fill="#141414" font-size="12" font-weight="800">Unit Tests: ${sb.unit}</text>
       <rect x="348" y="62" width="224" height="114" rx="12" fill="${sb.flaky ? COLORS[4] : COLORS[0]}" stroke="#1A1A1A" stroke-width="2.4"/>
       <text x="460" y="96" text-anchor="middle" fill="#141414" font-size="13" font-weight="800">CI Time: ~${sec}s</text>
       <text x="460" y="124" text-anchor="middle" fill="#141414" font-size="13" font-weight="800">Confidence: ${conf}%</text>
       <text x="460" y="152" text-anchor="middle" fill="#141414" font-size="10.8" font-weight="700">${sb.flaky ? 'Fix sleep() & shared state!' : 'Fast & deterministic'}</text>`);
  }

  if (sb.type === 'eng-algo') {
    const mid = Math.floor((sb.lo + sb.hi) / 2);
    const commits = Array.from({ length: 16 }, (_, i) => {
      const c = i + 1;
      const inRange = c >= sb.lo && c <= sb.hi;
      const fill = c === mid ? COLORS[2] : inRange ? COLORS[0] : '#FFFFFF';
      return `<rect x="${24 + i * 34.5}" y="62" width="30" height="36" rx="6" fill="${fill}" stroke="#1A1A1A" stroke-width="${c === mid ? 2.6 : 1.6}"/>
        <text x="${39 + i * 34.5}" y="84" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="800" font-family="Consolas,monospace">${c}</text>`;
    }).join('');
    const logOps = Math.max(1, Math.round(Math.log2(sb.scaleN)));
    const sqOps = sb.scaleN * sb.scaleN;
    return wrapSvg('Git Bisect & Big-O Sandbox', `BISECT RANGE: #${sb.lo}..#${sb.hi} (MID #${mid}) · N=${sb.scaleN}`,
      `${commits}
       <rect x="24" y="120" width="174" height="68" rx="10" fill="${COLORS[1]}" stroke="#1A1A1A" stroke-width="2.2"/>
       <text x="111" y="148" text-anchor="middle" fill="#141414" font-size="12" font-weight="800">O(log N)</text>
       <text x="111" y="170" text-anchor="middle" fill="#141414" font-size="13" font-weight="800" font-family="Consolas,monospace">${logOps} ops</text>
       <rect x="214" y="120" width="174" height="68" rx="10" fill="${COLORS[2]}" stroke="#1A1A1A" stroke-width="2.2"/>
       <text x="301" y="148" text-anchor="middle" fill="#141414" font-size="12" font-weight="800">O(N)</text>
       <text x="301" y="170" text-anchor="middle" fill="#141414" font-size="13" font-weight="800" font-family="Consolas,monospace">${sb.scaleN.toLocaleString()} ops</text>
       <rect x="404" y="120" width="172" height="68" rx="10" fill="${COLORS[4]}" stroke="#1A1A1A" stroke-width="2.2"/>
       <text x="490" y="148" text-anchor="middle" fill="#141414" font-size="12" font-weight="800">O(N²)</text>
       <text x="490" y="170" text-anchor="middle" fill="#141414" font-size="13" font-weight="800" font-family="Consolas,monospace">${sqOps.toLocaleString()} ops</text>`);
  }

  if (sb.type === 'eng-slo') {
    return wrapSvg('Incident & SLO Error Budget Sandbox', `ACTIVE ALERTS: ${sb.alerts} · BURN RATE: ${sb.burnRate}x · BUDGET LEFT: ${sb.budgetLeft}%`,
      `<rect x="26" y="58" width="172" height="126" rx="12" fill="${sb.alerts > 5 ? COLORS[4] : COLORS[0]}" stroke="#1A1A1A" stroke-width="2.4"/>
       <text x="112" y="96" text-anchor="middle" fill="#141414" font-size="12" font-weight="800">Active Pages</text>
       <text x="112" y="138" text-anchor="middle" fill="#141414" font-size="34" font-weight="800" font-family="Consolas,monospace">${sb.alerts}</text>
       <text x="112" y="166" text-anchor="middle" fill="#141414" font-size="10.5" font-weight="700">${sb.correlated ? 'Correlated RCA' : 'Noisy Storm!'}</text>
       <rect x="218" y="58" width="356" height="126" rx="12" fill="${sb.burnRate > 5 ? COLORS[4] : COLORS[1]}" stroke="#1A1A1A" stroke-width="2.4"/>
       <text x="396" y="92" text-anchor="middle" fill="#141414" font-size="13" font-weight="800">Monthly 99.9% Error Budget Remaining</text>
       <rect x="248" y="112" width="296" height="26" rx="8" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="2"/>
       <rect x="248" y="112" width="${Math.round(sb.budgetLeft * 2.96)}" height="26" rx="8" fill="#141414"/>
       <text x="396" y="164" text-anchor="middle" fill="#141414" font-size="12" font-weight="800" font-family="Consolas,monospace">${sb.budgetLeft}% left · Burn ${sb.burnRate}x</text>`);
  }

  // eng-strategy
  const velocity = 45 + (sb.pavedRoad ? 28 : 0) + (sb.debtBudget ? 20 : 0);
  const risk = 85 - (sb.pavedRoad ? 22 : 0) - (sb.busSafe ? 28 : 0) - (sb.debtBudget ? 18 : 0);
  const bars = [
    ['Delivery Speed', velocity, COLORS[1]],
    ['Outage / Bus Risk', risk, risk > 50 ? COLORS[4] : COLORS[0]],
    ['Team Health', Math.min(98, 40 + (sb.pavedRoad ? 25 : 0) + (sb.busSafe ? 25 : 0)), COLORS[2]],
  ].map(([lbl, val, bg], i) => {
    const y = 58 + i * 48;
    return `<text x="26" y="${y + 22}" fill="#141414" font-size="12" font-weight="800">${lbl}</text>
      <rect x="180" y="${y + 4}" width="340" height="26" rx="8" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="2"/>
      <rect x="180" y="${y + 4}" width="${Math.round(val * 3.4)}" height="26" rx="8" fill="${bg}" stroke="#1A1A1A" stroke-width="2"/>
      <text x="534" y="${y + 22}" fill="#141414" font-size="12" font-weight="800" font-family="Consolas,monospace">${val}%</text>`;
  }).join('');
  return wrapSvg('Architecture & Strategy Tradeoff Sandbox', `PAVED ROAD: ${sb.pavedRoad ? 'ON' : 'OFF'} · BUS FACTOR: ${sb.busSafe ? '>=2' : '1 (RISK!)'}`, bars);
}

export function topicSandboxButtons(sb) {
  if (sb.type === 'dsa') {
    const k = sb.dsa.kind;
    const btns = [];
    if (k === 'linkedlist') {
      btns.push(['push', 'Prepend O(1)'], ['pop', 'Delete Head'], ['search', 'Reverse List'], ['reset', 'Reset']);
    } else if (k === 'graph') {
      btns.push(['push', 'Run Dijkstra'], ['pop', 'Run BFS'], ['search', 'Toggle Congestion'], ['reset', 'Reset']);
    } else if (k === 'trie') {
      btns.push(['push', 'Insert Word'], ['search', 'Prefix Search'], ['pop', 'Remove Last'], ['reset', 'Reset']);
    } else {
      btns.push(['push', k === 'stack' ? 'Push' : k === 'queue' ? 'Enqueue' : k === 'hashmap' ? 'Put Key' : 'Insert']);
      if (k !== 'bst') btns.push(['pop', k === 'stack' ? 'Pop' : k === 'queue' ? 'Dequeue' : k === 'heap' ? 'Extract Min' : 'Remove']);
      if (['array', 'hashmap', 'bst'].includes(k)) btns.push(['search', k === 'hashmap' ? 'Get' : 'Search']);
      btns.push(['reset', 'Reset']);
    }
    return {
      hasInput: !['graph'].includes(k),
      placeholder: k === 'hashmap' ? 'Key (e.g. tim, api)' : k === 'trie' ? 'Word / prefix (e.g. api, ap)' : 'Number 1–99 (blank = random)',
      buttons: btns,
    };
  }
  const map = {
    'sql-join': [['INNER', 'INNER JOIN'], ['LEFT', 'LEFT JOIN'], ['RIGHT', 'RIGHT JOIN'], ['FULL', 'FULL OUTER'], ['toggle', 'Toggle Orphan Row']],
    'sql-storage': [['write', 'Write Key'], ['compact', 'Compact SSTables'], ['toggle-index', 'Toggle Index'], ['toggle-iso', 'Toggle MVCC Isolation']],
    'net-handshake': [['send', 'Send Request'], ['cache', 'Toggle DNS/0-RTT Cache'], ['loss', 'Toggle Packet Loss']],
    'sec-auth': [['valid', 'Valid Token'], ['sqli', 'Test SQLi / Injection'], ['expired', 'Expired JWT'], ['tenant', 'Cross-Tenant Probe'], ['guard', 'Toggle Guard']],
    'cache-lru': [['A', 'Get A'], ['B', 'Get B'], ['C', 'Get C'], ['D', 'Get D'], ['E', 'Get E'], ['flush', 'Flush']],
    'cluster-lb': [['burst', 'Send +5 Req'], ['fail', 'Toggle Node B Down'], ['strategy', 'Switch Strategy'], ['drain', 'Drain Queue']],
    'devops-rollout': [['canary', 'Shift Canary +30%'], ['kill', 'Kill Pod (Auto-Heal)'], ['spike', 'Inject 5xx Rollback'], ['reset', 'Reset']],
    'llm-tokens': [['add-rag', '+1.2k RAG'], ['add-turn', '+900 Chat'], ['compact', 'Compact Checkpoint'], ['json', 'Toggle JSON Mode']],
    'rag-hybrid': [['bm25', 'BM25 Only'], ['vector', 'Vector Only'], ['hybrid', 'Hybrid RRF'], ['topk', 'Cycle Top-K'], ['exact', 'Toggle Exact ID Query']],
    'agent-sim': [['step', 'Step Next Turn'], ['approve', 'Approve Tool'], ['err', 'Inject Tool 503'], ['guard', 'Trigger Guardrail'], ['reset', 'Reset']],
    'eng-test': [['unit', '+10 Unit Tests'], ['e2e', '+4 E2E Tests'], ['flaky', 'Toggle Flaky sleep()'], ['reset', 'Reset']],
    'eng-algo': [['good', 'Bisect: Mid Good'], ['bad', 'Bisect: Mid Bad'], ['scale', 'Scale N (10→1k)'], ['reset', 'Reset']],
    'eng-slo': [['storm', 'Inject Alert Storm'], ['correlate', 'Correlate Alerts'], ['mitigate', 'Mitigate / Rollback'], ['reset', 'Reset']],
    'eng-strategy': [['paved', 'Toggle Paved Road'], ['bus', 'Toggle Bus Factor >= 2'], ['debt', 'Toggle 20% Debt Budget']],
  };
  return { hasInput: false, placeholder: '', buttons: map[sb.type] || [['reset', 'Reset']] };
}
