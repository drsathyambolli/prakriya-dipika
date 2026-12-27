// Names and scripts for the page. The grammar is in the engine. No DOM.
(function(root){
const VO={a:'अ',A:'आ',i:'इ',I:'ई',u:'उ',U:'ऊ',f:'ऋ',F:'ॠ',x:'ऌ',X:'ॡ',e:'ए',E:'ऐ',o:'ओ',O:'औ'};
const MA={a:'',A:'ा',i:'ि',I:'ी',u:'ु',U:'ू',f:'ृ',F:'ॄ',x:'ॢ',X:'ॣ',e:'े',E:'ै',o:'ो',O:'ौ'};
const CO={k:'क',K:'ख',g:'ग',G:'घ',N:'ङ',c:'च',C:'छ',j:'ज',J:'झ',Y:'ञ',w:'ट',W:'ठ',q:'ड',Q:'ढ',R:'ण',t:'त',T:'थ',d:'द',D:'ध',n:'न',p:'प',P:'फ',b:'ब',B:'भ',m:'म',y:'य',r:'र',l:'ल',v:'व',S:'श',z:'ष',s:'स',h:'ह',L:'ळ'};
const OT={M:'ं',H:'ः','~':'ँ',"'":'ऽ'};
function toDeva(s){ let o='',c=false; for(const ch of s){ if('\\^'.includes(ch)) continue;
  if(CO[ch]){ if(c) o+='्'; o+=CO[ch]; c=true; } else if(VO[ch]!==undefined){ o+=c?MA[ch]:VO[ch]; c=false; } else { if(c) o+='्'; o+=OT[ch]||ch; c=false; } }
  return c?o+'्':o; }
const toTelugu=s=>[...s].map(c=>c==='ॅ'?'':/[\u0901-\u096f]/.test(c)&&!'।॥'.includes(c)?String.fromCharCode(c.charCodeAt(0)+0x300):c).join('');
function sexp(s){ const t=s.match(/[()]|[^\s()]+/g)||[]; let i=0; const rd=()=>{ if(t[i]==='('){ i++; const l=[]; while(i<t.length&&t[i]!==')') l.push(rd()); i++; return l; } return t[i++]; }; return rd(); }

const LIN={puM:'masculine',strI:'feminine',napuMsaka:'neuter'}, VAC={eka:'singular',dvi:'dual',bahu:'plural'};
const VIB={praTamA:'1st case',dvitIyA:'2nd case',tftIyA:'3rd case',caturTI:'4th case',paYcamI:'5th case',zazWI:'6th case',saptamI:'7th case',samboDanam:'vocative'};
const PUR={praTama:'3rd person',maDyama:'2nd person',uttama:'1st person'}, PRA={kartari:'',karmaRi:'passive',BAve:'impersonal'};
const LAK={'la~w':'laṭ, present','li~w':'liṭ, perfect','lu~w':'luṭ, periphrastic future','lf~w':'lṛṭ, future','lo~w':'loṭ, imperative','laN':'laṅ, imperfect','la~N':'laṅ, imperfect','viDili~N':'vidhiliṅ, optative','ASIrli~N':'āśīrliṅ, benedictive','lu~N':'luṅ, aorist','lf~N':'lṛṅ, conditional'};
const KRT={kta:'kta','ktavatu~':'ktavatu','Satf~':'śatṛ',SAnac:'śānac',ktvA:'ktvā','tumu~n':'tumun',tavya:'tavya',anIyar:'anīyar',Ryat:'ṇyat',yat:'yat',tfc:'tṛc','Rvu~l':'ṇvul',GaY:'ghañ','lyu~w':'lyuṭ',ktin:'ktin',Ramul:'ṇamul','Ramu~l':'ṇamul',lyap:'lyap'};
const TAD={matup:'matup',tva:'tva',tal:'tal',ini:'ini',Wak:'ṭhak',tarap:'tarap',tamap:'tamap',mayaw:'mayaṭ'};
// Devanagari -> IAST
const iC=new Map(Object.entries({'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ṅ','च':'c','छ':'ch','ज':'j','झ':'jh','ञ':'ñ','ट':'ṭ','ठ':'ṭh','ड':'ḍ','ढ':'ḍh','ण':'ṇ','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'ś','ष':'ṣ','स':'s','ह':'h','ळ':'ḻ'}));
const iV=new Map(Object.entries({'अ':'a','आ':'ā','इ':'i','ई':'ī','उ':'u','ऊ':'ū','ऋ':'ṛ','ॠ':'ṝ','ऌ':'ḷ','ए':'e','ऐ':'ai','ओ':'o','औ':'au','ा':'ā','ि':'i','ी':'ī','ु':'u','ू':'ū','ृ':'ṛ','ॄ':'ṝ','ॢ':'ḷ','े':'e','ै':'ai','ो':'o','ौ':'au','ँ':'m̐','ं':'ṃ','ः':'ḥ','ऽ':'’','।':'|'}));
function iast(s){ const c=[...s]; let o=''; c.forEach((x,i)=>{ if(iC.has(x)) o+=iC.get(x)+(c[i+1]==='्'||/[ा-ौॢ]/.test(c[i+1]||'')?'':'a'); else if(x!=='्') o+=iV.get(x)||x; }); return o; }
const api={KRT,TAD,toTelugu,toDeva,iast,sexp,LIN,VAC,VIB,PUR,PRA,LAK};
if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.HW=api;
})(typeof window!=='undefined'?window:globalThis);
