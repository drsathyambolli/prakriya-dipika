//! Scripts. SLP1 inside, Devanagari, IAST and Telugu outside; other scripts through vidyut-lipi.
use vidyut_lipi::{detect, Lipika, Scheme};

const VOWELS: &[(char, &str, &str, &str)] = &[
    ('a', "अ", "", "a"), ('A', "आ", "ा", "ā"), ('i', "इ", "ि", "i"), ('I', "ई", "ी", "ī"), ('u', "उ", "ु", "u"), ('U', "ऊ", "ू", "ū"),
    ('f', "ऋ", "ृ", "ṛ"), ('F', "ॠ", "ॄ", "ṝ"), ('x', "ऌ", "ॢ", "ḷ"), ('X', "ॡ", "ॣ", "ḹ"), ('e', "ए", "े", "e"), ('E', "ऐ", "ै", "ai"),
    ('o', "ओ", "ो", "o"), ('O', "औ", "ौ", "au"),
];
const CONSONANTS: &[(char, &str, &str)] = &[
    ('k', "क", "k"), ('K', "ख", "kh"), ('g', "ग", "g"), ('G', "घ", "gh"), ('N', "ङ", "ṅ"), ('c', "च", "c"), ('C', "छ", "ch"), ('j', "ज", "j"),
    ('J', "झ", "jh"), ('Y', "ञ", "ñ"), ('w', "ट", "ṭ"), ('W', "ठ", "ṭh"), ('q', "ड", "ḍ"), ('Q', "ढ", "ḍh"), ('R', "ण", "ṇ"), ('t', "त", "t"),
    ('T', "थ", "th"), ('d', "द", "d"), ('D', "ध", "dh"), ('n', "न", "n"), ('p', "प", "p"), ('P', "फ", "ph"), ('b', "ब", "b"), ('B', "भ", "bh"),
    ('m', "म", "m"), ('y', "य", "y"), ('r', "र", "r"), ('l', "ल", "l"), ('v', "व", "v"), ('S', "श", "ś"), ('z', "ष", "ṣ"), ('s', "स", "s"),
    ('h', "ह", "h"), ('L', "ळ", "ḻ"),
];
const MARKS: &[(char, &str, &str)] = &[('M', "ं", "ṃ"), ('H', "ः", "ḥ"), ('~', "ँ", "m̐"), ('\'', "ऽ", "’")];

pub fn is_vowel(c: char) -> bool { "aAiIuUfFxXeEoO".contains(c) }
pub fn is_consonant(c: char) -> bool { CONSONANTS.iter().any(|x| x.0 == c) }

/// SLP1 to Devanagari. Accents are left out.
pub fn deva(s: &str) -> String {
    let (mut o, mut open) = (String::new(), false);
    for c in s.chars() {
        if c == '\\' || c == '^' { continue; }
        if let Some(x) = CONSONANTS.iter().find(|x| x.0 == c) {
            if open { o.push('्'); }
            o += x.1; open = true;
        } else if let Some(x) = VOWELS.iter().find(|x| x.0 == c) {
            o += if open { x.2 } else { x.1 }; open = false;
        } else {
            if open { o.push('्'); }
            match MARKS.iter().find(|x| x.0 == c) { Some(x) => o += x.1, None => o.push(c) }
            open = false;
        }
    }
    if open { o.push('्'); }
    o
}
/// SLP1 to IAST. Accents are left out.
pub fn iast(s: &str) -> String {
    s.chars().filter(|c| !"\\^".contains(*c)).map(|c| {
        CONSONANTS.iter().find(|x| x.0 == c).map(|x| x.2).or(VOWELS.iter().find(|x| x.0 == c).map(|x| x.3))
            .or(MARKS.iter().find(|x| x.0 == c).map(|x| x.2)).map_or_else(|| c.to_string(), str::to_string)
    }).collect()
}
/// SLP1 to Telugu script. Accents are left out.
pub fn telugu(s: &str) -> String { deva_to_telugu(&deva(s)) }
pub fn deva_to_telugu(s: &str) -> String {
    s.chars().filter(|c| *c != 'ॅ').map(|c| if ('\u{901}'..='\u{96f}').contains(&c) && c != '।' && c != '॥' { char::from_u32(c as u32 + 0x300).unwrap_or(c) } else { c }).collect()
}

