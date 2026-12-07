import { LIMITS } from '../data/defaults.js';
import { unlock } from '../core/sound.js';
import { dieSvg } from './dice.js';
import { logoLidHTML, logoMarkHTML } from './logo.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mountLanding(root, ctx) {
  root.innerHTML = `
  <div class="landing">
    <header class="l-top">
      ${logoMarkHTML()}
      <nav aria-label="Pagina"><a href="#twist">De twist</a><a href="#nodig">Wat heb je nodig?</a></nav>
    </header>

    <section class="l-hero" id="hero">
      <span class="deco pn" style="left:8%;top:62%"></span><span class="deco pn" style="left:11%;top:67%"></span>
      <span class="deco pn" style="right:9%;top:22%"></span>
      <span class="deco" style="right:7%;top:58%;width:64px;height:64px;transform:rotate(16deg)">${dieSvg(6, { label: false })}</span>
      <span class="deco" style="left:6%;top:18%;width:48px;height:48px;transform:rotate(-14deg)">${dieSvg(1, { pip: '#b8302a', label: false })}</span>
      <div class="box-wrap">${logoLidHTML()}</div>
      <h1 class="tagline">Het dobbelspel dat iedereen kent, met een twist</h1>
      <p class="lead">Een echte dobbelsteen, een stapel cadeautjes en de hele familie aan tafel. Precies zoals altijd. Alleen speelt de spellendoos deze keer mee, en die heeft een paar verrassingen in petto.</p>
      <div class="cta-row">
        ${ctx.state.players.length >= LIMITS.minPlayers ? '<button class="btn btn-lg btn-gold" data-continue>▶ Verder spelen</button>' : ''}
        <button class="btn btn-lg" data-open>${ctx.state.players.length >= LIMITS.minPlayers ? 'Nieuw spel' : 'Open de doos'}</button>
        <a class="btn btn-lg btn-ghost" href="#twist">Wat is de twist?</a>
      </div>
    </section>

    <section class="l-section" id="video">
      <h2>ZIE HET IN ACTIE</h2>
      <div class="video-frame">
        <video ${reduced() ? '' : 'autoplay'} muted loop playsinline preload="metadata" poster="assets/img/video-poster.jpg" aria-label="Video over het digitale dobbelspel">
          <source src="assets/video/promo.mp4" type="video/mp4">
        </video>
        <button class="btn btn-sm btn-ink unmute" data-unmute hidden>🔊 Geluid aan</button>
      </div>
    </section>

    <section class="l-section" id="twist">
      <h2>HET SPEL DAT JE KENT</h2>
      <p class="sub">…maar dan net even anders</p>
      <div class="steps">
        <div class="step-card card-panel">
          <div class="ill">${dieSvg(5, { label: false })}<span style="font-size:42px" aria-hidden="true">🎁</span></div>
          <h3>ZOALS ALTIJD</h3><p>Om de beurt gooien met een echte dobbelsteen. Cadeautjes pakken, ruilen en stelen. Iedereen kent het.</p></div>
        <div class="step-card card-panel">
          <div class="ill">${dieSvg(1, { pip: '#b8302a', label: false })}<span style="font-size:42px" aria-hidden="true">🃏</span></div>
          <h3>DE JOKERSTAPEL</h3><p>Een 1 gegooid? Trek een jokerkaart. Wat erop staat, weet niemand van tevoren.</p></div>
        <div class="step-card card-panel">
          <div class="ill">${dieSvg(6, { pip: '#b8302a', label: false })}<span style="font-size:42px" aria-hidden="true">🎰</span></div>
          <h3>DE GOKKAST</h3><p>Een 6 gegooid? Trek aan de hendel. De gokkast bepaalt wie, wat en met wie.</p></div>
      </div>
    </section>

    <section class="l-section" id="nodig">
      <h2>WAT HEB JE NODIG?</h2>
      <div class="needs">
        <div class="need"><span class="ic">${dieSvg(3, { label: false })}</span>Eén dobbelsteen</div>
        <div class="need"><span class="ic" aria-hidden="true">🎁</span>Ingepakte cadeautjes</div>
        <div class="need"><span class="ic" aria-hidden="true">📺</span>Een scherm dat iedereen ziet</div>
        <div class="need"><span class="ic" aria-hidden="true">👨‍👩‍👧</span>3 tot 20 spelers</div>
      </div>
    </section>

    <section class="l-section l-final">
      <h2>KLAAR OM TE SPELEN?</h2>
      <button class="btn btn-lg" data-open>Open de doos</button>
    </section>
    <footer class="l-foot">digitaaldobbelspel.nl · gemaakt voor gezellige avonden</footer>
  </div>`;

  const hero = root.querySelector('.l-hero');
  let opening = false;
  const open = () => {
    if (opening) return;
    opening = true;
    unlock();
    const go = () => { ctx.setupFrom = 'landing'; ctx.showScreen('setup'); };
    if (reduced()) return go();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    hero.classList.add('opening');
    setTimeout(go, 650);
  };
  root.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', open));
  root.querySelector('[data-continue]')?.addEventListener('click', () => { unlock(); ctx.showScreen('game'); });

  // video: knop pas tonen als er echt een video speelt
  const video = root.querySelector('video');
  const unmute = root.querySelector('[data-unmute]');
  video.addEventListener('loadeddata', () => { unmute.hidden = false; });
  video.querySelector('source').addEventListener('error', () => { unmute.hidden = true; });
  unmute.addEventListener('click', () => {
    video.muted = !video.muted;
    if (!video.muted) video.play().catch(() => {});
    unmute.textContent = video.muted ? '🔊 Geluid aan' : '🔇 Geluid uit';
  });

  return () => { try { video.pause(); } catch {} };
}
