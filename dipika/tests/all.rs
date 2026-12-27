//! Run with: cargo test --release
use dipika::{metre::scan, text, Dipika, Lexicon};

fn forms(d: &Dipika, w: &str) -> Vec<String> { d.join(w).unwrap()[0].2.iter().map(|j| j.form.clone()).collect() }
fn rules(d: &Dipika, lisp: &str) -> Vec<String> { d.derive(lisp, "").unwrap()[0].steps.iter().map(|s| s.s.clone()).collect() }
/// The rules `want` come in this order among the rules of the first form.
fn has(d: &Dipika, lisp: &str, want: &str) {
    let all = rules(d, lisp);
    let mut i = 0;
    for w in want.split(' ') { i += all[i..].iter().position(|x| x == w).unwrap_or_else(|| panic!("{lisp}: {w} is missing in {all:?}")) + 1; }
}

#[test]
fn scripts() {
    for (x, slp) in [("कृष्णः", "kfzRaH"), ("kṛṣṇaḥ", "kfzRaH"), ("కృష్ణః", "kfzRaH"), ("ಕೃಷ್ಣಃ", "kfzRaH"), ("aikṣata", "Ekzata")] { assert_eq!(text::word(x).unwrap(), slp); }
    assert_eq!(text::telugu("kfzRaH"), "కృష్ణః");
    assert!(text::word("hello world").is_err() && text::word("quiz!").is_err() && text::word("").is_err());
    assert_eq!(text::convert("धर्मः", "", "Telugu").unwrap(), ("ధర్మః".to_string(), "Devanagari".to_string()));
}

#[test]
fn derivations_show_their_silent_rules() {
    let d = Dipika::new();
    has(&d, "(sup (:prAtipadika rAma) puM praTamA eka)", "1.2.45 4.1.1 3.1.1 2.3.46 1.4.22 4.1.2 8.2.66 8.3.15");
    has(&d, "(sup (:prAtipadika rAma) puM praTamA dvi)", "2.3.46 1.4.22 4.1.2 6.1.102 6.1.104 6.1.88 1.4.14");
    has(&d, "(sup (:prAtipadika rAma) puM tftIyA eka)", "2.3.18 4.1.2 7.1.12 6.1.87 8.4.2");
    has(&d, "(tiN (:DAtu (BU BvAdi)) (la~w kartari praTama eka))", "1.3.1 3.2.123 3.4.77 1.4.108 1.4.22 3.4.78 3.1.68 7.3.84 6.1.78");
    has(&d, "(sup (:tadDita (:prAtipadika atiTi) QaY) puM praTamA eka)", "4.4.104 7.1.2 1.2.46 4.1.2 8.3.15");
    assert!(d.derive("(sup", "").is_err());
}

#[test]
fn the_expected_analysis_comes_first_and_every_answer_derives_the_word() {
    let d = Dipika::new();
    for (w, want) in [("रामेण", "(sup (:prAtipadika rAma) puM tftIyA eka)"), ("गच्छन्ति", "(tiN (:DAtu (ga\\mx~ BvAdi)) (la~w kartari praTama bahu))"),
        ("भगवान्", "(sup (:tadDita (:prAtipadika Baga) matup) puM praTamA eka)"), ("धार्मिकः", "(sup (:tadDita (:prAtipadika Darma) Wak) puM praTamA eka)")] {
        let g = d.find(w).unwrap();
        assert_eq!(g[0].cells[0].lisp, want);
        let slp = text::norm(&text::word(w).unwrap());
        for c in g.iter().flat_map(|g| &g.cells) {
            let r = &d.derive(&c.lisp, &slp).unwrap()[0];
            assert_eq!(text::norm(&r.slp1), slp, "{}", c.lisp);
            assert!(r.steps.iter().all(|s| !s.g.is_empty() && !s.te.is_empty() && !s.slots.is_empty()));
        }
    }
}

