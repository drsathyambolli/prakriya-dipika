(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], W=window.HW, P=JSON.parse($('#pages').textContent);
let T=null, ready=null, post, next=1, word='', got=[], limit=3, now=null, turn=0, dict=0;
const wait=new Map(), el=(t,c,x)=>{ const e=document.createElement(t); if(c) e.className=c; if(x!==undefined) e.textContent=x; return e; };
// Sanskrit in the chosen script; the source is always Devanagari
const conv=x=>{ const s=$('#script').value; return s==='la'?W.iast(x):s==='te'?W.toTelugu(x):x; };
const skt=(e,x)=>{ const s=$('#script').value; e.textContent=conv(x); if(s==='la') e.removeAttribute('lang'); else e.lang=s; return e; };
const sk=(x,c)=>skt(el('span',c),x), small=t=>el('em','',t), say=(id,x)=>{ $(id).textContent=x; }, te=()=>$('#lang').value==='te';
const button=(x,f)=>{ const b=x instanceof Node?el('button'):el('button','',x); if(x instanceof Node) b.append(x); b.type='button'; b.onclick=f; return b; };

async function unpack(id){ const b=Uint8Array.from(atob($(id).textContent),c=>c.charCodeAt(0)); return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
const heard=m=>{ const w=wait.get(m.id); if(!w) return; if(w.each&&!m.error) w.each(m); if(m.done){ wait.delete(m.id); m.error?w.no(Error(m.error)):w.yes(m); } };
const call=(m,each)=>new Promise((yes,no)=>{ m.id=next++; wait.set(m.id,{yes,no,each}); post(m); });
// The engine runs in a worker, or in the page itself where a worker is refused
function open(){ return ready=ready||(async()=>{
  const [wasm,t]=await Promise.all([unpack('#wasm'),unpack('#texts')]); T=JSON.parse(new TextDecoder().decode(t));
  T.roots=T.dhatu.split('\n').slice(1).filter(Boolean).map(l=>l.split('\t')).map(([c,d,a])=>({c,d,a,r:bare(d)}));
  const glue=$('#glue').textContent, code=$('#worker').textContent, init=()=>call({op:'init',wasm});
  try{ const w=new Worker(URL.createObjectURL(new Blob([glue+'\n'+code],{type:'text/javascript'}))); post=m=>w.postMessage(m); w.onmessage=e=>heard(e.data);
    await new Promise((yes,no)=>{ w.onerror=()=>no(Error('worker')); init().then(yes,no); });
  }catch(e){ wait.clear(); const s=el('script'); s.textContent=glue+`\nwindow.HWork=(postMessage=>{let onmessage;${code}\nreturn onmessage;})(m=>setTimeout(()=>window.HHeard(m)));`; window.HHeard=heard; document.body.append(s); post=m=>window.HWork({data:m}); await init(); }
})().catch(e=>{ ready=null; throw e; }); }
const ask=async(op,...args)=>{ await open(); return (await call({op,args})).list; };
const why=e=>typeof DecompressionStream==='undefined'?'This browser is too old for the engine. Use Chrome 103, Safari 16.4, Firefox 113 or later.':String(e&&e.message||e);
// A form that sends its text to the engine, and says so while it waits
const form=(id,status,run)=>{ $(id).onsubmit=async e=>{ e.preventDefault(); say(status,'Working…'); try{ say(status,await run()||''); }catch(err){ say(status,why(err)); } }; };

/* Views */
function view(v){ if(!$('#v-'+v)) v='word'; $$('main>section').forEach(s=>s.hidden=s.id!=='v-'+v); $$('nav a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')); $('#tools').hidden=v==='script'||v==='about'; ['#lang','#short','#anu'].forEach(x=>$(x).closest('label').hidden=!/word|sandhi/.test(v)); }
addEventListener('hashchange',()=>view(location.hash.slice(1))); view(location.hash.slice(1));

