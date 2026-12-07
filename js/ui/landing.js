import { LIMITS } from '../data/defaults.js';
import { unlock } from '../core/sound.js';
import { dieSvg } from './dice.js';
import { logoLidHTML, logoMarkHTML } from './logo.js';
import { pawnSvg } from './pawn.js';
import { FESTIVE_ICONS } from './icons.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mountLanding(root, ctx) {
  root.innerHTML = `
  <div class="landing">
    <header class="l-top">
      ${logoMarkHTML()}
      <nav aria-label="Pagina"><a href="#twist">De twist</a><a href="#eigen">Maak het je eigen</a><a href="#nodig">Wat heb je nodig?</a></nav>
    </header>

    <section class="l-hero" id="hero">
      <span class="deco fig" style="left:5%;top:8%;--tilt:-8deg">${FESTIVE_ICONS.sint}</span>
      <span class="deco" style="left:12%;top:40%;width:48px;height:48px;transform:rotate(-14deg)">${dieSvg(1, { pip: '#b8302a', label: false })}</span>
      <span class="deco fig" style="left:4%;top:56%;--tilt:6deg;--d:-1.4s">${FESTIVE_ICONS.piet}</span>
      <span class="deco fig" style="right:5%;top:6%;--tilt:8deg;--d:-.7s">${FESTIVE_ICONS.kerstman}</span>
      <span class="deco fig" style="right:11%;top:38%;--tilt:-6deg;--d:-2.1s">${FESTIVE_ICONS.ballonnen}</span>
      <span class="deco" style="right:6%;top:64%;width:64px;height:64px;transform:rotate(16deg)">${dieSvg(6, { label: false })}</span>
      <div class="box-wrap">${logoLidHTML()}</div>
      <h1 class="tagline">Het dobbelspel dat iedereen kent, met een twist</h1>
      <p class="lead">Een echte dobbelsteen, een stapel cadeautjes en de hele familie aan tafel. Precies zoals altijd. Alleen zitten er deze keer interactieve elementen in de doos, en die houden iedereen scherp.</p>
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
      <h2>HET SPEL DAT JE KENT…</h2>
      <p class="sub">…en waarvan je na een paar rondjes al weet hoe het gaat</p>
      <div class="story card-panel">
        <div class="ones" aria-hidden="true">${[1, 2, 3, 4, 5].map(() => dieSvg(1, { pip: '#b8302a', label: false })).join('')}</div>
        <p>Iedereen kent het: je gooit een 1, dus je steelt een cadeau. Nog een 1? Weer stelen. Vijf keer een 1 achter elkaar is vijf keer precies hetzelfde. Een dobbelsteen heeft maar zes kanten, dus na een paar rondjes weet de hele tafel wat er komt. En wie niet aan de beurt is, pakt de telefoon er maar bij.</p>
        <p class="story-turn"><b>Met deze versie gaat dat anders.</b> In de digitale spellendoos zitten interactieve elementen die van een worp een verrassing maken. En omdat andere spelers bij jouw acties betrokken worden, blijft iedereen aandachtig bij het spel. Ook als het niet hun beurt is.</p>
      </div>
      <div class="steps">
        <div class="step-card card-panel">
          <div class="ill">${dieSvg(1, { pip: '#b8302a', label: false })}<span class="q" aria-hidden="true">?</span></div>
          <h3>NOOIT HETZELFDE</h3><p>Dezelfde worp kan elke keer iets anders opleveren. Niemand weet wat er komt, ook jij niet.</p></div>
        <div class="step-card card-panel">
          <div class="ill">${pawnSvg('#d23a32', false, 'lg')}${pawnSvg('#2f5fa7', false, 'lg')}${pawnSvg('#e7b94a', false, 'lg')}</div>
          <h3>IEDEREEN DOET MEE</h3><p>Jouw beurt is ook een beetje hun beurt. Zo zit er niemand meer te wachten.</p></div>
      </div>
    </section>

    <section class="l-section" id="eigen">
      <h2>MAAK HET JE EIGEN</h2>
      <p class="sub">Alles staat klaar, maar alles mag anders</p>
      <div class="steps">
        <div class="step-card card-panel">
          <div class="ill"><span class="emo" aria-hidden="true">🎵</span></div>
          <h3>JOUW MUZIEK</h3><p>Kies je favoriete nummers. Op het juiste moment duiken ze vanzelf op in het spel.</p></div>
        <div class="step-card card-panel">
          <div class="ill"><span class="emo" aria-hidden="true">📖</span></div>
          <h3>JOUW REGELS</h3><p>De aanbevolen regels staan al klaar, dus jullie kunnen meteen beginnen. Liever iets anders? Voeg je eigen regels toe.</p></div>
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
