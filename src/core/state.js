/* Pure game state, persistence (backward-compatible with sde-arena-save-v2),
   level progression, concept mastery, and Academy tracking. */

import { LEGACY_LESSON_IDS, lessonById, LESSONS } from '../data/curriculum.js';
import { ACHIEVEMENTS, CONCEPTS, LEVELS, TICKETS } from '../data/office-data.js';

export const SAVE_KEY = 'sde-arena-save-v2';

export function freshState() {
  return {
    day: 1,
    mins: 9 * 60,
    xp: 0,
    rep: 70,
    closed: 0,
    todayClosed: 0,
    todayXp: 0,
    queue: [],
    won: false,
    persona: 'tim', // 'tim' | 'dale'
    usedReception: false,
    usedHelp: false,
    usedDesign: false,
    usedServer: false,
    usedManager: false,
    codeDone: [],
    termDone: [],
    badges: [],
    promos: 0,
    muted: false,
    tutorialDone: false,
    tutorialStep: 0,
    stats: { eventsResolved: 0, helpTotal: 0, coffeeDays: 0, lessonsRead: [], quizDone: [], quizCorrect: 0 },
    concepts: [],
    learnedToday: [],
    dayMistakes: 0,
    dayTickets: 0,
    propsUsed: {},
    interviewSeen: 0,
    repHistory: [],
    academyDone: [],
    academyQuiz: [],
    academyLast: null,
    academyNarrate: false,
    academySpeed: 1,
    lessonsToday: [],
  };
}

export function levelIdxFor(xp) {
  let i = 0;
  LEVELS.forEach((L, j) => { if (xp >= L.xp) i = j; });
  return i;
}

export function shuffle(arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function buildQueue(state) {
  const lv = levelIdxFor(state.xp);
  let pool = TICKETS.filter(t => t.lv === lv);
  if (lv > 0) pool = pool.concat(TICKETS.filter(t => t.lv === lv - 1).slice(0, 1));
  state.queue = shuffle(pool);
  return state.queue;
}

export function migrateAndHydrate(rawJson) {
  const parsed = JSON.parse(rawJson);
  const base = freshState();
  const s = Object.assign(base, parsed);
  s.stats = Object.assign(freshState().stats, parsed.stats || {});
  s.propsUsed = parsed.propsUsed || {};
  if (!['tim', 'dale'].includes(s.persona)) s.persona = 'tim';
  if (!Array.isArray(s.academyDone)) s.academyDone = [];
  if (!Array.isArray(s.academyQuiz)) s.academyQuiz = [];
  if (!Array.isArray(s.lessonsToday)) s.lessonsToday = [];
  (s.stats.lessonsRead || []).forEach(idx => {
    const id = LEGACY_LESSON_IDS[idx];
    if (id && !s.academyDone.includes(id)) s.academyDone.push(id);
  });
  (s.stats.quizDone || []).forEach(idx => {
    const id = LEGACY_LESSON_IDS[idx];
    if (id && !s.academyQuiz.includes(id)) s.academyQuiz.push(id);
  });
  if (!Array.isArray(s.queue) || !s.queue.length) buildQueue(s);
  return s;
}

export function saveState(state) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch { /* ignore storage quota errors */ }
}

export function loadState() {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return { state: migrateAndHydrate(raw), hadSave: true };
    }
  } catch { /* fall through to fresh state */ }
  const state = freshState();
  buildQueue(state);
  return { state, hadSave: false };
}

export function fmtTime(mins) {
  const h = Math.floor(mins / 60);
  const m = Math.floor(mins % 60);
  const ap = h >= 12 ? 'PM' : 'AM';
  let hh = h % 12;
  if (hh === 0) hh = 12;
  return `${hh}:${String(m).padStart(2, '0')} ${ap}`;
}

export function timeCost(xp) {
  return xp >= 20 ? 30 : xp >= 8 ? 45 : 60;
}

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function academyDoneCount(state) {
  return (state.academyDone || []).filter(id => lessonById(id)).length;
}

export function academyModuleProgress(state, moduleId) {
  const ls = LESSONS.filter(l => l.module === moduleId);
  return { done: ls.filter(l => (state.academyDone || []).includes(l.id)).length, total: ls.length };
}

export function awardBadge(state, id) {
  if (state.badges.includes(id)) return null;
  state.badges.push(id);
  return ACHIEVEMENTS.find(a => a.id === id) || null;
}

export function recordConcept(state, term) {
  if (!term) return null;
  if (!state.concepts.includes(term)) state.concepts.push(term);
  if (!state.learnedToday.includes(term)) state.learnedToday.push(term);
  if (state.concepts.length >= 10) return awardBadge(state, 'scholar');
  return null;
}

export function completeAcademyLesson(state, lessonId) {
  const lesson = lessonById(lessonId);
  if (!lesson) return { fresh: false, xp: 0, promoted: false, badges: [] };
  const before = levelIdxFor(state.xp);
  const badges = [];
  let fresh = false;
  if (!state.academyDone.includes(lesson.id)) {
    state.academyDone.push(lesson.id);
    if (!state.lessonsToday.includes(lesson.t)) state.lessonsToday.push(lesson.t);
    state.xp += 5;
    state.todayXp += 5;
    fresh = true;
    const b1 = recordConcept(state, lesson.concept);
    if (b1) badges.push(b1);
    const cnt = academyDoneCount(state);
    if (cnt >= 5) { const b = awardBadge(state, 'bookworm'); if (b) badges.push(b); }
    if (cnt >= 10) { const b = awardBadge(state, 'diagram_reader'); if (b) badges.push(b); }
    if (cnt >= 25) { const b = awardBadge(state, 'systems_thinker'); if (b) badges.push(b); }
  }
  return { fresh, xp: fresh ? 5 : 0, promoted: levelIdxFor(state.xp) > before, badges };
}

export function passAcademyQuiz(state, lessonId) {
  const lesson = lessonById(lessonId);
  if (!lesson) return { fresh: false, xp: 0, promoted: false, badges: [] };
  const before = levelIdxFor(state.xp);
  const badges = [];
  let fresh = false;
  if (!state.academyQuiz.includes(lesson.id)) {
    state.academyQuiz.push(lesson.id);
    state.stats.quizCorrect = (state.stats.quizCorrect || 0) + 1;
    state.xp += 5;
    state.todayXp += 5;
    fresh = true;
    if (state.stats.quizCorrect >= 5) {
      const b = awardBadge(state, 'quiz_ace');
      if (b) badges.push(b);
    }
  }
  return { fresh, xp: fresh ? 5 : 0, promoted: levelIdxFor(state.xp) > before, badges };
}

export function conceptOf(title) {
  return CONCEPTS[title] || null;
}
