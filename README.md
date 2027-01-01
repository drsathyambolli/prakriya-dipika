# Prakriyā-Yantra · प्रक्रियायन्त्रम्

**Sanskrit words, joined and derived by the rules of Pāṇini**, by Bolli Sathyam.

**Website:** [Prakriyā-Yantra](https://drsathyambolli.github.io/prakriya-yantra/)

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

Add `--telugu` for Telugu explanations or `--json` for data. In a program: `const P = require('./engine/main.js')`. In another web page: load `prakriya-yantra.js`, one file that defines `PD`.

## What it covers

- **Nouns:** stems in a, ā, i, ī, u, ū, ṛ, an, in, as, is, us, at, vat, mat, c, t and d, the common pronouns, yuṣmad and asmad. Also stems with their own rules: sakhi, pati, strī, śrī, dhī, bhī, hrī, bhū, bhrū, lakṣmī, go, nau, rai, div, ap, puṃs, pathin, mathin, ahan, asthi, dadhi, akṣi, sakthi, śvan, yuvan, maghavan, idam, adas, dvi, tri, catur, pañcan, saptan, navan and daśan.
- **Verbs:** 279 roots and most of their causatives, in all the lakāras of classical Sanskrit (not the Vedic leṭ): laṭ, liṭ, laṅ, luṅ, luṭ, lṛṭ, lṛṅ, loṭ, vidhiliṅ and āśīrliṅ, active and, for most of them, passive, with one upasarga.
- **Kṛdantas:** kta, ktavatu, tavya, anīyar, tṛc, ṇvul, lyuṭ, ghañ, tumun, ktvā and lyap.

It applies 522 sūtras. The roots added in this version were compared with the Dhātupāṭha printed with the Siddhāntakaumudī (Nirnaya Sagar Press, 1904) and with the Aṣṭādhyāyī (Khemraj Shrikrishnadas, Bombay, saṃvat 1954), where the scanned text was readable.

## What it does not cover

The passive of luṭ, lṛṭ, lṛṅ and āśīrliṅ; many roots, above all of the second, third and seventh classes; nouns such as jarā, kroṣṭu and anaḍuh; the forms enam and enau; the short forms me, te, naḥ and vaḥ; compounds and taddhita suffixes. Some optional forms are left out.

The derivations, meanings and Telugu wording are not checked by a scholar. Check them before you cite them.

## Study, review and release

The browser includes a **Study** section with engine-generated nominal and verbal derivations and short self-check exercises. These exercises are checked against the current program output; they are not independent grammatical verification.

Project development notes:
- [Development roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Grammar data and scholarly review policy](docs/GRAMMAR_DATA_POLICY.md)
- [Release checklist](docs/RELEASE_CHECKLIST.md)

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

Bolli Sathyam. 2026. Prakriyā-Yantra: Sanskrit words, joined and derived by the rules of Pāṇini.

## Licence

MIT, © 2026 Dr. Bolli Sathyam.
