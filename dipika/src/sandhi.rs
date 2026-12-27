//! Sandhi between words, with the sūtras that make it. The engine applies the rules; this file prepares the
//! words, adds two cases that need the meaning of a word (1.1.11 and 6.1.132), and spaces the result as in print.
use crate::derive::{explain, Raw, RawTerm, Step};
use crate::text::{deva, iast, is_consonant, is_vowel, slp, telugu};
use crate::Dipika;
use serde::Serialize;
use vidyut_prakriya::args::Pada;

/// One result of joining words. An optional rule gives more than one.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Joined { pub form: String, pub slp1: String, pub steps: Vec<Step>, /// Something about the first word that the steps do not show.
    pub note: String }

/// Words whose final ḥ stands for r, not s (8.3.15 hides the difference).
const R_FINAL: &[&str] = &["punaH", "prAtaH", "antaH", "svaH", "ahaH", "mAtaH", "pitaH", "BrAtaH", "duhitaH", "vAH", "dvAH", "gIH", "DUH", "pUH", "BUvaH"];

/// The word as it stands before the rules for word-ends: ḥ goes back to s or r, and final ṃ to m.
pub(crate) fn underlying(w: &str) -> String {
    if R_FINAL.contains(&w) { return format!("{}r", &w[..w.len() - 1]); }
    match w.chars().last() {
        Some('H') => format!("{}s", &w[..w.len() - 1]),
        Some('M') => format!("{}m", &w[..w.len() - 1]),
        _ => w.to_string(),
    }
}
fn term(t: &str, changed: bool) -> RawTerm { RawTerm { text: t.to_string(), changed, agama: false, names: vec![], added: vec![] } }

/// Puts the two ends together as they are printed: a space where the first ends in a vowel, ṃ or ḥ.
fn space(a: &str, b: &str, b_was: &str) -> String {
    let lost = b_was.starts_with(is_vowel) && !b.starts_with(is_vowel);
    let end = a.chars().last();
    if lost && b_was.starts_with('a') && matches!(end, Some('e' | 'o')) { return format!("{a}'{b}"); }
    let apart = end.map_or(false, |c| (is_vowel(c) || "MH~".contains(c)) && !lost);
    // A doubled n and the like belongs to the first word: gacchan + iva is gacchanniva
    if apart { format!("{a} {b}") } else { format!("{a}{b}") }
}

