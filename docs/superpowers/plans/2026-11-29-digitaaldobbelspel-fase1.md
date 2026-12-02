# digitaaldobbelspel.nl, fase 1: bouwplan

> **Voor agents die dit uitvoeren:** VERPLICHTE SUB-SKILL: gebruik superpowers:subagent-driven-development (aanbevolen) of superpowers:executing-plans om dit plan taak voor taak uit te voeren. De stappen gebruiken checkboxen (`- [ ]`) om de voortgang bij te houden.

**Doel:** een speelbare website voor pakjesavond op 5 december 2026. Hij bestaat uit een landingspagina, het klaarzetten van spelers met pionnen en een spelscherm als open spellendoos. In de doos zitten de spelregelkaart, een blikken gokkast, een jokerstapel, een zandloper, een spelregelboekje en eigen geluidsfragmenten.

**Architectuur:** een statische site met één `index.html`. De schermen landing, klaarzetten en spel worden gewisseld door `js/main.js`. Pure logica (opslag, stapel, gokkastuitslag, fragmenten groeperen, timer) staat in `js/core/` en wordt getest in een testpagina in de browser. De interface staat in `js/ui/`, één module per onderdeel. Geen frameworks en geen bouwstap.

**Techniek:** HTML, CSS, JavaScript ES-modules, Web Animations API, Web Audio API, IndexedDB en localStorage. Google Fonts (Bungee, DM Serif Display, Nunito) via een `<link>`. Lokaal testen met `python -m http.server`.

**Ontwerp:** `docs/superpowers/specs/2026-11-29-digitaaldobbelspel-design.md`. Lees dit samen met het plan. De gokkast is een uitwerking van `spikes/gokkast-proef.html`.

## Algemene randvoorwaarden

- Geen Node.js en geen bouwstap. Alles moet direct in de browser draaien als ES-module.
- Geen externe JavaScript-bibliotheken (GSAP alleen als reserve, en dan alleen na overleg).
- Alle tekst in de interface is Nederlands. Geen "Dobbeldrank", geen 🍺 en geen casinotaal.
- Kleuren: karton `#f2e6cf`, rood `#b8302a`, goud `#e7b94a`, inkt `#2b2118`, vilt `#1f5a43`.
- Letters: Bungee (koppen en logo), DM Serif Display cursief (ondertitels), Nunito (lopende tekst).
- 3 tot 20 spelers. De volgorde van de spelers maakt niet uit.
- Elke `localStorage`- en IndexedDB-actie staat in een try/catch. Zonder opslag werkt de app gewoon, alleen zonder bewaren.
- Geen muziek of geluid waar rechten op zitten. Alle effecten worden met Web Audio gemaakt.
- Werkt in recente versies van Chrome, Edge, Safari en Firefox, op laptop, tablet en tv. Op telefoonbreedte geen horizontaal scrollen.
- `prefers-reduced-motion` geeft kortere animaties zonder bewegingsonscherpte of confetti.
- Git: de projectmap is (nog) geen repository. De commitstappen vervallen totdat Jesse vraagt om versiebeheer.

## Waar de review op moet letten

1. **Lange namen of eigen actieteksten** (bijvoorbeeld "Oma Ria van der Berg", of een actie van 60 tekens) mogen de vakjes van de gokkast en de jokerkaarten niet laten overlopen. De tekst wordt kleiner en loopt over hooguit 2 regels, met een beletselteken als het daarna nog niet past. Getest in taak 7.
2. **Dubbele of lege namen** bij het klaarzetten worden tegengehouden met een vriendelijke melding. Spaties eromheen worden weggehaald. Getest in taak 3.
3. **Kapotte of ontbrekende opslag** (privévenster, onleesbare JSON, een oude versie van de data): de app start met de standaardwaarden en crasht niet. Getest in taak 2.
4. **Snel herhaald klikken** (twee keer aan de hendel trekken, een joker trekken terwijl de gokkast draait, een ronde wisselen tijdens het draaien) start niets dubbel. Getest in taak 7 en 8.
5. **Geluid vóór de eerste klik, of met het geluid uit**: er komen geen fouten in de console, en met het geluid uit spelen ook de eigen fragmenten niet. Getest in taak 4 en 11.

---

## Bestandsopzet

```
index.html                     schermcontainers (#screen-landing, #screen-setup, #screen-game), overlays, <link>s
css/tokens.css                 kleuren, letters, maten (CSS-variabelen)
css/base.css                   reset, body (vilt), knoppen, kartonpanelen, hulpklassen
css/landing.css · setup.css · game.css · slot.css · jokers.css · rulebook.css · hourglass.css
js/main.js                     opstarten, scherm wisselen (showScreen), state doorgeven
js/data/defaults.js            standaardregels, acties, jokers, uitroepen, pionkleuren
js/core/store.js               state laden, samenvoegen en bewaren
js/core/players.js             naamvalidatie, kleuren toewijzen
js/core/deck.js                jokerstapel (schudden, jokers met namen, trekken)
js/core/slot-logic.js          gokkastuitslag kiezen
js/core/timer.js               aftelklok en formatteren
js/core/clips.js               fragmenten filteren en groeperen, opslag in IndexedDB, willekeurige keuze
js/core/sound.js               Web Audio-effecten (tik, plof, ratel, bel, schudden) en dempen
js/ui/fx.js                    confetti en pepernoten
js/ui/landing.js · setup.js · game.js · slot-machine.js · joker-deck.js · hourglass.js · rulebook.js
assets/img/logo.svg · favicon.svg · video-poster.svg
assets/video/                  (leeg, Jesse zet hier promo.mp4)
tests/index.html · tests/harness.js · tests/*.test.js
.claude/launch.json            preview-server (python -m http.server 8123)
README.md                      lokaal draaien, video plaatsen, hosten
```

