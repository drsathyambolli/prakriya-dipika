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
const VRDDHI_R=['svasf','naptf'], KIN=['pitf','mAtf','BrAtf','duhitf','jAmAtf','devf','nf','yAtf','nanAndf'];

// Whether this engine can decline the stem in this gender ('m', 'f' or 'n')
function can(b,g){
  if(['yuzmad','asmad'].includes(b)) return true; if(b==='kim'||TYAD.includes(b)) return true; if(NOT.includes(b)||b.length<2||!/[aAiIuUfeo]/.test(b)) return false; const l=last(b);
  if(l==='a') return g!=='f'; if(l==='A') return g==='f'; if('iu'.includes(l)) return true; if(l==='I'||l==='U') return g==='f'; if(l==='f') return g==='f'?['mAtf','duhitf','svasf','yAtf','nanAndf'].includes(b):g==='m'&&!['mAtf','duhitf','svasf','yAtf','nanAndf'].includes(b);
  if(/.an$/.test(b)) return g!=='f'; if(/.in$/.test(b)) return g!=='f'; if(/[aAiu]t$/.test(b)) return g!=='f'||!/at$/.test(b); if(/as$/.test(b)) return true; if(/[iu]s$/.test(b)) return g==='n'; if(/[aAiu]c$/.test(b)) return b!=='prAc'&&g==='f'; if(/[aiu]d$/.test(b)) return g!=='n'; return false; }

function noun(d,b,g,c,n,o={}){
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

  if(b==='yuzmad'||b==='asmad') person(); else {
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
    if(i===8){ w('7.1.9',b,'Es'); return merge('6.1.88'); }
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
const api={noun,decline,can,SUP,CASE}; if(node) module.exports=api; else root.PDNoun=api;
})(typeof self!=='undefined'?self:globalThis);
