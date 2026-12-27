//! Turns the engine's record of a derivation into steps that a reader can follow, and puts back the
//! rules that the engine applies silently.
use crate::text::{deva, iast, is_consonant, norm, telugu};
use crate::Dipika;
use serde::Serialize;
use std::collections::{BTreeSet, HashMap, HashSet};
use std::sync::LazyLock;
use vidyut_prakriya::vyakarana_lisp_wrap::{Derivation, SectionBody, Sexp};

/// A run of sounds in a slot. `it` is true for a marker sound (it), which is not pronounced.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Part { pub t: String, pub it: bool }
/// One term of the word at a step.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Slot { pub role: &'static str, pub parts: Vec<Part> }
/// One rule and what it does.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Step {
    /// The sūtra number, or the source and number of another rule, such as `varttika 1.1.72.1`.
    pub s: String,
    /// The text of the rule in Devanagari; empty if it is not on record.
    pub sutra: String,
    pub slots: Vec<Slot>,
    /// The words that the rule takes from earlier rules (anuvṛtti), each group with the number of its sūtra.
    pub carried: Vec<(String, String)>,
    /// What happens, in English and in Telugu.
    pub g: String,
    pub te: String,
    /// The meaning of the rule in general, with its type first; empty if it is not on record.
    pub meaning: String,
    /// True if the step only gives names or allows something, and the form stays as it is.
    pub names: bool,
    /// What the step adds to the word, in Devanagari.
    pub adds: Vec<String>,
    /// True for a rule that the engine applies silently and this program puts back (†).
    pub added: bool,
}
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct Derived { pub form: String, pub slp1: String, pub steps: Vec<Step> }

/// A step of the engine, from a word or from a phrase.
pub(crate) struct Raw { pub code: String, pub source: String, pub terms: Vec<RawTerm> }
#[derive(Clone)]
pub(crate) struct RawTerm { pub text: String, pub changed: bool, pub agama: bool, pub names: Vec<String>, pub added: Vec<String> }

