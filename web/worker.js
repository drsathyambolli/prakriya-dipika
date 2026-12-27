// Runs the engine away from the page, so that the page stays responsive while it searches.
let A,job=0;
onmessage=async e=>{ const m=e.data, yes=(r,more)=>postMessage({id:m.id,done:!more,...r});
  try{
    if(m.op==='init'){ wasm_bindgen.initSync({module:m.wasm}); A=new wasm_bindgen.App(); yes({}); }
    else if(m.op==='derive') yes({list:JSON.parse(A.derive(m.lisp,m.word||'')),g:JSON.parse(A.describe(m.lisp))});
    else if(m.op==='load') yes({n:A.load(new Uint8Array(m.data))});
    else if(m.op==='find'){ const me=++job, s=JSON.parse(A.find_start(m.word)), ps=['',...s.prefixes], size=60, step=Math.ceil(s.roots/size);
      let k=0, hits=0; yes({groups:s.groups,part:0},true);
      // Plain roots first. Causatives are tried when the word has ay in it, or when no plain root fits.
      for(const caus of [false,true]){ if(caus&&hits&&!/ay/.test(s.word)) break;
        for(const p of ps) for(let i=0;i<s.roots;i+=size){ await new Promise(r=>setTimeout(r)); if(me!==job) return yes({stopped:true});
          const n=A.find_verbs(p,caus,i,i+size); hits+=n; k++; if(n||k%8===0) yes({groups:n?JSON.parse(A.found()):null,part:k/(2*ps.length*step)},true); } }
      yes({groups:JSON.parse(A.found()),part:1}); }
    else yes({list:JSON.parse(A[m.op](...m.args))});
  }catch(err){ yes({error:String(err&&err.message||err)}); }
};
