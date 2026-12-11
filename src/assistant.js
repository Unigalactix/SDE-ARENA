import { ATLAS_CONCEPTS } from './atlas.js';
import { ENG_ARCHITECTURE, GLOSSARY, LESSONS, LEVELS } from './content.js';
import { getHint, levelFor, nextLevelFor, ticketFinished, ticketInfo } from './engine.js';

const escape = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export const QUICK_QUESTIONS = [
  'Visual DSA Sandbox',
  'Explain RAG & AI Agents',
  'Explain SQL Joins & Indexes',
  'Explain Kafka & System Design',
  'How do I get promoted?',
  'Free SDE Resources',
];

const ATLAS_KEYWORDS = [
  ['dsa-array', /\b(array|sliding window|two pointer)\b/],
  ['dsa-linked-list', /\b(linked list|lru cache)\b/],
  ['dsa-stack-queue', /\b(stack|queue|deque|lifo|fifo)\b/],
  ['dsa-hashmap', /\b(hash ?map|hash ?table|collision)\b/],
  ['dsa-trees', /\b(bst|binary tree|avl|red-black|traversal)\b/],
  ['dsa-heap', /\b(heap|priority queue|top-k)\b/],
  ['dsa-graph', /\b(graph|dijkstra|topo sort|union-find|bfs|dfs)\b/],
  ['dsa-trie-bloom', /\b(trie|prefix tree|bloom filter)\b/],
  ['sd-lb-chash', /\b(load balanc\w*|consistent hash\w*|cdn)\b/],
  ['sd-caching', /\b(cache-aside|redis|eviction|stampede)\b/],
  ['sd-sharding-cap', /\b(shard\w*|replicat\w*|cap theorem|pacelc)\b/],
  ['sd-event-kafka', /\b(kafka|outbox|event-driven|pub\/sub|dlq)\b/],
  ['sd-resilience', /\b(rate limit\w*|token bucket|circuit breaker)\b/],
  ['sd-microservices', /\b(microservice\w*|saga|api gateway|idempoten\w*)\b/],
  ['dm-normalization', /\b(normaliz\w*|3nf|erd|foreign key)\b/],
  ['dm-star-schema', /\b(star schema|snowflake|olap|dimensional|scd)\b/],
  ['dm-nosql', /\b(nosql|dynamodb|mongodb|cassandra|wide-column)\b/],
  ['dm-btree-lsm', /\b(lsm|b\+ ?tree|storage engine|wal|sstable)\b/],
  ['sql-joins', /\b(sql join\w*|left join|inner join|anti-join)\b/],
  ['sql-windows', /\b(window function\w*|cte|dense_rank|row_number)\b/],
  ['sql-indexes', /\b(composite index|leftmost prefix|sargable|explain analyze)\b/],
  ['sql-acid', /\b(acid|mvcc|isolation level\w*|deadlock|write skew)\b/],
  ['proto-tcp-tls', /\b(tcp|tls|handshake|udp)\b/],
  ['proto-http-dns', /\b(http\/?[123]|quic|dns)\b/],
  ['proto-api', /\b(rest|graphql|grpc|protobuf|websocket\w*|sse)\b/],
  ['proto-oauth-jwt', /\b(oauth|oidc|pkce|jwt|mtls)\b/],
  ['devops-cicd', /\b(ci\/cd|canary|blue-green|dora)\b/],
  ['devops-k8s', /\b(kubernetes|k8s|container\w*|docker|kubelet|pod)\b/],
  ['devops-iac-gitops', /\b(terraform|bicep|iac|gitops|argocd)\b/],
  ['devops-observability', /\b(observability|opentelemetry|otel|tracing|slo)\b/],
  ['ai-transformer', /\b(transformer\w*|attention|tokeniz\w*|embedding\w*|llm)\b/],
  ['ai-rag', /\b(rag|vector db|vector database|hnsw|bm25|rerank\w*)\b/],
  ['ai-agents-mcp', /\b(ai agent\w*|mcp|tool calling|prompt injection)\b/],
  ['ai-evals-ops', /\b(eval\w*|fine-tun\w*|lora|dpo|kv cache|quantiz\w*)\b/],
  ['sec-owasp', /\b(owasp|idor|xss|csrf|ssrf|zero trust)\b/],
  ['sec-concurrency', /\b(concurren\w*|event loop|mutex|race condition|thread\w*)\b/],
  ['sec-clean-arch', /\b(clean arch\w*|hexagonal|solid|design pattern\w*)\b/],
];

