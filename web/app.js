(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], P=window.PD, ROOTS=P.roots();
let word='', got=[], limit=3, now=null, joined=null, verse=null, ready=null;
const el=(t,c,x)=>{ const e=document.createElement(t); if(c) e.className=c; if(x!==undefined) e.textContent=x; return e; };
// Sanskrit in the chosen script; the source is always Devanagari
const conv=x=>{ const s=$('#script').value; return s==='sa'?x:s==='la'?P.iast(P.read(x)):P.telugu(P.read(x)); };
const skt=(e,x)=>{ const s=$('#script').value; e.textContent=conv(x); if(s==='la') e.removeAttribute('lang'); else e.lang=s; return e; };
const sk=(x,c)=>skt(el('span',c),x), small=t=>el('em','',t), say=(id,x)=>{ $(id).textContent=x; }, te=()=>$('#lang').value==='te', why=e=>String(e&&e.message||e);
const button=(x,f)=>{ const b=el('button','',x); b.type='button'; b.onclick=f; return b; };
const write=(p,o)=>{ o.forEach(x=>p.append(Array.isArray(x)?sk(x[0]):x)); return p; };
// The list of verb forms is made once, in small parts, so that the page stays alive
const prepare=()=>ready=ready||(async()=>{ let k=0; while((k=P.prepare(6))<1){ say('#say',`Making the verb forms… ${Math.round(k*100)}%`); await new Promise(r=>setTimeout(r)); } })();

function view(v){ if(!v||!document.getElementById('v-'+v)) v='word'; $$('main>section').forEach(s=>s.hidden=s.id!=='v-'+v); $$('nav a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')); $('#tools').hidden=/script|about/.test(v); ['#lang','#short'].forEach(x=>$(x).closest('label').hidden=v==='metre'); }
addEventListener('hashchange',()=>view(location.hash.slice(1))); view(location.hash.slice(1));

const main=s=>!(/^1\.3\.[2-9]$/.test(s.s)||s.names&&!/^(1\.4\.14|1\.1\.11|6\.1\.125)$/.test(s.s));
const shorten=a=>a.map((s,i)=>({...s,n:i+1})).filter((s,i)=>!$('#short').checked||i===0||i===a.length-1||main(s));
function steps(all,finish){ const t=el('table','steps'), h=el('tr'), hd=el('thead'), b=el('tbody'); ['No.','Form','Sūtra','Explanation'].forEach(x=>{ const c=el('th','',x); c.scope='col'; h.append(c); }); hd.append(h); t.append(hd,b);
  const rows=shorten(all); rows.forEach((s,k)=>{ const tr=el('tr',finish&&k===rows.length-1?'last':''), w=el('span','w'); s.slots.forEach((x,n)=>{ if(n) w.append(' + '); x.parts.forEach(q=>w.append(skt(el(q.it?'s':'span'),q.t))); });
    const c=el('td'), d=el('td'), e=el('td'); c.append(w); d.append(el('span','no',s.s),' ',sk(s.sutra,'t')); const x=el('span','x',te()?s.te:s.g); if(te()) x.lang='te'; e.append(x,el('span','m',`${s.type}: ${s.meaning}`)); tr.append(el('td','',s.n),c,d,e); b.append(tr); }); return t; }

/* Word */
function list(){ const f=$('#found'); f.textContent=''; got.slice(0,limit).forEach(g=>{ const r=el('div','a'), c=el('div','cells'), p=el('p'); if(g.note==='if a stem') p.append(small('if a stem: ')); write(p,g.base); p.append(small(', '+g.what)); if(g.note&&g.note!=='if a stem') p.append(el('span','m',g.note));
    g.cells.forEach(x=>{ const b=button(x.cell||'derive',()=>derive(x.x,true)); b.setAttribute('aria-pressed',!!now&&JSON.stringify(x.x)===JSON.stringify(now.x)); c.append(b); }); r.append(p,c); f.append(r); });
  const m=$('#more'); m.hidden=got.length<=limit; m.textContent=`Show ${got.length-limit} less likely`; }
