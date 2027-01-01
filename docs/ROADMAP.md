# Development Roadmap

This roadmap evolves Prakriya-Yantra from a browser-and-Node toolkit into a documented, modular Sanskrit software library. Preserve working capabilities before adding implementation layers.

## Phase 1 — Foundation

- [x] Document the current engine modules and responsibilities.
- [x] Define component boundaries and API principles.
- [x] Define linguistic data provenance requirements.
- [x] Add contributor and development guidance.
- [ ] Add CI for engine tests and reproducible builds.
- [ ] Check generated bundles against tracked source.

## Phase 2 — Stable JavaScript package

- [ ] Add package metadata and stable exports.
- [ ] Keep `engine/main.js` as the compatibility API.
- [ ] Validate typed requests at the public boundary.
- [ ] Separate lookup-index construction from individual derivations.
- [ ] Add benchmark fixtures for derivation and lookup.

## Phase 3 — Component interfaces

- [ ] Publish stable interfaces for Prakriya, Lipi, Sandhi and Chandas.
- [ ] Give each component a standalone README with examples and limitations.
- [ ] Add JSON fixtures for cross-language API conformance.
- [ ] Add explicit rule provenance to the rule registry.
- [ ] Add deterministic serialization for derivations.

## Phase 4 — Linguistic validation

- [ ] Build an Aṣṭādhyāyī rule coverage matrix.
- [ ] Validate forms against primary grammatical sources and specialist review.
- [ ] Add negative tests for unsupported and ambiguous forms.
- [ ] Expand dhātu and prātipadika data with provenance and license records.
- [ ] Track optional-rule branches and unresolved analyses explicitly.

## Phase 5 — Language bindings

- [ ] Python binding over the stable API.
- [ ] WebAssembly binding for browser and other runtimes.
- [ ] Shared conformance suite for JavaScript, Python and WebAssembly.
- [ ] Installation and API documentation.

## Phase 6 — Larger Sanskrit toolkit

- [ ] Kosha: licensed and provenance-aware lexical index.
- [ ] Cheda: candidate segmentation using Sandhi and Kosha.
- [ ] Chandas: expanded metre corpus and classification evaluation.
- [ ] Documentation site and versioned API reference.
- [ ] Release process with reproducible artifacts and migration notes.

## Non-goals

- Copying Vidyut source code, datasets, tests, documentation or package layouts verbatim.
- Claiming complete Aṣṭādhyāyī coverage before it is demonstrated.
- Treating heuristic lookup or metre classification as certain when ambiguity remains.
- Replacing the current engine wholesale before parity tests exist.