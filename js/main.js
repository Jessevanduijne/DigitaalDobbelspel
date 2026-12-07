// Opstarten en schermen wisselen.
import { loadState, saveState, resetState } from './core/store.js';
import { LIMITS, themeMusic } from './data/defaults.js';
import { setEnabled, setVolume } from './core/sound.js';
import { mountLanding } from './ui/landing.js';
import { mountSetup } from './ui/setup.js';
import { mountGame } from './ui/game.js';
import { openRulebook } from './ui/rulebook.js';
import { createClipStore, createClipPlayer } from './core/clips.js';

const SCREENS = ['landing', 'setup', 'game'];

const state = loadState();
setEnabled(state.sound.effects);
setVolume(state.sound.volume);

export const ctx = {
  state,
  showScreen,
  save() { saveState(state); },
  clipStore: null,
  clips: null,
  openRulebook: tab => openRulebook(ctx, tab),
};
// Alles wissen en opnieuw beginnen (vanuit het spelregelboekje)
ctx.resetAll = async () => {
  ctx.clips?.stop?.(0.3);
  try { await ctx.clipStore?.clear?.(); await ctx.clips?.refresh?.(); } catch (e) { console.warn(e); }
  ctx.hourglassCountdown?.pause?.();
  ctx.hourglassCountdown = null;
  resetState(state);
  ctx.save();
  ctx.setupFrom = 'landing';
  showScreen('setup');
};
ctx.clipStore = createClipStore();
ctx.clips = createClipPlayer(ctx.clipStore, { getDefaults: () => themeMusic(state.theme) });
ctx.clips.refresh().catch(() => {});

const mounts = {
  landing: mountLanding,
  setup: mountSetup,
  game: mountGame,
};

let cleanup = null;

export function showScreen(name) {
  if (!SCREENS.includes(name)) name = 'landing';
  if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { console.error(e); } }
  cleanup = null;
  for (const s of SCREENS) document.getElementById('screen-' + s).hidden = s !== name;
  state.screen = name;
  ctx.save();
  const root = document.getElementById('screen-' + name);
  cleanup = mounts[name](root, ctx) || null;
  window.scrollTo(0, 0);
}

try { navigator.storage?.persist?.().catch?.(() => {}); } catch {}

const resume = state.screen === 'game' && state.players.length >= LIMITS.minPlayers ? 'game' : 'landing';
showScreen(resume);
