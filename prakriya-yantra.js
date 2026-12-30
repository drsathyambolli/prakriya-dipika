// Prakriya-Yantra, (c) 2026 Dr. Bolli Sathyam, MIT licence. Joined by build.py from engine/.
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

// The record of a derivation: terms, rules, and what each rule did, in English and Telugu.
(function(root){
const T=typeof require!=='undefined'&&typeof module!=='undefined'?require('./text.js'):root.PDText;
const {deva,iast,telugu}=T;
// A marker sound (it) stands in brackets: [w]A is ṭā with ṭ as marker
const plain=t=>t.replace(/[\[\]]/g,''), bare=t=>t.replace(/\[.*?\]/g,'');
const parts=t=>(t.match(/\[.*?\]|[^\[]+/g)||[]).map(x=>({t:deva(plain(x)),it:x[0]==='['}));
// While the word list is made, only the forms are needed, not the steps
const quick={on:false};
class Derivation{
  constructor(choices){ this.T=[]; this.steps=[]; this.choices=choices||[]; this.asked=0; this.open=[]; }
  // An optional rule: both answers are explored by `all`
  may(s){ const i=this.asked++; if(i<this.choices.length) return this.choices[i]; this.open.push([...this.choices.slice(0,i),...Array(Math.max(0,i-this.choices.length)).fill(true),false]); this.choices[i]=true; return true; }
  // Applies rule s. `now` is the list of terms after it; o.g and o.te say what happened if the change does not show it.
  step(s,now,o={}){
    if(quick.on){ if(now) this.T=now.filter(x=>x!==''); return this; }
    const was=this.T, to=(now||was).filter(x=>x!==''), p=was.map(plain), q=to.map(plain), same=p.join('+')===q.join('+'), g=[], te=[];
    const add=(a,b)=>{ g.push(a); te.push(b); };
    if(o.g){ add(o.g,o.te||o.g); }
    else if(o.name) add(`${iast(plain(o.name[0]))} is called ${o.name[1]}.`,`${telugu(plain(o.name[0]))} కి ${o.name[2]||o.name[1]} అని పేరు.`);
    else if(!was.length) add(`Start from ${q.map(iast).join(' + ')}.`,`${q.map(telugu).join(' + ')} తో మొదలు.`);
    else if(same) add('The marker sound is found.','ఇత్ అనే గుర్తు తెలుస్తుంది.');
    else if(q.length>p.length){ const n=q.filter(x=>!p.includes(x)); add(`${(n.length?n:q).map(iast).join(' and ')} is added.`,`${(n.length?n:q).map(telugu).join(', ')} చేరుతుంది.`); }
    else if(q.length===p.length) q.forEach((x,i)=>{ if(x!==p[i]) add(`${iast(p[i])} becomes ${iast(x)}.`,`${telugu(p[i])} స్థానంలో ${telugu(x)} వస్తుంది.`); });
    else add(`The form is now ${q.map(iast).join(' + ')}.`,`ఇప్పుడు రూపం: ${q.map(telugu).join(' + ')}.`);
    this.T=to; this.steps.push({s,slots:to.map(x=>({parts:parts(x)})),g:g.join(' '),te:te.join(' '),names:same&&this.steps.length>0}); return this;
  }
  // Adds a term, finds its markers and drops them. raw is the term with its markers in brackets.
  affix(s,at,raw,rules,o){ const t=[...this.T]; t.splice(at,0,plain(raw)); this.step(s,t,o); if(raw!==plain(raw)){ rules.forEach((r,i)=>{ const u=[...this.T]; u[at]=i===rules.length-1?raw:u[at]; this.step(r,u); }); this.set('1.3.9',at,bare(raw)); } return this; }
  set(s,i,x,o){ const t=[...this.T]; t[i]=x; return this.step(s,t,o); }
  end(){ return this.T.map(bare).join(''); }
}
// Runs a derivation with every combination of its optional rules
function all(run){ const out=[], todo=[[]]; while(todo.length&&out.length<24){ const d=new Derivation(todo.shift()); run(d); todo.push(...d.open); const form=d.end(); if(!out.some(x=>x.form===form)) out.push({form,steps:d.steps}); } return out; }
const api={quick,Derivation,all,plain,bare}; if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.PDCore=api;
})(typeof self!=='undefined'?self:globalThis);

// Declension by the rules of Pāṇini. Cells: case 0–6 and 7 for the vocative; number 0–2.
(function(root){
const node=typeof require!=='undefined'&&typeof module!=='undefined', T=node?require('./text.js'):root.PDText, K=node?require('./core.js'):root.PDCore;
const {isV,isC}=T, LONG={a:'A',i:'I',u:'U',f:'F'}, GUNA={i:'e',I:'e',u:'o',U:'o',f:'ar',F:'ar'}, YAN={i:'y',I:'y',u:'v',U:'v',f:'r',F:'r'}, AY={e:'ay',o:'av',E:'Ay',O:'Av'};
const long=v=>LONG[v]||v, cut=(s,n=1)=>s.slice(0,-n), last=s=>s[s.length-1];
// The 21 endings with their markers, and the rules that find the markers
const SUP=[['s[u~]','1.3.2'],['O'],['[j]as','1.3.7'],['am'],['O[w]','1.3.3'],['[S]as','1.3.8'],['[w]A','1.3.7'],['ByAm'],['Bis'],['[N]e','1.3.8'],['ByAm'],['Byas'],['[N]as[i~]','1.3.2','1.3.8'],['ByAm'],['Byas'],['[N]as','1.3.8'],['os'],['Am'],['[N]i','1.3.8'],['os'],['su[p]','1.3.3']];
const CASE=[['2.3.46','The first case expresses only the stem meaning, gender, measure or number.','ప్రాతిపదికార్థం మాత్రమే చెప్పినప్పుడు ప్రథమ.'],['2.3.2','The second case is used here for the object (karman).','కర్మ అర్థంలో ద్వితీయ.'],['2.3.18','The third case is used here for the agent or the instrument.','కర్త లేదా కరణ అర్థంలో తృతీయ.'],['2.3.13','The fourth case is used here for the recipient (sampradāna).','సంప్రదాన అర్థంలో చతుర్థి.'],['2.3.28','The fifth case is used here for the point of departure (apādāna).','అపాదాన అర్థంలో పంచమి.'],['2.3.50','The sixth case is used here for a remaining relation, such as owner and owned.','సంబంధం వంటి శేష అర్థంలో షష్ఠి.'],['2.3.36','The seventh case is used here for the location (adhikaraṇa).','అధికరణ అర్థంలో సప్తమి.'],['2.3.47','The first case is used here for addressing someone.','సంబోధనలో ప్రథమ.']];
const NUM=[['1.4.22','One is meant, so the singular is used.','ఒకటి కాబట్టి ఏకవచనం.'],['1.4.22','Two are meant, so the dual is used.','రెండు కాబట్టి ద్వివచనం.'],['1.4.21','Many are meant, so the plural is used.','అనేకం కాబట్టి బహువచనం.']];
const SARVA=['sarva','viSva','eka','anya','itara','katara','katama','pUrva','para','sva'], TYAD=['tad','etad','yad'], NOT=['saKi','pati','strI','go','nO','rE','div','ap','pums','adas','idam','paTin','maTin','ahan','asTi','akzi','daDi','sakTi','Svan','yuvan','maGavan','tri','dvi','catur','lakzmI','SrI','DI','BI','hrI','BU','BrU','jarA','kroSwu','anaquh'];
// Stems with their own rules, with their genders
const OWN={saKi:'m',pati:'m',strI:'f',SrI:'f',DI:'f',BI:'f',hrI:'f',BU:'f',BrU:'f',lakzmI:'f',go:'mf',nO:'f',rE:'m',idam:'mfn',adas:'mfn',div:'f',ap:'f',puMs:'m',paTin:'m',maTin:'m',ahan:'n',asTi:'n',daDi:'n',akzi:'n',sakTi:'n',Svan:'m',yuvan:'m',maGavan:'m',tri:'mfn',catur:'mfn',dvi:'mfn',paYcan:'mfn',saptan:'mfn',navan:'mfn',daSan:'mfn'};
// Stems used in one number only
const ONLY={tri:2,catur:2,paYcan:2,saptan:2,navan:2,daSan:2,ap:2,dvi:1};
const VRDDHI_R=['svasf','naptf'], KIN=['pitf','mAtf','BrAtf','duhitf','jAmAtf','devf','nf','yAtf','nanAndf'];

// Whether this engine can decline the stem in this gender ('m', 'f' or 'n')
function can(b,g){ if(OWN[b]) return OWN[b].includes(g);
  if(['yuzmad','asmad'].includes(b)) return true; if(b==='kim'||TYAD.includes(b)) return true; if(NOT.includes(b)||b.length<2||!/[aAiIuUfeo]/.test(b)) return false; const l=last(b);
  if(l==='a') return g!=='f'; if(l==='A') return g==='f'; if('iu'.includes(l)) return true; if(l==='I'||l==='U') return g==='f'; if(l==='f') return g==='f'?['mAtf','duhitf','svasf','yAtf','nanAndf'].includes(b):g==='m'&&!['mAtf','duhitf','svasf','yAtf','nanAndf'].includes(b);
  if(/.an$/.test(b)) return g!=='f'; if(/.in$/.test(b)) return g!=='f'; if(/[aAiu]t$/.test(b)) return g!=='f'||!/at$/.test(b); if(/as$/.test(b)) return true; if(/[iu]s$/.test(b)) return g==='n'; if(/[aAiu]c$/.test(b)) return b!=='prAc'&&g==='f'; if(/[aiu]d$/.test(b)) return g!=='n'; return false; }

function noun(d,b,g,c,n,o={}){
  if(ONLY[b]!==undefined&&ONLY[b]!==n) throw Error('This stem is not used in that number.'); if(c===7&&(ONLY[b]!==undefined&&b!=='ap'||b==='idam'||b==='adas')) throw Error('This stem has no vocative.');
  const voc=c===7, i=(voc?0:c)*3+n, strong=i<5&&g!=='n', S=(...a)=>d.step(...a), B=d.T.length?d.T.length-1:0;
  if(o.made) S('1.2.46',null,{name:[b,'prātipadika','ప్రాతిపదిక']}); else S('1.2.45',[b]);
  if(o.pre) o.pre(d);
  const heads=[['4.1.1','What follows is added after ṅī, āp or a prātipadika.','ఙీ, ఆప్, ప్రాతిపదిక తర్వాత ఇక చెప్పేవి చేరుతాయి.'],['3.1.1','What is added is a pratyaya (suffix).','చేరేది ప్రత్యయం.'],CASE[c],NUM[n]];
  heads.forEach(h=>S(h[0],null,{g:h[1],te:h[2]}));
  const [raw,...r]=SUP[i]; d.affix('4.1.2',1,raw,r);
  // e is the ending; w writes stem and ending
  let e=d.T[1]; const w=(s,x,y,q)=>{ b=x; e=y; S(s,[x,y],q); };
  const nIt=['[N]e','[N]as[i~]','[N]as','[N]i'].includes(raw), bye=s=>w(s,b,''), num=s=>w(s,b.replace(/([aAiIuUf])([^aAiIuUf]*)$/,'$1n$2'),e);
  const long1=s=>{ const m=b.match(/^(.*)([aiuf])([^aAiIuUfFeEoO]*)$/); if(m) w(s,m[1]+long(m[2])+m[3],e); };
  const guna=s=>w(s,cut(b)+GUNA[last(b)],e), yan=()=>w('6.1.77',cut(b)+YAN[last(b)],e), ay=()=>w('6.1.78',cut(b)+AY[last(b)],e);
  const name=(s,x,en,te)=>S(s,null,{name:[x,en,te]});
  // One vowel for two: savarṇa length, guṇa, vṛddhi
  const merge=s=>{ const x=last(b), y=e[0], a='aA'.includes(x); if(s==='6.1.101'||s==='6.1.102') w(s,cut(b)+long(x),e.slice(1)); else if(s==='6.1.107'||s==='6.1.97') w(s,s==='6.1.97'?cut(b):b,s==='6.1.97'?e:e.slice(1)); else if(s==='6.1.87') w(s,cut(b),({i:'e',I:'e',u:'o',U:'o'})[y]+e.slice(1)); else if(s==='6.1.88'||s==='6.1.90') w(s,cut(b),({e:'E',E:'E',o:'O',O:'O',i:'E',a:'A',A:'A'})[y]+e.slice(1)); return a; };
  const vowels=()=>{ if(!e||!isV(last(b))||!isV(e[0])) return; const x=last(b), y=e[0]; if(long(x)===long(y)) merge('6.1.101'); else if('aA'.includes(x)) merge('iIuU'.includes(y)?'6.1.87':'6.1.88'); else if(YAN[x]) yan(); else ay(); };
  const sas=()=>{ merge('6.1.102'); if(raw==='[S]as'&&g==='m') w('6.1.103',b,cut(e)+'n'); };
  const nut=()=>{ w('7.1.54',b,'n'+e); if(LONG[last(b)]) w('6.4.3',cut(b)+long(last(b)),e); };
  const luk=()=>bye('7.1.23');
  const at=()=>{ w('7.3.112',b,'A'+e); w('6.1.90',b,({Ae:'E',Aa:'A',AA:'A'})[e.slice(0,2)]+e.slice(2)); };
  const sha=()=>{ d.T=[b,e]; w('7.1.20',b,'[S]i'); w('1.3.9',b,'i'); };
  const si=()=>{ w(g==='f'?'7.1.18':'7.1.19',b,'[S]I'); w('1.3.9',b,'I'); };
  let vow=isV(last(b));

  if(b==='yuzmad'||b==='asmad') person(); else if(OWN[b]) own(b); else {
    let pron=SARVA.includes(b), base=b;
    if(TYAD.includes(b)||b==='kim'){ pron=true;
      if(g==='n'&&(i===0||i===3)){ luk(); }
      else { if(b==='kim') w('7.2.103','ka',e); else { w('7.2.102',cut(b)+'a',e); w('6.1.97',cut(b),e); } if(g==='f'){ S('4.1.4',[b,'[w]A[p]',e]); S('1.3.9',[b,'A',e]); w('6.1.101',cut(b)+'A',e); } if(i===0&&base!=='yad'&&base!=='kim') { w('7.2.106',b.replace(/t(?=[aA]$)/,'s'),e); if(base==='etad') w('8.3.59',b.replace(/s(?=[aA]$)/,'z'),e); } } }
    const l=last(b);
    if(!e){}
    else if(l==='a') aStem(pron); else if(l==='A') longA(pron); else if('iu'.includes(l)) iu(); else if('IU'.includes(l)) nadi(); else if(l==='f') rStem(); else cons();
  }
  finish();

  function aStem(pron){
    if(voc&&n===0&&!(g==='n'&&['anya','itara','katara','katama'].includes(b))){ if(g==='n'){ w('7.1.24',b,'am'); merge('6.1.107'); } return bye('6.1.69'); }
    if(g==='n'){ if(i===0||i===3){ if(['anya','itara','katara','katama'].includes(b)){ w('7.1.25',cut(b),'ad'); return; } if(i===0||i===3){ w('7.1.24',b,'am'); return merge('6.1.107'); } } if(i===1||i===4){ si(); return merge('6.1.87'); } if(i===2||i===5){ sha(); num('7.1.72'); return long1('6.4.8'); } }
    if(i===0) return;
    if(i===1||i===4){ S('6.1.102',null,{g:'This rule would give one long vowel here, but the next rule forbids it.',te:'ఈ సూత్రం పూర్వసవర్ణ దీర్ఘం ఇవ్వాలి, కానీ తర్వాతి సూత్రం దాన్ని నిషేధిస్తుంది.'}); S('6.1.104',null,{g:'The rule before this is forbidden, so the long vowel does not come.',te:'ముందటి సూత్రం నిషిద్ధం, కాబట్టి ఆ దీర్ఘం రాదు.'}); return merge('6.1.88'); }
    if(i===2&&pron&&!(['pUrva','para','sva'].includes(b)&&!d.may('1.1.34'))){ w('7.1.17',b,'[S]I'); w('1.3.9',b,'I'); return merge('6.1.87'); }
    if(i===2) return merge('6.1.102'); if(i===3) return merge('6.1.107'); if(i===5) return sas();
    if(i===6){ w('7.1.12',b,'ina'); return merge('6.1.87'); }
    if(i===7||i===10||i===13) return w('7.3.102',cut(b)+'A',e);
    if(i===8){ if(['a','ada'].includes(b)) S('7.1.11',null,{g:'After idam and adas the ending bhis does not become ais.',te:'ఇదమ్, అదస్ తర్వాత భిస్ స్థానంలో ఐస్ రాదు.'}); else { w('7.1.9',b,'Es'); return merge('6.1.88'); } }
    const opt=()=>!['pUrva','para','sva'].includes(b)||d.may('7.1.16');
    if(i===9){ if(pron){ w('7.1.14',b,'smE'); return; } w('7.1.13',b,'ya'); return w('7.3.102',cut(b)+'A',e); }
    if(i===12&&pron&&opt()) return w('7.1.15',b,'smAt'); if(i===12){ w('7.1.12',b,'At'); return merge('6.1.101'); }
    if(i===15) return w('7.1.12',b,'sya'); if(i===16||i===19){ w('7.3.104',cut(b)+'e',e); return ay(); }
    if(i===17){ if(pron){ w('7.1.52',b,'s'+e); return w('7.3.103',cut(b)+'e',e); } return nut(); }
    if(i===18){ if(pron&&opt()) return w('7.1.15',b,'smin'); return merge('6.1.87'); }
    w('7.3.103',cut(b)+'e',e); }
  function longA(pron){
    if(voc&&n===0){ w('7.3.106',cut(b)+'e',e); return bye('6.1.69'); } if(i===0) return bye('6.1.68'); if(i===1||i===4){ si(); return merge('6.1.87'); }
    if(i===2) return merge('6.1.101'); if(i===3) return merge('6.1.107'); if(i===5) return sas(); if(i===6||i===16||i===19){ w('7.3.105',cut(b)+'e',e); return ay(); }
    if(i===18) w('7.3.116',b,'Am'); if(i===17){ if(pron) return w('7.1.52',b,'s'+e); return nut(); }
    if(nIt){ if(pron){ w('7.3.114',cut(b)+'a','syA'+e); } else w('7.3.113',b,'yA'+e); const m={Ae:['6.1.88','E'],Aa:['6.1.101','A'],AA:['6.1.101','A']}[e.slice(-e.length).match(/A[eaA]/)[0]]; w(m[0],b,e.replace(/A[eaA]/,m[1])); } }
  function iu(){ const f=l=>last(b)===l;
    if(g==='n'){ if(i===0||i===3){ luk(); if(voc&&d.may('7.3.108')) w('7.3.108',cut(b)+GUNA[last(b)],''); return; } if(i===1||i===4){ si(); return num('7.1.73'); } if(i===2||i===5){ sha(); num('7.1.72'); return long1('6.4.8'); } if(i===17) return nut(); if(isV(e[0])) return num('7.1.73'); return; }
    if(voc&&n===0){ guna('7.3.108'); return bye('6.1.69'); } if(i===0) return; if(i===1||i===4) return merge('6.1.102');
    if(i===2){ guna('7.3.109'); return ay(); } if(i===3) return merge('6.1.107'); if(i===5) return sas(); if(i===17) return nut();
    if(i===6){ if(g==='m'){ name('1.4.7',b,'ghi','ఘి'); return w('7.3.120',b,'nA'); } return yan(); }
    if(nIt){ if(g==='f'&&d.may('1.4.6')){ name('1.4.6',b,'nadī','నదీ'); if(i===18) w('7.3.117',b,'Am'); at(); return yan(); }
      name('1.4.7',b,'ghi','ఘి'); if(i===18){ w('7.3.119',cut(b)+'a','O'); return merge('6.1.88'); } guna('7.3.111'); if(e[0]==='a') return w('6.1.110',b,e.slice(1)); return ay(); }
    vowels(); }
  function nadi(){ name('1.4.3',b,'nadī','నదీ');
    if(voc&&n===0){ w('7.3.107',cut(b)+({I:'i',U:'u'})[last(b)],e); return bye('6.1.69'); } if(i===0) return last(b)==='I'?bye('6.1.68'):0; if(i===3) return merge('6.1.107'); if(i===5) return sas(); if(i===17) return nut(); if(i===18) w('7.3.116',b,'Am'); if(nIt) at(); vowels(); }
  function rStem(){ const agent=!KIN.includes(b), up=()=>{ if(agent) long1('6.4.11'); };
    if(voc&&n===0){ guna('7.3.110'); return bye('6.1.68'); }
    if(i===0){ w('7.1.94',cut(b)+'an',e); long1(agent?'6.4.11':'6.4.8'); bye('6.1.68'); return w('8.2.7',cut(b),''); }
    if(i<5&&i!==5){ guna('7.3.110'); return up(); } if(i===5) return sas(); if(i===12||i===15){ w('6.1.111',cut(b)+'ur',e.slice(1)); return w('8.2.24',b,''); } if(i===17){ w('7.1.54',b,'n'+e); if(b!=='nf'||d.may('6.4.6')) w(b==='nf'?'6.4.6':'6.4.3',cut(b)+'F',e); return; } if(i===18) return guna('7.3.110'); if(isV(e[0])) yan(); }
  function cons(){ const pada=!isV(e[0])&&i>5, an=/an$/.test(b), IN=/in$/.test(b), mat=/[mv]at$/.test(b)&&b!=='jagat', big=b==='mahat', sat=o.sat||(/at$/.test(b)&&(mat||big||['Bavat'].includes(b)));
    if(g==='n'){ if(i===0||i===3){ luk(); if(an||IN){ if(voc&&d.may('8.2.8')) return; w('8.2.7',cut(b),''); } return; }
      if(i===1||i===4){ si(); if(an&&!/[^aAiIuUfFeEoO][mv]an$/.test(b)&&d.may('6.4.136')) lop(); return; }
      if(i===2||i===5){ sha(); if(an) return long1('6.4.8'); if(IN) return long1('6.4.12'); num('7.1.72'); if(/ns$/.test(b)||big) long1('6.4.10'); return; } }
    else if(strong){ if(an) { if(!(voc&&n===0)) long1('6.4.8'); } else if(IN){ if(i===0&&!voc) long1('6.4.13'); } else if(sat){ num('7.1.70'); if(big&&!(voc&&n===0)) long1('6.4.10'); else if(i===0&&!voc&&!o.shatr) long1('6.4.14'); } else if(/as$/.test(b)&&i===0&&!voc) long1('6.4.14');
      if(i===0){ bye('6.1.68'); if((an||IN)&&!voc) w('8.2.7',cut(b),''); } return; }
    if(isV(e[0])){ if(an&&!/[^aAiIuUfFeEoO][mv]an$/.test(b)&&(i!==18||d.may('6.4.136'))) lop(); return; }
    if(pada&&(an||IN)) w('8.2.7',cut(b),e); }
  function lop(){ name('1.4.18',b,'bha','భ'); w('6.4.134',cut(b,2)+'n',e); if(/[cj]n$/.test(b)) w('8.4.40',cut(b)+'Y',e); }
  // Stems with their own rules
  function own(B){ const drop=()=>bye('6.1.68'), iy=()=>w(B==='strI'?'6.4.79':'6.4.77',cut(b)+(last(b)==='I'?'iy':'uv'),e), tyad=x=>{ w('7.2.102',cut(b)+'a',e); w('6.1.97',cut(b),e); }, tap=()=>{ S('4.1.4',[b,'[w]A[p]',e]); S('1.3.9',[b,'A',e]); w('6.1.101',cut(b)+'A',e); };
    if(B==='saKi'||B==='pati'){ const s=B==='saKi';
      if(voc&&n===0) return iu(); if(s&&i===0){ w('7.1.93','saKan',e); long1('6.4.8'); drop(); return w('8.2.7',cut(b),''); }
      if(s&&i<5){ S('7.1.92',null,{g:'After sakhi this ending counts as if it had the marker ṇ.',te:'సఖి తర్వాత ఈ ప్రత్యయం ణిత్ వంటిది.'}); w('7.2.115','saKE',e); return ay(); }
      if(i<6||!isV(e[0])||i===17) return iu(); S(s?'1.4.7':'1.4.8',null,{g:s?'sakhi is not called ghi.':'pati alone is not called ghi; it is so only at the end of a compound.',te:s?'సఖి కి ఘి అని పేరు లేదు.':'సమాసం చివర ఉంటేనే పతి కి ఘి అని పేరు.'});
      if(i===18) w('7.3.118',b,'O'); yan(); if(i===12||i===15) w('6.1.112',b,'us'); return; }
    if(B==='strI'){ if(voc&&n===0||i===0||i===17) return nadi(); name('1.4.3',b,'nadī','నదీ'); if(!isV(e[0])) return; if((i===3||i===5)&&!d.may('6.4.80')) return merge(i===3?'6.1.107':'6.1.102'); if(i===18) w('7.3.116',b,'Am'); if(nIt) at(); return iy(); }
    if(['SrI','DI','BI','hrI','BU','BrU'].includes(B)){ if(i===0||!isV(e[0])) return; if((nIt||i===17)&&d.may(i===17?'1.4.5':'1.4.6')){ name(i===17?'1.4.5':'1.4.6',b,'nadī','నదీ'); if(i===17) return w('7.1.54',b,'n'+e); if(i===18) w('7.3.116',b,'Am'); at(); } return iy(); }
    if(B==='lakzmI') return i===0&&!voc?undefined:nadi();
    if(B==='go'){ if(i===3||i===5){ return w('6.1.93','gA',e.slice(1)); } if(strong){ S('7.1.90',null,{g:'After go this ending counts as if it had the marker ṇ.',te:'గో తర్వాత ఈ ప్రత్యయం ణిత్ వంటిది.'}); w('7.2.115','gO',e); } if(i===12||i===15) return w('6.1.110',b,e.slice(1)); if(isV(e[0])) ay(); return; }
    if(B==='nO'){ if(isV(e[0])) ay(); return; } if(B==='rE'){ if(isV(e[0])) return ay(); return w('7.2.85','rA',e); }
    if(B==='div'){ if(i===0){ w('7.1.84','diO',e); return w('6.1.77','dyO',e); } if(!isV(e[0])){ w('6.1.131','diu',e); w('6.1.77','dyu',e); } return; }
    if(B==='ap'){ if(i===2) return long1('6.4.11'); if(e[0]==='B') return w('7.4.48','at',e); return; }
    if(B==='puMs'){ if(strong){ w('7.1.89','pumas',e); num('7.1.70'); if(!(voc&&n===0)) long1('6.4.10'); if(i===0) drop(); return; } if(!isV(e[0])){ w('8.2.23','pum',e); w('8.3.23','puM',e); } return; }
    if(B==='paTin'||B==='maTin'){ if(strong){ const p=B[0]; if(i===0) w('7.1.85',p+'aTiA',e); w('7.1.86',b.replace('i','a'),e); w('7.1.87',b.replace('T','nT'),e); if(i===0) return w('6.1.101',p+'anTA',e); return long1('6.4.8'); } if(isV(e[0])){ name('1.4.18',b,'bha','భ'); return w('7.1.88',B.slice(0,3),e); } return w('8.2.7',cut(b),e); }
    if(B==='ahan'){ if(i===0||i===3){ luk(); return w('8.2.69','ahar',''); } if(!isV(e[0])){ w('8.2.68','ahar',e); if(e[0]==='B'){ w('6.1.114','ahau',e); return w('6.1.87','aho',e); } w('8.3.15','ahaH',e); if(d.may('8.3.36')) w('8.3.36','ahas',e); return; } return cons(); }
    if(['asTi','daDi','akzi','sakTi'].includes(B)){ if(i>5&&isV(e[0])){ w('7.1.75',cut(b)+'an',e); if(i!==18||d.may('6.4.136')) lop(); return; } return iu(); }
    if(['Svan','yuvan','maGavan'].includes(B)){ if(strong||!isV(e[0])) return cons(); name('1.4.18',b,'bha','భ'); w('6.4.133',B.slice(0,-3)+'uan',e); w('6.1.108',cut(b,2)+'n',e); const x=b[b.length-3]; if(x==='u') w('6.1.101',cut(b,3)+'Un',e); if(x==='a') w('6.1.87',cut(b,3)+'on',e); return; }
    if(B==='tri'&&g==='m') { if(i===17){ w('7.1.53','traya',e); return nut(); } return iu(); } if(B==='tri'&&g==='n'){ if(i===17){ w('7.1.53','traya',e); return nut(); } return iu(); }
    if((B==='tri'||B==='catur')&&g==='f'){ w('7.2.99',B==='tri'?'tisf':'catasf',e); if(i===17){ w('7.1.54',b,'n'+e); return S('6.4.4',null,{g:'The vowel of tisṛ and catasṛ does not become long.',te:'తిసృ, చతసృ అచ్చు దీర్ఘం కాదు.'}); } if(isV(e[0])) w('7.2.100',cut(b)+'r',e); return; }
    if(B==='catur'){ if(g==='n'&&(i===2||i===5)) sha(); if(i===2||g==='n'&&i===5){ w('7.1.98','catuAr',e); return w('6.1.77','catvAr',e); } if(i===17) return w('7.1.55',b,'n'+e); return; }
    if(B==='dvi'){ w('7.2.102','dva',e); if(g==='f'){ tap(); return longA(true); } return aStem(true); }
    if(ONLY[B]===2){ if(i===2||i===5){ bye('7.1.22'); return w('8.2.7',cut(b),''); } if(i===17){ w('7.1.55',b,'n'+e); w('6.4.7',cut(b,2)+'An',e); } return w('8.2.7',cut(b),e); }
    if(B==='idam'){ if(g==='n'&&(i===0||i===3)) return luk();
      if(i===0){ S('7.2.108',null,{g:'The m of idam stays as it is.',te:'ఇదమ్ లోని మకారం అలాగే ఉంటుంది.'}); w(g==='f'?'7.2.110':'7.2.111',g==='f'?'iyam':'ayam',e); return drop(); }
      tyad(); if(g==='f') tap(); const V=x=>x+(g==='f'?'A':'a'), st=g==='f'?longA:aStem;
      if(i<6){ w('7.2.109',V('im'),e); return st(true); } if([6,16,19].includes(i)){ w('7.2.112',V('an'),e); return st(true); }
      const hal=x=>w('7.2.113',x,e); if(i===17){ w('7.1.52',b,'s'+e); hal(V('')); return g==='f'?0:w('7.3.103','e',e); } if(!isV(e[0])){ hal(V('')); return st(true); } st(true); return hal(b.slice(2)); }
    // adas
    if(i===0&&g!=='n'){ w('7.2.107','ada','O'); w('7.2.106','asa',e); return merge('6.1.88'); } if(i===0||i===3&&g==='n') return luk();
    tyad(); const mu=(x,y)=>w('8.2.80',x,y); if(g==='f') tap();
    if(i===6&&g!=='f'){ mu('amu',e); S('8.2.3',null,{g:'Before nā the change to mu counts as done, so this stem is ghi.',te:'నా విషయంలో ము ఆదేశం సిద్ధంగానే ఉంటుంది, కాబట్టి ఇది ఘి.'}); return w('7.3.120','amu','nA'); }
    (g==='f'?longA:aStem)(true); const t=b+e, v=t[2], rest=t.slice(3); if(v==='e'&&n===2) return w('8.2.81','amI',rest); mu('am'+({a:'u',e:'U',o:'U',A:'U',O:'U'})[v==='e'&&n!==2?'O':v],rest); }
  function person(){ const me=b==='asmad', put=(s,x)=>w(s,x+'ad',e), one=me?'ma':'tva', two=me?'Ava':'yuva', drop=()=>{ w('6.1.97',b.replace(/aad$/,'ad'),e); w('7.2.90',cut(b),e); }, pr=()=>w('6.1.97',b.replace(/aad$/,'ad'),e), aa=s=>{ w(s,cut(b)+'A',e); w('6.1.101',b.replace(/aA$/,'A'),e); }, y=()=>w('7.2.89',cut(b)+'y',e);
    if(i===0){ w('7.1.28',b,'am'); put('7.2.94',me?'aha':'tva'); drop(); merge('6.1.107'); } else if(i===1||i===4){ w('7.1.28',b,'am'); put('7.2.92',two); pr(); aa('7.2.88'); merge('6.1.107'); } else if(i===2){ w('7.1.28',b,'am'); put('7.2.93',me?'vaya':'yUya'); drop(); merge('6.1.107'); }
    else if(i===3){ w('7.1.28',b,'am'); put('7.2.97',one); pr(); aa('7.2.87'); merge('6.1.107'); } else if(i===5){ w('7.1.29',b,'ns'); aa('7.2.87'); w('8.2.23',b,'n'); } else if(i===6||i===18){ put('7.2.97',one); pr(); y(); } else if([7,10,13].includes(i)){ put('7.2.92',two); pr(); aa('7.2.86'); } else if(i===8||i===20) aa('7.2.86');
    else if(i===9){ w('7.1.28',b,'am'); put('7.2.95',me?'mahya':'tuBya'); drop(); merge('6.1.107'); } else if(i===11){ w('7.1.30',b,'Byam'); w('7.2.90',cut(b),e); } else if(i===12){ w('7.1.32',b,'at'); put('7.2.97',one); drop(); merge('6.1.97'); } else if(i===14){ w('7.1.31',b,'at'); w('7.2.90',cut(b),e); merge('6.1.97'); }
    else if(i===15){ put('7.2.96',me?'mama':'tava'); w('7.1.27',b,'[S]a'); w('1.3.9',b,'a'); drop(); merge('6.1.97'); } else if(i===16||i===19){ put('7.2.92',two); pr(); y(); } else if(i===17){ w('7.1.33',b,'Akam'); w('7.2.90',cut(b),e); merge('6.1.101'); } }
  // The rules of the last three quarters, which come after all others
  function finish(){ const t=()=>b+e; S('1.4.14',null,{g:'What ends in a sup or tiṅ suffix is a pada.',te:'సుప్ లేదా తిఙ్ చివర ఉన్నది పదం.'});
    const ends=!isV(e[0]);
    if(!e&&/[^aAiIuUfFeEoOMH][^aAiIuUfFeEoOMH]$/.test(b)) w('8.2.23',cut(b),'');
    if(ends&&/c$/.test(b)) w('8.2.30',cut(b)+'k',e);
    if(ends&&/[ktpd]$/.test(b)&&!(e==='')&&/^[B]/.test(e)&&!/d$/.test(b)) w('8.2.39',cut(b)+({k:'g',t:'d',p:'b'})[last(b)],e);
    if(!e&&/[kt]$/.test(b)){ w('8.2.39',cut(b)+({k:'g',t:'d'})[last(b)],''); }
    if(ends&&/d$/.test(b)&&/^s/.test(e)) w('8.4.55',cut(b)+'t',e);
    if(/[aiu]s$/.test(b)&&/^B/.test(e)){ w('8.2.66',cut(b)+'r',e); if(/ar$/.test(b)){ w('6.1.114',cut(b)+'u',e); w('6.1.87',cut(b,2)+'o',e); } }
    if(/[aiu]s$/.test(b)&&/^s/.test(e)){ w('8.2.66',cut(b)+'r',e); w('8.3.15',cut(b)+'H',e); if(/[iu]H$/.test(b)) w('8.3.58',b,'z'+e.slice(1)); if(d.may('8.3.36')){ w('8.3.36',cut(b)+'s',e); if(e[0]==='z') w('8.4.41',cut(b)+'z',e); } }
    else if(/[iIuUfFeEoOkr]$/.test(b)&&/^s[aAiIuUmyv]/.test(e)&&!(b.endsWith('r')&&0)) w('8.3.59',b,'z'+e.slice(1));
    if(/^[iIuUfFeEoO]/.test(e)&&/[a-z]*[iIeEoOuU]s[aAiIuUm]/.test(e)) w('8.3.59',b,e.replace(/([iIeEoOuU])s(?=[aAiIuUm])/,'$1z'));
    if(/[iu]s$/.test(b)&&isV(e[0])) w('8.3.59',cut(b)+'z',e);
    if(/[iuIU]ns$/.test(b)&&isV(e[0])){ w('8.3.24',cut(b,2)+'Ms',e); w('8.3.58',cut(b)+'z',e); } else if(/ns$/.test(b)&&isV(e[0])) w('8.3.24',cut(b,2)+'Ms',e);
    // n after r, ṛ or ṣ, across vowels, gutturals, labials, y, v, h
    { const s=t(), m=s.match(/^(.*[rfFz])([aAiIuUfFeEoOkKgGNpPbBmyvhM]*)n(?=[aAiIuUfFeEoOnmyv])/); if(m){ const p=m[1].length+m[2].length; if(p>=b.length-1){ const x=s.slice(0,p)+'R'+s.slice(p+1); w(m[2]?'8.4.2':'8.4.1',x.slice(0,b.length),x.slice(b.length)); } } }
    if(/s$/.test(t())){ const x=e?[b,cut(e)+'r']:[cut(b)+'r','']; w('8.2.66',x[0],x[1]); }
    if(/r$/.test(t())){ const x=e?[b,cut(e)+'H']:[cut(b)+'H','']; w('8.3.15',x[0],x[1]); }
    if(/d$/.test(t())||/g$/.test(t())){ if(d.may('8.4.56')){ const f=x=>cut(x)+({d:'t',g:'k'})[last(x)]; w('8.4.56',e?b:f(b),e?f(e):''); } }
  }
}
const decline=(b,g,c,n,o)=>K.all(d=>noun(d,b,g,c,n,o));
const api={noun,decline,can,OWN,ONLY,SUP,CASE}; if(node) module.exports=api; else root.PDNoun=api;
})(typeof self!=='undefined'?self:globalThis);

// Sandhi between words, and between an upasarga and a verb, with the rules that make it.
(function(root){
const node=typeof require!=='undefined'&&typeof module!=='undefined', T=node?require('./text.js'):root.PDText, K=node?require('./core.js'):root.PDCore;
const {isV,isC}=T, LONG={a:'A',i:'I',u:'U',f:'F'}, long=v=>LONG[v]||v, cut=(s,n=1)=>s.slice(0,-n), last=s=>s[s.length-1];
const GHOSH='gGNjJYqQRdDnbBmyrlvh', JAS={k:'g',c:'j',w:'q',t:'d',p:'b',K:'g',C:'j',W:'q',T:'d',P:'b',G:'g',J:'j',Q:'q',D:'d',B:'b'}, NAS={g:'N',j:'Y',q:'R',d:'n',b:'m'}, CAR={g:'k',j:'c',q:'w',d:'t',b:'p'};
const row=c=>['kKgGN','cCjJY','wWqQR','tTdDn','pPbBm'].find(r=>r.includes(c));
const R_FINAL=['punaH','prAtaH','antaH','svaH','ahaH','mAtaH','pitaH','BrAtaH','duhitaH','dvAH','gIH','DUH','pUH'];
const SAME={g:'The sound does not change.',te:'ధ్వని మారదు.'};
// The two words are d.T[0] and d.T[1]
function vowels(d){ let [a,b]=d.T; const x=last(a), y=b[0], w=(s,p,q,o)=>{ d.step(s,[p,q],o); a=p; b=q; };
  const one=(s,v,p,q)=>w(s,p,q,{g:`The two vowels become one, ${T.iast(v)}.`,te:`రెండు అచ్చులు కలిసి ${T.telugu(v)} అవుతాయి.`});
  if(long(x)===long(y)&&'aAiIuUfF'.includes(x)) return one('6.1.101',long(x),cut(a)+long(x),b.slice(1));
  if('aA'.includes(x)){ if('iIuU'.includes(y)){ const v='iI'.includes(y)?'e':'o'; return one('6.1.87',v,cut(a)+v,b.slice(1)); } if('fF'.includes(y)) return one('6.1.87','ar',cut(a)+'ar',b.slice(1)); const v='eE'.includes(y)?'E':'O'; return one('6.1.88',v,cut(a)+v,b.slice(1)); }
  if('iIuUfF'.includes(x)) return w('6.1.77',cut(a)+({i:'y',u:'v',f:'r'})[x.toLowerCase()],b);
  if('eo'.includes(x)&&y==='a') return w('6.1.109',a,'\''+b.slice(1),{g:'The a at the beginning is lost in the vowel before it.',te:'ముందటి అచ్చులో అకారం కలిసిపోతుంది.'});
  w('6.1.78',cut(a)+({e:'ay',o:'av',E:'Ay',O:'Av'})[x],b); if('eo'.includes(x)||d.may('8.3.19')) w('8.3.19',cut(a),b,{g:'The y or v at the end of the word is dropped, and the vowels then stay apart.',te:'పదం చివరి య్ లేదా వ్ లోపిస్తుంది, తర్వాత అచ్చులు కలవవు.'}); }
function visarga(d){ let [a,b]=d.T; const w=(s,p,q,o)=>{ d.step(s,[p,q],o); a=p; b=q; }, y=b[0];
  if(/s$/.test(a)) w('8.2.66',cut(a)+'r',b,{g:'The final s becomes ru, of which r remains.',te:'చివరి స్ స్థానంలో రు వస్తుంది, అందులో ర్ మిగులుతుంది.'}); const real=d.rfinal, v=a[a.length-2];
  if(!real&&v==='a'&&(y==='a'||GHOSH.includes(y))){ w(y==='a'?'6.1.113':'6.1.114',cut(a)+'u',b); w('6.1.87',cut(a,2)+'o',b,{g:'a and u become o.',te:'అ, ఉ కలిసి ఓ అవుతాయి.'}); if(y==='a') w('6.1.109',a,'\''+b.slice(1),{g:'The a at the beginning is lost in the o before it.',te:'ముందటి ఓ లో అకారం కలిసిపోతుంది.'}); return; }
  if(!real&&'aA'.includes(v)&&(isV(y)||GHOSH.includes(y))){ w('8.3.17',cut(a)+'y',b); w(isV(y)?'8.3.19':'8.3.22',cut(a),b); return; }
  if(y==='r'){ w('8.3.14',cut(a),b); if(LONG[last(a)]) w('6.3.111',cut(a)+LONG[last(a)],b); return; }
  if(isV(y)||GHOSH.includes(y)) return;
  w('8.3.15',cut(a)+'H',b); if('cCwWtT'.includes(y)&&!/^ts/.test(b)){ w('8.3.34',cut(a)+'s',b); if('cC'.includes(y)) w('8.4.40',cut(a)+'S',b); if('wW'.includes(y)) w('8.4.41',cut(a)+'z',b); }
  else if('Szs'.includes(y)&&!d.may('8.3.36')){ w('8.3.34',cut(a)+'s',b); if(y==='S') w('8.4.40',cut(a)+'S',b); if(y==='z') w('8.4.41',cut(a)+'z',b); } }
function nasal(d){ let [a,b]=d.T; const w=(s,p,q,o)=>{ d.step(s,[p,q],o); a=p; b=q; }, y=b[0];
  if(last(a)==='m'){ if(isV(y)) return; w('8.3.23',cut(a)+'M',b); const r=row(y); if(r&&!d.may('8.4.59')) w('8.4.58',cut(a)+r[4],b); return; }
  if(isV(y)){ if('aiuf'.includes(a[a.length-2])) w('8.3.32',a+'n',b); return; }
  if('cCwWtT'.includes(y)&&!/^ts/.test(b)){ w('8.3.7',cut(a)+'r',b); w('8.3.4',cut(a)+'Mr',b); w('8.3.15',cut(a)+'H',b); w('8.3.34',cut(a)+'s',b); if('cC'.includes(y)) w('8.4.40',cut(a)+'S',b); if('wW'.includes(y)) w('8.4.41',cut(a)+'z',b); return; }
  if(y==='S'){ w('8.4.40',cut(a)+'Y',b); if(d.may('8.4.63')) w('8.4.63',a,'C'+b.slice(1)); return; } if('jJ'.includes(y)) return w('8.4.40',cut(a)+'Y',b); if('qQ'.includes(y)) return w('8.4.41',cut(a)+'R',b); if(y==='l') w('8.4.60',cut(a)+'~l',b); }
function stop(d){ let [a,b]=d.T; const w=(s,p,q,o)=>{ d.step(s,[p,q],o); a=p; b=q; }, y=b[0]; if(JAS[last(a)]&&JAS[last(a)]!==last(a)) w('8.2.39',cut(a)+JAS[last(a)],b);
  if('NYRnm'.includes(y)&&d.may('8.4.45')) return w('8.4.45',cut(a)+NAS[last(a)],b);
  if(last(a)==='d'){ if('cCjJS'.includes(y)) w('8.4.40',cut(a)+'j',b); else if('wWqQ'.includes(y)) w('8.4.41',cut(a)+'q',b); else if(y==='l') return w('8.4.60',cut(a)+'l',b); }
  if(y==='h'&&d.may('8.4.62')) return w('8.4.62',a,({g:'G',j:'J',q:'Q',d:'D',b:'B'})[last(a)]+b.slice(1));
  if(isC(y)&&!GHOSH.includes(y)){ w('8.4.55',cut(a)+CAR[last(a)],b); if(y==='S'&&/^S[aAiIuUfFeEoOhyvrlm]/.test(b)&&d.may('8.4.63')) w('8.4.63',a,'C'+b.slice(1)); } }
const under=w=>R_FINAL.includes(w)?cut(w)+'r':/H$/.test(w)?cut(w)+'s':/M$/.test(w)?cut(w)+'m':w;
// Joins two words. dual: the first word is a dual in ī, ū or e, which stays apart
function run(d,a,b,dual){ const u=under(a); d.T=[u,b]; d.rfinal=/r$/.test(u); const y=b[0], x=last(u);
  if(dual&&/[IUe]$/.test(u)&&isV(y)){ d.step('1.1.11',null,{g:'A dual that ends in ī, ū or e is called pragṛhya.',te:'ఈ, ఊ, ఏ చివర ఉన్న ద్వివచనానికి ప్రగృహ్యం అని పేరు.'}); return d.step('6.1.125',null,{g:'A pragṛhya vowel stays as it is before a vowel.',te:'ప్రగృహ్యం అచ్చు ముందు మారదు.'}); }
  if((u==='sas'||u==='ezas')&&isC(y)) return d.step('6.1.132',[cut(u),b],{g:'The ending su of tad and etad is dropped before a consonant.',te:'హల్లు ముందు తద్, ఏతద్ ల సు లోపిస్తుంది.'});
  if(isV(x)){ if(isV(y)) vowels(d); else if(y==='C'&&('aiuf'.includes(x)||d.may('6.1.76'))){ d.step('aiuf'.includes(x)?'6.1.73':'6.1.76',[u+'t',b]); d.step('8.4.40',[u+'c',b]); } }
  else if('sr'.includes(x)) visarga(d); else if('mn'.includes(x)) nasal(d); else if(JAS[x]||CAR[x]) stop(d); }
function space([a,b],was){ if(b[0]==='\'') return a+b; const lost=isV(was[0])&&!isV(b[0]); return (isV(last(a))||'MH~'.includes(last(a)))&&!lost?a+' '+b:a+b; }
function join(a,b,dual){ const out=[]; for(const x of all2(d=>run(d,a,b,dual))){ const f=space(x.T,b); if(!out.some(o=>o.form===f)) out.push({form:f,steps:x.steps,note:/H$/.test(a)&&/r$/.test(under(a))?'The final ḥ of the first word stands for r.':''}); } return out; }
function all2(f){ const out=[],todo=[[]]; while(todo.length&&out.length<12){ const d=new K.Derivation(todo.shift()); f(d); todo.push(...d.open); out.push({T:d.T,steps:d.steps}); } return out; }
// An upasarga and a finished verb: as between words, but written as one word
function internal(d,up,w,R){ d.T=[up,w]; d.rfinal=true; const x=last(up), y=w[0], r=/r/.test(up);
  if(R&&r&&/^n/.test(R.r)&&R.r!=='nft'&&y==='n') d.step('8.4.14',[up,'R'+w.slice(1)]);
  if(R&&R.r==='sTA'&&/[iu]$/.test(up)&&/^[sa]/.test(w)){ if(/^sT/.test(w)){ d.step('8.3.65',[up,'z'+w.slice(1)]); d.step('8.4.41',[up,'zW'+w.slice(2)]); } }
  if(isV(x)&&isV(d.T[1][0])) vowels(d); else if('sr'.includes(x)){ if(/s$/.test(up)) d.rfinal=true; d.may=(m=>s=>s==='8.3.36'?true:m.call(d,s))(d.may); visarga(d); } else if(x==='m'){ if(!isV(y)) { d.step('8.3.23',['saM',d.T[1]]); } } else if(x==='d'||x==='t') stop(d); else if(isV(x)&&y==='C'){ d.step('6.1.73',[up+'t',w]); d.step('8.4.40',[up+'c',w]); }
  if(r&&d.T.length>1){ const j=d.T.join(''), m=j.match(/^(.*?)Ani$/); if(R&&/Ani$/.test(w)){ const h=d.T.join('').slice(0,-2); if(/r[aAiIuUfFeEoOkKgGNpPbBmyvhM]*$/.test(h)) d.step('8.4.16',[d.T[0],d.T[1].slice(0,-2)+'Ri']); } } }
const api={join,internal,under}; if(node) module.exports=api; else root.PDSandhi=api;
})(typeof self!=='undefined'?self:globalThis);

// Finite verbs and kṛdantas by the rules of Pāṇini, for the roots in roots.js.
(function(root){
const node=typeof require!=='undefined'&&typeof module!=='undefined', T=node?require('./text.js'):root.PDText, K=node?require('./core.js'):root.PDCore, N=node?require('./noun.js'):root.PDNoun, S=node?require('./sandhi.js'):root.PDSandhi;
const {isV,isC}=T, LONG={a:'A',i:'I',u:'U',f:'F'}, GUNA={i:'e',I:'e',u:'o',U:'o',f:'ar',F:'ar'}, VRD={a:'A',i:'E',I:'E',u:'O',U:'O',f:'Ar',F:'Ar'}, YAN={i:'y',I:'y',u:'v',U:'v',f:'r',F:'r'}, AY={e:'ay',o:'av',E:'Ay',O:'Av'};
const cut=(s,n=1)=>s.slice(0,-n), last=s=>s[s.length-1], light=r=>/[aiuf][^aAiIuUfFeEoO]$/.test(r);
const LA={law:['3.2.123','l[a~][w]','laṭ, present'],laN:['3.2.111','l[a~][N]','laṅ, imperfect'],low:['3.3.162','l[o~][w]','loṭ, imperative'],liN:['3.3.161','l[i~][N]','vidhiliṅ, optative'],luw:['3.3.15','l[u~][w]','luṭ, periphrastic future'],lfw:['3.3.13','l[f~][w]','lṛṭ, future'],lfN:['3.3.139','l[f~][N]','lṛṅ, conditional'],liw:['3.2.115','l[i~][w]','liṭ, perfect'],luN:['3.2.110','l[u~][N]','luṅ, aorist'],ASI:['3.3.173','l[i~][N]','āśīrliṅ, benedictive']};
const TIN={P:['ti[p]','tas','Ji','si[p]','Tas','Ta','mi[p]','vas','mas'],A:['ta','AtAm','Ja','TAs','ATAm','Dvam','i[w]','vahi','mahi[N]']};
const PER=[['1.4.108','Neither ‘you’ nor ‘I’ is the subject, so the third person is used.','యుష్మద్, అస్మద్ కర్తలు కాదు, కాబట్టి ప్రథమ పురుష.'],['1.4.105','The subject is ‘you’, so the second person is used.','యుష్మద్ ఉపపదం కాబట్టి మధ్యమ పురుష.'],['1.4.107','The subject is ‘I’, so the first person is used.','అస్మద్ ఉపపదం కాబట్టి ఉత్తమ పురుష.']];
const NUM=[['1.4.22','One is meant, so the singular is used.','ఒకటి కాబట్టి ఏకవచనం.'],['1.4.22','Two are meant, so the dual is used.','రెండు కాబట్టి ద్వివచనం.'],['1.4.21','Many are meant, so the plural is used.','అనేకం కాబట్టి బహువచనం.']];
const SIT={gam:['7.3.77','gaC'],yam:['7.3.77','yaC'],iz:['7.3.77','iC'],pA:['7.3.78','piba'],sTA:['7.3.78','tizWa'],GrA:['7.3.78','jiGra'],DmA:['7.3.78','Dama'],dfS:['7.3.78','paSya'],sad:['7.3.78','sIda'],jan:['7.3.79','jA'],jYA:['7.3.79','jA']};
const SAMP={vad:'ud',vas:'us',yaj:'ij',vah:'uh',vac:'uc',svap:'sup',grah:'gfh',praC:'pfC',vap:'up'}, ADANTA=['kaT','gaR','rac','sUc','spfh','mfg','kal','gavez','pAr','tIr','sUtr','citr','miSr','Cidr','daRq','arT','aNk'], MUC=['muc','sic','lip','lup','vid'];
const SAM8=['Sam','Bram','Sram','dam','tam','klam','mad'];
const FUT=['luw','lfw','lfN'], TWO=['han','brU','ad','duh','lih','dviz','vid','As','SI','stu','rud','svap','vac'], SLU={dA:['dadA','dad'],DA:['daDA','daD']};
const has=(R,p)=>R.p==='U'||R.p===p;
// Which lakāras this engine makes for a root: the present group is left out for some classes
const NEW=['liw','luN','ASI'];
const lakaras=(R,pr)=>Object.keys(LA).filter(l=>!(R.r==='as'&&(FUT.includes(l)||NEW.includes(l)))&&(NEW.includes(l)?!(l==='ASI'&&pr==='karmaRi'):(FUT.includes(l)?pr!=='karmaRi':(!R.x||pr==='karmaRi'||R.r==='as')&&!(R.r==='as'&&pr==='karmaRi'))));

function tools(d,R){ const t={S:(...a)=>d.step(...a), root:0,
  get r(){ return d.T[t.root]; }, get e(){ return d.T[d.T.length-1]; }, get v(){ return d.T[t.root+1]; },
  setR:(s,x,o)=>d.set(s,t.root,x,o), setE:(s,x,o)=>d.set(s,d.T.length-1,x,o), setV:(s,x,o)=>d.set(s,t.root+1,x,o),
  pair:(s,x,y)=>{ const q=[...d.T]; q[t.root]=x; q[t.root+1]=y; d.step(s,q); },
  // guṇa before a suffix without k or ṅ
  guna:()=>{ const r=t.r; if('iIuUfF'.includes(last(r))){ t.setR('7.3.84',cut(r)+GUNA[last(r)]); const x=last(t.r); if('eo'.includes(x)&&isV(t.v[0])) t.setR('6.1.78',cut(t.r)+AY[x]); } else if(/[iuf][^aAiIuUfFeEoO]$/.test(r)) t.setR('7.3.86',cut(r,2)+GUNA[r[r.length-2]]+last(r)); },
  vrddhi:()=>{ const r=t.r; if(isV(last(r))&&VRD[last(r)]&&last(r)!=='a'){ t.setR('7.2.115',cut(r)+VRD[last(r)]); if('EO'.includes(last(t.r))) t.setR('6.1.78',cut(t.r)+AY[last(t.r)]); } else if(/a[^aAiIuUfFeEoO]$/.test(r)) t.setR('7.2.116',cut(r,2)+'A'+last(r)); else t.guna(); },
  samp:s=>{ const r=(t.R||R).r; if(SAMP[r]&&t.r===r) t.setR(s,SAMP[r]); if(/^us$/.test(t.r)) t.setR('8.3.60','uz'); },
  // A consonant at the end of the root meets t, th, dh or s
  meet:()=>{ let a=t.r, b=t.v; const p=(s,x,y)=>{ t.pair(s,x,y); a=x; b=y; }; if(!/^[tTsD]/.test(b)||isV(last(a))) return ret();
    if(/[mn]$/.test(a)){ p('8.3.24',cut(a)+'M',b); if(b[0]!=='s') p('8.4.58',cut(a)+'n',b); return; }
    if(last(a)==='h'){ if(a[0]==='d') p('8.2.32',cut(a)+'G',b); else p('8.2.31',cut(a)+'Q',b); }
    else if(R.j&&/[jCS]$/.test(a)) p('8.2.36',cut(a)+'z',b); else if(/[cj]$/.test(a)) p('8.2.30',cut(a)+({c:'k',j:'g'})[last(a)],b);
    if(/[GQDB]$/.test(a)&&/^(s|Dv)/.test(b)&&/^[bgd]/.test(a)) p('8.2.37',({b:'B',g:'G',d:'D'})[a[0]]+a.slice(1),b);
    if(/s$/.test(a)&&b[0]==='s') p('7.4.49',cut(a)+'t',b);
    if(/[zQ]$/.test(a)&&b[0]==='s') p('8.2.41',cut(a)+'k',b);
    if(/[GQDB]$/.test(a)&&/^[tT]/.test(b)) p('8.2.40',a,'D'+b.slice(1));
    if(/z$/.test(a)&&/^[tT]/.test(b)) p('8.4.41',a,({t:'w',T:'W'})[b[0]]+b.slice(1)); if(/Q$/.test(a)&&b[0]==='D') p('8.4.41',a,'Q'+b.slice(1));
    if(/Q$/.test(a)&&b[0]==='Q'){ p('8.3.13',cut(a),b); if(/[aA]$/.test(a)&&R.r==='vah') p('6.3.112',cut(a)+'o',b); else if(LONG[last(a)]) p('6.3.111',cut(a)+LONG[last(a)],b); }
    if(/z$/.test(a)&&b[0]==='D') p('8.4.41',a,'Q'+b.slice(1)); if(/z$/.test(a)&&b[0]==='Q') p('8.4.53',cut(a)+'q',b); if(/[kpt]$/.test(a)&&b[0]==='D') p('8.4.53',cut(a)+({k:'g',p:'b',t:'d'})[last(a)],b);
    if(/[GDB]$/.test(a)&&b[0]==='D') p('8.4.53',cut(a)+({G:'g',D:'d',B:'b'})[last(a)],b);
    if(/[gGjdDbB]$/.test(a)&&/^[tTs]/.test(b)) p('8.4.55',cut(a)+({g:'k',G:'k',d:'t',D:'t',b:'p',B:'p'})[last(a)],b);
    ret(); },
  // s of a suffix after k, r or a vowel other than a
  shatva:()=>{ const q=[...d.T]; for(let i=1;i<q.length;i++) if(/^s[aAiIuUeEoOytvm]/.test(q[i])&&/[iIuUfFeEoOkr]$/.test(q[i-1])&&q[i-1]!==''){ q[i]='z'+q[i].slice(1); d.step('8.3.59',[...q]); } const j=q.findIndex((x,i)=>i&&/^[iI]s[aAiIuUeyvm]/.test(x)); if(j>0){ q[j]=q[j].replace('s','z'); d.step('8.3.59',q); } },
  it:(s,x)=>t.setV(s||'7.2.35',(x||'i')+t.v) };
  function ret(){ t.shatva(); } return t; }
const natva=(d,from)=>{ const s=d.T.join(''), m=s.slice(0).match(/^(.*[rfFz])([aAiIuUfFeEoOkKgGNpPbBmyvhM]*)n(?=[aAiIuUfFeEoOnmyv])/); if(!m) return; const p=m[1].length+m[2].length; if(p<from) return; let i=0,c=0; const q=[...d.T]; while(c+q[i].length<=p){ c+=q[i].length; i++; } q[i]=q[i].slice(0,p-c)+'R'+q[i].slice(p-c+1); d.step(m[2]?'8.4.2':'8.4.1',q); };
function visarga(d){ let i=d.T.length-1; const x=d.T[i]; if(/s$/.test(x)){ d.set('8.2.66',i,cut(x)+'r'); d.set('8.3.15',i,cut(x)+'H'); } else if(/er$/.test(x)) d.set('8.3.15',i,cut(x)+'H'); else if(/[gq]$/.test(x)){ if(d.may('8.4.56')) d.set('8.4.56',i,cut(x)+({g:'k',q:'w'})[last(x)]); } else if(/[td]$/.test(x)){ if(/t$/.test(x)) d.set('8.2.39',i,cut(x)+'d'); if(d.may('8.4.56')) d.set('8.4.56',i,cut(x)+'t'); } }
function begin(d,R){ d.step('1.3.1',[R.r],{g:`Start from √${T.iast(R.r)}, ‘${R.en}’. It is called dhātu.`,te:`${T.telugu(R.r)} తో మొదలు. దీనికి ధాతు అని పేరు.`}); if(/^E$|[E]$/.test(R.r)) d.kept=R.r; }
const causal=(d,t,R)=>{ d.affix(R.caus?'3.1.26':'3.1.25',1,'[R]i[c]',['1.3.7','1.3.3']); if(ADANTA.includes(R.r)&&!R.caus) d.step('6.4.48',null,{g:'This root ends in a that is dropped here, so its vowel does not change.',te:'ఈ ధాతువు చివర ఉన్న అ లోపిస్తుంది, కాబట్టి అచ్చు మారదు.'}); else causeStem(t,R); d.step('3.1.32',[d.T.join('')],{g:'Root and ṇic together are a root.',te:'ధాతువు, ణిచ్ కలిసి ధాతువు.'}); };
const MIT=['gam','jan','Sam','kram','yam','ram','Bram','Sram','dam','tam','klam','sKal'];
const nasalB=(t,R)=>{ const l=R.r[0]; t.setR(l==='l'?'7.1.64':'7.1.63',l+'anB'); t.setR('8.3.24',l+'aMB'); t.setR('8.4.58',l+'amB'); };
function causeStem(t,R){ if(!R.caus) return t.vrddhi(); if(/E$/.test(t.r)) t.setR('6.1.45',cut(t.r)+'A'); if(R.r==='pA') return t.setR('7.3.37','pAy'); if(/A$/.test(t.r)) return t.setR('7.3.36',t.r+'p'); if(['laB','raB'].includes(R.r)) return nasalB(t,R); if(R.r==='praC'){ t.setR('6.1.73','pratC'); return t.setR('8.4.40','pracC'); } t.vrddhi(); if(R.r==='han'){ t.setR('7.3.32','hAt'); return t.setR('7.3.54','GAt'); } if(MIT.includes(R.r)) t.setR('6.4.92',R.r); }
// Upasargas that turn a root to the ātmanepada
const TURN={sTA:['1.3.22',['sam','ava','pra','vi']],gam:['1.3.29',['sam']],viS:['1.3.17',['ni']],ji:['1.3.19',['vi','parA']],krI:['1.3.18',['pari','vi','ava']]};
const turns=(R,up)=>!R.caus&&up&&TURN[R.r]&&TURN[R.r][1].includes(up)?TURN[R.r][0]:'';
// Joins an upasarga before a finished word
function prefix(d,up,R){ if(!up) return; const w=d.T.join(''); d.step('1.4.59',[up,w],{g:`${T.iast(up)} is added before the verb as an upasarga.`,te:`${T.telugu(up)} అనే ఉపసర్గ ధాతువు ముందు చేరుతుంది.`}); S.internal(d,up,w,R); }

function verb(d,R,la,pr,pu,n,pa,up){ const t=tools(d,R), k=pu*3+n, pas=pr==='karmaRi', turn=turns(R,up), dy=la==='luN'&&!pas&&!R.caus&&DYUT.includes(R.r)&&d.may('1.3.91'), A=!dy&&(pas||pa==='A'||!!turn), L=LA[la]; begin(d,R); const own=R; if(R.g===10){ causal(d,t,R); R={...R,r:d.T[0]}; }
  const swap=(q,r,o)=>{ d.set(q,0,r); t.R=R={...R,r,...o}; };
  if(R.r==='brU'&&(pas||NEW.includes(la)||FUT.includes(la))) swap('2.4.53','vac',{S:true}); if(R.r==='ad'&&la==='luN') swap('2.4.37','Gas',{}); if(R.r==='han'&&!pas&&(la==='luN'||la==='ASI')) swap(la==='ASI'?'2.4.42':'2.4.43','vaD',{it:'s',L:false});
  d.affix(L[0],1,L[1],['1.3.2','1.3.3']); d.step('3.4.69',null,{g:`The l expresses the ${pas?'object':'agent'}.`,te:pas?'లకారం కర్మను చెబుతుంది.':'లకారం కర్తను చెబుతుంది.'}); d.step(PER[pu][0],null,{g:PER[pu][1],te:PER[pu][2]}); d.step(NUM[n][0],null,{g:NUM[n][1],te:NUM[n][2]});
  d.step(dy?'1.3.91':pas?'1.3.13':turn?turn:A?(R.caus?'1.3.74':R.p==='U'?'1.3.72':'1.3.12'):'1.3.78',null,{g:`The ending is ${A?'ātmanepada':'parasmaipada'}.`,te:A?'ప్రత్యయం ఆత్మనేపదం.':'ప్రత్యయం పరస్మైపదం.'});
  const raw=TIN[A?'A':'P'][k]; d.set('3.4.78',1,K.plain(raw)); if(raw.includes('[')){ d.set('1.3.3',1,raw); d.set('1.3.9',1,K.bare(raw)); }
  const pit=!A&&n===0, fut=FUT.includes(la), past=la==='laN'||la==='lfN'||la==='luN'; 
  if(NEW.includes(la)){ let th=false; if(la==='liw') perfect(d,t,R,own,A,pas,k); else if(la==='ASI') bless(d,t,R,A,k,own); else { th=aorist(d,t,R,own,A,pas,k); if(th===true) thematic(); aug(); }
    natva(d,d.T.slice(0,-1).join('').length-1); d.step('1.4.14',null,{g:'What ends in a sup or tiṅ suffix is a pada.',te:'సుప్ లేదా తిఙ్ చివర ఉన్నది పదం.'}); prefix(d,up,own); return visarga(d); }
  if(!fut) d.step('3.4.113',null,{name:[d.T[1],'sārvadhātuka','సార్వధాతుక']});
  // The sign between root and ending
  let them=true;
  const vik=(s,x,q)=>d.affix(s,1,x,q);
  if(la==='luw') vik('3.1.33','tAs',[]); else if(fut) vik('3.1.33','sya',[]); else if(pas) vik('3.1.67','ya[k]',['1.3.3']); else if([1,10].includes(R.g)) vik('3.1.68','[S]a[p]',['1.3.8','1.3.3']); else if(R.g===4) vik('3.1.69','[S]ya[n]',['1.3.8','1.3.3']); else if(R.g===6) vik('3.1.77','[S]a',['1.3.8']);
  else { them=false; if(R.g===2){ d.affix('3.1.68',1,'[S]a[p]',['1.3.8','1.3.3']); d.step('2.4.72',[d.T[0],d.T[2]]); } else if(R.r==='Sru'){ vik('3.1.74','[S]nu',['1.3.8']); d.set('3.1.74',0,'Sf',{g:'śru becomes śṛ.',te:'శ్రు స్థానంలో శృ వస్తుంది.'}); } else if(R.g===7){ const m=R.r.match(/^(.*[aiuf])(.)$/); d.step('3.1.78',[m[1]+'na'+m[2],...d.T.slice(1)],{g:'śnam is put after the last vowel of the root, and its ś and m are dropped.',te:'ధాతువు చివరి అచ్చు తర్వాత శ్నమ్ చేరుతుంది; దానిలో శ్, మ్ లోపిస్తాయి.'}); } else if(R.g===3){ d.affix('3.1.68',1,'[S]a[p]',['1.3.8','1.3.3']); d.step('2.4.75',[d.T[0],d.T[2]]); d.step('6.1.10',[R.r+R.r,d.T[1]]); if(R.r==='hu') d.step('7.4.62',['juhu',d.T[1]]); else if(R.r==='BI'){ d.step('7.4.59',['BiBI',d.T[1]]); d.step('8.4.54',['biBI',d.T[1]]); } else d.step('7.4.59',[R.r[0]+'a'+R.r,d.T[1]]); if(R.r[0]==='D') d.step('8.4.54',['daDA',d.T[1]]); } else if(R.g===5) vik('3.1.73','[S]nu',['1.3.8']); else if(R.g===8) vik('3.1.79','u',[]); else if(R.g===9) vik('3.1.81','[S]nA',['1.3.8']); }
  // Endings of the lakāra. x is the ending as it stands
  const E=(s,x)=>{ if(t.e!==x) t.setE(s,x); }, liN=la==='liN', opt=liN, tin=['laN','low'].includes(la), red=R.g===3;
  const jha=()=>{ if(t.e[0]==='J') red&&!fut&&!pas?t.setE('7.1.4','at'+t.e.slice(1)):t.setE('7.1.3','ant'+t.e.slice(1)); };
  if(A){
    if(liN){ if(k===2) E('3.4.105','ran'); if(k===6) E('3.4.106','a'); t.setE('3.4.102','sIy'+t.e); t.setE('7.2.79',t.e.slice(1)); if(/^Iy[^aAiI]/.test(t.e)) t.setE('6.1.66','I'+t.e.slice(2)); }
    else { if(them) jha(); else if(k===2) E('7.1.5','ata');
      if(!past){ if(k===3) E('3.4.80','se'); else E('3.4.79',t.e.replace(/(Am|am|a|i)$/,'e'));
        if(la==='low'){ if(pu===2){ E('3.4.93',t.e.replace(/e$/,'E')); E('3.4.92','A'+t.e); if(k===6) E('6.1.90','E'); } else if(k===3||k===5) E('3.4.91',k===3?'sva':'Dvam'); else E('3.4.90',t.e.replace(/e$/,'Am')); } }
    } }
  else { const ant=()=>{ if(k===2&&!(liN)) jha(); };
    if(liN){ if(k===2) E('3.4.108','us'); if([1,4,5,6].includes(k)) E('3.4.101',{1:'tAm',4:'tam',5:'ta',6:'am'}[k]); else if(k===0||k===3) E('3.4.100',cut(t.e)); else if(k>6) E('3.4.99',cut(t.e)); t.setE('3.4.103','yAs'+t.e); t.setE('7.2.79',t.e.replace('yAs','yA')); if(them){ t.setE('7.2.80',t.e.replace('yA','iy')); if(/^iy[^aAiIuU]/.test(t.e)) t.setE('6.1.66','i'+t.e.slice(2)); } else if(k===2) t.setE('6.1.96','yus'); else if(k===6) t.setE('6.1.101','yAm'); }
    else if(past){ if(k===2&&!fut&&(red||R.g===2&&R.r==='vid')) E('3.4.109','us'); if(k===2&&!fut&&R.r==='dviz'&&!d.may('3.4.112')) E('3.4.112','us'); if(k===2&&!fut&&R.g===2&&/A$/.test(R.r)&&d.may('3.4.111')){ E('3.4.111','us'); } ant(); if([1,4,5,6].includes(k)) E('3.4.101',{1:'tAm',4:'tam',5:'ta',6:'am'}[k]); else if([0,2,3].includes(k)&&/i$/.test(t.e)) E('3.4.100',cut(t.e)); else if(k>6) E('3.4.99',cut(t.e)); if(/nt$/.test(t.e)) t.setE('8.2.23',cut(t.e)); }
    else if(la==='low'){ ant(); if(k===0||k===2) E('3.4.86',cut(t.e)+'u'); else if([1,4,5].includes(k)) E('3.4.101',{1:'tAm',4:'tam',5:'ta'}[k]); else if(k===3) E('3.4.87','hi'); else { if(k===6) E('3.4.89','ni'); else E('3.4.99',cut(t.e)); E('3.4.92','A'+t.e); } }
    else ant(); }
  if(la==='luw') return luT(); if(fut) future(d,t,R); else if(pas) passive(d,t,R); else if(them) present(d,t,R); else athematic();
  if(them) thematic();
  t.shatva();
  aug();
  natva(d,(d.T[0]==='a'&&past?1:0)+own.r.length-1);
  d.step('1.4.14',null,{g:'What ends in a sup or tiṅ suffix is a pada.',te:'సుప్ లేదా తిఙ్ చివర ఉన్నది పదం.'}); prefix(d,up,own); visarga(d);

  function aug(){ if(past){ const x=d.T[0]; if(R.r==='i'&&x[0]==='y') d.step('6.4.72',['A'+x,...d.T.slice(1)]); else if(isV(x[0])){ d.step('6.4.72',['A',...d.T]); const y=({a:'A',A:'A',i:'E',I:'E',u:'O',U:'O',e:'E',f:'Ar'})[x[0]]+x.slice(1); d.step(R.r==='as'&&x[0]==='A'?'6.1.101':'6.1.90',[y,...d.T.slice(2)]); } else { d.step('6.4.71',['a',...d.T]); if(/^C/.test(x)){ d.step('6.1.73',['at',...d.T.slice(1)]); d.step('8.4.40',['ac',...d.T.slice(1)]); } } } }
  // The stem ends in a: it meets the ending
  function thematic(){ const c=t=>last(t), i=d.T.length-2; let s=d.T[i], e=t.e; const w=(q,x,y)=>{ const z=[...d.T]; z[i]=x; z[i+1]=y; d.step(q,z); s=x; e=y; };
    if(la==='low'&&k===3&&!A) return w('6.4.105',s,'');
    if(/^A[tT]/.test(e)&&A){ w('7.2.81',s,'iy'+e.slice(1)); w('6.1.66',s,e.replace('iy','i')); }
    if(/^[mv]/.test(e)) return w('7.3.101',cut(s)+'A',e);
    if(/^am$/.test(e)&&!A) return w('6.1.97',cut(s),e); if(/^(ant|an$|a$)/.test(e)||e==='e') return w('6.1.97',cut(s),e);
    if(/^[iI]/.test(e)) return w('6.1.87',cut(s),'e'+e.slice(1)); if(/^A/.test(e)) return w('6.1.101',cut(s),e); if(/^E/.test(e)) return w('6.1.88',cut(s),e); }
  // Roots of the second class that end in a consonant, and brū, śī and stu
  function two(){ let e=t.e, a=R.r; const r=a, hi=la==='low'&&k===3&&!A, weak=!(A?la==='low'&&pu===2:la==='low'?k===0||pu===2:pit&&!liN), W=(s,x,y=e)=>{ a=x; e=y; d.step(s,[x,y].filter(z=>z!=='')); }, V=()=>isV(e[0]), one=la==='laN'&&!A&&(k===0||k===3), av=()=>{ if(V()&&AY[last(a)]) W('6.1.78',cut(a)+AY[last(a)]); };
    if(r==='rud'||r==='svap'){ if(!weak) t.guna(); a=d.T[0]; if(one){ return d.may('7.3.98')?W('7.3.98',a,'I'+e):W('7.3.99',a,'a'+e); } if(!V()&&e[0]!=='y') W('7.2.76',a,'i'+e); return; }
    if(r==='SI'){ if(k===2&&!liN) W('7.1.6',a,'r'+e); W('7.4.21','Se'); return av(); }
    if(r==='As'){ if(e[0]==='D') W('8.2.25','A'); return; }
    if(r==='brU'){ if(la==='law'&&!A&&k<5&&!d.may('7.3.93')){ W('3.4.84','Ah',['a','atus','us','Ta','aTus'][k]); if(k===3){ W('8.2.35','AT'); W('8.4.55','At'); } return; } if(!weak){ if(!V()) W('7.3.93',a,'I'+e); W('7.3.84','bro'); return av(); } if(V()) W('6.4.77','bruv'); return; }
    if(r==='stu'){ if(!weak){ if(!V()){ if(d.may('7.3.89')) return W('7.3.89','stO'); W('7.3.95',a,'I'+e); } W('7.3.84','sto'); return av(); } if(V()) W('6.4.77','stuv'); return; }
    if(r==='han'){ if(hi) return W('6.4.36','ja'); if(one) return W('6.1.68',a,''); if(weak&&V()){ W('6.4.98','hn'); return W('7.3.54','Gn'); } if(weak&&/^[tTsD]/.test(e)) return W('6.4.37','ha'); return t.meet(); }
    if(r==='vid'&&la==='law'&&!d.may('7.3.86')){ W('3.4.83',a,['a','atus','us','Ta','aTus','a','a','va','ma'][k]); if(n===0) t.guna(); return t.meet(); }
    if(hi) W('6.4.101',a,'Di'); else if(!weak) t.guna(); a=d.T[0]; if(one&&r==='ad') return W('7.3.100',a,'a'+e); if(!one) return t.meet();
    W('6.1.68',a,''); const x=last(a); if(r==='duh'){ W('8.2.32','doG'); W('8.2.37','DoG'); W('8.2.39','Dog'); } else if(x==='h'){ W('8.2.31',cut(a)+'Q'); W('8.2.39',cut(a)+'q'); } else if(x==='z') W('8.2.39',cut(a)+'q'); else if(x==='c'){ W('8.2.30',cut(a)+'k'); W('8.2.39',cut(a)+'g'); } else if(k===3&&!d.may('8.2.75')){ W('8.2.75',cut(a)+'r'); } }
  // luṭ: tās with its own endings
  function luT(){ const i=()=>d.T.length-1, set=(s,x,e)=>{ d.step(s,[...d.T.slice(0,-2),x,e]); }; if(/E$/.test(R.r)) t.setR('6.1.45',cut(R.r)+'A'); iT(d,t,R); strongJoin(d,t,R); const pre=()=>d.T[d.T.length-2]; let e=t.e;
    if(pu===0){ set('2.4.85',pre(),['A','rO','ras'][n]); if(n===0){ set('6.4.143',cut(pre(),2),'A'); } else set('7.4.51',cut(pre()),t.e); }
    else if(A){ e=t.e; if(k===3) set('3.4.80',pre(),'se'); else set('3.4.79',pre(),e.replace(/(Am|am|a|i)$/,'e')); if(k===3) set('7.4.50',cut(pre()),'se'); if(k===5) set('8.2.25',cut(pre()),t.e); if(k===6) set('7.4.52',cut(pre())+'h','e'); }
    else if(k===3) set('7.4.50',cut(pre()),t.e);
    natva(d,own.r.length-1); d.step('1.4.14',null,{g:'What ends in a sup or tiṅ suffix is a pada.',te:'సుప్ లేదా తిఙ్ చివర ఉన్నది పదం.'}); prefix(d,up,own); visarga(d); }
  function athematic(){ const weak=!(A?la==='low'&&pu===2:la==='low'?k===0||pu===2:pit&&!liN); const w=(q,...z)=>d.step(q,z); if(weak&&!A&&!liN||A&&!(la==='low'&&pu===2)) d.step('1.2.4',null,{g:'This ending counts as if it had the marker ṅ.',te:'ఈ ప్రత్యయం ఙిత్ వంటిది.'});
    const hi=la==='low'&&k===3&&!A;
    if(R.g===5||R.g===8){ let [a,v,e]=d.T;
      if(R.r==='kf'){ w('7.3.84','kar',v,e); a='kar'; if(weak||hi||liN){ w('6.4.110','kur',v,e); a='kur'; } }
      if(hi){ if(/[^aAiIuUfFeEoO]$/.test(a)&&R.g===5) return; w('6.4.106',a,v,''); return; }
      if(!weak){ w('7.3.84',a,cut(v)+'o',e); if(isV(e[0])) w('6.1.78',a,cut(v)+'av',e); return; }
      if(R.r==='kf'&&!A&&liN) return w('6.4.109',a,'',e); if(/^[mv]/.test(e)){ if(R.r==='kf') return w('6.4.108',a,'',e); if((R.g===8||isV(last(a)))&&d.may('6.4.107')) w('6.4.107',a,cut(v),e); return; }
      if(isV(e[0])||(liN&&A)){ if(R.g===5&&!isV(last(a))) w('6.4.77',a,cut(v)+'uv',e); else w(R.g===5?'6.4.87':'6.1.77',a,cut(v)+'v',e); } return; }
    if(R.g===9){ let [a,v,e]=d.T; const samp=()=>{ if(a==='grah'){ w('6.1.16','gfh',v,e); a='gfh'; } if(a==='pU'||a==='lU'){ w('7.3.80',cut(a)+'u',v,e); a=cut(a)+'u'; } if(a==='jYA'){ w('7.3.79','jA',v,e); a='jA'; } }; samp();
      if(hi&&!isV(last(a))){ w('3.1.83',a,'Ana',e); return w('6.4.105',a,'Ana',''); }
      if(!weak){ if(/^A/.test(e)) w('6.1.101',a,'n',e); else if(e==='am') w('6.1.101',a,'n','Am'); else if(e==='E') w('6.1.88',a,'n',e); return; } if(e==='am') return w('6.1.101',a,'n','Am'); if(isV(e[0])) return w('6.4.112',a,'n',e); return w('6.4.113',a,'nI',e); }
    if(R.g===2&&TWO.includes(R.r)) return two();
    if(R.g===3&&!SLU[R.r]){ let e=t.e, a=d.T[0]; const W=(s,x,y=e)=>{ a=x; e=y; w(s,x,y); }, us=e==='us'&&!liN; if(us||!weak&&!hi){ W(us?'7.3.83':'7.3.84',cut(a)+GUNA[last(a)]); if(isV(e[0])) W('6.1.78',cut(a)+AY[last(a)]); return; }
      if(hi&&R.r==='hu') return W('6.4.101',a,'Di'); if(isV(e[0])) return W(R.r==='hu'?'6.4.87':'6.4.82',cut(a)+(R.r==='hu'?'v':'y')); if(R.r==='BI'&&!d.may('6.4.113')) W('6.4.115','biBi'); return; }
    if(R.g===3){ let e=t.e; const [S1,W1]=SLU[R.r], j=(a,b)=>{ if(/^[tTsD]/.test(b)&&a==='daD'){ w('8.2.38','DaD',b); a='DaD'; if(/^[tTs]/.test(b)||b[0]==='D'){} } if(b[0]==='D'){ w('8.4.53',cut(a)+'d',b); } else if(/^[tTs]/.test(b)) w('8.4.55',cut(a)+'t',b); };
      if(hi){ w('6.4.119',cut(R.r)+'e',e); return; } if(e==='us'){ if(liN) { w('6.4.112',W1,e); return; } return w('6.4.112',W1,e); }
      if(!weak){ if(/^A/.test(e)||e==='am') w('6.1.101',cut(S1),'A'+e.slice(1)); else if(e[0]==='E') w('6.1.88',cut(S1),e); return; }
      w('6.4.112',W1,e); return j(W1,e); }
    if(R.g===7){ let a=d.T[0], e=t.e; if(hi&&/[^aAiIuUfFeEoOnmyrlvh]$/.test(a)) { w('6.4.101',a,'Di'); e='Di'; }
      if(weak||hi){ a=a.replace(/na(.)$/,'n$1'); w('6.4.111',a,e); }
      if(e.length===1&&!isV(e)){ const l=last(a), x=/[jc]/.test(l)?'k':'t'; w('6.1.68',a,''); a=cut(a)+({k:'g',t:'d'})[x]; w(x==='k'?'8.2.30':'8.2.39',a,''); if(k===3&&x==='t'&&d.may('8.2.75')){ w('8.2.75',cut(a)+'r',''); w('8.3.15',cut(a)+'H',''); return; } return; }
      t.meet(); a=d.T[0]; e=d.T[1]; const m=a.match(/^(.*)n([^aAiIuUfFeEoO])$/); if(m){ w('8.3.24',m[1]+'M'+m[2],e); w('8.4.58',m[1]+({k:'N',g:'N',K:'N',G:'N',c:'Y',j:'Y',t:'n',d:'n',D:'n',T:'n'})[m[2]]+m[2],e); const y=d.T[0]; if(/n[tTdD]$/.test(y)&&/^[tTdD]/.test(e)&&d.may('8.4.65')) w('8.4.65',cut(y),e); } return; }
    if(R.r==='as'){ let e=t.e; if(la==='low'&&k===3){ w('6.4.119','e',e); w('6.4.101','e','Di'); return; }
      if(la==='laN'){ if(k===0||k===3) w('7.3.96','as','I'+e); return; } if(la!=='law'?weak:weak){ w('6.4.111','s',e); return; } if(la==='law'&&k===3) w('7.4.50','a',e); return; }
    if(R.r==='i'){ let e=t.e; if(!weak){ w('7.3.84','e',e); if(isV(e[0])) w('6.1.78','ay',e); if(/^s./.test(e)) w('8.3.59','e','z'+e.slice(1)); return; } if(isV(e[0])&&!(la==='laN'&&k===6)) w('6.4.81','y',e); else if(k===6&&la==='laN'){ w('7.3.84','e',e); w('6.1.78','ay',e); } return; }
    // roots in ā
    const e=t.e; if(e==='us') return w('6.1.96',cut(d.T[0]),e); if(isV(e[0])&&e[0]!=='A') return w('6.1.101',cut(d.T[0]),'A'+e.slice(1)); if(e[0]==='A') w('6.1.101',cut(d.T[0]),e); }
}
function present(d,t,R){ const r=R.r, s=SIT[r]; if(r==='kram') return t.setR('7.3.76','krAm'); if(s){ t.setR(s[0],s[1]); if(/a$/.test(s[1])) { t.pair('6.1.97',cut(s[1]),t.v); return; } if(/C$/.test(s[1])){ t.setR('6.1.73',cut(s[1])+'tC'); t.setR('8.4.40',cut(s[1])+'cC'); } return; }
  if(/E$/.test(r)){ t.setR('6.1.78',cut(r)+'Ay'); return; }
  if([1,10].includes(R.g)) t.guna(); else { d.step('1.2.4',null,{g:'The suffix counts as if it had the marker ṅ, so there is no guṇa (1.1.5).',te:'ఈ ప్రత్యయం ఙిత్ వంటిది, కాబట్టి గుణం రాదు (1.1.5).'}); if(MUC.includes(r)&&R.g===6){ const m=r.match(/^(.*[aiuf])(.)$/); t.setR('7.1.59',m[1]+'n'+m[2]); t.setR('8.3.24',m[1]+'M'+m[2]); t.setR('8.4.58',m[1]+({c:'Y',p:'m',d:'n'})[m[2]]+m[2]); } if(r==='praC'){ t.samp('6.1.16'); t.setR('6.1.73','pftC'); t.setR('8.4.40','pfcC'); } if(SAM8.includes(r)&&R.g===4) t.setR('7.3.74',cut(r,2)+'A'+last(r)); } }
const dropN=(t,R)=>{ if(R.U) t.setR('6.4.24',cut(t.r,2)+last(t.r)); };
function passive(d,t,R){ const r=R.r; if(r==='SI') return t.setR('7.4.22','Say'); if(R.g!==10) dropN(t,R); if(R.g===10){ t.setR('6.4.51',cut(t.r)); return; } t.samp('6.1.15'.replace('6.1.15',r==='grah'||r==='praC'?'6.1.16':'6.1.15')); if(t.r==='pfC'){ t.setR('6.1.73','pftC'); t.setR('8.4.40','pfcC'); return; }
  if(/E$/.test(r)) t.setR('6.1.45',cut(r)+'A'); if(R.I||r==='sTA') { t.setR('6.4.66',cut(t.r)+'I'); return; } if(/f$/.test(r)){ t.setR(r==='smf'?'7.4.29':'7.4.28',r==='smf'?'smar':cut(r)+'ri'); return; } if(/[iu]$/.test(t.r)) t.setR('7.4.25',cut(t.r)+LONG[last(t.r)]); if(r==='jan'||r==='tan') if(d.may(r==='jan'?'6.4.43':'6.4.44')) t.setR(r==='jan'?'6.4.43':'6.4.44',cut(r,2)+'A'); }
function iT(d,t,R,kit){ if(R.g===10) return t.it(); if(R.r==='gam'&&t.v[0]==='s') return t.it('7.2.58'); if(R.r==='han'&&t.v[0]==='s') return t.it('7.2.70'); if(/f$/.test(R.r)&&t.v[0]==='s') return t.it('7.2.70'); if(['iz','luB'].includes(R.r)&&t.v[0]==='t') { if(d.may('7.2.48')) return t.it('7.2.48'); return no(); } if(R.r==='grah'){ t.it(); return t.setV('7.2.37','I'+t.v.slice(1)); } if(R.it==='a') return no(); return t.it(); function no(){ d.step(isV(last(R.r))||1?'7.2.10':'',null,{g:'The root does not let i come before this suffix.',te:'ఈ ధాతువు తర్వాత ఇట్ రాదు.'}); } }
function strongJoin(d,t,R){ if(R.am&&!isV(t.v[0])){ t.setR('6.1.58',R.r.replace('f','fa')); t.setR('6.1.77',R.r.replace('f','ra')); } else t.guna(); if(/^i/.test(t.v)&&/[eo]$/.test(t.r)) t.setR('6.1.78',cut(t.r)+AY[last(t.r)]); t.meet(); }
function future(d,t,R){ if(/E$/.test(R.r)) t.setR('6.1.45',cut(R.r)+'A'); iT(d,t,R); strongJoin(d,t,R); }

/* liṭ, luṅ and āśīrliṅ */
const SH=['stu','snA','sad','svad','sev','sic','su','siD','svap','smi'], KRADI=['stu','kf','sf','Bf','dru','sru','Sru'], GHU=['dA','DA'];
const MARK_F=['krIq','sev','lok','loc','bAD','SlAG','yAc','kAS','rAj','vep','KAd','Kel','cezw'], SHORT2=['BAz','dIp','jIv','mIl','pIq'];
const PUS=['puz','Suz','tuz','duz','kruD','kzuD','SuD','siD','Sam','dam','tam','Sram','Bram','klam','mad','kup','lup','luB','gfD','tfz','hfz'], LDIT=['Gas','gam','sad','Sak','Ap','muc','lup','pat'], DYUT=['dyut','ruc','SuB','kzuB','sraMs','DvaMs','BraMS','vft','vfD'], IRIT=['rud','Cid','Bid','ruD','yuj','dfS'], KSA=['duh','lih','dviz','diS','viS','kruS','Sliz','ruh'];
const heavy=r=>/^[iIuUfFeEoO]/.test(r)&&(/^[IUFeEoO]/.test(r)||/^.[^aAiIuUfFeEoO]{2}/.test(r)), VC='aAiIuUfFeEoO';
const long1=x=>LONG[x]||x, shortV={A:'a',I:'i',U:'u',F:'f',e:'i',E:'i',o:'u',O:'u'};
// The reduplicated syllable. x is the root as it is doubled; w writes a step
function double(x,w,rest,o={}){ let m=x.match(/^([^aAiIuUfFeEoO]*)([aAiIuUfFeEoO])(.*)$/), [,c,v]=m, h=x; const s=(q,y)=>{ if(y!==h){ h=y; w(q,h+rest); } };
  w(o.s||'6.1.8',x+rest); const c1=/^[Szs][kKwWtTpP]/.test(c)?c[1]:c[0]||''; if(shortV[v]){ s('7.4.59',c+shortV[v]+m[3]); v=shortV[v]; } if(v==='f'){ s('7.4.66',c+'ar'+m[3]); v='a'; } s(c1!==c[0]&&c1?'7.4.61':'7.4.60',c1+v);
  const k={k:'c',K:'C',g:'j',G:'J',h:'J'}[c1]; if(k) s('7.4.62',k+v); const y={C:'c',J:'j',W:'w',Q:'q',T:'t',D:'d',P:'p',B:'b'}[h[0]]; if(y) s('8.4.54',y+h.slice(1)); return h; }
function lit(d,R,A,k,pre,own){ let r=R.r, a=r, e=A?['e','Ate','ire','se','ATe','Dve','e','vahe','mahe'][k]:['a','atus','us','Ta','aTus','a','a','va','ma'][k]; const w=(s,x,y=e,o)=>{ a=x; e=y; d.step(s,[...pre,x,y].filter(z=>z!==''),o); }, info=(s,g,te)=>d.step(s,null,{g,te});
  w(A?(k===0||k===2?'3.4.81':k===3?'3.4.80':'3.4.79'):'3.4.82',a,e); const sg=!A&&k%3===0, thal=!A&&k===3, nal=!A&&(k===0||k===6), clu=/[^aAiIuUfFeEoO]{2}$/.test(r), kit=!sg&&!clu;
  if(/E$/.test(r)){ w('6.1.45',cut(r)+'A'); r=a; } if(kit) info('1.2.5','This ending counts as if it had the marker k.','ఈ ప్రత్యయం కిత్ వంటిది.');
  const S0=SAMP[r]&&r!=='grah'&&r!=='praC'?SAMP[r]:'', vowelEnd=isV(last(r)), aniT=R.it==='a'&&r!=='ad';
  // i before the ending
  let it=false; const cons=!isV(e[0]); if(cons){ if(KRADI.includes(r)) info('7.2.13','After kṛ, sṛ, bhṛ, vṛ, stu, dru, sru and śru, liṭ does not take i.','కృ మొదలైన ధాతువుల తర్వాత లిట్ కు ఇట్ రాదు.'); else if(thal&&aniT&&/f$/.test(r)) info('7.2.61','This root does not take i before thal.','ఈ ధాతువు తర్వాత థల్ కు ఇట్ రాదు.'); else if(thal&&aniT&&(vowelEnd||/a[^aAiIuUfFeEoO]+$/.test(r)||R.am)){ if(d.may(R.am?'7.2.65':'7.2.63')) it=true; else info(R.am?'7.2.65':vowelEnd?'7.2.61':'7.2.62','This root need not take i before thal.','ఈ ధాతువు తర్వాత థల్ కు ఇట్ రాకపోవచ్చు.'); } else it=true; if(it) w('7.2.35',a,'i'+e); }
  const V=()=>isV(e[0]), sh=()=>{ const m=a.match(/^([^aAiIuUfFeEoO]*[iu])s(.*)$/); if(m&&SH.includes(R.r)) w('8.3.59',m[1]+'z'+m[2].replace(/^T/,'W').replace(/^t/,'w')); };
  // the special doublings
  if(r==='BU'){ if(V()) w('6.4.88','BUv'); double('BU',(s,x)=>w(s,x),a); w('7.4.73','ba'+a.slice(2)); if(!V()) return; return fin(); }
  if(r==='i'){ if(sg){ const x=nal&&(k===0||d.may('7.1.91'))?'E':'e'; w('6.1.8','ii'); w(x==='E'?'7.2.115':'7.3.84','i'+x); if(V()) w('6.1.78','i'+(x==='E'?'Ay':'ay')); w('6.4.78','iy'+a.slice(1)); return fin(); } w('6.4.81','y'); w('6.1.8','iy'); w('7.4.69','Iy'); return fin(); }
  if(/^a/.test(r)){ w('6.1.8',r+r); w('7.4.60','a'+r); w('7.4.70','A'+r); if(/^a[^aAiIuUfFeEoO]{2}/.test(r)) w('7.4.71','An'+r); else w('6.1.101','A'+r.slice(1)); return fin(); }
  if(/^A/.test(r)){ w('6.1.8',r+r); w('7.4.60','A'+r); w('7.4.59','a'+r); w('6.1.101',r); return fin(); }
  if(/^[iu]/.test(r)){ w('6.1.8',r+r); w('7.4.60',r[0]+r); if(sg){ w('7.3.86',r[0]+GUNA[r[0]]+r.slice(1)); w('6.4.78',r[0]+YAN[r[0]]+a.slice(1)); } else w('6.1.101',long1(r[0])+r.slice(1)); return fin(); }
  if(S0){ if(kit){ w(r==='vad'||S0?'6.1.15':'6.1.16',S0); if(r==='svap'){ double('sup',(s,x)=>w(s,x),'sup'); sh(); return fin(); } w('6.1.8',S0+S0); w('7.4.60',S0[0]+S0); w('6.1.101',long1(S0[0])+S0.slice(1)); if(r==='vas') w('8.3.60','Uz'); return fin(); }
    double(r,(s,x)=>w(s,x),r); w('6.1.17',S0.replace(/[^aAiIuUfFeEoO]$/,'')+r); if(r==='svap') sh(); return strong(a.slice(-r.length)); }
  // e for a, without the doubled syllable
  const etva=/^[^aAiIuUfFeEoO]a[^aAiIuUfFeEoO]$/.test(r)&&!/^[kKgGhvCJWQTDPB]/.test(r)&&r!=='jan'||['Baj','Pal'].includes(r), opt=['Bram','rAj'].includes(r);
  const lop=kit&&['gam','jan','han'].includes(r);
  double(r,(s,x)=>w(s,x),r); if(r==='dyut') w('7.4.67','di'+r); if(r==='vyaT') w('7.4.68','vi'+r); sh();
  if((etva||opt)&&(kit||thal&&it)&&(!opt||d.may(r==='rAj'?'6.4.125':'6.4.124'))){ w(['Baj','Pal'].includes(r)?'6.4.122':opt?r==='rAj'?'6.4.125':'6.4.124':kit?'6.4.120':'6.4.121',r.replace(/[aA]/,'e')); return fin(); }
  if(R.r[0]==='C'){ w('6.1.73',a.replace('C','tC')); w('8.4.40',a.replace('tC','cC')); }
  if(r==='ji'||r==='hi'||r==='ci'&&d.may('7.3.58')) w(r==='ji'?'7.3.57':r==='ci'?'7.3.58':'7.3.56',({ji:'jigi',hi:'jiGi',ci:'ciki'})[r]);
  const L=a.length-r.length, h=a.slice(0,L);
  if(lop){ w('6.4.98',h+({gam:'gm',jan:'jn',han:'hn'})[r]); if(r==='han') w('7.3.55',h+'Gn'); if(r==='jan') w('8.4.40',h+'jY'); return fin(); }
  if(r==='han') w('7.3.55',h+'Gan');
  if(!kit&&!clu||sg) return strong(a.slice(L)); if(!vowelEnd){ if(r==='grah') w('6.1.16',h+'gfh'); return fin(); }
  if(/A$/.test(a)){ if(V()) w('6.4.64',cut(a)); return fin(); } if(!V()) return fin();
  const l=last(a), two=/[^aAiIuUfFeEoO]{2}.$/.test(a.slice(L-0))&&/^[^aAiIuUfFeEoO]{2}/.test(r); if(l==='f'){ if(/^[^aAiIuUfFeEoO]{2}/.test(r)) w('7.4.10',cut(a)+'ar'); else w('6.1.77',cut(a)+'r'); } else if('iI'.includes(l)&&!two) w('6.4.82',cut(a)+'y'); else w('6.4.77',cut(a)+('iI'.includes(l)?'iy':'uv')); fin();
  function strong(b){ const h=a.slice(0,a.length-b.length), p=(s,x)=>w(s,h+x); if(/A$/.test(b)){ if(nal){ w('7.1.34',a,'O'); return w('6.1.88',cut(a),'O'); } if(it) w('6.4.64',cut(a)); return fin(); }
    const v=nal&&r!=='praC'&&(isV(last(b))||/a[^aAiIuUfFeEoO]$/.test(b))&&(k===0||d.may('7.1.91')); if(R.am&&thal&&!it){ p('6.1.58',b.replace('f','fa')); p('6.1.77',b.replace('f','ra')); }
    else if(isV(last(b))){ const g=(v?VRD:GUNA)[last(b)]; p(v?'7.2.115':'7.3.84',cut(b)+g); if(V()&&AY[last(g)]) p('6.1.78',cut(b)+AY[g]); } else if(v) p('7.2.116',cut(b,2)+'A'+last(b)); else if(/[iuf][^aAiIuUfFeEoO]$/.test(b)) p('7.3.86',cut(b,2)+GUNA[b[b.length-2]]+last(b)); fin(); }
  function fin(){ if(/pr[a]C$/.test(a)&&V()){ w('6.1.73',cut(a)+'tC'); w('8.4.40',cut(a,2)+'cC'); }
    if(pre.length===0){ const t=tools(d,R); if(!V()&&!isV(last(a))) t.meet(); else if(/^i?[sD]/.test(e)||e[0]==='s') t.shatva(); a=d.T[0]; e=d.T[1]; } else if(/^s/.test(e)) w('8.3.59',a,'z'+e.slice(1));
    if(/^Dv/.test(e)&&/[iIuUfFeEoO]$/.test(a)) w('8.3.78',a,'Q'+e.slice(1)); if(/^iDv/.test(e)&&/[iIuUfFeEoOyrlvh]$/.test(a)&&d.may('8.3.79')) w('8.3.79',a,'iQ'+e.slice(2)); } }
function perfect(d,t,R,own,A,pas,k){ const am=R.g===10?'3.1.35':['day','As'].includes(R.r)?'3.1.37':heavy(R.r)?'3.1.36':''; d.step('3.4.115',null,{name:[t.e,'ārdhadhātuka','ఆర్ధధాతుక']}); if(!am) return lit(d,R,A,k,[],own);
  d.step(am,[d.T[0],'Am',d.T[1]]); if(R.g===10){ t.setR('7.3.84',cut(t.r)+'e'); t.setR('6.1.78',cut(t.r)+'ay'); } const x=d.T[0]+'Am'; d.step('2.4.81',[x]); const kf=pas||d.may('3.1.40'), as=!kf&&d.may('2.4.52');
  const r=kf?'kf':as?'as':'BU'; d.step('3.1.40',[x,r],{g:`The perfect of ${r==='kf'?'kṛ':r==='as'?'as':'bhū'} is added.`,te:`${T.telugu(r)} ధాతువు లిట్ రూపం చేరుతుంది.`}); if(as){ const e=['a','atus','us','iTa','aTus','a','a','iva','ima'][k]; d.step('3.4.82',[x,'as',e]); d.step('6.1.8',[x,'asas',e]); d.step('7.4.60',[x,'aas',e]); d.step('7.4.70',[x,'Aas',e]); d.step('6.1.101',[x,'As',e]); d.step('6.1.101',[x+'As',e]); } else { lit(d,{r,it:r==='kf'?'a':'s',g:1},r==='kf'&&A,k,[x],own); d.step('8.3.23',[cut(x)+'M',...d.T.slice(1)]); if(d.may('8.4.59')) d.step('8.4.58',[cut(x)+(r==='kf'?'Y':'m'),...d.T.slice(1)]); } }
// āśīrliṅ
function bless(d,t,R,A,k,own){ d.step('3.4.116',null,{name:[t.e,'ārdhadhātuka','ఆర్ధధాతుక']}); const r=R.r;
  if(!A){ const e=['yAt','yAstAm','yAsus','yAs','yAstam','yAsta','yAsam','yAsva','yAsma'][k], b=k===2?'us':['t','tAm','','s','tam','ta','am','va','ma'][k]; if(k===2) t.setE('3.4.108','us'); else if([1,4,5,6].includes(k)) t.setE('3.4.101',b); else t.setE(k>6?'3.4.99':'3.4.100',b); t.setE('3.4.103','yAs'+b); if(k===0||k===3) t.setE('8.2.29',e); d.step('3.4.104',null,{g:'Here yāsuṭ has the marker k, so there is no guṇa.',te:'ఇక్కడ యాసుట్ కిత్, కాబట్టి గుణం రాదు.'});
    if(/[AE]$/.test(r)&&R.g!==10){ if(/E$/.test(r)) t.setR('6.1.45',cut(r)+'A'); const x=t.r; if(R.I||['sTA','gE'].includes(r)) return t.setR('6.4.67',cut(x)+'e'); if(/^[^aAiIuUfFeEoO]{2}/.test(r)&&d.may('6.4.68')) t.setR('6.4.68',cut(x)+'e'); return; }
    if(r==='smf') return t.setR('7.4.29','smar'); if(r==='i') return t.setR('7.4.25','I'); passive(d,t,R.r==='jan'||R.r==='tan'?{...R,r:R.r+' '}:R); return; }
  if(k===2) t.setE('3.4.105','ran'); if(k===6) t.setE('3.4.106','a'); t.setE('3.4.102','sIy'+t.e); if([0,1,3,4].includes(k)) t.setE('3.4.107',({0:'sIysta',1:'sIyAstAm',3:'sIysTAs',4:'sIyAsTAm'})[k]); if(/^sIy[^aAiI]/.test(t.e)) t.setE('6.1.66','sI'+t.e.slice(3));
  if(/E$/.test(r)) t.setR('6.1.45',cut(r)+'A'); if(R.it!=='a') iT(d,t,R); else d.step('7.2.10',null,{g:'The root does not let i come before this suffix.',te:'ఈ ధాతువు తర్వాత ఇట్ రాదు.'}); const no=(s)=>d.step(s,null,{g:'Here the suffix counts as marked with k, so there is no guṇa.',te:'ఇక్కడ ప్రత్యయం కిత్ వంటిది, కాబట్టి గుణం రాదు.'});
  if(R.it==='a'&&/f$/.test(r)&&!/^[^aAiIuUfFeEoO]{2}/.test(r)) no('1.2.12'); else if(R.it==='a'&&/[iuf][^aAiIuUfFeEoO]$/.test(r)){ no('1.2.11'); t.meet(); } else strongJoin(d,t,R); t.shatva(); const i=t.e; if(/Is[tT]/.test(i)){ t.setE('8.3.59',i.replace(/Is([tT])/,'Iz$1')); t.setE('8.4.41',t.e.replace('Izt','Izw').replace('IzT','IzW')); } if(k===5&&/[iIuUfeEoO]$/.test(t.r)&&/^[sz]IDv/.test(t.e)) t.setE('8.3.78',t.e.replace('D','Q')); if(k===5&&/^i[sz]IDv/.test(t.e)&&/[iIuUfFeEoOyrlvh]$/.test(t.r)&&d.may('8.3.79')) t.setE('8.3.79',t.e.replace('D','Q')); }
// luṅ. Gives true when the stem ends in a and meets the ending like the imperfect
function aorist(d,t,R,own,A,pas,k,pa){ let r=R.r, e=t.e; const w=(s,...z)=>{ d.step(s,z); e=z[z.length-1]; };
  const P1=()=>{ if([1,4,5,6].includes(k)) t.setE('3.4.101',{1:'tAm',4:'tam',5:'ta',6:'am'}[k]); else if(k===0||k===3) t.setE('3.4.100',cut(t.e)); else if(k>6) t.setE('3.4.99',cut(t.e)); }, them=()=>{ if(k===2) t.setE('7.1.3','ant'+t.e.slice(1)); if(!A){ if(k===2){ t.setE('3.4.100','ant'); t.setE('8.2.23','an'); } else P1(); } };
  const no=(s,g,te)=>d.step(s,null,{g:g||'Here the suffix counts as marked with k, so there is no guṇa.',te:te||'ఇక్కడ ప్రత్యయం కిత్ వంటిది, కాబట్టి గుణం రాదు.'}), sign=(s,x)=>{ d.step('3.1.43',[d.T[0],'cli',t.e]); d.step(s,[d.T[0],x,t.e]); };
  if(r==='i'){ t.setR('2.4.45','gA'); r='gA'; } if(/E$/.test(r)&&R.g!==10){ t.setR('6.1.45',cut(r)+'A'); r=t.r; }
  // ciṇ
  if(k===0&&(pas||A&&(r==='pad'||['buD','jan','dIp'].includes(r)&&R.g===4&&d.may('3.1.61')))){ sign(pas?'3.1.66':r==='pad'?'3.1.60':'3.1.61','i'); d.step('6.4.104',[d.T[0],'i']);
    cin(); return false; }
  if(pas&&k>0&&(isV(last(r))||['grah','dfS','han'].includes(r))&&(r==='han'||d.may('6.4.62'))){ sign('3.1.44','s'); if(k===2) t.setE('7.1.5','ata'); d.step('6.4.62',[t.r,'is',t.e],{g:'In the passive this suffix may take i and act like ciṇ.',te:'కర్మణి లో ఈ ప్రత్యయం ఇట్ తీసుకుని చిణ్ లా పని చేయవచ్చు.'}); cin(); if(k===5) d.step('8.2.25',[t.r,'i',t.e]); d.T=[d.T[0],d.T[1]+d.T[2]]; t.shatva(); const y=d.T[1].replace(/^i[sz]([tT])/,(q,c)=>'iz'+({t:'w',T:'W'})[c]); if(y!==d.T[1]) d.step('8.4.41',[d.T[0],y]); if(k===5&&R.g!==10&&/[iIuUyrlvh]$/.test(t.r)&&d.may('8.3.79')) d.step('8.3.79',[d.T[0],d.T[1].replace('D','Q')]); return false; }
  if(KSA.includes(r)&&(r!=='Sliz'||!pas)||pas&&['tuz','duz','puz','Suz'].includes(r)){ sign('3.1.45','sa'); no('1.1.5'); t.meet(); them(); if(isV(t.e[0])&&t.e!=='anta'&&t.e!=='an'){ d.step('7.3.72',[d.T[0],cut(d.T[1]),t.e]); d.T=[d.T[0],d.T[1]+d.T[2]]; return 'done'; } return true; }
  if(!pas){
    // caṅ
    if(R.g===10||['Sri','dru','sru'].includes(r)){ sign('3.1.48','a'); if(R.g===10) nic(); else { const l=last(r); double(r,(s,x)=>w(s,x,'a',t.e),r); w('6.4.77',cut(d.T[0])+(l==='i'?'iy':'uv'),'a',t.e); } them(); return true; }
    // aṅ
    const irit=IRIT.includes(r)&&R.g!==4, lipsic=['lip','sic'].includes(r), dy=DYUT.includes(r)&&!A;
    if(['vac','KyA'].includes(r)||!A&&(lipsic||dy||PUS.includes(r)&&R.g===4||LDIT.includes(r)||r==='vid'&&R.g===6||irit&&d.may('3.1.57'))||A&&lipsic&&d.may('3.1.54')){
      sign(['vac','KyA'].includes(r)?'3.1.52':lipsic?A?'3.1.54':'3.1.53':irit?'3.1.57':'3.1.55','a'); if(r==='vac'){ t.setR('7.4.20','vauc'); t.setR('6.1.87','voc'); } else if(r==='pat') t.setR('7.4.19','papt'); else if(r==='KyA') t.setR('6.4.64','Ky'); else if(r==='dfS') t.setR('7.4.16',r.replace('f','ar')); else { dropN(t,R); no('1.1.5','The suffix has the marker ṅ, so there is no guṇa.','ప్రత్యయం ఙిత్ కాబట్టి గుణం రాదు.'); } them(); return true; }
  }
  sign('3.1.44','s'); const luk=!A&&(['sTA','dA','DA','BU','gA'].includes(t.r)&&own.r!=='gE'||r==='pA'||r==='GrA'&&d.may('2.4.78'));
  if(A){ if(k===2) t.setE('7.1.5','ata'); } else if(k===2&&t.r!=='BU'){ t.setE(luk?'3.4.110':'3.4.109','us'); } else if(k===2){ t.setE('7.1.3','anti'); t.setE('3.4.100','ant'); t.setE('8.2.23','an'); } else P1();
  if(luk){ d.step(r==='GrA'?'2.4.78':'2.4.77',[d.T[0],t.e]); if(r==='BU'){ if(isV(t.e[0])) t.setR('6.4.88','BUv'); return false; } if(k===2) t.setR('6.1.96',cut(t.r)); else if(k===6) d.step('6.1.101',[cut(t.r),'Am']); return false; }
  const S=(s,a,x,y)=>{ d.step(s,[a,x,y]); }, T0=()=>d.T[0], join=()=>{ d.T=[d.T[0],d.T[1]+(d.T[2]||'')]; }, zw=()=>{ const x=d.T[1], y=x.replace(/^(i|I)?[sz]([tT])/,(q,i,c)=>(i||'')+'z'+({t:'w',T:'W'})[c]); if(y!==x&&(/^[iI]/.test(x)||/[iIuUfFeEoOkr]$/.test(d.T[0]))) d.step('8.4.41',[d.T[0],y]); };
  const a=()=>d.T[0]; let it=R.it!=='a'||R.g===10; if(r==='kram'&&A) it=false; if(['su','stu'].includes(r)&&!A){ it=true; d.step('7.2.72',null,{g:'After su and stu, sic takes i in the parasmaipada.',te:'సు, స్తు తర్వాత పరస్మైపదంలో సిచ్ కు ఇట్ వస్తుంది.'}); }
  if(!A&&(/A$/.test(a())||['yam','nam'].includes(r))){ d.step('7.2.73',[a()+(/A$/.test(a())?'s':'s'),'is',t.e]); if(k===0||k===3){ d.step('7.3.96',[a(),'is','I'+t.e]); d.step('8.2.28',[a(),t.e]); } else join(); if(/ms$/.test(a())) d.step('8.3.24',[cut(a(),2)+'Ms',d.T[1]]); t.shatva(); zw(); return false; }
  if(R.g===8&&r==='tan'&&A&&(k===0||k===3)&&d.may('2.4.79')){ d.step('2.4.79',[a(),t.e]); d.step('6.4.37',['ta',t.e]); return false; }
  if(it){ d.step('7.2.35',[a(),'is',t.e]); if(r==='grah') d.step('7.2.37',[a(),'Is',t.e]);
    if(!A){ if(isV(last(r))){ const x=VRD[last(r)]; t.setR('7.2.1',cut(r)+x); if(AY[last(x)]) t.setR('6.1.78',cut(r)+AY[x]); } else if(/a[^aAiIuUfFeEoO]$/.test(r)){ if(r==='vaD') no('6.4.48','vadha ends in a that is dropped here, so its vowel does not change.','వధ చివర ఉన్న అ లోపిస్తుంది, కాబట్టి అచ్చు మారదు.'); else if(/[hmy]$/.test(r)||['has','lag'].includes(r)) no('7.2.5','The vowel of this root does not become long here.','ఈ ధాతువు అచ్చు ఇక్కడ దీర్ఘం కాదు.'); else if(/[lr]$/.test(r)) t.setR('7.2.2',cut(r,2)+'A'+last(r)); else if(['vad','vraj'].includes(r)) t.setR('7.2.3',cut(r,2)+'A'+last(r)); else if(isC(r[0])&&!d.may('7.2.7')) no('7.2.4','With i, the vowel does not become long.','ఇట్ ఉంటే అచ్చు దీర్ఘం కాదు.'); else if(isC(r[0])) t.setR('7.2.7',cut(r,2)+'A'+last(r)); } else t.guna(); }
    else { if(R.g===10){ t.guna(); } else t.guna(); }
    if(!A&&(k===0||k===3)){ d.step('7.3.96',[a(),d.T[1],'I'+t.e]); d.step('8.2.28',[a(),t.e]); return false; }
    if(k===5&&A){ d.step('8.2.25',[a(),cut(d.T[1]),t.e]); join(); d.T[1]=d.T[1]; if(/[iIuUfFeEoOyrlvh]$/.test(a())&&d.may('8.3.79')) d.step('8.3.79',[a(),d.T[1].replace('D','Q')]); return false; }
    join(); t.shatva(); zw(); return false; }
  // no i
  d.step('7.2.10',null,{g:'The root does not let i come before this suffix.',te:'ఈ ధాతువు తర్వాత ఇట్ రాదు.'}); if(!A&&(k===0||k===3)) d.step('7.3.96',[a(),'s','I'+t.e]);
  if(R.am&&!(A)){ t.setR('6.1.58',r.replace('f','fa')); t.setR('6.1.77',r.replace('f','ra')); }
  if(!A){ const x=a(); if(isV(last(x))) t.setR('7.2.1',cut(x)+VRD[last(x)]); else { const m=x.match(/^(.*)([aiuf])([^aAiIuUfFeEoO]+)$/); if(m) t.setR('7.2.3',m[1]+VRD[m[2]]+m[3]); } if(r==='praC'&&0) ; }
  else if(/f$/.test(r)) no('1.2.12'); else if(/A$/.test(r)&&(GHU.includes(r)||r==='sTA')){ t.setR('1.2.17',cut(a())+'i'); } else if(/[iuf][^aAiIuUfFeEoO]$/.test(r)) no('1.2.11'); else if(isV(last(r))) t.guna(); else if(r==='gam'&&d.may('1.2.13')) t.setR('6.4.37','ga');
  const x=a(), jh=/^[tTD]/.test(t.e); if(/[aiuf]$/.test(x)&&jh&&k!==5){ d.step('8.2.27',[x,t.e]); return false; }
  if(k===5&&A){ d.step('8.2.25',[x,t.e]); if(/[iIuUfFeEoO]$/.test(x)) t.setE('8.3.78','Q'+t.e.slice(1)); else { if(/s$/.test(x)) t.setR('7.4.49',cut(x)+'t'); t.meet(); } return false; }
  if(jh&&isC(last(x))&&!/[mnrl]$/.test(x)){ if(/s$/.test(x)) t.setR('7.4.49',cut(x)+'t'); d.step('8.2.26',[a(),t.e]); t.meet(); return false; }
  join(); if(/A$/.test(x)&&0) return false; t.meet(); zw(); return false;
  function cin(){ if(R.g===10){ t.setR('6.4.51',cut(t.r)); if(own.caus&&MIT.includes(own.r)&&d.may('6.4.93')) t.setR('6.4.93',own.r.replace('a','A')); } else if(/A$/.test(t.r)) t.setR('7.3.33',t.r+'y'); else if(r==='jan'||CALM.includes(r)) no('7.3.35','The vowel of this root does not become long here.','ఈ ధాతువు అచ్చు ఇక్కడ దీర్ఘం కాదు.'); else if(r==='raB'||r==='laB'&&d.may('7.1.69')){ if(r==='raB') nasalB(t,R); else { t.setR('7.1.69','lanB'); t.setR('8.3.24','laMB'); t.setR('8.4.58','lamB'); } } else if(r==='praC'){ t.setR('6.1.73','pratC'); t.setR('8.4.40','pracC'); } else t.vrddhi(); if(r==='han') t.setR('7.3.54','GAn'); }
  // ṇic before caṅ
  function nic(){ let b=R.r; const caus=own.caus, o=own.r, ada=ADANTA.includes(o)&&!caus, bs=cut(R.r); const W=(s,x)=>w(s,x,'a',t.e); W('6.4.51',bs); let y=bs; if(o==='svap'){ W('6.1.18','sup'); double('sup',W,'sup'); W('7.4.94','sUsup'); W('8.3.59','sUzup'); return; }
    if(caus&&o==='pA'){ W('7.4.4','py'); double('pA',W,'py'); W('7.4.4','pIpy'); return; }
    const m=y.match(/^(.*)([AeEoOIU])([^aAiIuUfFeEoO])$/), fix=ada||(MARK_F.includes(o)&&(caus||o!=='sev')); let sh=!!m&&!fix; if(sh&&SHORT2.includes(o)&&!d.may('7.4.3')) sh=false;
    if(sh){ y=m[1]+({A:'a',e:'i',E:'i',o:'u',O:'u',I:'i',U:'u'})[m[2]]+m[3]; W('7.4.1',y); }
    if(caus&&o==='sTA'){ y='sTip'; W('7.4.5',y); } if(caus&&o==='GrA'&&d.may('7.4.6')){ y='Grip'; W('7.4.6',y); }
    if(/ar[^aAiIuUfFeEoO]$/.test(y)&&/f/.test(o)&&d.may('7.4.7')){ y=o; W('7.4.7',y); }
    const dbl=/[uU]$/.test(o)&&caus?o:/^[iu]/.test(o)&&0?o:y; const V0=y.match(/^([^aAiIuUfFeEoO]*)(.*)$/);
    if(isV(y[0])){ const q=y.match(/^([aAiIuUfFeEoO])([^aAiIuUfFeEoO]+)$/), c=q[2].length>1&&/^[nmrNYRMd]/.test(q[2])?q[2].slice(1):q[2], pre=q[1]+q[2].slice(0,q[2].length-c.length); W('6.1.2',pre+c+(ada?'a':'i')+c); const k0=c[0], ab=({k:'c',K:'c',g:'j',G:'j',h:'j',B:'b',D:'d',T:'t',W:'w',Q:'q',P:'p',C:'c',J:'j'})[k0]||k0; const vi=ada?'a':'i'; W('7.4.60',pre+k0+vi+c); if(ab!==k0) W('8.4.54',(/N$/.test(pre)&&ab==='c'?cut(pre)+'Y':pre)+ab+vi+c); return; }
    let h=double(dbl,W,y); const light1=/^[^aAiIuUfFeEoO]+[aiuf][^aAiIuUfFeEoO]$/.test(y); let v=h[1];
    if(light1&&!ada){ if(/[uU]$/.test(o)&&caus&&v==='u'&&(/^[pPbBmyrlvj]/.test(o)&&!/^[^aAiIuUfFeEoO]{2}/.test(o)||['Sru','sru','dru','plu','cyu'].includes(o)&&d.may('7.4.81'))){ v='i'; h=h[0]+'i'; W(/^[^aAiIuUfFeEoO]{2}/.test(o)?'7.4.81':'7.4.80',h+y); } if(v==='a'&&!['smf','praT'].includes(o)){ h=h[0]+'i'; v='i'; W('7.4.79',h+y); } else if(v==='a') no('7.4.95','In the doubled syllable of this root, a stays.','ఈ ధాతువు అభ్యాసంలో అకారం అలాగే ఉంటుంది.'); if(/^[^aAiIuUfFeEoOC][aAiIuUfFeEoO]/.test(y)){ h=h[0]+long1(v); W('7.4.94',h+y); } }
    if(['vezw','cezw'].includes(o)&&d.may('7.4.96')){ h=h[0]+'a'; W('7.4.96',h+y); }
    if(o==='gaR'&&d.may('7.4.97')){ h='jI'; W('7.4.97',h+y); }
    if(/[iIuU]$/.test(h)&&y[0]==='s'&&(SH.includes(o)||o==='sTA')) W('8.3.59',h+'z'+y.slice(1).replace(/^T/,'W').replace(/^t/,'w').replace(/^n/,'R')); if(o==='dyut') W('7.4.67','di'+y); if(y[0]==='C'){ W('6.1.73',h+'t'+y); W('8.4.40',h+'c'+y); } } }

/* Kṛdantas */
const UDIT=['vft','vfD','Sam','Bram','kram','iz','tan','Sram','dam','tam','klam','SaMs','sraMs','DvaMs','BraMS','Gfz','gfD','luB'], KITIT=['mfq','muz','vid','rud'], CALM=['Sam','Bram','kram','jan','Sram','dam','tam','klam'];
const KRT={kta:['3.2.102','[k]ta',['1.3.8'],'kta'],ktavatu:['3.2.102','[k]tavat[u~]',['1.3.8','1.3.2'],'ktavatu'],tavya:['3.1.96','tavya',[],'tavya'],anIyar:['3.1.96','anIya[r]',['1.3.3'],'anīyar'],tfc:['3.1.133','tf[c]',['1.3.3'],'tṛc'],Rvul:['3.1.133','[R]vu[l]',['1.3.7','1.3.3'],'ṇvul'],lyuw:['3.3.115','[l]yu[w]',['1.3.8','1.3.3'],'lyuṭ'],GaY:['3.3.18','[G]a[Y]',['1.3.8','1.3.3'],'ghañ'],tumun:['3.3.10','tum[u~][n]',['1.3.2','1.3.3'],'tumun'],ktvA:['3.4.21','[k]tvA',['1.3.8'],'ktvā']};
const IND=['tumun','ktvA'], NOGHAN=['brU','ad','stu','SI','hu','BI','as','paW','sTA','pA','dA','DA','i','ci','ji','kI','krI','prI','nI','Sru','su','BU','smf','hf','Bf','kf','dfS','vac','svap','jYA','yA','BA','snA','vA','gE','DyE','grah','ruc','praC','pU','dru','kIt','sikz','arc','yAc','rAj','tarj','Suc','smi','cyu','plu','Sri','sf','sru','Df','hi','du','lU'];
// Which suffixes this engine makes for a root
const krts=R=>R.r==='as'?[]:Object.keys(KRT).filter(k=>!(k==='GaY'&&(NOGHAN.includes(R.r)||R.g===10||/[iIuUfFA]$/.test(R.r)))&&!(k==='Rvul'&&['jan','Sam','Bram','gam','kram','vad','i'].includes(R.r)&&0));
function krtStem(d,R,kr,up){ const t=tools(d,R), q=KRT[kr]; begin(d,R); const own=R; if(R.g===10){ causal(d,t,R); R={...R,r:d.T[0]}; } if(R.r==='brU'){ d.set('2.4.53',0,'vac'); t.R=R={...R,r:'vac',S:true}; } d.affix(q[0],1,q[1],q[2],{g:`The kṛt suffix ${q[3]} is added.`,te:`${T.telugu(K.plain(q[1]))} అనే కృత్ ప్రత్యయం చేరుతుంది.`});
  if(kr==='Rvul') t.setV('7.1.1','aka'); if(kr==='lyuw') t.setV('7.1.1','ana'); const vow=isV(t.v[0]);
  if(/E$/.test(R.r)) t.setR('6.1.45',cut(R.r)+'A');
  if(vow&&(R.r==='laB'&&kr!=='GaY'||R.r==='raB')) nasalB(t,R);
  if(vow&&R.r==='praC'){ t.setR('6.1.73','pratC'); t.setR('8.4.40','pracC'); }
  if(kr==='ktvA'&&up){ t.setV('7.1.37','[l]ya[p]'); t.setV('1.3.9','ya'); lyap(); }
  else if(['kta','ktavatu','ktvA'].includes(kr)) kit(); else if(kr==='Rvul'||kr==='GaY'){ if(R.g===10) nilopa(); else { if(CALM.includes(R.r)) d.step('7.3.34',null,{g:'The vowel of this root does not become long here.',te:'ఈ ధాతువు అచ్చు ఇక్కడ దీర్ఘం కాదు.'}); else t.vrddhi(); if(R.r==='han'){ t.setR('7.3.32','hAt'); t.setR('7.3.54','GAt'); } if(/A$/.test(t.r)) t.pair('7.3.33',t.r+'y',t.v); if(kr==='GaY'&&/[cj]$/.test(t.r)&&R.it!=='s') t.setR('7.3.52',cut(t.r)+({c:'k',j:'g'})[last(t.r)]); } }
  else if(vow){ if(R.g===10) nilopa(); else { t.guna(); if(/A$/.test(t.r)) t.pair('6.1.101',cut(t.r),'A'+t.v.slice(1)); } }
  else { iT(d,t,R); strongJoin(d,t,R); }
  natva(d,own.r.length-1);
  function nilopa(){ t.setR('6.4.51',cut(t.r)); }
  function kit(){ const r=R.r, nis=kr!=='ktvA', no=(s,g,te)=>d.step(s,null,{g,te});
    if(R.g===10){ t.it(); if(nis) return t.setR('6.4.52',cut(t.r)); t.guna(); return; }
    if(nis&&r==='Suz'&&kr) { t.setV('8.2.51',t.v.replace('t','k')); return; } if(nis&&r==='pac'){ t.setV('8.2.52',t.v.replace('t','v')); return t.setR('8.2.30','pak'); }
    if(r==='ad'){ t.setR('2.4.36','jagD'); t.pair('8.2.40','jagD','D'+t.v.slice(1)); return t.setR('8.4.65','jag'); } if(r==='SI'){ t.it(); no('1.2.19','After this root the suffix with i counts as without k.','ఈ ధాతువు తర్వాత ఇట్ తో ఉన్న ప్రత్యయం కిత్ కాదు.'); return t.guna(); }
    if(r==='dA'&&1){ t.setR('7.4.46','dad'); return t.meet(); } if(r==='DA') return t.setR('7.4.42','hi'); if(r==='sTA') return t.setR('7.4.40','sTi');
    const vowelEnd=/[iuUf]$/.test(r)&&r!=='i'||r==='i';
    let iT_=R.it==='s'||R.it==='v'; if(iT_&&(/[uUf]$/.test(r)||r==='Sri')){ no('7.2.11','śri and a root in u or ṛ do not take i before a suffix with k.','శ్రి తర్వాత, ఉ, ఋ చివర ఉన్న ధాతువు తర్వాత కిత్ ముందు ఇట్ రాదు.'); iT_=false; } else if(iT_&&nis&&R.nn&&r!=='pat'){ no('7.2.15','This root does not take i in the niṣṭhā.','ఈ ధాతువు నిష్ఠలో ఇట్ తీసుకోదు.'); iT_=false; } else if(iT_&&!nis&&UDIT.includes(r)&&!d.may('7.2.56')) iT_=false;
    if(r==='kzuD'){ t.it('7.2.52'); if(!nis&&d.may('1.2.26')) return t.setR('7.3.86','kzoD'); return no('1.1.5','The suffix has the marker k, so there is no guṇa.','ప్రత్యయం కిత్ కాబట్టి గుణం రాదు.'); }
    if(['vas'].includes(r)){ t.it('7.2.52'); t.samp('6.1.15'); return; }
    if(iT_){ if(r==='grah'){ t.it(); t.setV('7.2.37','I'+t.v.slice(1)); return t.samp('6.1.16'); } t.it(); if(r==='vad') return t.samp('6.1.15'); if(!nis){ if(KITIT.includes(r)) return no(r!=='mfq'?'1.2.8':'1.2.7','After this root ktvā keeps its k, so there is no guṇa.','ఈ ధాతువు తర్వాత క్త్వా కిత్ గానే ఉంటుంది, కాబట్టి గుణం రాదు.'); if(r==='tfz'&&d.may('1.2.25')) return no('1.2.25','Here ktvā may keep its k, so there is no guṇa.','ఇక్కడ క్త్వా కిత్ గా ఉండవచ్చు, కాబట్టి గుణం రాదు.'); if(/^[^aAiIuUfFeEoO].*[iu][^aAiIuUfFeEoOvy]$/.test(r)&&light(r)&&!d.may('1.2.18')){ no('1.2.26','Here the suffix may keep its k, so there is no guṇa.','ఇక్కడ ప్రత్యయం కిత్ గా ఉండవచ్చు, కాబట్టి గుణం రాదు.'); return; } no('1.2.18','ktvā with i counts as without k.','ఇట్ తో ఉన్న క్త్వా కిత్ కాదు.'); t.guna(); } return; }
    dropN(t,R); if(R.S) t.samp(['praC'].includes(r)?'6.1.16':'6.1.15');
    if(R.I) return t.setR('6.4.66',cut(t.r)+'I'); if(R.L) return t.setR('6.4.37',cut(t.r)); if(r==='jan') return t.setR('6.4.42','jA'); if(/m$/.test(r)) t.setR('6.4.15',cut(r,2)+'Am');
    let nn=R.N; if(nis&&['nud','GrA'].includes(r)) nn=d.may('8.2.56');
    if(nis&&nn&&/[AU]$/.test(t.r)) return t.setV(r==='GrA'?'8.2.56':/U$/.test(t.r)?'8.2.44':'8.2.43',t.v.replace('t','n')); if(nis&&r==='ruj'){ t.setV('8.2.45',t.v.replace('t','n')); return t.setR('8.2.30','rug'); }
    if(nis&&nn){ t.pair('8.2.42',cut(t.r)+'n',t.v.replace('t','n')); return; } no('1.1.5','The suffix has the marker k, so there is no guṇa.','ప్రత్యయం కిత్ కాబట్టి గుణం రాదు.'); t.meet(); }
  function lyap(){ const r=R.r; if(r==='ad') return t.setR('2.4.36','jagD'); if(r==='SI') return t.setR('7.4.22','Say'); if(R.g!==10) dropN(t,R); if(R.g===10){ if(light(cut(t.r))) return t.setR('6.4.56',cut(t.r)+'ay'); return t.setR('6.4.51',cut(t.r)); } if(R.S){ t.samp(['praC','grah'].includes(r)?'6.1.16':'6.1.15'); if(t.r==='pfC'){ t.setR('6.1.73','pftC'); t.setR('8.4.40','pfcC'); } return; } if(R.L){ if(['man','tan','han'].includes(r)||d.may('6.4.38')) t.setR('6.4.38',cut(r)); } if(r==='jan'){ if(d.may('6.4.43')) t.setR('6.4.43','jA'); return; } if(/[aiuf]$/.test(t.r)) t.setR('6.1.71',t.r+'t'); }
}
function krt(d,R,kr,up,g,c,n){ krtStem(d,R,kr,up); const ind=IND.includes(kr); if(ind){ prefix(d,up,R); d.step(kr==='tumun'?'1.1.39':'1.1.40',null,{g:`What ends in ${KRT[kr][3]} is an avyaya (indeclinable).`,te:`${T.telugu(K.plain(kr==='tumun'?'tumun':'ktvA'))} చివర ఉన్నది అవ్యయం.`}); return; }
  if(up) prefix(d,up,R); const s=d.T.join(''); d.step('1.2.46',[s],{name:[s,'prātipadika','ప్రాతిపదిక']});
  let b=s, o={made:true}; if(g==='f'){ if(kr==='tfc'||kr==='ktavatu'){ d.step('4.1.5',[b,'[N]I[p]'].map(x=>x)); d.step('1.3.9',[b,'I']); if(kr==='tfc') d.step('6.1.77',[b.slice(0,-1)+'r','I']); b=d.T.join(''); } else { let x=b; d.step('4.1.4',[b,'[w]A[p]']); d.step('1.3.9',[b,'A']); if(kr==='Rvul'){ x=b.replace(/aka$/,'ika'); d.step('7.3.44',[x,'A']); } d.step('6.1.101',[x.slice(0,-1),'A']); b=x.slice(0,-1)+'A'; } }
  d.T=[b]; o.sat=kr==='ktavatu'; N.noun(d,b,g,c,n,o); }
const api={TURN,turns,LA,KRT,IND,SAMP,lakaras,krts,has,
  conjugate:(R,la,pr,pu,n,pa,up)=>K.all(d=>verb(d,R,la,pr,pu,n,pa,up)), krdanta:(R,kr,up,g,c,n)=>K.all(d=>krt(d,R,kr,up,g,c,n)), stem:(R,kr,up)=>K.all(d=>{ krtStem(d,R,kr,up); prefix(d,up,R); })};
if(node) module.exports=api; else root.PDVerb=api;
})(typeof self!=='undefined'?self:globalThis);

// Metre: weights, gaṇas, the anuṣṭubh with its vipulās, common fixed metres, and the āryā family.
(function(root){
const node=typeof require!=='undefined'&&typeof module!=='undefined', T=node?require('./text.js'):root.PDText, {isV,isC}=T;
const G={y:'LGG',m:'GGG',t:'GGL',r:'GLG',j:'LGL',B:'GLL',n:'LLL',s:'LLG',l:'L',g:'G'}, NAME={y:'ya',m:'ma',t:'ta',r:'ra',j:'ja',B:'bha',n:'na',s:'sa',l:'la',g:'ga'};
// Each metre by its gaṇas, as the handbooks teach it. A slash parts unlike quarters
const LIST={vidyunmAlA:'m m g g',mARavaka:'B t l g',pramARikA:'j r l g',samAnikA:'r j g l',campakamAlA:'B m s g',rukmavatI:'B m s g',indravajrA:'t t j g g',upendravajrA:'j t j g g',SAlinI:'m t t g g',raToddatA:'r n r l g',svAgatA:'r n B g g',doDaka:'B B B g g',vaMSasTa:'j t j r',indravaMSA:'t t j r',drutavilambita:'n B B r',BujaNgaprayAta:'y y y y',sragviRI:'r r r r',towaka:'s s s s',moktikadAma:'j j j j',jaladDaragati:'j s j s',pramitAkzarA:'s j s s',praharziRI:'m n j r g',rucirA:'j B s j g',maYjuBAziRI:'s j s j g',mattamayUra:'m t y s g',vasantatilakA:'t B j j g g',mAlinI:'n n m y y',paYcacAmara:'j r j r j g',SiKariRI:'y m n s B l g',pfTvI:'j s j s y l g',mandAkrAntA:'m B n t t g g',hariRI:'n s m r s l g',SArdUlavikrIqita:'m s j s t t g',sragDarA:'m r B n y y y',puzpitAgrA:'n n r y/n j j r g',viyoginI:'s s j g/s B r l g',mAlaBAriRI:'s s j g g/s B r y',aparavaktra:'n n r l g/n j j r'};
const pat=s=>s.split(' ').map(x=>G[x]).join(''), METRES=Object.entries(LIST).filter(x=>x[0]!=='rukmavatI').map(([n,d])=>[n,d.split('/').map(pat)]);
function syllables(text){ const s=[...text].filter(c=>isV(c)||isC(c)||'MH'.includes(c)), o=[]; let cur=''; for(const c of s){ if(isV(c)){ o.push(cur+c); cur=''; } else if('MH'.includes(c)&&o.length&&!cur) o[o.length-1]+=c; else cur+=c; } if(cur&&o.length) o[o.length-1]+=cur;
  return o.map((x,i)=>{ const v=[...x].find(isV), n=o[i+1]||'', lead=n.search(/[aAiIuUfFxXeEoO]/); return {t:T.deva(x),heavy:!'aiufx'.includes(v)||!isV(x[x.length-1])||lead>1}; }); }
const vip=w=>!w[1]&&!w[2]?null:({LGG:'pathyā',LLL:'na-vipulā',GLL:'bha-vipulā',GGG:'ma-vipulā',GLG:'ra-vipulā'})[w.slice(4,7).map(x=>x?'G':'L').join('')]||null, even=w=>(w[1]||w[2])&&!w[4]&&w[5]&&!w[6];
function scan(input){ const a=syllables(T.read(input)); if(!a.length) throw Error('Type a verse, or a quarter of one.'); if(a.length>200) throw Error('Type one verse at a time.'); const w=a.map(x=>x.heavy), n=w.length;
  let name='',fit='none',lens=[],notes=[],off=[];
  const test=q=>{ let i=0; const bad=[], l=[]; for(let k=0;i<n;k++){ if(k>3) return null; const p=q[k%q.length]; if(i+p.length>n) return null; [...p].forEach((c,j)=>{ if(j<p.length-1&&(c==='G')!==w[i+j]) bad.push(i+j); if(j===p.length-1&&c==='G'&&!w[i+j]&&k%2===0&&0) bad.push(i+j); }); i+=p.length; l.push(p.length); } return {bad,l}; };
  let best=null; for(const [m,q] of METRES){ const r=test(q); if(r&&(!best||r.bad.length<best.bad.length)) best={m,...r}; }
  // indravajrā and upendravajrā quarters together are an upajāti; so are vaṃśastha and indravaṃśā
  const upa=len=>n%len===0&&n/len>1&&n/len<=4&&best&&best.bad.length>0&&best.bad.every(i=>i%len===0)&&best.l[0]===len;
  if(best&&!best.bad.length){ name=best.m; fit=best.l.length===4?'full':'quarter'; lens=best.l; }
  else if((upa(11)&&/vajrA/.test(best.m))||(upa(12)&&/vaMS/.test(best.m))){ name='upajAti'; fit=best.l.length===4?'full':'quarter'; lens=best.l; }
  else if(n%8===0&&n<=48&&(()=>{ const q=[]; for(let i=0;i<n;i+=8) q.push(w.slice(i,i+8)); notes=q.map((p,i)=>i%2?(even(p)?'':null):vip(p)); return notes.every(x=>x!==null); })()){ name='anuzwup'; fit=n===32?'full':'quarter'; lens=Array(n/8).fill(8); }
  else { notes=[]; const mat=w.map(h=>h?2:1), sum=mat.reduce((x,y)=>x+y,0); for(const [m,q] of [['AryA',[12,18,12,15]],['gIti',[12,18,12,18]],['upagIti',[12,15,12,15]],['udgIti',[12,15,12,18]],['AryAgIti',[12,20,12,20]]]){ const go=(i,k)=>{ if(k===4) return i===n?[]:null; let c=0,z=0; while(i+z<n){ c+=mat[i+z++]; if(c===q[k]||(k%2&&c===q[k]-1&&!w[i+z-1])){ const r=go(i+z,k+1); if(r) return [z,...r]; } if(c>=q[k]) break; } return null; }, l=go(0,0); if(l){ name=m; fit='full'; lens=l; break; } }
    if(!name&&best&&best.l[0]>=8&&best.bad.length*8<=n){ name=best.m; fit='near'; off=best.bad; lens=best.l; } }
  if(!lens.length) lens=[n]; const padas=[]; let i=0; lens.forEach((l,k)=>{ const s=a.slice(i,i+l), v=w.slice(i,i+l).map(h=>h?'G':'L').join(''), g=[]; for(let j=0;j<v.length;j+=3){ const c=v.slice(j,j+3), f=c.length===3&&Object.keys(G).find(x=>G[x]===c); if(f) g.push(NAME[f]); else [...c].forEach(x=>g.push(x==='G'?'ga':'la')); }
    padas.push({syllables:s.map((x,j)=>({...x,off:off.includes(i+j)})),ganas:g.join(' '),matras:[...v].reduce((x,c)=>x+(c==='G'?2:1),0),note:notes[k]||''}); i+=l; });
  return {name:name?T.deva(name):'',fit,off:off.length,padas}; }
const api={scan,METRES}; if(node) module.exports=api; else root.PDMetre=api;
})(typeof self!=='undefined'?self:globalThis);

// Roots, chosen and described for this work. Fields: root | class | pada | iṭ | meaning | notes.
// iṭ: s seṭ, a aniṭ, v either. Notes: n- no iṭ in the niṣṭhā; N niṣṭhā in na; S samprasāraṇa; I final ā becomes ī;
// j c/j becomes ṣ before a hard sound; A am-augment (dṛś, sṛj); L nasal lost before t; U nasal before the last consonant lost; x no forms of the present here.
(function(root){
const TABLE=`BU 1 P s be, become|vad 1 P s speak S|paW 1 P s read, recite|pat 1 P s fall|cal 1 P s move|car 1 P s walk, practise|has 1 P s laugh|KAd 1 P s eat|krIq 1 P s play|rakz 1 P s protect|jIv 1 P s live|nind 1 P s blame|vas 1 P a dwell S|gam 1 P a go L|nam 1 P a bow L|ram 1 A a delight L|yam 1 P a restrain L|smf 1 P a remember|hf 1 U a take, carry off|Bf 1 U a bear|DAv 1 U s run|sTA 1 P a stand|pA 1 P a drink I|dfS 1 P a see jA|tyaj 1 P a abandon|dah 1 P a burn|pac 1 U a cook|yaj 1 U a sacrifice Sj|vah 1 U a carry S|nI 1 U a lead|ji 1 P a conquer|Sru 5 P a hear|sad 1 P a sit N|dru 1 P a run|laB 1 A a obtain|sev 1 A s serve|vft 1 A s exist, turn n-|vfD 1 A s grow n-|BAz 1 A s speak|vand 1 A s salute|mud 1 A s rejoice|ruc 1 A s shine, please|SuB 1 A s shine|yat 1 A s strive n-|Sikz 1 A s learn|Ikz 1 A s see|kamp 1 A s tremble|vep 1 A s quiver|arj 1 P s earn|gE 1 P a sing I|DyE 1 P a meditate|ruh 1 P a grow, climb|nft 4 P s dance n-|kup 4 P s be angry|kruD 4 P a be angry|tuz 4 P a be pleased|duz 4 P a be spoiled|puz 4 P a thrive|Suz 4 P a dry|siD 4 P a succeed|man 4 A a think L|yuD 4 A a fight|buD 4 A a understand|pad 4 A a go, fall N|vid 4 A a exist N|jan 4 A s be born n-|Sam 4 P s grow calm n-|Bram 4 P s wander n-|kram 1 P s step n-|liK 6 P s write|praC 6 P a ask Sj|iz 6 P v wish n-|tud 6 U a strike N|kzip 6 U a throw|diS 6 U a show j|viS 6 P a enter j|mil 6 P s meet|sfj 6 P a create jA|muc 6 U a release|sic 6 U a sprinkle|lip 6 U a smear|lup 6 U a break|cur 10 U s steal|kaT 10 U s tell|gaR 10 U s count|rac 10 U s compose|cint 10 U s think|pAl 10 U s protect|pUj 10 U s worship|varR 10 U s describe|tul 10 U s weigh|Goz 10 U s proclaim|taq 10 U s beat|su 5 U a press out|ci 5 U a gather|Ap 5 P a obtain|Sak 5 P a be able|kf 8 U a do, make|tan 8 U s stretch n- L|krI 9 U a buy|prI 9 U a please|jYA 9 U a know|grah 9 U s seize S|pU 9 U s purify|aS 9 P s eat|as 2 P s be x|yA 2 P a go|BA 2 P a shine|snA 2 P a bathe|vA 2 P a blow|i 2 P a go|dA 3 U a give I|DA 3 U a place I|vac 2 P a speak S|svap 2 P a sleep S|yuj 7 U a join|Buj 7 U a enjoy|Cid 7 U a cut N|Bid 7 U a split N|ruD 7 U a obstruct|eD 1 A s grow, prosper|sparD 1 A s compete|bAD 1 A s trouble, oppose|hlAd 1 A s be glad n- N|katT 1 A s boast|gad 1 P s speak clearly|nad 1 P s roar|krand 1 P s cry out|lok 1 A s look at|SaNk 1 A s doubt, suspect|laNG 1 A s leap over|SlAG 1 A s praise|Suc 1 P s grieve|kUj 1 P s coo|arc 1 P s worship|vAYC 1 P s wish for|vraj 1 P s go, walk|tarj 1 P s threaten|garj 1 P s roar, thunder|cezw 1 A s stir, act|vezw 1 A s wrap, surround|Gaw 1 A s strive, happen|luW 1 P s roll|jap 1 P s mutter, pray softly|jalp 1 P s chatter|lap 1 P s talk|cumb 1 P s kiss|lamb 1 A s hang|jfmB 1 A s yawn|day 1 A s pity, give|mIl 1 P s close the eyes|Pal 1 P s bear fruit|Pull 1 P s blossom|Kel 1 P s play, sway|sKal 1 P s stumble|gal 1 P s drip, swallow|av 1 P s protect|Bikz 1 A s beg|dIkz 1 A s consecrate oneself|kAS 1 A s shine, appear|Ih 1 A s strive for|garh 1 A s blame|Uh 1 A s infer|kANkz 1 P s desire|BUz 1 P s adorn|Gfz 1 P s rub n-|arh 1 P s deserve|SaMs 1 P s praise n- U|mah 1 P s honour|garv 1 P s be proud|carv 1 P s chew|dyut 1 A s gleam|kzuB 1 A s be agitated|sraMs 1 A s slip down n- U|DvaMs 1 A s perish n- U|BraMS 1 A s fall n- Uj|vyaT 1 A s be troubled|praT 1 A s spread, become known|jval 1 P s blaze|kzar 1 P s flow|yAc 1 U s ask for|lag 1 P s cling|rAj 1 U s shine, rule|Sri 1 U s resort to|Df 1 U a hold|sf 1 P a move, flow|sru 1 P a flow|plu 1 A a float, leap|cyu 1 A a fall away|smi 1 A a smile|glE 1 P a be weary N|mlE 1 P a fade N|GrA 1 P a smell|DmA 1 P a blow|raB 1 A a begin|tap 1 P a heat, burn|Baj 1 U a share, serve|Sap 1 U a curse|vap 1 U a sow S|kruS 1 P a cry, call out j|kUrd 1 A s jump, play|SuD 4 P a become pure|kzuD 4 P a be hungry|Sliz 4 P a embrace|yuj 4 A a concentrate|Kid 4 A a be dejected N|dIp 4 A s shine, burn n-|gfD 4 P s crave n-|luB 4 P s covet n-|tfz 4 P s be thirsty|hfz 4 P s rejoice|Sram 4 P s toil, grow tired n-|dam 4 P s tame, be tamed n-|tam 4 P s choke, long for n-|klam 4 P s be exhausted n-|mad 4 P s be drunk, rejoice n-|puzp 4 P s flower|lup 4 P s be confused|ruj 6 P a break, pain N|juz 6 A s enjoy, be fond of n-|vid 6 U a find N|mfq 6 P s be gracious|miz 6 P s open the eyes|nud 6 U a push N|pIq 10 U s press, hurt|Bakz 10 U s eat|Cad 10 U s cover|KaRq 10 U s break in pieces|maRq 10 U s decorate|cUrR 10 U s grind to powder|lakz 10 U s mark, notice|cud 10 U s urge on|kzal 10 U s wash|tark 10 U s reason, guess|loc 10 U s look, consider|mArg 10 U s search for|sAntv 10 U s console|yantr 10 U s restrain|mantr 10 A s consult|Barts 10 A s scold|arT 10 A s request|vaYc 10 A s cheat|sUc 10 U s indicate|spfh 10 U s long for|mfg 10 A s hunt, seek|gavez 10 U s look for|daRq 10 U s punish|citr 10 U s paint|miSr 10 U s mix|aNk 10 U s mark, stamp|pAr 10 U s bring across, manage|tIr 10 U s finish|sUtr 10 U s thread, put briefly|Cidr 10 U s pierce|mAn 10 U s honour|kal 10 U s reckon|svad 10 U s taste|Sabd 10 U s sound, call|muz 9 P s steal|lU 9 U s cut N|du 5 P a be pained|hi 5 P a send|sAD 5 P a accomplish|Dfz 5 P s dare n-|KyA 2 P a tell, make known|drA 2 P a sleep N|han 2 P a strike, kill L|brU 2 U a say|ad 2 P a eat|duh 2 U a milk|lih 2 U a lick|dviz 2 U a hate|vid 2 P s know|As 2 A s sit|SI 2 A s lie, sleep|stu 2 U a praise|rud 2 P s weep|hu 3 P a offer|BI 3 P a fear`;
const GANA=['','bhvādi','adādi','juhotyādi','divādi','svādi','tudādi','rudhādi','tanādi','kryādi','curādi'];
const ROOTS=TABLE.split('|').map(l=>{ const m=l.match(/^(\S+) (\d+) ([PAU]) ([sav]) (.+?)((?: (?:x|n-|[SNILjAU]{1,3}))*)$/), f=(m[6]||'').trim();
  return {r:m[1],g:+m[2],p:m[3],it:m[4],en:m[5],x:/(^| )x/.test(f),nn:/n-/.test(f),N:/N/.test(f),S:/S/.test(f),I:/I/.test(f),j:/j/.test(f),am:/A/.test(f),L:/L/.test(f),U:/U/.test(f)}; });
// The causative of a root is a new root in ṇic. Left out: roots whose causative is irregular
const PLAIN=['brU','BI','ji','krI','prI','duz','as','i','ruh','arj','siD','ci','sve','glE','mlE','jval','smi'];
ROOTS.filter(x=>x.g!==10&&!PLAIN.includes(x.r)).forEach(x=>ROOTS.push({...x,g:10,own:x.g,p:['yuD','buD','jan','dru','sru'].includes(x.r)?'P':'U',it:'s',caus:true,x:false,nn:false,N:false,S:false,I:false,L:false,am:false,j:false,U:false,en:'cause to '+x.en.replace(/, .*/,'')}));
ROOTS.forEach((x,i)=>x.id=i);
// Common nouns, only to put a known stem before a merely possible one
const NOUNS='rAma veda kfzRa deva nara bAla bAlaka vfkza grAma nfpa putra janaka mitra gaja aSva siMha mfga vyAGra Kaga candra sUrya megGa meGa parvata sAgara samudra ISvara Siva brAhmaRa kzatriya vESya SUdra guru SAstra Darma arTa kAma mokza yoga yajYa loka kAla dina mAsa saMvatsara hasta pAda kara karRa danta keSa AcArya SizyA Sizya CAtra paRqita vIra Sara raTa mArga deSa nagara Alaya vidyAlaya pAWa praSna Sabda artha janma anala anila pavana daRqa Gawa pawa kUpa taqAga haMsa kAka Suka mayUra sarpa vAnara rAkzasa asura gaRa arjuna BIma kfpa droRa karRa mAnava manuzya jana puruza Pala vana patra puzpa jala gfha pustaka mitra Dana jYAna suKa duHKa satya puRya pApa kzetra netra muKa hfdaya SarIra annam anna dugDa kamala nakzatra AkASa yudDa rAjya kArya vAkya sUtra kAvya gIta nftya sTAna Asana BUzaRa vastra ratna suvarRa mUla ramA sItA latA mAlA bAlA kanyA vidyA SAlA pAWaSAlA gaNgA yamunA BAzA kaTA pUjA sevA BAryA senA saBA CAyA SoBA niSA saMDyA AjYA kzamA dayA kfpA mAyA prajA hari kavi muni fzi ravi agni giri ari ali aTiTi nfpati pARi asi maRi rAsi nidhi viDi mati budDi Bakti Sakti kIrti gati smfti BUmi rAtri prIti nIti jAti SAnti kAnti fdDi vAri guru BAnu viDu vizRu SamBu SiSu sADu Satru taru paSu vAyu bandhu banDu fju Denu tanu rajju maDu vastu aSru nadI devI pArvatI gOrI naganI jananI rAjYI nArI purI pfTivI vARI kumArI vaDU camU pitf mAtf BrAtf duhitf svasf kartf netf Dātf dAtf vaktf Srotf rAjan Atman brahman mUrDan yuvarAjan karman nAman janman Sarman varman loman prema preman hastin karin balin yogin guRin jYAnin svAmin manas payas yaSas tapas tejas vacas Siras saras nabhas naBas cetas candramas vayas havis jyotis Danus Ayus cakzus vapus marut jagat mahat Bagavat BIzmavat guRavat Danavat balavat SrImat budDimat hanumat vAc fc tvac sarit yozit vidyut saMpad Apad vipad sarva viSva eka anya itara tad etad yad kim asmad yuzmad SrIman bahu laGu kleSa priya sundara nUtana nava mahA uttama aDama SyAma nIla rakta Sveta dIrGa hrasva alpa ucca nIca sTUla'.split(' ');
const api={ROOTS,GANA,NOUNS:new Set(NOUNS)}; if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.PDRoots=api;
})(typeof self!=='undefined'?self:globalThis);

// The sūtras of Pāṇini that the engine uses: [text, type, meaning in English].
(function(root){ const S={
"1.1.5":["क्ङिति च","niṣedha","Guṇa and vṛddhi of an ik vowel do not take place because of an affix marked with k or ṅ."],
"1.1.11":["ईदूदेद्द्विवचनं प्रगृह्यम्","saṃjñā","A dual that ends in ī, ū or e is called pragṛhya."],
"1.1.34":["पूर्वपरावरदक्षिणोत्तरापराधराणि व्यवस्थायामसंज्ञायाम्","saṃjñā","pūrva, para and the like are optionally pronouns before jas, when they express a position."],
"1.1.39":["कृन्मेजन्तः","saṃjñā","A kṛt formation ending in m or in e, o, ai, au is an avyaya."],
"1.1.40":["क्त्वातोसुन्कसुनः","saṃjñā","Forms ending in ktvā, tosun and kasun are avyaya (indeclinable)."],
"1.2.4":["सार्वधातुकमपित्","atideśa","A sārvadhātuka affix not marked with p is treated as if marked with ṅ."],
"1.2.5":["असंयोगाल्लिट् कित्","atideśa","After a root that does not end in a cluster, liṭ without p counts as marked with k."],
"1.2.7":["मृडमृदगुधकुषक्लिशवदवसः क्त्वा","atideśa","After mṛḍ, mṛd, gudh, kuṣ, kliś, vad and vas, ktvā with i still counts as marked with k."],
"1.2.8":["रुदविदमुषग्रहिस्वपिप्रच्छः संश्च","atideśa","After rud, vid, muṣ, grah, svap and prach, ktvā and san count as marked with k."],
"1.2.11":["लिङ्सिचावात्मनेपदेषु","atideśa","After a root with i, u or ṛ before its final consonant, liṅ and sic that begin with a consonant count as marked with k in the ātmanepada."],
"1.2.12":["उश्च","atideśa","After a root in ṛ, too, liṅ and sic without i count as marked with k in the ātmanepada."],
"1.2.13":["वा गमः","atideśa","After gam, liṅ and sic optionally count as marked with k in the ātmanepada."],
"1.2.17":["स्था घ्वोरिच्च","vidhi","sthā and the roots called ghu take i in the ātmanepada, and sic then counts as marked with k."],
"1.2.18":["न क्त्वा सेट्","atideśa","ktvā with the augment i does not count as marked with k."],
"1.2.19":["निष्ठा शीङ्स्विदिमिदिक्ष्विदिधृषः","niṣedha","After śī, svid, mid, kṣvid and dhṛṣ, the niṣṭhā with i does not count as marked with k."],
"1.2.25":["तृषिमृषिकृशेः काश्यपस्य","atideśa","After tṛṣ, mṛṣ and kṛś, ktvā with i optionally counts as marked with k."],
"1.2.26":["रलो व्युपधाद्धलादेः संश्च","atideśa","After a root that begins with a consonant and has i or u before its last consonant, ktvā and san with i optionally count as marked with k."],
"1.2.45":["अर्थवदधातुरप्रत्ययः प्रातिपदिकम्","saṃjñā","A meaningful form that is neither a root nor an affix is a prātipadika (nominal stem)."],
"1.2.46":["कृत्तद्धितसमासाश्च","saṃjñā","Forms ending in kṛt or taddhita affixes, and compounds, are also prātipadika."],
"1.3.1":["भूवादयो धातवः","saṃjñā","bhū and the rest are called dhātu (root)."],
"1.3.2":["उपदेशेऽजनुनासिक इत्","saṃjñā","A nasalised vowel in the original statement is an it-marker."],
"1.3.3":["हलन्त्यम्","saṃjñā","A final consonant in the original statement is an it-marker."],
"1.3.7":["चुटू","saṃjñā","An initial c-class or ṭ-class consonant of an affix is an it-marker."],
"1.3.8":["लशक्वतद्धिते","saṃjñā","An initial l, ś or k-class consonant of an affix, except a taddhita, is an it-marker."],
"1.3.9":["तस्य लोपः","vidhi","The it-marker is elided."],
"1.3.12":["अनुदात्तङित आत्मनेपदम्","vidhi","After a root marked with ṅ or with an anudātta vowel, ātmanepada endings are used."],
"1.3.13":["भावकर्मणोः","vidhi","Ātmanepada endings are used to express the action or the object."],
"1.3.17":["नेर्विशः","vidhi","After ni, viś takes the ātmanepada."],
"1.3.18":["परिव्यवेभ्यः क्रियः","vidhi","After pari, vi and ava, krī takes the ātmanepada."],
"1.3.19":["विपराभ्यां जेः","vidhi","After vi and parā, ji takes the ātmanepada."],
"1.3.22":["समवप्रविभ्यः स्थः","vidhi","After sam, ava, pra and vi, sthā takes the ātmanepada."],
"1.3.29":["समो गम्यृच्छिप्रच्छिस्वरत्यर्तिश्रुविदिभ्यः","vidhi","After sam, gam and some others take the ātmanepada when there is no object."],
"1.3.72":["स्वरितञितः कर्त्रभिप्राये क्रियाफले","vidhi","After a root marked with ñ or with a svarita vowel, ātmanepada endings are used when the fruit of the action goes to the agent."],
"1.3.74":["णिचश्च","vidhi","A root in ṇic takes the ātmanepada when the result of the action is for the agent."],
"1.3.78":["शेषात् कर्तरि परस्मैपदम्","vidhi","After the remaining roots, parasmaipada endings are used for the agent."],
"1.3.91":["द्युद्भ्यो लुङि","vidhi","In luṅ, dyut and the roots that follow it optionally take the parasmaipada."],
"1.4.3":["यू स्त्र्याख्यौ नदी","saṃjñā","Feminine words in long ī and ū are called nadī."],
"1.4.5":["वाऽऽमि","saṃjñā","Before ām, a feminine ī or ū that takes iyaṅ or uvaṅ is optionally called nadī; strī is excepted."],
"1.4.6":["ङिति ह्रस्वश्च","saṃjñā","Short i and u stems of the feminine, too, are optionally called nadī before the endings marked with ṅ."],
"1.4.7":["शेषो घ्यसखि","saṃjñā","The remaining words in short i and u, except sakhi, are called ghi."],
"1.4.8":["पतिः समास एव","saṃjñā","The word pati is called ghi only in a compound."],
"1.4.14":["सुप्तिङन्तं पदम्","saṃjñā","A form ending in a sup or tiṅ ending is a pada (word)."],
"1.4.18":["यचि भम्","saṃjñā","Before such an affix beginning with y or a vowel, the stem is called bha."],
"1.4.21":["बहुषु बहुवचनम्","vidhi","The plural is used for many."],
"1.4.22":["द्व्येकयोर्द्विवचनैकवचने","vidhi","The dual is used for two and the singular for one."],
"1.4.59":["उपसर्गाः क्रियायोगे","saṃjñā","pra and the rest are called upasarga when joined with a verb."],
"1.4.105":["युष्मद्युपपदे समानाधिकरणे स्थानिन्यपि मध्यमः","vidhi","The second person (madhyama) is used when yuṣmad is the subject, stated or understood."],
"1.4.107":["अस्मद्युत्तमः","vidhi","The first person (uttama) is used when asmad is the subject."],
"1.4.108":["शेषे प्रथमः","vidhi","In the remaining cases the third person (prathama) is used."],
"2.3.2":["कर्मणि द्वितीया","vidhi","The second case is used for the object."],
"2.3.13":["चतुर्थी सम्प्रदाने","vidhi","The fourth case is used for the recipient (sampradāna)."],
"2.3.18":["कर्तृकरणयोस्तृतीया","vidhi","The third case is used for the agent and the instrument."],
"2.3.28":["अपादाने पञ्चमी","vidhi","The fifth case is used for the point of departure (apādāna)."],
"2.3.36":["सप्तम्यधिकरणे च","vidhi","The seventh case is used for the location (adhikaraṇa)."],
"2.3.46":["प्रातिपदिकार्थलिङ्गपरिमाणवचनमात्रे प्रथमा","vidhi","The first case is used when only the stem meaning, gender, measure or number is expressed."],
"2.3.47":["सम्बोधने च","vidhi","The first case is also used in addressing someone."],
"2.3.50":["षष्ठी शेषे","vidhi","The sixth case is used for the remaining relations, such as owner and owned."],
"2.4.36":["अदो जग्धिर्ल्यप्ति किति","vidhi","Before lyap, and before a suffix in t marked with k, ad is replaced by jagdh."],
"2.4.37":["लुङ्सनोर्घसॢ","vidhi","In luṅ and before san, ad is replaced by ghas."],
"2.4.42":["हनो वध लिङि","vidhi","In āśīrliṅ, han is replaced by vadha."],
"2.4.43":["लुङि च","vidhi","In luṅ, too, han is replaced by vadha."],
"2.4.45":["इणो गा लुङि","vidhi","In luṅ, i ‘go’ is replaced by gā."],
"2.4.52":["अस्तेर्भूः","vidhi","Before an ārdhadhātuka, as is replaced by bhū."],
"2.4.53":["ब्रुवो वचिः","vidhi","Before an ārdhadhātuka, brū is replaced by vac."],
"2.4.72":["अदिप्रभृतिभ्यः शपः","vidhi","After ad and the roots that follow it, śap is dropped."],
"2.4.75":["जुहोत्यादिभ्यः श्लुः","vidhi","After hu and the roots that follow it, śap is replaced by ślu, that is, dropped."],
"2.4.77":["गातिस्थाघुपाभूभ्यः सिचः परस्मैपदेषु","vidhi","After gā, sthā, the ghu roots, pā and bhū, sic is dropped in the parasmaipada."],
"2.4.78":["विभाषा घ्राधेट्शाच्छासः","vidhi","After ghrā, dhe, śā, chā and sā, sic is optionally dropped in the parasmaipada."],
"2.4.79":["तनादिभ्यस्तथासोः","vidhi","After tan and the roots that follow it, sic is optionally dropped before ta and thās."],
"2.4.81":["आमः","vidhi","After ām, liṭ is dropped."],
"2.4.85":["लुटः प्रथमस्य डारौरसः","vidhi","The third-person endings of luṭ become ḍā, rau and ras."],
"3.1.1":["प्रत्ययः","adhikāra","Heading: what follows is called an affix (pratyaya)."],
"3.1.25":["सत्यापपाशरूपवीणातूलश्लोकसेनालोमत्वचवर्मवर्णचूर्णचुरादिभ्यो णिच्","vidhi","ṇic is added to satya and the rest and to the roots cur and the rest."],
"3.1.26":["हेतुमति च","vidhi","ṇic comes after a root also when someone causes the action."],
"3.1.32":["सनाद्यन्ता धातवः","saṃjñā","Forms ending in san and the other affixes of that group are called dhātu."],
"3.1.33":["स्यतासी लृलुटोः","vidhi","sya and tāsi are added before lṛṅ, lṛṭ and luṭ."],
"3.1.35":["कास्प्रत्ययादाममन्त्रे लिटि","vidhi","After kās and after a root made with a suffix, ām is added in liṭ, outside the mantras."],
"3.1.36":["इजादेश्च गुरुमतोऽनृच्छः","vidhi","Before liṭ, ām is added after a root that begins with a heavy vowel other than a and ā; ṛcch is excepted."],
"3.1.37":["दयायासश्च","vidhi","Before liṭ, ām is added after day, ay and ās, too."],
"3.1.40":["कृञ् चानुप्रयुज्यते लिटि","vidhi","After ām, the liṭ form of kṛ, bhū or as is added."],
"3.1.43":["च्लि लुङि","vidhi","Before luṅ, cli is added after the root."],
"3.1.44":["च्लेः सिच्","vidhi","cli is replaced by sic."],
"3.1.45":["शल इगुपधादनिटः क्सः","vidhi","After an aniṭ root that ends in ś, ṣ, s or h and has i, u or ṛ before it, cli is replaced by ksa."],
"3.1.48":["णिश्रिद्रुस्रुभ्यः कर्तरि चङ्","vidhi","After ṇi, śri, dru and sru, cli is replaced by caṅ when the agent is meant."],
"3.1.52":["अस्यतिवक्तिख्यातिभ्योऽङ्","vidhi","After as ‘throw’, vac and khyā, cli is replaced by aṅ."],
"3.1.53":["लिपिसिचिह्वश्च","vidhi","After lip, sic and hve, too, cli is replaced by aṅ."],
"3.1.54":["आत्मनेपदेष्वन्यतरस्याम्","vidhi","After lip, sic and hve, aṅ is optional in the ātmanepada."],
"3.1.55":["पुषादिद्युताद्यॢदितः परस्मैपदेषु","vidhi","In the parasmaipada, cli is replaced by aṅ after the puṣ group, the dyut group and roots marked with ḷ."],
"3.1.57":["इरितो वा","vidhi","After a root marked with ir, cli is optionally replaced by aṅ in the parasmaipada."],
"3.1.60":["चिण् ते पदः","vidhi","After pad, cli is replaced by ciṇ before ta."],
"3.1.61":["दीपजनबुधपूरितायिप्यायिभ्योऽन्यतरस्याम्","vidhi","After dīp, jan, budh, pūr, tāy and pyāy, cli is optionally replaced by ciṇ before ta."],
"3.1.66":["चिण् भावकर्मणोः","vidhi","Before ta, cli is replaced by ciṇ when the state or the object is meant."],
"3.1.67":["सार्वधातुके यक्","vidhi","yak is added before a sārvadhātuka affix that expresses the action or the object."],
"3.1.68":["कर्तरि शप्","vidhi","śap is added before a sārvadhātuka affix that expresses the agent."],
"3.1.69":["दिवादिभ्यः श्यन्","vidhi","śyan is added after div and the rest."],
"3.1.73":["स्वादिभ्यः श्नुः","vidhi","śnu is added after su and the rest."],
"3.1.74":["श्रुवः शृ च","vidhi","śru becomes śṛ, and takes śnu."],
"3.1.77":["तुदादिभ्यः शः","vidhi","śa is added after tud and the rest."],
"3.1.78":["रुधादिभ्यः श्नम्","vidhi","After rudh and the roots that follow it, śnam is added before a sārvadhātuka that expresses the agent."],
"3.1.79":["तनादिकृञ्भ्य उः","vidhi","u is added after tan and the rest and after kṛ."],
"3.1.81":["क्र्यादिभ्यः श्ना","vidhi","śnā is added after krī and the rest."],
"3.1.83":["हलः श्नः शानज्झौ","vidhi","After a consonant, śnā becomes śānac before hi."],
"3.1.96":["तव्यत्तव्यानीयरः","vidhi","The affixes tavyat, tavya and anīyar are added to a root."],
"3.1.133":["ण्वुल्तृचौ","vidhi","ṇvul and tṛc come after a root in the sense of the agent."],
"3.2.102":["निष्ठा","vidhi","The niṣṭhā affixes kta and ktavatu are added to a root to express the past."],
"3.2.110":["लुङ्","vidhi","luṅ is used for a past action."],
"3.2.111":["अनद्यतने लङ्","vidhi","laṅ is used for the past before today."],
"3.2.115":["परोक्षे लिट्","vidhi","liṭ is used for a past action that is not of today and that the speaker did not see."],
"3.2.123":["वर्तमाने लट्","vidhi","laṭ is used for the present."],
"3.3.10":["तुमुन्ण्वुलौ क्रियायां क्रियार्थायाम्","vidhi","tumun and ṇvul express an action for the sake of which another is done."],
"3.3.13":["लृट् शेषे च","vidhi","lṛṭ is used for the future in general."],
"3.3.15":["अनद्यतने लुट्","vidhi","luṭ is used for a future action that is not of today."],
"3.3.18":["भावे","vidhi","ghañ comes after a root to express the action itself."],
"3.3.115":["ल्युट् च","vidhi","lyuṭ, too, expresses the action itself in the neuter."],
"3.3.139":["लिङ्निमित्ते लृङ् क्रियातिपत्तौ","vidhi","lṛṅ is used for the future where liṅ could stand, when the action does not come about."],
"3.3.161":["विधिनिमन्त्रणामन्त्रणाधीष्टसंप्रश्नप्रार्थनेषु लिङ्","vidhi","liṅ is used for command, invitation, permission, polite request, inquiry and prayer."],
"3.3.162":["लोट् च","vidhi","loṭ is also used in those senses."],
"3.3.173":["आशिषि लिङ्लोटौ","vidhi","liṅ and loṭ are used for a blessing."],
"3.4.21":["समानकर्तृकयोः पूर्वकाले","vidhi","Of two actions with one agent, the earlier takes ktvā."],
"3.4.69":["लः कर्मणि च भावे चाकर्मकेभ्यः","vidhi","The l-affixes express the object and the agent, and after intransitive roots the action and the agent."],
"3.4.78":["तिप्तस्झिसिप्थस्थमिब्वस्मस् तातांझथासाथांध्वमिड्वहिमहिङ्","vidhi","The eighteen personal endings that replace l."],
"3.4.79":["टित आत्मनेपदानां टेरे","vidhi","In a lakāra marked with ṭ, the part of an ātmanepada ending from its last vowel onward becomes e."],
"3.4.80":["थासस्से","vidhi","In a lakāra marked with ṭ, thās becomes se."],
"3.4.81":["लिटस्तझयोरेशिरेच्","vidhi","The ta and jha of liṭ become eś and irec."],
"3.4.82":["परस्मैपदानां णलतुसुस्थलथुसणल्वमाः","vidhi","In liṭ, the parasmaipada endings become ṇal, atus, us, thal, athus, a, ṇal, va and ma."],
"3.4.83":["विदो लटो वा","vidhi","After vid ‘know’, the endings of laṭ optionally become ṇal and the rest."],
"3.4.84":["ब्रुवः पञ्चानामादित आहो ब्रुवः","vidhi","After brū, the first five endings optionally become ṇal and the rest, and brū then becomes āh."],
"3.4.86":["एरुः","vidhi","In loṭ, i becomes u."],
"3.4.87":["सेर्ह्यपिच्च","vidhi","In loṭ, si becomes hi, which is not treated as marked with p."],
"3.4.89":["मेर्निः","vidhi","In loṭ, mi becomes ni."],
"3.4.90":["आमेतः","vidhi","In loṭ, e becomes ām."],
"3.4.91":["सवाभ्यां वामौ","vidhi","In loṭ, e after s and v becomes va and am."],
"3.4.92":["आडुत्तमस्य पिच्च","vidhi","In loṭ, first-person endings take the augment āṭ and are treated as marked with p."],
"3.4.93":["एत ऐ","vidhi","In loṭ, e of the first person becomes ai."],
"3.4.99":["नित्यं ङितः","vidhi","In a lakāra marked with ṅ, the final s of a first-person ending is always dropped."],
"3.4.100":["इतश्च","vidhi","In a lakāra marked with ṅ, the final i of a parasmaipada ending is dropped."],
"3.4.101":["तस्थस्थमिपां तांतंतामः","vidhi","In a lakāra marked with ṅ, tas, thas, tha and mip become tām, tam, ta and am."],
"3.4.102":["लिङस्सीयुट्","vidhi","liṅ endings take the augment sīyuṭ."],
"3.4.103":["यासुट् परस्मैपदेषूदात्तो ङिच्च","vidhi","Parasmaipada endings of liṅ take the augment yāsuṭ, which is udātta and treated as marked with ṅ."],
"3.4.104":["किदाशिषि","atideśa","In a blessing, yāsuṭ is marked with k."],
"3.4.105":["झस्य रन्","vidhi","In liṅ, jha becomes ran."],
"3.4.106":["इटोऽत्","vidhi","In liṅ, iṭ becomes a."],
"3.4.107":["सुट् तिथोः","vidhi","The t and th of liṅ take the augment s."],
"3.4.108":["झेर्जुस्","vidhi","In liṅ, jhi becomes jus."],
"3.4.109":["सिजभ्यस्तविदिभ्यश्च","vidhi","After sic, after a reduplicated root and after vid, jhi becomes jus in a lakāra with ṅ."],
"3.4.110":["आतः","vidhi","Where sic has been dropped, jhi becomes jus only after ā."],
"3.4.111":["लङः शाकटायनस्यैव","vidhi","After a root in ā, jhi of laṅ optionally becomes jus."],
"3.4.112":["द्विषश्च","vidhi","After dviṣ, too, jhi of laṅ optionally becomes jus."],
"3.4.113":["तिङ्शित्सार्वधातुकम्","saṃjñā","tiṅ endings and affixes marked with ś are sārvadhātuka."],
"3.4.115":["लिट् च","saṃjñā","An ending of liṭ is called ārdhadhātuka."],
"3.4.116":["लिङाशिषि","saṃjñā","liṅ in a blessing is called ārdhadhātuka."],
"4.1.1":["ङ्याप्प्रातिपदिकात्","adhikāra","Heading: what follows is added after a feminine in ṅī or āp, or after a prātipadika."],
"4.1.2":["स्वौजसमौट्छष्टाभ्याम्भिस्ङेभ्याम्भ्यस्ङसिभ्याम्भ्यस्ङसोसाङ्ङ्योस्सुप्","vidhi","The twenty-one case endings (sup)."],
"4.1.4":["अजाद्यतष्टाप्","vidhi","ṭāp is added in the feminine after aja and the rest and after a stem in a."],
"4.1.5":["ऋन्नेभ्यो ङीप्","vidhi","Stems in ṛ and n take ṅīp in the feminine."],
"6.1.2":["अजादेर्द्वितीयस्य","atideśa","Of a root that begins with a vowel, the second syllable is doubled."],
"6.1.8":["लिटि धातोरनभ्यासस्य","vidhi","Before liṭ, a root that has not been doubled is doubled."],
"6.1.10":["श्लौ","vidhi","Before ślu, a root is doubled."],
"6.1.15":["वचिस्वपियजादीनां किति","vidhi","vac, svap, yaj and the like take samprasāraṇa before a suffix marked with k."],
"6.1.16":["ग्रहिज्यावयिव्यधिवष्टिविचतिवृश्चतिपृच्छतिभृज्जतीनां ङिति च","vidhi","grah, pracch and the like take samprasāraṇa before a suffix marked with k or ṅ."],
"6.1.17":["लिट्यभ्यासस्योभयेषाम्","vidhi","Before liṭ, the doubled syllable of vac, grah and the roots that go with them takes samprasāraṇa."],
"6.1.18":["स्वापेश्चङि","vidhi","Before caṅ, svāpi takes samprasāraṇa."],
"6.1.45":["आदेच उपदेशेऽशिति","vidhi","A root ending in e, o, ai or au takes ā, except before an affix marked with ś."],
"6.1.58":["सृजिदृशोर्झल्यमकिति","vidhi","sṛj and dṛś take the augment am before an affix beginning with a jhal that is not marked with k."],
"6.1.66":["लोपो व्योर्वलि","vidhi","v and y are dropped before a val consonant."],
"6.1.68":["हल्ङ्याब्भ्यो दीर्घात् सुतिस्यपृक्तं हल्","vidhi","A single-consonant su, ti or si is dropped after a consonant and after long ṅī and āp."],
"6.1.69":["एङ्ह्रस्वात् सम्बुद्धेः","vidhi","The consonant of a sambuddhi is dropped after a stem in e, o or a short vowel."],
"6.1.71":["ह्रस्वस्य पिति कृति तुक्","vidhi","A short vowel at the end of a root takes t before a kṛt suffix marked with p."],
"6.1.73":["छे च","vidhi","A short vowel takes the augment tuk before ch."],
"6.1.76":["पदान्ताद्वा","vidhi","A long vowel at the end of a word optionally takes t before ch."],
"6.1.77":["इको यणचि","vidhi","i, u, ṛ and ḷ become y, v, r and l before a vowel."],
"6.1.78":["एचोऽयवायावः","vidhi","e, o, ai, au become ay, av, āy, āv before a vowel."],
"6.1.87":["आद्गुणः","vidhi","a or ā and a following vowel are together replaced by guṇa."],
"6.1.88":["वृद्धिरेचि","vidhi","a or ā and a following e, o, ai or au are together replaced by vṛddhi."],
"6.1.90":["आटश्च","vidhi","The augment āṭ and a following vowel are together replaced by vṛddhi."],
"6.1.93":["औतोऽम्शसोः","vidhi","A word in o and the vowel of am or śas are together replaced by ā."],
"6.1.96":["उस्यपदान्तात्","vidhi","a or ā that is not the end of a word, and a following us, become the latter alone."],
"6.1.97":["अतो गुणे","vidhi","A non-final a and a following guṇa vowel are together replaced by the later one."],
"6.1.101":["अकः सवर्णे दीर्घः","vidhi","A simple vowel and a following similar vowel are together replaced by the long vowel."],
"6.1.102":["प्रथमयोः पूर्वसवर्णः","vidhi","Before a vowel of the first or second case, both vowels are replaced by the long form of the first."],
"6.1.103":["तस्माच्छसो नः पुंसि","vidhi","After that long vowel, the s of śas becomes n in the masculine."],
"6.1.104":["नादिचि","niṣedha","Not after a or ā when a vowel other than a (ic) follows."],
"6.1.107":["अमि पूर्वः","vidhi","Before the a of am, the earlier vowel alone replaces both."],
"6.1.108":["सम्प्रसारणाच्च","vidhi","After a samprasāraṇa, it and the following vowel are together replaced by the earlier one."],
"6.1.109":["एङः पदान्तादति","vidhi","e or o at the end of a word and a following a become the former alone."],
"6.1.110":["ङसिङसोश्च","vidhi","e or o and the a of ṅasi and ṅas are together replaced by the earlier vowel."],
"6.1.111":["ऋत उत्","vidhi","ṛ and the a of ṅasi and ṅas are together replaced by u."],
"6.1.112":["ख्यत्यात् परस्य","vidhi","After khy and ty that come from khi, khī, ti and tī, the a of ṅasi and ṅas becomes u."],
"6.1.113":["अतो रोरप्लुतादप्लुते","vidhi","ru after a short a becomes u before a short a."],
"6.1.114":["हशि च","vidhi","ru after a short a becomes u also before a voiced consonant."],
"6.1.125":["प्लुतप्रगृह्या अचि नित्यम्","vidhi","Prolated and pragṛhya vowels always stay as they are before a vowel."],
"6.1.131":["दिव उत्","vidhi","The final of the pada div becomes u."],
"6.1.132":["एतत्तदोः सुलोपोऽकोरनञ्समासे हलि","vidhi","The ending su of tad and etad is dropped before a consonant."],
"6.3.111":["ढ्रलोपे पूर्वस्य दीर्घोऽणः","vidhi","a, i and u before a dropped ḍh or r become long."],
"6.3.112":["सहिवहोरोदवर्णस्य","vidhi","The a of sah and vah becomes o when ḍh is dropped."],
"6.4.3":["नामि","vidhi","The final vowel of the stem is lengthened before nām."],
"6.4.4":["न तिसृचतसृ","niṣedha","Before nām, tisṛ and catasṛ do not become long."],
"6.4.6":["नृ च","vidhi","nṛ optionally becomes long before nām."],
"6.4.7":["नोपधायाः","vidhi","Before nām, the vowel before a final n becomes long."],
"6.4.8":["सर्वनामस्थाने चासम्बुद्धौ","vidhi","The penultimate vowel of a stem in n is lengthened before a sarvanāmasthāna, except in address."],
"6.4.10":["सान्तमहतः संयोगस्य","vidhi","The vowel before the n of a cluster ending in s, and of mahat, becomes long before a sarvanāmasthāna."],
"6.4.11":["अप्तृन्तृच्स्वसृनप्तृनेष्टृत्वष्टृक्षत्तृहोतृपोतृप्रशास्तॄणाम्","vidhi","The vowel of ap, of stems in tṛn and tṛc, of svasṛ, naptṛ and the like becomes long before a sarvanāmasthāna."],
"6.4.12":["इन्हन्पूषार्यम्णां शौ","vidhi","The vowel of stems in in, han, pūṣan and aryaman becomes long only before śi."],
"6.4.13":["सौ च","vidhi","It becomes long also before su, when this is not the vocative."],
"6.4.14":["अत्वसन्तस्य चाधातोः","vidhi","The penultimate vowel of a stem in atu or as is lengthened before su, except in address."],
"6.4.15":["अनुनासिकस्य क्विझलोः क्ङिति","vidhi","The vowel of a root in a nasal becomes long before kvip and before a hard-beginning suffix marked with k or ṅ."],
"6.4.24":["अनिदितां हल उपधायाः क्ङिति","vidhi","A root that ends in a consonant and is not marked with i loses the n before that consonant when a suffix marked with k or ṅ follows."],
"6.4.36":["हन्तेर्जः","vidhi","Before hi, han becomes ja."],
"6.4.37":["अनुदात्तोपदेशवनतितनोत्यादीनामनुनासिक लोपो झलि क्ङिति","vidhi","The final nasal of anudātta roots, van, tan and the rest is dropped before a jhal affix marked with k or ṅ."],
"6.4.38":["वा ल्यपि","vidhi","The nasal is optionally dropped before lyap."],
"6.4.42":["जनसनखनां सञ्झलोः","vidhi","jan, san and khan take ā before a jhal suffix marked with k or ṅ."],
"6.4.43":["ये विभाषा","vidhi","They optionally take ā before ya marked with k or ṅ."],
"6.4.44":["तनोतेर्यकि","vidhi","tan optionally takes ā before yak."],
"6.4.48":["अतो लोपः","vidhi","Final a is dropped before an ārdhadhātuka affix."],
"6.4.51":["णेरनिटि","vidhi","ṇi is dropped before an ārdhadhātuka affix without iṭ."],
"6.4.52":["निष्ठायां सेटि","vidhi","ṇi is dropped before a niṣṭhā with the augment i."],
"6.4.56":["ल्यपि लघुपूर्वात्","vidhi","ṇi after a light vowel and a consonant becomes ay before lyap."],
"6.4.62":["स्यसिच्सीयुट्तासिषु भावकर्मणोरुपदेशेऽज्झनग्रहदृशां वा चिण्वदिट् च","atideśa","In the passive, a root in a vowel, and han, grah and dṛś, may act before sya, sic, sīyuṭ and tāsi as before ciṇ, with i."],
"6.4.64":["आतो लोप इटि च","vidhi","Before i, or a vowel of an ārdhadhātuka marked with k or ṅ, final ā is dropped."],
"6.4.66":["घुमास्थागापाजहातिसां हलि","vidhi","The final of ghu roots, mā, sthā, gā, pā, hā and so becomes ī before a consonant-initial ārdhadhātuka affix marked with k or ṅ."],
"6.4.67":["एर्लिङि","vidhi","Before liṅ marked with k, the ā of the ghu roots, mā, sthā, gā, pā, hā and sā becomes e."],
"6.4.68":["वाऽन्यस्य संयोगादेः","vidhi","Before liṅ marked with k, the ā of another root that begins with a cluster optionally becomes e."],
"6.4.71":["लुङ्लङ्लृङ्क्ष्वडुदात्तः","vidhi","The stem takes the udātta augment aṭ before luṅ, laṅ and lṛṅ."],
"6.4.72":["आडजादीनाम्","vidhi","A stem beginning with a vowel takes the augment āṭ instead."],
"6.4.77":["अचि श्नुधातुभ्रुवां य्वोरियङुवङौ","vidhi","Before a vowel, the i and u of śnu, of a root and of bhrū become iyaṅ and uvaṅ."],
"6.4.78":["अभ्यासस्यासवर्णे","vidhi","In the doubled syllable, i and u become iy and uv before a different vowel."],
"6.4.79":["स्त्रियाः","vidhi","Before a vowel, strī takes iyaṅ."],
"6.4.80":["वाऽम्शसोः","vidhi","Before am and śas, strī optionally takes iyaṅ."],
"6.4.81":["इणो यण्","vidhi","The root i becomes y before a vowel."],
"6.4.82":["एरनेकाचोऽसंयोगपूर्वस्य","vidhi","Before a vowel, i after a single consonant becomes y in a stem of more than one syllable."],
"6.4.87":["हुश्नुवोः सार्वधातुके","vidhi","The u of hu and of śnu becomes v before a sārvadhātuka affix beginning with a vowel."],
"6.4.88":["भुवो वुग्लुङ्लिटोः","vidhi","Before a vowel of luṅ and liṭ, bhū takes the augment v."],
"6.4.92":["मितां ह्रस्वः","vidhi","The vowel of the roots called mit becomes short before ṇi."],
"6.4.93":["चिण्णमुलोर्दीर्घोऽन्यतरस्याम्","vidhi","Before ciṇ and ṇamul, the vowel of a mit root in ṇi is optionally long."],
"6.4.98":["गमहनजनखनघसां लोपः क्ङित्यनङि","vidhi","Before a vowel suffix marked with k or ṅ, but not aṅ, gam, han, jan, khan and ghas lose their vowel."],
"6.4.101":["हुझल्भ्यो हेर्धिः","vidhi","After hu and after a jhal, hi becomes dhi."],
"6.4.104":["चिणो लुक्","vidhi","After ciṇ, the ending is dropped."],
"6.4.105":["अतो हेः","vidhi","hi is dropped after a stem in a."],
"6.4.106":["उतश्च प्रत्ययादसंयोगपूर्वात्","vidhi","hi is dropped after the u of a suffix that no cluster precedes."],
"6.4.107":["लोपश्चास्यान्यतरस्यां म्वोः","vidhi","That u is optionally dropped before m and v."],
"6.4.108":["नित्यं करोतेः","vidhi","After kṛ, the u is always dropped before m and v."],
"6.4.109":["ये च","vidhi","It is dropped also before y."],
"6.4.110":["अत उत् सार्वधातुके","vidhi","The a of kṛ becomes u before a sārvadhātuka affix marked with k or ṅ."],
"6.4.111":["श्नसोरल्लोपः","vidhi","The a of śna and of as is dropped before a sārvadhātuka affix marked with k or ṅ."],
"6.4.112":["श्नाऽभ्यस्तयोरातः","vidhi","The ā of śnā and of a doubled root is dropped before a sārvadhātuka affix marked with k or ṅ."],
"6.4.113":["ई हल्यघोः","vidhi","That ā becomes ī before a consonant, except in ghu roots."],
"6.4.115":["भियोऽन्यतरस्याम्","vidhi","Before a sārvadhātuka that begins with a consonant and is marked with k or ṅ, the vowel of bhī optionally becomes i."],
"6.4.119":["घ्वसोरेद्धावभ्यासलोपश्च","vidhi","Roots called ghu, and as, take e before hi."],
"6.4.120":["अत एकहल्मध्येऽनादेशादेर्लिटि","vidhi","Before liṭ marked with k, a between two single consonants becomes e and the doubled syllable is dropped, if the first consonant is unchanged."],
"6.4.121":["थलि च सेटि","vidhi","The same happens before thal with i."],
"6.4.122":["तॄफलभजत्रपश्च","vidhi","The same happens to tṝ, phal, bhaj and trap."],
"6.4.124":["वा जॄभ्रमुत्रसाम्","vidhi","The same happens optionally to jṝ, bhram and tras."],
"6.4.125":["फणां च सप्तानाम्","vidhi","The same happens optionally to phaṇ and the six roots that follow it."],
"6.4.133":["श्वयुवमघोनामतद्धिते","vidhi","śvan, yuvan and maghavan, when they are bha, take samprasāraṇa before what is not a taddhita."],
"6.4.134":["अल्लोपोऽनः","vidhi","The a of an is dropped in a bha stem."],
"6.4.136":["विभाषा ङिश्योः","vidhi","The a of an is optionally dropped before ṅi and śī."],
"6.4.143":["टेः","vidhi","Before a suffix marked with ḍ, the last vowel and what follows it are dropped."],
"7.1.1":["युवोरनाकौ","vidhi","yu and vu become ana and aka."],
"7.1.3":["झोऽन्तः","vidhi","The jh of an affix becomes ant."],
"7.1.4":["अदभ्यस्तात्","vidhi","After a reduplicated root, jh becomes at."],
"7.1.5":["आत्मनेपदेष्वनतः","vidhi","In the ātmanepada, jh not preceded by a becomes at."],
"7.1.6":["शीङो रुट्","vidhi","After śī, the a that stands for jh takes the augment r."],
"7.1.9":["अतो भिस ऐस्","vidhi","After a stem in a, bhis becomes ais."],
"7.1.11":["नेदमदसोरकोः","niṣedha","After idam and adas without k, bhis does not become ais."],
"7.1.12":["टाङसिङसामिनात्स्याः","vidhi","After a stem in a, ṭā, ṅasi, ṅas become ina, āt, sya."],
"7.1.13":["ङेर्यः","vidhi","After a stem in a, ṅe becomes ya."],
"7.1.14":["सर्वनाम्नः स्मै","vidhi","After a pronoun in a, ṅe becomes smai."],
"7.1.15":["ङसिङ्योः स्मात्स्मिनौ","vidhi","After a pronoun in a, ṅasi and ṅi become smāt and smin."],
"7.1.16":["पूर्वादिभ्यो नवभ्यो वा","vidhi","After pūrva and the rest, nine in number, smāt and smin are optional."],
"7.1.17":["जसः शी","vidhi","After a pronoun in a, jas becomes śī."],
"7.1.18":["औङ आपः","vidhi","After a feminine in ā, au becomes śī."],
"7.1.19":["नपुंसकाच्च","vidhi","After a neuter stem, auṅ becomes śī."],
"7.1.20":["जश्शसोः शिः","vidhi","After a neuter stem, jas and śas become śi."],
"7.1.22":["षड्भ्यो लुक्","vidhi","After the numerals called ṣaṭ, jas and śas are dropped."],
"7.1.23":["स्वमोर्नपुंसकात्","vidhi","After a neuter stem, su and am are dropped."],
"7.1.24":["अतोऽम्","vidhi","After a neuter stem in a, su and am become am."],
"7.1.25":["अद्ड् डतरादिभ्यः पञ्चभ्यः","vidhi","After ḍatara and the rest, five in number, su and am become ad."],
"7.1.27":["युष्मदस्मद्भ्यां ङसोऽश्","vidhi","After yuṣmad and asmad, ṅas becomes aś."],
"7.1.28":["ङे प्रथमयोरम्","vidhi","After yuṣmad and asmad, ṅe and the endings of the first and second cases become am."],
"7.1.29":["शसो न","vidhi","After them, the first sound of śas becomes n."],
"7.1.30":["भ्यसो भ्यम्","vidhi","After them, bhyas becomes bhyam."],
"7.1.31":["पञ्चम्या अत्","vidhi","After them, bhyas of the fifth case becomes at."],
"7.1.32":["एकवचनस्य च","vidhi","The singular of the fifth case, too, becomes at."],
"7.1.33":["साम आकम्","vidhi","After them, sām becomes ākam."],
"7.1.34":["आत औ णलः","vidhi","After ā, ṇal becomes au."],
"7.1.37":["समासेऽनञ्पूर्वे क्त्वो ल्यप्","vidhi","In a compound whose first member is not nañ, ktvā becomes lyap."],
"7.1.52":["आमि सर्वनाम्नः सुट्","vidhi","After a pronoun in a or ā, ām takes the augment suṭ."],
"7.1.53":["त्रेस्त्रयः","vidhi","Before ām, tri becomes traya."],
"7.1.54":["ह्रस्वनद्यापो नुट्","vidhi","After a short vowel, a nadī stem and āp, ām takes the augment nuṭ."],
"7.1.55":["षट्चतुर्भ्यश्च","vidhi","After the numerals called ṣaṭ and after catur, ām takes the augment n."],
"7.1.59":["शे मुचादीनाम्","vidhi","muc and the rest take the augment n before śa."],
"7.1.63":["रभेरशब्लिटोः","vidhi","rabh takes the augment n before a vowel, except before śap and liṭ."],
"7.1.64":["लभेश्च","vidhi","labh, too, takes the augment n before a vowel, except before śap and liṭ."],
"7.1.69":["विभाषा चिण्णमुलोः","vidhi","Before ciṇ and ṇamul, labh optionally takes the augment n."],
"7.1.70":["उगिदचां सर्वनामस्थानेऽधातोः","vidhi","A stem marked with an ik vowel, and añc, takes the augment num before a sarvanāmasthāna."],
"7.1.72":["नपुंसकस्य झलचः","vidhi","A neuter stem in a jhal or a vowel takes the augment num before a sarvanāmasthāna."],
"7.1.73":["इकोऽचि विभक्तौ","vidhi","A neuter stem in an ik vowel takes the augment num before a vowel of a case ending."],
"7.1.75":["अस्थिदधिसक्थ्यक्ष्णामनङुदात्तः","vidhi","asthi, dadhi, sakthi and akṣi take anaṅ before a vowel ending from the third case on."],
"7.1.84":["दिव औत्","vidhi","Before su, the final of div becomes au."],
"7.1.85":["पथिमथ्यृभुक्षामात्","vidhi","Before su, the final of pathin, mathin and ṛbhukṣin becomes ā."],
"7.1.86":["इतोऽत् सर्वनामस्थाने","vidhi","Before a sarvanāmasthāna, the i of pathin and the like becomes a."],
"7.1.87":["थो न्थः","vidhi","Before a sarvanāmasthāna, the th of pathin and mathin becomes nth."],
"7.1.88":["भस्य टेर्लोपः","vidhi","When pathin and the like are bha, their last vowel and what follows it are dropped."],
"7.1.89":["पुंसोऽसुङ्","vidhi","Before a sarvanāmasthāna, puṃs takes asuṅ."],
"7.1.90":["गोतो णित्","atideśa","After go, a sarvanāmasthāna counts as marked with ṇ."],
"7.1.91":["णलुत्तमो वा","atideśa","In the first person, ṇal is only optionally marked with ṇ."],
"7.1.92":["सख्युरसम्बुद्धौ","atideśa","After sakhi, a sarvanāmasthāna counts as marked with ṇ, except in address."],
"7.1.93":["अनङ् सौ","vidhi","Before su, except in address, sakhi takes anaṅ."],
"7.1.94":["ऋदुशनस्पुरुदंसोऽनेहसां च","vidhi","Stems in ṛ, and uśanas and the rest, take anaṅ before su, except in address."],
"7.1.98":["चतुरनडुहोरामुदात्तः","vidhi","Before a sarvanāmasthāna, catur and anaḍuh take the augment ā."],
"7.2.1":["सिचि वृद्धिः परस्मैपदेषु","vidhi","Before sic in the parasmaipada, a final i, u or ṛ takes vṛddhi."],
"7.2.2":["अतो ल्रान्तस्य","vidhi","Before sic in the parasmaipada, a before a final r or l becomes long."],
"7.2.3":["वदव्रजहलन्तस्याचः","vidhi","Before sic in the parasmaipada, the vowel of vad, vraj and roots in a consonant takes vṛddhi."],
"7.2.4":["नेटि","niṣedha","When sic has i, the vowel of a root in a consonant does not take vṛddhi."],
"7.2.5":["ह्म्यन्तक्षणश्वसजागृणिश्व्येदिताम्","niṣedha","When sic has i, roots in h, m and y, and kṣaṇ, śvas, jāgṛ, ṇi, śvi and those marked with e, do not take vṛddhi."],
"7.2.7":["अतो हलादेर्लघोः","vidhi","When sic has i, a light a after an initial consonant optionally takes vṛddhi."],
"7.2.10":["एकाच उपदेशेऽनुदात्तात्","niṣedha","A one-vowel root that is anudātta in the original statement does not take iṭ."],
"7.2.11":["श्र्युकः किति","niṣedha","After śri and after a root in u, ū, ṛ or ṝ, a suffix marked with k takes no i."],
"7.2.13":["कृसृभृवृस्तुद्रुस्रुश्रुवो लिटि","niṣedha","After kṛ, sṛ, bhṛ, vṛ, stu, dru, sru and śru, liṭ does not take i."],
"7.2.15":["यस्य विभाषा","niṣedha","A root that takes i optionally anywhere takes none in the niṣṭhā."],
"7.2.35":["आर्धधातुकस्येड् वलादेः","vidhi","An ārdhadhātuka affix beginning with a val consonant takes the augment iṭ."],
"7.2.37":["ग्रहोऽलिटि दीर्घः","vidhi","After grah, the i becomes long, except in liṭ."],
"7.2.48":["तीषसहलुभरुषरिषः","vidhi","After iṣ, sah, lubh, ruṣ and riṣ, a suffix in t optionally takes i."],
"7.2.52":["वसतिक्षुधोरिट्","vidhi","After vas and kṣudh, ktvā and the niṣṭhā take i."],
"7.2.56":["उदितो वा","vidhi","After a root marked with u, ktvā optionally takes i."],
"7.2.58":["गमेरिट् परस्मैपदेषु","vidhi","After gam, a suffix in s takes i in the parasmaipada."],
"7.2.61":["अचस्तास्वत् थल्यनिटो नित्यम्","niṣedha","After a root in a vowel that never takes i before tās, thal does not take i either."],
"7.2.62":["उपदेशेऽत्वतः","niṣedha","The same holds for such a root that has a in the original statement."],
"7.2.63":["ऋतो भारद्वाजस्य","niṣedha","In Bhāradvāja’s view this holds only for roots in ṛ, so for the others i is optional."],
"7.2.65":["विभाषा सृजिदृशोः","vidhi","After sṛj and dṛś, thal optionally takes i."],
"7.2.70":["ऋद्धनोः स्ये","vidhi","After a root in ṛ and after han, sya takes the augment iṭ."],
"7.2.72":["स्तुसुधूञ्भ्यः परस्मैपदेषु","vidhi","After stu, su and dhū, sic takes i in the parasmaipada."],
"7.2.73":["यमरमनमातां सक् च","vidhi","yam, ram, nam and roots in ā take the augment s, and sic takes i, in the parasmaipada."],
"7.2.76":["रुदादिभ्यः सार्वधातुके","vidhi","After rud, svap, śvas, an and jakṣ, a sārvadhātuka that begins with a consonant other than y takes i."],
"7.2.79":["लिङः सलोपोऽनन्त्यस्य","vidhi","The non-final s of sārvadhātuka liṅ is dropped."],
"7.2.80":["अतो येयः","vidhi","After a, yā becomes iy."],
"7.2.81":["आतो ङितः","vidhi","After a, the ā of an ending marked with ṅ becomes iy."],
"7.2.85":["रायो हलि","vidhi","Before a case ending that begins with a consonant, rai becomes rā."],
"7.2.86":["युष्मदस्मदोरनादेशे","vidhi","yuṣmad and asmad take ā before a consonant ending that is not replaced."],
"7.2.87":["द्वितीयायां च","vidhi","They take ā also in the second case."],
"7.2.88":["प्रथमायाश्च द्विवचने भाषायाम्","vidhi","They take ā in the dual of the first case, in the spoken language."],
"7.2.89":["योऽचि","vidhi","They take y before a vowel ending that is not replaced."],
"7.2.90":["शेषे लोपः","vidhi","The final of yuṣmad and asmad is dropped before the remaining endings."],
"7.2.92":["युवावौ द्विवचने","vidhi","Up to m, they become yuva and āva when two are meant."],
"7.2.93":["यूयवयौ जसि","vidhi","They become yūya and vaya before jas."],
"7.2.94":["त्वाहौ सौ","vidhi","They become tva and aha before su."],
"7.2.95":["तुभ्यमह्यौ ङयि","vidhi","They become tubhya and mahya before ṅe."],
"7.2.96":["तवममौ ङसि","vidhi","They become tava and mama before ṅas."],
"7.2.97":["त्वमावेकवचने","vidhi","They become tva and ma in the singular."],
"7.2.99":["त्रिचतुरोः स्त्रियां तिसृचतसृ","vidhi","In the feminine, tri and catur become tisṛ and catasṛ."],
"7.2.100":["अचि र ऋतः","vidhi","Before a vowel, the ṛ of tisṛ and catasṛ becomes r."],
"7.2.102":["त्यदादीनामः","vidhi","The final of tyad and the rest becomes a before a vibhakti."],
"7.2.103":["किमः कः","vidhi","kim becomes ka before a vibhakti."],
"7.2.106":["तदोः सः सावनन्त्ययोः","vidhi","t and d of tyad and the rest, unless final, become s before su."],
"7.2.107":["अदस औ सुलोपश्च","vidhi","Before su, the final of adas becomes au, and su is dropped."],
"7.2.108":["इदमो मः","vidhi","Before su, the final of idam is m."],
"7.2.109":["दश्च","vidhi","Before a case ending, the d of idam becomes m."],
"7.2.110":["यः सौ","vidhi","Before su, the d of idam becomes y."],
"7.2.111":["इदोऽय् पुंसि","vidhi","Before su in the masculine, the id of idam becomes ay."],
"7.2.112":["अनाप्यकः","vidhi","From the third case on, before a vowel, the id of idam without k becomes an."],
"7.2.113":["हलि लोपः","vidhi","From the third case on, before a consonant, the id of idam without k is dropped."],
"7.2.115":["अचो ञ्णिति","vidhi","A final vowel takes vṛddhi before an affix marked with ñ or ṇ."],
"7.2.116":["अत उपधायाः","vidhi","A penultimate a takes vṛddhi before an affix marked with ñ or ṇ."],
"7.3.32":["हनस्तोऽचिण्णलोः","vidhi","Before a suffix marked with ñ or ṇ, except ciṇ and ṇal, the n of han becomes t."],
"7.3.33":["आतो युक् चिण्कृतोः","vidhi","A stem in ā takes the augment yuk before ciṇ and before a kṛt affix marked with ñ or ṇ."],
"7.3.34":["नोदात्तोपदेशस्य मान्तस्यानाचमेः","niṣedha","A root in m that has the udātta in its original form takes no vṛddhi, except ā-cam."],
"7.3.35":["जनिवध्योश्च","niṣedha","Before ciṇ and kṛt suffixes marked with ñ or ṇ, jan and vadh do not take vṛddhi."],
"7.3.36":["अर्तिह्रीव्लीरीक्नूयीक्ष्माय्यातां पुङ्णौ","vidhi","Roots in ā, and ṛ, hrī, vlī, rī, knūyī and kṣmāyī, take the augment p before ṇi."],
"7.3.37":["शाच्छासाह्वाव्यावेपां युक्","vidhi","śo, cho, so, hve, vye, ve and pā take the augment y before ṇi."],
"7.3.44":["प्रत्ययस्थात् कात् पूर्वस्यात इदाप्यसुपः","vidhi","a before the k of a suffix becomes i before āp."],
"7.3.52":["चजोः कु घिण्ण्यतोः","vidhi","A final c or j becomes a k-class sound before an affix marked with gh and before ṇyat."],
"7.3.54":["हो हन्तेर्ञ्णिन्नेषु","vidhi","Before a suffix marked with ñ or ṇ, or before n, the h of han becomes gh."],
"7.3.55":["अभ्यासाच्च","vidhi","After the doubled syllable, too, the h of han becomes gh."],
"7.3.56":["हेरचङि","vidhi","After the doubled syllable, the h of hi becomes gh, but not before caṅ."],
"7.3.57":["सन्लिटोर्जेः","vidhi","After the doubled syllable, the j of ji becomes g before san and liṭ."],
"7.3.58":["विभाषा चेः","vidhi","After the doubled syllable, the c of ci optionally becomes k before san and liṭ."],
"7.3.72":["क्सस्याचि","vidhi","Before a vowel, the a of ksa is dropped."],
"7.3.74":["शमामष्टानां दीर्घः श्यनि","vidhi","The eight roots beginning with śam become long before śyan."],
"7.3.76":["क्रमः परस्मैपदेषु","vidhi","Before a śit suffix in the parasmaipada, the vowel of kram becomes long."],
"7.3.77":["इषुगमियमां छः","vidhi","The final of iṣ, gam and yam becomes ch before an affix marked with ś."],
"7.3.78":["पाघ्राध्मास्थाम्नादाण्दृश्यर्त्तिसर्त्तिशदसदां पिबजिघ्रधमतिष्ठमनयच्छपश्यर्च्छधौशीयसीदाः","vidhi","Before an affix marked with ś, pā, ghrā, dhmā, sthā, mnā, dāṇ, dṛś, ṛ, sṛ, śad and sad become piba, jighra, dhama, tiṣṭha, mana, yaccha, paśya, ṛccha, dhau, śīya and sīda."],
"7.3.79":["ज्ञाजनोर्जा","vidhi","jñā and jan become jā before an affix marked with ś."],
"7.3.80":["प्वादीनां ह्रस्वः","vidhi","pū and the rest become short before a śit suffix."],
"7.3.83":["जुसि च","vidhi","Before jus, too, a final i, u or ṛ takes guṇa."],
"7.3.84":["सार्वधातुकार्धधातुकयोः","vidhi","A final ik vowel of the stem takes guṇa before sārvadhātuka and ārdhadhātuka affixes."],
"7.3.86":["पुगन्तलघूपधस्य च","vidhi","A stem in puk, and a light penultimate ik vowel, take guṇa before sārvadhātuka and ārdhadhātuka affixes."],
"7.3.89":["उतो वृद्धिर्लुकि हलि","vidhi","Where śap has been dropped, a root in u takes vṛddhi before an ending with p that begins with a consonant."],
"7.3.93":["ब्रुव ईट्","vidhi","After brū, an ending with p that begins with a consonant takes ī."],
"7.3.95":["तुरुस्तुशम्यमः सार्वधातुके","vidhi","After tu, ru, stu, śam and am, a sārvadhātuka that begins with a consonant optionally takes ī."],
"7.3.96":["अस्तिसिचोऽपृक्ते","vidhi","After as and sic, a single-consonant sārvadhātuka ending takes the augment īṭ."],
"7.3.98":["रुदश्च पञ्चभ्यः","vidhi","After rud and the four roots that follow it, a single-consonant ending takes ī."],
"7.3.99":["अड्गार्ग्यगालवयोः","vidhi","In the view of Gārgya and Gālava, that ending takes a instead."],
"7.3.100":["अदः सर्वेषाम्","vidhi","After ad, all agree that a single-consonant ending takes a."],
"7.3.101":["अतो दीर्घो यञि","vidhi","Final a is lengthened before a sārvadhātuka affix beginning with a yañ consonant."],
"7.3.102":["सुपि च","vidhi","Final a is lengthened before a case ending beginning with a yañ consonant."],
"7.3.103":["बहुवचने झल्येत्","vidhi","Final a becomes e before a plural case ending beginning with a jhal consonant."],
"7.3.104":["ओसि च","vidhi","Final a becomes e before os."],
"7.3.105":["आङि चापः","vidhi","Final ā of āp becomes e before āṅ (ṭā) and os."],
"7.3.106":["सम्बुद्धौ च","vidhi","Final ā of āp becomes e in the sambuddhi."],
"7.3.107":["अम्बाऽर्थनद्योर्ह्रस्वः","vidhi","A nadī stem, and ambā and the like, take a short vowel in the sambuddhi."],
"7.3.108":["ह्रस्वस्य गुणः","vidhi","A final short vowel takes guṇa in the sambuddhi."],
"7.3.109":["जसि च","vidhi","A final short vowel takes guṇa before jas."],
"7.3.110":["ऋतो ङिसर्वनामस्थानयोः","vidhi","Final ṛ takes guṇa before ṅi and a sarvanāmasthāna."],
"7.3.111":["घेर्ङिति","vidhi","A ghi stem takes guṇa before an ending marked with ṅ."],
"7.3.112":["आण्नद्याः","vidhi","After a nadī stem, an ending marked with ṅ takes the augment āṭ."],
"7.3.113":["याडापः","vidhi","After āp, an ending marked with ṅ takes the augment yāṭ."],
"7.3.114":["सर्वनाम्नः स्याड्ढ्रस्वश्च","vidhi","After a pronoun in ā, an ending marked with ṅ takes syāṭ, and the stem becomes short."],
"7.3.116":["ङेराम्नद्याम्नीभ्यः","vidhi","After a nadī stem, āp and nī, ṅi becomes ām."],
"7.3.117":["इदुद्भ्याम्","vidhi","After a nadī in short i or u, ṅi becomes ām."],
"7.3.118":["औत्","vidhi","After i and u, ṅi becomes au."],
"7.3.119":["अच्च घेः","vidhi","After a ghi stem, ṅi becomes au and the final becomes a."],
"7.3.120":["आङो नाऽस्त्रियाम्","vidhi","After a ghi stem, āṅ (ṭā) becomes nā, except in the feminine."],
"7.4.1":["णौ चङ्युपधाया ह्रस्वः","vidhi","Before ṇi followed by caṅ, the vowel before the final consonant becomes short."],
"7.4.3":["भ्राजभासभाषदीपजीवमीलपीडामन्यतरस्याम्","vidhi","For bhrāj, bhās, bhāṣ, dīp, jīv, mīl and pīḍ, this shortening is optional."],
"7.4.4":["लोपः पिबतेरीच्चाभ्यासस्य","vidhi","Before ṇi followed by caṅ, pā loses its vowel, and the doubled syllable has ī."],
"7.4.5":["तिष्ठतेरित्","vidhi","Before ṇi followed by caṅ, the vowel of sthā becomes i."],
"7.4.6":["जिघ्रतेर्वा","vidhi","For ghrā, this i is optional."],
"7.4.7":["उरृत्","vidhi","Before ṇi followed by caṅ, ṛ before the final consonant optionally stays ṛ."],
"7.4.10":["ऋतश्च संयोगादेर्गुणः","vidhi","Before liṭ, a root in ṛ that begins with a cluster takes guṇa."],
"7.4.16":["ऋदृशोऽङि गुणः","vidhi","Before aṅ, roots in ṛ and dṛś take guṇa."],
"7.4.19":["पतः पुम्","vidhi","Before aṅ, pat takes the augment p."],
"7.4.20":["वच उम्","vidhi","Before aṅ, vac takes the augment u."],
"7.4.21":["शीङः सार्वधातुके गुणः","vidhi","Before a sārvadhātuka, śī takes guṇa."],
"7.4.22":["अयङ् यि क्ङिति","vidhi","Before a suffix in y marked with k or ṅ, śī becomes śay."],
"7.4.25":["अकृत्सार्वधातुकयोर्दीर्घः","vidhi","A final vowel is lengthened before a y marked with k or ṅ, except in kṛt and sārvadhātuka affixes."],
"7.4.28":["रिङ् शयग्लिङ्क्षु","vidhi","Final ṛ becomes ri before śa, yak and liṅ."],
"7.4.29":["गुणोऽर्तिसंयोगाद्योः","vidhi","ṛ and a root in ṛ after a cluster take guṇa before yak and the yā of the benedictive."],
"7.4.40":["द्यतिस्यतिमास्थामित्ति किति","vidhi","do, so, mā and sthā take i before a suffix in t marked with k."],
"7.4.42":["दधातेर्हिः","vidhi","dhā becomes hi before a suffix in t marked with k."],
"7.4.46":["दो दद् घोः","vidhi","dā, called ghu, becomes dad before a suffix in t marked with k."],
"7.4.48":["अपो भि","vidhi","Before a suffix in bh, the final of ap becomes t."],
"7.4.49":["सः स्यार्धधातुके","vidhi","s becomes t before an ārdhadhātuka in s."],
"7.4.50":["तासस्त्योर्लोपः","vidhi","The s of tās and as is dropped before an affix beginning with s."],
"7.4.51":["रि च","vidhi","Before a suffix in r, the s of tās and of as is dropped."],
"7.4.52":["ह एति","vidhi","Before e, the s of tās and of as becomes h."],
"7.4.59":["ह्रस्वः","vidhi","The vowel of the reduplicated syllable becomes short."],
"7.4.60":["हलादिः शेषः","vidhi","Of the consonants of the doubled syllable, only the first remains."],
"7.4.61":["शर्पूर्वाः खयः","vidhi","In the doubled syllable, of a sibilant and the hard stop after it, the stop remains."],
"7.4.62":["कुहोश्चुः","vidhi","In the doubled syllable, a sound of the ka class, and h, becomes one of the ca class."],
"7.4.66":["उरत्","vidhi","In the doubled syllable, ṛ becomes ar."],
"7.4.67":["द्युतिस्वाप्योः सम्प्रसारणम्","vidhi","The doubled syllable of dyut and svāpi takes samprasāraṇa."],
"7.4.68":["व्यथो लिटि","vidhi","Before liṭ, the doubled syllable of vyath takes samprasāraṇa."],
"7.4.69":["दीर्घ इणः किति","vidhi","Before liṭ marked with k, the doubled syllable of i ‘go’ becomes long."],
"7.4.70":["अत आदेः","vidhi","Before liṭ, a at the beginning of the doubled syllable becomes long."],
"7.4.71":["तस्मान्नुड् द्विहलः","vidhi","After that ā, a root with two consonants takes the augment n."],
"7.4.73":["भवतेरः","vidhi","Before liṭ, the vowel of the doubled syllable of bhū becomes a."],
"7.4.79":["सन्यतः","vidhi","In the doubled syllable, a becomes i, as before san."],
"7.4.80":["ओः पुयण्ज्यपरे","vidhi","In the doubled syllable, u becomes i before a labial, a semivowel or j that is followed by a."],
"7.4.81":["स्रवतिशृणोतिद्रवतिप्रवतिप्लवतिच्यवतीनां वा","vidhi","For sru, śru, dru, pru, plu and cyu, this i is optional."],
"7.4.94":["दीर्घो लघोः","vidhi","Before a light syllable, a light vowel of the doubled syllable becomes long."],
"7.4.95":["अत् स्मृदॄत्वरप्रथम्रदस्तॄस्पशाम्","vidhi","In the doubled syllable of smṛ, dṝ, tvar, prath, mrad, stṝ and spaś, a stands."],
"7.4.96":["विभाषा वेष्टिचेष्ट्योः","vidhi","In the doubled syllable of veṣṭ and ceṣṭ, a is optional."],
"7.4.97":["ई च गणः","vidhi","The doubled syllable of gaṇ has ī or a."],
"8.2.3":["न मु ने","niṣedha","For the change to nā, the change to mu counts as done."],
"8.2.7":["नलोपः प्रातिपदिकान्तस्य","vidhi","The final n of a prātipadika that is a pada is dropped."],
"8.2.8":["न ङिसम्बुद्ध्योः","niṣedha","The final n is not dropped before ṅi and in the vocative."],
"8.2.23":["संयोगान्तस्य लोपः","vidhi","The final of a pada ending in a conjunct is dropped."],
"8.2.24":["रात्सस्य","vidhi","After r, only s is dropped at the end of a cluster."],
"8.2.25":["धि च","vidhi","Before a suffix in dh, s is dropped."],
"8.2.26":["झलो झलि","vidhi","Between two consonants other than nasals and semivowels, s is dropped."],
"8.2.27":["ह्रस्वादङ्गात्","vidhi","After a stem in a short vowel, s is dropped before such a consonant."],
"8.2.28":["इट ईटि","vidhi","After i and before ī, s is dropped."],
"8.2.29":["स्कोः संयोगाद्योरन्ते च","vidhi","An s or k at the beginning of a cluster is dropped at the end of a pada or before a stop or sibilant."],
"8.2.30":["चोः कुः","vidhi","A c-class consonant becomes the matching k-class consonant before a jhal or at the end of a pada."],
"8.2.31":["हो ढः","vidhi","h becomes ḍh before a jhal and at the end of a word."],
"8.2.32":["दादेर्धातोर्घः","vidhi","The h of a root that begins with d becomes gh there."],
"8.2.35":["आहस्थः","vidhi","Before a stop or sibilant, the h of āh becomes th."],
"8.2.36":["व्रश्चभ्रस्जसृजमृजयजराजभ्राजच्छशां षः","vidhi","The final of vraśc, bhrasj, sṛj, mṛj, yaj, rāj, bhrāj, and of roots in ch and ś, becomes ṣ before a jhal or at the end of a pada."],
"8.2.37":["एकाचो बशो भष् झषन्तस्य स्ध्वोः","vidhi","b, g and ḍ, d at the beginning of a one-vowel root ending in jhaṣ become aspirates before s and dhv and at the end of a word."],
"8.2.38":["दधस्तथोश्च","vidhi","Before t, th, s and dhv, the d of the doubled dhā becomes dh."],
"8.2.39":["झलां जशोऽन्ते","vidhi","A jhal at the end of a pada becomes the matching jaś."],
"8.2.40":["झषस्तथोर्धोऽधः","vidhi","After a jhaṣ, t and th become dh, except after dhā."],
"8.2.41":["षढोः कः सि","vidhi","ṣ and ḍh become k before s."],
"8.2.42":["रदाभ्यां निष्ठातो नः पूर्वस्य च दः","vidhi","After r and d, the t of the niṣṭhā becomes n, and so does the d before it."],
"8.2.43":["संयोगादेरातो धातोर्यण्वतः","vidhi","After a root in ā that begins with a cluster containing a semivowel, the t of the niṣṭhā becomes n."],
"8.2.44":["ल्वादिभ्यः","vidhi","After lū and the roots that follow it in the list, the t of the niṣṭhā becomes n."],
"8.2.45":["ओदितश्च","vidhi","After a root marked with o, too, the t of the niṣṭhā becomes n."],
"8.2.51":["शुषः कः","vidhi","After śuṣ, the t of the niṣṭhā becomes k."],
"8.2.52":["पचो वः","vidhi","After pac, the t of the niṣṭhā becomes v."],
"8.2.56":["नुदविदोन्दत्राघ्राह्रीभ्योऽन्यतरस्याम्","vidhi","After nud, vid, und, trā, ghrā and hrī, the t of the niṣṭhā optionally becomes n."],
"8.2.66":["ससजुषो रुः","vidhi","The final s of a pada, and of sajuṣ, becomes ru."],
"8.2.68":["अहन्","vidhi","The final n of the pada ahan becomes ru."],
"8.2.69":["रोऽसुपि","vidhi","When no case ending follows, the final n of ahan becomes r."],
"8.2.75":["दश्च","vidhi","Before si, the final d of a root that is a pada optionally becomes ru."],
"8.2.80":["अदसोऽसेर्दादु दो मः","vidhi","After the d of adas without s, the vowel becomes u or ū, and the d becomes m."],
"8.2.81":["एत ईद्बहुवचने","vidhi","In the plural, after the d of adas, e becomes ī, and the d becomes m."],
"8.3.4":["अनुनासिकात् परोऽनुस्वारः","vidhi","Where the vowel before ru is not nasal, it takes an anusvāra."],
"8.3.7":["नश्छव्यप्रशान्","vidhi","n at the end of a word becomes ru before ch, ṭh, th, c, ṭ or t that am follows, except in praśān."],
"8.3.13":["ढो ढे लोपः","vidhi","ḍh is dropped before ḍh."],
"8.3.14":["रो रि","vidhi","r is dropped before r."],
"8.3.15":["खरवसानयोर्विसर्जनीयः","vidhi","The final r of a pada becomes visarga before khar or in a pause."],
"8.3.17":["भोभगोअघोअपूर्वस्य योऽशि","vidhi","ru after bho, bhago, agho and after a or ā becomes y before a voiced sound."],
"8.3.19":["लोपः शाकल्यस्य","vidhi","y and v at the end of a word after a or ā are optionally dropped before a voiced sound, according to Śākalya."],
"8.3.22":["हलि सर्वेषाम्","vidhi","That y is dropped before a consonant, according to all."],
"8.3.23":["मोऽनुस्वारः","vidhi","The final m of a pada becomes anusvāra before a consonant."],
"8.3.24":["नश्चापदान्तस्य झलि","vidhi","Non-final n and m become anusvāra before a jhal."],
"8.3.32":["ङमो ह्रस्वादचि ङमुण्नित्यम्","vidhi","After a short vowel, a ṅam at the end of a word gives its double to a following vowel."],
"8.3.34":["विसर्जनीयस्य सः","vidhi","A visarjanīya becomes s before khar."],
"8.3.36":["वा शरि","vidhi","Before śar, the visarjanīya optionally stays."],
"8.3.58":["नुम्विसर्जनीयशर्व्यवायेऽपि","vidhi","The change to ṣ takes place even across n, a visarjanīya or a sibilant."],
"8.3.59":["आदेशप्रत्यययोः","vidhi","The s of a replacement or an affix becomes ṣ after an iṇ or k-class sound."],
"8.3.60":["शासिवसिघसीनां च","vidhi","The s of śās, vas and ghas, too, becomes ṣ."],
"8.3.65":["उपसर्गात् सुनोतिसुवतिस्यतिस्तौतिस्तोभतिस्थासेनयसेधसिचसञ्जस्वञ्जाम्","vidhi","After the i or u of an upasarga, the s of su, sthā and others becomes ṣ."],
"8.3.78":["इणः षीध्वंलुङ्लिटां धोऽङ्गात्","vidhi","After a stem in a vowel other than a, in h or in a semivowel, the dh of ṣīdhvam, luṅ and liṭ becomes ḍh."],
"8.3.79":["विभाषेटः","vidhi","When i comes between, this ḍh is optional."],
"8.4.1":["रषाभ्यां नो णः समानपदे","vidhi","After r and ṣ in the same pada, n becomes ṇ."],
"8.4.2":["अट्कुप्वाङ्नुम्व्यवायेऽपि","vidhi","n becomes ṇ after r or ṣ even when vowels, h, y, v, r, k-class, p-class, āṅ or num intervene."],
"8.4.14":["उपसर्गादसमासेऽपि णोपदेशस्य","vidhi","After an upasarga with r, the n of a root taught with ṇ becomes ṇ, even outside a compound."],
"8.4.16":["आनि लोट्","vidhi","The n of āni in loṭ becomes ṇ after such an upasarga."],
"8.4.40":["स्तोः श्चुना श्चुः","vidhi","s and t-class sounds become ś and c-class sounds next to ś or c-class sounds."],
"8.4.41":["ष्टुना ष्टुः","vidhi","s and t-class sounds become ṣ and ṭ-class sounds next to ṣ or ṭ-class sounds."],
"8.4.45":["यरोऽनुनासिकेऽनुनासिको वा","vidhi","A yar at the end of a word optionally becomes a nasal before a nasal."],
"8.4.53":["झलां जश् झशि","vidhi","A jhal becomes the matching jaś before a jhaś."],
"8.4.54":["अभ्यासे चर्च","vidhi","In the reduplicated syllable, an aspirate loses its breath."],
"8.4.55":["खरि च","vidhi","A jhal becomes the matching car before khar."],
"8.4.56":["वाऽवसाने","vidhi","A jhal optionally becomes car in a pause."],
"8.4.58":["अनुस्वारस्य ययि परसवर्णः","vidhi","Anusvāra becomes the nasal of the class of the following yay consonant."],
"8.4.59":["वा पदान्तस्य","vidhi","At the end of a word, the change of anusvāra is optional."],
"8.4.60":["तोर्लि","vidhi","A t-class sound becomes like l before l."],
"8.4.62":["झयो होऽन्यतरस्याम्","vidhi","h after a jhay optionally becomes like the sound before it."],
"8.4.63":["शश्छोऽटि","vidhi","ś after a jhay optionally becomes ch before aṭ (and am)."],
"8.4.65":["झरो झरि सवर्णे","vidhi","After a consonant, a stop is optionally dropped before a stop of the same class."]
};
if(typeof module!=='undefined'&&module.exports) module.exports=S; else root.PDSutras=S; })(typeof self!=='undefined'?self:globalThis);

// The whole toolkit: derive, find, join, scan, convert. Works in a browser and in Node.
(function(root){
const node=typeof require!=='undefined'&&typeof module!=='undefined', q=(f,g)=>node?require('./'+f+'.js'):root[g];
const T=q('text','PDText'), K=q('core','PDCore'), N=q('noun','PDNoun'), V=q('verb','PDVerb'), S=q('sandhi','PDSandhi'), M=q('metre','PDMetre'), {ROOTS,GANA,NOUNS}=q('roots','PDRoots'), SU=q('sutras','PDSutras');
const GEN={m:'masculine',f:'feminine',n:'neuter'}, CASE=['1st case','2nd case','3rd case','4th case','5th case','6th case','7th case','vocative'], NUM=['singular','dual','plural'], PER=['3rd person','2nd person','1st person'];
const UP=['pra','parA','apa','sam','anu','ava','nis','nir','dus','dur','vi','A','ni','aDi','api','ati','su','ud','aBi','prati','pari','upa'];
// A form is described by a small object: {k:'noun',stem,g,c,n} | {k:'verb',root,la,pr,pu,n,pa,up} | {k:'krt',root,kr,up,g,c,n}
function make(x){ const R=ROOTS[x.root];
  if(x.k==='noun'){ if(!N.can(x.stem,x.g)) throw Error('This version does not decline that stem in that gender.'); return N.decline(x.stem,x.g,x.c,x.n); }
  if(x.k==='verb'){ if(!V.lakaras(R,x.pr).includes(x.la)) throw Error('This version does not make that lakāra for this root.'); return V.conjugate(R,x.la,x.pr,x.pu,x.n,x.pr==='karmaRi'?'A':x.pa,x.up||''); }
  if(!V.krts(R).includes(x.kr)) throw Error('This version does not make that suffix for this root.'); return V.krdanta(R,x.kr,x.up||'',x.g,x.c,x.n); }
const dress=s=>{ const m=SU[s.s]||['','','']; return {...s,sutra:m[0],type:m[1],meaning:m[2]}; };
// Every form of x with its steps; the form `word` (SLP1) comes first
function derive(x,word){ const w=word&&T.norm(word), r=make(x).map(f=>({form:T.deva(f.form),slp:f.form,steps:f.steps.map(dress)})); if(w) r.sort((a,b)=>(T.norm(a.slp)!==w)-(T.norm(b.slp)!==w)); return r; }
const forms=x=>{ try{ return quiet(make)(x).map(f=>T.deva(f.form)); }catch(e){ return []; } };
function cell(x){ return x.k==='verb'?`${PER[x.pu]} ${NUM[x.n]}`:x.k==='krt'&&V.IND.includes(x.kr)?'':`${CASE[x.c]} ${NUM[x.n]}`; }
function what(x){ const R=ROOTS[x.root]; if(x.k==='verb') return V.LA[x.la][2]+(x.pr==='karmaRi'?', passive':R.p==='U'?(x.pa==='A'?', ātmanepada':', parasmaipada'):''); if(x.k==='krt'&&V.IND.includes(x.kr)) return 'indeclinable'; return GEN[x.g]; }
// [text] is Sanskrit in Devanagari, the rest is plain
function base(x){ if(x.k==='noun') return [[T.deva(x.stem)]]; const R=ROOTS[x.root]; return [...(x.up?[[T.deva(x.up)],' + ']:[]),'√',[T.deva(R.r)],...(R.g===10?[' + ṇic'+(R.caus?' (causative)':'')]:[]),...(x.k==='krt'?[' + '+V.KRT[x.kr][3]]:[])]; }
const known=s=>NOUNS.has(s)||s in N.OWN;
const note=x=>x.k==='noun'?(known(x.stem)?'':'if a stem'):`${ROOTS[x.root].en}, class ${ROOTS[x.root].own||ROOTS[x.root].g}`;

/* From a word back to its parts: all verbs and kṛdanta stems are made once and kept */
let verbs=null, stems=null, at=0;
const put=(m,k,v)=>{ const n=T.norm(k); m.has(n)?m.get(n).push(v):m.set(n,[v]); };
function quiet(f){ return (...a)=>{ const was=K.quick.on; K.quick.on=true; try{ return f(...a); } finally { K.quick.on=was; } }; }
function indexRoot(R){ for(const pr of ['kartari','karmaRi']) for(const la of V.lakaras(R,pr)) for(const pa of pr==='karmaRi'?['A']:R.p==='U'?['P','A']:[R.p]) for(let pu=0;pu<3;pu++) for(let n=0;n<3;n++) for(const f of V.conjugate(R,la,pr,pu,n,pa)) put(verbs,f.form,{k:'verb',root:R.id,la,pr,pa,pu,n});
  for(const kr of V.krts(R)) for(const f of V.stem(R,kr,'')) V.IND.includes(kr)?put(verbs,f.form,{k:'krt',root:R.id,kr}):put(stems,f.form+'.',{k:'krt',root:R.id,kr}); }
// Does a part of the work and returns how much is done, 0 to 1, so that a page can show it
function prepare(count=1e9){ if(!verbs){ verbs=new Map(); stems=new Map(); at=0; } for(const e=Math.min(ROOTS.length,at+count);at<e;at++) quiet(indexRoot)(ROOTS[at]); return at/ROOTS.length; }
const ENDS=['','a','A','i','I','u','U','f','an','in','as','at','vat','mat','is','us','ad','c'], TYAD=['tad','etad','yad','kim','asmad','yuzmad','idam','adas'], OWN=N.OWN;
function candidates(w){ const o=new Set([...TYAD,...Object.keys(OWN)]); for(let n=w.length;n>=Math.max(1,w.length-7);n--){ const p=w.slice(0,n); for(const e of ENDS) if(!(e&&T.isV(p[p.length-1]))) o.add(p+e); if(/[iIuU]$/.test(p)) o.add(p.slice(0,-1)+({i:'I',I:'i',u:'U',U:'u'})[p[p.length-1]]); if(/A$/.test(p)) o.add(p.slice(0,-1)+'a'); if(/a$/.test(p)) o.add(p.slice(0,-1)+'A'); if(/[eEoO]$/.test(p)) for(const v of 'aAiIuU') o.add(p.slice(0,-1)+v); } 
  for(const s of [...o]) if(/R/.test(s)&&/an$|[aA]$/.test(s)) o.add(s.replace(/R(?=a?n?$)/,'n')); return [...o]; }
function hitCells(k,w,o){ for(let c=0;c<8;c++) for(let n=0;n<3;n++){ if(c===7&&TYAD.includes(k.stem)) continue; const x={...k,c,n}; let f; try{ f=make(x); }catch(e){ if(k.stem in N.ONLY) continue; return; } if(f.some(y=>T.norm(y.form)===w)) o.push(x); } }
const pre=(a,b)=>{ let i=0; while(i<a.length&&a[i]===b[i]) i++; return i; };
const find=quiet(word=>{ const w0=T.word(word), w=T.norm(w0), hits=[]; prepare(); hits.push(...(verbs.get(w)||[]));
  // Upasargas: the word must be the upasarga joined to a form that is on the list
  const ups=UP.filter(u=>pre(u,w0)>=u.length-1); const tries=new Map();
  for(const u of ups) for(const key of tails(u,w)) for(const x of verbs.get(key)||[]){ const y=x.k==='verb'?(x.pr==='kartari'&&x.pa!=='A'&&V.turns(ROOTS[x.root],u)?null:{...x,up:u}):x.kr==='ktvA'?null:{...x,up:u}; if(y&&make(y).some(f=>T.norm(f.form)===w)) hits.push(y); }
  for(const r in V.TURN){ const R=ROOTS.find(y=>y.r===r&&!y.caus); for(const u of ups) if(V.turns(R,u)) for(const la of V.lakaras(R,'kartari')) for(let pu=0;pu<3;pu++) for(let n=0;n<3;n++){ const y={k:'verb',root:R.id,la,pr:'kartari',pa:'A',pu,n,up:u}; if(make(y).some(f=>T.norm(f.form)===w)&&!hits.some(h=>h.root===R.id&&h.up===u)) hits.push(y); } }
  if(/ya$/.test(w)) for(const u of ups) for(const R of ROOTS) if(V.krts(R).includes('ktvA')&&make({k:'krt',root:R.id,kr:'ktvA',up:u}).some(f=>T.norm(f.form)===w)) hits.push({k:'krt',root:R.id,kr:'ktvA',up:u});
  const seen=new Set(), krtAt=(s,up)=>{ for(const x of stems.get(s+'.')||[]) for(const g of ['m','f','n']){ const k=x.root+x.kr+up+g; if(seen.has(k)) continue; seen.add(k); if(['Rvul','tfc'].includes(x.kr)&&g==='n'||x.kr==='GaY'&&g!=='m'||x.kr==='lyuw'&&g!=='n') continue; hitCells({...x,...(up?{up}:{}),g},w,hits); } };
  for(const s of candidates(w0)){ for(const y of [s,s.replace(/A$/,'a'),s.replace(/tavatI$|tavaty.*$/,'tavat'),s.replace(/trI$/,'tf'),s.replace(/ikA?$/,'aka')]){ krtAt(y,''); if(stems) for(const u of ups) for(const t of tails(u,y)) krtAt(t,u); }
    const plain=/[aAiIuUfFeEoO]/.test(s)&&s.length>1; if(plain) for(const g of /^(as|yuz)mad$/.test(s)?['m']:['m','f','n']) if(N.can(s,g)&&(OWN[s]||TYAD.includes(s)||pre(s,w0)>=Math.min(s.length,2)-1)) hitCells({k:'noun',stem:s,g},w,hits); }
  return group(hits,w0); });
// What may stand after an upasarga in the word w, with vowel sandhi undone
function tails(u,w){ const o=new Set(), l=u[u.length-1], r=u.slice(0,-1); if(w.startsWith(u)) o.add(w.slice(u.length)); const t=w.slice(r.length); if(!w.startsWith(r)) return [];
  const add=(x,...v)=>{ if(t.startsWith(x)) v.forEach(y=>o.add(y+t.slice(x.length))); };
  if('aA'.includes(l)){ add('A','a','A'); add('e','i','I'); add('o','u','U'); add('ar','f'); add('E','e','E'); add('O','o','O'); } if(l==='i'){ add('y',''); add('I','i','I'); } if(l==='u'){ add('v',''); add('U','u','U'); } if(l==='m') add('M',''); if('sr'.includes(l)) add(t[0],''); if(l==='d') add(t[0],'');
  for(const x of [...o]){ if(x[0]==='R') o.add('n'+x.slice(1)); if(/^zW/.test(x)) o.add('sT'+x.slice(2)); if(/^cC/.test(x)) o.add(x.slice(1)); if(/^cC/.test(x)) o.add('S'+x.slice(2)); if(/R[iaAeo]/.test(x)) o.add(x.replace(/R(?=[^R]*$)/,'n')); } return [...o]; }
function group(hits,w){ const m=new Map(); for(const x of hits){ const key=JSON.stringify([x.k,x.stem,x.root,x.kr,x.up,x.g,x.la,x.pr,x.pa]); if(!m.has(key)) m.set(key,{x,base:base(x),what:what(x),note:note(x),cells:[]}); if(!m.get(key).cells.some(y=>y.cell===cell(x))) m.get(key).cells.push({cell:cell(x),x}); }
  const score=({x,cells})=>{ if(x.k==='noun'&&x.stem in N.OWN) return 6+(x.g!=='m')+(cells.every(c=>c.x.c===7)?30:0); let s=x.k==='verb'?20:x.k==='krt'?24:known(x.stem)?10:50; if(x.k==='krt'&&['tfc','Rvul','GaY','lyuw'].includes(x.kr)) s+=6; if(x.up) s+=1; if(x.k!=='noun'&&ROOTS[x.root].caus) s+=2; if(x.k==='verb'&&x.pr==='karmaRi') s+=1; if(x.k==='noun'){ if(!/a$/.test(x.stem)) s+=3; if(x.g!=='m') s+=1; if(cells.every(c=>c.x.c===7)) s+=30; if(/[eEoO]$/.test(x.stem)) s+=20; if(/as$/.test(x.stem)&&(x.g==='n')===(x.stem==='candramas')) s+=6; if(/as$/.test(x.stem)&&x.g==='f') s+=20; if(NOUNS.has(x.stem)&&x.g==='n'&&/a$/.test(x.stem)) s+=1; } return s; };
  const out=[...m.values()]; out.forEach(g=>{ g.score=score(g); g.cells.sort((a,b)=>(a.x.c===7)-(b.x.c===7)); }); return out.sort((a,b)=>a.score-b.score); }

// Joins words written with spaces; ! after a word marks a dual that stays apart
function join(text){ const p=text.trim().split(/[\s+]+/).filter(Boolean); if(p.length<2) throw Error('Type at least two words, with a space between them.'); if(p.length>40) throw Error('Type at most 40 words.'); const w=p.map(x=>[T.word(x.replace(/!/g,'')),/!$/.test(x)]);
  return w.slice(1).map((b,i)=>[T.deva(w[i][0]),T.deva(b[0]),S.join(w[i][0],b[0],w[i][1]).map(j=>({form:T.deva(j.form),note:j.note,steps:j.steps.map(dress)}))]); }
// The cells of the paradigm around x
function paradigm(x){ if(x.k==='krt'&&V.IND.includes(x.kr)) return null; const v=x.k==='verb', side=v?PER:CASE.slice(0,x.stem&&TYAD.includes(x.stem)?7:8); return {side,rows:side.map((_,i)=>[0,1,2].map(n=>{ const y=v?{...x,pu:i,n}:{...x,c:i,n}; return {x:y,forms:forms(y)}; }))}; }
const roots=()=>ROOTS.map(R=>({id:R.id,caus:!!R.caus,name:T.deva(R.r),g:R.g,gana:GANA[R.g],p:R.p,en:R.en,active:V.lakaras(R,'kartari'),passive:V.lakaras(R,'karmaRi'),krts:V.krts(R)}));
const api={derive,forms,find,prepare,join,scan:M.scan,convert:T.convert,scripts:()=>T.scripts,paradigm,roots,base,what,cell,note,stem:T.word,can:N.can,LA:V.LA,KRT:V.KRT,IND:V.IND,UP:UP.map(u=>[u,T.iast(u)]),GEN,CASE,NUM,PER,telugu:T.telugu,iast:T.iast,read:T.read,deva:T.deva};
if(node) module.exports=api; else root.PD=api;
})(typeof self!=='undefined'?self:globalThis);
