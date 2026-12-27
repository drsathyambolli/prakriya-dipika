//! Names an analysis in words, groups the cells of one stem or root, and puts the likelier ones first.
use crate::known_stems;
use crate::text::{is_consonant, is_vowel};
use regex::Regex;
use serde::Serialize;
use std::sync::LazyLock;
use vidyut_prakriya::vyakarana_lisp_wrap::{parse, Sexp};

#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Root { pub root: String, pub gana: String, pub up: Vec<String>, pub sanadi: Vec<String>, pub caus: bool }
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Cell { pub cell: String, pub lisp: String, pub voc: bool }
/// One stem or root with everything that the word can be. Sanskrit is SLP1.
#[derive(Clone, Debug, Default, PartialEq, Serialize)]
pub struct Group {
    pub kind: &'static str,
    #[serde(skip)] key: String,
    #[serde(skip_serializing_if = "Option::is_none")] pub root: Option<Root>,
    #[serde(skip_serializing_if = "Option::is_none")] pub stem: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")] pub krt: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")] pub tad: Option<String>,
    pub what: String,
    pub cell: String,
    pub cells: Vec<Cell>,
    pub score: i32,
    /// False for a stem that is on no list, so that the reader can be warned.
    pub known: bool,
}

pub(crate) fn linga(x: &str) -> &'static str { match x { "puM" => "masculine", "strI" => "feminine", "napuMsaka" => "neuter", _ => "" } }
pub(crate) fn vacana(x: &str) -> &'static str { match x { "eka" => "singular", "dvi" => "dual", "bahu" => "plural", _ => "" } }
pub(crate) fn vibhakti(x: &str) -> &'static str { match x { "praTamA" => "1st case", "dvitIyA" => "2nd case", "tftIyA" => "3rd case", "caturTI" => "4th case", "paYcamI" => "5th case", "zazWI" => "6th case", "saptamI" => "7th case", "samboDanam" => "vocative", _ => "" } }
fn purusha(x: &str) -> &'static str { match x { "praTama" => "3rd person", "maDyama" => "2nd person", "uttama" => "1st person", _ => "" } }
fn lakara(x: &str) -> &'static str { match x {
    "la~w" => "laṭ, present", "li~w" => "liṭ, perfect", "lu~w" => "luṭ, periphrastic future", "lf~w" => "lṛṭ, future", "lo~w" => "loṭ, imperative",
    "laN" | "la~N" => "laṅ, imperfect", "viDili~N" => "vidhiliṅ, optative", "ASIrli~N" => "āśīrliṅ, benedictive", "lu~N" => "luṅ, aorist", "lf~N" => "lṛṅ, conditional", _ => "",
} }

fn show(e: &Sexp) -> String { match e.as_list() { Ok(l) => format!("({})", l.iter().map(show).collect::<Vec<_>>().join(" ")), _ => e.as_atom().unwrap_or("").to_string() } }
fn at(e: &Sexp, i: usize) -> String { e.as_list().ok().and_then(|l| l.get(i)).and_then(|x| x.as_atom().ok()).unwrap_or("").to_string() }
fn opt(e: &Sexp, k: &str) -> Vec<String> {
    e.as_list().ok().and_then(|l| l.iter().find(|x| at(x, 0) == k)).and_then(|x| x.as_list().ok()).map_or(vec![], |l| l[1..].iter().filter_map(|x| x.as_atom().ok()).map(String::from).collect())
}

/// Describes an expression of a noun, verb, kṛdanta or taddhitānta.
pub fn describe(lisp: &str) -> Result<Group, String> {
    let e = parse(lisp)?;
    let list = e.as_list()?;
    let root = |x: &Sexp| { let m = x.as_list().ok().and_then(|l| l.get(1).cloned()); let s = opt(x, "sanAdi");
        Root { root: m.as_ref().map(|m| at(m, 0)).unwrap_or_default(), gana: m.as_ref().map(|m| at(m, 1)).unwrap_or_default(), up: opt(x, "upasarga"), caus: s == ["Ric"], sanadi: s } };
    let mut g = Group { known: true, ..Default::default() };
    let base = list.get(1).ok_or("The expression is not complete.")?;
    match at(&e, 0).as_str() {
        "tiN" => {
            let l = list.get(2).ok_or("The expression is not complete.")?;
            let pr = at(l, 1);
            g.kind = "verb"; g.key = format!("v{}{}{pr}", show(base), at(l, 0)); g.root = Some(root(base));
            g.what = [lakara(&at(l, 0)), match pr.as_str() { "karmaRi" => "passive", "BAve" => "impersonal", _ => "" }].iter().filter(|x| !x.is_empty()).copied().collect::<Vec<_>>().join(", ");
            g.cell = format!("{} {}", purusha(&at(l, 2)), vacana(&at(l, 3)));
        }
        "kft" => { g.kind = "krt"; g.key = format!("k{}", show(&e)); g.root = Some(root(base)); g.krt = Some(at(&e, 2)); g.what = "indeclinable".into(); }
        _ => {
            let l = at(&e, 2);
            g.what = linga(&l).to_string();
            g.cell = format!("{} {}", vibhakti(&at(&e, 3)), vacana(&at(&e, 4))).trim().to_string();
            match at(base, 0).as_str() {
                ":kft" => {
                    g.kind = "krt"; g.key = format!("k{}{l}", show(base)); g.root = base.as_list()?.get(1).map(root); g.krt = Some(at(base, 2));
                    if opt(base, "prayoga") == ["karmaRi"] { g.what += ", passive"; }
                }
                ":tadDita" => { g.kind = "tad"; g.key = format!("t{}{l}", show(base)); g.tad = Some(at(base, 2)); g.stem = base.as_list()?.get(1).map(|b| at(b, 1)); }
                k => { g.kind = "noun"; g.key = format!("n{}{l}", at(base, 1)); g.stem = Some(at(base, 1)); if k == ":avyaya" { g.what = "indeclinable".into(); } }
            }
            g.known = g.stem.as_ref().map_or(true, |s| known_stems().contains(s.as_str()));
        }
    }
    g.cells = vec![Cell { cell: g.cell.clone(), lisp: lisp.to_string(), voc: at(&e, 3) == "samboDanam" }];
    Ok(g)
}

