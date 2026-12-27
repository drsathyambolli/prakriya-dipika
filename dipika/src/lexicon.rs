//! The dictionary: looks words up, and splits a sentence into words. It needs dictionary.dipika.gz, which is
//! not part of the program because its word list has another licence (see dictionary/LICENSE.md).
use crate::rank::{describe, group};
use crate::sandhi::{underlying, Joined};
use crate::text::{deva, word};
use crate::Group;
use serde::Serialize;
use std::io::Read;
use rustc_hash::FxHashSet;
use vidyut_cheda::{Model, POSTag};
use vidyut_kosha::entries::{PadaEntry, PratipadikaEntry};
use vidyut_kosha::Kosha;
use vidyut_prakriya::args::Dhatu;
use vidyut_prakriya::args::Krt;
use vidyut_sandhi::{generate_rules, SplitsMap, Splitter};

pub struct Lexicon {
    pub(crate) kosha: Kosha,
    pub(crate) model: Model,
    pub(crate) sandhi: Splitter,
    pub(crate) members: FxHashSet<String>,
}

/// One reading of a word in the dictionary.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Entry {
    /// The expression that derives it; empty for an indeclinable with no derivation.
    pub lisp: String,
    /// The stem or root in Devanagari.
    pub lemma: String,
    /// The meaning of the root in the Dhātupāṭha, in Devanagari; empty for other words.
    pub artha: String,
    pub what: String,
    pub cell: String,
}
/// A word of a sentence, or a member of a compound.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Token {
    pub word: String,
    pub slp1: String,
    /// True for a member of a compound that is not its last.
    pub member: bool,
    /// The likeliest reading, or none if the word is not in the dictionary.
    pub entry: Option<Entry>,
    pub others: Vec<Entry>,
}
/// A sentence in words, with the sandhi at each boundary. A boundary has none inside a compound, and where
/// joining the two words does not give the text, which is a sign that the split needs a second look.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Segment { pub tokens: Vec<Token>, pub joins: Vec<Option<Joined>> }

fn dhatu(d: &Dhatu) -> Option<String> {
    let Dhatu::Mula(m) = d else { return None };
    let mut o = format!("({} {})", m.aupadeshika(), m.gana().as_str());
    if let Some(a) = m.antargana() { o += &format!(" (antargana {})", a.as_str()); }
    if !d.prefixes().is_empty() { o += &format!(" (upasarga {})", d.prefixes().join(" ")); }
    if !d.sanadi().is_empty() { o += &format!(" (sanAdi {})", d.sanadi().iter().map(|x| x.as_str()).collect::<Vec<_>>().join(" ")); }
    Some(format!("(:DAtu {o})"))
}
fn lisp(e: &PadaEntry) -> Option<String> {
    match e {
        PadaEntry::Tinanta(t) => Some(format!("(tiN {} ({} {} {} {}))", dhatu(t.dhatu())?, t.lakara().as_str(), t.prayoga().as_str(), t.purusha().as_str(), t.vacana().as_str())),
        PadaEntry::Subanta(s) => {
            let end = format!("{} {} {}", s.linga().as_str(), s.vibhakti().as_str(), s.vacana().as_str());
            match s.pratipadika_entry() {
                PratipadikaEntry::Krdanta(k) => {
                    let Krt::Base(b) = k.krt() else { return None };
                    let mut x = format!("{} {}", dhatu(k.dhatu())?, b.as_str());
                    if let Some(l) = k.lakara() { x += &format!(" (lakAra {})", l.as_str()); }
                    if let Some(p) = k.prayoga() { x += &format!(" (prayoga {})", p.as_str()); }
                    Some(if k.is_avyaya() { format!("(kft {x})") } else { format!("(sup (:kft {x}) {end})") })
                }
                PratipadikaEntry::Basic(_) if s.is_avyaya() => None,
                PratipadikaEntry::Basic(b) => {
                    let t = b.pratipadika().text();
                    // bhagavat, dhīmat: the engine needs to know the suffix matup
                    let matup = t.len() > 4 && (t.ends_with("vat") || t.ends_with("mat")) && t != "Bavat" && t != "mahat" && s.linga().as_str() != "strI";
                    Some(if matup { format!("(sup (:tadDita (:prAtipadika {}) matup) {end})", &t[..t.len() - 3]) }
                        else { format!("(sup (:{} {t}) {end})", if s.linga().as_str() == "strI" && t.ends_with(['A', 'I']) { "nyAp" } else { "prAtipadika" }) })
                }
            }
        }
    }
}
pub(crate) fn entry(e: &PadaEntry) -> Entry {
    let l = lisp(e).unwrap_or_default();
    let (lemma, artha) = match e {
        PadaEntry::Tinanta(t) => (t.dhatu_text().to_string(), t.dhatu_entry().artha_sa().unwrap_or("").to_string()),
        PadaEntry::Subanta(s) => match s.pratipadika_entry() {
            PratipadikaEntry::Krdanta(k) => (k.dhatu_text().to_string(), k.dhatu_entry().artha_sa().unwrap_or("").to_string()),
            b => (b.lemma().to_string(), String::new()),
        },
    };
    let d = describe(&l).ok();
    Entry {
        what: d.as_ref().map_or("indeclinable".into(), |g| g.krt.as_ref().map_or(g.what.clone(), |k| format!("{}, {}", crate::text::iast(&k.replace('~', "")), g.what))),
        cell: d.map_or(String::new(), |g| g.cell), lemma: deva(&lemma), artha: deva(&artha), lisp: l,
    }
}

