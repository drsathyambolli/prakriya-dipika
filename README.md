# Prakriyā-Dīpikā · प्रक्रियादीपिका

**A Sanskrit toolkit that explains its rules**, by Bolli Sathyam. Built on [Vidyut](https://github.com/ambuda-org/vidyut) by Arun Prasad and the Ambuda project.

One Rust core, used from a web page, the command line, Python and Rust. Text goes in in any Indian script or IAST.

| Tool | What it does | Compared with Vidyut |
|---|---|---|
| **Word** | Finds how a finished word is made, and derives it rule by rule with its paradigm | Vidyut derives a word from its parts. New: the search from the word, the silent rules (†), meanings of 279 sūtras, explanations in English and Telugu, and the anuvṛtti of each sūtra with its origin |
| **Sandhi** | Joins words and shows each sūtra | `vidyut-sandhi` gives results without rules. New: rules and explanations for every join, 1.1.11 and 6.1.132 |
| **Sentence** | Splits a sentence into words and compounds into members, with a reading for each | `vidyut-cheda` does not split compounds. New: the splitter, which does, and the sandhi between the words found |
| **Metre** | Names the metre, with weights, gaṇas and mātrās | `vidyut-chandas` has the fixed and mātrā metres. New: anuṣṭubh with its vipulās, and the nearest metre with the syllables that differ |
| **Script** | Rewrites text in another script | `vidyut-lipi`, unchanged |
| **Dictionary** | 12 million inflected forms in 15 MB | The format is `vidyut-kosha`. New: a builder that works in 8 GB of memory and keeps to the genders of the word list |

The grammar itself, that is, choosing and applying the rules of Pāṇini, is `vidyut-prakriya` and is not changed.

## Use

**Web page.** Open `index.html`. It works offline. For **Sentence**, keep `dictionary/dictionary.dipika.gz` beside it on a server, or choose the file when the page asks.

**Command line**

```bash
cargo install --path dipika-cli
dipika derive रामेण
dipika join तत् शिवः
dipika split "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन"
dipika metre "धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः"
dipika script Telugu धर्मः
dipika --help          # also: find, lookup, scripts, --json, --telugu
```

**Python:** `pip install ./dipika-python`, then see [dipika-python/README.md](dipika-python/README.md).

**Rust**

```rust
let d = dipika::Dipika::new();
for step in &d.derive("(sup (:prAtipadika rAma) puM tftIyA eka)", "")?[0].steps { println!("{} {}", step.s, step.g); }
```

## Limits

- Everything is made by machine and not checked by hand. The sūtra meanings, the Telugu wording and the page numbers of Harkare's *Pratyayakośa* also need a scholar's review.
- The anuvṛtti (`data/anuvritti/`) is that of the University of Hyderabad (see Credits), errors included. The sūtra that each word comes from was traced here by machine; fewer than 1 word in 300 could not be traced.
- The rule marked † for a case gives the usual reason. The sentence may have another.
- The splitter takes the most probable words. It has not been measured on a tagged corpus. Its commonest mistakes are in case and gender (ते, जगतः), so other readings are listed.
- The word search does not analyse compounds, desideratives, intensives or two upasargas. **Sentence** splits compounds.
- Sandhi does not know what a word means, so a dual that stays apart is marked with `!`: `harī! etau`.

## Develop

```
dipika/             the core library          dipika-wasm/    the core for the browser
dipika-cli/         the command line          dipika-python/  the core for Python
dipika-dictionary/  builds the dictionary     web/            the page, joined into index.html by build.py
data/               sūtras, roots, meanings   vendor/vidyut/  Vidyut, with four small additions
```

```bash
cargo test --release -p dipika          # the core
dipika-wasm/build.sh                    # the browser engine: wasm32 target, wasm-bindgen-cli 0.2.99, binaryen
python3 build.py && node tests/page.js  # the page
```

To rebuild the dictionary, see [dictionary/LICENSE.md](dictionary/LICENSE.md).

## Cite

Bolli Sathyam. 2026. Prakriyā-Dīpikā: A Sanskrit toolkit that explains its rules. Built on Vidyut (Arun Prasad, Ambuda).

## Credits

- **Vidyut**, by Arun Prasad and the Ambuda project: the rule engine and much else, as said above.
- **Anuvṛtti:** *Ashtadhyayi sUtra pAtha with Anuvruttis*, version of 18 February 2024, from the [Aṣṭādhyāyī Simulator](https://sanskrit.uohyd.ac.in/scl/ashtadhyayi_simulator/aRt.html) of the Department of Sanskrit Studies, University of Hyderabad ([samsaadhanii/scl](https://github.com/samsaadhanii/scl), tools developed under the guidance of Amba Kulkarni). Mark-up by Dr. V. Sheeba with the help of the RSVP Shabdabodha students (2006–08); program by Pawan Goyal; checked by Himanshu Ayachit. New here: the sūtra from which each word is carried.

## Licence

The code written for this project is MIT, © 2026 Dr. Bolli Sathyam. Vidyut is MIT, © 2022 ambuda.org: its notice in `vendor/vidyut/LICENSE` must stay with every copy. Fonts: SIL Open Font License 1.1 (`web/fonts/`).

**The anuvṛtti is not MIT.** It is under the GNU General Public License, version 2: everything in `data/anuvritti/`, with the licence in `COPYING`. The built page, command line and packages contain it, so as a whole they are passed on under the GPL, version 2. This repository is their complete source.

**The dictionary file is not MIT either.** It is built from the Monier-Williams word list and may be used only non-commercially: see [dictionary/LICENSE.md](dictionary/LICENSE.md).
