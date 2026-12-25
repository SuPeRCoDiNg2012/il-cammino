# Il Cammino — sito del progetto

Pagina unica del progetto **«Il Cammino — Da León a Santiago»** (13 giorni, 312,7 km a piedi, 26 giugno – 8 luglio 2026, film di Zeno Astolfi).

Contenuto della pagina:

- **Hero** con fotogramma del film e titolo.
- **Trailer incorporato** (video locale 720p, funziona senza YouTube).
- **Il film**: versione poetica (12:58) e versione cronologica (12:28), con link a YouTube.
- **Percorso**: mappa del viaggio da León a Santiago (SVG) e le 13 tappe con date e chilometri.
- **Capitoli**: prologo, dieci capitoli e crediti (con link al minuto esatto su YouTube).
- **15 fotografie** fermo immagine del film, con ingrandimento (lightbox).
- **QR code** della pagina, pronto per poster e foto stampate.

Tutte le immagini vengono dal film. Nessuna foto stock, nessuna immagine generata.

## Struttura

```
index.html
assets/
  css/style.css
  js/config.js      <- impostazioni (indirizzo sito, ID YouTube)
  js/main.js
  fonts/            Playfair Display + Montserrat (woff2)
  foto/grid/        15 foto 960x540 (griglia)
  foto/full/        15 foto 1920x1080 (lightbox)
  img/              hero, poster trailer, copertine, og, favicon
  video/            trailer_720.mp4 (trailer incorporato)
  qr/               qr.png (2048 px) e qr.svg
tools/make_qr.py    rigenera il QR con l'indirizzo definitivo
```

## Pubblicare su Vercel

1. Su [vercel.com/new](https://vercel.com/new) scegli **Import Git Repository** e seleziona `il-cammino`.
2. Framework Preset: **Other**. Build Command: vuoto. Output Directory: `.` (radice). Install Command: vuoto.
3. Premi **Deploy**. Non servono variabili d'ambiente: è un sito statico.

Dopo il deploy controlla l'indirizzo assegnato da Vercel (di solito `https://il-cammino.vercel.app`).
Se è diverso, aggiorna l'indirizzo in questi punti:

- `assets/js/config.js` → `siteUrl`
- `assets/css` non serve
- `index.html` → tag `canonical`, `og:url`, `og:image`
- rigenera il QR: `python tools/make_qr.py https://nuovo-indirizzo.vercel.app`

## Dopo il caricamento su YouTube

Apri `assets/js/config.js` e incolla gli ID dei video (la parte dopo `watch?v=`):

```js
youtube: {
  trailer: "ID_TRAILER",
  film: "ID_FILM_POETICO",
  cronologico: "ID_CRONOLOGICO",
  playlist: ""
}
```

Appena gli ID sono presenti:

- i capitoli diventano link a YouTube che partono dal minuto giusto;
- le card del film aprono YouTube e appare «Guarda su YouTube»;
- sotto il trailer compare il link «Guarda su YouTube».

## QR code per poster e foto stampate

- File pronti: `assets/qr/qr.png` (2048×2048) e `assets/qr/qr.svg` (vettoriale, per la stampa).
- Per rigenerarli con l'indirizzo definitivo:

```bash
python tools/make_qr.py https://il-cammino.vercel.app
```

Servono `pip install qrcode pillow`. Il QR ha il bordo bianco di sicurezza: stampalo su fondo chiaro o dentro un riquadro bianco.

## Anteprima in locale

```bash
python -m http.server 8000
```

Poi apri `http://localhost:8000`.