/* Steps as a table */
const NAMES={varttika:'vārttika',dhatupatha:'Dhātupāṭha',kaumudi:'Kaumudī',kashika:'Kāśikā',unadi:'Uṇādipāṭha',linganushasanam:'Liṅgānuśāsana',phit:'Phiṭsūtra'};
const title=id=>{ const [k,c]=id.split(' '); return c?`${NAMES[k]||k} ${c}`:k; };
const main=s=>!(/^1\.3\.[2-9]$/.test(s.s)||s.names&&!s.added&&s.s!=='1.4.14'||/^(linganushasanam|dhatupatha) /.test(s.s));
const shorten=a=>a.map((s,i)=>({...s,n:i+1})).filter((s,i)=>!$('#short').checked||i===0||i===a.length-1||main(s));
function steps(all,finish){ const t=el('table','steps'), h=el('tr'), hd=el('thead'), b=el('tbody'); ['No.','Form','Sūtra','Explanation'].forEach(x=>{ const c=el('th','',x); c.scope='col'; h.append(c); }); hd.append(h); t.append(hd,b);
  const rows=shorten(all); rows.forEach((s,k)=>{ const tr=el('tr',(s.added?'added':'')+(finish&&k===rows.length-1?' last':'')), w=el('span','w');
    s.slots.forEach((x,n)=>{ if(n) w.append(' + '); x.parts.forEach(q=>w.append(skt(el(q.it?'s':'span'),q.t))); });
    const c=el('td'), d=el('td'), e=el('td'); c.append(w); d.append(el('span','no',title(s.s))); if(s.added) d.append(el('span','dag',' †')); if(s.sutra) d.append(' ',sk(s.sutra,'t')); if(s.carried.length&&$('#anu').checked){ const m=el('span','m anu'); s.carried.forEach(([n,w])=>{ const q=el('span'); q.append(sk(w)); if(n) q.append(el('i','',' '+n)); m.append(q,' '); }); d.append(m); }
    const x=el('span','x',(te()?s.te:s.g).replace(/^Heading: w/,'W')); if(te()) x.lang='te'; e.append(x); if(s.meaning) e.append(el('span','m',s.added&&!te()?s.meaning.split(':')[0]:s.meaning));
    s.adds.forEach(q=>{ if(P[q]){ const m=el('span','m'); m.append(sk(q),`: Harkare, Pratyayakośa, p. ${P[q]}`); e.append(m); } }); tr.append(el('td','',s.n),c,d,e); b.append(tr); });
  return t; }

/* Word: the list of analyses */
const GANA={BvAdi:1,adAdi:2,juhotyAdi:3,divAdi:4,svAdi:5,tudAdi:6,ruDAdi:7,tanAdi:8,kryAdi:9,curAdi:10}, SAN={Ric:'ṇic',san:'san'};
// The base of an analysis as [Sanskrit in Devanagari | plain text] pieces
function base(g){ const o=[]; if(g.kind==='noun') o.push([W.toDeva(g.stem)]); else if(g.kind==='tad') o.push([W.toDeva(g.stem)],' + '+(W.TAD[g.tad]||g.tad));
  else { g.root.up.forEach(u=>o.push([W.toDeva(u)],' + ')); o.push('√',[W.toDeva(g.root.root)]); g.root.sanadi.forEach(s=>o.push(' + '+(SAN[s]||s))); if(g.krt) o.push(' + '+(W.KRT[g.krt]||W.iast(W.toDeva(g.krt)))); } return o; }
const write=(p,o)=>{ o.forEach(x=>p.append(Array.isArray(x)?sk(x[0]):x)); return p; };
function list(){ const f=$('#found'); f.textContent='';
  got.slice(0,limit).forEach(g=>{ const r=el('div','a'), c=el('div','cells'), p=el('p');
    if(!g.known) p.append(small('if a stem: ')); write(p,base(g)); if(g.root) p.append(small(` class ${GANA[g.root.gana]||'–'}`)); p.append(small(', '+g.what));
    g.cells.forEach(x=>{ const b=button(x.cell||'derive',()=>derive(x.lisp,true).catch(e=>say('#say',why(e)))); b.setAttribute('aria-pressed',!!now&&x.lisp===now.lisp); c.append(b); }); r.append(p,c); f.append(r); });
  const m=$('#more'); m.hidden=got.length<=limit; m.textContent=`Show ${got.length-limit} less likely`; }
$('#more').onclick=()=>{ limit=1e3; list(); };

