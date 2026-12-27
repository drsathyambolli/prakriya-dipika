//! Prakriyā-Dīpikā: a Sanskrit toolkit that explains its rules.
//!
//! The rule engine, the metres, the scripts, the dictionary format and the segmenter come from Vidyut
//! (Arun Prasad and the Ambuda project). This crate adds the search from a finished word back to its
//! parts, the rules that the engine applies silently, explanations in English and Telugu, sandhi
//! between words with its sūtras, the anuṣṭubh and near misses in metre, and one interface to all of it.
//!
//! Text goes in as Devanagari, IAST, Telugu or another Indic script, and comes out in Devanagari
//! unless a field says SLP1.
mod derive;
mod find;
mod lexicon;
pub mod metre;
mod rank;
mod sandhi;
mod split;
pub mod text;

pub use derive::{Derived, Part, Slot, Step};
pub use find::Finder;
pub use lexicon::{Entry, Lexicon, Segment, Token};
pub use metre::{Metre, Pada, Syllable};
pub use rank::{bare_root, describe, group, Cell, Group, Root};
pub use sandhi::Joined;

use std::collections::HashSet;
use std::sync::OnceLock;
use vidyut_prakriya::vyakarana_lisp_wrap::LispEvaluator;
use vidyut_prakriya::{Dhatupatha, Vyakarana};

pub const DHATUPATHA: &str = include_str!("../../data/dhatupatha.tsv");
const SHABDAPATHA: &str = include_str!("../../data/shabdapatha.tsv");

fn vyakarana() -> &'static Vyakarana {
    static V: OnceLock<Vyakarana> = OnceLock::new();
    V.get_or_init(Vyakarana::new)
}
/// The stems of the short list that comes with Vidyut.
pub(crate) fn known_stems() -> &'static HashSet<&'static str> {
    static S: OnceLock<HashSet<&'static str>> = OnceLock::new();
    S.get_or_init(|| SHABDAPATHA.lines().skip(1).filter_map(|l| l.split('\t').next()).collect())
}

/// Everything that needs no dictionary. Create it once and keep it: opening it reads the Dhātupāṭha.
pub struct Dipika {
    pub(crate) eval: LispEvaluator<'static>,
    pub finder: Finder,
}

impl Default for Dipika {
    fn default() -> Self { Self::new() }
}

impl Dipika {
    pub fn new() -> Self {
        let d = Dhatupatha::from_text(DHATUPATHA).expect("the Dhatupatha is part of the program");
        Self { eval: LispEvaluator::new(vyakarana(), &d), finder: Finder::new(&d) }
    }

    /// Every way to derive `word`, the likelier ones first. This tries all roots, so it takes a few seconds.
    pub fn find(&self, word: &str) -> Result<Vec<Group>, String> {
        let w = text::word(word)?;
        let mut hits = self.finder.nouns(&w);
        let mut prefixes = vec![""];
        prefixes.extend(self.finder.prefixes(&w));
        let mut verbs = Vec::new();
        for p in &prefixes { verbs.extend(self.finder.verbs(&w, p, false, 0, usize::MAX)); }
        if verbs.is_empty() || w.contains("ay") {
            for p in &prefixes { verbs.extend(self.finder.verbs(&w, p, true, 0, usize::MAX)); }
        }
        hits.extend(verbs);
        Ok(rank::group(&hits, &w))
    }
}
