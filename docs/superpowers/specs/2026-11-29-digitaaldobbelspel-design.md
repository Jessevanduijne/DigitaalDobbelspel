# digitaaldobbelspel.nl: ontwerp

*29 november 2026*

## Waarom

Vorig jaar maakte Jesse een prototype ("Dobbeldrank en de Sint", `dobbeldrank-slotmachine.html`) om met vrienden het Sinterklaas-dobbelspel te spelen. De **rondes, de slotmachine en de jokers** werkten goed en blijven. De uitvoering was amateuristisch en gericht op een vriendengroep (drankthema, vaste namen in de code, muziek waar rechten op zitten).

De nieuwe versie is een openbare website op **digitaaldobbelspel.nl** die **families** gebruiken bij pakjesavond. Hij moet inspelen op de **nostalgie van Sinterklaas**: de muziek, pepernoten, gezelligheid bij de haard, warme chocomel, stapels cadeaus en spanning. De vorm daarvoor is een **vintage spellendoos**.

## Hoe het spel werkt (gegeven, verandert niet)

- De spelers zitten rond een tafel met een stapel ingepakte cadeaus en gooien **met een echte dobbelsteen**, om de beurt.
- Er zijn drie rondes, elk met zes regels (één per worp). Op de worp volgt de regel, aan tafel uitgevoerd.
- **Gooi je een 1, dan trek je een jokerkaart. Gooi je een 6, dan draai je aan de gokkast.** Alleen daarvoor heeft de tafel de app actief nodig. Bij een 2 tot en met 5 lees je de regel van het scherm.
- De tafel bepaalt zelf wanneer een ronde voorbij is ("tot de cadeaus op zijn") en wisselt dan van ronde in de app.

## Doelen

1. Een **landingspagina** die nieuwsgierig maakt en in één oogopslag uitlegt wat het is. Met een video die Jesse aanlevert.
2. Een **onboarding** die voelt als het spel klaarzetten: spelers krijgen een gekleurde pion met naam.
3. Een **spelscherm** dat op één gedeeld scherm midden op tafel goed werkt (laptop, tablet of tv) en de regels, de gokkast, de jokerstapel en een optionele timer toont.
4. **Nostalgie en spanning**: de gokkast en de jokers zijn de hoogtepunten en moeten echt spannend aanvoelen.
5. **Direct speelbaar** met een goede standaardset regels, gokkastacties en jokers. Wie wil, kan alles aanpassen.
6. **Volgend jaar alles nog klaar**: spelers, eigen regels en geluidsfragmenten blijven bewaard op het apparaat.

## Wat het niet is (niet-doelen)

- **Geen digitale dobbelsteen** en geen beurtvolgorde-administratie. De app weet niet wie er aan de beurt is en vraagt niet wat er gegooid werd.
- Geen zitvolgorde, geen bijhouden wie welke cadeaus heeft, geen geschiedenislijst.
- Geen accounts, geen server, geen online multiplayer. Iedereen kijkt naar hetzelfde scherm.
- Geen opnamefunctie voor audio in de app (die zat in het prototype en vervalt).

## Wat het zeker niet moet worden (anti-doelen)

- **Geen drank- of casinogevoel.** Geen "Dobbeldrank", geen 🍺. De gokkast is speelgoed uit de doos, geen casinomachine.
- **Geen formulier-gevoel** bij het invoeren van spelers.
- **Geen auteursrechtelijk beschermde muziek** (het prototype bevat een nummer van Sub Focus, dat gaat eruit).
- Niet te druk of te klein om vanaf de bank op een tv te lezen.

## Randvoorwaarden

- Op Jesses laptop staat geen Node.js (wel Python). Er komt dus **geen bouwstap**.
- De site is volledig statisch en moet op elke gewone statische hosting draaien. De keuze voor hosting en het koppelen van het domein doet Jesse zelf, en vallen buiten deze bouw.
- De site is in het Nederlands.
- De site moet werken in recente versies van Chrome, Edge, Safari en Firefox, op een laptop, tablet (liggend en staand) en een tv-browser of gecaste tab. Op een telefoon moet hij bruikbaar zijn, maar daar ligt de nadruk niet.

