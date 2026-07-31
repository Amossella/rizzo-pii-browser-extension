# rizzo-pii-browser-extension

Estensione browser (Chrome/Edge, Manifest V3) per usare [rizzo-pii](https://github.com/Rizzo-AI-Academy/rizzo-pii) direttamente dal browser: incolli un testo o un PDF, l'estensione lo invia al motore di anonimizzazione **locale** e ti restituisce il testo anonimizzato pronto da copiare e incollare in ChatGPT/Claude/Gemini.

> Nessun dato lascia mai il tuo computer. L'estensione è solo un client leggero verso il server Flask locale già incluso nell'app desktop [rizzo-pii](https://github.com/Rizzo-AI-Academy/rizzo-pii) — questo repository **non** contiene il modello né il motore di anonimizzazione.

![100% locale](https://img.shields.io/badge/100%25-LOCALE-7c3aed?style=for-the-badge)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue?style=for-the-badge)

## Come funziona

```
Tu → popup estensione → http://127.0.0.1:5000 (o 5005) → motore rizzo-pii (sul tuo PC) → testo anonimizzato
```

L'estensione non fa nient'altro che chiamare l'endpoint `/analyze` del backend Flask che gira già in locale quando apri (o avvii in background) l'app desktop rizzo-pii. Tutta l'intelligenza — il modello mmBERT da 0.3B parametri, i controlli regex/checksum per CF/IBAN/P.IVA — resta nel [repository originale](https://github.com/Rizzo-AI-Academy/rizzo-pii).

## Funzionalità

- Due tab: incolla testo libero, oppure trascina/scegli un PDF
- Indicatore di stato (verde/rosso) del server locale
- Tasto **"Copia testo anonimizzato"** per incollarlo subito nel tuo LLM preferito
- Statistiche sulle PII rilevate (quante, di che tipo)
- Mappa di riconversione placeholder → valore reale, visibile solo in locale (mai inviata al cloud)
- Porta/host del server configurabili (utile se il backend gira su una porta diversa da quella di default)

## Installazione

### 1. Prerequisito: rizzo-pii deve girare in locale

Scarica e installa l'app da [rizzo-pii/releases](https://github.com/Rizzo-AI-Academy/rizzo-pii/releases/latest) (Windows / macOS / Linux). L'estensione ha bisogno che il backend risponda su `http://127.0.0.1:5000` (o `5005`, a seconda della versione/installazione).

> 💡 Suggerimento: se non vuoi tenere aperta la finestra dell'app, puoi avviare solo l'eseguibile `backend`/`backend.exe` incluso nella cartella di installazione (ad es. mettendolo in avvio automatico), senza la UI grafica.

### 2. Carica l'estensione

1. Scarica questo repository (`Code → Download ZIP`, oppure `git clone`)
2. Apri `chrome://extensions` (o `edge://extensions`)
3. Attiva **"Modalità sviluppatore"**
4. Clicca **"Carica estensione non pacchettizzata"** e seleziona la cartella del repository (quella con `manifest.json`)

### 3. Usala

Clicca sull'icona dell'estensione, incolla il testo (o scegli un PDF), clicca **Anonimizza**, poi **Copia testo anonimizzato**.

## Struttura del repository

```
.
├─ manifest.json      Manifest V3
├─ popup.html          UI del popup
├─ popup.css           stile
├─ popup.js            logica: chiamate a /analyze, /config, copia negli appunti
└─ icons/               icone dell'estensione
```

## Limitazioni note

- Richiede che il backend rizzo-pii sia avviato: non è un'estensione "stand-alone", per design (il modello è troppo pesante per girare nel browser)
- Il tab file accetta solo PDF (come l'endpoint `/analyze` del backend); per altri formati incolla il testo estratto nel tab Testo
- Nessuna pubblicazione su Chrome Web Store per ora: pensata per uso locale/sviluppo

## Roadmap / idee

- [ ] Evidenziazione colorata delle entità direttamente nel testo (come nella UI web dell'app)
- [ ] Tasto "Restore": incolli la risposta dell'LLM e riottieni i valori reali al posto dei placeholder
- [ ] Supporto diretto a `.docx`/`.txt`
- [ ] Menu contestuale (tasto destro su un campo di testo) per anonimizzare senza aprire il popup

Contributi benvenuti — apri una issue o una pull request.

## Crediti

Basato su [rizzo-pii](https://github.com/Rizzo-AI-Academy/rizzo-pii) di Simone Rizzo — Rizzo AI Academy. Questo repository è un client indipendente, non affiliato ufficialmente al progetto originale.

## Licenza

MIT — vedi [LICENSE](LICENSE).
