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
