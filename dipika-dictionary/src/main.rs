//! Builds dictionary.dipika.gz, which the lookup and the splitting of sentences need.
//!
//! After create_kosha.rs in Vidyut (Arun Prasad, Ambuda; MIT). Changes: it takes the roots with no secondary
//! suffix, with ṇic, and with san (without upasarga); 19 common kṛt suffixes instead of all, some of them only in stems
//! that the word list has; works in batches,
//! so that 8 GB of memory is enough; and declines a stem only in the genders that the word list gives it.
//!
//! Usage: dipika-dictionary LEXICON_DIR MODEL OUTPUT
//! LEXICON_DIR holds the `all-data` files of github.com/sanskrit/data; MODEL is cheda/model.msgpack of Vidyut's data.
use log::info;
use rayon::prelude::*;
use std::collections::{HashMap, HashSet};
use std::io::Write;
use std::path::Path;
use vidyut_kosha::entries::{DhatuEntry, DhatuMeta, PadaEntry, PratipadikaEntry, SubantaEntry, TinantaEntry};
use vidyut_kosha::packing::PackedEntry;
use vidyut_kosha::Builder;
use vidyut_prakriya::args::*;
use vidyut_prakriya::{Dhatupatha, Vyakarana};

type Res<T> = Result<T, Box<dyn std::error::Error>>;
type Cell = (Linga, Vibhakti, Vacana);
type Entries = Vec<(String, PackedEntry)>;

/// Suffixes that not every root takes in use: these stems are kept only if the word list has them.
const ATTESTED: &[BaseKrt] = &[BaseKrt::GaY, BaseKrt::ac, BaseKrt::ap, BaseKrt::lyuw, BaseKrt::ktin, BaseKrt::Rini, BaseKrt::kyap, BaseKrt::Rvul];

const KRTS: &[BaseKrt] = &[
    BaseKrt::kta, BaseKrt::ktavatu, BaseKrt::Satf, BaseKrt::SAnac, BaseKrt::kvasu, BaseKrt::tavya, BaseKrt::anIyar, BaseKrt::yat, BaseKrt::Ryat, BaseKrt::kyap,
    BaseKrt::tfc, BaseKrt::Rvul, BaseKrt::lyuw, BaseKrt::GaY, BaseKrt::ktin, BaseKrt::Rini, BaseKrt::ac, BaseKrt::ap,
];

fn vyakarana() -> Vyakarana { Vyakarana::builder().log_steps(false).nlp_mode(true).build() }
fn safe(s: &str) -> Slp1String { Slp1String::from(s).expect("SLP1") }
fn cells(lingas: &[Linga]) -> Vec<Cell> {
    let l: Vec<Linga> = if lingas.is_empty() { Linga::iter().collect() } else { lingas.to_vec() };
    l.into_iter().flat_map(|l| Vibhakti::iter().flat_map(move |v| Vacana::iter().map(move |n| (l, v, n)))).collect()
}
fn rows(p: &Path) -> Res<Vec<Vec<String>>> {
    let mut o = Vec::new();
    for r in csv::Reader::from_path(p)?.records() { o.push(r?.iter().map(|x| x.replace('|', "Q")).collect()); }
    Ok(o)
}

fn dhatus(b: &mut Builder, dir: &Path) -> Res<Vec<Dhatu>> {
    let mut groups: HashMap<String, Vec<Vec<String>>> = HashMap::new();
    for r in rows(&dir.join("upasarga-dhatus.csv"))? { groups.entry(r[2].clone()).or_insert(vec![vec![]]).push(r[0].split('-').map(String::from).collect()); }
    let (v, plain) = (Vyakarana::new(), vec![vec![]]);
    let mut out = Vec::new();
    for e in &Dhatupatha::from_text(dipika::DHATUPATHA)? {
        for s in [&[][..], &[Sanadi::Ric], &[Sanadi::san]] {
            for up in groups.get(e.code()).unwrap_or(&plain) {
                if s == [Sanadi::san] && !up.is_empty() { continue; }
                let d = e.dhatu().clone().with_sanadi(s).with_prefixes(up);
                let Some(text) = v.derive_dhatus(&d).first().map(|p| p.text()) else { continue };
                let meta = DhatuMeta::builder().clean_text(text).code(e.code().into()).artha_sa(e.artha().into()).build()?;
                b.register_dhatu_entry(&DhatuEntry::new(&d).with_meta(&meta));
                out.push(d);
            }
        }
    }
    Ok(out)
}