**Gedeelde state (de vorm die `store.js` levert):**
```js
{
  version: 1,
  players: [{ id: 'p_xxxx', name: 'Oma Ria', color: '#d23a32', mark: false }],  // mark: tweede kenmerk bij een dubbele kleur
  actions: [{ face: 'pakt een cadeau voor', sub: 'van de stapel of van iemand anders' }, ...],
  jokers: ['Steel een cadeau. ...', ...],          // alleen de standaard- en eigen jokers
  namedJokers: true,
  round: 1,                                         // 1 | 2 | 3
  sound: { effects: true, volume: 0.8 },
  timer: { enabled: false, minutes: 20 },
  screen: 'landing'                                  // 'landing' | 'setup' | 'game'
}
```
De rondes en hun regels komen in fase 1 altijd uit `defaults.js` en worden niet bewaard.

**Testcommando (voor elke taak):** `python -m http.server 8123` vanuit de projectmap, of `preview_start` met de naam `site`. Open dan `http://localhost:8123/tests/`. **Geslaagd** betekent dat de pagina `ALLE TESTS GESLAAGD (N)` toont, met N groter dan 0. **Mislukt** betekent dat er `MISLUKT` staat, met een lijst van de tests die faalden.

---

### Taak 1: Basis, testomgeving en standaarddata

**Bestanden:**
- Maken: `index.html`, `css/tokens.css`, `css/base.css`, `js/main.js`, `js/data/defaults.js`, `tests/index.html`, `tests/harness.js`, `tests/defaults.test.js`, `.claude/launch.json`

**Interfaces:**
- Levert: `harness.js` exporteert `test(name, fn)`, `assert(cond, msg)`, `assertEqual(actual, expected, msg)` (diepe vergelijking via JSON) en `run()` (async; schrijft de uitslag in `#out`). Alle `*.test.js` importeren hieruit en `tests/index.html` importeert ze allemaal.
- Levert: `defaults.js` exporteert `ROUNDS` (array van 3 × `{ title: string, rules: string[6] }`), `DEFAULT_ACTIONS` (8 × `{face, sub?, verb?}`), `DEFAULT_JOKERS` (16 strings, waarvan één exact `'Draai aan de gokkast!'`), `SLOT_JOKER_TEXT = 'Draai aan de gokkast!'`, `EXCLAMATIONS = ['Hoera!','Jippie!','Wow!','Leuk!','Yes!']`, `PAWN_COLORS` (10 hex-kleuren uit de spike) en `LIMITS = { minPlayers: 3, maxPlayers: 20 }`.
- Levert: `main.js` exporteert `showScreen(name: 'landing'|'setup'|'game')`. Die zet `hidden` op de andere `#screen-*`-elementen, slaat `state.screen` op en roept de `mount`-functie van het scherm aan.
- Bij het opstarten laadt `main.js` de state. Is `state.screen === 'game'` en zijn er minstens 3 spelers, dan opent het spelscherm direct (verder waar je was). Anders opent de landingspagina. Ook roept hij één keer `navigator.storage?.persist?.()` aan, in een try/catch.

- [ ] **Stap 1:** maak `.claude/launch.json` met de configuratie `site`: `runtimeExecutable: "python"`, `runtimeArgs: ["-m","http.server","8123"]`, `port: 8123`.
- [ ] **Stap 2:** schrijf `tests/harness.js` en `tests/index.html`. De pagina importeert de testbestanden, roept `run()` aan en toont `ALLE TESTS GESLAAGD (N)` of `MISLUKT` met per falende test de naam en de melding.
- [ ] **Stap 3:** schrijf de falende test `tests/defaults.test.js`:
```js
test('drie rondes met elk zes regels', () => {
  assertEqual(ROUNDS.length, 3);
  ROUNDS.forEach(r => assertEqual(r.rules.length, 6));
});
test('regel 1 is de joker en regel 6 de gokkast, in elke ronde', () => {
  ROUNDS.forEach(r => { assertEqual(r.rules[0], 'Trek een jokerkaart'); assertEqual(r.rules[5], 'Draai aan de gokkast'); });
});
test('ronde 1 regel 3 bevat geen drank', () => assertEqual(ROUNDS[0].rules[2], 'Helaas, niks'));
test('8 acties, 16 jokers, één gokkastjoker', () => {
  assertEqual(DEFAULT_ACTIONS.length, 8); assertEqual(DEFAULT_JOKERS.length, 16);
  assertEqual(DEFAULT_JOKERS.filter(j => j === SLOT_JOKER_TEXT).length, 1);
});
test('limieten', () => assertEqual(LIMITS, { minPlayers: 3, maxPlayers: 20 }));
```
- [ ] **Stap 4:** start de server, open `/tests/`. Verwacht: `MISLUKT`, omdat de module niet gevonden wordt.
- [ ] **Stap 5:** schrijf `js/data/defaults.js` met de teksten **letterlijk** uit het ontwerp: de tabel in §6, de acties in §4 en de jokers in §5. De rondetitels zijn `'Tot de cadeaus op zijn'`, `'Tot alle cadeaus uitgepakt zijn'` en `'Tot de tijd op is of de tafel stopt'`. Acties met een afwijkende zin in de uitslag krijgen `verb` (zie de spike: "slaat een beurt over" heeft als `sub` "samen met").
- [ ] **Stap 6:** schrijf `index.html` (de drie lege schermcontainers, de fonts-`<link>` en `<script type="module" src="js/main.js">`), `tokens.css`, `base.css` (vilt-achtergrond en ruis zoals in de spike, de knoppenstijl `.btn` en `.btn-ghost`, het kartonpaneel `.card-panel` met een dubbele rode rand) en `main.js` met `showScreen`. Voorlopig is elk scherm een kop met een knop naar het volgende.
- [ ] **Stap 7:** ververs `/tests/`. Verwacht: `ALLE TESTS GESLAAGD (5)`. Open `/` en klik door de drie schermen zonder fouten in de console.

