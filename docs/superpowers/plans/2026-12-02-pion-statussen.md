> **Geparkeerd** (4 december 2026): Jesse wil eerst het bestaande spel verbeteren. Niet uitvoeren zonder nieuw akkoord.

# Pionnen en statussen: bouwplan

> **Voor agents die dit uitvoeren:** VERPLICHTE SUB-SKILL: gebruik superpowers:subagent-driven-development (aanbevolen) of superpowers:executing-plans om dit plan taak voor taak uit te voeren. De stappen gebruiken checkboxen (`- [ ]`) om de voortgang bij te houden.

**Doel:**
- Op het spelscherm komen een rij pionnen met de statussen 🛡️ (beschermd) en ⏸️ (slaat een beurt over), een kleine gokkastknop en een kleine jokerknop.
- Statussen worden gekoppeld via de pion (eerst de pion) of via de jokerkaart (eerst de joker).
- Daarbij komen 11 nieuwe jokers.

**Architectuur:**
- Statussen staan als `player.statuses: string[]` in de bestaande state.
- Een nieuwe pure module `js/core/statuses.js` bevat de regels: zetten, wissen, effecten van jokers en een gokkastkeuze die beschermde spelers ontziet.
- De interface (`game.js`, `joker-deck.js`, `slot-machine.js`) gebruikt die module.

**Techniek:** zoals fase 1 (vanilla ES-modules, geen bouwstap, tests op `http://localhost:8123/tests/`).

**Ontwerp:** `docs/superpowers/specs/2026-12-02-pion-statussen-design.md`. Lees ook `docs/superpowers/specs/2026-11-29-digitaaldobbelspel-design.md` voor de stijl.

## Algemene randvoorwaarden
- Klaar vóór 5 december 2026. Houd het simpel: alleen de statussen `beschermd` en `overslaan`.
- Een status loopt af bij de **volgende getrokken joker** (alle statussen weg, daarna het effect van de nieuwe kaart). Weghalen met de hand kan altijd.
- De jokerteksten staan **letterlijk** in het ontwerp, §6 (27 standaardjokers).
- Alle tekst in de interface is Nederlands, in de stijl van de vintage spellendoos.
- Testserver: `python tools/serve.py`. Laat het browserpaneel zichtbaar, want in een verborgen tab lopen animaties niet.

## Waar de review op moet letten
1. **Alle spelers behalve WIE zijn beschermd** en de gokkast valt op "steelt een cadeau van": dan volgt een andere actie. Is er geen andere actie, dan telt de bescherming niet. Er mag nooit een crash of een eindeloze lus komen. Getest in taak 2.
2. **Oude opslag zonder `statuses`, of met onbekende statussen:** laden geeft `[]` of alleen de bekende statussen. Getest in taak 2.
3. **Een joker trekken via het pionmenu terwijl de gokkast draait** of al een joker getrokken wordt: dit wordt genegeerd, met de bestaande `busy`-vlag. Getest in taak 3 (browser).
4. **Een pion verwijderen bij het klaarzetten** terwijl die een status had: de status gaat mee weg, en er gebeurt niets fout bij de "voor wie"-keuze. Gedekt doordat de statussen op het spelerobject staan.
5. **Op een telefoon (375 px)** passen 10 pionnen in de rij zonder horizontaal scrollen; de rij loopt door op een volgende regel. Getest in taak 3 (browser).

---

### Taak 1: Jokers en de effecttabel

**Bestanden:**
- Wijzigen: `js/data/defaults.js`
- Testen: `tests/defaults.test.js`

**Interfaces:**
- Levert: `DEFAULT_JOKERS` (27 teksten), `JOKER_EFFECTS: Record<string, 'beschermd'|'overslaan'>` (sleutel is de exacte jokertekst) en `DEFAULT_ACTIONS[i].takesFrom: true` bij `steelt een cadeau van` en `krijgt alle cadeaus van`.
- Levert ook `DEFAULT_ACTIONS[i].effect: 'overslaan'` bij `slaat een beurt over`.

