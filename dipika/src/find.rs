//! Finds how a finished Sanskrit word can be derived, by generating forms and comparing them.
//! All grammar is done by vidyut-prakriya; this file only chooses which forms to try.
//! Text is SLP1. Each answer is an expression that `Dipika::derive` turns into a full derivation.
use std::collections::HashSet;
use vidyut_prakriya::args::*;
use vidyut_prakriya::{Dhatupatha, Vyakarana};

use crate::text::{is_vowel, norm};

const KRTS: &[BaseKrt] = &[
    BaseKrt::kta, BaseKrt::ktavatu, BaseKrt::tfc, BaseKrt::lyuw, BaseKrt::tavya, BaseKrt::anIyar, BaseKrt::yat, BaseKrt::Ryat,
    BaseKrt::GaY, BaseKrt::Rvul, BaseKrt::ktin, BaseKrt::Satf, BaseKrt::SAnac, BaseKrt::tumun, BaseKrt::ktvA, BaseKrt::Ramul,
];
/// Upasargas, with the beginnings that a word may have after sandhi.
const UPASARGAS: &[(&str, &[&str])] = &[
    ("pra", &["pr"]), ("parA", &["par"]), ("apa", &["ap"]), ("sam", &["sa"]), ("anu", &["an"]), ("ava", &["av"]),
    ("nis", &["ni"]), ("nir", &["ni"]), ("dus", &["du"]), ("dur", &["du"]), ("vi", &["vi", "vy", "vI"]), ("AN", &["A", "e", "o", "E", "O"]),
    ("ni", &["ni", "ny", "nI"]), ("aDi", &["aD"]), ("api", &["ap"]), ("ati", &["at"]), ("su", &["su", "sv", "sU"]), ("ud", &["u"]),
    ("aBi", &["aB"]), ("prati", &["prat"]), ("pari", &["par"]), ("upa", &["up"]),
];
const ENDINGS: &[&str] = &["", "a", "A", "i", "I", "u", "U", "f", "an", "in", "as", "at", "ant", "vat", "mat", "vas", "yas"];
const PRONOUNS: &[&str] = &["tad", "etad", "yad", "kim", "idam", "adas", "yuzmad", "asmad", "Bavat"];

/// The broad class of a consonant, or None if it may vanish or become a vowel.
fn class(c: char) -> Option<char> {
    Some(match c {
        'k' | 'K' | 'g' | 'G' | 'c' | 'C' | 'j' | 'J' | 'h' | 'N' | 'Y' => 'k',
        't' | 'T' | 'd' | 'D' | 'w' | 'W' | 'q' | 'Q' => 't',
        'p' | 'P' | 'b' | 'B' => 'p',
        'S' | 'z' | 's' => 's',
        'n' | 'R' => 'n',
        'm' => 'm',
        _ => return None,
    })
}

struct Root { dhatu: Dhatu, lisp: String, first: Option<char>, last: Option<char> }

pub struct Finder { v: Vyakarana, roots: Vec<Root> }

impl Finder {
    pub fn new(d: &Dhatupatha) -> Finder {
        let mut roots = Vec::new();
        {
            let mut seen = HashSet::new();
            for e in d.iter() {
                if let Dhatu::Mula(m) = e.dhatu() {
                    let mut lisp = format!("({} {})", m.aupadeshika(), m.gana().as_str());
                    if let Some(a) = m.antargana() { lisp += &format!(" (antargana {})", a.as_str()); }
                    if !seen.insert(lisp.clone()) { continue; }
                    let mut t: Vec<char> = m.aupadeshika().chars().filter(|c| !"\\^".contains(*c)).collect();
                    for p in ["Yi", "wu", "qu"] { let p: Vec<char> = p.chars().collect(); if t.starts_with(&p) { t.drain(..2); } }
                    if t.len() > 2 && t[0] == 'u' && t[1] == '~' { t.drain(..2); }
                    if t.len() > 2 && !is_vowel(t[t.len() - 1]) && t[t.len() - 1] != '~' && "YNzwRrkcpmSqs".contains(t[t.len() - 1]) && t[..t.len() - 1].iter().any(|c| is_vowel(*c)) && (t[t.len() - 2] == '~' || is_vowel(t[t.len() - 2]) && "YNz".contains(t[t.len() - 1])) { t.pop(); }
                    while t.last() == Some(&'~') { t.pop(); t.pop(); }
                    let first = t.first().and_then(|c| class(*c));
                    // A root's last consonant is only used when it is a stable stop.
                    let last = t.last().filter(|c| !is_vowel(**c)).and_then(|c| match class(*c) { Some('p') => Some('p'), _ => None });
                    roots.push(Root { dhatu: e.dhatu().clone(), lisp, first, last });
                }
            }
        }
        Finder { v: Vyakarana::builder().log_steps(false).build(), roots }
    }
    pub fn roots(&self) -> usize { self.roots.len() }

