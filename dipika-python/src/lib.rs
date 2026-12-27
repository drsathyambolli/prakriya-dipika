use dipika::{metre, text, Dipika as D, Lexicon};
use pyo3::exceptions::PyValueError;
use pyo3::prelude::*;

fn py(py: Python<'_>, r: Result<impl serde::Serialize, String>) -> PyResult<PyObject> {
    let s = serde_json::to_string(&r.map_err(PyValueError::new_err)?).map_err(|e| PyValueError::new_err(e.to_string()))?;
    Ok(py.import("json")?.call_method1("loads", (s,))?.unbind())
}

/// The toolkit. Text goes in in any Indic script or IAST. Answers are lists and dictionaries.
#[pyclass(unsendable)]
struct Dipika { d: D, lex: Option<Lexicon> }

#[pymethods]
impl Dipika {
    /// `dictionary` is the path of dictionary.dipika.gz, which only `lookup` and `split` need.
    #[new]
    #[pyo3(signature = (dictionary=None))]
    fn new(dictionary: Option<&str>) -> PyResult<Self> { Ok(Self { d: D::new(), lex: dictionary.map(Lexicon::from_file).transpose().map_err(PyValueError::new_err)? }) }
    /// Every way to derive a finished word, likelier ones first.
    fn find(&self, p: Python<'_>, word: &str) -> PyResult<PyObject> { py(p, self.d.find(word)) }
    /// All forms of an expression, each with its steps. `word` puts that form first.
    #[pyo3(signature = (expression, word=""))]
    fn derive(&self, p: Python<'_>, expression: &str, word: &str) -> PyResult<PyObject> {
        let w = if word.is_empty() { Ok(String::new()) } else { text::word(word) };
        py(p, w.and_then(|w| self.d.derive(expression, &w)))
    }
    /// Joins words by sandhi: for each boundary, the two words and the results with their rules.
    fn join(&self, p: Python<'_>, words: &str) -> PyResult<PyObject> { py(p, self.d.join(words)) }
    /// Names the metre of a verse or a quarter.
    fn metre(&self, p: Python<'_>, verse: &str) -> PyResult<PyObject> { py(p, metre::scan(verse)) }
    /// Writes text in another script. `scripts()` lists them.
    #[pyo3(signature = (text, to, from_script=""))]
    fn script(&self, text: &str, to: &str, from_script: &str) -> PyResult<String> { text::convert(text, from_script, to).map(|x| x.0).map_err(PyValueError::new_err) }
    fn scripts(&self) -> Vec<&'static str> { text::schemes() }
    /// Every reading of a word in the dictionary.
    fn lookup(&self, p: Python<'_>, word: &str) -> PyResult<PyObject> { py(p, self.lexicon()?.lookup(word)) }
    /// Splits a sentence or verse into words, with the sandhi between them.
    fn split(&self, p: Python<'_>, text: &str) -> PyResult<PyObject> { py(p, self.lexicon()?.segment(&self.d, text)) }
}
impl Dipika { fn lexicon(&self) -> PyResult<&Lexicon> { self.lex.as_ref().ok_or_else(|| PyValueError::new_err("Give the path of the dictionary: Dipika(\"dictionary/dictionary.dipika.gz\")")) } }

#[pymodule]
fn prakriya_dipika(m: &Bound<'_, PyModule>) -> PyResult<()> { m.add_class::<Dipika>() }
