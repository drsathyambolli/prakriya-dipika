# prakriya-dipika for Python

```python
from prakriya_dipika import Dipika
d = Dipika()                                   # Dipika("dictionary/dictionary.dipika.gz") adds lookup and split
d.find("रामेण")[0]["cells"][0]["lisp"]          # '(sup (:prAtipadika rAma) puM tftIyA eka)'
d.derive("(sup (:prAtipadika rAma) puM tftIyA eka)")[0]["steps"]
d.join("रामः गच्छति")[0]                        # first word, second word, results with their rules
d.metre("धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः")["name"]
d.script("धर्मः", "Telugu")
```

Answers are plain lists and dictionaries. Build with `pip install ./dipika-python` (needs Rust).