---

### Taak 2: Opslag (store)

**Bestanden:**
- Maken: `js/core/store.js`, `tests/store.test.js`

**Interfaces:**
- Gebruikt: `DEFAULT_ACTIONS` en `DEFAULT_JOKERS` uit taak 1.
- Levert: `defaultState(): State`, `loadState(storage = safeLocalStorage()): State`, `saveState(state, storage = safeLocalStorage()): boolean` en `STORAGE_KEY = 'dds_state_v1'`. Met `safeLocalStorage()` krijg je `window.localStorage`, of `null` als die er niet is of een fout geeft.

- [ ] **Stap 1:** schrijf de falende tests. Gebruik een nep-opslag `{ getItem, setItem }`:
```js
test('lege opslag geeft de standaardstate', () => assertEqual(loadState(fake()), defaultState()));
test('kapotte JSON geeft de standaardstate', () => assertEqual(loadState(fake({ dds_state_v1: '{kapot' })), defaultState()));
test('opslag die een fout geeft: laden geeft standaard, bewaren geeft false', () => {
  const boom = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  assertEqual(loadState(boom), defaultState()); assertEqual(saveState(defaultState(), boom), false);
});
test('null-opslag werkt', () => { assertEqual(loadState(null), defaultState()); assertEqual(saveState(defaultState(), null), false); });
test('bewaarde velden winnen, ontbrekende velden worden aangevuld', () => {
  const s = fake({ dds_state_v1: JSON.stringify({ version: 1, players: [{ id: 'p1', name: 'Lars', color: '#2f5fa7', mark: false }], round: 2 }) });
  const st = loadState(s);
  assertEqual(st.players[0].name, 'Lars'); assertEqual(st.round, 2); assertEqual(st.sound, defaultState().sound);
});
test('ongeldige waarden worden hersteld', () => {
  const st = loadState(fake({ dds_state_v1: JSON.stringify({ version: 1, round: 7, actions: [], jokers: 'x' }) }));
  assertEqual(st.round, 1); assertEqual(st.actions.length, 8); assertEqual(st.jokers.length, 16);
});
test('bewaren en laden geeft hetzelfde terug', () => { const s = fake(); const st = { ...defaultState(), round: 3 }; saveState(st, s); assertEqual(loadState(s), st); });
```
- [ ] **Stap 2:** draai de tests. Verwacht: `MISLUKT`.
- [ ] **Stap 3:** maak `store.js`. Het samenvoegen controleert per veld het type: `round` is 1–3, `actions` en `jokers` zijn niet-lege arrays, en `players` is een array van objecten met een `name` als string. Valt een veld af, dan komt de standaardwaarde terug.
- [ ] **Stap 4:** draai de tests. Verwacht: `ALLE TESTS GESLAAGD`.

---

### Taak 3: Spellogica (spelers, jokerstapel, gokkastuitslag, timer)

**Bestanden:**
- Maken: `js/core/players.js`, `js/core/deck.js`, `js/core/slot-logic.js`, `js/core/timer.js`, `tests/logic.test.js`

**Interfaces:**
- Levert `players.js`:
  - `validatePlayers(names: string[]): { ok: boolean, names: string[], error?: string }`. Hij haalt spaties weg en haalt lege namen eruit. Daarna geeft hij een foutmelding bij minder dan 3 (`'Je hebt minimaal 3 spelers nodig.'`), meer dan 20 (`'Maximaal 20 spelers.'`), of een dubbele naam zonder verschil in hoofdletters (`'"Lars" staat er twee keer in. Maak er bijvoorbeeld "Lars B" van.'`).
  - `assignColors(players)`. Dit geeft spelers zonder kleur de eerste kleur uit `PAWN_COLORS` die nog vrij is. Zijn ze allemaal in gebruik, dan opnieuw vanaf het begin, met `mark: true`.
  - `newPlayerId()`.
- Levert `deck.js`:
  - `createDeck({ jokers: string[], players: Player[], named: boolean, rng = Math.random }): { draw(): Card, remaining(): number }`.
  - `Card = { text: string, kind: 'standard'|'named'|'slot', playerId?: string }`.
  - Een schudronde bevat alle `jokers`, plus `min(players.length, floor(jokers.length / 2))` kaarten met een naam van willekeurig gekozen spelers (zo is het hooguit een derde).
  - De tekst van een kaart met een naam is `` `Je krijgt een cadeau van ${name}! ${EXCLAMATIONS[...]}` ``.
  - Een joker met de tekst `SLOT_JOKER_TEXT` krijgt `kind: 'slot'`.
  - Schudden gaat met Fisher-Yates en `rng`. Is de stapel op, dan wordt opnieuw geschud. De eerste kaart van de nieuwe ronde is nooit dezelfde als de laatste van de vorige.
