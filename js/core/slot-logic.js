// Kiest de uitslag van de gokkast: wie, welke actie, met wie (nooit dezelfde speler).
export function pickSpin(playerCount, actionCount, rng = Math.random) {
  if (playerCount < 2) throw new Error('Minimaal 2 spelers nodig voor de gokkast');
  if (actionCount < 1) throw new Error('Minimaal 1 actie nodig');
  const wie = Math.floor(rng() * playerCount);
  let met = Math.floor(rng() * (playerCount - 1));
  if (met >= wie) met++;
  const actie = Math.floor(rng() * actionCount);
  return { wie, actie, met };
}

/** Acties die in deze ronde op de Sint Slots kunnen vallen. Zonder 'rounds' doet een actie altijd mee.
 *  Blijft er niets over, dan doen alle acties mee (de Sint Slots mag nooit leeg zijn). */
export function actionsForRound(actions, round) {
  const list = (actions || []).filter(a => !Array.isArray(a.rounds) || !a.rounds.length || a.rounds.includes(round));
  return list.length ? list : (actions || []).slice();
}
