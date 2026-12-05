import { test, assert, assertEqual } from './harness.js';
import { DEFAULT_JOKERS, PAWN_COLORS, SLOT_JOKER_TEXT } from '../js/data/defaults.js';
import { validatePlayers, assignColors, newPlayerId } from '../js/core/players.js';
import { createDeck } from '../js/core/deck.js';
import { pickSpin } from '../js/core/slot-logic.js';
import { formatTime, createCountdown } from '../js/core/timer.js';

export function lcg(seed = 42) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const mkPlayers = n => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'Speler ' + i, color: '#000', mark: false }));

// ---- spelers ----
test('validatie: spaties en lege namen', () => assertEqual(validatePlayers([' Oma ', '', 'Lars', 'Sam ']).names, ['Oma', 'Lars', 'Sam']));
test('validatie: 3 geldige namen is ok', () => assertEqual(validatePlayers(['Oma', 'Lars', 'Sam']).ok, true));
test('validatie: te weinig', () => {
  const r = validatePlayers(['A', 'B', '  ']);
  assertEqual(r.ok, false); assertEqual(r.error, 'Je hebt minimaal 3 spelers nodig.');
});
test('validatie: dubbel ongeacht hoofdletters', () => {
  const r = validatePlayers(['Lars', 'lars ', 'Sam']);
  assertEqual(r.ok, false); assertEqual(r.error, '"Lars" staat er twee keer in. Maak er bijvoorbeeld "Lars B" van.');
});
test('validatie: 21 te veel', () => {
  const r = validatePlayers(Array.from({ length: 21 }, (_, i) => 'P' + i));
  assertEqual(r.ok, false); assertEqual(r.error, 'Maximaal 20 spelers.');
});
test('kleuren: 12 spelers, laatste 2 hergebruiken met kenmerk', () => {
  const ps = assignColors(Array.from({ length: 12 }, (_, i) => ({ id: 'p' + i, name: 'P' + i })));
  assertEqual(ps[0].color, PAWN_COLORS[0]); assertEqual(ps[0].mark, false);
  assertEqual(ps[9].color, PAWN_COLORS[9]);
  assertEqual(ps[10].color, PAWN_COLORS[0]); assertEqual(ps[10].mark, true);
  assertEqual(ps[11].color, PAWN_COLORS[1]); assertEqual(ps[11].mark, true);
});
test('kleuren: bestaande kleur blijft, nieuwe krijgt eerste vrije', () => {
  const ps = assignColors([{ id: 'a', name: 'A', color: PAWN_COLORS[0], mark: false }, { id: 'b', name: 'B' }]);
  assertEqual(ps[0].color, PAWN_COLORS[0]); assertEqual(ps[1].color, PAWN_COLORS[1]);
});
test('newPlayerId is uniek', () => { const s = new Set(Array.from({ length: 200 }, newPlayerId)); assertEqual(s.size, 200); });

// ---- jokerstapel ----
test('stapel: alle jokers + 6 spelers met naam per schudronde', () =>
  assertEqual(createDeck({ jokers: DEFAULT_JOKERS, players: mkPlayers(6), named: true, rng: lcg(1) }).remaining(), DEFAULT_JOKERS.length + 6));
test('stapel: 20 spelers → max 8 namen (een derde)', () => {
  const d = createDeck({ jokers: DEFAULT_JOKERS, players: mkPlayers(20), named: true, rng: lcg(2) });
  const cap = Math.floor(DEFAULT_JOKERS.length / 2);
  assertEqual(d.remaining(), DEFAULT_JOKERS.length + cap);
  const cards = Array.from({ length: DEFAULT_JOKERS.length + cap }, () => d.draw());
  assertEqual(cards.filter(c => c.kind === 'named').length, cap);
  assert(cap / (DEFAULT_JOKERS.length + cap) <= 1 / 3);
});
test('stapel: named uit → alleen standaard/slot', () => {
  const d = createDeck({ jokers: DEFAULT_JOKERS, players: mkPlayers(6), named: false, rng: lcg(3) });
  const cards = Array.from({ length: 40 }, () => d.draw());
  assert(cards.every(c => c.kind !== 'named'));
});
test('stapel: binnen een schudronde geen dubbele kaarten', () => {
  const d = createDeck({ jokers: DEFAULT_JOKERS, players: mkPlayers(6), named: true, rng: lcg(4) });
  const n = DEFAULT_JOKERS.length + 6;
  const texts = Array.from({ length: n }, () => d.draw().text);
  assertEqual(new Set(texts).size, n);
});
test('stapel: nooit twee keer dezelfde kaart achter elkaar (ook over schudgrens)', () => {
  for (let seed = 1; seed < 30; seed++) {
    const d = createDeck({ jokers: ['a', 'b', 'c'], players: [], named: true, rng: lcg(seed) });
    let prev = null;
    for (let i = 0; i < 60; i++) { const t = d.draw().text; assert(t !== prev, `seed ${seed} herhaling bij ${i}`); prev = t; }
  }
});
test('stapel: gokkastjoker heeft kind slot', () => {
  const d = createDeck({ jokers: DEFAULT_JOKERS, players: [], named: true, rng: lcg(5) });
  const cards = Array.from({ length: DEFAULT_JOKERS.length }, () => d.draw());
  const slot = cards.filter(c => c.kind === 'slot');
  assertEqual(slot.length, 1); assertEqual(slot[0].text, SLOT_JOKER_TEXT);
});
test('stapel: tekst kaart met naam', () => {
  const d = createDeck({ jokers: ['a', 'b'], players: [{ id: 'x', name: 'Oma Ria' }], named: true, rng: lcg(6) });
  const cards = Array.from({ length: 3 }, () => d.draw());
  const n = cards.find(c => c.kind === 'named');
  assert(/^Je krijgt een cadeau van Oma Ria! (Hoera!|Jippie!|Wow!|Leuk!|Yes!)$/.test(n.text), n.text);
  assertEqual(n.playerId, 'x');
});

