// Finite verbs and kṛdantas by the rules of Pāṇini, for the roots in roots.js.
(function(root){
const node=typeof require!=='undefined'&&typeof module!=='undefined', T=node?require('./text.js'):root.PDText, K=node?require('./core.js'):root.PDCore, N=node?require('./noun.js'):root.PDNoun, S=node?require('./sandhi.js'):root.PDSandhi;
const {isV,isC}=T, LONG={a:'A',i:'I',u:'U',f:'F'}, GUNA={i:'e',I:'e',u:'o',U:'o',f:'ar',F:'ar'}, VRD={a:'A',i:'E',I:'E',u:'O',U:'O',f:'Ar',F:'Ar'}, YAN={i:'y',I:'y',u:'v',U:'v',f:'r',F:'r'}, AY={e:'ay',o:'av',E:'Ay',O:'Av'};
const cut=(s,n=1)=>s.slice(0,-n), last=s=>s[s.length-1], light=r=>/[aiuf][^aAiIuUfFeEoO]$/.test(r);
const LA={law:['3.2.123','l[a~][w]','laṭ, present'],laN:['3.2.111','l[a~][N]','laṅ, imperfect'],low:['3.3.162','l[o~][w]','loṭ, imperative'],liN:['3.3.161','l[i~][N]','vidhiliṅ, optative'],luw:['3.3.15','l[u~][w]','luṭ, periphrastic future'],lfw:['3.3.13','l[f~][w]','lṛṭ, future'],lfN:['3.3.139','l[f~][N]','lṛṅ, conditional']};
const TIN={P:['ti[p]','tas','Ji','si[p]','Tas','Ta','mi[p]','vas','mas'],A:['ta','AtAm','Ja','TAs','ATAm','Dvam','i[w]','vahi','mahi[N]']};
const PER=[['1.4.108','Neither ‘you’ nor ‘I’ is the subject, so the third person is used.','యుష్మద్, అస్మద్ కర్తలు కాదు, కాబట్టి ప్రథమ పురుష.'],['1.4.105','The subject is ‘you’, so the second person is used.','యుష్మద్ ఉపపదం కాబట్టి మధ్యమ పురుష.'],['1.4.107','The subject is ‘I’, so the first person is used.','అస్మద్ ఉపపదం కాబట్టి ఉత్తమ పురుష.']];
const NUM=[['1.4.22','One is meant, so the singular is used.','ఒకటి కాబట్టి ఏకవచనం.'],['1.4.22','Two are meant, so the dual is used.','రెండు కాబట్టి ద్వివచనం.'],['1.4.21','Many are meant, so the plural is used.','అనేకం కాబట్టి బహువచనం.']];
const SIT={gam:['7.3.77','gaC'],yam:['7.3.77','yaC'],iz:['7.3.77','iC'],pA:['7.3.78','piba'],sTA:['7.3.78','tizWa'],GrA:['7.3.78','jiGra'],DmA:['7.3.78','Dama'],dfS:['7.3.78','paSya'],sad:['7.3.78','sIda'],jan:['7.3.79','jA'],jYA:['7.3.79','jA']};
const SAMP={vad:'ud',vas:'us',yaj:'ij',vah:'uh',vac:'uc',svap:'sup',grah:'gfh',praC:'pfC',vap:'up'}, ADANTA=['kaT','gaR','rac','sUc','spfh','mfg','kal'], MUC=['muc','sic','lip','lup','vid'];
const SAM8=['Sam','Bram','Sram','dam','tam','klam','mad'];
const FUT=['luw','lfw','lfN'], SLU={dA:['dadA','dad'],DA:['daDA','daD']};
const has=(R,p)=>R.p==='U'||R.p===p;
// Which lakāras this engine makes for a root: the present group is left out for some classes
const lakaras=(R,pr)=>Object.keys(LA).filter(l=>!(R.r==='as'&&FUT.includes(l))&&(FUT.includes(l)?pr!=='karmaRi':(!R.x||pr==='karmaRi'||R.r==='as')&&!(R.r==='as'&&pr==='karmaRi')));

function tools(d,R){ const t={S:(...a)=>d.step(...a), root:0,
  get r(){ return d.T[t.root]; }, get e(){ return d.T[d.T.length-1]; }, get v(){ return d.T[t.root+1]; },
  setR:(s,x,o)=>d.set(s,t.root,x,o), setE:(s,x,o)=>d.set(s,d.T.length-1,x,o), setV:(s,x,o)=>d.set(s,t.root+1,x,o),
  pair:(s,x,y)=>{ const q=[...d.T]; q[t.root]=x; q[t.root+1]=y; d.step(s,q); },
  // guṇa before a suffix without k or ṅ
  guna:()=>{ const r=t.r; if('iIuUfF'.includes(last(r))){ t.setR('7.3.84',cut(r)+GUNA[last(r)]); const x=last(t.r); if('eo'.includes(x)&&isV(t.v[0])) t.setR('6.1.78',cut(t.r)+AY[x]); } else if(/[iuf][^aAiIuUfFeEoO]$/.test(r)) t.setR('7.3.86',cut(r,2)+GUNA[r[r.length-2]]+last(r)); },
  vrddhi:()=>{ const r=t.r; if(isV(last(r))&&VRD[last(r)]&&last(r)!=='a'){ t.setR('7.2.115',cut(r)+VRD[last(r)]); if('EO'.includes(last(t.r))) t.setR('6.1.78',cut(t.r)+AY[last(t.r)]); } else if(/a[^aAiIuUfFeEoO]$/.test(r)) t.setR('7.2.116',cut(r,2)+'A'+last(r)); else t.guna(); },
  samp:s=>{ if(SAMP[R.r]&&t.r===R.r) t.setR(s,SAMP[R.r]); if(/^us$/.test(t.r)) t.setR('8.3.60','uz'); },
  // A consonant at the end of the root meets t, th, dh or s
  meet:()=>{ let a=t.r, b=t.v; const p=(s,x,y)=>{ t.pair(s,x,y); a=x; b=y; }; if(!/^[tTsD]/.test(b)||isV(last(a))) return ret();
    if(/[mn]$/.test(a)){ p('8.3.24',cut(a)+'M',b); if(b[0]!=='s') p('8.4.58',cut(a)+'n',b); return; }
    if(last(a)==='h'){ if(a[0]==='d') p('8.2.32',cut(a)+'G',b); else p('8.2.31',cut(a)+'Q',b); }
    else if(R.j&&/[jCS]$/.test(a)) p('8.2.36',cut(a)+'z',b); else if(/[cj]$/.test(a)) p('8.2.30',cut(a)+({c:'k',j:'g'})[last(a)],b);
    if(/[GQDB]$/.test(a)&&/^[sD]/.test(b)&&/^[bgd]/.test(a)) p('8.2.37',({b:'B',g:'G',d:'D'})[a[0]]+a.slice(1),b);
    if(/s$/.test(a)&&b[0]==='s') p('7.4.49',cut(a)+'t',b);
    if(/[zQ]$/.test(a)&&b[0]==='s') p('8.2.41',cut(a)+'k',b);
    if(/[GQDB]$/.test(a)&&/^[tT]/.test(b)) p('8.2.40',a,'D'+b.slice(1));
    if(/z$/.test(a)&&/^[tT]/.test(b)) p('8.4.41',a,({t:'w',T:'W'})[b[0]]+b.slice(1)); if(/Q$/.test(a)&&b[0]==='D') p('8.4.41',a,'Q'+b.slice(1));
    if(/Q$/.test(a)&&b[0]==='Q'){ p('8.3.13',cut(a),b); if(/a$/.test(a)) p('6.3.112',cut(a)+'o',b); else if(LONG[last(a)]) p('6.3.111',cut(a)+LONG[last(a)],b); }
    if(/[GDB]$/.test(a)&&b[0]==='D') p('8.4.53',cut(a)+({G:'g',D:'d',B:'b'})[last(a)],b);
    if(/[gGjdDbB]$/.test(a)&&/^[tTs]/.test(b)) p('8.4.55',cut(a)+({g:'k',G:'k',d:'t',D:'t',b:'p',B:'p'})[last(a)],b);
    ret(); },
  // s of a suffix after k, r or a vowel other than a
  shatva:()=>{ const q=[...d.T]; for(let i=1;i<q.length;i++) if(/^s[aAiIuUeEoOytvm]/.test(q[i])&&/[iIuUfFeEoOkr]$/.test(q[i-1])&&q[i-1]!==''){ q[i]='z'+q[i].slice(1); d.step('8.3.59',[...q]); } const j=q.findIndex((x,i)=>i&&/^[iI]s[aAiIuUy]/.test(x)); if(j>0){ q[j]=q[j].replace('s','z'); d.step('8.3.59',q); } },
  it:(s,x)=>t.setV(s||'7.2.35',(x||'i')+t.v) };
  function ret(){ t.shatva(); } return t; }
const natva=(d,from)=>{ const s=d.T.join(''), m=s.slice(0).match(/^(.*[rfFz])([aAiIuUfFeEoOkKgGNpPbBmyvhM]*)n(?=[aAiIuUfFeEoOnmyv])/); if(!m) return; const p=m[1].length+m[2].length; if(p<from) return; let i=0,c=0; const q=[...d.T]; while(c+q[i].length<=p){ c+=q[i].length; i++; } q[i]=q[i].slice(0,p-c)+'R'+q[i].slice(p-c+1); d.step(m[2]?'8.4.2':'8.4.1',q); };
function visarga(d){ let i=d.T.length-1; const x=d.T[i]; if(/s$/.test(x)){ d.set('8.2.66',i,cut(x)+'r'); d.set('8.3.15',i,cut(x)+'H'); } else if(/g$/.test(x)){ if(d.may('8.4.56')) d.set('8.4.56',i,cut(x)+'k'); } else if(/[td]$/.test(x)){ if(/t$/.test(x)) d.set('8.2.39',i,cut(x)+'d'); if(d.may('8.4.56')) d.set('8.4.56',i,cut(x)+'t'); } }
function begin(d,R){ d.step('1.3.1',[R.r],{g:`Start from √${T.iast(R.r)}, ‘${R.en}’. It is called dhātu.`,te:`${T.telugu(R.r)} తో మొదలు. దీనికి ధాతు అని పేరు.`}); if(/^E$|[E]$/.test(R.r)) d.kept=R.r; }
const causal=(d,t,R)=>{ d.affix(R.caus?'3.1.26':'3.1.25',1,'[R]i[c]',['1.3.7','1.3.3']); if(ADANTA.includes(R.r)&&!R.caus) d.step('6.4.48',null,{g:'This root ends in a that is dropped here, so its vowel does not change.',te:'ఈ ధాతువు చివర ఉన్న అ లోపిస్తుంది, కాబట్టి అచ్చు మారదు.'}); else causeStem(t,R); d.step('3.1.32',[d.T.join('')],{g:'Root and ṇic together are a root.',te:'ధాతువు, ణిచ్ కలిసి ధాతువు.'}); };
const MIT=['gam','jan','Sam','kram','yam','ram','Bram','Sram','dam','tam','klam','sKal'];
const nasalB=(t,R)=>{ const l=R.r[0]; t.setR(l==='l'?'7.1.64':'7.1.63',l+'anB'); t.setR('8.3.24',l+'aMB'); t.setR('8.4.58',l+'amB'); };
function causeStem(t,R){ if(!R.caus) return t.vrddhi(); if(/E$/.test(t.r)) t.setR('6.1.45',cut(t.r)+'A'); if(R.r==='pA') return t.setR('7.3.37','pAy'); if(/A$/.test(t.r)) return t.setR('7.3.36',t.r+'p'); if(['laB','raB'].includes(R.r)) return nasalB(t,R); if(R.r==='praC'){ t.setR('6.1.73','pratC'); return t.setR('8.4.40','pracC'); } t.vrddhi(); if(MIT.includes(R.r)) t.setR('6.4.92',R.r); }
// Upasargas that turn a root to the ātmanepada
const TURN={sTA:['1.3.22',['sam','ava','pra','vi']],gam:['1.3.29',['sam']],viS:['1.3.17',['ni']],ji:['1.3.19',['vi','parA']],krI:['1.3.18',['pari','vi','ava']]};
const turns=(R,up)=>!R.caus&&up&&TURN[R.r]&&TURN[R.r][1].includes(up)?TURN[R.r][0]:'';
// Joins an upasarga before a finished word
function prefix(d,up,R){ if(!up) return; const w=d.T.join(''); d.step('1.4.59',[up,w],{g:`${T.iast(up)} is added before the verb as an upasarga.`,te:`${T.telugu(up)} అనే ఉపసర్గ ధాతువు ముందు చేరుతుంది.`}); S.internal(d,up,w,R); }

function verb(d,R,la,pr,pu,n,pa,up){ const t=tools(d,R), k=pu*3+n, pas=pr==='karmaRi', turn=turns(R,up), A=pas||pa==='A'||!!turn, L=LA[la]; begin(d,R); const own=R; if(R.g===10){ causal(d,t,R); R={...R,r:d.T[0]}; }
  d.affix(L[0],1,L[1],['1.3.2','1.3.3']); d.step('3.4.69',null,{g:`The l expresses the ${pas?'object':'agent'}.`,te:pas?'లకారం కర్మను చెబుతుంది.':'లకారం కర్తను చెబుతుంది.'}); d.step(PER[pu][0],null,{g:PER[pu][1],te:PER[pu][2]}); d.step(NUM[n][0],null,{g:NUM[n][1],te:NUM[n][2]});
  d.step(pas?'1.3.13':turn?turn:A?(R.caus?'1.3.74':R.p==='U'?'1.3.72':'1.3.12'):'1.3.78',null,{g:`The ending is ${A?'ātmanepada':'parasmaipada'}.`,te:A?'ప్రత్యయం ఆత్మనేపదం.':'ప్రత్యయం పరస్మైపదం.'});
  const raw=TIN[A?'A':'P'][k]; d.set('3.4.78',1,K.plain(raw)); if(raw.includes('[')){ d.set('1.3.3',1,raw); d.set('1.3.9',1,K.bare(raw)); }
  const pit=!A&&n===0, fut=FUT.includes(la), past=la==='laN'||la==='lfN'; 
  if(!fut) d.step('3.4.113',null,{name:[d.T[1],'sārvadhātuka','సార్వధాతుక']});
  // The sign between root and ending
  let them=true;
  const vik=(s,x,q)=>d.affix(s,1,x,q);
  if(la==='luw') vik('3.1.33','tAs',[]); else if(fut) vik('3.1.33','sya',[]); else if(pas) vik('3.1.67','ya[k]',['1.3.3']); else if([1,10].includes(R.g)) vik('3.1.68','[S]a[p]',['1.3.8','1.3.3']); else if(R.g===4) vik('3.1.69','[S]ya[n]',['1.3.8','1.3.3']); else if(R.g===6) vik('3.1.77','[S]a',['1.3.8']);
  else { them=false; if(R.r==='Sru'){ vik('3.1.74','[S]nu',['1.3.8']); d.set('3.1.74',0,'Sf',{g:'śru becomes śṛ.',te:'శ్రు స్థానంలో శృ వస్తుంది.'}); } else if(R.g===7){ const m=R.r.match(/^(.*[aiuf])(.)$/); d.step('3.1.78',[m[1]+'na'+m[2],...d.T.slice(1)],{g:'śnam is put after the last vowel of the root, and its ś and m are dropped.',te:'ధాతువు చివరి అచ్చు తర్వాత శ్నమ్ చేరుతుంది; దానిలో శ్, మ్ లోపిస్తాయి.'}); } else if(R.g===3){ d.affix('3.1.68',1,'[S]a[p]',['1.3.8','1.3.3']); d.step('2.4.75',[d.T[0],d.T[2]]); d.step('6.1.10',[R.r+R.r,d.T[1]]); d.step('7.4.59',[R.r[0]+'a'+R.r,d.T[1]]); if(R.r[0]==='D') d.step('8.4.54',['daDA',d.T[1]]); } else if(R.g===5) vik('3.1.73','[S]nu',['1.3.8']); else if(R.g===8) vik('3.1.79','u',[]); else if(R.g===9) vik('3.1.81','[S]nA',['1.3.8']); }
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
    else if(past){ if(k===2&&red&&!fut) E('3.4.109','us'); if(k===2&&!fut&&R.g===2&&/A$/.test(R.r)&&d.may('3.4.111')){ E('3.4.111','us'); } ant(); if([1,4,5,6].includes(k)) E('3.4.101',{1:'tAm',4:'tam',5:'ta',6:'am'}[k]); else if([0,2,3].includes(k)&&/i$/.test(t.e)) E('3.4.100',cut(t.e)); else if(k>6) E('3.4.99',cut(t.e)); if(/nt$/.test(t.e)) t.setE('8.2.23',cut(t.e)); }
    else if(la==='low'){ ant(); if(k===0||k===2) E('3.4.86',cut(t.e)+'u'); else if([1,4,5].includes(k)) E('3.4.101',{1:'tAm',4:'tam',5:'ta'}[k]); else if(k===3) E('3.4.87','hi'); else { if(k===6) E('3.4.89','ni'); else E('3.4.99',cut(t.e)); E('3.4.92','A'+t.e); } }
    else ant(); }
  if(la==='luw') return luT(); if(fut) future(d,t,R); else if(pas) passive(d,t,R); else if(them) present(d,t,R); else athematic();
  if(them) thematic();
  t.shatva();
  aug(); function aug(){ if(past){ const x=d.T[0]; if(R.r==='i'&&x[0]==='y') d.step('6.4.72',['A'+x,...d.T.slice(1)]); else if(isV(x[0])){ d.step('6.4.72',['A',...d.T]); const y=({a:'A',A:'A',i:'E',I:'E',u:'O',U:'O',e:'E',f:'Ar'})[x[0]]+x.slice(1); d.step(R.r==='as'&&x[0]==='A'?'6.1.101':'6.1.90',[y,...d.T.slice(2)]); } else { d.step('6.4.71',['a',...d.T]); if(/^C/.test(x)){ d.step('6.1.73',['at',...d.T.slice(1)]); d.step('8.4.40',['ac',...d.T.slice(1)]); } } } }
  natva(d,(d.T[0]==='a'&&past?1:0)+own.r.length-1);
  d.step('1.4.14',null,{g:'What ends in a sup or tiṅ suffix is a pada.',te:'సుప్ లేదా తిఙ్ చివర ఉన్నది పదం.'}); prefix(d,up,own); visarga(d);

  // The stem ends in a: it meets the ending
  function thematic(){ const c=t=>last(t), i=d.T.length-2; let s=d.T[i], e=t.e; const w=(q,x,y)=>{ const z=[...d.T]; z[i]=x; z[i+1]=y; d.step(q,z); s=x; e=y; };
    if(la==='low'&&k===3&&!A) return w('6.4.105',s,'');
    if(/^A[tT]/.test(e)&&A){ w('7.2.81',s,'iy'+e.slice(1)); w('6.1.66',s,e.replace('iy','i')); }
    if(/^[mv]/.test(e)) return w('7.3.101',cut(s)+'A',e);
    if(/^am$/.test(e)&&!A) return w('6.1.97',cut(s),e); if(/^(ant|an$|a$)/.test(e)||e==='e') return w('6.1.97',cut(s),e);
    if(/^[iI]/.test(e)) return w('6.1.87',cut(s),'e'+e.slice(1)); if(/^A/.test(e)) return w('6.1.101',cut(s),e); if(/^E/.test(e)) return w('6.1.88',cut(s),e); }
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
function present(d,t,R){ const r=R.r, s=SIT[r]; if(s){ t.setR(s[0],s[1]); if(/a$/.test(s[1])) { t.pair('6.1.97',cut(s[1]),t.v); return; } if(/C$/.test(s[1])){ t.setR('6.1.73',cut(s[1])+'tC'); t.setR('8.4.40',cut(s[1])+'cC'); } return; }
  if(/E$/.test(r)){ t.setR('6.1.78',cut(r)+'Ay'); return; }
  if([1,10].includes(R.g)) t.guna(); else { d.step('1.2.4',null,{g:'The suffix counts as if it had the marker ṅ, so there is no guṇa (1.1.5).',te:'ఈ ప్రత్యయం ఙిత్ వంటిది, కాబట్టి గుణం రాదు (1.1.5).'}); if(MUC.includes(r)&&R.g===6){ const m=r.match(/^(.*[aiuf])(.)$/); t.setR('7.1.59',m[1]+'n'+m[2]); t.setR('8.3.24',m[1]+'M'+m[2]); t.setR('8.4.58',m[1]+({c:'Y',p:'m',d:'n'})[m[2]]+m[2]); } if(r==='praC'){ t.samp('6.1.16'); t.setR('6.1.73','pftC'); t.setR('8.4.40','pfcC'); } if(SAM8.includes(r)&&R.g===4) t.setR('7.3.74',cut(r,2)+'A'+last(r)); } }
const dropN=(t,R)=>{ if(R.U) t.setR('6.4.24',cut(t.r,2)+last(t.r)); };
function passive(d,t,R){ const r=R.r; if(R.g!==10) dropN(t,R); if(R.g===10){ t.setR('6.4.51',cut(t.r)); return; } t.samp('6.1.15'.replace('6.1.15',r==='grah'||r==='praC'?'6.1.16':'6.1.15')); if(t.r==='pfC'){ t.setR('6.1.73','pftC'); t.setR('8.4.40','pfcC'); return; }
  if(/E$/.test(r)) t.setR('6.1.45',cut(r)+'A'); if(R.I||r==='sTA') { t.setR('6.4.66',cut(t.r)+'I'); return; } if(/f$/.test(r)){ t.setR(r==='smf'?'7.4.29':'7.4.28',r==='smf'?'smar':cut(r)+'ri'); return; } if(/[iu]$/.test(t.r)) t.setR('7.4.25',cut(t.r)+LONG[last(t.r)]); if(r==='jan'||r==='tan') if(d.may(r==='jan'?'6.4.43':'6.4.44')) t.setR(r==='jan'?'6.4.43':'6.4.44',cut(r,2)+'A'); }
function iT(d,t,R,kit){ if(R.g===10) return t.it(); if(R.r==='gam'&&t.v[0]==='s') return t.it('7.2.58'); if(/f$/.test(R.r)&&t.v[0]==='s') return t.it('7.2.70'); if(['iz','luB'].includes(R.r)&&t.v[0]==='t') { if(d.may('7.2.48')) return t.it('7.2.48'); return no(); } if(R.r==='grah'){ t.it(); return t.setV('7.2.37','I'+t.v.slice(1)); } if(R.it==='a') return no(); return t.it(); function no(){ d.step(isV(last(R.r))||1?'7.2.10':'',null,{g:'The root does not let i come before this suffix.',te:'ఈ ధాతువు తర్వాత ఇట్ రాదు.'}); } }
function strongJoin(d,t,R){ if(R.am&&!isV(t.v[0])){ t.setR('6.1.58',R.r.replace('f','fa')); t.setR('6.1.77',R.r.replace('f','ra')); } else t.guna(); if(/^i/.test(t.v)&&/[eo]$/.test(t.r)) t.setR('6.1.78',cut(t.r)+AY[last(t.r)]); t.meet(); }
function future(d,t,R){ if(/E$/.test(R.r)) t.setR('6.1.45',cut(R.r)+'A'); iT(d,t,R); strongJoin(d,t,R); }

/* Kṛdantas */
const UDIT=['vft','vfD','Sam','Bram','kram','iz','tan','Sram','dam','tam','klam','SaMs','sraMs','DvaMs','BraMS','Gfz','gfD','luB'], KITIT=['mfq','muz'], CALM=['Sam','Bram','kram','jan','Sram','dam','tam','klam'];
const KRT={kta:['3.2.102','[k]ta',['1.3.8'],'kta'],ktavatu:['3.2.102','[k]tavat[u~]',['1.3.8','1.3.2'],'ktavatu'],tavya:['3.1.96','tavya',[],'tavya'],anIyar:['3.1.96','anIya[r]',['1.3.3'],'anīyar'],tfc:['3.1.133','tf[c]',['1.3.3'],'tṛc'],Rvul:['3.1.133','[R]vu[l]',['1.3.7','1.3.3'],'ṇvul'],lyuw:['3.3.115','[l]yu[w]',['1.3.8','1.3.3'],'lyuṭ'],GaY:['3.3.18','[G]a[Y]',['1.3.8','1.3.3'],'ghañ'],tumun:['3.3.10','tum[u~][n]',['1.3.2','1.3.3'],'tumun'],ktvA:['3.4.21','[k]tvA',['1.3.8'],'ktvā']};
const IND=['tumun','ktvA'], NOGHAN=['as','paW','sTA','pA','dA','DA','i','ci','ji','kI','krI','prI','nI','Sru','su','BU','smf','hf','Bf','kf','dfS','vac','svap','jYA','yA','BA','snA','vA','gE','DyE','grah','ruc','praC','pU','dru','kIt','sikz','arc','yAc','rAj','tarj','Suc','smi','cyu','plu','Sri','sf','sru','Df','hi','du','lU'];
// Which suffixes this engine makes for a root
const krts=R=>R.r==='as'?[]:Object.keys(KRT).filter(k=>!(k==='GaY'&&(NOGHAN.includes(R.r)||R.g===10||/[iIuUfFA]$/.test(R.r)))&&!(k==='Rvul'&&['jan','Sam','Bram','gam','kram','vad','i'].includes(R.r)&&0));
function krtStem(d,R,kr,up){ const t=tools(d,R), q=KRT[kr]; begin(d,R); const own=R; if(R.g===10){ causal(d,t,R); R={...R,r:d.T[0]}; } d.affix(q[0],1,q[1],q[2],{g:`The kṛt suffix ${q[3]} is added.`,te:`${T.telugu(K.plain(q[1]))} అనే కృత్ ప్రత్యయం చేరుతుంది.`});
  if(kr==='Rvul') t.setV('7.1.1','aka'); if(kr==='lyuw') t.setV('7.1.1','ana'); const vow=isV(t.v[0]);
  if(/E$/.test(R.r)) t.setR('6.1.45',cut(R.r)+'A');
  if(vow&&(R.r==='laB'&&kr!=='GaY'||R.r==='raB')) nasalB(t,R);
  if(vow&&R.r==='praC'){ t.setR('6.1.73','pratC'); t.setR('8.4.40','pracC'); }
  if(kr==='ktvA'&&up){ t.setV('7.1.37','[l]ya[p]'); t.setV('1.3.9','ya'); lyap(); }
  else if(['kta','ktavatu','ktvA'].includes(kr)) kit(); else if(kr==='Rvul'||kr==='GaY'){ if(R.g===10) nilopa(); else { if(CALM.includes(R.r)) d.step('7.3.34',null,{g:'The vowel of this root does not become long here.',te:'ఈ ధాతువు అచ్చు ఇక్కడ దీర్ఘం కాదు.'}); else t.vrddhi(); if(/A$/.test(t.r)) t.pair('7.3.33',t.r+'y',t.v); if(kr==='GaY'&&/[cj]$/.test(t.r)&&R.it!=='s') t.setR('7.3.52',cut(t.r)+({c:'k',j:'g'})[last(t.r)]); } }
  else if(vow){ if(R.g===10) nilopa(); else { t.guna(); if(/A$/.test(t.r)) t.pair('6.1.101',cut(t.r),'A'+t.v.slice(1)); } }
  else { iT(d,t,R); strongJoin(d,t,R); }
  natva(d,own.r.length-1);
  function nilopa(){ t.setR('6.4.51',cut(t.r)); }
  function kit(){ const r=R.r, nis=kr!=='ktvA', no=(s,g,te)=>d.step(s,null,{g,te});
    if(R.g===10){ t.it(); if(nis) return t.setR('6.4.52',cut(t.r)); t.guna(); return; }
    if(nis&&r==='Suz'&&kr) { t.setV('8.2.51',t.v.replace('t','k')); return; } if(nis&&r==='pac'){ t.setV('8.2.52',t.v.replace('t','v')); return t.setR('8.2.30','pak'); }
    if(r==='dA'&&1){ t.setR('7.4.46','dad'); return t.meet(); } if(r==='DA') return t.setR('7.4.42','hi'); if(r==='sTA') return t.setR('7.4.40','sTi');
    const vowelEnd=/[iuUf]$/.test(r)&&r!=='i'||r==='i';
    let iT_=R.it==='s'||R.it==='v'; if(iT_&&(/[uUf]$/.test(r)||r==='Sri')){ no('7.2.11','śri and a root in u or ṛ do not take i before a suffix with k.','శ్రి తర్వాత, ఉ, ఋ చివర ఉన్న ధాతువు తర్వాత కిత్ ముందు ఇట్ రాదు.'); iT_=false; } else if(iT_&&nis&&R.nn&&r!=='pat'){ no('7.2.15','This root does not take i in the niṣṭhā.','ఈ ధాతువు నిష్ఠలో ఇట్ తీసుకోదు.'); iT_=false; } else if(iT_&&!nis&&UDIT.includes(r)&&!d.may('7.2.56')) iT_=false;
    if(r==='kzuD'){ t.it('7.2.52'); if(!nis&&d.may('1.2.26')) return t.setR('7.3.86','kzoD'); return no('1.1.5','The suffix has the marker k, so there is no guṇa.','ప్రత్యయం కిత్ కాబట్టి గుణం రాదు.'); }
    if(['vas'].includes(r)){ t.it('7.2.52'); t.samp('6.1.15'); return; }
    if(iT_){ if(r==='grah'){ t.it(); t.setV('7.2.37','I'+t.v.slice(1)); return t.samp('6.1.16'); } t.it(); if(r==='vad') return t.samp('6.1.15'); if(!nis){ if(KITIT.includes(r)) return no(r==='muz'?'1.2.8':'1.2.7','After this root ktvā keeps its k, so there is no guṇa.','ఈ ధాతువు తర్వాత క్త్వా కిత్ గానే ఉంటుంది, కాబట్టి గుణం రాదు.'); if(r==='tfz'&&d.may('1.2.25')) return no('1.2.25','Here ktvā may keep its k, so there is no guṇa.','ఇక్కడ క్త్వా కిత్ గా ఉండవచ్చు, కాబట్టి గుణం రాదు.'); if(/^[^aAiIuUfFeEoO].*[iu][^aAiIuUfFeEoOvy]$/.test(r)&&light(r)&&!d.may('1.2.18')){ no('1.2.26','Here the suffix may keep its k, so there is no guṇa.','ఇక్కడ ప్రత్యయం కిత్ గా ఉండవచ్చు, కాబట్టి గుణం రాదు.'); return; } no('1.2.18','ktvā with i counts as without k.','ఇట్ తో ఉన్న క్త్వా కిత్ కాదు.'); t.guna(); } return; }
    dropN(t,R); if(R.S) t.samp(['praC'].includes(r)?'6.1.16':'6.1.15');
    if(R.I) return t.setR('6.4.66',cut(t.r)+'I'); if(R.L) return t.setR('6.4.37',cut(t.r)); if(r==='jan') return t.setR('6.4.42','jA'); if(/m$/.test(r)) t.setR('6.4.15',cut(r,2)+'Am');
    let nn=R.N; if(nis&&['nud','GrA'].includes(r)) nn=d.may('8.2.56');
    if(nis&&nn&&/[AU]$/.test(t.r)) return t.setV(r==='GrA'?'8.2.56':/U$/.test(t.r)?'8.2.44':'8.2.43',t.v.replace('t','n')); if(nis&&r==='ruj'){ t.setV('8.2.45',t.v.replace('t','n')); return t.setR('8.2.30','rug'); }
    if(nis&&nn){ t.pair('8.2.42',cut(t.r)+'n',t.v.replace('t','n')); return; } no('1.1.5','The suffix has the marker k, so there is no guṇa.','ప్రత్యయం కిత్ కాబట్టి గుణం రాదు.'); t.meet(); }
  function lyap(){ const r=R.r; if(R.g!==10) dropN(t,R); if(R.g===10){ if(light(cut(t.r))) return t.setR('6.4.56',cut(t.r)+'ay'); return t.setR('6.4.51',cut(t.r)); } if(R.S){ t.samp(['praC','grah'].includes(r)?'6.1.16':'6.1.15'); if(t.r==='pfC'){ t.setR('6.1.73','pftC'); t.setR('8.4.40','pfcC'); } return; } if(R.L){ if(r==='man'||r==='tan'||d.may('6.4.38')) t.setR('6.4.38',cut(r)); } if(r==='jan'){ if(d.may('6.4.43')) t.setR('6.4.43','jA'); return; } if(/[aiuf]$/.test(t.r)) t.setR('6.1.71',t.r+'t'); }
}
function krt(d,R,kr,up,g,c,n){ krtStem(d,R,kr,up); const ind=IND.includes(kr); if(ind){ prefix(d,up,R); d.step(kr==='tumun'?'1.1.39':'1.1.40',null,{g:`What ends in ${KRT[kr][3]} is an avyaya (indeclinable).`,te:`${T.telugu(K.plain(kr==='tumun'?'tumun':'ktvA'))} చివర ఉన్నది అవ్యయం.`}); return; }
  if(up) prefix(d,up,R); const s=d.T.join(''); d.step('1.2.46',[s],{name:[s,'prātipadika','ప్రాతిపదిక']});
  let b=s, o={made:true}; if(g==='f'){ if(kr==='tfc'||kr==='ktavatu'){ d.step('4.1.5',[b,'[N]I[p]'].map(x=>x)); d.step('1.3.9',[b,'I']); if(kr==='tfc') d.step('6.1.77',[b.slice(0,-1)+'r','I']); b=d.T.join(''); } else { let x=b; d.step('4.1.4',[b,'[w]A[p]']); d.step('1.3.9',[b,'A']); if(kr==='Rvul'){ x=b.replace(/aka$/,'ika'); d.step('7.3.44',[x,'A']); } d.step('6.1.101',[x.slice(0,-1),'A']); b=x.slice(0,-1)+'A'; } }
  d.T=[b]; o.sat=kr==='ktavatu'; N.noun(d,b,g,c,n,o); }
const api={TURN,turns,LA,KRT,IND,SAMP,lakaras,krts,has,
  conjugate:(R,la,pr,pu,n,pa,up)=>K.all(d=>verb(d,R,la,pr,pu,n,pa,up)), krdanta:(R,kr,up,g,c,n)=>K.all(d=>krt(d,R,kr,up,g,c,n)), stem:(R,kr,up)=>K.all(d=>{ krtStem(d,R,kr,up); prefix(d,up,R); })};
if(node) module.exports=api; else root.PDVerb=api;
})(typeof self!=='undefined'?self:globalThis);
