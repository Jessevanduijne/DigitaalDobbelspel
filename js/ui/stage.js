// Overlay die een onderdeel uit de doos groot in beeld brengt.
export function openStage(contentEl, { label = '', onClose = () => {}, canClose = () => true, closeText = 'Terug naar de doos', info = null } = {}) {
  const host = document.getElementById('overlays') || document.body;
  const prevFocus = document.activeElement;
  const el = document.createElement('div');
  el.className = 'stage-overlay';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  if (label) el.setAttribute('aria-label', label);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  el.innerHTML = `<div class="stage-backdrop"></div><div class="stage-body"></div>
    ${info ? `<details class="info-board" open><summary><span aria-hidden="true">ⓘ</span> ${esc(info.title || 'Goed om te weten')}</summary><ul>${info.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></details>` : ''}
    <button class="btn btn-sm btn-ghost stage-close">✕ ${closeText}</button>`;
  // op smalle schermen het bordje ingeklapt beginnen (tik op ⓘ om te openen)
  if (info && window.matchMedia && matchMedia('(max-width: 1100px)').matches) el.querySelector('.info-board').removeAttribute('open');
  el.querySelector('.stage-body').appendChild(contentEl);
  host.appendChild(el);
  document.body.classList.add('has-stage');
  requestAnimationFrame(() => el.classList.add('in'));

  let closed = false;
  function close(force = false) {
    if (closed) return;
    if (!force && !canClose()) return;
    closed = true;
    document.removeEventListener('keydown', onKey);
    el.remove();
    if (!document.querySelector('.stage-overlay')) document.body.classList.remove('has-stage');
    try { onClose(); } catch (e) { console.error(e); }
    if (prevFocus && document.contains(prevFocus)) prevFocus.focus?.();
  }
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  document.addEventListener('keydown', onKey);
  el.querySelector('.stage-backdrop').addEventListener('click', () => close());
  el.querySelector('.stage-close').addEventListener('click', () => close());
  return close;
}