// ---- gokkast ----
test('pickSpin: wie nooit met (1000x)', () => {
  const rng = lcg(7);
  for (let i = 0; i < 1000; i++) {
    const s = pickSpin(3, 8, rng);
    assert(s.wie !== s.met);
    assert(s.wie >= 0 && s.wie < 3 && s.met >= 0 && s.met < 3 && s.actie >= 0 && s.actie < 8);
  }
});
test('pickSpin: alle combinaties komen voor', () => {
  const rng = lcg(8), seen = new Set();
  for (let i = 0; i < 2000; i++) { const s = pickSpin(3, 2, rng); seen.add(`${s.wie}-${s.met}-${s.actie}`); }
  assertEqual(seen.size, 12);
});
test('pickSpin: < 2 spelers gooit', () => { let threw = false; try { pickSpin(1, 8); } catch { threw = true; } assert(threw); });

// ---- timer ----
test('formatTime', () => {
  assertEqual(formatTime(0), '00:00'); assertEqual(formatTime(1205), '20:05');
  assertEqual(formatTime(-3), '00:00'); assertEqual(formatTime(59.4), '01:00');
});
test('countdown: pauze houdt tijd vast, onDone één keer', () => {
  let t = 0; let done = 0;
  const c = createCountdown({ seconds: 60, now: () => t, onTick() {}, onDone() { done++; } });
  c.start(); t += 5000; c.pause(); t += 10000;
  assertEqual(Math.round(c.left()), 55); assertEqual(c.running(), false);
  c.start(); t += 60000; c._check();
  assertEqual(c.left(), 0); assertEqual(done, 1);
  c._check(); assertEqual(done, 1);
  c.reset(30); assertEqual(c.left(), 30); assertEqual(c.running(), false);
});

// ---- geluid ----
import { sfx, isEnabled, setEnabled } from '../js/core/sound.js';
test('sfx zonder unlock geeft geen fout', () => {
  sfx.tick(); sfx.thunk(); sfx.ratchet(); sfx.spring(); sfx.win(); sfx.shuffle(); sfx.flip(); sfx.chime();
});
test('geluid aan/uit', () => { setEnabled(false); assertEqual(isEnabled(), false); setEnabled(true); assertEqual(isEnabled(), true); });

// ---- pion ----
import { pawnSvg } from '../js/ui/pawn.js';
test('pawnSvg met kenmerk bevat kleur en band', () => {
  const s = pawnSvg('#d23a32', true);
  assert(s.includes('#d23a32')); assert(s.includes('pawn-band'));
  assert(!pawnSvg('#d23a32', false).includes('pawn-band'));
});

// ---- klaarzetten ----
import { recomputeMarks } from '../js/ui/setup.js';
test('recomputeMarks: tweede gebruik van een kleur krijgt band', () => {
  const r = recomputeMarks([{ color: '#a' }, { color: '#b' }, { color: '#a' }, { color: '#a' }]);
  assertEqual(r.map(x => x.mark), [false, false, true, true]);
});

// ---- feedback 5 december ----
test('stapel: oude tekst "Draai aan de gokkast!" telt ook als slotmachine', () => {
  const d = createDeck({ jokers: ['Draai aan de gokkast!'], players: [], named: false, rng: lcg(3) });
  assertEqual(d.draw().kind, 'slot');
});
test('countdown: waarschuwing één keer bij 1 minuut, opnieuw na reset', () => {
  let t = 0, warned = 0;
  const c = createCountdown({ seconds: 120, now: () => t, onWarn() { warned++; } });
  c.start(); t += 30000; c._check(); assertEqual(warned, 0);
  t += 31000; c._check(); assertEqual(warned, 1);
  t += 5000; c._check(); assertEqual(warned, 1);
  c.reset(120); c.start(); t += 61000; c._check(); assertEqual(warned, 2);
});
test('countdown: geen waarschuwing als de totale tijd 1 minuut of korter is', () => {
  let t = 0, warned = 0;
  const c = createCountdown({ seconds: 60, now: () => t, onWarn() { warned++; } });
  c.start(); t += 30000; c._check(); assertEqual(warned, 0);
});

// ---- acties per ronde ----
import { actionsForRound } from '../js/core/slot-logic.js';
test('actionsForRound: filtert op ronde, acties zonder rondes doen altijd mee', () => {
  const acts = [{ face: 'a', rounds: [1] }, { face: 'b' }, { face: 'c', rounds: [2, 3] }];
  assertEqual(actionsForRound(acts, 1).map(a => a.face), ['a', 'b']);
  assertEqual(actionsForRound(acts, 2).map(a => a.face), ['b', 'c']);
  assertEqual(actionsForRound(acts, 3).map(a => a.face), ['b', 'c']);
});
test('actionsForRound: geen enkele actie voor deze ronde → alle acties (nooit een lege Sint Slots)', () => {
  const acts = [{ face: 'a', rounds: [1] }];
  assertEqual(actionsForRound(acts, 3).map(a => a.face), ['a']);
});
