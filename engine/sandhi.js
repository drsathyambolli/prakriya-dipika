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