export function askAssistant(game, selectedTicketId, currentView, rawQuestion) {
  const q = String(rawQuestion || '').trim();
  const lower = q.toLowerCase();
  const item = game.tickets.find(t => t.id === selectedTicketId) || game.tickets.find(t => !ticketFinished(t));
  const info = item ? ticketInfo(item) : null;

  if (game.phase === 'ready' && (!lower || /^next$|^start$|^begin$|^help$|^stuck$/.test(lower))) {
    return {
      answer: `Day ${game.day} is ready in the **${levelFor(game.xp).office}**! Click **Start workday** in the top HUD, or jump straight into the **Visual Concept Atlas** & **Interactive DSA Sandbox** inside SDE Academy.`,
      actions: [
        { label: 'Open Visual Concept Atlas', material: { tab: 'atlas', atlasDomain: 'all' } },
        { label: 'Interactive DSA Sandbox', material: { tab: 'sandbox' } },
        { label: 'Workday Briefing', action: 'briefing' },
      ],
    };
  }

  if (game.phase === 'ended' && /next|start|day|do|help/.test(lower)) {
    return {
      answer: `Day ${game.day} is complete! Review your **Daily Recap** for tickets shipped and concepts mastered, then start Day ${game.day + 1}.`,
      actions: [{ label: 'Open Daily Recap', action: 'summary' }],
    };
  }

  if (/plain english|simple|eli5|beginner|analog/.test(lower) && item && info) {
    return {
      answer: `**In plain English (${item.id} — ${info.t}):** ${info.analogy} **Key concept (${info.conceptTerm}):** ${info.conceptLesson}`,
      actions: [{ label: 'Open Sprint Board', view: 'board' }, { label: 'Open Visual Concept Atlas', material: { tab: 'atlas', atlasDomain: 'all' } }],
    };
  }

  if (/sandbox|visual dsa|interactive dsa|playground/.test(lower)) {
    return {
      answer: 'Open the **Interactive DSA Visual Sandbox** to step through live **Arrays, Stacks, Queues, Hash Maps, Binary Search Trees, and Min-Heaps** with real-time SVG pointers and buckets!',
      actions: [
        { label: 'Launch DSA Visual Sandbox', material: { tab: 'sandbox' } },
        { label: 'Browse All 8 DSA Visual Guides', material: { tab: 'atlas', atlasDomain: 'dsa' } },
      ],
    };
  }

  if (/free resource|roadmap|book|course|learn all/.test(lower)) {
    return {
      answer: 'Every single concept in SDE ARENA links to **100% free, zero-paywall references** (VisuAlgo, System Design Primer, Use The Index Luke, PostgreSQL Docs, High Performance Browser Networking, Kubernetes Docs, OWASP, Hugging Face Free LLM/Agent Courses, and roadmap.sh).',
      actions: [
        { label: 'Open Free Resource Library', material: { tab: 'resources' } },
        { label: 'Open Visual Concept Atlas', material: { tab: 'atlas', atlasDomain: 'all' } },
      ],
    };
  }

  if (/\b(promot\w*|xp|rank|level|office|unlock)\b/.test(lower)) {
    const lv = levelFor(game.xp);
    const next = nextLevelFor(game.xp);
    if (!next) {
      return {
        answer: `You reached **Principal SDE** (${game.xp} XP) in the **${lv.office}**! Keep mastering visual concepts, quizzes, and badges to sharpen every skill.`,
        actions: [{ label: 'Open Career Profile', view: 'profile' }],
      };
    }
    const gap = next.xp - game.xp;
    return {
      answer: `You are **${lv.name}** (${game.xp} XP in ${lv.office}). You need **${gap} more XP** to unlock **${next.name}** (${next.office}). Best XP sources: strong ticket calls (**+20 XP** + **+3 XP** ship), live alerts (**+20–25 XP**), Trade-Off Lab (**+15 XP**), Code Reviews (**+15 XP**), Shadow Checks (**+15 XP**), Academy Quizzes (**+10 XP**), and Concept Atlas guides (**+5 XP** each).`,
      actions: [{ label: 'Open Career Profile', view: 'profile' }, { label: 'Concept Atlas (+5 XP each)', material: { tab: 'atlas', atlasDomain: 'all' } }],
    };
  }

  if (/event|alert|sev|outage|urgent/.test(lower)) {
    if (game.activeEvent) {
      const left = Math.max(0, game.activeEvent.deadline - game.tick);
      return {
        answer: `**Live Alert:** ${game.activeEvent.t} (${left}m left). Click the pulsing alert pill at the top or open Station Hub to respond fast for **+20–25 bonus XP**!`,
        actions: [{ label: 'Handle Alert Now', action: 'open-event' }],
      };
    }
    return {
      answer: 'No live alert right now! Sudden events (Sev-2/Sev-1 outages, broken main builds, urgent VP pings, blocked teammates) arrive dynamically during your workday.',
      actions: [{ label: 'Open Station Hub', view: 'stations' }],
    };
  }

  // Match any of the 33 Visual Concept Atlas deep dives!
  for (const [conceptId, rx] of ATLAS_KEYWORDS) {
    if (rx.test(lower)) {
      const c = ATLAS_CONCEPTS.find(entry => entry.id === conceptId);
      if (c) {
        return {
          answer: `**${c.title}** (${c.domain.toUpperCase()}): ${c.summary} **Analogy:** ${c.analogy}`,
          actions: [
            { label: `Open Visual Diagram: ${c.title}`, material: { tab: 'atlas', atlasDomain: c.domain, atlasId: c.id } },
            ...(c.domain === 'dsa' ? [{ label: 'Try Live DSA Sandbox', material: { tab: 'sandbox' } }] : []),
            { label: 'Free References', material: { tab: 'resources' } },
          ],
        };
      }
    }
  }

  if (/stack|architect|layer|blueprint|ladder|career/.test(lower)) {
    return {
      answer: 'The **6-Layer Engineering Stack** maps your entire climb: **L1 Quality (SDET)** -> **L2 Delivery (SDE I)** -> **L3 Data & APIs (SDE II)** -> **L4 Reliability (Senior)** -> **L5 Paved Roads (Staff)** -> **L6 Strategy (Principal)**.',
      actions: [
        { label: 'Explore 6-Layer Stack', material: { tab: 'architecture', archLayer: 'quality' } },
        { label: 'Open Visual Concept Atlas', material: { tab: 'atlas', atlasDomain: 'all' } },
      ],
    };
  }

  if (/explain|what is|define|glossary|concept|flaky|rfc|strangler|backoff|index|n\+1|bus factor|tco|paved/.test(lower)) {
    const termMatch = GLOSSARY.find(g => lower.includes(g.term.toLowerCase()) || lower.includes(g.term.toLowerCase().split(' ')[0]));
    if (termMatch) {
      return {
        answer: `**${termMatch.term} (${termMatch.short})** [${termMatch.category}]: ${termMatch.detail}`,
        actions: [{ label: `View "${termMatch.term}" in Glossary`, material: { tab: 'glossary', glossaryQuery: termMatch.term } }],
      };
    }
    const lessonMatch = LESSONS.find(l => lower.includes(l.category.toLowerCase()) || lower.includes(l.t.toLowerCase().split(' ')[0]));
    if (lessonMatch) {
      return {
        answer: `**${lessonMatch.t}** (${LEVELS[lessonMatch.lv].name}): ${lessonMatch.b}`,
        actions: [{ label: `Open Lesson (+5 XP)`, material: { tab: 'lessons', lessonId: lessonMatch.id } }],
      };
    }
    if (info) {
      return {
        answer: `**${item.id} teaches ${info.conceptTerm}:** ${info.conceptLesson}`,
        actions: [{ label: 'Browse 80-Term Glossary', material: { tab: 'glossary', glossaryQuery: info.conceptTerm } }],
      };
    }
  }

  if (/code|cli|terminal|review|git/.test(lower)) {
    return {
      answer: 'Open **Code & CLI Lab** to run simulated engineering commands (`npm test`, `git bisect`, `explain query`, `kubectl get pods`, `atlas rag`) and review 6 real-world code snippets for +15 XP each.',
      actions: [{ label: 'Open Code & CLI Lab', view: 'code' }],
    };
  }

  const hint = getHint(game, item?.id);
  const actions = [];
  if (game.activeEvent) actions.push({ label: 'Handle Live Alert', action: 'open-event' });
  else if (item && !ticketFinished(item)) actions.push({ label: `Work ${item.id} on Board`, view: 'board' });
  actions.push({ label: 'Open Visual Concept Atlas', material: { tab: 'atlas', atlasDomain: 'all' } });
  if (currentView !== 'shadow') actions.push({ label: 'Watch Shadow Mode', view: 'shadow' });

  const layer = ENG_ARCHITECTURE[levelFor(game.xp).id] || ENG_ARCHITECTURE[0];
  return {
    answer: `**Live Next Step (${levelFor(game.xp).name} · Day ${game.day}):** ${hint} *(Current focus: ${layer.title})*`,
    actions,
  };
}