- [ ] **Stap 1:** pas `tests/defaults.test.js` aan. Verander de test met "8 acties, 16 jokers" in 27 jokers en voeg toe:
```js
test('jokereffecten', () => {
  assertEqual(JOKER_EFFECTS['Helaas, sla een beurt over.'], 'overslaan');
  assertEqual(JOKER_EFFECTS['Steel een cadeau. Dat cadeau is beschermd tot de volgende joker.'], 'beschermd');
  assertEqual(JOKER_EFFECTS['Niemand mag jouw cadeaus afpakken tot de volgende joker. Doorgeven naar links of rechts mag wel.'], 'beschermd');
  Object.keys(JOKER_EFFECTS).forEach(k => assert(DEFAULT_JOKERS.includes(k), k));
});
test('acties met afpakken en overslaan', () => {
  assertEqual(DEFAULT_ACTIONS.filter(a => a.takesFrom).map(a => a.face), ['steelt een cadeau van', 'krijgt alle cadeaus van']);
  assertEqual(DEFAULT_ACTIONS.find(a => a.effect === 'overslaan').face, 'slaat een beurt over');
});
```
- [ ] **Stap 2:** draai de tests. Verwacht: `MISLUKT`.
- [ ] **Stap 3:** pas `defaults.js` aan volgens het ontwerp, §6: joker 6 krijgt de nieuwe tekst, de 11 nieuwe teksten komen erbij, en `JOKER_EFFECTS` en de actievelden worden toegevoegd. Zorg dat `store.js` bij `cleanActions` de velden `takesFrom` en `effect` doorgeeft.
- [ ] **Stap 4:** draai de tests. Verwacht: `ALLE TESTS GESLAAGD`. De bestaande test "store: ongeldige waarden hersteld" verwacht `jokers.length` 16; pas die aan naar `DEFAULT_JOKERS.length`.

### Taak 2: De module statuses.js en de opslag

**Bestanden:**
- Maken: `js/core/statuses.js`, `tests/statuses.test.js`
- Wijzigen: `js/core/store.js` (`cleanPlayers`)

**Interfaces:**
- Levert:
  - `STATUSES = { beschermd: { icon: '🛡️', label: 'Beschermd' }, overslaan: { icon: '⏸️', label: 'Slaat een beurt over' } }`;
  - `hasStatus(player, s): boolean`;
  - `setStatus(players, id, s, on = true): Player[]` (geeft een nieuwe array terug, zonder dubbele statussen);
  - `clearAllStatuses(players): Player[]`;
  - `jokerEffect(text): 'beschermd'|'overslaan'|null`;
  - `pickSpinForPlayers(players, actions, rng = Math.random): { wie, actie, met }` (indexen). Bij een actie met `takesFrom` wordt MET gekozen uit de spelers die niet beschermd zijn (en niet WIE). Is dat leeg, dan probeert hij andere acties zonder `takesFrom`. Lukt ook dat niet, dan valt hij terug op `pickSpin` zonder de bescherming.

- [ ] **Stap 1:** schrijf de falende tests in `tests/statuses.test.js`:
  - setStatus voegt een status één keer toe en kan hem weer weghalen;
  - clearAllStatuses maakt alle statussen leeg;
  - jokerEffect geeft voor een onbekende tekst `null`;
  - pickSpinForPlayers: met de spelers A, B (beschermd), C en alleen de actie `{face:'steelt een cadeau van', takesFrom:true}` is MET nooit B (500 keer);
  - pickSpinForPlayers: met A, B (beschermd), C (beschermd), acties `[steelt (takesFrom), {face:'geeft een cadeau aan'}]` en WIE A, is de actie dan altijd "geeft". Forceer WIE A met een vaste rng: zoek de eerste uitkomst waarbij wie === 0, of draai 300 keer en controleer elke uitkomst waarbij wie === 0;
  - pickSpinForPlayers: iedereen behalve WIE beschermd en alleen afpak-acties geeft toch een geldige uitslag (wie !== met).
  - store: `players: [{name:'A', statuses:['beschermd','raar']}]` geeft `['beschermd']`, en zonder het veld geeft het `[]`. Zet deze tests in `store.test.js`.
- [ ] **Stap 2:** draai de tests. Verwacht: `MISLUKT`.
- [ ] **Stap 3:** schrijf `statuses.js` en breid `cleanPlayers` uit.
- [ ] **Stap 4:** draai de tests. Verwacht: `ALLE TESTS GESLAAGD`.

### Taak 3: Spelscherm, pionmenu, koppeling met joker en gokkast

**Bestanden:**
- Wijzigen: `js/ui/game.js`, `css/game.css`, `js/ui/joker-deck.js`, `css/jokers.css`, `js/ui/slot-machine.js`, `js/ui/setup.js`
- Testen: `tests/joker.test.js`, `tests/slot.test.js`

