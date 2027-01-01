# Prakriyā-Yantra: design and verification roadmap

This document records an original development plan for this repository. It is based on the repository's current architecture and declared coverage. It does not import source code, data, wording, layouts, or implementation from any other software project.

## Current architecture

- `engine/text.js`: script input/output, normalization, and transliteration.
- `engine/core.js`: derivation state, rule steps, optional-rule branching.
- `engine/noun.js` and `engine/verb.js`: nominal and verbal derivation.
- `engine/sandhi.js`: external and internal sandhi.
- `engine/metre.js`: syllable weight and metre analysis.
- `engine/roots.js`: the root and stem inventory used by the engine.
- `engine/sutras.js`: the rule reference data used in derivation explanations.
- `engine/main.js`: public API and word analysis.
- `web/`: browser interface and stylesheet; `build.py` assembles the offline page.
- `tests/test.js`: paradigm, derivation, sandhi, metre, script, and search regression tests.

## Development principles

1. Keep the engine dependency-free and usable from Node.js and a browser.
2. Preserve offline operation and the existing command-line interface.
3. Make every generated form traceable to the steps that produced it.
4. Distinguish a rule being applied, an optional rule being selected, and an analysis being guessed by search.
5. Never imply complete Aṣṭādhyāyī coverage. Display scope and known limitations next to results.
6. Treat the current root inventory, paradigms, explanations, and Telugu wording as scholarly data requiring review, not as automatically authoritative.
7. Preserve existing behaviour with regression tests before extending grammar coverage.

## Work programme

### 1. Derivation records and traceability
- Give each step a stable structured record: input terms, output terms, sūtra reference, operation category, explanatory note, and optionality.
- Keep display strings separate from machine-readable transformations.
- Validate that every emitted sūtra reference exists in the local reference table.
- Mark inferred or heuristic explanations explicitly.

### 2. Rule and data quality
- Build test fixtures from independently checked paradigms and textual examples.
- Store provenance for roots, stem classes, exceptions, and optional forms.
- Add negative tests for unsupported forms; unsupported must not silently become a confident derivation.
- Add review status to rule explanations: draft, checked, or disputed.

### 3. Analysis and search
- Return multiple plausible analyses with explicit ranking reasons.
- Separate exact derivations from reverse-search candidates.
- Add fixtures for sandhi restoration and ambiguous input.
- Report when the current data cannot distinguish competing analyses.

### 4. Interface and learning
- Add a learner workspace that explains the current workflow: input, analysis, derivation, and paradigm.
- Make each derivation step inspectable, with Sanskrit rule, local explanation, and before/after terms.
- Add guided practice only when answers can be verified against an explicit expected derivation.
- Keep all interface text authored for this project and consistent with its existing terminology.

### 5. Engineering quality
- Add automated checks for the generated offline bundle.
- Test both Node API and browser bundle parity.
- Add a documented release checklist and a coverage report generated from repository data.
- Keep changes small enough to review and bisect.

## Immediate verification priorities

- Audit the root and stem tables against their cited editions and record exact references.
- Check rule explanations against the sūtra text and a named commentary or grammar where interpretation is involved.
- Add tests for every corrected or newly added paradigm.
- Validate metre segmentation and classification against hand-checked verses.
- Verify script conversion round trips, especially conjuncts, signs, and regional-script edge cases.

## Scope and attribution

This project is independently maintained. External projects may be studied for general software-engineering ideas, but their code, data, prose, visual assets, and distinctive interface structures are not to be copied into this repository. Sanskrit grammatical rules and traditional textual material should be represented through this project's own independently authored data, with clear source attribution and review notes.
