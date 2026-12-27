/* 留話的聯絡方式看起來找不到人，先問一次；只問不擋，再按一次照樣送。判斷的規則來自引流線的 talk.js（2026-12-27），兩邊一樣。
   放在頁面最後：<script src="how.js"></script>，會自己接上 #q 的表單（欄位 con）和 .tk 的表單（欄位 c）*/
(()=>{const D=document,e=!/^zh/i.test(D.documentElement.lang),H=e?{fix:'Did you mean',q:'?',use:'Yes, send it',mail:'This email looks incomplete. If it is right, press Send again.',cc:'Which country code? For example +49. If it is right, press Send again.',id:'How can Bin reach you? Add an email, or the app and number. Or press Send again.',to:'The answer goes to: '}:{fix:'是不是',q:'？',use:'對，送出',mail:'信箱好像少打了。沒錯的話，再按一次送出。',cc:'號碼好像少了區碼或開頭的 0。沒錯的話，再按一次送出。',id:'這樣找不到你。留信箱、電話或 LINE ID；沒錯的話，再按一次送出。',to:'會回到：'};
/*HOW*/
/* 聯絡方式看起來找不到人就先問一次；只問不擋，再按一次照樣送 */
const MD=['gmail.com','hotmail.com','outlook.com','yahoo.com','yahoo.com.tw','icloud.com'],MO=/^(ymail|mail|email|rocketmail|hotmail\.co\.[a-z]+)\.?(com)?$/,
AP=/line|whats?\s?app|we\s?chat|weixin|微信|telegram|skype|viber|signal|kakao|zalo|linkedin|facebook|messenger|instagram|賴|臉書|\b(?:fb|ig|wa|tg)\b/i,
d1=(a,b)=>{if(a===b||Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);return x.slice(1)===y||x===y.slice(1)||x.slice(1)===y.slice(1)||(x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2))},
how=(s,e)=>{const t=s.normalize('NFKC').trim(),m=t.match(/([^\s@<>(),;:"']+)\s?@\s?([^\s@<>();:"']+)/);
if(m&&!/^(line|id|ig|fb|wechat|微信|賴)$/i.test(m[1])){let q=m[2].replace(/,(?=(com|net|org|co|tw|cn|de|uk)\b)/gi,'.').split(',')[0].replace(/[.。]+$/,'').toLowerCase();
const k=MD.find(x=>x===q)?0:/^(gmail|hotmail|outlook|yahoo|icloud)$/.test(q)?q+'.com':!MO.test(q)&&MD.find(x=>d1(q,x))||(/\.(con|cmo|ocm|comm|vom|xom)$/.test(q)?q.replace(/\.[a-z]+$/,'.com'):0);
if(k)q=k;if(!/^[^.\s]+(\.[^.\s]+)*\.[a-z\u00a1-\uffff]{2,}$/.test(q))return{k:'mail'};
const v=m[1]+'@'+q,was=m[0].split(',')[0].replace(/[.。]+$/,'');return v.toLowerCase()===was.toLowerCase()&&t===s.trim()?0:{k:'fix',v:t.replace(m[0],v+(m[2].match(/,(?!(com|net|org|co|tw|cn|de|uk)\b).*$/i)||[''])[0])}}
if(/https?:|www\.|[a-z0-9-]\.(com|net|org|me|tw)\b/i.test(t))return 0;
const n=t.replace(/\D/g,''),L=(t.match(/[a-z\u4e00-\u9fff]/gi)||[]).length,a=AP.test(t),r=t.replace(new RegExp(AP.source,'gi'),'').replace(/\b(id|my|is|on|at|or)\b|[^a-z0-9]/gi,'');
if(n.length>=7&&(a||L<=12)){if(/\+|(^|\D)00\d/.test(t)||(a&&!e))return 0;if(e)return/line/i.test(t)&&!/whats/i.test(t)?0:{k:'cc'};return/(^|\D)0\d/.test(t)||n.startsWith('886')?0:{k:'cc'}}
if(a)return r.length>=3?0:{k:'id'};
if(/^@[\w.-]{3,}$/.test(t)||(!e&&/^(?=.*[a-z])[\w.-]{4,}$/i.test(t)))return 0;return{k:'id'}};
/*HOW*/
let asked='',box=null;const who=f=>f&&f.elements&&(f.elements.con||f.elements.c);
const hint=(f,r)=>{if(!r){if(box)box.hidden=true;return}if(!box){box=D.createElement('p');box.setAttribute('role','alert');box.style.cssText='background:#ffe08a;color:#15120b;border-radius:8px;padding:6px 10px;margin:0;font-weight:700;font-size:14px;line-height:1.35;overflow-wrap:anywhere'}box.replaceChildren(r.k==='fix'?H.fix+' '+r.v+H.q:H[r.k]);if(r.k==='fix'){const b=D.createElement('button');b.type='button';b.textContent=H.use;b.style.cssText='background:#15120b;color:#fff;border:0;border-radius:6px;font:inherit;font-weight:900;padding:5px 12px;margin-left:6px;cursor:pointer;min-height:0;height:auto';b.onclick=()=>{who(f).value=r.v;asked=r.v;f.requestSubmit()};box.append(' ',b)}who(f).closest('label').after(box);box.hidden=false};
D.addEventListener('submit',v=>{const f=v.target,c=who(f);if(!c)return;const s=c.value.trim(),r=how(s,e);if(r&&asked!==s){asked=s;v.preventDefault();v.stopImmediatePropagation();hint(f,r);c.focus();return}hint(f,0);/* 送出後寫出會回到哪裡，打錯了自己看得到 */const ok=D.querySelector('#ok')||f.parentNode.querySelector('.ok');if(ok){let b=ok.querySelector('b');if(!b){b=D.createElement('b');b.style.cssText='display:block;margin-top:6px;overflow-wrap:anywhere';ok.append(b)}b.textContent=H.to+s}},true);
D.addEventListener('input',v=>{if(box&&!box.hidden&&v.target===who(v.target.form))box.hidden=true})})();
