//! The toolkit for a browser or Node. Answers are JSON text; errors are thrown as text.
use dipika::{text, Dipika, Lexicon};
use wasm_bindgen::prelude::*;

type R = Result<String, String>;
fn json(x: impl serde::Serialize) -> R { serde_json::to_string(&x).map_err(|e| e.to_string()) }

#[wasm_bindgen]
pub struct App { d: Dipika, lex: Option<Lexicon>, hits: Vec<String>, word: String }

#[wasm_bindgen]
impl App {
    #[wasm_bindgen(constructor)]
    #[allow(clippy::new_without_default)]
    pub fn new() -> App { App { d: Dipika::new(), lex: None, hits: vec![], word: String::new() } }

    /// {form, slp1, steps} for every form of an expression; the form `word` (any script) comes first.
    pub fn derive(&self, lisp: &str, word: &str) -> R {
        let w = if word.is_empty() { String::new() } else { text::word(word)? };
        json(self.d.derive(lisp, &w)?)
    }
    pub fn describe(&self, lisp: &str) -> R { json(dipika::describe(lisp)?) }
    pub fn forms(&self, lisps: &str) -> R { json(lisps.lines().map(|l| self.d.forms(l).iter().map(|f| text::deva(f)).collect::<Vec<_>>()).collect::<Vec<_>>()) }

    /// The search goes in parts, so that the page can show progress: start, then every part of `verbs`.
    /// Returns {word, prefixes, roots, groups}.
    pub fn find_start(&mut self, word: &str) -> R {
        self.word = text::word(word)?;
        self.hits = self.d.finder.nouns(&self.word);
        let quick = match &self.lex { Some(l) => l.groups(word)?, None => vec![] };
        json(serde_json::json!({"word": self.word, "prefixes": self.d.finder.prefixes(&self.word), "roots": self.d.finder.roots(), "groups": if quick.is_empty() { dipika::group(&self.hits, &self.word) } else { quick }}))
    }
    /// Returns the number of new answers.
    pub fn find_verbs(&mut self, prefix: &str, causative: bool, from: usize, to: usize) -> usize {
        let v = self.d.finder.verbs(&self.word, prefix, causative, from, to);
        let n = v.len();
        self.hits.extend(v);
        n
    }
    pub fn found(&self) -> R { json(dipika::group(&self.hits, &self.word)) }

    /// One word in SLP1, as a JSON string.
    pub fn slp(&self, word: &str) -> R { json(text::word(word)?) }
    pub fn join(&self, words: &str) -> R { json(self.d.join(words)?) }
    pub fn scan(&self, verse: &str) -> R { json(dipika::metre::scan(verse)?) }
    pub fn schemes(&self) -> R { json(text::schemes()) }
    pub fn convert(&self, input: &str, from: &str, to: &str) -> R { json(text::convert(input, from, to)?) }

    /// Takes dictionary.dipika.gz, packed or unpacked. Returns the number of forms.
    pub fn load(&mut self, data: Vec<u8>) -> Result<usize, String> { let l = Lexicon::from_bytes(&data)?; let n = l.len(); self.lex = Some(l); Ok(n) }
    pub fn lookup(&self, word: &str) -> R { json(self.lexicon()?.lookup(word)?) }
    pub fn segment(&self, input: &str) -> R { json(self.lexicon()?.segment(&self.d, input)?) }
}
impl App { fn lexicon(&self) -> Result<&Lexicon, String> { self.lex.as_ref().ok_or_else(|| "Open the dictionary first.".to_string()) } }