## Gekozen aanpak

Drie opties zijn overwogen:

| Aanpak | Voordelen | Nadelen |
|---|---|---|
| **1. Statische site, losse HTML/CSS/JS-bestanden, geen bouwstap** *(gekozen)* | Geen installatie nodig, overal te hosten, eenvoudig, video en audio als losse bestanden | De structuur moet je zelf netjes houden, zonder framework |
| 2. Framework met bouwstap (Vite met Svelte of React) | Prettige structuur voor grote apps | Node.js moet eerst geïnstalleerd worden en elke wijziging moet gebouwd worden. Te zwaar voor deze omvang |
| 3. Eén HTML-bestand zoals het prototype | Makkelijk door te sturen | Wordt enorm met video en audio, slecht te onderhouden, past niet bij een echte website |

Jesse koos optie 1. JavaScript in ES-modules, geen externe frameworks. Google Fonts mag. Lokaal testen gaat met `python -m http.server`.

## Stijl: "Vintage spellendoos"

Jesse koos richting C uit de stijlvoorstellen (`.superpowers/brainstorm/stijl-richtingen.html`) en het idee van de doos (`.superpowers/brainstorm/doos-en-slots.html`).

- **Het centrale idee: de website ís de spellendoos.** Op de landingspagina ligt de doos dicht op groen vilt. Bij "Open de doos" gaat het deksel open. Tijdens het spel kijk je in de open doos, waar de onderdelen in vakjes liggen.
- **Kleuren:** crème karton (`#f2e6cf`), rood (`#b8302a`), goud/oker (`#e7b94a`), donkerbruine inkt (`#2b2118`) en groen vilt (`#1f5a43`). De pionkleuren zijn helder en goed van elkaar te onderscheiden.
- **Letters:** Bungee voor koppen en het logo, DM Serif Display (cursief) voor ondertitels en Nunito voor lopende tekst.
- **Textuur:** een subtiele kartonruis, dubbele rode randen als op een spellendoos en zachte schaduwen in de vakjes.
- **Sinterklaas:** pepernoten, kleine mijter- en cadeaudetails, warme gloed. Doseren: de doos is de drager, Sinterklaas is de smaak.
- **Logo:** het deksel van de doos is het logo. "DIGITAAL DOBBEL SPEL" staat op drie regels in Bungee, rood met een goudkleurige schaduw, in een crème kader met een dubbele rode rand. Daarnaast komt een **icoon** (favicon en app-icoon): een dobbelsteen in dezelfde stijl. De bouwer werkt het uit als SVG.

## Schermen en onderdelen

### 1. Landingspagina (`/`)
- De dichte doos (het logo) op groen vilt als blikvanger, met de knop **"Open de doos"**.
- Een **video** van Jesse. Tot die er is, staat er een nette plaatshouder (poster). Plaats en gedrag: zie "Video".
- Een korte uitleg "Zo werkt het" in drie stappen: *pak een dobbelsteen en ingepakte cadeaus → open de doos en zet de spelers klaar → gooi om de beurt, bij 1 een joker en bij 6 de gokkast.*
- Wat je nodig hebt: een dobbelsteen, cadeaus (een paar per persoon) en een scherm dat iedereen kan zien.
- De drie rondes kort uitgelegd, zodat iemand die het spel niet kent het begrijpt.
- Een voettekst met de domeinnaam.

