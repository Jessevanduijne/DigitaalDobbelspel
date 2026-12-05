// Gedeelde muziekkiezer: gebruikt bij het klaarzetten en in het spelregelboekje.
import { groupFiles, filterNewFiles } from '../core/clips.js';

function isIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
/** Kan deze browser een hele map kiezen? (niet op iPad/iPhone) */
export const supportsDir = () => !isIOS() && 'webkitdirectory' in document.createElement('input');

/**
 * Zet gekozen bestanden in de geluidjes-opslag. Mapjes 'joker' en 'gokkast' bepalen de groep,
 * andere bestandstypes en dubbele nummers (zelfde naam + grootte) worden overgeslagen.
 * @returns {Promise<{found:number, added:number, skipped:number, unavailable?:true}>}
 */
export async function addClipFiles(files, ctx) {
  if (!ctx.clipStore?.available) return { found: 0, added: 0, skipped: 0, unavailable: true };
  const g = groupFiles([...files].map(f => ({ name: f.name, size: f.size, relPath: f.webkitRelativePath || '', file: f })));
  const found = [...g.joker.map(f => ({ ...f, group: 'joker' })), ...g.gokkast.map(f => ({ ...f, group: 'gokkast' })), ...g.both.map(f => ({ ...f, group: 'both' }))];
  if (!found.length) return { found: 0, added: 0, skipped: 0 };
  const fresh = filterNewFiles(found, await ctx.clipStore.list());
  for (const f of fresh) await ctx.clipStore.add(f.file, f.name, f.group);
  if (fresh.length) await ctx.clips?.refresh?.();
  return { found: found.length, added: fresh.length, skipped: found.length - fresh.length };
}

const nl = n => `${n} nummer${n === 1 ? '' : 's'}`;

/** Leesbare melding bij de uitkomst van addClipFiles. */
export function clipResultText(r) {
  if (r.unavailable) return 'Dit apparaat kan geen muziek bewaren.';
  if (!r.found) return 'Geen muziekbestanden gevonden (mp3, wav, m4a, aac of ogg).';
  if (!r.added) return `Deze ${nl(r.found)} stonden er al.`;
  return `${nl(r.added)} toegevoegd.` + (r.skipped ? ` ${nl(r.skipped)} stond${r.skipped === 1 ? '' : 'en'} er al.` : '');
}

/** HTML voor de twee kiesknoppen. */
export function clipPickerButtonsHTML({ dirLabel = '📁 Kies een map met muziek', filesLabel = '🎵 Kies bestanden' } = {}) {
  const dir = supportsDir();
  return `${dir ? `<label class="btn btn-sm">${dirLabel}<input type="file" webkitdirectory multiple hidden data-pick-dir></label>` : ''}
    <label class="btn btn-sm ${dir ? 'btn-ghost on-cream' : ''}">${filesLabel}<input type="file" multiple accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg" hidden data-pick-files></label>`;
}

/** Koppelt de kiesknoppen in `root` aan de opslag; roept onDone(resultaat) aan. */
export function wireClipPicker(root, ctx, { onBusy = () => {}, onDone = () => {} } = {}) {
  const handler = async e => {
    const files = [...e.target.files];
    e.target.value = '';
    if (!files.length) return;
    onBusy(files.length);
    const r = await addClipFiles(files, ctx);
    onDone(r);
  };
  root.querySelector('[data-pick-dir]')?.addEventListener('change', handler);
  root.querySelector('[data-pick-files]')?.addEventListener('change', handler);
}
