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
