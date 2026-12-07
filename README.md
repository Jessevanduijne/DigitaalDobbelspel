# digitaaldobbelspel.nl

Het Sinterklaas-dobbelspel voor de hele familie. De spelers gooien zelf met een echte dobbelsteen. De website is de digitale spellendoos met:
- de spelregelkaart per ronde;
- een blikken gokkast (bij een 6);
- een stapel jokerkaarten (bij een 1);
- een zandloper;
- eigen geluidsfragmenten.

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

Upload de hele map, zonder `tests/`, `spikes/`, `docs/`, `tools/` en `.superpowers/`, naar een statische host. Bijvoorbeeld:
- **Netlify** of **Cloudflare Pages**: sleep de map in het dashboard (of koppel een Git-repository) en voeg daarna bij "Domains" `digitaaldobbelspel.nl` toe. Zet bij je domeinregistrar de DNS-records die de host noemt.
- **GitHub Pages** kan ook. Zet dan een bestand `CNAME` met de domeinnaam in de hoofdmap.

## Structuur

| Map | Wat |
|---|---|
| `index.html` | De enige pagina. Schermen: landing, klaarzetten, spel |
| `css/` | Stijl per onderdeel (`tokens.css` = kleuren en letters) |
| `js/data/defaults.js` | Standaardregels, gokkastacties en jokers |
| `js/core/` | Logica zonder interface: opslag, jokerstapel, gokkastuitslag, timer, geluid, geluidsfragmenten |
| `js/ui/` | Schermen en onderdelen (gokkast, jokers, zandloper, spelregelboekje) |
| `assets/` | Logo, favicon, knopafbeeldingen per thema, poster, video en het kerstnummer (`audio/het-groene-vilt.mp3`, speelt bij kerst als er geen eigen muziek is gekozen) |

Opslag: spelers en instellingen staan in `localStorage` (sleutel `dds_state_v1`), eigen geluidsfragmenten in IndexedDB (`dds_clips`). Alles blijft op het apparaat.

## Fase 2 (na pakjesavond)
- Offline werken (service worker en manifest) en lettertypen zelf hosten
- "Bewaar als bestand" en "Laad bestand" voor spelers, regels en jokers
- Rondeteksten aanpassen in het spelregelboekje
- Een speeldoosje met een traditioneel Sinterklaasliedje