/// Any supported script to SLP1. Spaces, line breaks and dandas are kept as spaces and line breaks.
pub fn slp(input: &str) -> Result<String, String> {
    let s = input.replace(['\u{200c}', '\u{200d}'], "").replace("||", "\n").replace(['।', '॥', '|'], "\n");
    let foreign = |c: char| c.is_alphabetic() && c as u32 >= 0x900 && !(0x1e00..0x1f00).contains(&(c as u32));
    let scheme = if s.chars().any(foreign) { detect(&s).filter(|x| *x != Scheme::Slp1).unwrap_or(Scheme::Devanagari) } else { Scheme::Iast };
    let s = if scheme == Scheme::Iast { s.to_lowercase().replace('ṁ', "ṃ").replace('’', "'") } else { s };
    if scheme == Scheme::Iast { if let Some(c) = s.chars().find(|c| "fqwxz".contains(*c)) { return Err(format!("The letter “{c}” is not used in IAST. Write Sanskrit in an Indian script or in IAST, such as gacchanti.")); } }
    let t = Lipika::new().transliterate(&s, scheme, Scheme::Slp1);
    // Digits (verse numbers) and punctuation are dropped
    let t: String = t.chars().filter(|c| !c.is_ascii_digit() && !",;:?!.\"()[]*".contains(*c)).map(|c| if c == '-' { ' ' } else { c }).collect();
    match t.chars().find(|c| !(is_vowel(*c) || is_consonant(*c) || "MH~'".contains(*c) || c.is_whitespace())) {
        Some(c) => Err(format!("The sign “{c}” is not Sanskrit in a script that this program reads.")),
        None => Ok(t),
    }
}
/// One word in any supported script to SLP1.
pub fn word(input: &str) -> Result<String, String> {
    let s = slp(input)?;
    let mut w = s.split_whitespace();
    match (w.next(), w.next()) {
        (Some(x), None) if x.len() <= 40 => Ok(x.to_string()),
        (Some(_), None) => Err("This word is too long.".into()),
        (None, _) => Err("Type a word first.".into()),
        _ => Err("Type one word at a time.".into()),
    }
}

/// Every script that vidyut-lipi can write, by name.
pub fn schemes() -> Vec<&'static str> { Scheme::iter().map(|s| s.as_str()).collect() }
/// Rewrites text of any length in another script. `from` may be empty: then the script is detected.
/// Returns the text and the script that it was read as.
pub fn convert(input: &str, from: &str, to: &str) -> Result<(String, String), String> {
    let get = |n: &str| Scheme::iter().find(|s| s.as_str().eq_ignore_ascii_case(n)).copied().ok_or_else(|| format!("There is no script called “{n}”."));
    let f = if from.is_empty() { detect(input).ok_or("The script could not be recognised. Choose it by name.")? } else { get(from)? };
    Ok((Lipika::new().transliterate(input, f, get(to)?), f.as_str().to_string()))
}

/// Writes every nasal before a consonant in one way, and final m as M, so that spellings can be compared.
pub fn norm(s: &str) -> String {
    let c: Vec<char> = s.chars().collect();
    (0..c.len()).map(|i| {
        let last = i + 1 == c.len();
        if "NYRnmM".contains(c[i]) && ((last && "mM".contains(c[i])) || (!last && "kKgGcCjJwWqQtTdDpPbB".contains(c[i + 1]))) { 'M' }
        else if last && "dt".contains(c[i]) { 't' }
        else if last && "sr".contains(c[i]) { 'H' }
        else { c[i] }
    }).collect()
}