fn krdantas(ds: &[Dhatu]) -> Vec<Krdanta> {
    let v = vyakarana();
    ds.par_iter().flat_map_iter(|d| {
        let v = &v;
        KRTS.iter().flat_map(move |k| {
            let with: Vec<(Option<Prayoga>, Option<Lakara>)> = match k {
                BaseKrt::Satf => vec![(Some(Prayoga::Kartari), Some(Lakara::Lat)), (Some(Prayoga::Kartari), Some(Lakara::Lrt))],
                BaseKrt::SAnac => vec![(Some(Prayoga::Kartari), Some(Lakara::Lat)), (Some(Prayoga::Karmani), Some(Lakara::Lat))],
                _ => vec![(None, None)],
            };
            with.into_iter().filter_map(move |(p, l)| {
                let mut b = Krdanta::builder().dhatu(d.clone()).krt(*k);
                if let (Some(p), Some(l)) = (p, l) { b = b.prayoga(p).lakara(l); }
                b.build().ok().filter(|k| !v.derive_krdantas(k).is_empty())
            })
        })
    }).collect()
}

/// The forms of a stem, one list for each of its optional shapes, so that the forms of a list share a beginning.
fn decline(p: &Pratipadika, shapes: Vec<vidyut_prakriya::Prakriya>, c: &[Cell]) -> Vec<Vec<(String, Linga, Vibhakti, Vacana)>> {
    shapes.into_iter().map(|s| {
        let v = vyakarana().into_builder().rule_choices(s.rule_choices().to_vec()).build();
        c.iter().flat_map(|(l, vi, va)| v.derive_subantas(&Subanta::new(p.clone(), *l, *vi, *va)).into_iter().map(|x| (x.text(), *l, *vi, *va)).collect::<Vec<_>>()).collect()
    }).collect()
}
fn common(padas: &[(String, Linga, Vibhakti, Vacana)]) -> usize {
    let a = padas[0].0.as_bytes();
    padas[1..].iter().fold(a.len(), |n, p| a[..n].iter().zip(p.0.as_bytes()).take_while(|(x, y)| x == y).count())
}
/// Adds the forms of stems, sharing one table of endings between stems where the forms begin alike.
fn add_nominals(b: &mut Builder, list: Vec<(Pratipadika, Vec<(String, Linga, Vibhakti, Vacana)>)>, out: &mut Entries) -> Res<()> {
    for (p, padas) in list {
        if padas.is_empty() { continue; }
        let e: PratipadikaEntry = (&p).try_into()?;
        if common(&padas) >= 2 { if let Ok(x) = b.register_subanta_paradigm(&e, &padas) { out.push(x); continue; } }
        for (t, l, vi, va) in padas { out.push((t, b.pack(&SubantaEntry::new(e.clone(), l, vi, va).into())?)); }
    }
    Ok(())
}
fn tidy(e: &mut Entries, from: usize) { let mut t = e.split_off(from); t.par_sort(); t.dedup(); e.append(&mut t); }

