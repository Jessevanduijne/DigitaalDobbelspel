import { ROUNDS, LIMITS } from '../data/defaults.js';
import { unlock } from '../core/sound.js';
import { dieSvg } from './dice.js';
import { logoLidHTML, logoMarkHTML } from './logo.js';
import { pawnSvg } from './pawn.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function ruleCardHTML(round, i) {
  return `<article class="rulecard">
    <h3>RONDE ${i + 1}</h3>
    <div class="rt">${round.title}</div>
    ${round.rules.map((r, k) => `<div class="rule ${k === 0 || k === 5 ? 'hl' : ''}">${dieSvg(k + 1, { pip: k === 0 || k === 5 ? '#b8302a' : '#2b2118' })}<span>${r}</span></div>`).join('')}
    ${round.ending ? `<div class="rule ending"><span aria-hidden="true">🏁</span><span><b>Afsluiting:</b> ${round.ending}</span></div>` : ''}
  </article>`;
}

export function mountLanding(root, ctx) {
  root.innerHTML = `
  <div class="landing">
    <header class="l-top">
      ${logoMarkHTML()}
      <nav aria-label="Pagina"><a href="#zo-werkt-het">Zo werkt het</a><a href="#rondes">De rondes</a></nav>
    </header>

    <section class="l-hero" id="hero">
      <span class="deco pn" style="left:8%;top:62%"></span><span class="deco pn" style="left:11%;top:67%"></span>
      <span class="deco pn" style="right:9%;top:22%"></span>
      <span class="deco" style="right:7%;top:58%;width:64px;height:64px;transform:rotate(16deg)">${dieSvg(6, { label: false })}</span>
      <span class="deco" style="left:6%;top:18%;width:48px;height:48px;transform:rotate(-14deg)">${dieSvg(1, { pip: '#b8302a', label: false })}</span>
      <div class="box-wrap">${logoLidHTML()}</div>
      <h1 class="tagline">Het dobbelspel vol cadeaus, voor de hele familie</h1>
      <p class="lead">Jullie gooien zelf met een echte dobbelsteen. De digitale spellendoos doet de rest: de spelregels, een gokkast en een stapel jokerkaarten. Kies je thema: Sinterklaas, en straks ook Kerst of gewoon gezellig.</p>
      <div class="cta-row">
        ${ctx.state.players.length >= LIMITS.minPlayers ? '<button class="btn btn-lg btn-gold" data-continue>▶ Verder spelen</button>' : ''}
        <button class="btn btn-lg" data-open>${ctx.state.players.length >= LIMITS.minPlayers ? 'Nieuw spel' : 'Open de doos'}</button>
        <a class="btn btn-lg btn-ghost" href="#zo-werkt-het">Hoe werkt het?</a>
      </div>
    </section>

    <section class="l-section" id="video">
      <h2>BEKIJK HOE HET WERKT</h2>
      <div class="video-frame">
        <video ${reduced() ? '' : 'autoplay'} muted loop playsinline preload="metadata" poster="assets/img/video-poster.jpg" aria-label="Video over het digitale dobbelspel">
          <source src="assets/video/promo.mp4" type="video/mp4">
        </video>
        <button class="btn btn-sm btn-ink unmute" data-unmute hidden>🔊 Geluid aan</button>
      </div>
    </section>

    <section class="l-section" id="zo-werkt-het">
      <h2>ZO WERKT HET</h2>
      <p class="sub">In drie stappen aan tafel</p>
      <div class="steps">
        <div class="step-card card-panel"><span class="num">1</span>
          <div class="ill">${dieSvg(5, { label: false })}<span style="font-size:42px" aria-hidden="true">🎁</span></div>
          <h3>PAK DE SPULLEN</h3><p>Een dobbelsteen en een stapel ingepakte cadeautjes, een paar per persoon.</p></div>
        <div class="step-card card-panel"><span class="num">2</span>
          <div class="ill">${pawnSvg('#d23a32', false, 'lg')}${pawnSvg('#2f5fa7', false, 'lg')}${pawnSvg('#e7b94a', false, 'lg')}</div>
          <h3>OPEN DE DOOS</h3><p>Zet het scherm midden op tafel en geef iedere speler een pion met een naam.</p></div>
        <div class="step-card card-panel"><span class="num">3</span>
          <div class="ill">${dieSvg(1, { pip: '#b8302a', label: false })}${dieSvg(6, { pip: '#b8302a', label: false })}</div>
          <h3>GOOI OM DE BEURT</h3><p>De spelregelkaart zegt wat je doet. Gooi je een 1? Trek een joker. Een 6? Trek aan de hendel van de gokkast!</p></div>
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

    <section class="l-section" id="rondes">
      <h2>DE DRIE RONDES</h2>
      <p class="sub">Elke ronde heeft zijn eigen spelregels. Jullie bepalen zelf wanneer een ronde voorbij is.</p>
      <div class="rounds-grid">${ROUNDS.map(ruleCardHTML).join('')}</div>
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
