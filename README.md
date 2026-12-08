# digitaaldobbelspel.nl

Het bekende cadeau-dobbelspel voor de hele familie, met een twist. De spelers gooien zelf met een echte dobbelsteen. De website is de digitale spellendoos met:
- de spelregelkaart per ronde;
- een blikken gokkast bij een 6 (Sint Slots of Santa Slots);
- een stapel jokerkaarten bij een 1;
- een zandloper (optioneel, met eigen tijd);
- eigen muziek bij de joker en de gokkast.

Er zijn twee thema's: **Sinterklaas** en **Kerst** (eigen knoppen, gokkastversiering, feestregen en het kerstnummer "Het groene vilt"). Het thema volgt de datum (Sinterklaas van 1 november t/m 5 december, Kerst van 6 december t/m 1 januari), tenzij je er zelf een kiest bij het klaarzetten. Thema's staan in `THEMES` in `js/data/defaults.js`.

De site is volledig statisch: HTML, CSS en JavaScript-modules, zonder bouwstap en zonder server-code.

## Lokaal draaien

```bash
python tools/serve.py
```

Open daarna http://localhost:8123. `tools/serve.py` is een kleine webserver die niets cachet, zodat wijzigingen direct zichtbaar zijn. `python -m http.server 8123` werkt ook.

Tests: open http://localhost:8123/tests/. Daar moet **ALLE TESTS GESLAAGD** staan. Houd die tab zichtbaar, want in een verborgen tab lopen animaties niet en wachten de gokkasttests.

## De video op de landingspagina

De video staat in **`assets/video/promo.mp4`** (liggend 16:9, H.264). Hij speelt automatisch zonder geluid en herhaalt zich; bezoekers kunnen het geluid aanzetten. De poster (`assets/img/video-poster.jpg`) is een beeld uit de video en staat er even tot de video speelt.

Nieuwe video? Vervang `promo.mp4` en zet de index vooraan, zodat hij direct start:

```bash
ffmpeg -i nieuwe-video.mp4 -c copy -movflags +faststart assets/video/promo.mp4
ffmpeg -ss 2.5 -i assets/video/promo.mp4 -frames:v 1 -q:v 4 assets/img/video-poster.jpg
```

## Online zetten

De site staat op **GitHub Pages**, gekoppeld aan `digitaaldobbelspel.nl` via het bestand `CNAME`. Een push naar `main` zet de nieuwe versie online.

Voor zoekmachines en deelvoorbeelden staan in `index.html` Open Graph-tags, een canonical-link en JSON-LD. Daarnaast staat er een korte vaste tekst die het script vervangt. `sitemap.xml` staat in `robots.txt`. Zet bij een grote inhoudelijke wijziging de `lastmod` in `sitemap.xml` op de nieuwe datum.

## Structuur

| Map | Wat |
|---|---|
| `index.html` | De enige pagina. Schermen: landing, klaarzetten, spel |
| `css/` | Stijl per onderdeel (`tokens.css` = kleuren en letters) |
| `js/data/defaults.js` | Standaardregels, gokkastacties en jokers |
| `js/core/` | Logica zonder interface: opslag, jokerstapel, gokkastuitslag, timer, geluid, geluidsfragmenten |
| `js/ui/` | Schermen en onderdelen (gokkast, jokers, zandloper, spelregelboekje) |
| `assets/` | Logo, favicon, knopafbeeldingen per thema, poster, video en het kerstnummer (`audio/het-groene-vilt.mp3`, speelt bij kerst als er geen eigen muziek is gekozen) |
| `tests/` | Testpagina in de browser (`tests/index.html`) |
| `tools/serve.py` | Lokale webserver zonder cache |
| `docs/` | Ontwerpen en plannen |

Opslag: spelers, instellingen, thema en een lopend spel staan in `localStorage` (sleutel `dds_state_v1`), eigen muziek in IndexedDB (`dds_clips`). Alles blijft op het apparaat.

## Later
- Thema "Algemeen" (staat bij het klaarzetten als "Binnenkort")
- Offline werken (service worker en manifest) en lettertypen zelf hosten
- "Bewaar als bestand" en "Laad bestand" voor spelers, regels en jokers
- Rondeteksten aanpassen in het spelregelboekje
- Een speeldoosje met een traditioneel Sinterklaasliedje
