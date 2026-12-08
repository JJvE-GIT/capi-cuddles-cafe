# Capi Café 1.0

Elke puzzel is een bestelling: los het bord op, maak het gerecht af en geef het aan je gasten. Cuddles (twee capy's per kleur) is de basis, de andere zes gerechten zijn Cuddles met een draai. De nieuwste is Sushi Roll: daar zit de bovenste rij vast aan de onderste.

- **Café**: de gasten van de volgende bestelling staan al te wachten. Tik op een gerecht om te zien hoe ver je bent, het nu te maken of er de hele kaart mee te vullen. Met de kwast kies je luifel, tegels, toonbank en lampen.
- **Village**: hetzelfde café, van buiten gezien. Elk opgelost bord wordt een bad langs de weg en bouwt mee aan de volgende bijzondere plek. Is die na acht baden af, dan levert hij iets aan de toonbank. Elke dag ligt er een cadeautje.
- **Scrapbook**: achttien gasten met hun harten en verhalen, zestien bijzondere plekken, 48 recepten en 31 stickers.
- **Wishes**: drie wensen van gasten tegelijk. Elke vervulde wens is een stempel, een volle kaart geeft iets voor het café.
- **Beta mode**: tik in Settings zeven keer snel op de titel. Dan verschijnt een schakelaar die alles openzet (`S.beta`), zonder je niveau of verzameling te veranderen.
- Seizoen, weer en tijd van de dag zijn in café en dorp gelijk.
- **Extras**: gerecht van de dag, adventskalender, Rush Orders, Best Capi Café, Capy School en Zen.

Alle borden zijn verschillend, hebben één oplossing en lopen per gerecht op in moeilijkheid.

## Mappen

- `src/js/cafe/` het café: gerechten, luik, badendorp, Extras, recepten, wensen en het plakboek
- `src/js/` de puzzel zelf, opslag, geluid, uitleg, winter en instellingen
- `src/data/puzzles.json` alle borden, gemaakt met `tools/`

```
node build.mjs              bouwt index.html
node build.mjs --check      is index.html bij?
node test.mjs               elk bord klopt, heeft één oplossing en komt maar één keer voor
node tools/reeks.mjs --check    de reeksen lopen alleen op
```

Het spel is `index.html` met de iconen, `manifest.webmanifest` en `sw.js` ernaast. Verhoog bij een nieuwe versie `VERSION` in `src/js/05-system.js` en de cachenaam in `sw.js`.