static SUTRAS: LazyLock<HashMap<&str, String>> = LazyLock::new(|| table(include_str!("../../data/sutrapatha.tsv")));
static VARTTIKAS: LazyLock<HashMap<&str, String>> = LazyLock::new(|| table(include_str!("../../data/varttikas.tsv")));
static MEANINGS: LazyLock<HashMap<String, (String, String)>> = LazyLock::new(|| serde_json::from_str(include_str!("../../data/rules.json")).expect("rules.json is part of the program"));
fn table(s: &'static str) -> HashMap<&'static str, String> {
    s.lines().skip(1).filter_map(|l| { let mut f = l.split('\t'); Some((f.next()?, deva(f.next()?))) }).collect()
}
fn sutra(id: &str) -> String {
    match id.split_once(' ') { Some(("varttika", c)) => VARTTIKAS.get(c), Some(_) => None, None => SUTRAS.get(id) }.cloned().unwrap_or_default()
}
static CARRIED: LazyLock<HashMap<&str, &str>> = LazyLock::new(|| include_str!("../../data/anuvritti/anuvritti.tsv").lines().skip(1).filter_map(|l| l.split_once('\t')).collect());
/// The number is empty where the origin could not be traced.
fn carried(id: &str) -> Vec<(String, String)> {
    CARRIED.get(id).map_or(vec![], |s| s.split("; ").filter_map(|x| x.split_once(' ')).map(|(n, w)| (n.replace('?', ""), w.to_string())).collect())
}
fn meaning(id: &str) -> String {
    let Some((t, m)) = MEANINGS.get(id) else { return String::new() };
    let t = match t.as_str() { "s" => "saṃjñā", "a" => "adhikāra", "v" => "vidhi", "n" => "niṣedha", "p" => "paribhāṣā", _ => "atideśa" };
    format!("{t}: {m}")
}

/// Which characters of an upadeśa a marker rule names.
fn mark(t: &str, rule: &str, set: &mut BTreeSet<usize>) {
    let c: Vec<char> = t.chars().collect();
    let real: Vec<usize> = (0..c.len()).filter(|i| !"\\^".contains(c[*i])).collect();
    match rule {
        "1.3.2" => for i in 1..c.len() { if c[i] == '~' {
            set.insert(i);
            let mut j = i - 1;
            while j > 0 && "\\^".contains(c[j]) { j -= 1; }
            set.insert(j);
        } },
        "1.3.3" => if let Some(l) = real.iter().copied().filter(|i| !set.contains(i) && c[*i] != '~').next_back() { if is_consonant(c[l]) { set.insert(l); } },
        "1.3.5" => set.extend(real.iter().take(2)),
        _ => set.extend(real.first()),
    }
}
fn parts(t: &str, set: &BTreeSet<usize>) -> Vec<Part> {
    let mut o: Vec<Part> = Vec::new();
    for (i, c) in t.chars().enumerate() {
        let it = set.contains(&i);
        match o.last_mut() { Some(l) if l.it == it => l.t.push(c), _ => o.push(Part { t: c.to_string(), it }) }
    }
    o.into_iter().map(|p| Part { t: deva(&p.t), it: p.it }).filter(|p| !p.t.is_empty()).collect()
}
fn name(s: &str) -> String {
    match s {
        "aNga" => "aṅga".into(), "sup" | "pada" => s.into(), _ => iast(s),
    }
}
fn is_it(x: &str) -> bool { x.ends_with("it") && x.len() <= 5 }

/// Explains the engine's steps. `before` is what the reader has already seen; empty for a word.
pub(crate) fn explain(raw: &[Raw], before: &[RawTerm]) -> Vec<Step> {
    #[derive(Clone, Default)]
    struct Mark { t: Option<String>, set: BTreeSet<usize>, vik: bool }
    let (mut marks, mut prev, mut out): (Vec<Mark>, Vec<RawTerm>, Vec<Step>) = (Vec::new(), before.to_vec(), Vec::new());
    for h in raw {
        let (code, terms, ash) = (h.code.as_str(), &h.terms, h.source == "ashtadhyayi");
        let id = if ash { code.to_string() } else { format!("{} {code}", h.source) };
        for (i, t) in terms.iter().enumerate() {
            if marks.len() <= i { marks.push(Mark::default()); }
            if marks[i].t.as_ref() != Some(&t.text) { marks[i] = Mark { t: Some(t.text.clone()), set: BTreeSet::new(), vik: marks[i].vik }; }
        }
        marks.truncate(terms.len());
        if terms.len() > prev.len() && ash {
            let a: Vec<u32> = code.split('.').filter_map(|x| x.parse().ok()).collect();
            if a.len() == 3 && a[0] == 3 && a[1] == 1 && (33..=90).contains(&a[2]) {
                for (i, t) in terms.iter().enumerate() { if t.added.iter().any(|x| x == "pratyaya") { marks[i].vik = true; } }
            }
        }
        if ash && matches!(code, "1.3.2" | "1.3.3" | "1.3.5" | "1.3.6" | "1.3.7" | "1.3.8") {
            for (i, t) in terms.iter().enumerate() { if t.changed { mark(&t.text, code, &mut marks[i].set); } }
        }
        let slots: Vec<Slot> = terms.iter().enumerate().map(|(i, t)| Slot {
            role: if t.agama { "agama" } else if marks[i].vik { "vikarana" } else if t.names.iter().any(|x| x == "pratyaya") { "pratyaya" }
                else if t.names.iter().any(|x| x == "upasarga") { "pada" } else { "prakrti" },
            parts: parts(&t.text, &marks[i].set),
        }).filter(|s| !s.parts.is_empty()).collect();
        let same = terms.len() == prev.len() && terms.iter().zip(&prev).all(|(a, b)| a.text == b.text);
        let changed = !same;
        let (say, te) = (|x: &str| iast(x), |x: &str| telugu(x));
        let is_new = |t: &RawTerm| t.changed && !prev.iter().any(|p| p.text == t.text);
        let join = |f: &dyn Fn(&str) -> String| terms.iter().map(|t| f(&t.text)).collect::<Vec<_>>().join(" + ");
        let mut g: Vec<(String, String)> = Vec::new();
        if prev.is_empty() && !terms.is_empty() { g.push((format!("Start from {}.", join(&say)), format!("{} తో మొదలు.", join(&te)))); }
        else if terms.len() > prev.len() { for t in terms.iter().filter(|t| is_new(t)) { g.push((format!("{} is added.", say(&t.text)), format!("{} చేరుతుంది.", te(&t.text)))); } }
        else if terms.len() == prev.len() { for (t, p) in terms.iter().zip(&prev).filter(|(t, p)| t.text != p.text) {
            let or = |x: String, y: &str| if x.is_empty() { y.to_string() } else { x };
            g.push(if t.text.is_empty() { (format!("{} is dropped.", say(&p.text)), format!("{} లోపిస్తుంది.", te(&p.text))) }
                else { (format!("{} becomes {}.", or(say(&p.text), "The empty place"), say(&t.text)), format!("{} స్థానంలో {} వస్తుంది.", or(te(&p.text), "ఖాళీ"), te(&t.text))) });
        } }
        else if changed { g.push((format!("The form is now {}.", join(&say)), format!("ఇప్పుడు రూపం: {}.", join(&te)))); }
        let keep = prev.is_empty() || terms.len() != prev.len() || !changed;
        for t in terms {
            let its: Vec<&String> = t.added.iter().filter(|x| is_it(x)).collect();
            let rest: Vec<&String> = t.added.iter().filter(|x| !is_it(x) && (*x != "pada" || code == "1.4.17")).collect();
            let list = |v: &[&String], f: &dyn Fn(&str) -> String| v.iter().map(|x| f(x)).collect::<Vec<_>>().join(", ");
            let (who, who_te) = if t.text.is_empty() { ("It".to_string(), "దీని".to_string()) } else { (say(&t.text), te(&t.text)) };
            if !its.is_empty() { g.push((format!("{who} is marked {}.", list(&its, &name)), format!("{who_te} కి {} అనే గుర్తు.", list(&its, &te)))); }
            if !rest.is_empty() && !prev.is_empty() && keep { g.push((format!("{who} is called {}.", list(&rest, &name)), format!("{who_te} కి {} అని పేరు.", list(&rest, &te)))); }
        }
        let only = |a: &str, b: &str| vec![(a.to_string(), b.to_string())];
        if ash && code == "1.4.14" { g = only("What ends in a sup or tiṅ suffix is a pada.", "సుప్ లేదా తిఙ్ చివర ఉన్నది పదం."); }
        if ash && code == "8.4.68" { g = only("The word is complete.", "పదం పూర్తయింది."); }
        if g.is_empty() { g = only("The rule applies, but the form does not change.", "సూత్రం వర్తిస్తుంది, కానీ రూపం మారదు."); }
        out.push(Step {
            sutra: sutra(&id), carried: carried(&id), meaning: meaning(&id), s: id, slots,
            g: g.iter().map(|x| x.0.as_str()).collect::<Vec<_>>().join(" "), te: g.iter().map(|x| x.1.as_str()).collect::<Vec<_>>().join(" "),
            names: !changed && !prev.is_empty(),
            adds: if terms.len() > prev.len() { terms.iter().filter(|t| is_new(t)).map(|t| deva(&t.text).replace('ँ', "")).collect() } else { Vec::new() },
            added: false,
        });
        prev = terms.clone();
    }
    out
}

/// A rule that is put back: its number, and what it does here in English and Telugu.
type Silent = (&'static str, &'static str, &'static str);
fn case(x: &str) -> Silent { match x {
    "praTamA" => ("2.3.46", "The first case expresses only the stem meaning, gender, measure or number.", "ప్రాతిపదికార్థం మాత్రమే చెప్పినప్పుడు ప్రథమ."),
    "dvitIyA" => ("2.3.2", "The second case is used here for the object (karman).", "కర్మ అర్థంలో ద్వితీయ."),
    "tftIyA" => ("2.3.18", "The third case is used here for the agent or the instrument.", "కర్త లేదా కరణ అర్థంలో తృతీయ."),
    "caturTI" => ("2.3.13", "The fourth case is used here for the recipient (sampradāna).", "సంప్రదాన అర్థంలో చతుర్థి."),
    "paYcamI" => ("2.3.28", "The fifth case is used here for the point of departure (apādāna).", "అపాదాన అర్థంలో పంచమి."),
    "zazWI" => ("2.3.50", "The sixth case is used here for a remaining relation, such as owner and owned.", "సంబంధం వంటి శేష అర్థంలో షష్ఠి."),
    "saptamI" => ("2.3.36", "The seventh case is used here for the location (adhikaraṇa).", "అధికరణ అర్థంలో సప్తమి."),
    _ => ("2.3.47", "The first case is used here for addressing someone.", "సంబోధనలో ప్రథమ."),
} }
fn number(x: &str) -> Silent { match x {
    "eka" => ("1.4.22", "One is meant, so the singular is used.", "ఒకటి కాబట్టి ఏకవచనం."),
    "dvi" => ("1.4.22", "Two are meant, so the dual is used.", "రెండు కాబట్టి ద్వివచనం."),
    _ => ("1.4.21", "Many are meant, so the plural is used.", "అనేకం కాబట్టి బహువచనం."),
} }
fn person(x: &str) -> Silent { match x {
    "praTama" => ("1.4.108", "Neither ‘you’ nor ‘I’ is the subject, so the third person is used.", "యుష్మద్, అస్మద్ కర్తలు కాదు, కాబట్టి ప్రథమ పురుష."),
    "maDyama" => ("1.4.105", "The subject is ‘you’, so the second person is used.", "యుష్మద్ ఉపపదం కాబట్టి మధ్యమ పురుష."),
    _ => ("1.4.107", "The subject is ‘I’, so the first person is used.", "అస్మద్ ఉపపదం కాబట్టి ఉత్తమ పురుష."),
} }
fn voice(x: &str) -> Silent { match x {
    "kartari" => ("3.4.69", "The l expresses the agent.", "లకారం కర్తను చెబుతుంది."),
    "karmaRi" => ("3.4.69", "The l expresses the object.", "లకారం కర్మను చెబుతుంది."),
    _ => ("3.4.69", "The l expresses the action.", "లకారం భావాన్ని చెబుతుంది."),
} }

/// Puts back the rules for case, number, person and voice, their headings, and a rule that is forbidden.
fn complete(mut out: Vec<Step>, e: &Sexp) -> Vec<Step> {
    let had: HashSet<String> = out.iter().map(|s| s.s.clone()).collect();
    let put = |out: &mut Vec<Step>, i: usize, rows: Vec<Silent>| {
        let slots = out[i.saturating_sub(1)].slots.clone();
        let new = rows.into_iter().map(|(s, g, te)| Step { s: s.into(), sutra: sutra(s), carried: carried(s), slots: slots.clone(), g: g.into(), te: te.into(), meaning: meaning(s), names: true, adds: vec![], added: true });
        out.splice(i..i, new);
    };
    let need = |l: Vec<Silent>| l.into_iter().filter(|x| !had.contains(x.0)).collect::<Vec<_>>();
    let atom = |e: &Sexp, i: usize| e.as_list().ok().and_then(|l| l.get(i)).and_then(|x| x.as_atom().ok()).unwrap_or("").to_string();
    let item = |e: &Sexp, i: usize| e.as_list().ok().and_then(|l| l.get(i).cloned());
    match atom(e, 0).as_str() {
        "sup" => {
            let kind = item(e, 1).map(|x| atom(&x, 0)).unwrap_or_default();
            let (vibhakti, vacana) = (atom(e, 3), atom(e, 4));
            if let Some(i) = out.iter().rposition(|s| s.s == "4.1.2").filter(|i| *i > 0 && !vibhakti.is_empty()) {
                let mut r = if kind == ":kft" || kind == ":tadDita" { need(vec![("1.2.46", "What ends in a kṛt or taddhita suffix is a prātipadika.", "కృత్ లేదా తద్ధిత ప్రత్యయం చివర ఉన్నది ప్రాతిపదిక.")]) } else { vec![] };
                r.extend(need(vec![("4.1.1", "Heading: what follows is added after ṅī, āp or a prātipadika.", "అధికారం: ఙీ, ఆప్, ప్రాతిపదిక తర్వాత ఇక చెప్పేవి చేరుతాయి."), ("3.1.1", "Heading: what is added is a pratyaya (suffix).", "అధికారం: చేరేది ప్రత్యయం.")]));
                r.extend([case(&vibhakti), number(&vacana)]);
                put(&mut out, i, r);
            }
            if let Some(j) = out.iter().position(|s| s.s == "6.1.104").filter(|j| *j > 0 && !had.contains("6.1.102")) {
                out[j].g = "The rule before this is forbidden, so the long vowel does not come.".into();
                out[j].te = "ముందటి సూత్రం నిషిద్ధం, కాబట్టి ఆ దీర్ఘం రాదు.".into();
                put(&mut out, j, vec![("6.1.102", "This rule would give one long vowel here, but the next rule forbids it.", "ఈ సూత్రం పూర్వసవర్ణ దీర్ఘం ఇవ్వాలి, కానీ తర్వాతి సూత్రం దాన్ని నిషేధిస్తుంది.")]);
            }
        }
        "tiN" => if let (Some(i), Some(l)) = (out.iter().position(|s| s.s == "3.4.78").filter(|i| *i > 0), item(e, 2)) {
            put(&mut out, i, vec![voice(&atom(&l, 1)), ("3.4.77", "Heading: what follows takes the place of l.", "అధికారం: ఇక చెప్పేవి ల్ స్థానంలో వస్తాయి."), person(&atom(&l, 2)), number(&atom(&l, 3))]);
        },
        "kft" if atom(e, 2) == "ktvA" && !had.contains("1.1.40") && !out.is_empty() => {
            let i = out.len() - 1;
            put(&mut out, i, vec![("1.1.40", "What ends in ktvā is an avyaya.", "క్త్వా చివర ఉన్నది అవ్యయం.")]);
        }
        _ => {}
    }
    out
}

fn flatten(d: &Derivation, out: &mut Vec<Raw>) {
    for b in &d.bases { flatten(b, out); }
    for s in &d.steps {
        out.push(Raw { code: s.code.clone(), source: s.source.clone(), terms: s.terms.iter().enumerate().map(|(i, t)| RawTerm {
            text: t.clone(), changed: s.changed[i], agama: s.agama[i],
            names: s.samjnas[i].samjnas.iter().map(|x| x.to_string()).collect(), added: s.samjnas[i].added.iter().map(|x| x.to_string()).collect(),
        }).collect() });
    }
}

impl Dipika {
    fn evaluate(&self, lisp: &str) -> Result<Vec<Derivation>, String> {
        let mut out = Vec::new();
        for b in self.eval.evaluate_str(lisp)?.blocks { for s in b.sections { match s.body {
            SectionBody::Derivations(d) => out.extend(d),
            SectionBody::Table(t) => out.extend(t.derivations.into_iter().flatten().flatten()),
        } } }
        Ok(out)
    }
    /// All forms of an expression, each with its steps. `word` (SLP1, may be empty) puts that form first.
    pub fn derive(&self, lisp: &str, word: &str) -> Result<Vec<Derived>, String> {
        let e = vidyut_prakriya::vyakarana_lisp_wrap::parse(lisp)?;
        let mut all = self.evaluate(lisp)?;
        if all.is_empty() { return Err("The engine gives no form for these parts.".into()); }
        if !word.is_empty() { let w = norm(word); all.sort_by_key(|d| norm(&d.text) != w); }
        Ok(all.iter().map(|d| {
            let mut raw = Vec::new();
            flatten(d, &mut raw);
            let mut steps = explain(&raw, &[]);
            if let Some(l) = steps.last_mut() { l.slots = vec![Slot { role: "rupa", parts: vec![Part { t: deva(&d.text), it: false }] }]; }
            Derived { form: deva(&d.text), slp1: d.text.clone(), steps: complete(steps, &e) }
        }).collect())
    }
    /// The forms of an expression without their steps, in SLP1.
    pub fn forms(&self, lisp: &str) -> Vec<String> {
        let mut o: Vec<String> = Vec::new();
        for d in self.evaluate(lisp).unwrap_or_default() { if !o.contains(&d.text) { o.push(d.text); } }
        o
    }
}
