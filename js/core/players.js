import { LIMITS, PAWN_COLORS } from '../data/defaults.js';

export function validatePlayers(names) {
  const clean = (names || []).map(n => String(n ?? '').trim()).filter(Boolean);
  const res = { ok: false, names: clean };
  if (clean.length < LIMITS.minPlayers) return { ...res, error: `Je hebt minimaal ${LIMITS.minPlayers} spelers nodig.` };
  if (clean.length > LIMITS.maxPlayers) return { ...res, error: `Maximaal ${LIMITS.maxPlayers} spelers.` };
  const seen = new Map();
  for (const n of clean) {
    const key = n.toLocaleLowerCase('nl');
    if (seen.has(key)) {
      const first = seen.get(key);
      return { ...res, error: `"${first}" staat er twee keer in. Maak er bijvoorbeeld "${first} B" van.`, duplicate: n };
    }
    seen.set(key, n);
  }
  return { ok: true, names: clean };
}

// Geeft spelers zonder kleur de eerste vrije kleur; als alles bezet is, weer van voren af met `mark`.
export function assignColors(players) {
  const used = new Map(); // kleur -> aantal
  const out = players.map(p => ({ ...p }));
  for (const p of out) if (p.color) used.set(p.color, (used.get(p.color) || 0) + 1);
  let cursor = 0;
  for (const p of out) {
    if (p.color) { p.mark = !!p.mark; continue; }
    const free = PAWN_COLORS.find(c => !used.has(c));
    if (free) { p.color = free; p.mark = false; }
    else { p.color = PAWN_COLORS[cursor % PAWN_COLORS.length]; p.mark = true; cursor++; }
    used.set(p.color, (used.get(p.color) || 0) + 1);
  }
  return out;
}

let counter = 0;
export function newPlayerId() {
  counter++;
  return 'p_' + Date.now().toString(36) + '_' + counter.toString(36) + Math.random().toString(36).slice(2, 6);
}
