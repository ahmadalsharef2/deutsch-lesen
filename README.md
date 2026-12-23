# Deutsch lesen

German reading trainer: texts about AI and everyday life in Germany, with highlighted grammar, word translations (Arabic/English), recorded audio and short exams. Static files only: no server, no build step.

## Use
- **Phone / any browser:** open the GitHub Pages link, then "Add to Home Screen" (iPhone: Share → Zum Home-Bildschirm; Android: ⋮ → App installieren). The first start saves the whole app and all recordings (25 MB, about 10 seconds on Wi-Fi) on its own. From then on it starts from the device, also in airplane mode. With a connection it fetches new texts and recordings in the background; nothing has to be done by hand.
- **PC, offline:** download the zip from Releases (or clone), then open `index.html` directly. Audio comes from the mp3 files in `audio/`, so it works even when the browser has no German voice.

Progress (read, passed, last text) is kept in the browser's local storage, separately per browser and per address.

## Files
- `index.html` – the app plus the first 5 texts
- `texts.js`, `texts2.js` – more texts (AI + everyday life)
- `vocab.js` – underlined words with Arabic/English translations
- `audio/p/<text-id>-<n>.mp3` – each paragraph read aloud (Piper, voice de_DE-thorsten-high)
- `audio/w/<hash>.mp3` – single words and phrases; the name is the FNV-1a hash of the text
- `rel.js` – relative clauses: tapping the pronoun or verb highlights the noun it refers to
- `small.js` – small words with several meanings (dabei, also, noch …) and which one applies in each sentence
- `fonts/` – the three typefaces (Literata, IBM Plex Sans, IBM Plex Sans Arabic; SIL Open Font License), so nothing is loaded from other sites
- `audio/list.json` – every recording with its size; a changed size makes devices fetch that recording again
- `sw.js`, `manifest.webmanifest`, icons – offline copy on the device and home-screen install. A new file of the app has to be added to the `APP` list in `sw.js`

## Exam
7 questions per attempt: 1 comprehension, 4 grammar/phrase questions from the text, 2 vocabulary questions with 4 options. New selection and order every attempt; answers shown only after "Abgeben". 6 of 7 = passed.

## Text format
Highlights in a paragraph: `[[key|word]]`. The same key on several words links them (e.g. separable verbs). Each key needs a gloss:
`key: [base form, category, easy-German explanation, "synonym;synonym", Arabic, English]`
Sentence-structure and passive glosses have a 7th value: the German clause from the text. Their Arabic and English translate that clause, not the grammar pattern.
The category sets the colour: Trennbar…, Verb + Präposition, Reflexiv…, Redewendung / Feste Verbindung, Passiv, Satzbau.
Quiz: `[category, question, [correct, wrong, wrong], 0, explanation]` – options are shuffled at runtime. No wrong option may also be grammatical.
Vocab: `"word as in text|base form|Arabic|English"`.

After adding or changing a text, the audio for it has to be recorded again (missing files fall back to the browser voice).