fn main() -> Res<()> {
    env_logger::init_from_env(env_logger::Env::default().default_filter_or("info"));
    let a: Vec<String> = std::env::args().collect();
    let [_, lex, model, output] = &a[..] else { return Err("usage: dipika-dictionary LEXICON_DIR MODEL OUTPUT".into()) };
    let (lex, tmp) = (Path::new(lex), std::env::temp_dir().join("dipika-kosha"));
    let mut b = Builder::new(&tmp)?;
    let mut out: Entries = Vec::new();

    let ds = dhatus(&mut b, lex)?;
    info!("{} roots with upasargas and secondary suffixes", ds.len());
    let v = vyakarana();

    let list = rows(&lex.join("nominal-stems.csv"))?;
    let listed: HashSet<&str> = list.iter().map(|r| r[0].as_str()).collect();
    let mut ks = krdantas(&ds);
    ks.retain(|k| !matches!(k.krt(), Krt::Base(x) if ATTESTED.contains(&x)) || v.derive_krdantas(k).iter().any(|p| listed.contains(p.text().as_str())));
    let known: HashSet<String> = ks.par_iter().flat_map_iter(|k| v.derive_krdantas(k).into_iter().map(|p| p.text())).collect();
    let all = cells(&[]);
    for (n, chunk) in ks.chunks(8000).enumerate() {
        let from = out.len();
        let done: Vec<_> = chunk.par_iter().flat_map_iter(|k| {
            let p: Pratipadika = k.clone().into();
            let c = match k.krt() { Krt::Base(x) if !x.krdanta_lingas().is_empty() => cells(x.krdanta_lingas()), _ => all.clone() };
            decline(&p, v.derive_krdantas(k), &c).into_iter().map(move |x| (p.clone(), x))
        }).collect();
        for (p, _) in &done { b.register_pratipadika_entry(&p.try_into()?); }
        add_nominals(&mut b, done, &mut out)?;
        tidy(&mut out, from);
        info!("kṛdantas {} of {}, {} entries", (n * 8000 + chunk.len()), ks.len(), out.len());
    }
    let from = out.len();
    for d in &ds { for k in [BaseKrt::ktvA, BaseKrt::tumun] {
        let p: Pratipadika = Krdanta::new(d.clone(), k).into();
        let forms = v.derive_subantas(&Subanta::avyaya(p.clone()));
        if forms.is_empty() { continue; }
        b.register_pratipadika_entry(&(&p).try_into()?);
        let e = b.pack(&PadaEntry::Subanta(SubantaEntry::avyaya((&p).try_into()?)))?;
        out.extend(forms.into_iter().map(|f| (f.text(), e)));
    } }
    tidy(&mut out, from);

    let tin: Vec<_> = [Prayoga::Kartari, Prayoga::Karmani].into_iter().flat_map(|p| Lakara::iter().filter(|l| *l != Lakara::Let)
        .flat_map(move |l| Purusha::iter().flat_map(move |u| Vacana::iter().map(move |n| (p, l, u, n))))).collect();
    for (n, chunk) in ds.chunks(1000).enumerate() {
        let from = out.len();
        let done: Vec<(Dhatu, Vec<_>)> = chunk.par_iter().map(|d| (d.clone(), tin.iter().flat_map(|(p, l, u, n)|
            v.derive_tinantas(&Tinanta::new(d.clone(), *p, *l, *u, *n)).into_iter().map(|x| (x.text(), *p, *l, *u, *n)).collect::<Vec<_>>()).collect())).collect();
        for (d, padas) in &done { for (t, p, l, u, n) in padas { out.push((t.clone(), b.pack(&TinantaEntry::new(DhatuEntry::new(d), *p, *l, *u, *n).into())?)); } }
        tidy(&mut out, from);
        info!("verbs of roots {} of {}, {} entries", n * 1000 + chunk.len(), ds.len(), out.len());
    }

    // Stems that the engine declines correctly only when it knows how they are made
    let made = |ending: &str, p: Pratipadika, sample: &str| -> (String, Vec<(String, Linga, Vibhakti, Vacana)>) {
        let cut = sample.len() - ending.len();
        (ending.to_string(), decline(&p, vec![v.derive_pratipadikas(&p).remove(0)], &all).remove(0).into_iter().map(|(t, l, vi, va)| (t[cut..].to_string(), l, vi, va)).collect())
    };
    let special = [
        made("mahat", Krdanta::new(Dhatu::mula(safe("maha~"), Gana::Bhvadi), Unadi::ati).with_require("mahat").into(), "mahat"),
        made("vat", Taddhitanta::new(Pratipadika::basic(safe("Baga")), Taddhita::matup).into(), "Bagavat"),
        made("mat", Taddhitanta::new(Pratipadika::basic(safe("hanu")), Taddhita::matup).into(), "hanumat"),
        made("is", Krdanta::new(Dhatu::mula(safe("hu\\"), Gana::Juhotyadi), Unadi::isi).into(), "havis"),
        made("us", Krdanta::new(Dhatu::mula(safe("Dana~\\"), Gana::Juhotyadi), Unadi::usi).into(), "Danus"),
    ];
    let mut stems: Vec<(Pratipadika, Vec<Linga>)> = Vec::new();
    for r in &list {
        let l: Vec<Linga> = [('m', Linga::Pum), ('f', Linga::Stri), ('n', Linga::Napumsaka)].into_iter().filter(|(c, _)| r[1] != "none" && r[1].contains(*c)).map(|x| x.1).collect();
        if r[0].contains('L') || r[0].ends_with('M') || known.contains(&r[0]) && l.len() == 3 { continue; }
        let Ok(s) = Slp1String::from(&r[0]) else { continue };
        let nyap = l == [Linga::Stri] && (r[0].ends_with('A') || r[0].ends_with('I'));
        stems.push((if nyap { Pratipadika::nyap(s) } else { Pratipadika::basic(s) }, l));
    }
    for n in ["saptan", "azwan", "navan", "daSan", "ekAdaSan", "dvAdaSan", "trayodaSan", "caturdaSan", "paYcadaSan", "zoqaSan", "saptadaSan", "azwAdaSan"] { stems.push((Pratipadika::basic(safe(n)), vec![])); }
    for (n, chunk) in stems.chunks(20000).enumerate() {
        let from = out.len();
        for (p, l) in chunk { if let Pratipadika::Basic(x) = p { b.register_pratipadika_entry(&PratipadikaEntry::basic(x, l)); } }
        let done: Vec<_> = chunk.par_iter().flat_map_iter(|(p, l)| {
            let Pratipadika::Basic(x) = p else { unreachable!() };
            let c = cells(l);
            let forms = match special.iter().find(|s| x.text().ends_with(&s.0)) {
                Some((e, f)) => vec![f.iter().filter(|(_, g, _, _)| c.iter().any(|y| y.0 == *g)).map(|(t, l, vi, va)| (format!("{}{t}", &x.text()[..x.text().len() - e.len()]), *l, *vi, *va)).collect()],
                None => decline(p, v.derive_pratipadikas(p), &c),
            };
            forms.into_iter().map(|f| (p.clone(), f))
        }).collect();
        for (p, f) in done { let e: PratipadikaEntry = (&p).try_into()?; for (t, l, vi, va) in f { out.push((t, b.pack(&SubantaEntry::new(e.clone(), l, vi, va).into())?)); } }
        tidy(&mut out, from);
        info!("nouns {} of {}, {} entries", n * 20000 + chunk.len(), stems.len(), out.len());
    }

    // Pronouns, with the short forms of asmad and yuṣmad
    for s in vidyut_prakriya::ganapatha::SARVADI.items().iter().chain(&["katara", "katama", "yatara", "yatama", "tatara", "tatama"]) {
        if matches!(*s, "qatara" | "qatama" | "Batavu~") { continue; }
        let p = Pratipadika::basic(safe(s));
        b.register_pratipadika_entry(&(&p).try_into()?);
        for (l, vi, va) in &all {
            let e = b.pack(&SubantaEntry::new((&p).try_into()?, *l, *vi, *va).into())?;
            for f in v.derive_subantas(&Subanta::new(p.clone(), *l, *vi, *va)) {
                let t = f.text();
                let short = match t.as_str() {
                    "mAm" => "mA", "tvAm" => "tvA", "mahyam" | "mama" => "me", "tuByam" | "tava" => "te", "AvAm" | "Avayos" => "nO", "yuvAm" | "yuvayos" => "vAm",
                    "asmAn" | "asmaByam" | "asmAkam" => "nas", "yuzmAn" | "yuzmaByam" | "yuzmAkam" => "vas", _ => "",
                };
                if !short.is_empty() { out.push((short.into(), e)); }
                out.push((t, e));
            }
        }
    }
    // Indeclinables, and stems like kṛṣṇī- before kṛ, bhū and as
    let mut avyayas: Vec<String> = rows(&lex.join("indeclinables.csv"))?.into_iter().map(|r| r[0].clone()).collect();
    avyayas.extend(rows(&lex.join("prefix-groups.csv"))?.into_iter().filter(|r| r[0].ends_with(['A', 'I', 'U']) && !r[1].contains('-') && r[0] != "A").map(|r| r[0].clone()));
    avyayas.extend(["cit", "cana", "kadAcana", "kadAcit", "kaTaMcana", "kaTaMcit", "kiMcit", "kiMcana", "kvacit", "svit", "uta", "aho", "nanu", "aTo", "atas", "yatas"].map(String::from));
    for s in avyayas {
        let Ok(t) = Slp1String::from(&s) else { continue };
        if s.contains('L') { continue; }
        let p = Pratipadika::avyaya(t);
        b.register_pratipadika_entry(&(&p).try_into()?);
        let e = b.pack(&PadaEntry::Subanta(SubantaEntry::avyaya((&p).try_into()?)))?;
        out.push((s, e));
    }

    info!("sorting {} entries", out.len());
    out.par_sort_unstable();
    out.dedup();
    let n = out.len();
    for (k, e) in out { b.insert_packed(&k, &e)?; }
    b.finish()?;
    // The stems, which can be the first member of a compound
    let mut members: Vec<&str> = listed.into_iter().filter(|s| s.len() > 1 && !s.contains('L')).collect();
    members.sort_unstable();
    // One file: the lengths of the four parts, then the parts
    let read = |n: &str| std::fs::read(tmp.join(n));
    let parts = [read("registry.msgpack")?, std::fs::read(model)?, members.join("\n").into_bytes(), read("padas.fst")?];
    let mut z = flate2::write::GzEncoder::new(std::fs::File::create(output)?, flate2::Compression::best());
    z.write_all(b"DIPIKA3\n")?;
    for p in &parts { z.write_all(&(p.len() as u32).to_le_bytes())?; }
    for p in &parts { z.write_all(p)?; }
    z.finish()?;
    std::fs::remove_dir_all(&tmp)?;
    info!("{n} entries, {:?} bytes", parts.iter().map(Vec::len).collect::<Vec<_>>());
    Ok(())
}
