import { ENG_ARCHITECTURE, GLOSSARY, LESSONS, LEVELS } from './content.js';
import { getHint, levelFor, nextLevelFor, ticketFinished, ticketInfo } from './engine.js';

const escape = text => String(text).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export const QUICK_QUESTIONS = [
  'What is my next step?',
  'Explain in plain English',
  'How do I get promoted?',
  'Explain flaky tests or RFCs',
  'Show engineering stack',
];

export function askAssistant(game, selectedTicketId, currentView, rawQuestion) {
  const q = String(rawQuestion || '').trim();
  const lower = q.toLowerCase();
  const item = game.tickets.find(t => t.id === selectedTicketId) || game.tickets.find(t => !ticketFinished(t));
  const info = item ? ticketInfo(item) : null;

  if (game.phase === 'ready' && (!lower || /next|start|begin|help|stuck/.test(lower))) {
    return {
      answer: `Day ${game.day} is ready in the **${levelFor(game.xp).office}**! Click **Start workday** in the top HUD to open your sprint board, or launch the **Onboarding Tour** / **Shadow Mode** first.`,
      actions: [{ label: 'Workday Briefing', action: 'briefing' }, { label: 'Open Shadow Mode', view: 'shadow' }],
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
      actions: [{ label: 'Open Sprint Board', view: 'board' }, { label: 'Open SDE Academy', view: 'academy' }],
    };
  }

  if (/stack|architect|layer|blueprint|ladder|career/.test(lower) && !/promot|xp|how much/.test(lower)) {
    return {
      answer: 'The **6-Layer Engineering Stack** maps your entire climb: **L1 Quality (SDET)** -> **L2 Delivery (SDE I)** -> **L3 Data & APIs (SDE II)** -> **L4 Reliability (Senior)** -> **L5 Paved Roads (Staff)** -> **L6 Strategy (Principal)**.',
      actions: [
        { label: 'Explore 6-Layer Stack', material: { tab: 'architecture', archLayer: 'quality' } },
        { label: 'View Career Profile', view: 'profile' },
      ],
    };
  }

  if (/\b(promot\w*|xp|rank|level|office|unlock)\b/.test(lower)) {
    const lv = levelFor(game.xp);
    const next = nextLevelFor(game.xp);
    if (!next) {
      return {
        answer: `You reached **Principal SDE** (${game.xp} XP) in the **${lv.office}**! Keep mastering concepts, badges, and quizzes to sharpen every skill.`,
        actions: [{ label: 'Open Career Profile', view: 'profile' }],
      };
    }
    const gap = next.xp - game.xp;
    return {
      answer: `You are **${lv.name}** (${game.xp} XP in ${lv.office}). You need **${gap} more XP** to unlock **${next.name}** (${next.office}). Best XP sources: strong ticket calls (**+20 XP** + **+3 XP** ship), live alerts (**+20–25 XP**), Trade-Off Lab (**+15 XP**), Code Reviews (**+15 XP**), Shadow Checks (**+15 XP**), and Academy Quizzes (**+10 XP**).`,
      actions: [{ label: 'Open Career Profile', view: 'profile' }, { label: 'Trade-Off Lab (+15 XP)', view: 'tradeoff' }],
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
        actions: [{ label: 'Browse 40-Term Glossary', material: { tab: 'glossary', glossaryQuery: info.conceptTerm } }],
      };
    }
  }

  if (/code|cli|terminal|review|git|sql|explain/.test(lower)) {
    return {
      answer: 'Open **Code & CLI Lab** to run simulated engineering commands (`npm test`, `git bisect`, `explain query`, `kubectl get pods`, `feature-flag status`) and review 6 real-world code snippets for +15 XP each.',
      actions: [{ label: 'Open Code & CLI Lab', view: 'code' }],
    };
  }

  const hint = getHint(game, item?.id);
  const actions = [];
  if (game.activeEvent) actions.push({ label: 'Handle Live Alert', action: 'open-event' });
  else if (item && !ticketFinished(item)) actions.push({ label: `Work ${item.id} on Board`, view: 'board' });
  if (currentView !== 'academy') actions.push({ label: 'Open SDE Academy', view: 'academy' });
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
