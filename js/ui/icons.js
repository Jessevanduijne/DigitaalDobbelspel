// Thema-icoontjes (eigen tekeningen)
export const THEME_ICONS = {
  sint: `<svg viewBox="0 0 80 96" width="44" height="53" aria-hidden="true">
    <path d="M40 4 C58 18 70 36 70 58 L70 86 L10 86 L10 58 C10 36 22 18 40 4Z" fill="#c8352d" stroke="#e7b94a" stroke-width="4"/>
    <path d="M40 22 V74 M24 46 H56" stroke="#e7b94a" stroke-width="7" stroke-linecap="round"/>
    <rect x="8" y="80" width="64" height="12" rx="4" fill="#e7b94a"/></svg>`,
  kerst: `<svg viewBox="0 0 80 96" width="44" height="53" aria-hidden="true">
    <path d="M40 6 L62 38 H50 L68 62 H54 L74 86 H6 L26 62 H12 L30 38 H18 Z" fill="#2f7a4f" stroke="#1d5235" stroke-width="3" stroke-linejoin="round"/>
    <rect x="34" y="86" width="12" height="8" fill="#8a5a2b"/>
    <circle cx="40" cy="6" r="5" fill="#e7b94a"/><circle cx="30" cy="54" r="3.5" fill="#c8352d"/><circle cx="50" cy="70" r="3.5" fill="#e7b94a"/><circle cx="46" cy="44" r="3" fill="#fff"/></svg>`,
  algemeen: `<svg viewBox="0 0 80 96" width="44" height="53" aria-hidden="true">
    <rect x="10" y="38" width="60" height="50" rx="6" fill="#2f5fa7"/><rect x="6" y="28" width="68" height="16" rx="4" fill="#3c70bd"/>
    <rect x="35" y="28" width="10" height="60" fill="#e7b94a"/>
    <path d="M40 28 C28 8 12 14 18 24 C22 30 34 30 40 28Z M40 28 C52 8 68 14 62 24 C58 30 46 30 40 28Z" fill="#e7b94a"/></svg>`,
};

// Feestfiguurtjes voor de homepagina (eigen tekeningen)
const FACE = `<ellipse cx="40" cy="54" rx="17" ry="16" fill="#f6d2b4"/>
    <circle cx="34" cy="51" r="2.3" fill="#2b2118"/><circle cx="46" cy="51" r="2.3" fill="#2b2118"/>
    <circle cx="29" cy="58" r="3.5" fill="#f2a08a" opacity=".7"/><circle cx="51" cy="58" r="3.5" fill="#f2a08a" opacity=".7"/>`;
const BEARD = `<path d="M18 54 C16 80 28 96 40 98 C52 96 64 80 62 54 C58 64 50 68 40 68 C30 68 22 64 18 54 Z" fill="#fbfdff" stroke="#d5dde6" stroke-width="2"/>
    <path d="M27 63 C32 57 37 59 40 62 C43 59 48 57 53 63 C47 67 43 66 40 64 C37 66 33 67 27 63 Z" fill="#fbfdff" stroke="#d5dde6" stroke-width="1.5"/>`;
export const FESTIVE_ICONS = {
  sint: `<svg viewBox="0 0 80 100" aria-hidden="true">
    <path d="M22 44 C22 24 32 10 40 3 C48 10 58 24 58 44 Z" fill="#c8352d" stroke="#e7b94a" stroke-width="3" stroke-linejoin="round"/>
    <path d="M40 12 V36 M32 23 H48" stroke="#e7b94a" stroke-width="4" stroke-linecap="round"/>
    ${FACE}${BEARD}
    <rect x="20" y="38" width="40" height="8" rx="2" fill="#e7b94a"/>
    <path d="M30 46 C33 44 36 44 38 46 M42 46 C44 44 47 44 50 46" stroke="#fbfdff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`,
  kerstman: `<svg viewBox="0 0 80 100" aria-hidden="true">
    <path d="M20 44 C22 22 40 8 60 14 C70 18 74 30 70 40 C64 34 58 34 56 40 L58 44 Z" fill="#c8352d" stroke="#8e1f19" stroke-width="2" stroke-linejoin="round"/>
    ${FACE}${BEARD}
    <circle cx="40" cy="58" r="3.5" fill="#e98a7a"/>
    <rect x="16" y="38" width="48" height="11" rx="5.5" fill="#fbfdff" stroke="#d5dde6" stroke-width="2"/>
    <circle cx="70" cy="42" r="6.5" fill="#fbfdff" stroke="#d5dde6" stroke-width="2"/></svg>`,
  piet: `<svg viewBox="0 0 80 100" aria-hidden="true">
    <path d="M18 84 L26 96 L33 86 L40 98 L47 86 L54 96 L62 84 Z" fill="#fbfdff" stroke="#e7b94a" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="22" cy="54" r="8" fill="#3a2516"/><circle cx="58" cy="54" r="8" fill="#3a2516"/><circle cx="24" cy="66" r="7" fill="#3a2516"/><circle cx="56" cy="66" r="7" fill="#3a2516"/>
    <ellipse cx="40" cy="62" rx="18" ry="19" fill="#eab58f"/>
    <ellipse cx="30" cy="67" rx="5" ry="3.5" fill="#5b3b2b" opacity=".45"/><ellipse cx="51" cy="63" rx="4" ry="3" fill="#5b3b2b" opacity=".4"/>
    <circle cx="34" cy="58" r="2.3" fill="#2b2118"/><circle cx="46" cy="58" r="2.3" fill="#2b2118"/>
    <path d="M32 68 Q40 77 48 68 Z" fill="#8a2a22"/>
    <circle cx="22" cy="68" r="2.5" fill="#e7b94a"/>
    <ellipse cx="38" cy="42" rx="25" ry="11" fill="#c8352d"/>
    <path d="M14 45 Q40 54 64 45" stroke="#e7b94a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M54 38 C60 22 70 14 78 8 C78 20 70 32 58 42 Z" fill="#e7b94a" stroke="#9a7420" stroke-width="1.5"/>
    <circle cx="56" cy="42" r="3.5" fill="#e7b94a" stroke="#9a7420" stroke-width="1.5"/></svg>`,
  ballonnen: `<svg viewBox="0 0 80 100" aria-hidden="true">
    <path d="M24 46 C30 66 38 76 40 98 M56 42 C50 64 42 76 40 98 M40 38 C40 60 40 78 40 98" stroke="#f2e6cf" stroke-width="1.5" fill="none" opacity=".8"/>
    <ellipse cx="24" cy="30" rx="15" ry="18" fill="#2f5fa7"/><path d="M21 48 L24 46 L27 48 Z" fill="#2f5fa7"/>
    <ellipse cx="56" cy="27" rx="15" ry="18" fill="#3a8a5c"/><path d="M53 45 L56 43 L59 45 Z" fill="#3a8a5c"/>
    <ellipse cx="40" cy="22" rx="16" ry="19" fill="#d23a32"/><path d="M37 41 L40 39 L43 41 Z" fill="#d23a32"/>
    <ellipse cx="34" cy="14" rx="4" ry="6" fill="#fff" opacity=".45"/><ellipse cx="18" cy="23" rx="3.5" ry="5" fill="#fff" opacity=".4"/><ellipse cx="50" cy="20" rx="3.5" ry="5" fill="#fff" opacity=".4"/></svg>`,
};