- Levert `slot-logic.js`: `pickSpin(playerCount: number, actionCount: number, rng = Math.random): { wie: number, actie: number, met: number }`, met `wie !== met`. Bij `playerCount < 2` volgt een `Error`.
- Levert `timer.js`:
  - `formatTime(sec: number): string` geeft `'mm:ss'` en nooit een negatieve waarde.
  - `createCountdown({ seconds, now = () => performance.now(), onTick, onDone })` geeft `{ start(), pause(), reset(seconds?), running(): boolean, left(): number }`. `left()` wordt berekend uit `now()` en heeft dus geen last van een vertraagde `setInterval`. Intern tikt een interval van 250 ms dat `onTick(left)` aanroept, en `onDone()` één keer zodra `left` 0 is.

- [ ] **Stap 1:** schrijf de falende tests. Gebruik een vaste `rng` (een simpele LCG met een seed) en een nep-`now`:
```js
test('validatie: spaties en lege namen', () => assertEqual(validatePlayers([' Oma ', '', 'Lars', 'Sam ']).names, ['Oma', 'Lars', 'Sam']));
test('validatie: te weinig', () => assertEqual(validatePlayers(['A', 'B']).ok, false));
test('validatie: dubbel zonder verschil in hoofdletters', () => assert(validatePlayers(['Lars', 'lars', 'Sam']).error.includes('"Lars"')));
test('validatie: 21 is te veel', () => assertEqual(validatePlayers(Array.from({ length: 21 }, (_, i) => 'P' + i)).ok, false));
test('kleuren: 12 spelers, de laatste 2 hergebruiken een kleur met een kenmerk', () => {
  const ps = assignColors(Array.from({ length: 12 }, (_, i) => ({ id: 'p' + i, name: 'P' + i })));
  assertEqual(ps[10].color, PAWN_COLORS[0]); assertEqual(ps[10].mark, true); assertEqual(ps[0].mark, false);
});
test('stapel: 16 jokers + 6 spelers geeft 22 kaarten per schudronde', () => assertEqual(createDeck({ jokers: DEFAULT_JOKERS, players: six, named: true, rng }).remaining(), 22));
test('stapel: 20 spelers geeft hooguit 8 namen (een derde)', () => {
  const d = createDeck({ jokers: DEFAULT_JOKERS, players: twenty, named: true, rng });
  const cards = Array.from({ length: d.remaining() }, () => d.draw());
  assertEqual(cards.filter(c => c.kind === 'named').length, 8);
});
test('stapel: named uit geeft alleen standaardkaarten', () => { /* 16 draws, geen enkele named */ });
test('stapel: binnen een schudronde komt geen kaart dubbel voor', () => { /* 22 draws, 22 unieke teksten */ });
test('stapel: na het schudden niet direct dezelfde kaart', () => { /* 200 draws, nooit cards[i].text === cards[i+1].text */ });
test('stapel: gokkastjoker heeft kind slot', () => { /* er komt een kaart met kind 'slot' voorbij */ });
test('pickSpin: wie is nooit met (1000 keer)', () => { for (let i = 0; i < 1000; i++) { const s = pickSpin(3, 8, rng); assert(s.wie !== s.met); } });
test('pickSpin: minder dan 2 spelers geeft een fout', () => { let threw = false; try { pickSpin(1, 8); } catch { threw = true; } assert(threw); });
test('formatTime', () => { assertEqual(formatTime(0), '00:00'); assertEqual(formatTime(1205), '20:05'); assertEqual(formatTime(-3), '00:00'); });
test('countdown: pauze houdt de tijd vast en onDone komt één keer', () => { /* nep-now: start, +5 s, pause, +10 s → left 55 bij seconds 60; daarna start en +60 s → onDone 1 keer */ });
```
- [ ] **Stap 2:** draai de tests. Verwacht: `MISLUKT`.
- [ ] **Stap 3:** schrijf de vier modules.
- [ ] **Stap 4:** draai de tests. Verwacht: `ALLE TESTS GESLAAGD`.

---

### Taak 4: Geluid en feestelijke effecten

**Bestanden:**
- Maken: `js/core/sound.js`, `js/ui/fx.js`

**Interfaces:**
- Levert `sound.js`: `unlock()` (maakt of hervat de AudioContext, aanroepen bij de eerste klik), `setEnabled(bool)`, `setVolume(0..1)`, `isEnabled()`, `sfx.tick(vol?)`, `sfx.thunk()`, `sfx.ratchet()`, `sfx.spring()`, `sfx.win()`, `sfx.shuffle()`, `sfx.flip()`, `sfx.chime()` (zandloper op), `duck(on: boolean)` (zet de effecten tijdelijk op 35 % zolang een fragment speelt) en `getContext()` (voor taak 11). Alle `sfx`-functies doen niets en geven geen fout als `unlock()` nog niet is aangeroepen of als geluid uit staat.
- Levert `fx.js`: `celebrate({ count = 70 } = {})`, confetti en pepernoten zoals in de spike. Bij reduced motion gebeurt er niets.

- [ ] **Stap 1:** zet de geluidsfuncties en `celebrate` uit `spikes/gokkast-proef.html` over naar deze modules. Voeg `shuffle` (een reeks van 8 korte ruisjes in 400 ms), `flip` (een ruisje plus een hoge tik) en `chime` (drie dalende bellen) toe. Alles loopt via één master-`GainNode` voor het volume en het dempen.
- [ ] **Stap 2:** voeg aan `tests/logic.test.js` toe: `test('sfx zonder unlock geeft geen fout', () => { sfx.tick(); sfx.win(); sfx.shuffle(); })`.
- [ ] **Stap 3:** draai de tests. Verwacht: `ALLE TESTS GESLAAGD`.

