const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(n,d=0)=>Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const store={get(k,d){try{return JSON.parse(localStorage.getItem('worksamples-'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('worksamples-'+k,JSON.stringify(v))}catch(e){}}};
document.documentElement.classList.add(Math.random()<.5?'x010':'x011');
const XN=document.documentElement.classList.contains('x010')?'010':'011';
const IC={fs:'<path d="M13 11l7-7M14 4h6v6M11 13l-7 7M4 14v6h6"/>',sh:'<path d="M20 4l-7 7M13 6v5h5M4 20l7-7M6 13h5v5"/>',nx:'<path d="M5 12h14M13 6l6 6-6 6"/>',pv:'<path d="M19 12H5M11 6l-6 6 6 6"/>',cp:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 011-1h9"/>'};
const btn=(id,ic,t,lab)=>`<span class="bw"><button type="button" class="bx" id="${id}" aria-label="${lab||t}"><span><svg viewBox="0 0 24 24" aria-hidden="true">${IC[ic]}</svg>${t?`<b>${t}</b>`:''}</span></button><a class="bn" href="https://button-code.github.io/" target="_blank" rel="noopener" title="Button Codes">${XN}</a></span>`;
async function copy(t,el){let ok=true;try{await navigator.clipboard.writeText(t)}catch(e){ok=false;const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch(_){}a.remove()}const b=$('b',el)||el,o=b.textContent;b.textContent=ok?'已複製':'複製失敗';setTimeout(()=>b.textContent=o,1500)}
