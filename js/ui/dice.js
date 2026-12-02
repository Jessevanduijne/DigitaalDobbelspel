// Dobbelsteen-SVG's (1..6) en een klein dobbelsteen-icoon.
const PIPS = {
  1: [[20, 20]],
  2: [[12, 12], [28, 28]],
  3: [[11, 11], [20, 20], [29, 29]],
  4: [[12, 12], [28, 12], [12, 28], [28, 28]],
  5: [[11, 11], [29, 11], [20, 20], [11, 29], [29, 29]],
  6: [[11, 11], [29, 11], [11, 20], [29, 20], [11, 29], [29, 29]],
};

export function dieSvg(n, { pip = '#2b2118', face = '#fff', stroke = '#2b2118', cls = 'die', label = true } = {}) {
  const r = n === 1 ? 4.6 : 3.6;
  const dots = PIPS[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${pip}"/>`).join('');
  const aria = label ? `role="img" aria-label="${n} ${n === 1 ? 'oog' : 'ogen'}"` : 'aria-hidden="true"';
  return `<svg class="${cls}" viewBox="0 0 40 40" ${aria}><rect x="2" y="2" width="36" height="36" rx="7.5" fill="${face}" stroke="${stroke}" stroke-width="2.5"/>${dots}</svg>`;
}