---

### Taak 5: Logo en landingspagina

**Bestanden:**
- Maken: `assets/img/logo.svg`, `assets/img/favicon.svg`, `assets/img/video-poster.svg`, `css/landing.css`, `js/ui/landing.js`
- Wijzigen: `index.html` (favicon, `<title>digitaaldobbelspel.nl, het Sinterklaas-dobbelspel</title>`, meta-description en de inhoud van `#screen-landing`)

**Interfaces:**
- Gebruikt: `showScreen` (taak 1) en `unlock` (taak 4).
- Levert: `mountLanding(root: HTMLElement, ctx: { state, showScreen })`.

- [ ] **Stap 1:** teken `logo.svg`, het deksel van de doos: een crème rechthoek met dubbele rode rand en "DIGITAAL / DOBBEL / SPEL" in Bungee-achtige blokletters met een gouden schaduw. De letters worden omgezet naar paden of zijn eenvoudig geometrisch nagetekend, zodat het logo niet van het lettertype afhangt. Teken ook `favicon.svg`: een crème dobbelsteen met zes ogen, waarvan één oog rood is, binnen een rood randje.
- [ ] **Stap 2:** bouw de landingspagina zoals in §1 van het ontwerp:
  - de dichte doos (het logo) op vilt, met een lichte hoek en schaduw;
  - de knop **"Open de doos"**;
  - het videoblok volgens §Video: `<video autoplay muted loop playsinline poster="assets/img/video-poster.svg">` met als bron `assets/video/promo.mp4`. Lukt het laden niet (er is nog geen bestand), dan blijft de poster staan zonder fout. Er komt een knop "🔊 Geluid aan" die `muted` omzet. Bij reduced motion geen autoplay;
  - de blokken "Zo werkt het" (drie stappen), "Wat heb je nodig" en "De drie rondes" (op basis van `ROUNDS`), en een voettekst.
- [ ] **Stap 3:** bij "Open de doos" volgen `unlock()`, een korte animatie waarbij het deksel opengaat (een rotateX rond de bovenkant, 600 ms) en `showScreen('setup')`.
- [ ] **Stap 4:** controleer in de browser op 1280×800, 768×1024 en 375×812: geen horizontaal scrollen, geen fouten in de console, en de poster staat er als `promo.mp4` ontbreekt.

---

### Taak 6: Het spel klaarzetten (onboarding)

**Bestanden:**
- Maken: `css/setup.css`, `js/ui/setup.js`

**Interfaces:**
- Gebruikt: `validatePlayers`, `assignColors` en `newPlayerId` (taak 3), `saveState` (taak 2), `PAWN_COLORS` en `LIMITS`.
- Levert: `mountSetup(root, ctx)` en `pawnSvg(color: string, mark: boolean): string` (gedeeld met taak 7, 8 en 10; zet dit in `js/ui/pawn.js`).

- [ ] **Stap 1:** maak `js/ui/pawn.js` met `pawnSvg`, de pion uit de spike. Bij `mark: true` krijgt hij een witte band om het lijf.
- [ ] **Stap 2:** bouw het scherm volgens §2:
  - de kop "Zet het spel klaar";
  - een bakje met pionnen. Elke pion heeft een naamveld als labeltje, een kleurkiezer (tik op de pion om door `PAWN_COLORS` te bladeren) en een ×-knop;
  - een "+"-pion die een nieuwe pion toevoegt en het naamveld focust. Enter in een naamveld voegt ook een nieuwe pion toe;
  - zijn er bewaarde spelers, dan staat bovenaan: "Vorige keer speelden: Oma Ria, Lars, … Zelfde spelers?". De knoppen zijn "Ja, dezelfde" (laadt ze in) en "Nieuwe spelers";
  - de zandloper: een schakelaar plus het aantal minuten (5–60, standaard 20);
  - de knop **"Begin met spelen"**. Die roept `validatePlayers` aan. Bij een fout staat de melding boven de knop en krijgt het eerste foute veld de focus. Gaat het goed, dan volgen `assignColors`, opslaan in de state, `saveState` en `showScreen('game')`.
- [ ] **Stap 3:** voeg aan `logic.test.js` een test toe voor `pawnSvg('#d23a32', true)`: die bevat `#d23a32` en het band-element.
- [ ] **Stap 4:** draai de tests. Controleer daarna in de browser: 3 spelers invoeren lukt; met 2 spelers, een dubbele naam of een lege rij komt de juiste melding; na verversen staat "Vorige keer speelden" er; met 20 pionnen past alles zonder horizontaal scrollen (op 375 px breed mag het bakje verticaal scrollen).

---

### Taak 7: Spelscherm (de open doos) en de gokkast

**Bestanden:**
- Maken: `css/game.css`, `css/slot.css`, `js/ui/game.js`, `js/ui/slot-machine.js`
- Wijzigen: `index.html` (inhoud van `#screen-game` en de overlay `#stage-overlay`)

