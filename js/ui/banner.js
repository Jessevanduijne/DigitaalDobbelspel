// Grote, tijdelijke melding bovenin beeld (bijv. "Nog 1 minuut!").
let current = null;

export function showBanner(text, { ms = 4500, tone = 'info' } = {}) {
  if (current) { current.remove(); current = null; }
  const el = document.createElement('div');
  el.className = `banner banner-${tone}`;
  el.setAttribute('role', 'status');
  el.textContent = text;
  document.body.appendChild(el);
  current = el;
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => {
    el.classList.remove('in');
    setTimeout(() => { el.remove(); if (current === el) current = null; }, 400);
  }, ms);
  return el;
}
