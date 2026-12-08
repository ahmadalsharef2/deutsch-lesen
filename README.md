# Deutsch lesen

German reading trainer: texts about AI and everyday life in Germany, with highlighted grammar, word translations (Arabic/English), recorded audio and short exams. Static files only: no server, no build step.

## Use
- **Phone / any browser:** open the GitHub Pages link, then "Add to Home Screen" (iPhone: Share → Zum Home-Bildschirm; Android: ⋮ → App installieren). It then works offline; audio you have played once stays cached.
- **PC, offline:** open `index.html` directly. Audio comes from the mp3 files in `audio/`, so it works even when the browser has no German voice.

Progress (read, passed, last text) is kept in the browser's local storage, separately per browser and per address.

## Files
- `index.html` – the app plus the first 5 texts
- `texts.js`, `texts2.js` – more texts (AI + everyday life)
- `vocab.js` – underlined words with Arabic/English translations
- `audio/p/<text-id>-<n>.mp3` – each paragraph read aloud (Piper, voice de_DE-thorsten-high)
- `audio/w/<hash>.mp3` – single words and phrases; the name is the FNV-1a hash of the text
- `sw.js`, `manifest.webmanifest`, icons – offline cache and home-screen install

## Exam
7 questions per attempt: 1 comprehension, 4 grammar/phrase questions from the text, 2 vocabulary questions with 4 options. New selection and order every attempt; answers shown only after "Abgeben". 6 of 7 = passed.

## Text format
Highlights in a paragraph: `[[key|word]]`. The same key on several words links them (e.g. separable verbs). Each key needs a gloss:
`key: [base form, category, easy-German explanation, "synonym;synonym", Arabic, English]`
Quiz: `[category, question, [correct, wrong, wrong], 0, explanation]` – options are shuffled at runtime. No wrong option may also be grammatical.
Vocab: `"word as in text|base form|Arabic|English"`.

After adding or changing a text, the audio for it has to be recorded again (missing files fall back to the browser voice).
