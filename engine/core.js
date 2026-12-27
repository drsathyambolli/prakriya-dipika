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