/* Word: one derivation */
async function derive(lisp,jump,want=word){ await open();
  const r=await call({op:'derive',lisp,word:want}); now={lisp,g:r.g,form:r.list[0].form,slp:r.list[0].slp1,steps:r.list[0].steps,all:[...new Set(r.list.map(x=>x.form))]};
  $('#out').hidden=false; draw(); if(got.length) list(); if(jump) $('#out').scrollIntoView({block:'start'}); await paradigm(); return now; }
function draw(){ const f=$('#form'); f.className=$('#script').value; skt(f,now.form); const p=$('#src'); p.textContent=''; write(p,base(now.g)).append(', '+[now.g.what,now.g.cell].filter(Boolean).join(', ')); $('#steps').replaceChildren(steps(now.steps,true)); }
$('#copy').onclick=async()=>{ const a=shorten(now.steps), q=a.map(s=>`${s.n}. ${s.slots.map(x=>x.parts.map(y=>y.it?`[${conv(y.t)}]`:conv(y.t)).join('')).join(' + ')}\t${title(s.s)}${s.added?' †':''} ${conv(s.sutra)}\t${te()?s.te:s.g}`);
  copy($('#copy'),[`${conv(now.form)} (${$('#src').textContent})`,...q,'Prakriyā-Dīpikā (Bolli Sathyam), built on vidyut-prakriya (Ambuda).'+(a.some(s=>s.added)?' † added to the engine’s steps.':'')].join('\n')); };
async function copy(b,x){ const was=b.textContent; try{ await navigator.clipboard.writeText(x); b.textContent='Copied'; }catch(e){ b.textContent='Copying is blocked here'; } setTimeout(()=>b.textContent=was,2000); }

/* Word: the paradigm around it */
const VAC=Object.keys(W.VAC), CASES=Object.keys(W.VIB), PERS=Object.keys(W.PUR);
async function paradigm(){ const me=now, e=W.sexp(me.lisp); if(e[0]==='kft'){ $('#para').hidden=true; return; }
  const verb=e[0]==='tiN', side=verb?PERS:CASES, head=me.lisp.replace(verb?/ \S+ \S+\)\)$/:/ \S+ \S+\)$/,''), lisps=side.flatMap(a=>VAC.map(b=>`${head} ${a} ${b}${verb?'))':')'}`));
  const forms=await ask('forms',lisps.join('\n')); if(now!==me) return; me.table={side:side.map(x=>verb?W.PUR[x]:W.VIB[x]),lisps,forms}; table(); }
function table(){ const m=now&&now.table; if(!m) return; const t=$('#ptable'), h=el('tr'), hd=el('thead'), b=el('tbody'); t.textContent=''; $('#para').hidden=false;
  const p=$('#ptitle'); p.textContent='Paradigm: '; write(p,base(now.g)).append(', '+now.g.what);
  h.append(el('th')); VAC.forEach(v=>{ const x=el('th','',W.VAC[v]); x.scope='col'; h.append(x); }); hd.append(h); t.append(hd,b);
  m.side.forEach((x,i)=>{ const tr=el('tr'), th=el('th','',x); th.scope='row'; tr.append(th); for(let j=0;j<3;j++){ const k=i*3+j, td=el('td');
    // A form with final d beside one with final t is the same word in another position
    m.forms[k].filter((f,_,a)=>!(f.endsWith('द्')&&a.includes(f.slice(0,-2)+'त्'))).forEach((f,n)=>{ if(n) td.append(', '); const q=button(conv(f),()=>derive(m.lisps[k],true,f).catch(e=>say('#say',why(e)))); skt(q,f); if(m.lisps[k]===now.lisp&&f===now.form) q.setAttribute('aria-current','true'); td.append(q); });
    if(!td.firstChild) td.textContent='–'; tr.append(td); } b.append(tr); }); }