**Interfaces:**
- Gebruikt: `ROUNDS`, `pickSpin`, `sfx`, `celebrate`, `pawnSvg`, `saveState`, en `clips.playRandom(group)` uit taak 11. Tot taak 11 klaar is, roep je hier een no-op aan via `ctx.clips?.playRandom?.('gokkast')`.
- Levert: `mountGame(root, ctx)` en `openStage(contentEl, { onClose }): () => void` (een overlay die het actieve onderdeel groot in beeld toont; gedeeld met taak 8). Ook `createSlotMachine(container, { getPlayers, getActions, onResult }): { spin(): Promise<Result|null>, rebuild(), isSpinning(): boolean, destroy() }` met `Result = { wie: Player, actie: Action, met: Player, sentence: string }`. De `ctx` die `game.js` doorgeeft, bevat `busy` (zie stap 3) zodat taak 8 en 9 die kunnen controleren.

- [ ] **Stap 1:** maak het spelscherm volgens §3. Er zijn drie vakjes in de doos. Liggend staan ze naast elkaar (`grid-template-columns: 1.1fr 1.6fr 1fr`), onder 860 px breed staan ze onder elkaar:
  - de spelregelkaart, met de titel van de ronde, zes regels met dobbelsteen-SVG's (regels 1 en 6 in het rood) en de tabjes 1·2·3. Een tab verandert `state.round` en roept `saveState` aan. Een tik op regel 1 of 6 opent de joker of de gokkast;
  - een **kleine, stilstaande gokkast** in het midden. Een klik erop of op regel 6 opent `openStage` met de grote gokkast;
  - het vakje voor de jokerstapel (komt in taak 8) en het vakje voor de zandloper (taak 9);
  - een kopbalk met het kleine logo, de knoppen "Spelregelboekje" (taak 10) en "Geluid aan/uit" (`setEnabled`, opgeslagen in `state.sound.effects`).
