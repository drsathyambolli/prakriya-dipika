# Grammar data and scholarly review policy

## Purpose
Prakriyā-Yantra produces computational analyses of Sanskrit forms. A successful computation is not, by itself, proof that the form or explanation is grammatically correct.

## Data records
For each root, stem class, exception, or rule-specific behaviour, record:
- the normalized internal form and display form;
- grammatical class and applicable restrictions;
- the source edition or reference used to establish the entry;
- examples used in tests;
- review status and reviewer/date when checked.

## Rule records
A rule explanation should distinguish:
- the sūtra text;
- the operation represented in the engine;
- the conditions under which the operation is triggered;
- the explanation shown to learners;
- optionality and exceptions;
- evidence and review status.

Do not manufacture a sūtra quotation, source reference, or commentary attribution. An unknown or disputed point must remain marked as unknown or disputed.

## Output confidence
- **Rule-driven:** every displayed step was produced by an implemented operation.
- **Candidate analysis:** reverse search found a possible analysis; it still needs inspection.
- **Unsupported:** the current engine has no documented coverage for the requested form.

Do not present candidate analysis as a fully verified derivation.

## Regression testing
Every accepted correction to a paradigm or derivation must add a minimal fixture. Fixtures should cover valid output, relevant alternatives, and unsupported cases where applicable. Keep expected data independent from the code path that generates it.

## Editorial review
English and Telugu explanations require separate review for grammatical accuracy and clarity. Mark review state rather than silently treating generated wording as scholarly commentary.
