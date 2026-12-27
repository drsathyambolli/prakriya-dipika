//! Splits a sentence into words and compounds into members: the cheapest way through the text, where a rare
//! word costs more than a common one. The sandhi rules that undo the joins come mostly from vidyut-sandhi,
//! the words from the dictionary, and the frequencies from Vidyut's model of the Digital Corpus of Sanskrit.
use crate::lexicon::{entry, Lexicon, Segment, Token};
use crate::text::{deva, is_consonant, is_vowel, norm, slp};
use crate::Dipika;
use rustc_hash::FxHashMap;
use std::cmp::Reverse;
use std::collections::BinaryHeap;
use vidyut_cheda::POSTag;
use vidyut_sandhi::Kind as SplitKind;
use vidyut_kosha::entries::{PadaEntry, PratipadikaEntry};

/// An upasarga may stand before a form that the dictionary has only without it.
const UPASARGAS: &[&str] = &["pra", "parA", "apa", "sam", "anu", "ava", "nis", "nir", "dus", "dur", "vi", "ni", "aDi", "api", "ati", "su", "ud", "aBi", "prati", "pari", "upa"];

#[derive(Clone, Copy, PartialEq)]
enum Kind { Word, Member, Unknown }
/// What stands before the rest of the text: a finished word, a member of a compound, or an upasarga.
#[derive(Clone, Copy, PartialEq, Eq, Hash)]
enum After { Word, Member, Upasarga }
/// What sort of word a form is most likely to be.
#[derive(Clone, Copy, PartialEq)]
enum Sort { Verb, Participle, Noun, Pronoun, Avyaya }
fn sort(e: &PadaEntry) -> Sort {
    match e {
        PadaEntry::Tinanta(_) => Sort::Verb,
        PadaEntry::Subanta(s) => match s.pratipadika_entry() {
            PratipadikaEntry::Krdanta(_) => Sort::Participle,
            _ if s.is_avyaya() => Sort::Avyaya,
            b => if ["tad", "etad", "yad", "kim", "idam", "adas", "asmad", "yuzmad", "ena"].contains(&b.lemma()) { Sort::Pronoun } else { Sort::Noun },
        },
    }
}
struct Node { from: usize, rest: String, after: After, word: String, kind: Kind }

fn flat(s: &str) -> String {
    let s = norm(s.trim()).replace(['\'', '~'], "");
    // A word-end may have been written with its nasal
    s.split(' ').collect()
}

/// A word as it stands alone: final s and r are ḥ.
fn pausa(w: &str) -> String { match w.chars().last() { Some('s' | 'r') => format!("{}H", &w[..w.len() - 1]), _ => w.to_string() } }

impl Lexicon {
    fn path(&self, line: &str) -> Vec<(String, String, Kind)> {
        let mut nodes = vec![Node { from: 0, rest: line.to_string(), after: After::Word, word: String::new(), kind: Kind::Word }];
        let mut best: FxHashMap<(String, After), u32> = FxHashMap::default();
        let mut costs: FxHashMap<String, (Option<(f32, Sort)>, Option<f32>)> = FxHashMap::default();
        let mut heap = BinaryHeap::from([(Reverse(0u32), 0usize)]);
        while let Some((Reverse(d), n)) = heap.pop() {
            let (rest, after) = (nodes[n].rest.clone(), nodes[n].after);
            if rest.is_empty() {
                let (mut out, mut i) = (Vec::new(), n);
                while i != 0 { let p = nodes[i].from; out.push((nodes[i].word.clone(), nodes[p].rest.clone(), nodes[i].kind)); i = p; }
                out.reverse();
                return out;
            }
            if best.get(&(rest.clone(), after)).map_or(false, |b| *b < d) { continue; }
            let mut go = |cost: f32, word: &str, next: &str, after: After, kind: Kind| {
                let t = d + (cost * 100.0) as u32;
                let e = best.entry((next.to_string(), after)).or_insert(u32::MAX);
                if t < *e { *e = t; nodes.push(Node { from: n, rest: next.to_string(), after, word: word.to_string(), kind }); heap.push((Reverse(t), nodes.len() - 1)); }
            };
            for s in self.sandhi.split_all(&rest) {
                if !s.is_valid() || s.is_recursive(&rest) || s.second().len() > rest.len() + 1 { continue; }
                let (first, second) = (s.first(), s.second());
                let (word, member) = *costs.entry(first.to_string()).or_insert_with(|| (
                    self.readings(first).first().map(|x| (x.0, sort(&x.1))),
                    (first.len() > 1 && self.members.contains(first)).then(|| 0.8 * self.rarity(first, POSTag::Subanta) + match first.len() { 2 => 3.5, 3 => 2.0, _ => 1.5 } + 1.5),
                ));
                let upasarga = UPASARGAS.contains(&first);
                let end = s.is_end_of_chunk() || second.is_empty();
                // A word that ends in a vowel is not written together with a consonant after it
                let apart = end || !(first.ends_with(is_vowel) && second.starts_with(is_consonant));
                let odd = match (after, word.map(|w| w.1)) {
                    (After::Member, Some(Sort::Verb | Sort::Avyaya | Sort::Pronoun)) | (After::Upasarga, Some(Sort::Noun | Sort::Avyaya | Sort::Pronoun)) => 4.0,
                    _ => 0.0,
                };
                // Across a space, a word that is good as it stands is better than one that lost a sound there
                let bare = if s.is_end_of_chunk() && s.kind() == SplitKind::Standard { 0.6 } else { 0.0 }
                    // na + anṛta is likelier than na + ānṛta
                    + if !end && second.starts_with('A') && !rest[first.len().saturating_sub(1)..].starts_with(second) { 0.3 } else { 0.0 };
                if let (Some(c), true) = (word, apart) { go(c.0 + 3.0 + if end { 0.0 } else { 0.7 } + odd + bare, first, second, After::Word, Kind::Word); }
                if let (Some(c), false) = (member, end) { go(c, first, second, After::Member, Kind::Member); }
                if upasarga && !end { go(4.0, first, second, After::Upasarga, Kind::Member); }
            }
            // A word that nothing explains
            let (first, second) = rest.split_once(' ').unwrap_or((&rest, ""));
            go(25.0 + first.len() as f32, first, second, After::Word, Kind::Unknown);
        }
        Vec::new()
    }