### 2. Onboarding: "Het spel klaarzetten"
- Animatie: het deksel gaat open en in het bakje liggen pionnen.
- Per speler een **gekleurde pion met een naamlabel**. Toevoegen gaat met een "+"-pion, verwijderen en een andere kleur kiezen kan ook.
- **Minimaal 3 spelers**, maximaal 20 (genoeg voor grote families). Kleuren worden automatisch verdeeld. Bij meer spelers dan kleuren mogen kleuren dubbel voorkomen, met een tweede kenmerk zoals een streepje of rand.
- **Geen zitvolgorde**: de volgorde maakt niet uit.
- Optioneel stel je hier de **zandloper** in (minuten per ronde, standaard uit).
- Bewaarde spelers van vorige keer staan al klaar ("Vorige keer speelden: … Zelfde spelers?").
- Knop **"Begin met spelen"**.

### 3. Spelscherm: de open doos
Drie vakjes op het vilt. Liggend staan ze naast elkaar, staand onder elkaar:

- **Spelregelkaart**: de huidige ronde met titel en zes regels, elk met dobbelsteenogen. Regel 1 (joker) en regel 6 (gokkast) vallen op. Met de tabjes **1 · 2 · 3** wissel je van ronde. Een tik op regel 1 of 6 opent ook de joker of de gokkast.
- **De gokkast** (blikken speelgoed-gokkast, zie hieronder).
- **Jokerstapel** (zie hieronder) en de **zandloper** (timer, als die aan staat).
- Het **spelregelboekje** (instellingen) en de **geluidsknop** zijn altijd bereikbaar.
- Op een tv moet alles vanaf de bank leesbaar zijn. Bij gebruik zoomt het actieve onderdeel groot in beeld (de gokkast of een getrokken kaart) en daarna gaat het terug naar de doos.

### 4. De blikken speelgoed-gokkast
- Een blikken speelgoedmachine in rood, crème en goud, met lampjes, een bord "SINT SLOT" en een **hendel** die je omlaag trekt (klikken of slepen). Een knop werkt ook.
- **Drie rollen: WIE · DOET · MET**: speler, actie, andere speler. WIE en MET zijn nooit dezelfde speler. De rollen tonen **pion en naam**, zodat kinderen die nog niet lezen zichzelf herkennen.
- De rollen stoppen na elkaar, met spanning (vertragen, nog één tik doorlopen). Daarna volgt een winnaarseffect (lampjes, confetti of pepernoten) en een grote, goed leesbare zin, bijvoorbeeld *"Oma Ria steelt een cadeau van Lars!"*.
- **Standaardacties**, afgeleid van het prototype en op taal gecontroleerd:
  - pakt een cadeau voor (van de stapel of van iemand anders)
  - ruilt een cadeau met
  - steelt een cadeau van
  - geeft een cadeau aan
  - wisselt van plek met
  - slaat een beurt over samen met
  - geeft alle cadeaus aan
  - krijgt alle cadeaus van

### 5. Jokerkaarten
- Een stapel kaarten met een rood-gouden achterkant. Bij "Trek een joker" wordt er geschud, één kaart schuift eruit en draait om. De tekst is groot en leesbaar.
- **Standaardjokers** (uit het prototype, opgeschoond en op taal gecontroleerd):
  - Steel een cadeau. Dat cadeau is beschermd tot de volgende joker.
  - Je krijgt het cadeau waarvan iedereen samen vindt dat het het best bij je past.
  - Je krijgt het grootste cadeau (van de stapel of van iemand anders).
  - Je krijgt het kleinste cadeau (van de stapel of van iemand anders).
  - Raad wat er in een ingepakt cadeau zit (van de stapel, of van iemand anders als de stapel op is). Klopt het? Dan mag je het houden.
  - Niemand mag jouw cadeaus afpakken tot je volgende beurt (geldt niet voor doorgeven naar links of rechts).
  - Tornado! Alle cadeaus schuiven drie plekken naar links.
  - Ruil twee cadeaus tussen twee andere spelers. Jij bepaalt wie.
  - Draai aan de gokkast! *(opent direct de gokkast)*
  - Stem met z'n allen welk cadeau verplaatst wordt, en naar wie.
  - Je krijgt een cadeau van degene met de meeste cadeaus.
  - Steel een cadeau terug dat eerder van jou is gestolen. Is dat niet gebeurd? Dan gebeurt er niks.
  - Geef een cadeau aan iemand die het echt verdiend heeft, en vertel waarom.
  - Overtuig de rest dat je een bepaald cadeau echt nodig hebt. Niet overtuigd? Geen cadeau.
  - Wissel van plek met iemand naar keuze. De cadeaus blijven liggen.
  - Je krijgt van allebei je buren een cadeau!
