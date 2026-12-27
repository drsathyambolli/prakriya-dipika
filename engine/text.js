// Scripts. Inside, the engine writes Sanskrit in SLP1: one letter for one sound.
(function(root){
const V='aAiIuUfFxXeEoO', IND='अआइईउऊऋॠऌॡएऐओऔ', SGN=['','ा','ि','ी','ु','ू','ृ','ॄ','ॢ','ॣ','े','ै','ो','ौ'], IV=['a','ā','i','ī','u','ū','ṛ','ṝ','ḷ','ḹ','e','ai','o','au'];
const C='kKgGNcCjJYwWqQRtTdDnpPbBmyrlvSzshL', DC='कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहळ', IC='k kh g gh ṅ c ch j jh ñ ṭ ṭh ḍ ḍh ṇ t th d dh n p ph b bh m y r l v ś ṣ s h ḻ'.split(' ');
const X='MH~\'', DX='ंःँऽ', IX=['ṃ','ḥ','m̐','’'];
const HV=['a','A','i','I','u','U','R','RR','lR','lRR','e','ai','o','au'], HC='k kh g gh G c ch j jh J T Th D Dh N t th d dh n p ph b bh m y r l v z S s h L'.split(' '), HX=['M','H','~','\''];
// Scripts whose Unicode blocks follow the order of Devanagari
const BLOCK={Devanagari:0x900,Bengali:0x980,Gujarati:0xa80,Odia:0xb00,Telugu:0xc00,Kannada:0xc80,Malayalam:0xd00};
const isV=c=>!!c&&V.includes(c), isC=c=>!!c&&C.includes(c);
function deva(s){ let o='',open=false; for(const c of s){ const v=V.indexOf(c),k=C.indexOf(c),x=X.indexOf(c);
  if(k>=0){ o+=(open?'्':'')+DC[k]; open=true; } else if(v>=0){ o+=open?SGN[v]:IND[v]; open=false; } else { o+=(open?'्':'')+(x>=0?DX[x]:c); open=false; } } return o+(open?'्':''); }
const roman=(vs,cs,xs)=>s=>[...s].map(c=>V.includes(c)?vs[V.indexOf(c)]:C.includes(c)?cs[C.indexOf(c)]:X.includes(c)?xs[X.indexOf(c)]:c).join('');
const iast=roman(IV,IC,IX);
const shift=(s,b)=>[...s].map(c=>{ const u=c.charCodeAt(0); if(u<0x901||u>0x963) return c; if(b===0x980&&c==='व') return 'ব'; if(b===0x980&&c==='ळ') return 'ল'; return String.fromCharCode(u-0x900+b); }).join('');
const WRITE={Devanagari:deva,IAST:iast,'Harvard-Kyoto':roman(HV,HC,HX),SLP1:s=>s}; for(const k in BLOCK) if(k!=='Devanagari') WRITE[k]=s=>shift(deva(s),BLOCK[k]);
function fromDeva(s){ let o=''; const c=[...s]; for(let i=0;i<c.length;i++){ const k=DC.indexOf(c[i]),v=IND.indexOf(c[i]),x=DX.indexOf(c[i]),g=SGN.indexOf(c[i+1]);
  if(k>=0){ o+=C[k]; if(c[i+1]==='्') i++; else if(g>0){ o+=V[g]; i++; } else o+='a'; } else if(v>=0) o+=V[v]; else if(x>=0) o+=X[x]; else o+=c[i]; } return o; }
function fromRoman(vs,cs,xs){ const t=[...vs.map((x,i)=>[x,V[i]]),...cs.map((x,i)=>[x,C[i]]),...xs.map((x,i)=>[x,X[i]])].sort((a,b)=>b[0].length-a[0].length);
  return s=>{ let o=''; for(let i=0;i<s.length;){ const p=t.find(a=>s.startsWith(a[0],i)); if(p){ o+=p[1]; i+=p[0].length; } else o+=s[i++]; } return o; }; }
const READ={IAST:s=>fromRoman(IV,IC,IX)(s.normalize('NFC').toLowerCase().replace(/ṁ/g,'ṃ').replace(/'/g,'’')),'Harvard-Kyoto':fromRoman(HV,HC,HX),SLP1:s=>s};
for(const k in BLOCK) READ[k]=s=>fromDeva([...s].map(c=>{ const u=c.charCodeAt(0),d=u-BLOCK[k]; return d>0&&d<0x64?(BLOCK[k]===0x980&&c==='ব'?'ब':String.fromCharCode(0x900+d)):c; }).join(''));
function detect(s){ for(const k in BLOCK) if([...s].some(c=>{ const d=c.charCodeAt(0)-BLOCK[k]; return d>0&&d<0x64; })) return k; return 'IAST'; }
// Text in any of the scripts to SLP1. Dandas become line breaks; numbers and punctuation go.
function read(s){ s=s.replace(/[\u200c\u200d]/g,'').replace(/[।॥|]+/g,'\n').replace(/[0-9०-९౦-౯.,;:?!"()\[\]*]/g,'').replace(/-/g,' '); const k=detect(s);
  if(k==='IAST'){ const m=s.match(/[fqwxz]/i); if(m) throw Error(`The letter “${m[0]}” is not used in IAST. Write Sanskrit in an Indian script or in IAST, such as gacchanti.`); }
  const o=READ[k](s), bad=[...o].find(c=>!V.includes(c)&&!C.includes(c)&&!X.includes(c)&&!/\s/.test(c)); if(bad) throw Error(`The sign “${bad}” is not Sanskrit in a script that this program reads.`); return o; }
function word(s){ const w=read(s).trim().split(/\s+/); if(!w[0]) throw Error('Type a word first.'); if(w.length>1) throw Error('Type one word at a time.'); if(w[0].length>40) throw Error('This word is too long.'); return w[0]; }
function convert(s,from,to){ from=from||detect(s); if(!READ[from]||!WRITE[to]) throw Error('There is no such script.'); return [WRITE[to](READ[from](s)),from]; }
// One spelling for nasals before stops and for word-ends, so that forms can be compared
const norm=s=>[...s].map((c,i,a)=>{ const n=a[i+1]; if('NYRnmM'.includes(c)&&(n?'kKgGcCjJwWqQtTdDpPbB'.includes(n):'mM'.includes(c))) return 'M'; if(!n&&'dt'.includes(c)) return 't'; if(!n&&'sr'.includes(c)) return 'H'; return c; }).join('');
const api={V,C,isV,isC,deva,iast,telugu:WRITE.Telugu,read,word,convert,detect,norm,scripts:Object.keys(WRITE)};
if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.PDText=api;
})(typeof self!=='undefined'?self:globalThis);