impl Lexicon {
    /// Reads dictionary.dipika.gz, or the same file already unpacked.
    pub fn from_bytes(data: &[u8]) -> Result<Self, String> {
        let mut un = Vec::new();
        let d = if data.starts_with(&[0x1f, 0x8b]) { flate2::read::GzDecoder::new(data).read_to_end(&mut un).map_err(|e| e.to_string())?; &un[..] } else { data };
        let bad = || "This is not a dictionary of Prakriyā-Dīpikā, or it belongs to another version.".to_string();
        if !d.starts_with(b"DIPIKA3\n") || d.len() < 24 { return Err(bad()); }
        let n: Vec<usize> = (0..4).map(|i| u32::from_le_bytes([d[8 + 4 * i], d[9 + 4 * i], d[10 + 4 * i], d[11 + 4 * i]]) as usize).collect();
        if d.len() != 24 + n.iter().sum::<usize>() { return Err(bad()); }
        let (reg, rest) = d[24..].split_at(n[0]);
        let (model, rest) = rest.split_at(n[1]);
        let (stems, fst) = rest.split_at(n[2]);
        let mut rules = SplitsMap::new();
        let mut add = |first: &str, second: &str, result: &str| {
            let joined = result.replace(' ', "");
            if joined != result { rules.insert(joined, (first.into(), second.into())); }
            rules.insert(result.into(), (first.into(), second.into()));
        };
        for r in generate_rules() { add(r.first(), r.second(), r.result()); }
        // Rules that vidyut-sandhi leaves out: a stop before a vowel (vāk + artha), n before ś as ñ ch, and
        // m written as the nasal of the next stop (kiñca)
        for (a, b) in [("k", "g"), ("w", "q"), ("p", "b")] { for v in "aAiIuUfeEoO".chars() { add(a, &v.to_string(), &format!("{b} {v}")); } }
        add("n", "S", "Y C");
        for (nasal, stops) in [("N", "kKgG"), ("Y", "cCjJ"), ("R", "wWqQ"), ("n", "tTdD"), ("m", "pPbB")] { for s in stops.chars() { add("m", &s.to_string(), &format!("{nasal} {s}")); } }
        // A stem in -an or -in loses its n before the next member, and a palatal becomes k
        let mut members = FxHashSet::default();
        for s in std::str::from_utf8(stems).map_err(|_| bad())?.lines() {
            if s.len() > 3 && (s.ends_with("an") || s.ends_with("in")) { members.insert(s[..s.len() - 1].to_string()); }
            if s.len() > 2 && s.ends_with(['c', 'j']) { members.insert(format!("{}k", &s[..s.len() - 1])); }
            members.insert(s.to_string());
        }
        Ok(Self {
            kosha: Kosha::from_bytes(fst.to_vec(), reg).map_err(|e| e.to_string())?, model: Model::from_bytes(model).map_err(|e| e.to_string())?,
            sandhi: Splitter::from_map(rules), members,
        })
    }
    pub fn from_file(path: impl AsRef<std::path::Path>) -> Result<Self, String> {
        Self::from_bytes(&std::fs::read(path.as_ref()).map_err(|e| format!("{}: {e}", path.as_ref().display()))?)
    }
    /// The number of forms.
    pub fn len(&self) -> usize { self.kosha.len() }
    pub fn is_empty(&self) -> bool { self.len() == 0 }

