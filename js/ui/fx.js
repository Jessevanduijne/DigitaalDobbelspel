// Confetti met pepernoten (Sint) of kerstballen (kerst) bij een uitslag.
const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
let layer = null;

function getLayer() {
  if (layer && document.body.contains(layer)) return layer;
  layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, { position: 'fixed', inset: '0', pointerEvents: 'none', overflow: 'hidden', zIndex: '300' });
  document.body.appendChild(layer);
  return layer;
}

const CONFETTI = {
  sint: ['#c8352d', '#e7b94a', '#f2e6cf', '#2f5fa7', '#3a8a5c'],
  kerst: ['#c8352d', '#e7b94a', '#fbfdff', '#2f8a55', '#d6312a'],
};
// kerstbal: [kleur, donkere rand]
const BAUBLES = [['#d6312a', '#7a1410'], ['#e7b94a', '#8a6414'], ['#2f8a55', '#123f24'], ['#2f5fa7', '#142f5e'], ['#d8dee6', '#7d8794']];
const pick = list => list[Math.floor(Math.random() * list.length)];

function pepernoot(el) {
  const s = 12 + Math.random() * 6;
  Object.assign(el.style, { width: s + 'px', height: s + 'px', borderRadius: '50%',
    background: 'radial-gradient(circle at 35% 35%, #d4955a, #7a4720)', boxShadow: '0 1px 2px rgba(0,0,0,.35)' });
}

function bauble(el) {
  const s = 16 + Math.random() * 8;
  const [c, d] = pick(BAUBLES);
  Object.assign(el.style, { width: s + 'px', height: s + 'px', borderRadius: '50%',
    background: `radial-gradient(circle at 32% 30%, rgba(255,255,255,.95) 0 9%, ${c} 36%, ${d} 100%)`, boxShadow: '0 2px 3px rgba(0,0,0,.35)' });
  const cap = document.createElement('i');
  Object.assign(cap.style, { position: 'absolute', left: '33%', top: '-3px', width: '34%', height: '5px', borderRadius: '1px',
    background: 'linear-gradient(90deg, #9a7420, #f2d27a, #9a7420)' });
  el.appendChild(cap);
}

export function celebrate({ count = 70, theme = 'sint' } = {}) {
  if (reduced() || !document.body.animate) return;
  const host = getLayer();
  const kerst = theme === 'kerst';
  const colors = CONFETTI[kerst ? 'kerst' : 'sint'];
  const H = window.innerHeight;
  for (let i = 0; i < count; i++) {
    const b = document.createElement('div');
    const special = kerst ? i % 3 === 0 : i % 4 === 0;
    Object.assign(b.style, { position: 'absolute', top: '-30px', left: Math.random() * 100 + 'vw', willChange: 'transform' });
    if (special) (kerst ? bauble : pepernoot)(b);
    else {
      const s = 7 + Math.random() * 6;
      Object.assign(b.style, { width: s + 'px', height: s * 0.55 + 'px', borderRadius: '2px', background: pick(colors) });
    }
    host.appendChild(b);
    const dx = (Math.random() - 0.5) * 160;
    // kerstballen wiegen zacht heen en weer in plaats van rond te tollen
    const rot = kerst && special ? (Math.random() - 0.5) * 90 : (Math.random() - 0.5) * 1080;
    const anim = b.animate([
      { transform: 'translate(0,0) rotate(0deg)' },
      { transform: `translate(${dx}px, ${H + 60}px) rotate(${rot}deg)` },
    ], { duration: 2200 + Math.random() * 1800, delay: Math.random() * 400, easing: 'cubic-bezier(.25,.4,.6,1)', fill: 'backwards' });
    anim.onfinish = () => b.remove();
    anim.oncancel = () => b.remove();
  }
}