#[test]
fn sandhi() {
    let d = Dipika::new();
    for (w, want) in [("रामः गच्छति", "रामो गच्छति"), ("रामः अत्र", "रामोऽत्र"), ("हरे अत्र", "हरेऽत्र"), ("tasya iti", "तस्येति"), ("iti āha", "इत्याह"), ("tat namati", "तन्नमति"),
        ("gacchan iva", "गच्छन्निव"), ("kaviḥ rājate", "कवी राजते"), ("devāḥ gacchanti", "देवा गच्छन्ति"), ("saḥ gacchati", "स गच्छति"), ("harī! etau", "हरी एतौ"), ("punaḥ api", "पुनरपि"),
        ("vāk iva", "वागिव"), ("mahā ṛṣiḥ", "महर्षिः"), ("vande pārvatī", "वन्दे पार्वती"), ("ca eva", "चैव"), ("vanam gacchati", "वनं गच्छति"), ("tat śivaḥ", "तच्छिवः"), ("tān tu", "तांस्तु")] {
        assert!(forms(&d, w).contains(&want.to_string()), "{w}: {:?}", forms(&d, w));
    }
    let s: Vec<String> = d.join("tat śivaḥ").unwrap()[0].2[0].steps.iter().map(|s| s.s.clone()).collect();
    assert_eq!(s, ["8.2.39", "8.4.40", "8.4.55", "8.4.63"]);
    assert!(d.join("rāmaḥ").is_err());
}

#[test]
fn metres() {
    let m = scan("धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः । मामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय ॥").unwrap();
    assert_eq!((m.name.as_str(), m.fit, m.padas.len(), m.padas[0].note.as_str()), ("अनुष्टुप्", "full", 4, "pathyā"));
    let v = "कश्चित्कान्ताविरहगुरुणा स्वाधिकारात्प्रमत्तः";
    let m = scan(v).unwrap();
    assert_eq!((m.name.as_str(), m.fit, m.padas[0].ganas.as_str()), ("मन्दाक्रान्ता", "quarter", "ma bha na ta ta ga ga"));
    // One long vowel made short
    let m = scan(&v.replacen("कान्ता", "कन्त", 1)).unwrap();
    assert_eq!((m.name.as_str(), m.fit, m.off), ("मन्दाक्रान्ता", "near", 1));
    assert_eq!(scan("रामः").unwrap().name, scan("देवः").unwrap().name);
    assert!(scan("").is_err());
}

#[test]
fn sentences() {
    let Ok(l) = Lexicon::from_file(concat!(env!("CARGO_MANIFEST_DIR"), "/../dictionary/dictionary.dipika.gz")) else { eprintln!("no dictionary, skipped"); return };
    let d = Dipika::new();
    for (s, want) in [("रामो वनं गच्छति", "रामः वनम् गच्छति"), ("मामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय", "मामकाः पाण्डवाः च एव किम् अकुर्वत सञ्जय"),
        ("कर्मण्येवाधिकारस्ते मा फलेषु कदाचन", "कर्मणि एव अधिकारः ते मा फलेषु कदाचन"), ("वागर्थाविव संपृक्तौ", "वागर्थौ इव संपृक्तौ"),
        ("तच्छ्रुत्वा सोऽब्रवीत्", "तत् श्रुत्वा सः अब्रवीत्"), ("पार्वतीपरमेश्वरौ", "पार्वती परमेश्वरौ"), ("ग्लानिर्भवति भारत", "ग्लानिः भवति भारत"), ("गच्छन्नब्रवीत्", "गच्छन् अब्रवीत्")] {
        let r = l.segment(&d, s).unwrap();
        assert_eq!(r[0].tokens.iter().map(|t| t.word.as_str()).collect::<Vec<_>>().join(" "), want);
        // A reading that is offered for derivation gives the word
        for t in &r[0].tokens { if let Some(e) = t.entry.as_ref().filter(|e| !e.lisp.is_empty()) {
            assert!(d.forms(&e.lisp).iter().any(|f| text::norm(f) == text::norm(&t.slp1)), "{} from {}", t.word, e.lisp);
        } }
    }
    assert!(l.lookup("रामेण").unwrap().iter().any(|e| e.lemma == "राम"));
    assert!(Lexicon::from_bytes(b"nonsense").is_err());
}

#[test]
fn anuvritti() {
    let d = Dipika::new();
    let s = d.derive("(sup (:prAtipadika rAma) puM praTamA dvi)", "").unwrap()[0].steps.clone();
    let of = |n: &str| s.iter().find(|x| x.s == n).unwrap().carried.clone();
    let pair = |a: &str, b: &str| (a.to_string(), b.to_string());
    assert!(of("6.1.88").contains(&pair("6.1.84", "एकः पूर्वपरयोः")) && of("6.1.104").contains(&pair("6.1.102", "पूर्वसवर्णः")));
    let r = d.derive("(sup (:prAtipadika rAma) puM praTamA eka)", "").unwrap()[0].steps.clone();
    assert!(r.iter().find(|x| x.s == "8.2.66").unwrap().carried.contains(&pair("8.1.16", "पदस्य")));
}
