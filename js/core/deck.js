import { EXCLAMATIONS, SLOT_JOKER_TEXT, LEGACY_SLOT_JOKER_TEXTS } from '../data/defaults.js';

function shuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Een geschudde jokerstapel. Elke schudronde bevat alle jokers plus hooguit
 * floor(jokers/2) kaarten met spelersnamen (samen max. een derde van de stapel).
 */
export function createDeck({ jokers, players = [], named = true, rng = Math.random }) {
  let pile = [];
  let lastText = null;

  function buildRound() {
    const cards = jokers.map(text => ({ text, kind: text === SLOT_JOKER_TEXT || LEGACY_SLOT_JOKER_TEXTS.includes(text) ? 'slot' : 'standard' }));
    if (named && players.length) {
      const k = Math.min(players.length, Math.floor(jokers.length / 2));
      const chosen = shuffle(players.slice(), rng).slice(0, k);
      for (const p of chosen) {
        const ex = EXCLAMATIONS[Math.floor(rng() * EXCLAMATIONS.length)];
        cards.push({ text: `Je krijgt een cadeau van ${p.name}! ${ex}`, kind: 'named', playerId: p.id });
      }
    }
    shuffle(cards, rng);
    // pile wordt van achteren getrokken: de laatste is de eerstvolgende kaart
    if (cards.length > 1 && cards[cards.length - 1].text === lastText) {
      const j = Math.floor(rng() * (cards.length - 1));
      [cards[cards.length - 1], cards[j]] = [cards[j], cards[cards.length - 1]];
    }
    pile = cards;
  }

  buildRound();

  return {
    draw() {
      if (!pile.length) buildRound();
      const card = pile.pop();
      lastText = card.text;
      return card;
    },
    remaining() { return pile.length; },
  };
}