function formatAnswer(text) {
  return escape(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code>$1</code>');
}

export function assistantMarkup(state, icon) {
  if (!state.open) {
    return `<button class="assistant-fab" data-action="assistant-toggle" aria-label="Open Live SDE Mentor">
      ${icon('bulb')}
      <span>Ask SDE Mentor</span>
      <span class="fab-dot"></span>
    </button>`;
  }
  return `<section class="assistant-panel" role="region" aria-label="Live SDE Engineering Mentor">
    <div class="assistant-head">
      <div>
        <span class="eyebrow"><span class="tiny-dot"></span> LIVE SDE MENTOR</span>
        <h3>Career &amp; engineering guide</h3>
      </div>
      <button class="icon-btn" data-action="assistant-toggle" aria-label="Close Live SDE Mentor">${icon('close')}</button>
    </div>

    <div class="assistant-messages" id="assistant-scroll">
      ${state.messages.map(msg => `<div class="chat-msg ${msg.role}">
        <p>${formatAnswer(msg.text)}</p>
        ${msg.actions?.length ? `<div class="chat-actions">${msg.actions.map(act =>
          act.material ? `<button class="chat-act-btn" data-material='${escape(JSON.stringify(act.material))}'>${escape(act.label)} →</button>`
            : act.view ? `<button class="chat-act-btn" data-view="${act.view}">${escape(act.label)} →</button>`
              : `<button class="chat-act-btn" data-action="${act.action}">${escape(act.label)} →</button>`
        ).join('')}</div>` : ''}
      </div>`).join('')}
    </div>

    <div class="assistant-chips">
      ${QUICK_QUESTIONS.map(q => `<button type="button" class="assistant-chip" data-assistant-q="${escape(q)}">${escape(q)}</button>`).join('')}
    </div>

    <form id="assistant-form" class="assistant-form" autocomplete="off">
      <label class="sr-only" for="assistant-input">Ask the SDE Mentor</label>
      <input id="assistant-input" type="text" placeholder="Ask about tickets, concepts, promotions, or architecture...">
      <button type="submit" class="btn primary">Ask</button>
    </form>
  </section>`;
}
