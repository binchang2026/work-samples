/* Counts visits: one per browser a day, a number and nothing else. No name, no address, nothing about your file. Open the page once with ?nt=1 to stay out. */
(()=>{try{const L=localStorage,q=location;if(/[?&]nt=1/.test(q.search))L.setItem('vc-nt','1');if(L.getItem('vc-nt')||navigator.webdriver||!/\.github\.io$/.test(q.hostname)||/bot|crawl|spider|headless|lighthouse|preview/i.test(navigator.userAgent))return;
const S=document.currentScript.dataset.s,hit=n=>{try{const k='vc-'+n+'-'+new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'});if(L.getItem(k))return;L.setItem(k,'1');fetch('https://script.google.com/macros/s/AKfycbwaaGDeiywcLvpfQLHhl3dVi9zabM7cCq-796dW2G9WqoSPL6oQMo26179zSe8xPeps/exec',{method:'POST',mode:'no-cors',keepalive:true,body:JSON.stringify({s:n})}).catch(()=>{})}catch(e){}};
hit(S);if(/linkedin\.|lnkd\.in/.test(document.referrer))hit(S+'-li');
/* a file of their own was opened (not the sample) */
addEventListener('change',e=>{if(e.target.type==='file'&&e.target.files.length)hit(S+'-use')},true);addEventListener('drop',e=>{if(e.dataTransfer&&e.dataTransfer.files.length)hit(S+'-use')},true)}catch(e){}})();