impl Dipika {
    /// Joins two words in SLP1. `dual` says that the first is a dual in ī, ū or e, which stays apart (1.1.11).
    pub fn join_two(&self, a: &str, b: &str, dual: bool) -> Vec<Joined> {
        let u = underlying(a);
        let before = [term(&u, false), term(b, false)];
        let fixed = |code: &str, x: &str, y: &str, g: &str, te: &str| {
            let raw = [Raw { code: code.into(), source: "ashtadhyayi".into(), terms: vec![term(x, x != u), term(y, false)] }];
            let mut s = explain(&raw, &before).remove(0);
            s.g = g.into(); s.te = te.into(); s.names = x == u;
            s
        };
        let note = if a.ends_with('H') && u.ends_with('r') { "The final ḥ of the first word stands for r." } else { "" };
        let put = |x: &str, y: &str, steps: Vec<Step>| { let t = space(x, y, b); Joined { form: deva(&t), slp1: t, steps, note: note.into() } };
        if dual && u.ends_with(['I', 'U', 'e']) && b.starts_with(is_vowel) {
            return vec![put(&u, b, vec![
                fixed("1.1.11", &u, b, "A dual that ends in ī, ū or e is called pragṛhya.", "ఈ, ఊ, ఏ చివర ఉన్న ద్వివచనానికి ప్రగృహ్యం అని పేరు."),
                fixed("6.1.125", &u, b, "A pragṛhya vowel stays as it is before a vowel.", "ప్రగృహ్యం అచ్చు ముందు మారదు."),
            ])];
        }
        if (u == "sas" || u == "ezas") && b.starts_with(is_consonant) {
            let x = &u[..u.len() - 1];
            return vec![put(x, b, vec![fixed("6.1.132", x, b, "The ending su of tad and etad is dropped before a consonant.", "హల్లు ముందు తద్, ఏతద్ ల సు లోపిస్తుంది.")])];
        }
        // The engine gets only the sounds that meet: the last syllable of the first word and the beginning of the
        // second. Otherwise it would also work on the inside and on the far end of the words.
        let c: Vec<char> = u.chars().collect();
        let head = match c.iter().rposition(|x| is_vowel(*x)) {
            Some(i) if i > 0 && c[..i].iter().any(|x| is_vowel(*x)) => if is_consonant(c[i - 1]) { i - 1 } else { i },
            _ => 0,
        };
        let (head, u_end) = u.split_at(head);
        // A second word that begins with a vowel gives its next consonant too, with a vowel to stand on
        let cut = b.find(is_vowel).map_or(b.len(), |i| if i == 0 && b[1..].starts_with(is_consonant) { 2 } else { i + 1 });
        let (b_start, tail) = b.split_at(cut);
        let prop = b_start.ends_with(is_consonant) && b_start.starts_with(is_vowel);
        let b_start = if prop { format!("{b_start}a") } else { b_start.to_string() };
        let mut out: Vec<Joined> = Vec::new();
        // Puts the rest of the words back, and leaves out what has vanished
        let whole = |t: Vec<(&str, bool, bool)>| -> Vec<RawTerm> {
            let n = t.len();
            t.into_iter().enumerate().map(|(i, (x, agama, changed))| RawTerm { agama, ..term(&format!("{}{}{}", if i == 0 { head } else { "" }, if prop && i + 1 == n { x.strip_suffix('a').unwrap_or(x) } else { x }, if i + 1 == n { tail } else { "" }), changed) })
                .filter(|t| !t.text.is_empty()).collect()
        };
        for p in self.eval.vyakarana().derive_vakyas(&[Pada::from_text(u_end), Pada::from_text(&b_start)]) {
            let raw: Vec<Raw> = p.history().iter().filter(|s| s.rule().code() != "8.4.68").map(|s| Raw {
                code: s.rule().code().into(), source: match s.rule().source_name() { "azwADyAyI" => "ashtadhyayi", "vArttikAH" => "varttika", x => x }.into(),
                terms: whole(s.result().iter().map(|t| (t.text(), t.is_agama(), t.was_changed())).collect()),
            }).collect();
            let last: Vec<String> = p.history().last().map_or(vec![u.clone(), b.to_string()], |s| whole(s.result().iter().map(|t| (t.text(), false, false)).collect()).into_iter().map(|t| t.text).collect());
            let (y, x) = (last.last().cloned().unwrap_or_default(), last[..last.len().saturating_sub(1)].concat());
            let mut steps = explain(&raw, &before);
            let mut was = [u.clone(), b.to_string()];
            for (s, r) in steps.iter_mut().zip(&raw) {
                let now: Vec<&str> = r.terms.iter().map(|t| t.text.as_str()).collect();
                let two = now.len() == 2 && now[0] != was[0] && now[1] != was[1];
                let (g, te) = match s.s.as_str() {
                    "1.3.2" => ("The nasal vowel is a marker (it).".to_string(), "అనునాసిక అచ్చుకు ఇత్ అని పేరు.".to_string()),
                    "1.3.3" => ("The final consonant is a marker (it).".to_string(), "చివరి హల్లుకు ఇత్ అని పేరు.".to_string()),
                    x if two && x.starts_with("6.1.") => (format!("The two vowels become one: {} + {} is {}.", iast(&was[0]), iast(&was[1]), iast(&now.concat())), format!("రెండు అచ్చులు ఒకటవుతాయి: {} + {} = {}.", telugu(&was[0]), telugu(&was[1]), telugu(&now.concat()))),
                    _ => (s.g.clone(), s.te.clone()),
                };
                s.g = g; s.te = te;
                was = [now.first().unwrap_or(&"").to_string(), now.last().unwrap_or(&"").to_string()];
            }
            let j = put(&x, &y, steps);
            if !out.iter().any(|o| o.slp1 == j.slp1) { out.push(j); }
        }
        if out.is_empty() { out.push(put(&u, b, vec![])); }
        out
    }
    /// Joins two or more words in any script. A word followed by ! is a dual that stays apart. Every boundary is
    /// worked out on its own: the answer lists the boundaries, each with its first word, second word and results.
    pub fn join(&self, text: &str) -> Result<Vec<(String, String, Vec<Joined>)>, String> {
        let raw: Vec<&str> = text.split(|c: char| c.is_whitespace() || c == '+').filter(|x| !x.is_empty()).collect();
        if raw.len() < 2 { return Err("Type at least two words, with a space between them.".into()); }
        if raw.len() > 40 { return Err("Type at most 40 words.".into()); }
        let mut words = Vec::new();
        for r in raw { let w = slp(r)?.split_whitespace().collect::<String>(); if !w.is_empty() { words.push((w, r.ends_with('!'))); } }
        Ok(words.windows(2).map(|p| (deva(&p[0].0), deva(&p[1].0), self.join_two(&p[0].0, &p[1].0, p[0].1))).collect())
    }
}
