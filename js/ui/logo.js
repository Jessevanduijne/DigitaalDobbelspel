// Het logo: het deksel van de spellendoos.
export function logoLidHTML({ meta = true, badge = true } = {}) {
  return `
    <div class="lid" role="img" aria-label="Digitaal Dobbelspel">
      ${badge ? '<span class="lid-badge">VOOR ELK FEEST</span>' : ''}
      <div class="lid-title" aria-hidden="true"><span>DIGITAAL</span><span>DOBBEL</span><span>SPEL</span></div>
      <p class="lid-sub serif-i">Het cadeauspel voor de hele familie</p>
      ${meta ? '<div class="lid-meta"><span>3–20 spelers</span><span aria-hidden="true">·</span><span>4+ jaar</span><span aria-hidden="true">·</span><span>±60 min</span></div>' : ''}
    </div>`;
}

export function logoMarkHTML() {
  return `<span class="logo-mark"><img src="assets/img/favicon.svg" alt="" width="34" height="34"><span class="logo-word">digitaal<b>dobbelspel</b><i>.nl</i></span></span>`;
}

/** Het logo als knop naar de homepagina. */
export function logoHomeButtonHTML() {
  return `<button class="logo-home" data-home aria-label="Naar de homepagina" title="Naar de homepagina">${logoMarkHTML()}</button>`;
}