$('#more').onclick=()=>{ limit=1e3; list(); };
function derive(x,jump,want=word){ try{ const all=P.derive(x,want?P.stem(want):''); now={x,all,...all[0]}; }catch(e){ return say('#say',why(e)); } $('#out').hidden=false; draw(); if(got.length) list(); if(jump) $('#out').scrollIntoView({block:'start'}); }
const label=()=>[P.what(now.x),P.cell(now.x)].filter(Boolean).join(', ');
function draw(){ const f=$('#form'), last=now.steps.length-1; f.className=$('#script').value; skt(f,now.form); const p=$('#src'); p.textContent=''; write(p,P.base(now.x)).append(', '+label()); const st=now.steps.map((s,i)=>i===last?{...s,slots:[{parts:[{t:now.form,it:false}]}]}:s); $('#steps').replaceChildren(steps(st,true));
  const a=$('#also'); a.textContent=''; if(now.all.length>1){ a.append('Also allowed: '); now.all.filter(y=>y.form!==now.form).forEach((y,i)=>{ if(i) a.append(', '); const b=button('',()=>{ Object.assign(now,y); draw(); }); skt(b,y.form); a.append(b); }); }
  const g=P.paradigm(now.x); $('#para').hidden=!g; if(!g) return; const t=$('#ptable'), h=el('tr'), hd=el('thead'), b=el('tbody'); t.textContent=''; const q=$('#ptitle'); q.textContent='Paradigm: '; write(q,P.base(now.x)).append(', '+P.what(now.x)); h.append(el('td')); P.NUM.forEach(v=>{ const x=el('th','',v); x.scope='col'; h.append(x); }); hd.append(h); t.append(hd,b);
  g.rows.forEach((r,i)=>{ const tr=el('tr'), th=el('th','',g.side[i]); th.scope='row'; tr.append(th); r.forEach(c=>{ const td=el('td'); c.forms.filter((f,_,a)=>!(/[दग]्$/.test(f)&&a.length>1)).forEach((f,n)=>{ if(n) td.append(', '); const k=button('',()=>derive(c.x,true,f)); skt(k,f); if(JSON.stringify(c.x)===JSON.stringify(now.x)) k.setAttribute('aria-current','true'); td.append(k); }); if(!td.firstChild) td.textContent='–'; tr.append(td); }); b.append(tr); }); }
$('#copy').onclick=()=>copy($('#copy'),[`${conv(now.form)} (${$('#src').textContent})`,...shorten(now.steps).map(s=>`${s.n}. ${s.slots.map(x=>x.parts.map(y=>y.it?`[${conv(y.t)}]`:conv(y.t)).join('')).join(' + ')}\t${s.s} ${conv(s.sutra)}\t${te()?s.te:s.g}`),'Prakriyā-Yantra, Bolli Sathyam.'].join('\n'));
async function copy(b,x){ const was=b.textContent; try{ await navigator.clipboard.writeText(x); b.textContent='Copied'; }catch(e){ b.textContent='Copying is blocked here'; } setTimeout(()=>b.textContent=was,2000); }
$('#ask').onsubmit=async e=>{ e.preventDefault(); word=$('#word').value.trim(); got=[]; limit=3; now=null; $('#out').hidden=true; list(); const me=word; try{ P.stem(word); await prepare(); if(me!==word) return; got=P.find(word); if(!got.length){ list(); return say('#say',`No form found. The engine knows ${plain.length} roots and the common kinds of stem. Check the spelling, and undo any sandhi with the next word.`); } say('#say',`${got.length} possible ${got.length===1?'analysis':'analyses'}, likelier ones first.`); derive(got[0].cells[0].x); }catch(err){ say('#say',why(err)); } };

/* Word: from its parts */
const fill=(id,o)=>{ const s=$(id), was=s.value; s.textContent=''; o.forEach(([v,t])=>{ const p=el('option','',t); p.value=v; s.append(p); }); if(o.some(x=>String(x[0])===was)) s.value=was; };
const plain=ROOTS.filter(r=>!r.caus); fill('#mr',plain.map(r=>[r.id,`${r.name} ${r.en} (${r.g})`]).sort((a,b)=>a[1].localeCompare(b[1],'sa')));
fill('#mu',[['','none'],...P.UP]); fill('#mp',[['kartari','kartari, active'],['karmaRi','karmaṇi, passive']]); fill('#mo',P.PER.map((x,i)=>[i,x])); fill('#mg',Object.entries(P.GEN)); fill('#mc',P.CASE.map((x,i)=>[i,x])); fill('#mn',P.NUM.map((x,i)=>[i,x])); fill('#mq',[['P','parasmaipada'],['A','ātmanepada']]);
function root(){ const r=ROOTS[+$('#mr').value]; return $('#ma').value?ROOTS.find(x=>x.caus&&x.name===r.name&&x.en.startsWith('cause to '+r.en.split(',')[0])):r; }
function kind(){ const k=$('#mk').value, R=root(), ind=k==='krt'&&P.IND.includes($('#mx').value); if(k!=='noun'){ if(!R){ $('#ma').value=''; return kind(); } const l=k==='verb'?($('#mp').value==='karmaRi'?R.passive:R.active):[]; fill('#ml',l.map(x=>[x,P.LA[x][2]])); fill('#mx',R.krts.map(x=>[x,P.KRT[x][3]])); }
  $$('#make label[class]').forEach(l=>l.hidden=!l.classList.contains(k)||ind&&l.classList.contains('decl')); $('#mn').closest('label').hidden=ind; $('#mq').closest('label').hidden=!(k==='verb'&&R&&R.p==='U'&&$('#mp').value==='kartari'); }
