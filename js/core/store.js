// Laden, aanvullen en bewaren van de spelstate in localStorage.
import { THEMES, defaultThemeFor, DEFAULT_ACTIONS, DEFAULT_JOKERS, SLOT_JOKER_TEXT, LEGACY_SLOT_JOKER_TEXTS, LEGACY_DEFAULT_JOKERS_V1, LEGACY_DEFAULT_JOKERS_V2, LEGACY_DEFAULT_JOKERS_V3, LEGACY_DEFAULT_ACTIONS_V1, LEGACY_DEFAULT_ACTIONS_V2, LEGACY_DEFAULT_ACTIONS_V3 } from '../data/defaults.js';

const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));

export const STORAGE_KEY = 'dds_state_v1';
const SCREENS = ['landing', 'setup', 'game'];

export function defaultState(today = new Date()) {
  return {
    version: 1,
    players: [],
    actions: DEFAULT_ACTIONS.map(a => ({ ...a, ...(a.rounds ? { rounds: a.rounds.slice() } : {}) })),
    jokers: DEFAULT_JOKERS.slice(),
    namedJokers: true,
    round: 1,
    sound: { effects: true, volume: 0.8 },
    timer: { enabled: false, minutes: 20, seconds: 0, hidden: false },
    screen: 'landing',
    theme: defaultThemeFor(today),
    themeChosen: false, // true zodra iemand zelf een thema kiest; anders volgt het thema de datum
  };
}

/** Zet het spel helemaal terug (spelers, ronde, regels, zandloper); alleen de geluidsinstelling blijft. */
export function resetState(state) {
  const fresh = defaultState();
  const sound = { ...state.sound };
  const themeChosen = !!state.themeChosen;
  const theme = themeChosen && state.theme ? state.theme : fresh.theme;
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, fresh, { sound, theme, themeChosen, screen: 'setup' });
  return state;
}

export function safeLocalStorage() {
  try {
    const ls = window.localStorage;
    const probe = '__dds_probe__';
    ls.setItem(probe, '1'); ls.removeItem(probe);
    return ls;
  } catch { return null; }
}

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const isNonEmptyStr = v => typeof v === 'string' && v.trim() !== '';

function cleanPlayers(v) {
  if (!Array.isArray(v)) return null;
  return v.filter(p => isObj(p) && isNonEmptyStr(p.name)).map((p, i) => ({
    id: isNonEmptyStr(p.id) ? p.id : 'p_' + i + '_' + Math.random().toString(36).slice(2, 7),
    name: p.name.trim(),
    color: typeof p.color === 'string' ? p.color : null,
    mark: !!p.mark,
  }));
}
function cleanActions(v) {
  if (!Array.isArray(v)) return null;
  const out = v.filter(a => isObj(a) && isNonEmptyStr(a.face)).map(a => {
    const o = { face: a.face };
    if (isNonEmptyStr(a.sub)) o.sub = a.sub;
    if (isNonEmptyStr(a.verb)) o.verb = a.verb;
    if (Array.isArray(a.rounds)) {
      const r = [...new Set(a.rounds.filter(n => n === 1 || n === 2 || n === 3))].sort();
      if (r.length) o.rounds = r;
    }
    return o;
  });
  const faces = out.map(a => a.face);
  if ([LEGACY_DEFAULT_ACTIONS_V1, LEGACY_DEFAULT_ACTIONS_V2, LEGACY_DEFAULT_ACTIONS_V3].some(v => sameSet(faces, v.map(a => a.face))))
    return DEFAULT_ACTIONS.map(a => ({ ...a, ...(a.rounds ? { rounds: a.rounds.slice() } : {}) })); // nooit aangepast
  return out.length ? out : null;
}
function cleanJokers(v) {
  if (!Array.isArray(v)) return null;
  const out = v.filter(isNonEmptyStr).map(j => LEGACY_SLOT_JOKER_TEXTS.includes(j) ? SLOT_JOKER_TEXT : j);
  if ([LEGACY_DEFAULT_JOKERS_V1, LEGACY_DEFAULT_JOKERS_V2, LEGACY_DEFAULT_JOKERS_V3].some(v => sameSet(out, v))) return DEFAULT_JOKERS.slice(); // nooit aangepast: nieuwe standaard
  return out.length ? out : null;
}

function merge(raw, today) {
  const d = defaultState(today);
  if (!isObj(raw)) return d;
  const players = cleanPlayers(raw.players);
  if (players) d.players = players;
  const actions = cleanActions(raw.actions);
  if (actions) d.actions = actions;
  const jokers = cleanJokers(raw.jokers);
  if (jokers) d.jokers = jokers;
  if (typeof raw.namedJokers === 'boolean') d.namedJokers = raw.namedJokers;
  if ([1, 2, 3].includes(raw.round)) d.round = raw.round;
  if (isObj(raw.sound)) {
    if (typeof raw.sound.effects === 'boolean') d.sound.effects = raw.sound.effects;
    if (typeof raw.sound.volume === 'number' && raw.sound.volume >= 0 && raw.sound.volume <= 1) d.sound.volume = raw.sound.volume;
  }
  if (isObj(raw.timer)) {
    if (typeof raw.timer.enabled === 'boolean') d.timer.enabled = raw.timer.enabled;
    if (typeof raw.timer.hidden === 'boolean') d.timer.hidden = raw.timer.hidden;
    if (Number.isInteger(raw.timer.minutes) && raw.timer.minutes >= 0 && raw.timer.minutes <= 120) d.timer.minutes = raw.timer.minutes;
    if (Number.isInteger(raw.timer.seconds) && raw.timer.seconds >= 0 && raw.timer.seconds <= 59) d.timer.seconds = raw.timer.seconds;
    if (d.timer.minutes === 0 && d.timer.seconds === 0) d.timer.minutes = 20;
  }
  if (SCREENS.includes(raw.screen)) d.screen = raw.screen;
  // een zelf gekozen thema, of het thema van een spel dat nog bezig is, blijft staan
  const validTheme = THEMES.some(t => t.id === raw.theme && t.available);
  if (validTheme && raw.themeChosen === true) { d.theme = raw.theme; d.themeChosen = true; }
  else if (validTheme && d.screen === 'game') d.theme = raw.theme;
  return d;
}

export function loadState(storage = safeLocalStorage(), today = new Date()) {
  if (!storage) return defaultState(today);
  try {
    const txt = storage.getItem(STORAGE_KEY);
    if (!txt) return defaultState(today);
    return merge(JSON.parse(txt), today);
  } catch { return defaultState(today); }
}

export function saveState(state, storage = safeLocalStorage()) {
  if (!storage) return false;
  try { storage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; }
  catch { return false; }
}
