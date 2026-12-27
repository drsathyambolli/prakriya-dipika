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
