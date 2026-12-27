#!/usr/bin/env node
// Prakriyā-Dīpikā on the command line. Run without arguments for help.
const P=require('./engine/main.js'), a=process.argv.slice(2), te=a.includes('--telugu'), json=a.includes('--json'), [c,...r]=a.filter(x=>!x.startsWith('--')), t=r.join(' ');
const show=s=>s.forEach((x,i)=>console.log(`${String(i+1).padStart(3)}. ${x.slots.map(y=>y.parts.map(q=>q.it?`[${q.t}]`:q.t).join('')).join(' + ')}  |  ${x.s} ${x.sutra}  |  ${te?x.te:x.g}`)), name=g=>g.base.flat().join('')+', '+g.what;
const run={find(){ const g=P.find(t); if(json) return g; if(!g.length) throw Error('No form found.'); g.forEach(x=>console.log(name(x)+': '+x.cells.map(y=>y.cell).filter(Boolean).join(', ')+(x.note?` (${x.note})`:''))); },
  derive(){ const g=P.find(t)[0]; if(!g) throw Error('No form found.'); const d=P.derive(g.cells[0].x,P.stem(t))[0]; if(json) return d; console.log(`${d.form}: ${name(g)} ${g.cells[0].cell}`); show(d.steps); },
  join(){ const j=P.join(t); if(json) return j; j.forEach(([x,y,z])=>z.forEach(k=>{ console.log(`${x} + ${y} = ${k.form}`); show(k.steps); })); },
  metre(){ const m=P.scan(t); if(json) return m; console.log(`${m.name||'no metre found'} (${m.fit}${m.off?`, ${m.off} differ`:''})`); m.padas.forEach(p=>console.log(p.syllables.map(s=>s.heavy?'–':'⏑').join('')+`  ${p.ganas}  ${p.matras} mātrās  ${p.note}`)); },
  script(){ console.log(P.convert(r.slice(1).join(' '),'',r[0])[0]); }, scripts(){ console.log(P.scripts().join('\n')); }};
if(!run[c]){ console.log('node cli.js find गच्छन्ति | derive रामेण | join "तत् शिवः" | metre "..." | script Telugu धर्मः | scripts   (--telugu, --json)'); process.exit(c?1:0); }
try{ const x=run[c](); if(x) console.log(JSON.stringify(x,null,1)); }catch(e){ console.error(e.message); process.exit(1); }