- **Jokers met namen**: per speler maakt de app automatisch een kaart, bijvoorbeeld *"Je krijgt een cadeau van Oma Ria! Hoera!"*, met een wisselend uitroepje (Hoera!, Jippie!, Wow!, Leuk!, Yes!). Deze kaarten tellen mee in de stapel.

### 6. Spelregels per ronde (standaard)
| | Ronde 1: tot de cadeaus op zijn | Ronde 2: tot alle cadeaus uitgepakt zijn | Ronde 3: tot de tijd op is of de tafel stopt |
|---|---|---|---|
| ⚀ | Trek een jokerkaart | Trek een jokerkaart | Trek een jokerkaart |
| ⚁ | Pak een cadeau, maar pak het nog niet uit | Gooi nog een keer | Alle cadeaus gaan naar links of rechts. Jij bepaalt! |
| ⚂ | Helaas, niks | Pak een van je eigen cadeaus uit | Steel een cadeau van iemand |
| ⚃ | Kies een cadeau uit voor iemand anders (nog niet uitpakken) | Iedereen geeft een cadeau door naar rechts | Het spel draait om |
| ⚄ | Ruil een cadeau met een ander. Heb je niks? Steel er dan een. | Wijs iemand aan die een cadeau mag uitpakken | Geef een cadeau aan degene met de minste cadeaus |
| ⚅ | Draai aan de gokkast | Draai aan de gokkast | Draai aan de gokkast |

*(In het prototype had ronde 3 geen eindvoorwaarde. "Tot de tijd op is of de tafel stopt" is mijn invulling.)*

### 7. Spelregelboekje (instellingen)
Een boekje "uit de doos" (een paneel of overlay) met tabbladen:
- **Spelers**: terug naar het klaarzetten.
- **Spelregels**: de teksten van de rondes 2 tot en met 5 per ronde aanpassen. Regel 1 (joker) en 6 (gokkast) liggen vast.
- **Gokkast**: acties toevoegen, aanpassen en verwijderen (minimaal 1).
- **Jokers**: kaarten toevoegen, aanpassen en verwijderen (minimaal 1, de jokers met namen niet meegerekend). Een schakelaar zet de jokers met namen aan of uit.
- **Geluid**: alles aan of uit, het volume, en de **geluidsfragmenten** (zie hieronder).
- **Zandloper**: aan of uit, en het aantal minuten.
- Een knop **"Terug naar standaard"** per onderdeel.

### 8. Eigen geluidsfragmenten
- De knop **"Kies een map met geluidjes"** gebruikt een mapkiezer van de browser (bijvoorbeeld `<input type="file" webkitdirectory>`). Waar dat niet kan, zoals op een iPad of telefoon, wordt het **"Kies bestanden"** met meerdere tegelijk.
- Toegestane bestanden: mp3, wav, m4a/aac en ogg. Andere bestanden worden genegeerd.
- Staan er **submappen `joker` en `gokkast`** in, dan gelden die fragmenten alleen voor dat onderdeel. Bestanden direct in de hoofdmap gelden voor beide. Zonder submappen gelden alle fragmenten voor beide.
- Bij **het trekken aan de hendel** of **het trekken van een jokerkaart** speelt één willekeurig fragment uit de juiste groep. Het eigen machinegeluid gaat dan zachter. Liefst niet twee keer achter elkaar hetzelfde fragment.
- De fragmenten worden **in de browser bewaard (IndexedDB)** en blijven na het sluiten bestaan. Er is een lijst waarin je een fragment kunt afluisteren of verwijderen, en een knop om alles te wissen.
- Niets wordt geüpload. De fragmenten staan alleen op het apparaat waarop je ze kiest. Dat staat in de interface.