    /// Chooses a reading for every word, so that rare words and rare neighbours (a dual before a singular verb)
    /// cost the least together. Members of compounds are passed over.
    fn choose(&self, r: &[Vec<(f32, PadaEntry)>]) -> Vec<usize> {
        let n = 40;
        let mut table: Vec<(usize, Vec<(f32, usize)>)> = Vec::new();
        for (i, words) in r.iter().enumerate().filter(|x| !x.1.is_empty()) {
            let row = words.iter().take(n).map(|(c, e)| match table.last() {
                None => (c - self.model.transition_log_probability(None, e), 0),
                Some((k, last)) => last.iter().enumerate().map(|(j, x)| (x.0 + c - self.model.transition_log_probability(Some(&r[*k][j].1), e), j)).min_by(|a, b| a.0.total_cmp(&b.0)).unwrap_or((0.0, 0)),
            }).collect();
            table.push((i, row));
        }
        let mut out = vec![0; r.len()];
        let mut j = table.last().and_then(|t| (0..t.1.len()).min_by(|a, b| t.1[*a].0.total_cmp(&t.1[*b].0))).unwrap_or(0);
        for (i, row) in table.iter().rev() { out[*i] = j; j = row[j].1; }
        out
    }

    /// Splits a sentence or verse into words, with the likeliest reading of each and the sandhi between them.
    /// Each line, half-verse or sentence is one answer.
    pub fn segment(&self, d: &Dipika, input: &str) -> Result<Vec<Segment>, String> {
        let mut out = Vec::new();
        for line in slp(input)?.lines().map(str::trim).filter(|l| !l.is_empty()) {
            if line.len() > 300 { return Err("This line is too long. Break it into verses or sentences.".into()); }
            let line: String = line.split_whitespace().collect::<Vec<_>>().join(" ");
            let path = self.path(&line);
            let readings: Vec<Vec<(f32, PadaEntry)>> = path.iter().map(|(w, _, kind)| if *kind == Kind::Word { self.readings(w) } else { vec![] }).collect();
            let chosen = self.choose(&readings);
            let tokens: Vec<Token> = path.iter().enumerate().map(|(i, (w, _, kind))| {
                let mut all = Vec::new();
                for (_, e) in readings[i].get(chosen[i]).into_iter().chain(&readings[i]) { let e = entry(e); if !all.contains(&e) { all.push(e); } }
                let shown = if *kind == Kind::Word { pausa(w) } else { w.clone() };
                let mut all = all.into_iter();
                Token { word: deva(&shown), slp1: w.clone(), member: *kind == Kind::Member, entry: all.next(), others: all.take(12).collect() }
            }).collect();
            let joins = path.windows(2).zip(tokens.windows(2)).map(|(p, t)| {
                if t[0].member || p[0].2 == Kind::Unknown || p[1].2 == Kind::Unknown { return None; }
                let dual = t[0].entry.as_ref().map_or(false, |e| e.cell.ends_with("dual"));
                // Of the optional results, the one that agrees longest with the text from this word on
                let text = flat(&p[0].1);
                d.join_two(&p[0].0, &pausa(&p[1].0), dual).into_iter().filter_map(|j| {
                    let f = flat(&j.slp1);
                    let same = f.bytes().zip(text.bytes()).take_while(|(a, b)| a == b).count();
                    // The end of the second word may differ, because the next boundary changes it
                    let raw = |s: &str| s.replace([' ', '\''], "");
                    let exact = raw(&j.slp1).bytes().zip(raw(&p[0].1).bytes()).take_while(|(a, b)| a == b).count();
                    (same + 2 >= f.len()).then_some(((same, exact), j))
                }).max_by_key(|x| x.0).map(|x| x.1)
            }).collect();
            out.push(Segment { tokens, joins });
        }
        if out.is_empty() { return Err("Type a sentence or a verse first.".into()); }
        Ok(out)
    }
}