$('#make').onchange=kind; kind();
$('#make').onsubmit=e=>{ e.preventDefault(); const v=x=>$(x).value, k=v('#mk'), up=v('#mu')||undefined, R=root(); word=''; got=[]; list(); say('#say','');
  try{ if(k==='noun'){ const stem=P.stem(v('#ms')); if(!P.can(stem,v('#mg'))) return say('#say','This version does not decline that stem in that gender. Give the bare stem, for example राम, नदी or राजन्.'); derive({k,stem,g:v('#mg'),c:+v('#mc'),n:+v('#mn')},true); }
    else if(k==='verb'){ if(!v('#ml')) return say('#say','This version has no such forms for this root.'); derive({k,root:R.id,la:v('#ml'),pr:v('#mp'),pa:v('#mp')==='karmaRi'?'A':R.p==='U'?v('#mq'):R.p,pu:+v('#mo'),n:+v('#mn'),up},true); }
    else { const kr=v('#mx'); derive(P.IND.includes(kr)?{k,root:R.id,kr,up}:{k,root:R.id,kr,up,g:v('#mg'),c:+v('#mc'),n:+v('#mn')},true); } }catch(err){ say('#say',why(err)); } };

/* Sandhi, metre, script */
const form=(id,status,run)=>{ $(id).onsubmit=e=>{ e.preventDefault(); try{ say(status,run()||''); }catch(err){ say(status,why(err)); } }; };
function drawJoin(){ const o=$('#jout'); o.textContent=''; (joined||[]).forEach(([a,b,rs])=>rs.forEach((r,i)=>{ const h=el('h2','eq'); if(i) h.append(small('or ')); h.append(sk(a),' + ',sk(b),' = ',sk(r.form,'res')); o.append(h); if(r.note) o.append(el('p','m',r.note)); o.append(r.steps.length?steps(r.steps):el('p','m',r.note?'Nothing else changes.':'No rule changes a sound here.')); })); }
form('#join','#jsay',()=>{ joined=null; drawJoin(); joined=P.join($('#jwords').value); drawJoin(); });
const FIT={full:'whole verse',quarter:'whole quarters',near:'nearly'};
function drawMetre(){ const o=$('#mout'), m=verse; o.textContent=''; if(!m) return; const h=el('h2','eq'); if(m.name) h.append(sk(m.name,'res'),small(', '+(m.fit==='near'?`but ${m.off} ${m.off===1?'syllable differs':'syllables differ'}`:FIT[m.fit]))); else h.append('No metre found'); o.append(h);
  m.padas.forEach(p=>{ const d=el('div','pada'), l=el('div','syl'); p.syllables.forEach(s=>{ const x=el('span',s.off?'off':''); x.append(sk(s.t),el('b','',s.heavy?'–':'⏑')); l.append(x); }); d.append(l,el('p','m',[p.ganas,`${p.matras} mātrās`,p.note].filter(Boolean).join(' · '))); o.append(d); }); }
form('#metre','#msay',()=>{ verse=null; drawMetre(); verse=P.scan($('#mtext').value); drawMetre(); });
fill('#cto',P.scripts().map(x=>[x,x])); fill('#cfrom',[['','recognise it'],...P.scripts().map(x=>[x,x])]); $('#cto').value='Telugu';
form('#conv','#csay',()=>{ const [t,f]=P.convert($('#ctext').value,$('#cfrom').value,$('#cto').value); $('#cres').textContent=t; $('#cout').hidden=false; return $('#cfrom').value?'':`Read as ${f}.`; });
$('#ccopy').onclick=()=>copy($('#ccopy'),$('#cres').textContent);

