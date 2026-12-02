// Confetti en pepernoten bij een uitslag.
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

export function celebrate({ count = 70 } = {}) {
  if (reduced() || !document.body.animate) return;
  const host = getLayer();
  const colors = ['#c8352d', '#e7b94a', '#f2e6cf', '#2f5fa7', '#3a8a5c'];
  const H = window.innerHeight;
  for (let i = 0; i < count; i++) {
    const b = document.createElement('div');
    const pepernoot = i % 4 === 0;
    const s = pepernoot ? 12 + Math.random() * 6 : 7 + Math.random() * 6;
    Object.assign(b.style, {
      position: 'absolute', top: '-30px', left: Math.random() * 100 + 'vw',
      width: s + 'px', height: (pepernoot ? s : s * 0.55) + 'px',
      borderRadius: pepernoot ? '50%' : '2px',
      background: pepernoot ? 'radial-gradient(circle at 35% 35%, #d4955a, #7a4720)' : colors[Math.floor(Math.random() * colors.length)],
      boxShadow: pepernoot ? '0 1px 2px rgba(0,0,0,.35)' : 'none',
      willChange: 'transform',
    });
    host.appendChild(b);
    const dx = (Math.random() - 0.5) * 160, rot = (Math.random() - 0.5) * 1080;
    const anim = b.animate([
      { transform: 'translate(0,0) rotate(0deg)' },
      { transform: `translate(${dx}px, ${H + 60}px) rotate(${rot}deg)` },
    ], { duration: 2200 + Math.random() * 1800, delay: Math.random() * 400, easing: 'cubic-bezier(.25,.4,.6,1)', fill: 'backwards' });
    anim.onfinish = () => b.remove();
    anim.oncancel = () => b.remove();
  }
}