**Interfaces:**
- Gebruikt: alles uit taak 2.
- Levert:
  - `ctx.openJoker(forPlayerId?: string)`;
  - `ctx.openSlot()`, zoals nu;
  - `ctx.renderPawns()`;
  - `mountJokerDeck(..., { animScale })`: `draw(forPlayerId?)` geeft de kaart, met `card.effect` gezet;
  - `createSlotMachine`: gebruikt `pickSpinForPlayers` en roept `onResult({ ..., effect })` aan. De gokkast zet zelf geen state; dat doet `game.js` in `onResult`.

- [ ] **Stap 1:** schrijf de falende tests:
  - `joker.test.js`: `draw()` wist eerst alle statussen in `ctx.state.players`. Zet vooraf `overslaan` op speler a en controleer dat die na het trekken weg is. Gebruik daarvoor `ctx.save`, `ctx.renderPawns` als no-op en een deck met alleen de joker `'Helaas, sla een beurt over.'`. Na `draw('b')` heeft speler b `overslaan`.
  - `slot.test.js`: met de acties `[{face:'slaat een beurt over', sub:'samen met', verb:'slaat een beurt over samen met', effect:'overslaan'}]` bevat de uitkomst van `spin()` `result.effect === 'overslaan'`.
- [ ] **Stap 2:** draai de tests. Verwacht: `MISLUKT`.
- [ ] **Stap 3:** **joker-deck.js**:
  - `draw(forPlayerId)` doet eerst `state.players = clearAllStatuses(state.players)`;
  - daarna `card.effect = jokerEffect(card.text)`;
  - is `forPlayerId` gegeven en is er een effect, dan volgt `setStatus` en de knoppen tonen "🛡️ Oma is beschermd";
  - zonder `forPlayerId` maar met een effect, toont `renderActions` de vraag **"Voor wie?"** met pionknoppen. Een tik zet de status, en daarna `ctx.save()` en `ctx.renderPawns?.()`;
  - in alle gevallen na het trekken `ctx.save()` en `ctx.renderPawns?.()`.
- [ ] **Stap 4:** **slot-machine.js**: vervang `pickSpin(...)` door `pickSpinForPlayers(players, actions)`. Neem in het resultaat `effect: actie.effect || null` op.
- [ ] **Stap 5:** **game.js**:
  - het middenvak wordt de **pionnenrij**: een grid van pionknoppen met naam en statusbadges, plus de uitleg "Statussen verdwijnen bij de volgende joker · tik op een pion";
  - het rechtervak krijgt twee **compacte knoppen**: de mini-jokerstapel (kleiner, 80×110) met "Trek een joker", en een klein blikken gokkast-icoon met "Gokkast". De zandloper blijft eronder;
  - een tik op een pion opent een **pionmenu** (een klein kartonnen paneel via `openStage` of een popover) met:
    - "🃏 Trek een joker voor {naam}", dat `ctx.openJoker(id)` aanroept;
    - "🎰 Draai aan de gokkast";
    - de schakelaars 🛡️ en ⏸️, die `setStatus`, `save` en `renderPawns` aanroepen;
  - `onResult` van de gokkast: bij `effect === 'overslaan'` zet hij die status op WIE en MET, en roept `save` en `renderPawns` aan.
- [ ] **Stap 6:** **setup.js**: is het geen spel dat al loopt (`!midGame`), dan volgt `state.players = clearAllStatuses(players)`. De bestaande `statuses` blijven bewaard bij het samenstellen van de spelers. Neem `statuses` mee bij het opbouwen van `rows`, en `players` uit `rows`.
- [ ] **Stap 7:** draai de tests. Verwacht: `ALLE TESTS GESLAAGD`.
- [ ] **Stap 8:** controleer in de browser (1280×800, 768×1024, 375×812):
  - pion → menu → beschermd, en de badge verschijnt;
  - joker trekken → alle badges weg;
  - joker "Helaas, sla een beurt over" → "Voor wie?" → badge ⏸️;
  - pion → "Trek een joker voor …" → het effect komt direct op die pion;
  - de gokkast met "slaat een beurt over" → ⏸️ op beide spelers;
  - geen horizontaal scrollen en geen fouten in de console.
- [ ] **Stap 9:** maak een commit (`git add -A` en een commit met de co-auteurregel). Pushen gebeurt pas na akkoord van Jesse.

### Taak 4: Afronden
- [ ] Draai de volledige testpagina (verwacht: `ALLE TESTS GESLAAGD`) en speel een korte ronde in de browser.
- [ ] Laat één onafhankelijke reviewer (op het sterkste model) de gewijzigde bestanden lezen, met de lijst "Waar de review op moet letten". Herstel de belangrijke punten met eerst een falende test.