    /// Nominal forms of a plain stem.
    pub fn nouns(&self, word: &str) -> Vec<String> {
        let (w, c) = (norm(word), word.chars().collect::<Vec<_>>());
        let mut stems: Vec<String> = PRONOUNS.iter().map(|s| s.to_string()).collect();
        for n in (1.max(c.len().saturating_sub(7))..=c.len()).rev() {
            let p: String = c[..n].iter().collect();
            if !c[..n].iter().any(|x| is_vowel(*x)) && n > 2 { continue; }
            for e in ENDINGS {
                if is_vowel(c[n - 1]) && !e.is_empty() { continue; }
                if e.is_empty() && "MH".contains(c[n - 1]) { continue; }
                if e.is_empty() && !is_vowel(c[n - 1]) && !"tdDsnjcSzhrpB".contains(c[n - 1]) { continue; }
                stems.push(format!("{p}{e}"));
            }
        }
        let (mut out, mut seen) = (Vec::new(), HashSet::new());
        for s in stems {
            if !seen.insert(s.clone()) { continue; }
            let Ok(text) = Slp1String::from(&s) else { continue };
            let long = s.ends_with('A') || s.ends_with('I');
            let base = if long { Pratipadika::nyap(text) } else { Pratipadika::basic(text) };
            let head = if long { "nyAp" } else { "prAtipadika" };
            for l in Linga::iter() {
                if long && l != Linga::Stri { continue; }
                if s.ends_with('a') && l == Linga::Stri { continue; }
                self.sup(&base, l, &w, |vi, va| out.push(format!("(sup (:{head} {s}) {} {vi} {va})", l.as_str())));
            }
        }
        // Possessives in -vat and -mat (bhagavat, dhīmat) need the suffix matup to decline correctly.
        for i in 2..c.len() {
            if !"vm".contains(c[i]) || !c[..i].iter().any(|x| is_vowel(*x)) { continue; }
            let s: String = c[..i].iter().collect();
            let Ok(text) = Slp1String::from(&s) else { continue };
            let Ok(t) = Taddhitanta::builder().pratipadika(Pratipadika::basic(text)).taddhita(Taddhita::matup).build() else { continue };
            let base: Pratipadika = t.into();
            for l in [Linga::Pum, Linga::Napumsaka] {
                self.sup(&base, l, &w, |vi, va| out.push(format!("(sup (:tadDita (:prAtipadika {s}) matup) {} {vi} {va})", l.as_str())));
            }
        }
        // A stem made with a common taddhita suffix. For Wak the first vowel is put back to what vṛddhi hid.
        for (t, name, end) in [(Taddhita::tva, "tva", "tv"), (Taddhita::tal, "tal", "t"), (Taddhita::ini, "ini", ""), (Taddhita::Wak, "Wak", "ik"),
            (Taddhita::tarap, "tarap", "tar"), (Taddhita::tamap, "tamap", "tam"), (Taddhita::mayaw, "mayaw", "may")] {
            let mut bases: Vec<String> = Vec::new();
            if name == "ini" { for n in 2..c.len() { if "iI".contains(c[n]) { bases.push(c[..n].iter().chain(['a'].iter()).collect()); } } }
            else {
                for (n, _) in word.match_indices(end) {
                    if n < 2 { continue; }
                    let b = &word[..n];
                    if name != "Wak" { if is_vowel(c[n - 1]) { bases.push(b.to_string()); } continue; }
                    let Some(v) = b.find(is_vowel) else { continue };
                    let first: &[&str] = match b.as_bytes()[v] { b'A' => &["a", "A"], b'E' => &["i", "I", "e", "E"], b'O' => &["u", "U", "o"], _ => continue };
                    for f in first { for e in ["a", "A", "i", "u"] { bases.push(format!("{}{f}{}{e}", &b[..v], &b[v + 1..])); } }
                }
            }
            for s in bases {
                let Ok(text) = Slp1String::from(&s) else { continue };
                let nyap = s.ends_with('A');
                let (pr, head) = if nyap { (Pratipadika::nyap(text), "nyAp") } else { (Pratipadika::basic(text), "prAtipadika") };
                let base: Pratipadika = Taddhitanta::new(pr, t).into();
                let lingas: &[Linga] = match name { "tva" => &[Linga::Napumsaka], "tal" => &[Linga::Stri], _ => &[Linga::Pum, Linga::Napumsaka] };
                for l in lingas { self.sup(&base, *l, &w, |vi, va| out.push(format!("(sup (:tadDita (:{head} {s}) {name}) {} {vi} {va})", l.as_str()))); }
            }
        }
        out
    }