- [ ] **Stap 2:** maak `slot-machine.js` door de spike om te zetten naar een component:
  - de 3D-trommels, de vooraf berekende eindhoek, de WAAPI-keyframes en de tikjes via rAF;
  - de bewegingsonscherpte via het SVG-filter (met unieke filter-id's per instantie), de lampjes en de hendel (slepen, klikken, spatie en Enter);
  - `pickSpin` voor de uitslag;
  - `rebuild()` als de spelers of acties veranderen;
  - de zin voor de uitslag: `` `${wie.name} ${actie.verb ?? actie.face} ${met.name}!` ``, met `actie.sub` eronder als het een zin met `sub` zonder `verb` is;
  - bij het trekken aan de hendel ook `ctx.clips?.playRandom?.('gokkast')`.
- [ ] **Stap 3:** voorkom dat iets dubbel start. Tijdens het draaien geeft `spin()` direct `null` terug. Het spelscherm houdt één vlag `busy` bij: zolang de gokkast draait of er een kaart getrokken wordt, doen de tabjes, de jokerknop en de hendel niets (ze worden zichtbaar uitgeschakeld).
- [ ] **Stap 4:** zorg dat lange teksten passen. Een vakje toont hooguit 2 regels met een beletselteken (`-webkit-line-clamp: 2`). De lettergrootte wordt per vakje kleiner, in stappen van 23 → 17 px voor namen en 19 → 14 px voor acties, totdat `scrollHeight <= clientHeight`. Voeg aan `logic.test.js` een DOM-test toe: maak de gokkast in een onzichtbare container met de speler `'Oma Ria van der Berg-Jansen'` en de actie `'x'.repeat(60)`. Elk vakje heeft daarna `scrollHeight <= clientHeight + 1`.
- [ ] **Stap 5:** voeg de test toe `test('twee keer spin() tegelijk geeft één uitslag')`. Roep `spin()` twee keer direct na elkaar aan. De tweede geeft `null`. Gebruik in de test een `durationScale` van 0,01 als optie van `createSlotMachine`.
- [ ] **Stap 6:** draai de tests. Controleer daarna in de browser: draaien, de uitslag en de stopplek kloppen (lees de voorste vakjes af zoals bij de spike); het overlay sluit met de knop, met Esc en met een klik op de achtergrond; snel herhaald klikken start niets dubbel; geen fouten in de console.

---

### Taak 8: Jokerstapel

**Bestanden:**
- Maken: `css/jokers.css`, `js/ui/joker-deck.js`

**Interfaces:**
- Gebruikt: `createDeck` (taak 3), `openStage` en `createSlotMachine` via `ctx.openSlot()` (taak 7), `sfx.shuffle` en `sfx.flip`, `celebrate`, en `ctx.clips?.playRandom?.('joker')`.
- Levert: `mountJokerDeck(slotEl, ctx): { rebuild() }`. `rebuild()` maakt de stapel opnieuw als de spelers, jokers of `namedJokers` veranderen.

- [ ] **Stap 1:** maak in het vakje een stapel van drie kaarten met de rood-gouden achterkant uit de mockup, met de knop **"Trek een joker"**. Een klik op de stapel of op regel 1 doet hetzelfde.
- [ ] **Stap 2:** bij trekken opent `openStage`. Daar wordt geschud (de kaarten waaieren uit en schuiven terug, 700 ms, `sfx.shuffle`). Daarna schuift één kaart naar voren en draait om (rotateY van 180°, 500 ms, `sfx.flip`), met de tekst groot (lettergrootte op dezelfde manier passend als in taak 7, stap 4), plus `celebrate({ count: 40 })`.
- [ ] **Stap 3:** de soorten kaarten:
  - `kind: 'named'`: een extra knop **"Ben jij het zelf? Trek opnieuw"**, die direct een nieuwe kaart trekt;
  - `kind: 'slot'`: een knop **"Naar de gokkast!"**, die het overlay vervangt door de gokkast (`ctx.openSlot()`).
- [ ] **Stap 4:** test met `busy` (taak 7): tijdens het trekken doet een tweede klik niets. Voeg aan `logic.test.js` toe: `test('draw tijdens animatie wordt genegeerd')`, met `mountJokerDeck` in een onzichtbare container en `animScale` op 0,01.
- [ ] **Stap 5:** draai de tests. Controleer daarna in de browser: kaarten trekken; een kaart met een naam en "Trek opnieuw"; de gokkastjoker naar de gokkast; met 3 spelers en met 20 spelers.

---

### Taak 9: Zandloper

**Bestanden:**
- Maken: `css/hourglass.css`, `js/ui/hourglass.js`

**Interfaces:**
- Gebruikt: `createCountdown` en `formatTime` (taak 3) en `sfx.chime`.
- Levert: `mountHourglass(slotEl, ctx): { setEnabled(bool), setMinutes(n), onRoundChange() }`.

- [ ] **Stap 1:** maak een ronde, kartonnen klok zoals in de mockup, met `mm:ss`, een zandloper-SVG die leegloopt (de hoogte van het zand is evenredig met `left / total`) en de knoppen start/pauze en reset. Staat `state.timer.enabled` op false, dan toont het vakje "Zandloper uit · aanzetten" en zet een klik daarop de timer aan.
- [ ] **Stap 2:** bij de laatste minuut pulseert de klok rood. Bij 0 verschijnt "TIJD!", klinkt `sfx.chime()` en volgt `celebrate({ count: 30 })`.
- [ ] **Stap 3:** `onRoundChange()` (vanuit de tabjes in taak 7) zet de klok niet terug. Loopt hij of is hij afgelopen, dan verschijnt een kleine vraag "Zandloper opnieuw starten?" met de knoppen Ja en Nee.
- [ ] **Stap 4:** controleer in de browser met 1 minuut: aftellen, pauze, reset, de melding bij 0 en de vraag bij het wisselen van ronde.

---

### Taak 10: Spelregelboekje (instellingen)

**Bestanden:**
- Maken: `css/rulebook.css`, `js/ui/rulebook.js`

**Interfaces:**
- Gebruikt: de state, `saveState` en de `rebuild()`-functies uit taak 7 en 8, `setEnabled` en `setVolume` (taak 4), de functies van de zandloper (taak 9), `DEFAULT_ACTIONS` en `DEFAULT_JOKERS`. Het tabblad Geluid krijgt een vak `#clips-panel` dat taak 11 vult.
- Levert: `openRulebook(ctx)`.

- [ ] **Stap 1:** maak een overlay die eruitziet als een opengeslagen boekje (crème papier en tabs in Bungee), met de tabbladen **Spelers · Gokkast · Jokers · Geluid · Zandloper**:
  - **Spelers**: de knop "Spelers aanpassen", die `showScreen('setup')` aanroept. De huidige spelers staan in het formulier;
  - **Gokkast**: een lijst van acties, elk met een tekstveld (`face`), een optioneel klein tekstveld (`sub`) en een ×. Verder "+ Actie toevoegen" en "Terug naar standaard". Minimaal 1 actie (dan kan de laatste × niet);
  - **Jokers**: dezelfde opzet voor jokerteksten, met minimaal 1. Een schakelaar "Jokers met namen van spelers", standaard aan;
  - **Geluid**: effecten aan of uit, een volumeschuif en het vak `#clips-panel`;
  - **Zandloper**: aan of uit en het aantal minuten.
- [ ] **Stap 2:** elke wijziging wordt direct opgeslagen (`saveState`) en roept de juiste `rebuild()` aan. Lege tekstvelden worden bij het verlaten van het veld weggehaald, behalve het laatste dat over is. Dat veld krijgt dan de melding "Er moet minstens één … blijven."
- [ ] **Stap 3:** controleer in de browser: pas een actie aan, draai de gokkast en zie de nieuwe tekst; zet de jokers met namen uit en trek 20 kaarten zonder kaart met een naam; zet terug naar standaard; ververs en alles is bewaard.

---

### Taak 11: Eigen geluidsfragmenten

**Bestanden:**
- Maken: `js/core/clips.js`, `tests/clips.test.js`
- Wijzigen: `js/ui/rulebook.js` (het `#clips-panel` vullen) en `js/main.js` (`ctx.clips` aanmaken)

**Interfaces:**
- Gebruikt: `getContext`, `duck` en `isEnabled` uit `sound.js`.
- Levert:
  - `AUDIO_EXT = ['mp3','wav','m4a','aac','ogg']`;
  - `groupFiles(files: {name: string, relPath: string}[]): { joker: F[], gokkast: F[], both: F[] }`. Een bestand waarvan een mapsegment in `relPath` gelijk is aan `joker` of `gokkast` (zonder verschil in hoofdletters) komt in die groep. Andere audiobestanden komen in `both`. Andere extensies worden genegeerd;
  - `createClipStore(dbName = 'dds_clips')`: `{ add(blob, name, group): Promise<id>, list(): Promise<ClipMeta[]>, get(id): Promise<Blob>, remove(id), clear() }`. Werkt IndexedDB niet, dan geeft alles een lege of onschadelijke uitkomst en `available: false`;
  - `createClipPlayer(store, { rng })`: `{ refresh(), playRandom(group: 'joker'|'gokkast'): Promise<void>, preview(id), count(group) }`. De pool van `playRandom` is de groep plus `both`. Nooit twee keer achter elkaar hetzelfde fragment, tenzij de pool 1 groot is. Er speelt niets als `!isEnabled()`. Tijdens het afspelen staat `duck(true)` aan en na afloop of bij een fout `duck(false)`. Het volume volgt `state.sound.volume`.

- [ ] **Stap 1:** schrijf de falende tests:
```js
test('groeperen via submappen', () => {
  const g = groupFiles([{ name: 'a.mp3', relPath: 'Geluidjes/a.mp3' }, { name: 'b.wav', relPath: 'Geluidjes/Joker/b.wav' },
    { name: 'c.m4a', relPath: 'Geluidjes/gokkast/c.m4a' }, { name: 'notes.txt', relPath: 'Geluidjes/notes.txt' }]);
  assertEqual(g.both.map(f => f.name), ['a.mp3']); assertEqual(g.joker.map(f => f.name), ['b.wav']); assertEqual(g.gokkast.map(f => f.name), ['c.m4a']);
});
test('losse bestanden zonder relPath komen in both', () => assertEqual(groupFiles([{ name: 'x.OGG', relPath: '' }]).both.length, 1));
test('clipstore: toevoegen, tonen, verwijderen, wissen', async () => { /* store met een unieke dbName per test; add 2, list 2, remove 1, list 1, clear, list 0 */ });
test('player: nooit twee keer achter elkaar hetzelfde', async () => { /* pool van 3, 50 keer pickNext (exporteer pickNext(pool, lastId, rng) als pure functie) */ });
test('player: geluid uit speelt niets', async () => { /* setEnabled(false); playRandom geeft resolve zonder Audio te maken (maak de Audio-constructor injecteerbaar) */ });
```
- [ ] **Stap 2:** draai de tests. Verwacht: `MISLUKT`.
- [ ] **Stap 3:** maak `clips.js`. De harness moet async tests ondersteunen. Breid `harness.js` uit als dat nog niet zo is.
- [ ] **Stap 4:** draai de tests. Verwacht: `ALLE TESTS GESLAAGD`.
- [ ] **Stap 5:** vul het `#clips-panel`:
  - de knop **"Kies een map met geluidjes"** (`<input type="file" webkitdirectory multiple>`) en **"Kies bestanden"** (`<input type="file" multiple accept="audio/*">`). Ondersteunt de browser geen `webkitdirectory` (te controleren met `'webkitdirectory' in document.createElement('input')`, en op iOS altijd), dan staat alleen "Kies bestanden" er;
  - na het kiezen gaan de bestanden door `groupFiles`, dan via `add` de opslag in, en daarna volgt `refresh()`;
  - een lijst gegroepeerd onder "Joker", "Gokkast" en "Allebei", met per fragment de knoppen ▶ en ×, en "Alles wissen" (met een bevestiging);
  - de uitleg "De fragmenten blijven alleen op dit apparaat bewaard." Is IndexedDB niet beschikbaar, dan staat er "Dit apparaat kan geen geluidjes bewaren."
- [ ] **Stap 6:** maak in `main.js` `ctx.clips = createClipPlayer(createClipStore())`. Controleer in de browser met een testmap met submappen `joker` en `gokkast` (maak 3 korte wav-bestanden met Python in de scratchpad): de hendel speelt een gokkastfragment, een joker speelt een jokerfragment, het effectgeluid gaat zachter, en met het geluid uit hoor je niets. Ververs, en de fragmenten staan er nog.

---

### Taak 12: Afronden: responsief, tv, toegankelijkheid en README

**Bestanden:**
- Wijzigen: CSS-bestanden waar nodig
- Maken: `README.md`, `robots.txt`, `assets/img/og-image.png` (optioneel; overslaan als het tijd kost)

- [ ] **Stap 1:** loop op 1920×1080 (tv), 1280×800, 1024×768, 768×1024 en 375×812 alle schermen door, plus het overlay van de gokkast en de jokers. Op 1920×1080 moet de tekst van de uitslag minstens 40 px zijn. Er mag nergens horizontaal gescrold worden.
- [ ] **Stap 2:** controleer het toetsenbord: Tab door de landing, het klaarzetten en het spel. De focus is altijd zichtbaar (een gouden rand). Spatie of Enter trekt aan de hendel of trekt een kaart. Esc sluit de overlays.
- [ ] **Stap 3:** zet in de systeeminstellingen reduced motion aan en controleer: er draait nog steeds iets, maar kort, zonder confetti of bewegingsonscherpte.
- [ ] **Stap 4:** schrijf de `README.md`: hoe je lokaal draait (`python -m http.server 8123`), dat de video als `assets/video/promo.mp4` (liggend, 16:9) komt, en hoe je host (map uploaden naar Netlify of Cloudflare Pages en het domein koppelen). Noem ook wat in fase 2 komt.
- [ ] **Stap 5:** draai de volledige testpagina (verwacht: `ALLE TESTS GESLAAGD`) en een volledig spel: landing → klaarzetten (4 spelers) → elke ronde → 5 keer de gokkast → 5 jokers → zandloper van 1 minuut → spelregelboekje aanpassen → verversen en alles is bewaard. Daarbij geen fouten in de console.

---

## Buiten dit plan (fase 2)
Offline werken (service worker en manifest), lettertypen zelf hosten (dat vraagt om fontbestanden te downloaden), "Bewaar als bestand" en "Laad bestand", rondeteksten aanpassen, het speeldoosje, en extra verfijning van animaties en geluid.
