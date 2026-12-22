# De Vecta Vrijdag

Een digitaal bedrijfskrantje in de stijl van een ouderwetse krant. Ik heb dit project stap voor stap in VS Code gebouwd om HTML, CSS, JavaScript en Git te leren.

## Wat zit erin?

- Een krantenvoorpagina met korte, fictieve nieuwsberichten.
- **Quiz van de week:** elke maandag een andere interne kennisvraag, met uitleg na je antwoord. Na zes vragen begint de reeks opnieuw.
- **Van de kalender:** de volgende drie Nederlandse feestdagen, met icoontjes en een afteller.
- Een analoge klok met datum en het weer voor Zoetermeer. De achtergrond verandert met het weer en wordt donker als het nacht is.
- **De beursbrief:** Apple, EUR/USD, goud en zilver. De koersen kunnen vertraagd zijn.

## Zelf openen

1. Download of kloon deze repository.
2. Open `index.html` in je browser. Je hoeft niets te installeren.
3. Klik op een quizantwoord. Voor het actuele weer en de koersen heb je internet nodig.

## Hoe zit het in elkaar?

| Bestand | Doet dit |
| --- | --- |
| `index.html` | De inhoud en indeling van de krant |
| `style.css` | De krantenstijl, klok en weersachtergrond |
| `script.js` | De quiz, klok, feestdagen en het ophalen van weer en koersen |

Weerdata komt van [Open-Meteo](https://open-meteo.com/), koersen van [TradingView](https://www.tradingview.com/).

## Proefeditie

`main` is de basisversie. Op `proefeditie` oefen ik met wijzigingen zonder de basisversie aan te passen. Dit is een los prototype; het is niet gekoppeld aan het Vecta Verde-dashboard en leest geen persoonlijke agenda’s.