    /// The readings of a word and what each costs: a rare word costs more. The cheapest comes first.
    pub(crate) fn readings(&self, w: &str) -> Vec<(f32, PadaEntry<'_>)> {
        let mut keys = vec![underlying(w), w.to_string()];
        if let Some(s) = w.strip_suffix('H') { keys.push(format!("{s}r")); }
        if let Some(s) = w.strip_suffix('t') { keys.push(format!("{s}d")); }
        // The nasal of a stop may be written as ṃ, and the other way round
        for k in keys.clone() { for x in [respell(&k, true), respell(&k, false)] { if !keys.contains(&x) { keys.push(x); } } }
        keys.sort(); keys.dedup();
        let mut o: Vec<(f32, PadaEntry)> = Vec::new();
        for k in keys { for e in self.kosha.get_all(&k) { if !o.iter().any(|x| x.1 == e) { o.push((self.cost(&e, w.len()), e)); } } }
        o.sort_by(|a, b| a.0.total_cmp(&b.0));
        o
    }
    pub(crate) fn rarity(&self, lemma: &str, tag: POSTag) -> f32 { self.model.lemma_log_probability(lemma, tag).map_or(7.5, |p| (-p).min(7.0)) }
    fn cost(&self, e: &PadaEntry, len: usize) -> f32 {
        let lemma = e.lemma().unwrap_or("");
        let c = match e {
            PadaEntry::Tinanta(t) => self.rarity(lemma, POSTag::Tinanta) + if t.dhatu().sanadi().is_empty() { 0.0 } else { 0.5 } + if t.prayoga().as_str() == "karmaRi" { 0.3 } else { 0.0 }
                + match t.purusha().as_str() { "praTama" => 0.0, _ => 0.3 } + match t.vacana().as_str() { "dvi" => 0.8, _ => 0.0 }
                + match t.lakara().as_str() { "la~w" | "lo~w" | "la~N" | "laN" | "viDili~N" => 0.0, "li~w" | "lf~w" => 0.2, "lu~N" => 0.5, _ => 1.5 },
            PadaEntry::Subanta(s) if s.is_avyaya() => self.rarity(match lemma { "cit" => "cid", x => x }, POSTag::Avyaya).min(self.rarity(lemma, POSTag::Subanta) + 0.5).min(self.rarity(lemma, POSTag::Tinanta) + 0.5),
            PadaEntry::Subanta(s) => {
                let r = self.rarity(lemma, POSTag::Subanta);
                let r = if matches!(s.pratipadika_entry(), PratipadikaEntry::Krdanta(_)) { r.min(self.rarity(lemma, POSTag::Tinanta)) + if describes(s) { 0.6 } else { 2.0 } } else { r };
                r + match s.vibhakti().as_str() { "samboDanam" => 1.5, _ => 0.0 } + match s.vacana().as_str() { "dvi" => 0.4, _ => 0.0 } + match s.linga().as_str() { "puM" => 0.0, _ => 0.05 }
            }
        };
        c + match len { 1 => 6.0, 2 => 1.0, _ => 0.0 }
    }
    fn entries(&self, w: &str) -> Vec<Entry> {
        let mut o: Vec<Entry> = Vec::new();
        for (_, e) in self.readings(w) { let e = entry(&e); if !o.contains(&e) { o.push(e); } }
        o
    }
    /// Every reading of a word, at once.
    pub fn lookup(&self, input: &str) -> Result<Vec<Entry>, String> { Ok(self.entries(&word(input)?)) }
    /// The readings that can be derived, grouped and ranked like the answers of `Dipika::find`.
    pub fn groups(&self, input: &str) -> Result<Vec<Group>, String> {
        let w = word(input)?;
        Ok(group(&self.entries(&w).into_iter().filter(|e| !e.lisp.is_empty()).map(|e| e.lisp).collect::<Vec<_>>(), &w))
    }
}

/// Whether a kṛdanta has one of the commonest suffixes.
fn describes(s: &vidyut_kosha::entries::SubantaEntry) -> bool {
    matches!(s.pratipadika_entry(), PratipadikaEntry::Krdanta(k) if matches!(k.krt(), Krt::Base(b) if matches!(b.as_str(), "kta" | "Satf~" | "SAnac" | "tavya" | "anIyar" | "ktvA" | "tumu~n")))
}

/// Writes the nasals before stops as ṃ, or ṃ before a stop as its nasal.
fn respell(w: &str, as_m: bool) -> String {
    let c: Vec<char> = w.chars().collect();
    (0..c.len()).map(|i| match c.get(i + 1).and_then(|n| [("kKgG", 'N'), ("cCjJ", 'Y'), ("wWqQ", 'R'), ("tTdD", 'n'), ("pPbB", 'm')].iter().find(|x| x.0.contains(*n)).map(|x| x.1)) {
        Some(n) if as_m && c[i] == n => 'M', Some(n) if !as_m && c[i] == 'M' => n, _ => c[i],
    }).collect()
}
