# Prakriyā-Dīpikā · प्रक्रियादीपिका

**Sanskrit words, joined and derived by the rules of Pāṇini**, by Bolli Sathyam.

Open `index.html` in a browser. It is one small file and works offline.

- **Word:** type a word to see how it is made, or build one from a stem or root. The derivation shows every sūtra, with explanations in English or Telugu, and the paradigm follows.
- **Sandhi:** join words and see each rule.
- **Metre:** weights, gaṇas and mātrās, the anuṣṭubh with its vipulās, common fixed metres, the āryā family, and the syllables that miss the nearest metre.
- **Script:** Devanagari, Telugu, Kannada, Malayalam, Gujarati, Bengali, Odia, IAST, Harvard-Kyoto and SLP1.

## Command line

```bash
node cli.js derive रामेण
node cli.js find गच्छन्ति
node cli.js join "तत् शिवः"
node cli.js metre "धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः"
```

Add `--telugu` for Telugu explanations or `--json` for data. In a program: `const P = require('./engine/main.js')`.

## What it covers

- **Nouns:** stems in a, ā, i, ī, u, ū, ṛ, an, in, as, is, us, at, vat, mat, c, t and d, the common pronouns, yuṣmad and asmad.
- **Verbs:** 266 roots and most of their causatives, with laṭ, laṅ, loṭ, vidhiliṅ and lṛṭ, active and passive, with one upasarga.
- **Kṛdantas:** kta, ktavatu, tavya, anīyar, tṛc, ṇvul, lyuṭ, ghañ, tumun, ktvā and lyap.

It applies 323 sūtras. The roots added in this version were compared with the Dhātupāṭha printed with the Siddhāntakaumudī (Nirnaya Sagar Press, 1904), where the scanned text was readable.

## What it does not cover

Liṭ, luṭ, luṅ, lṛṅ and āśīrliṅ; the present of roots of the third and seventh classes and of some others; irregular nouns such as sakhi, pati, strī, go, idam and adas; the short forms me, te, naḥ and vaḥ; compounds and taddhita suffixes. Some optional forms are left out.

The derivations, meanings and Telugu wording are not checked by a scholar. Check them before you cite them.

## Develop

```
engine/   text (scripts), core (the record of a derivation), noun, verb, sandhi, metre, roots, sutras, main
web/      the page, joined with the engine into index.html by build.py
tests/    paradigms, sandhi, metres and the word search
```

```bash
python3 build.py && node tests/test.js
```

## Cite

Bolli Sathyam. 2026. Prakriyā-Dīpikā: Sanskrit words, joined and derived by the rules of Pāṇini.

## Licence

MIT, © 2026 Dr. Bolli Sathyam.