/* Word: the search */
async function find(raw){ const me=++turn; word=raw; got=[]; limit=3; now=null; $('#out').hidden=true; list(); say('#say','Opening the engine…');
  try{ await open(); if(me!==turn) return; let first=true;
    const r=await call({op:'find',word:raw},m=>{ if(me!==turn||m.stopped) return; if(m.groups){ got=m.groups; list(); if(first&&got[0]&&got[0].score<=22){ first=false; derive(got[0].cells[0].lisp).catch(e=>say('#say',why(e))); } } if(!m.done) say('#say',`Searching the roots… ${Math.round(m.part*100)}%`); });
    if(me!==turn||r.stopped) return; if(!got.length) return say('#say','No form found. Check the spelling, undo any sandhi with the next word, or build the form from its parts.');
    say('#say',`${got.length} possible ${got.length===1?'analysis':'analyses'}, likelier ones first.`); if(first) await derive(got[0].cells[0].lisp);
  }catch(err){ if(me===turn) say('#say',why(err)); } }
$('#ask').onsubmit=e=>{ e.preventDefault(); find($('#word').value.trim()); };

/* Word: building a form */
const fill=(id,o)=>{ const s=$(id); s.textContent=''; o.forEach(([v,t])=>{ const p=el('option','',t); p.value=v; s.append(p); }); };
fill('#mu',[['','none'],...['pra','parA','apa','sam','anu','ava','nis','nir','dus','dur','vi','AN','ni','aDi','api','ati','su','ud','aBi','prati','pari','upa'].map(u=>[u,W.iast(W.toDeva(u))])]);
fill('#mt',[['','none'],...Object.entries(W.TAD)]); fill('#ml',Object.entries(W.LAK).filter(x=>x[0]!=='laN')); fill('#mp',[['kartari','kartari, active'],['karmaRi','karmaṇi, passive'],['BAve','bhāve, impersonal']]);
fill('#mo',Object.entries(W.PUR)); fill('#mg',Object.entries(W.LIN)); fill('#mc',Object.entries(W.VIB)); fill('#mn',Object.entries(W.VAC));
fill('#mx',['kta','ktavatu~','Satf~','SAnac','tavya','anIyar','Ryat','tfc','Rvu~l','GaY','lyu~w','ktin','ktvA','tumu~n','Ramu~l'].map(k=>[k,W.KRT[k]]));
const AVY=/^(ktvA|tumu~n|Ramu~l)$/;
function kind(){ const k=$('#mk').value; $$('#make label[class]').forEach(l=>l.hidden=!l.classList.contains(k)); const a=k==='krt'&&AVY.test($('#mx').value); ['#mg','#mc'].forEach(x=>{ if(a) $(x).closest('label').hidden=true; }); $('#mn').closest('label').hidden=a; }
$('#mk').onchange=$('#mx').onchange=kind; kind();
// A root as it is usually written, without its markers
function bare(d){ const nas=/[^aAiIuUfFxeEoO]i~$/.test(d.replace(/[\\^]/g,'')); let t=d.replace(/[\\^]/g,'').replace(/^(Yi|wu|qu)(?=.)/,'').replace(/^u~(?=.)/,'').replace(/i~r$/,''); if(/[aAiIuUfFxeEoO]~?[YNzwRrkcpmSs]$/.test(t)&&/~.$|[YN]$/.test(t)) t=t.slice(0,-1); t=t.replace(/(.)~$/,''); if(nas) t=t.slice(0,-1)+({k:'N',K:'N',g:'N',G:'N',c:'Y',C:'Y',j:'Y',J:'Y',w:'R',W:'R',q:'R',Q:'R',p:'m',P:'m',b:'m',B:'m'}[t.slice(-1)]||'n')+t.slice(-1); return t; }
const plain=s=>s.replace(/^zW/,'sT').replace(/^zw/,'st').replace(/^zR/,'sn').replace(/^z(?=.)/,'s').replace(/^R(?=.)/,'n');
const read=x=>ask('slp',x);
async function which(){ const x=$('#mr').value.trim(); if(!x) return fill('#mw',[]); const r=await read(x), CL=Object.keys(GANA);
  const hit=T.roots.filter(x=>x.r===r||plain(x.r)===r||x.d.replace(/[\\^]/g,'')===r||x.r.replace(/[aiu]$/,'')===r).sort((a,b)=>(a.d!=='qukf\\Y')-(b.d!=='qukf\\Y'));
  fill('#mw',hit.length?hit.map(x=>[`(${x.d} ${CL[+x.c.slice(0,2)-1]})`,`${W.toDeva(x.d)} ${W.toDeva(x.a)}, class ${+x.c.slice(0,2)}`]):[['','no such root']]); }