/* Study: examples and practice derived from this repository's own engine */
function drawStudy(){
  const examples=$('#study-examples'), quiz=$('#study-quiz');
  if(!examples||!quiz) return;
  examples.textContent=''; quiz.textContent='';
  const gam=ROOTS.find(r=>r.r==='gam'&&!r.caus);
  const items=[
    {title:'Nominal derivation',prompt:'राम — tṛtīyā ekavacana (instrumental singular)',word:'रामेण',x:{k:'noun',stem:'rAma',g:'m',c:2,n:0},note:'The nominal stem is combined with the selected case-number ending and the applicable operations recorded by the engine.'},
    {title:'Finite verb derivation',prompt:'√गम् — laṭ, kartari, prathama-puruṣa bahuvacana',word:'गच्छन्ति',x:gam?{k:'verb',root:gam.id,la:'law',pr:'kartari',pa:'P',pu:0,n:2}:null,note:'The root is processed for the selected lakāra, prayoga, person and number. The trace lists the operations represented in this implementation.'}
  ];
  const resolved=[];
  items.forEach(item=>{
    const card=el('article','study-card');
    card.append(el('h3','',item.title),el('p','study-prompt',item.prompt),el('p','study-note',item.note));
    const out=el('div','study-trace'); out.hidden=true;
    const reveal=button('Show derivation',()=>{
      if(!item.x){ out.hidden=false; out.textContent='This example is unavailable because its root is not present in the current root table.'; return; }
      out.hidden=!out.hidden;
      reveal.textContent=out.hidden?'Show derivation':'Hide derivation';
      if(!out.hidden&&!out.dataset.ready){
        try{
          const target=P.stem(item.word), candidates=P.derive(item.x,item.word);
          const result=candidates.find(x=>x.slp===target)||candidates[0];
          if(!result) throw Error('The engine returned no derivation for this example.');
          out.replaceChildren(el('p','study-result','Generated form: '+conv(result.form)),steps(result.steps,true));
          out.dataset.ready='1';
        }catch(err){ out.textContent=why(err); }
      }
    });
    card.append(reveal,out); examples.append(card);
    if(item.x){
      try{
        const target=P.stem(item.word), candidates=P.derive(item.x,item.word);
        const result=candidates.find(x=>x.slp===target)||candidates[0];
        if(result) resolved.push({item,result});
      }catch(err){}
    }
  });
  const questions=[
    {prompt:'Which form is the tṛtīyā ekavacana of राम?',x:{k:'noun',stem:'rAma',g:'m',c:2,n:0},word:'रामेण',choices:['रामः','रामेण','रामस्य','रामाय']},
    {prompt:'Which form is laṭ, kartari, prathama-puruṣa bahuvacana of √गम्?',x:gam?{k:'verb',root:gam.id,la:'law',pr:'kartari',pa:'P',pu:0,n:2}:null,word:'गच्छन्ति',choices:['गच्छति','गच्छतः','गच्छन्ति','अगच्छन्']}
  ];
  questions.forEach((q,i)=>{
    const panel=el('article','quiz-card'), title=el('h3','','Exercise '+(i+1)), prompt=el('p','study-prompt',q.prompt), choices=el('div','quiz-options'), feedback=el('div','quiz-feedback');
    panel.append(title,prompt,choices,feedback);
    let expected=null;
    try{
      if(q.x){ const slp=P.stem(q.word), all=P.derive(q.x,q.word); expected=all.find(x=>x.slp===slp)||all[0]; }
    }catch(err){}
    q.choices.forEach(choice=>{
      const b=button('',()=>{
        if(!expected){ feedback.textContent='The engine could not generate a reference answer for this exercise.'; return; }
        const correct=P.stem(choice)===expected.slp;
        feedback.textContent=correct?'Correct according to the current engine output.':'Not correct. The engine generates '+conv(expected.form)+'.';
        feedback.className='quiz-feedback '+(correct?'is-correct':'is-incorrect');
      });
      skt(b,choice); b.className='quiz-choice'; choices.append(b);
    });
    quiz.append(panel);
  });
}
drawStudy();

$('#script').onchange=()=>{ if(now) draw(); list(); drawJoin(); drawMetre(); drawStudy(); }; $('#lang').onchange=$('#short').onchange=()=>{ if(now) draw(); drawJoin(); drawStudy(); };
})();