### 9. Geluid en muziek (algemeen)
- Eigen geluiden, gemaakt met Web Audio of als rechtenvrije (CC0) bestanden: het ratelen en tikken van de gokkast, de hendel, een belletje bij een winnaar, kaarten schudden en omdraaien, de zandloper die afloopt.
- *Mijn invulling:* een **speeldoosje** dat de melodie van een traditioneel Sinterklaasliedje speelt waarvan de rechten zijn verlopen, bijvoorbeeld bij het openen van de doos en als de zandloper op is. Muziek staat standaard **zacht**. Muziek en effecten zijn apart uit te zetten.
- Browsers spelen pas geluid af na een eerste klik. De knop "Open de doos" is die klik.

### 10. Bewaren
- In `localStorage`: spelers (naam en kleur), eigen regels, acties en jokers, de instellingen voor geluid en zandloper en de huidige ronde.
- In IndexedDB: de geluidsfragmenten.
- Elke lees- en schrijfactie staat in een try/catch. Zonder opslag (bijvoorbeeld een privévenster) werkt alles gewoon, alleen zonder bewaren.

### 11. Werkt ook zonder internet (extra)
- Een service worker bewaart de site na het eerste bezoek, zodat hij ook werkt als de wifi wegvalt. De video hoeft niet offline beschikbaar te zijn.
- Met een web-app-manifest kun je de site als app op een tablet zetten.

## Bestandsopzet (voorstel)

```
/index.html            landingspagina + app (één pagina, schermen wisselen)
/css/                  stijl (tokens, doos, gokkast, kaarten, ...)
/js/                   ES-modules: state/opslag, onboarding, gokkast, jokers, regels, geluid, fragmenten
/assets/video/         video van Jesse (+ poster)
/assets/img/           logo.svg, favicon, eventuele texturen
/assets/audio/         rechtenvrije geluidseffecten (indien niet met Web Audio)
/manifest.webmanifest, /sw.js
```

Of de landingspagina en de app één of twee HTML-pagina's zijn, mag de bouwer kiezen. Het moet wel aanvoelen als één doorlopende ervaring: de doos die opengaat.

## Toegankelijkheid en kwaliteit
- Alles is met het toetsenbord te bedienen. Spatie of Enter trekt aan de hendel of trekt een kaart.
- Er is voldoende contrast. Met `prefers-reduced-motion` vallen de grote animaties weg, maar de uitkomst blijft spannend door korte vertraging en geluid.
- Er zijn grote klikvlakken voor op een tablet.
- Op telefoonbreedte is er geen horizontaal scrollen.

## Aan de bouwer
- De exacte animaties (het deksel, de rollen, het schudden van de kaarten), de opbouw van de geluidseffecten en de vorm van de confetti of pepernoten.
- Het uitwerken van het logo en icoon binnen de beschreven stijl.
- De precieze indeling van het spelscherm op verschillende schermformaten, binnen de drie vakjes.
- De verdeling van de code over modules.
- De keuze van de liedmelodie voor het speeldoosje, zolang de rechten aantoonbaar zijn verlopen.