$('#mr').onchange=()=>which().catch(e=>say('#say',why(e)));
$('#make').onsubmit=async e=>{ e.preventDefault(); const v=x=>$(x).value, k=v('#mk'), end=`${v('#mg')} ${v('#mc')} ${v('#mn')}`; turn++;
  try{ say('#say','Opening the engine…'); await open(); let lisp;
    if(k==='noun'){ if(!v('#ms').trim()) return say('#say','Give a stem in Devanagari, IAST or Telugu script, for example राम.'); const s=await read(v('#ms').trim());
      const m=!v('#mt')&&v('#mg')!=='strI'&&!['Bavat','mahat'].includes(s)&&s.match(/^(.+)[vm]at$/), nyap=/[AI]$/.test(s)&&(v('#mg')==='strI'||v('#mt'))&&!/^(lakzmI|SrI|tantrI|tarI|strI|DI|BI|hrI)$/.test(s), t=v('#mt')||m&&'matup';
      const b=`(:${nyap?'nyAp':'prAtipadika'} ${m?m[1]:s})`; lisp=`(sup ${t?`(:tadDita ${b} ${t})`:b} ${end})`;
    }else{ if(!v('#mw')) await which(); if(!v('#mw')) return say('#say','Give a root from the Dhātupāṭha, for example गम् or भू.');
      const d=`(:DAtu ${v('#mw')}${v('#mu')?` (upasarga ${v('#mu')})`:''}${v('#ma')?' (sanAdi Ric)':''})`, x=v('#mx'), more=/^S/.test(x)?' (lakAra la~w) (prayoga kartari)':'';
      lisp=k==='verb'?`(tiN ${d} (${v('#ml')} ${v('#mp')} ${v('#mo')} ${v('#mn')}))`:AVY.test(x)?`(kft ${d} ${x})`:`(sup (:kft ${d} ${x}${more}) ${end})`; }
    word=''; got=[]; $('#found').textContent=''; $('#more').hidden=true; const n=await derive(lisp,true,'');
    say('#say',n.all.length>1?`The engine allows ${n.all.map(conv).join(', ')}. The first is shown.`:'');
  }catch(err){ say('#say',why(err)); } };

/* Sandhi */
let joined=null;
function drawJoin(){ const o=$('#jout'); o.textContent=''; (joined||[]).forEach(([a,b,rs])=>rs.forEach((r,i)=>{ const h=el('h2','eq'); if(i) h.append(small('or ')); h.append(sk(a),' + ',sk(b),' = ',sk(r.form,'res')); o.append(h); if(r.note) o.append(el('p','m',r.note)); o.append(r.steps.length?steps(r.steps):el('p','m',r.note?'Nothing else changes.':'No rule changes a sound here.')); })); }
form('#join','#jsay',async()=>{ joined=null; drawJoin(); joined=await ask('join',$('#jwords').value); drawJoin(); });