macro_rules! re { ($n:ident, $x:expr) => { static $n: LazyLock<Regex> = LazyLock::new(|| Regex::new($x).expect("a fixed pattern")); } }
re!(PERIPHRASTIC, r" \(lu~w \S+ praTama ");
re!(PLAIN_KRT, r"^(kta|ktavatu~|Satf~|SAnac|ktvA|tumu~n|tavya|anIyar|Ryat|yat)$");
re!(VRDDHI, r"^[^aAiIuUfFeEoO]*[AEO]");
re!(FEMININE, r"y(A|AH|Am|E|os|oH)$");
re!(ODD_END, r"[^t]f$|[eEoOU]$");
re!(CLUSTER, r"[^aAiIuUfFxeEoO][^aAiIuUfFxeEoO]$");
re!(BARE_STOP, r"[aAiIuU][tdpkgbDTBPKGCcjwWqQmR]$");
re!(SUFFIX_LIKE, r"(an|at|ant|as)$");

fn score(g: &Group, word: &str) -> i32 {
    let s = g.stem.as_deref().unwrap_or("");
    let known = known_stems().contains(s);
    let tad = g.tad.as_deref().unwrap_or("");
    let ends = |c: &str| s.chars().last().map_or(false, |x| c.contains(x));
    let mut n = match g.kind {
        "verb" => 20, "krt" => 30,
        "tad" => if known { 36 } else if tad == "ini" || tad == "Wak" && !ends("a") { 56 } else if tad == "Wak" { 39 + VRDDHI.is_match(s) as i32 } else if s.len() < 4 { 60 } else { 39 },
        _ => if known { 10 } else { 50 },
    };
    if let Some(r) = &g.root {
        if r.gana == "curAdi" { n += 5; }
        if !r.up.is_empty() { n += 1; }
        if r.caus { n += 2; }
        if r.root == "qukf\\Y" { n -= 1; }
    }
    if PERIPHRASTIC.is_match(&g.cells[0].lisp) { n += 20; }
    if g.kind == "krt" { let k = g.krt.as_deref().unwrap_or(""); if !PLAIN_KRT.is_match(k) { n += if k == "tfc" { 8 } else { 20 }; } }
    if g.kind == "noun" {
        if ends("AI") && FEMININE.is_match(word) && word.starts_with(&s[..s.len() - 1]) && s.len() + 1 < word.len() && !s.ends_with("AyA") && !s.ends_with("AyI") { n -= 20; }
        if ODD_END.is_match(s) { n += 25; }
        if ends("a") && s != word { n -= 9; }
        if CLUSTER.is_match(s) || BARE_STOP.is_match(s) && !known { n += 15; }
        if g.cells.iter().all(|c| c.voc) { n += 30; }
        if s == word { n += if word.ends_with('A') { -9 } else { 12 }; }
        if s.ends_with("tf") && !known { n += 8; }
        if SUFFIX_LIKE.is_match(s) && !known { n += 6; }
        if !ends("a") { n += 3; }
        if g.what != "masculine" { n += 1; }
    }
    n
}

/// Groups expressions that the finder gave for `word` (SLP1).
pub fn group(list: &[String], word: &str) -> Vec<Group> {
    let mut out: Vec<Group> = Vec::new();
    for l in list {
        let Ok(mut g) = describe(l) else { continue };
        match out.iter_mut().find(|x| x.key == g.key) { Some(x) => x.cells.append(&mut g.cells), None => out.push(g) }
    }
    for g in &mut out { g.score = score(g, word); g.cells.sort_by_key(|c| c.voc); }
    out.sort_by_key(|g| g.score);
    out
}

/// A root as it is usually written, without its markers.
pub fn bare_root(d: &str) -> String {
    let c: Vec<char> = d.chars().filter(|c| !"\\^".contains(*c)).collect();
    let mut t: String = c.iter().collect();
    let nasal = t.ends_with("i~") && c.len() > 2 && is_consonant(c[c.len() - 3]);
    for p in ["Yi", "wu", "qu", "u~"] { if t.starts_with(p) && t.len() > 2 { t = t[2..].to_string(); if p != "u~" { continue; } break; } }
    if t.ends_with("i~r") { t.truncate(t.len() - 3); }
    let v: Vec<char> = t.chars().collect();
    if v.len() > 1 && "YNzwRrkcpmSs".contains(v[v.len() - 1]) && (v[v.len() - 2] == '~' || is_vowel(v[v.len() - 2]) && "YN".contains(v[v.len() - 1])) { t.pop(); }
    if t.ends_with('~') { t.pop(); t.pop(); }
    if nasal { if let Some(l) = t.pop() { t.push(match l { 'k' | 'K' | 'g' | 'G' => 'N', 'c' | 'C' | 'j' | 'J' => 'Y', 'w' | 'W' | 'q' | 'Q' => 'R', 'p' | 'P' | 'b' | 'B' => 'm', _ => 'n' }); t.push(l); } }
    t
}
