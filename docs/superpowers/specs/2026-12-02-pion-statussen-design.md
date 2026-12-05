> **Geparkeerd** (4 december 2026): Jesse wil eerst het bestaande spel verbeteren. Niet uitvoeren zonder nieuw akkoord.

# Pionnen en statussen op het spelscherm: kort ontwerp

*2 december 2026 · moet af zijn vóór 5 december · "houd het simpel"*

## Waarom
Jesse wil de spelers zelf in beeld op het spelscherm. Een pion kan een status krijgen, zoals "kan niet bestolen worden". Een paar jokers zijn eigenlijk al statussen, maar die moet de tafel nu onthouden.

## Wat er verandert
1. **Spelscherm:** de gokkast en de jokerstapel worden **kleine knoppen**. Er komt een **rij met alle pionnen**, met een badge per status.
2. **Twee statussen** (meer niet, vanwege de deadline):
   - 🛡️ **Beschermd**: niemand mag cadeaus van deze speler afpakken.
   - ⏸️ **Slaat een beurt over**
3. **Een status loopt af bij de volgende joker** (besloten door Jesse). Elke getrokken jokerkaart wist eerst alle statussen en zet daarna het effect van de nieuwe kaart. Met de hand weghalen kan altijd.
4. **Koppelen, twee kanten op:**
   - **Eerst de pion:** tik op een pion. Je krijgt een klein menu met "Trek een joker voor …", "Draai aan de gokkast" en de twee statussen aan of uit.
     - Trek je een joker vanuit dit menu en geeft die kaart een status, dan gaat de status meteen naar deze pion.
   - **Eerst de joker:** geeft de getrokken kaart een status, dan staat er op de kaart **"Voor wie?"** met de pionnen. Een tik zet de status. Kaarten zonder status vragen niets.
5. **De gokkast houdt rekening met statussen:**
   - **Overslaan:** bij "slaat een beurt over samen met" krijgen WIE én MET automatisch ⏸️.
   - **Beschermd:** bij acties die cadeaus afpakken ("steelt een cadeau van" en "krijgt alle cadeaus van") wordt een beschermde speler nooit gekozen als MET.
     - Zijn alle andere spelers beschermd, dan kiest de gokkast een andere actie.
     - Kan dat ook niet, dan telt de bescherming niet.
   - De gokkast blijft willekeurig, ook als je hem vanuit een pion opent.
6. **Nieuwe standaardjokers** (door Jesse bevestigd op 2 december; foto- en terugleg-joker geschrapt). Exacte teksten:
   - Gooi nog een keer.
   - Gooi nog twee keer.
   - Pak het langste cadeau weg bij iemand anders.
   - Ruil je kleinste cadeau met het grootste cadeau op tafel.
   - Wissel van plek met je linker- of rechterbuur. Jij kiest. De cadeaus blijven liggen.
   - Kies twee spelers die jou een cadeau geven.
   - Zing met je mond vol pepernoten een liedje dat de groep kiest. Gelukt? Pak een cadeau van iemand anders.
   - Schenk binnen 5 minuten voor iedereen wat te drinken in en gooi daarna nog een keer. Weiger je? Dan sla je een beurt over. *(geen automatische status; met de hand zetten)*
   - Geef je grootste cadeau aan iemand die nog niks heeft. Heeft iedereen al iets? Dan gebeurt er niks.
   - Wissel van plek met degene met de minste cadeaus. De cadeaus blijven liggen.
   - Helaas, sla een beurt over. → **⏸️**

   Bestaande jokers die veranderen:
   - "Steel een cadeau. Dat cadeau is beschermd tot de volgende joker." → **🛡️**
   - "Niemand mag jouw cadeaus afpakken tot de volgende joker. Doorgeven naar links of rechts mag wel." → **🛡️** (was: "tot je volgende beurt (geldt niet voor doorgeven…)").

   Totaal: 27 standaardjokers.

## Aanpak (gekozen: 1)
| | Aanpak | Afweging |
|---|---|---|
| **1** | Statussen staan als lijstje op de speler (`player.statuses`). Een vaste tabel herkent standaardjokers aan hun tekst en geeft het bijbehorende effect. | Klein, raakt de opslag en het boekje bijna niet. Eigen jokers geven geen status, maar die kun je met de hand zetten. |
| 2 | Jokers worden objecten met een effect dat je in het boekje kiest. | Flexibeler, maar te veel werk en risico voor 5 december. |

## Niet in deze ronde
- Eigen statussen maken, of statussen kiezen voor eigen jokers.
- Beurten tellen.
- De jokers met namen ("Je krijgt een cadeau van Oma!") vragen niet "voor wie".

## Keuzes die ik zelf heb gemaakt (te controleren)
- **Bestaande opslag:** wie al gespeeld heeft (alleen Jesse, tijdens het testen) houdt de oude 16 jokers tot "Terug naar standaard". Een nieuwe speler krijgt de nieuwe set.
- **Nieuw spel wist statussen:** bij klaarzetten vanaf de landingspagina gaan alle statussen weg. Midden in het spel spelers aanpassen laat ze staan.
- **Uitleg in beeld:** onder de pionnen staat kort: "Statussen verdwijnen bij de volgende joker. Tik op een pion om iets te veranderen."
- Een kaart met een naam van een speler of de gokkastjoker geeft geen status.

## Aan de bouwer
De precieze vormgeving van de pionnenrij, de kleine knoppen en het pionmenu, in de stijl van de doos. De oude spelregelkaart links blijft zoals hij is.