    /// Finite verbs and common kṛdantas of roots `from..to`, or of their causatives. `upasarga` is "" or an upasarga that `prefixes` gave.
    pub fn verbs(&self, word: &str, upasarga: &str, causative: bool, from: usize, to: usize) -> Vec<String> {
        let w = norm(word);
        let rest = if upasarga.is_empty() { 0 } else { upasarga.trim_end_matches('N').len().saturating_sub(1) };
        let classes: HashSet<char> = word.chars().skip(rest).filter_map(class).collect();
        let raw: String = word.chars().skip(rest).collect();
        let mut out = Vec::new();
        for r in &self.roots[from.min(self.roots.len())..to.min(self.roots.len())] {
            if r.first.map_or(false, |c| !classes.contains(&c) && !(c == 'n' && raw.contains('M'))) { continue; }
            if r.last.map_or(false, |c| !classes.contains(&c)) { continue; }
            let (dhatu, opt) = if upasarga.is_empty() { (r.dhatu.clone(), String::new()) }
                else { (r.dhatu.clone().with_prefixes(&[upasarga]), format!(" (upasarga {upasarga})")) };
            if causative && r.lisp.contains("curAdi") { continue; }
            let (dhatu, opt) = if causative { (dhatu.with_sanadi(&[Sanadi::Ric]), opt + " (sanAdi Ric)") } else { (dhatu, opt) };
            let d = format!("(:DAtu {}{opt})", r.lisp);
            for la in Lakara::iter() {
                if la == Lakara::Let { continue; }
                for pr in [Prayoga::Kartari, Prayoga::Karmani] {
                    for pu in Purusha::iter() { for va in Vacana::iter() {
                        let t = Tinanta::new(dhatu.clone(), pr, la, pu, va);
                        if self.v.derive_tinantas(&t).iter().any(|p| norm(&p.text()) == w) {
                            out.push(format!("(tiN {d} ({} {} {} {}))", la.as_str(), pr.as_str(), pu.as_str(), va.as_str()));
                        }
                    } }
                }
            }
            for (k, pr) in KRTS.iter().map(|k| (k, Prayoga::Kartari)).chain([(&BaseKrt::SAnac, Prayoga::Karmani)]) {
                let args = match k {
                    BaseKrt::Satf => Krdanta::builder().dhatu(dhatu.clone()).krt(*k).lakara(Lakara::Lat).prayoga(pr).build(),
                    BaseKrt::SAnac => Krdanta::builder().dhatu(dhatu.clone()).krt(*k).lakara(Lakara::Lat).prayoga(pr).build(),
                    _ => Krdanta::builder().dhatu(dhatu.clone()).krt(*k).build(),
                };
                let Ok(args) = args else { continue };
                let more = if matches!(k, BaseKrt::Satf | BaseKrt::SAnac) { format!(" (lakAra la~w) (prayoga {})", pr.as_str()) } else { String::new() };
                let stems = self.v.derive_krdantas(&args);
                if k.is_avyaya() {
                    if stems.iter().any(|p| norm(&p.text()) == w) { out.push(format!("(kft {d} {}{more})", k.as_str())); }
                    continue;
                }
                let near = stems.iter().any(|p| { let s = p.text(); let n = s.len().saturating_sub(3).max(2).min(s.len()); norm(&s[..n]).trim_end_matches('M') .chars().zip(w.chars()).all(|(a, b)| a == b) });
                if !near { continue; }
                let base: Pratipadika = args.into();
                for l in k.krdanta_lingas() {
                    self.sup(&base, *l, &w, |vi, va| out.push(format!("(sup (:kft {d} {}{more}) {} {vi} {va})", k.as_str(), l.as_str())));
                }
            }
        }
        out
    }

    /// The upasargas that the word may begin with.
    pub fn prefixes(&self, word: &str) -> Vec<&'static str> {
        UPASARGAS.iter().filter(|(_, b)| b.iter().any(|x| word.starts_with(x))).map(|x| x.0).collect()
    }
}

impl Finder {
    fn sup(&self, base: &Pratipadika, l: Linga, w: &str, mut hit: impl FnMut(&str, &str)) {
        for vi in Vibhakti::iter() { for va in Vacana::iter() {
            if self.v.derive_subantas(&Subanta::new(base.clone(), l, vi, va)).iter().any(|p| norm(&p.text()) == w) { hit(vi.as_str(), va.as_str()); }
        } }
    }
}