/* Sentence */
let split=null;
async function load(data){ say('#ssay','Opening the dictionary…'); await open(); dict=(await call({op:'load',data})).n; $('#dict').hidden=true; $('#sform').hidden=false; say('#ssay',''); }
$('#dget').onclick=async()=>{ say('#ssay','Fetching the dictionary…'); try{ const r=await fetch('dictionary.dipika.gz'); if(!r.ok) throw 0; await load(await r.arrayBuffer()); }catch(e){ say('#ssay','The dictionary is not beside this page. Choose the file dictionary.dipika.gz instead.'); $('#dpick').hidden=false; } };
$('#dfile').onchange=async e=>{ try{ if(e.target.files[0]) await load(await e.target.files[0].arrayBuffer()); }catch(err){ say('#ssay',why(err)); } };
const go=lisp=>{ location.hash='word'; view('word'); word=''; got=[]; list(); say('#say',''); derive(lisp,true,'').catch(e=>say('#say',why(e))); };
function reading(e){ const p=el('span'); const s=[]; if(/^\(tiN|:kft|^\(kft/.test(e.lisp)) p.append('√'); p.append(sk(e.lemma)); if(e.artha) p.append(' ',sk(e.artha,'art')); [e.what,e.cell].forEach(x=>x&&p.append(', '+x)); return p; }
function drawSplit(){ const o=$('#sout'); o.textContent=''; (split||[]).forEach(seg=>{ const t=el('table','words'), h=el('tr'), hd=el('thead'), b=el('tbody'); ['Word','Reading','Sandhi with the next word'].forEach(x=>{ const c=el('th','',x); c.scope='col'; h.append(c); }); hd.append(h); t.append(hd,b);
  seg.tokens.forEach((k,i)=>{ const tr=el('tr'), a=el('td'), c=el('td'), d=el('td'); a.append(k.entry&&k.entry.lisp?button(sk(k.word),()=>go(k.entry.lisp)):sk(k.word)); if(k.member) a.append('-');
    if(k.entry) c.append(reading(k.entry)); else c.append(small(k.member?'joined to the next word':'not in the dictionary'));
    if(k.others.length){ const q=el('details'), u=el('ul'); q.append(el('summary','',`${k.others.length}${k.others.length===12?' or more':''} other ${k.others.length===1?'reading':'readings'}`)); k.others.forEach(e=>{ const l=el('li'); l.append(e.lisp?button(reading(e),()=>go(e.lisp)):reading(e)); u.append(l); }); q.append(u); c.append(q); }
    const j=seg.joins[i], r=j?j.steps.filter(s=>!s.names&&!s.s.startsWith('1.3.')):[]; if(r.length){ d.append(sk(j.form)); d.append(el('span','m',r.map(s=>title(s.s)).join(', '))); } tr.append(a,c,d); b.append(tr); }); o.append(t); }); }
form('#sform','#ssay',async()=>{ split=null; drawSplit(); split=await ask('segment',$('#stext').value); drawSplit(); });

/* Metre */
let verse=null; const FIT={full:'whole verse',quarter:'whole quarters',part:'the beginning of a verse',near:'nearly'};
function drawMetre(){ const o=$('#mout'), m=verse; o.textContent=''; if(!m) return; const h=el('h2','eq'); if(m.name){ h.append(sk(m.name,'res')); h.append(small(', '+(m.fit==='near'?`but ${m.off} ${m.off===1?'syllable differs':'syllables differ'}`:FIT[m.fit]))); } else h.append('No metre found'); o.append(h);
  m.padas.forEach(p=>{ const d=el('div','pada'), l=el('div','syl'); p.syllables.forEach(s=>{ const x=el('span',(s.heavy?'g':'l')+(s.off?' off':'')); x.append(sk(s.t),el('b','',s.heavy?'–':'⏑')); l.append(x); }); d.append(l,el('p','m',[p.ganas,`${p.matras} mātrās`,p.note].filter(Boolean).join(' · '))); o.append(d); }); }
form('#metre','#msay',async()=>{ verse=null; drawMetre(); verse=await ask('scan',$('#mtext').value); drawMetre(); });

/* Script */
let listed=false; const names=async()=>{ if(listed) return; const a=await ask('schemes'); listed=true; fill('#cto',a.map(x=>[x,x])); fill('#cfrom',[['','recognise it'],...a.map(x=>[x,x])]); $('#cto').value='Telugu'; };
const wake=()=>{ if(location.hash==='#script') names().catch(e=>say('#csay',why(e))); }; addEventListener('hashchange',wake); wake();
form('#conv','#csay',async()=>{ await names(); const [t,f]=await ask('convert',$('#ctext').value,$('#cfrom').value,$('#cto').value); $('#cres').textContent=t; $('#cout').hidden=false; return $('#cfrom').value?'':`Read as ${f}.`; });
$('#ccopy').onclick=()=>copy($('#ccopy'),$('#cres').textContent);

$('#script').onchange=()=>{ if(now){ draw(); table(); } list(); drawJoin(); drawSplit(); drawMetre(); }; $('#lang').onchange=$('#short').onchange=$('#anu').onchange=()=>{ if(now) draw(); drawJoin(); };
})();