## Keuzes na de review (mijn invulling, door Jesse te controleren)
- **Jokerstapel:** de stapel is een echte geschudde stapel. Elke kaart komt één keer, en als de stapel op is wordt opnieuw geschud. Jokers met namen vormen samen **hooguit een derde van de stapel**. Bij meer spelers wordt een willekeurige selectie per schudronde gebruikt. Op een kaart met een naam staat de knop *"Ben jij het zelf? Trek opnieuw"*.
- **Zandloper:** één aftelklok met de knoppen start, pauze en reset. Wisselen van rondetabje zet de klok **niet** terug. Wel vraagt de app bij wisselen of je de zandloper opnieuw wilt starten. Is de tijd om, dan volgen een speeldoosje en een melding.
- **Bewaren voor volgend jaar:** de app vraagt de browser om de opslag te bewaren (`navigator.storage.persist()`) en raadt aan de site als app op het beginscherm te zetten. Daarnaast komt er in het spelregelboekje een knop **"Bewaar als bestand"** en **"Laad bestand"** (JSON) voor spelers, regels, acties, jokers en instellingen. Geluidsfragmenten gaan niet mee in dat bestand, want de map staat toch al op de computer.
- **Tv:** de tv is alleen een beeldscherm (een gecaste tab of een laptop via HDMI). De bediening gebeurt op het apparaat dat wordt gecast. Een afstandsbediening wordt niet apart ondersteund, maar toetsenbordbediening zit er al in.
- **Lettertypen** worden zelf gehost, zodat de site ook offline werkt. Er komt geen analytics. Na het verversen van de pagina ga je verder waar je was.

## Deadline en fasering
Het spel moet **op 5 december 2026 speelbaar** zijn.
- **Fase 1 (vóór 5 december):** landingspagina (met plaatshouder of video), klaarzetten met pionnen, spelscherm met de spelregelkaart en rondes, gokkast, jokers met namen, zandloper, basisgeluiden, bewaren in localStorage en een eenvoudig spelregelboekje (spelers, gokkastacties en jokers aanpassen, geluid aan of uit). Ook de eigen geluidsfragmenten, omdat Jesse die gebruikt bij het spelen. Daarbij volstaat de mapkiezer met opslag in IndexedDB, plus een lijst om fragmenten af te luisteren en te wissen.
- **Fase 2 (daarna):** offline werken en het manifest, "Bewaar als bestand" en "Laad bestand", rondeteksten aanpassen, het speeldoosje en extra verfijning van animaties en geluid.

## Techniek van de gokkast
Het prototype haperde door de aanpak, niet door HTML en JavaScript zelf. Het wisselde losse tekst om (`innerHTML`) tijdens een oneindige CSS-animatie, waardoor de rol versprong. De nieuwe aanpak:
- Elke rol is een **3D-trommel in CSS**: de vakjes staan in een cirkel (`rotateX` en `translateZ`), zoals de echte trommel in een blikken gokkast.
- **Vooraf staat de uitkomst vast.** De eindhoek wordt berekend zodat het gekozen vakje precies voor het venster stopt. Er wordt één animatie gestart met de **Web Animations API**, met snel aanlopen, uitdraaien en een kleine terugvering. Tijdens het draaien wordt er niets aan de inhoud veranderd.
- De animatie gebruikt alleen `transform` en `filter` (een lichte bewegingsonscherpte bij hoge snelheid), dus het blijft vloeiend, ook op een tablet.
- Geluid wordt gekoppeld aan de werkelijke hoek (een tikje per vakje) via `requestAnimationFrame`. Zo klopt het geratel met wat je ziet.
- Er is geen externe bibliotheek nodig. Valt het in de praktijk tegen, dan is GSAP (gratis, via cdnjs) de reserve.

## Video
- **Een eigen mp4, liggend** (16:9), zelf gehost in `/assets/video/`. Geen YouTube of Vimeo, dus geen cookies van derden en geen cookiemelding.
- *Mijn invulling:* de video staat groot op de landingspagina, in een "tv"-lijstje of op het vilt naast de doos. Hij speelt **automatisch, zonder geluid en in een lus** (`autoplay muted loop playsinline`), met een duidelijke knop **"🔊 Geluid aan"**. Zo werkt hij als sfeerfilmpje en ook als filmpje met uitleg. Er is een posterafbeelding, zodat de pagina direct iets laat zien. Met `prefers-reduced-motion` speelt hij niet automatisch.
- Tot Jesse de video aanlevert, staat er een plaatshouder met een poster. Het bestand komt in `/assets/video/promo.mp4`.
- De service worker slaat de video niet op.
