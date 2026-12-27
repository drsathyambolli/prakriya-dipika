// Run after build.py: node tests/page.js. Checks the browser engine and that the page is up to date.
const assert=require('assert'),fs=require('fs'),path=require('path'),zlib=require('zlib'),R=path.join(__dirname,'..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8'),W=require('../web/words.js');
const t=(n,f)=>{f();console.log('ok -',n);}, eng=new Function(rd('web/engine/engine.js')+';return wasm_bindgen')(); eng.initSync({module:zlib.gunzipSync(fs.readFileSync(path.join(R,'web/engine/engine.wasm.gz')))});
const A=new eng.App(), J=JSON.parse;
t('scripts of the page',()=>{ assert.equal(W.toTelugu('कृष्णः'),'కృష్ణః'); assert.equal(W.iast('गच्छन्ति'),'gacchanti'); assert.equal(W.toDeva('rAmeRa'),'रामेण'); });
t('the browser engine derives, joins, scans and converts',()=>{ assert.equal(J(A.derive('(sup (:prAtipadika rAma) puM tftIyA eka)',''))[0].form,'रामेण'); assert.equal(J(A.join('रामः गच्छति'))[0][2][0].form,'रामो गच्छति');
  assert.equal(J(A.scan('वागर्थाविव संपृक्तौ वागर्थप्रतिपत्तये')).name,'अनुष्टुप्'); assert.equal(J(A.convert('धर्मः','','Telugu'))[0],'ధర్మః'); assert.throws(()=>A.segment('रामः')); });
const D=path.join(R,'dictionary/dictionary.dipika.gz');
if(fs.existsSync(D)) t('the browser engine opens the dictionary and splits',()=>{ assert(A.load(fs.readFileSync(D))>1e7); assert.equal(J(A.segment('रामो वनं गच्छति'))[0].tokens.map(x=>x.word).join(' '),'रामः वनम् गच्छति'); });
t('index.html is up to date and loads nothing from other sites',()=>{ const h=rd('index.html'); for(const f of ['app','words','worker']) assert(h.includes(rd(`web/${f}.js`)),f); assert(!/<link|<img|src="?https?:|url\(["']?http/.test(h.replace(/<script type="text\/plain" id="glue">.*?<\/script>/s,''))); });
