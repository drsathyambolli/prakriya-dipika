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
