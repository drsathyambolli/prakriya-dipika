//! Metre. Vidyut knows the fixed and the mātrā metres. This file adds the anuṣṭubh with its vipulās, the
//! gaṇas of each quarter, and the nearest metre with the places that differ.
use crate::text::{deva, slp};
use serde::Serialize;
use std::sync::LazyLock;
use vidyut_chandas::{Akshara, Chandas, Vrtta, VrttaWeight, Weight};

static CHANDAS: LazyLock<Chandas> = LazyLock::new(|| Chandas::from_text(include_str!("../../vendor/vidyut/vidyut-chandas/data/meters.tsv")).expect("the list of metres is part of the program"));

#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Syllable { pub t: String, pub heavy: bool, /// The syllable has the other weight than the nearest metre asks for.
    pub off: bool }
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Pada { pub syllables: Vec<Syllable>, /// The gaṇas in IAST, such as `ta bha ja ja ga ga`.
    pub ganas: String, pub matras: usize, /// For an odd quarter of the anuṣṭubh: pathyā or the name of its vipulā.
    pub note: String }
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Metre {
    /// The metre in Devanagari; empty if there is none.
    pub name: String,
    /// `full`, `quarter` (the text is one or more whole quarters), `part`, `near` or `none`.
    pub fit: &'static str,
    /// The number of syllables that differ, for `near`.
    pub off: usize,
    pub padas: Vec<Pada>,
}

fn ganas(w: &[bool]) -> String {
    w.chunks(3).flat_map(|c| match c {
        [false, true, true] => vec!["ya"], [true, true, true] => vec!["ma"], [true, true, false] => vec!["ta"], [true, false, true] => vec!["ra"],
        [false, true, false] => vec!["ja"], [true, false, false] => vec!["bha"], [false, false, false] => vec!["na"], [false, false, true] => vec!["sa"],
        c => c.iter().map(|h| if *h { "ga" } else { "la" }).collect(),
    }).collect::<Vec<_>>().join(" ")
}
fn vipula(w: &[bool]) -> Option<&'static str> {
    // Syllables 2 and 3 may not both be light in any quarter
    if !w[1] && !w[2] { return None; }
    Some(match (w[4], w[5], w[6]) { (false, true, true) => "pathyā", (false, false, false) => "na-vipulā", (true, false, false) => "bha-vipulā", (true, true, true) => "ma-vipulā", (true, false, true) => "ra-vipulā", _ => return None })
}
/// The notes of the quarters if this is an anuṣṭubh.
fn anushtubh(w: &[bool]) -> Option<Vec<String>> {
    if w.is_empty() || w.len() % 8 != 0 || w.len() > 48 { return None; }
    let q: Vec<&[bool]> = w.chunks(8).collect();
    q.iter().enumerate().map(|(i, p)| if i % 2 == 0 && (q.len() > 1 || vipula(p).is_some()) { vipula(p).map(String::from) }
        else if (p[1] || p[2]) && !p[4] && p[5] && !p[6] { Some(String::new()) } else { None }).collect()
}
fn pattern(v: &Vrtta) -> Vec<Vec<VrttaWeight>> {
    let mut q: Vec<Vec<VrttaWeight>> = Vec::new();
    while q.len() < 4 { q.extend(v.padas().iter().map(|p| p.weights().to_vec())); }
    q
}

/// Scans a quarter, a half or a whole verse in any script.
pub fn scan(input: &str) -> Result<Metre, String> {
    let text = slp(input)?;
    let m = CHANDAS.classify(&text);
    let a: Vec<Akshara> = m.aksharas().iter().flatten().cloned().collect();
    if a.is_empty() { return Err("Type a verse, or a quarter of one.".into()); }
    if a.len() > 200 { return Err("Type one verse at a time.".into()); }
    let w: Vec<bool> = a.iter().map(|x| x.weight() == Weight::G).collect();
    let (mut name, mut fit, mut lens, mut notes, mut off) = (String::new(), "none", vec![], vec![], vec![]);
    use vidyut_chandas::MatchType::{Full, Pada as Quarter};
    let found = m.padya().as_ref().map(|p| p.name().to_string());
    if let (Some(n), true) = (anushtubh(&w), !(m.match_type() == Full && found.is_some())) {
        name = "अनुष्टुप्".into(); fit = if w.len() == 32 { "full" } else { "quarter" }; lens = vec![8; w.len() / 8]; notes = n;
    } else if let Some(n) = found {
        name = deva(&n); fit = match m.match_type() { Full => "full", Quarter => "quarter", _ => "part" };
        if let Some(v) = CHANDAS.vrttas().iter().find(|v| v.name() == n) { lens = pattern(v).iter().map(Vec::len).collect(); }
        else if let Some(j) = CHANDAS.jatis().iter().find(|j| *j.name() == n) {
            // Quarters of a mātrā metre are counted in mātrās
            let (mut q, mut c, mut i) = (0, 0, 0);
            for x in &a { c += x.num_matras(); i += 1; if q < 3 && c >= j.matras()[q] { lens.push(i); i = 0; c = 0; q += 1; } }
            if i > 0 { lens.push(i); }
        }
    } else {
        // The nearest metre of the same length, if at most one syllable in eight differs
        let mut best: Option<(usize, String, Vec<usize>, Vec<usize>)> = None;
        for v in CHANDAS.vrttas() {
            let q = pattern(v);
            let mut n = 0;
            let Some(k) = q.iter().position(|p| { n += p.len(); n == w.len() }) else { continue };
            if q[0].len() < 8 { continue; }
            let mut bad = Vec::new();
            let mut i = 0;
            for p in &q[..=k] { for (j, x) in p.iter().enumerate() {
                let free = j + 1 == p.len();
                if !free && matches!((x, w[i]), (VrttaWeight::G, false) | (VrttaWeight::L, true)) { bad.push(i); }
                i += 1;
            } }
            if bad.len() * 8 <= w.len() && best.as_ref().map_or(true, |b| bad.len() < b.0) { best = Some((bad.len(), v.name().to_string(), bad, q[..=k].iter().map(Vec::len).collect())); }
        }
        if let Some((_, n, b, l)) = best { name = deva(&n); fit = if b.is_empty() { "full" } else { "near" }; off = b; lens = l; }
    }
    if lens.is_empty() { lens = m.aksharas().iter().map(Vec::len).collect(); }
    let (mut padas, mut i) = (Vec::new(), 0);
    for (k, n) in lens.iter().enumerate() {
        let e = (i + n).min(a.len());
        if i >= e { break; }
        padas.push(Pada {
            syllables: (i..e).map(|x| Syllable { t: deva(a[x].text()), heavy: w[x], off: off.contains(&x) }).collect(),
            ganas: ganas(&w[i..e]), matras: w[i..e].iter().map(|h| 1 + *h as usize).sum(), note: notes.get(k).cloned().unwrap_or_default(),
        });
        i = e;
    }
    if fit == "full" && padas.len() < 4 { fit = "quarter"; }
    Ok(Metre { name, fit, off: off.len(), padas })
}
