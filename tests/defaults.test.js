import { test, assertEqual } from './harness.js';
import { ROUNDS, DEFAULT_ACTIONS, DEFAULT_JOKERS, SLOT_JOKER_TEXT, LIMITS, PAWN_COLORS, EXCLAMATIONS } from '../js/data/defaults.js';

test('drie rondes met elk zes regels', () => {
  assertEqual(ROUNDS.length, 3);
  ROUNDS.forEach(r => assertEqual(r.rules.length, 6));
});
test('regel 1 is joker en regel 6 gokkast in elke ronde', () => {
  ROUNDS.forEach(r => { assertEqual(r.rules[0], 'Trek een jokerkaart'); assertEqual(r.rules[5], 'Sint Slotmachine'); });
});
test('ronde 1 regel 3 zonder drank', () => assertEqual(ROUNDS[0].rules[2], 'Helaas, niks'));
test('8 acties, 16 jokers, één gokkastjoker', () => {
  assertEqual(DEFAULT_ACTIONS.length, 8);
  assertEqual(DEFAULT_JOKERS.length, 16);
  assertEqual(DEFAULT_JOKERS.filter(j => j === SLOT_JOKER_TEXT).length, 1);
});
test('limieten', () => assertEqual(LIMITS, { minPlayers: 3, maxPlayers: 20 }));
test('10 pionkleuren en 5 uitroepen', () => { assertEqual(PAWN_COLORS.length, 10); assertEqual(EXCLAMATIONS, ['Hoera!', 'Jippie!', 'Wow!', 'Leuk!', 'Yes!']); });

test('slotmachine-joker heet Sint Slotmachine', () => assertEqual(SLOT_JOKER_TEXT, 'Sint Slotmachine!'));
