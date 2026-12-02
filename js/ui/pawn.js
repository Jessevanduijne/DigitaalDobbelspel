// Een gekleurde spelpion. `mark` = witte band (tweede kenmerk bij dubbele kleur).
export function pawnSvg(color, mark = false, size = '') {
  return `<svg class="pawn ${size}" viewBox="0 0 20 26" aria-hidden="true">
    <circle cx="10" cy="6" r="5" fill="${color}"/>
    <path d="M5 24c0-6 2-9 5-12 3 3 5 6 5 12z" fill="${color}"/>
    <rect x="2" y="22" width="16" height="4" rx="2" fill="${color}"/>
    ${mark ? '<rect class="pawn-band" x="5.2" y="16.5" width="9.6" height="2.6" rx="1" fill="#fff"/>' : ''}
    <circle cx="8.3" cy="4.6" r="1.4" fill="#fff" opacity=".5"/>
  </svg>`;
}
