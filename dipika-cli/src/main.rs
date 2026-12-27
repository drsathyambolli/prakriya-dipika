use clap::{Parser, Subcommand};
use dipika::{metre, text, Dipika, Entry, Lexicon, Step};
use std::path::PathBuf;

/// Prakriyā-Dīpikā: a Sanskrit toolkit that explains its rules. By Bolli Sathyam. Built on Vidyut (Ambuda).
#[derive(Parser)]
#[command(version, name = "dipika")]
struct Args {
    /// Print JSON instead of text
    #[arg(long, global = true)]
    json: bool,
    /// Show the words that each sūtra takes from earlier ones
    #[arg(long, global = true)]
    anuvritti: bool,
    /// Explain in Telugu
    #[arg(long, global = true)]
    telugu: bool,
    /// The dictionary, for `lookup` and `split`
    #[arg(long, global = true, env = "DIPIKA_DICTIONARY", default_value = "dictionary/dictionary.dipika.gz")]
    dictionary: PathBuf,
    #[command(subcommand)]
    command: Command,
}
#[derive(Subcommand)]
enum Command {
    /// Every way to derive a finished word, likelier ones first
    Find { word: String },
    /// Derive a word, or an expression such as "(sup (:prAtipadika rAma) puM tftIyA eka)", rule by rule
    Derive { word: String },
    /// Join words by sandhi, with the rules. Write ! after a dual that stays apart: harI! etO
    Join { words: Vec<String> },
    /// Name the metre of a verse or a quarter
    Metre { verse: Vec<String> },
    /// Write text in another script, for example: script Telugu रामः
    Script { to: String, text: Vec<String>, #[arg(long, default_value = "")] from: String },
    /// List the scripts
    Scripts,
    /// Look a word up in the dictionary
    Lookup { word: String },
    /// Split a sentence or verse into words, with the sandhi between them
    Split { text: Vec<String> },
}

fn main() {
    let a = Args::parse();
    if let Err(e) = run(&a) { eprintln!("{e}"); std::process::exit(1); }
}
fn show(steps: &[Step], a: &Args) {
    for (i, s) in steps.iter().enumerate() {
        let w: Vec<String> = s.slots.iter().map(|x| x.parts.iter().map(|p| if p.it { format!("[{}]", p.t) } else { p.t.clone() }).collect()).collect();
        println!("{:>3}. {}  |  {}{} {}  |  {}", i + 1, w.join(" + "), s.s, if s.added { " †" } else { "" }, s.sutra, if a.telugu { &s.te } else { &s.g });
        if a.anuvritti && !s.carried.is_empty() { println!("       + {}", s.carried.iter().map(|(n, w)| format!("{w} {n}")).collect::<Vec<_>>().join(", ")); }
    }
}
fn line(e: &Entry) -> String { [e.lemma.as_str(), &e.artha, &e.what, &e.cell].iter().filter(|x| !x.is_empty()).copied().collect::<Vec<_>>().join(", ") }

fn run(a: &Args) -> Result<(), String> {
    let print = |x: serde_json::Value| println!("{x:#}");
    let lexicon = || Lexicon::from_file(&a.dictionary).map_err(|e| format!("The dictionary could not be opened. {e}\nGive its place with --dictionary."));
    match &a.command {
        Command::Find { word } => {
            let g = Dipika::new().find(word)?;
            if a.json { print(serde_json::json!(g)); return Ok(()); }
            if g.is_empty() { return Err("No form found.".into()); }
            for g in g { println!("{}{}", g.cells[0].lisp, if g.known { "" } else { "  (if this is a stem)" }); for c in &g.cells { println!("    {} {}", g.what, c.cell); } }
        }
        Command::Derive { word } => {
            let d = Dipika::new();
            let (lisp, w) = if word.starts_with('(') { (word.clone(), String::new()) } else { (d.find(word)?.first().ok_or("No form found.")?.cells[0].lisp.clone(), text::word(word)?) };
            let r = d.derive(&lisp, &w)?;
            if a.json { print(serde_json::json!(r)); return Ok(()); }
            let n = if w.is_empty() { r.len() } else { 1 };
            for x in &r[..n] { println!("{}  {lisp}", x.form); show(&x.steps, a); }
        }
        Command::Join { words } => {
            let r = Dipika::new().join(&words.join(" "))?;
            if a.json { print(serde_json::json!(r)); return Ok(()); }
            for (x, y, js) in r { for j in js { println!("{x} + {y} = {}", j.form); show(&j.steps, a); } }
        }
        Command::Metre { verse } => {
            let m = metre::scan(&verse.join(" "))?;
            if a.json { print(serde_json::json!(m)); return Ok(()); }
            println!("{} ({}{})", if m.name.is_empty() { "no metre found" } else { &m.name }, m.fit, if m.off > 0 { format!(", {} differ", m.off) } else { String::new() });
            for p in m.padas { println!("{}  {}  {} mātrās  {}", p.syllables.iter().map(|s| if s.heavy { '–' } else { '⏑' }).collect::<String>(), p.ganas, p.matras, p.note); }
        }
        Command::Script { to, text, from } => { let (t, f) = text::convert(&text.join(" "), from, to)?; if a.json { print(serde_json::json!({"text": t, "from": f})) } else { println!("{t}") } }
        Command::Scripts => println!("{}", text::schemes().join("\n")),
        Command::Lookup { word } => {
            let r = lexicon()?.lookup(word)?;
            if a.json { print(serde_json::json!(r)); return Ok(()); }
            if r.is_empty() { return Err("The word is not in the dictionary.".into()); }
            for e in r { println!("{}", line(&e)); }
        }
        Command::Split { text } => {
            let r = lexicon()?.segment(&Dipika::new(), &text.join(" "))?;
            if a.json { print(serde_json::json!(r)); return Ok(()); }
            for s in r { for (i, t) in s.tokens.iter().enumerate() {
                println!("{}  {}", t.word, t.entry.as_ref().map_or(if t.member { "+" } else { "not in the dictionary" }.into(), line));
                if let Some(Some(j)) = s.joins.get(i) { if !j.steps.is_empty() { println!("    → {}  {}", j.form, j.steps.iter().filter(|s| !s.names).map(|s| s.s.as_str()).collect::<Vec<_>>().join(", ")); } }
            } }
        }
    }
    Ok(())
}
