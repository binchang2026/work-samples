/* 打卡和班表檢查。瀏覽器和 node 共用。時間一律用「從 1970-01-01 起算的分鐘」，日期用「第幾天」。
   原則：每一格先用對公司最寬的算法，還是不過才標紅。 */
(function(G){
const DAY=1440,pad=n=>String(n).padStart(2,'0');
const dnum=(y,m,d)=>{const t=Date.UTC(y,m-1,d);const q=new Date(t);return q.getUTCMonth()===m-1&&q.getUTCDate()===d?t/864e5:NaN};
const ymd=n=>{const q=new Date(n*864e5);return[q.getUTCFullYear(),q.getUTCMonth()+1,q.getUTCDate()]};
const iso=n=>{const[a,b,c]=ymd(n);return`${a}-${pad(b)}-${pad(c)}`},md=n=>{const[,b,c]=ymd(n);return`${b}/${c}`};
const hm=t=>{t=((t%DAY)+DAY)%DAY;return pad(t/60|0)+':'+pad(t%60)},hrs=m=>{const h=m/60|0,r=m%60;return h&&r?`${h} 小時 ${r} 分`:h?`${h} 小時`:`${r} 分`};
const wk=n=>((n%7)+7+3)%7; /* 0＝週一 */
/* ---------- 讀 ---------- */
const TRI=/^(\d{1,4})\s*[-\/.]\s*(\d{1,2})\s*[-\/.]\s*(\d{1,4})(?!\d)/,yr=q=>+q<100?+q+2000:+q<1000?+q+1911:+q,
  /* 10/05/2026 是十月五日還是五月十日，一格看不出來，看整欄：讀得通的最多、前後隔最少天的那一種 */
  ORD={ymd:m=>m[1].length>1?dnum(yr(m[1]),+m[2],+m[3]):NaN,mdy:m=>m[1].length<3&&m[3].length%2===0?dnum(yr(m[3]),+m[1],+m[2]):NaN,dmy:m=>m[1].length<3&&m[3].length%2===0?dnum(yr(m[3]),+m[2],+m[1]):NaN};
function order(V){const T=V.map(v=>String(v??'').trim().match(TRI)).filter(Boolean);if(!T.length)return'ymd';let B=null;for(const k of['ymd','mdy','dmy']){const q=T.map(ORD[k]).filter(d=>d>14610&&d<29220),n=q.length;let a=1e9,b=-1e9;for(const d of q){if(d<a)a=d;if(d>b)b=d}if(n&&(!B||n>B.n||n===B.n&&b-a<B.w))B={k,n,w:b-a}}return B?B.k:'ymd'}
function date(s,Y,od){s=String(s??'').trim();let m;if((od==='mdy'||od==='dmy'||/^\d{1,2}\s*[-\/.]\s*\d{1,2}\s*[-\/.]\s*\d{4}(?!\d)/.test(s))&&(m=s.match(TRI))){const d=ORD[od==='dmy'?'dmy':'mdy'](m);if(!isNaN(d)||od)return d}
  if(/^\d{5}(\.\d+)?$/.test(s)&&+s>40000&&+s<60000)return Math.floor(+s)-25569;
  if(m=s.match(/^(\d{4})(\d{2})(\d{2})(?!\d)/))return dnum(+m[1],+m[2],+m[3]);
  if(m=s.match(/^(1\d{2})(\d{2})(\d{2})$/))return dnum(+m[1]+1911,+m[2],+m[3]);
  if(m=s.match(/^(\d{2,4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/)){let y=+m[1];if(m[1].length<4)y+=y>=100?1911:2000;return dnum(y,+m[2],+m[3])}
  if((m=s.match(/^(\d{1,2})\s*[-/.月]\s*(\d{1,2})(?![\d:])/))&&Y)return dnum(Y,+m[1],+m[2]);return NaN}
function time(s){s=String(s??'').trim();if(!s||/^[-–—xX無]+$/.test(s))return NaN;let m;
  if(/^0?\.\d+$/.test(s)||s==='0')return Math.round(+s*DAY)%DAY;
  if(/^\d{5}\.\d+$/.test(s))return Math.round((+s%1)*DAY)%DAY;
  const pm=/下午|晚上|PM|\dp$|p\.m/i.test(s),am=/上午|凌晨|AM|\da$|a\.m|晚上\s*12/i.test(s);
  if(m=s.match(/(\d{1,2})\s*[:：時點]\s*(\d{1,2})/)){let h=+m[1];if(!am&&pm&&h<12)h+=12;if(am&&h===12)h=0;return h<48&&+m[2]<60?h*60+ +m[2]:NaN}
  if(/^\d{5,6}$/.test(s)){s=s.padStart(6,'0');return +s.slice(0,2)<30&&+s.slice(2,4)<60?+s.slice(0,2)*60+ +s.slice(2,4):NaN}
  if(/^\d{3,4}$/.test(s)){s=s.padStart(4,'0');return +s.slice(0,2)<30&&+s.slice(2)<60?+s.slice(0,2)*60+ +s.slice(2):NaN}return NaN}
/* 班表的一格：10:00-19:00、10-19、1100-1400/1700-2200。回傳 [[起,迄],…] */
function cell(s){const o=[];const re=/(\d{1,2})(?:[:：]?([0-5]\d))?\s*(?:-|–|—|~|～|至|到)\s*(\d{1,2})(?:[:：]?([0-5]\d))?/g;let m;while(m=re.exec(s)){let a=+m[1]*60+ +(m[2]||0),b=+m[3]*60+ +(m[4]||0);if(+m[1]>30||+m[3]>36)return[];if(b<=a)b+=DAY;o.push([a,b])}
  for(let i=1;i<o.length;i++)while(o[i][0]<o[i-1][1]){o[i][0]+=DAY;o[i][1]+=DAY}return o}
const OFF=/^(休|例|例假|休假|休息日?|國|國定(假日)?|特休?|年假|事假?|病假?|公假?|喪假?|婚假?|補休|off|x|－|-|—|\/|空班?|)$/i;
/* 簡體的標題先換成繁體再認 */
const ZH=Object.fromEntries('时時间間签簽员員号號门門录錄称稱户戶编編类類状狀态態结結开開离離迟遲勤勤规規应應实實迄迄备備注註刷刷补補单單位位职職'.match(/../g).map(p=>[p[0],p[1]])),zh=c=>c.replace(/[\u4e00-\u9fff]/g,x=>ZH[x]||x);
const NM1=/姓名|(員工|人員|同仁|使用者|用戶)名稱|^(full |employee |staff |display )?name$/i,NM=/姓名|^員工(名稱)?$|^人員$|^同仁$|^name$|^(employee|staff|user|worker|username)$|(employee|staff|full|display|user) ?name/i,ID=/工號|員編|登[入錄]名稱?|login|(member|staff|personnel) ?(code|id)|考勤號碼|卡號|(員工|人員)(編號|代號|代碼)|^編號$|(employee|staff|user|badge|emp) ?(id|no|code|number)\.?$|^(ac.?)?no\.?$|^id$/i,ST=/門市|店別|店名|分店|部門|單位|^store$|department|branch/i,DT=/日期|^date$|^日$|^(出勤|歸屬|刷卡|打卡|工作|上班)日$|^(attendance|work|shift|punch|clock|log|check) ?date$/i,
  PLAN=/應|表定|排定|預定|班別|規定|scheduled|planned/i,IN=/上班|簽到|簽入|到班|到勤|到店|^進(?!出)|^到$|^起$|(clock|check|punch|sign)(ed)?[ _\/-]?in|^(time )?in( time)? ?\d*$|^first in$|開始|^from$|^(start|begin)( ?time)?$/i,OUT=/下班|簽退|簽出|離班|離開|離店|^退|^出$|^出(場|店|廠)|^離$|^迄$|(clock|check|punch|sign)(ed)?[ _\/-]?out|^(time )?out( time)? ?\d*$|^last out$|結束|^to$|^(end|finish)( ?time)?$/i,TP=/類別|類型|進出|上下班|狀態|^type$|log ?type|^direction$|in ?\/ ?out/i,TM=/(打卡|刷卡|簽到)?(日期)?時間|時分$|^time$|timestamp|date ?.? ?time/i,BR=/休息.*(分|時|長)|break.*(hour|min|dur|length|time|taken|\()|^breaks?$/i,
  BK=/休息|午休|用餐|吃飯|外出|返回|break|lunch|meal/i,NTH=/^(?:第?\s*[一二三四五六七八1-8]\s*次(?:刷卡|打卡)?|(?:刷卡|打卡|時間|卡點|punch|time|swipe|scan)\s*[-_#]?\s*(?:時間)?\s*[一二三四五六七八1-8])$/i,
  NOT=/日期|日$|時數|工時|狀態|地點|地址|備註|方式|遲到|早退|加班|裝置|機號|照片|IP|GPS|結果|異常|date$|note|hour|duration|location|status|late|early|overtime|device|photo/i;
/* 標題列 → 哪一欄是什麼。B＝標題下面的列 */
function cols(h,B){const f=(p,no)=>h.findIndex((c,i)=>p.test(c)&&!(no&&no.test(c)));let ni=f(NM1,/公司|門市|店|部門/);if(ni<0)ni=f(NM);
  /* 每一列都不一樣的編號是流水號，不是人的工號 */
  const U=i=>new Set(B.map(r=>r[i])).size,run=i=>B.length>1&&U(i)===B.length&&(ni<0||U(ni)<B.length);let ii=h.findIndex((c,i)=>i!==ni&&ID.test(c)&&!run(i));if(ii<0&&ni>=0&&!/^(employee|staff|user|員工)$/i.test(h[ni]))ii=h.findIndex((c,i)=>i!==ni&&/^(employee|staff|user|員工)$/i.test(c)&&!run(i));if(ii<0&&ni<0)ii=f(ID);
  const si=f(ST),yy=h.indexOf('年'),mm=h.indexOf('月'),dd=h.indexOf('日');let di=f(DT,/時間|time/i);if(di<0)di=f(DT);if(di>=0&&/日期.*時間|date.*time/i.test(h[di]))di=-1;
  const bk=i=>BK.test(h[i]),g=(p,no)=>h.map((c,i)=>p.test(c)&&!PLAN.test(c)&&!no.test(c)&&!NOT.test(c)?i:-1).filter(i=>i>=0);let A=g(IN,OUT),Z=g(OUT,IN);const bs=h.findIndex((c,i)=>bk(i)&&/start|begin|開始|起|\bout\b|外出/i.test(c)&&!PLAN.test(c)),be=h.findIndex((c,i)=>bk(i)&&/\bend|finish|結束|迄|止|\bin\b|回/i.test(c)&&!PLAN.test(c));A=A.filter(i=>!bk(i));Z=Z.filter(i=>!bk(i));
  const bi=h.findIndex((c,i)=>BR.test(c)&&i!==bs&&i!==be&&!/start|begin|\bend|note|location|開始|結束|起|迄/i.test(c)),tp=f(TP),N=h.map((c,i)=>NTH.test(c)?i:-1).filter(i=>i>=0),Q=N.length>1&&!(A.length&&Z.length)?N:[],ti=h.findIndex((c,i)=>i!==di&&TM.test(c)&&!PLAN.test(c)&&!A.includes(i)&&!Z.includes(i)&&!Q.includes(i));
  return{ni,ii,si,di,bi,A,B:Z,bs:bs>=0&&be>=0&&A.length===1&&Z.length===1?bs:-1,be,tp,ti,Q,y3:yy>=0&&mm>=0&&dd>=0?[yy,mm,dd]:null}}
const lab=(r,p)=>{for(let i=0;i<r.length;i++){const m=r[i].match(p);if(m)return m[1]||r.slice(i+1).find(c=>c)||''}return null},LN=/^(?:員工)?姓\s*名\s*[:：]?\s*(.*)$/,LI=/^(?:工號|員工編號|員工代號)\s*[:：]?\s*(.*)$/,LS=/^(?:門市|店別|分店|部門|單位)\s*[:：]?\s*(.*)$/;
const MANY=/([01]?\d|2[0-3])[:：]([0-5]\d)(?::[0-5]\d)?/g,TIMES=/^(?:\s*(?:[01]?\d|2[0-3])[:：][0-5]\d(?::[0-5]\d)?[\s,;、/]*)+$/;
function read(tables,opt={}){const P={},need=new Set(),note=[],left=[];let kind='',lo=1e9,hi=-1e9,bad=0,rows=0;
  const nm1=n=>{n=String(n||'').trim();return/[\u4e00-\u9fff]/.test(n)?n.replace(/([\u4e00-\u9fff])[\s\u3000]+(?=[\u4e00-\u9fff])/g,'$1').replace(/^[A-Za-z]{0,3}-?\d{2,8}[\s\-_.]*(?=[\u4e00-\u9fff]{2})/,''):n};
  const who=(id,name,store)=>{/* Excel 會吃掉工號前面的 0；名字中間的空白、前面黏的代號不算（12/28） */const k=String(id||'').trim().replace(/^0+(?=\d+$)/,'')+'|'+(name=nm1(name));return P[k]??={id:id||'',n:name||id||'?',s:store||'',seg:[],pun:[],plan:0}};
  const see=d=>{if(d<lo)lo=d;if(d>hi)hi=d};
  /* 班表先收著，全部讀完再填。同一個月的班表放了兩份（排班後來改過），同一個人同一天只用新的那份（12/29，X.vers）；以前一天會變成兩班 */
  const RO=[];let vs=[];const fill=()=>{const TS=[...new Set(RO.map(o=>o.T))];if(TS.length>1&&typeof X!=='undefined'&&X.vers){const ids=new Map,v=X.vers(TS.map((T,i)=>({name:(T.file||'班表'+(i+1))+(T.name?'・'+T.name:''),t:T.t,T,R:RO.filter(o=>o.T===T).flatMap(o=>{if(!ids.has(o.w))ids.set(o.w,ids.size);return o.cs.map(x=>({p:ids.get(o.w),x}))})})),()=>({k:r=>r.p+'|'+r.x[1],d:r=>String(1e6+r.x[1]),a:r=>r.x[0],c:r=>[r.x[0]]}));if(v.W.length){vs=v.W;const ok=new Set(v.L.flatMap(f=>f.R.map(r=>r.x)));for(const o of RO)o.cs=o.cs.filter(x=>ok.has(x))}}
   for(const{w,cs,L}of RO)for(const[c,d]of cs){see(d);if(OFF.test(c))continue;if(TIMES.test(c)){w.plan=0;kind='打卡';for(const m of c.matchAll(/([01]?\d|2[0-3])[:：]([0-5]\d)(?::[0-5]\d)?/g))w.pun.push({t:d*DAY+ +m[1]*60+ +m[2],y:''});continue}let q=cell(c);if(!q.length)q=L[c]||L[c.replace(/班$/,'')]||[];if(!q.length){need.add(c);continue}w.seg.push(...q.map(([a,b],i)=>({s:d*DAY+a,e:d*DAY+b,d,j:i>0,pl:1})))}};
  /* 只寫 12/28、沒寫年份的：一月才拿十二月的班表來查，以前一律當成今年，跟打卡檔差一年，整份說沒問題（12/30）。先看上面標題的年月，再看別的檔裡寫了年份的日子（取中間那一天），再看使用者選的月份，都沒有才用離今天最近的 */
  const FD=[];for(const T of tables){const k=Math.max(1,Math.ceil(T.length/500));for(let i=0;i<T.length;i+=k)for(const c of T[i]){const x=String(c??'').trim();if(/^\d{3,4}\s*[-\/.年]\s*\d{1,2}\s*[-\/.月]\s*\d{1,2}|^20\d{6}(?!\d)/.test(x)){const d=date(x);if(!isNaN(d))FD.push(d)}}}FD.sort((a,b)=>a-b);
  const mid=FD.length?FD[FD.length>>1]:0,om=opt.month?dnum(+opt.month.slice(0,4),+opt.month.slice(5,7),15):0,mdOf=c=>{const m=String(c||'').match(/^(\d{1,2})\s*[-/.月]\s*(\d{1,2})(?![\d:])/);return m&&[+m[1],+m[2]]};
  const near=([m,d],ref)=>{const y=ymd(ref)[0];return[y-1,y,y+1].map(q=>dnum(q,m,d)).filter(x=>!isNaN(x)).sort((a,b)=>Math.abs(a-ref)-Math.abs(b-ref))[0]??NaN};
  for(const T of tables){const R=T.map(r=>[...r].map(c=>{c=String(c??'').trim();return/[０-９：]/.test(c)?c.normalize('NFKC'):c}));let best=-1,H=-1;
    /* 班表：一列有 7 格以上連續的日子 */
    let Y=0,M=0;for(const r of R.slice(0,12))for(const c of r){const m=c.match(/(\d{3,4})\s*[年\/.-]\s*(\d{1,2})\s*(月|$|[-\/.]\s*\d)/);if(m&&!Y){Y=+m[1]<1911?+m[1]+1911:+m[1];M=+m[2]}}
    const ref=Y&&M?dnum(Y,M,15):mid||om;
    if(!Y&&opt.month){Y=+opt.month.slice(0,4);M=+opt.month.slice(5,7)}
    const dayOf=c=>{const m=c.match(/^(\d{1,2})\s*日?\s*(?:[（(]?[一二三四五六日][）)]?)?$/);if(m&&+m[1]>=1&&+m[1]<=31)return{n:+m[1]};const d=date(c),q=isNaN(d)&&mdOf(c);return q?{q}:isNaN(d)?null:{d}},seq=r=>{let p=null;return r.map(c=>{const x=dayOf(c);if(x&&x.q){x.d=near(x.q,p===null?ref||Math.floor(Date.now()/864e5):p+1);if(isNaN(x.d))return null}if(x&&x.d!==undefined)p=x.d;return x})};
    let gh=-1;for(let i=0;i<Math.min(R.length,15);i++){let run=0,mx=0,pv=null;for(const q of seq(R[i])){const v=q&&(q.d??q.n);if(q&&(pv===null||v===pv+1||(q.n===1&&pv>=28))){run++;pv=v}else{run=q?1:0;pv=q?v:null}mx=Math.max(mx,run)}if(mx>=7){gh=i;break}}
    if(gh>=0){kind='班表';if(!Y&&R[gh].some(c=>dayOf(c)?.n)){note.push('no-month');continue}
      const cols=[];let ym=Y,mm=M,pv=0;seq(R[gh]).forEach((q,i)=>{if(!q)return;let d=q.d;if(d===undefined){if(q.n<pv){mm++;if(mm>12){mm=1;ym++}}pv=q.n;d=dnum(ym,mm,q.n)}if(!isNaN(d))cols.push([i,d])});
      const first=cols[0][0],hd=R[gh].slice(0,first);let ni=hd.findIndex(c=>NM.test(c)),ii=hd.findIndex(c=>ID.test(c)),si=hd.findIndex(c=>ST.test(c));if(ni<0)ni=ii>=0?-1:Math.max(0,first-1);
      const L={...(opt.codes||{})};for(const r of R)for(const c of r){const m=c.match(/^([^\d\s:：=＝]{1,4}|[A-Za-z]\d?)\s*[:：=＝\s]\s*(\d.*)$/);if(m){const q=cell(m[2]);if(q.length&&!L[m[1]])L[m[1]]=q}}
      let ps=T.name||'',q0=null;for(const r of R.slice(gh+1)){const a0=lab(r,LN),b0=lab(r,LI);if(a0!==null||b0!==null){q0={n:a0||'',i:b0||'',s:lab(r,LS)||''};continue}let nm=ni>=0?r[ni]:'',id=ii>=0?r[ii]:'';if(q0){nm=q0.n;id=q0.i;ps=q0.s||ps}if(si>=0&&r[si])ps=r[si];if(!nm&&!id||/合計|總計|人數|備註|說明/.test(nm)||cell(nm).length)continue;const cs=cols.map(([i,d])=>[r[i]||'',d]);if(!cs.some(([c])=>c)||/^[一二三四五六日]$/.test(cs[0][0]))continue;
        const w=who(id,nm,ps);w.plan=1;rows++;RO.push({T,w,cs,L})}
      continue}
    /* 打卡檔：找標題列 */
    for(let i=0;i<Math.min(R.length,20);i++){const n=R[i].filter(c=>c.length<16&&[NM,ID,DT,IN,OUT,TM,ST,NTH].some(p=>p.test(zh(c)))).length;if(n>best){best=n;H=i}}
    if(best<2){ /* 指紋機的 attlog：沒有標題列，編號、日期時間、機號、進出、… */
      const N=R.filter(r=>r.some(c=>c)),W=Math.max(0,...N.map(r=>r.length));let di=-1;for(let i=0;i<W;i++)if(N.filter(r=>/\d[-/.]\d{1,2}[-/.]\d{1,2}[ T]+\d{1,2}:\d\d/.test(r[i]||'')).length>=N.length*.8&&/\d[-/.]\d{1,2}[-/.]\d/.test(N[0]?.[i]||'')){di=i;break}
      if(di<0||N.length<2){note.push('no-header');continue}const ii=Array.from({length:W},(_,i)=>i).find(i=>i!==di&&N.every(r=>r[i])),yi=Array.from({length:W-di-1},(_,k)=>di+1+k).find(i=>{const q=N.map(r=>r[i]),z=q.filter(c=>c==='0').length,o=q.filter(c=>c==='1').length;return z+o===q.length&&o>q.length*.3&&z>q.length*.3});
      if(ii===undefined){note.push('no-header');continue}kind=kind||'打卡';for(const r of N){const x=r[di]||'',d=date(x),t=time(x.replace(/^[^ T]*[ T]+/,''));if(isNaN(d)||isNaN(t)||!r[ii]){bad++;continue}rows++;see(d);who(r[ii],r[ii]+' 號',T.name||'').pun.push({t:d*DAY+t,y:yi===undefined?'':r[yi]==='0'?'i':'o'})}continue}
    const h0=R[H],h=h0.map(zh),B0=R.slice(H+1).filter(r=>r.some(c=>c)),K=cols(h,B0),{ni,ii,si,bi,A,B,tp,ti,Q,bs,be}=K;let di=K.di;
    if(K.y3){di=h.length;h.push('日期');for(const r of B0)r[di]=K.y3.map(i=>r[i]).join('/')}
    const cur={n:'',i:'',s:''},solo=ni<0&&ii<0,seek=r=>{if(!solo)return false;const a=lab(r,LN),b=lab(r,LI),c=lab(r,LS);if(a!==null&&b===null&&a!==cur.n)cur.i='';if(a!==null)cur.n=a;if(b!==null)cur.i=b;if(c!==null)cur.s=c;return a!==null||b!==null||c!==null};
    if(solo){for(const r of R.slice(0,H))seek(r);if(!cur.n&&!cur.i)cur.n=T.name||String(T.file||'').replace(/\.\w+$/,'')}
    const Y2=Y||(opt.month?+opt.month.slice(0,4):0),pick=r=>di>=0?r[di]:A.length&&B.length?r[A[0]]||r[B[0]]:r[ti],od=order(B0.map(pick));let nm0=0;
    /* 日期只寫「5」或「10/5」的，要從上面的標題或使用者選的月份補年月 */
    const dt=r=>{const x=pick(r)||'';let d=date(x,0,od);const md=isNaN(d)&&mdOf(x);if(md&&(Y2||mid))d=near(md,ref||om);if(isNaN(d)){const q=di>=0&&x.match(/^(\d{1,2})\s*日?\s*(?:[（(]?[一二三四五六日][）)]?)?$/);if(q&&+q[1]>0&&+q[1]<32){if(Y&&M)d=dnum(Y,M,+q[1]);else nm0++}else if(!Y2&&!mid&&/^\d{1,2}\s*[-\/月]\s*\d{1,2}(?![\d:])/.test(x))nm0++}return d};
    const skip=r=>!r.some(c=>c)||/^(合計|總計|小計)/.test(r[0])||seek(r)||solo&&r.every((c,i)=>c===h0[i]),man=r=>solo?[cur.i,cur.n]:[ii>=0?r[ii]:'',ni>=0?r[ni]:''],at=r=>si>=0?r[si]:cur.s||(solo?'':T.name||'');
    /* 看起來是時間、標題卻認不得的欄，記下來告訴使用者，不要悄悄漏掉 */
    if(!T.set)h.forEach((c,i)=>{if([...A,...B,...Q,bs,be,bi,ti,di].includes(i)||NOT.test(c)||PLAN.test(c)||BK.test(c)||TM.test(c)&&A.length&&B.length)return;const v=B0.map(r=>r[i]).filter(Boolean);if(v.length>B0.length*.5&&v.filter(x=>/^\D{0,3}\d{1,2}[:：]\d\d/.test(x)&&!isNaN(time(x))).length>v.length*.8)left.push(c||`第 ${i+1} 欄`)});
    /* 一格或一列好幾個時間：成雙的照順序配；同一次刷兩下（隔不到 3 分鐘）的、單數的，交給 pair 去配 */
    const many=(w,d,L)=>{let last=0;L=L.map(t=>{while(t<last)t+=DAY;return last=t});if(L.length%2===0&&L.every((t,i)=>i%2||L[i+1]-t>3))for(let i=0;i<L.length;i+=2)w.seg.push({s:d*DAY+L[i],e:d*DAY+L[i+1],d,j:i>0});else for(const t of L)w.pun.push({t:d*DAY+t,y:''})};
    if(A.length&&B.length){kind=kind||'打卡';for(const r of B0){if(skip(r))continue;const[id,nm]=man(r);if(!nm&&!id)continue;const d=dt(r);if(isNaN(d)){if(r.some((c,i)=>(A.includes(i)||B.includes(i))&&c))bad++;continue}rows++;see(d);const w=who(id,nm,at(r));let br=null;if(bi>=0&&r[bi]!==''){const x=r[bi],v=+x.replace(/[^\d.]/g,'');if(/[:：]/.test(x)){const q=time(x);if(!isNaN(q))br=q}else if(!isNaN(v))br=v>0&&v<.17?Math.round(v*DAY):/時/.test(h[bi])||/hour/i.test(h[bi])?Math.round(v*60):v>0&&v<5?Math.round(v*60):v}
        let AA=A,BB=B;if(bs>=0&&!isNaN(time(r[bs]))&&!isNaN(time(r[be]))){AA=[A[0],be];BB=[bs,B[0]];br=0}
        let last=d*DAY,one=0;for(let i=0;i<Math.max(AA.length,BB.length);i++){const a=time(r[AA[i]]),b=time(r[BB[i]]);if(isNaN(a)&&isNaN(b)){if([r[AA[i]],r[BB[i]]].some(c=>/\d/.test(c||'')))bad++;continue}
          let s=isNaN(a)?NaN:d*DAY+a,e=isNaN(b)?NaN:d*DAY+b;if(!isNaN(s))while(s<last&&i>0)s+=DAY;if(!isNaN(e))while(e<(isNaN(s)?last:s))e+=DAY;w.seg.push({s,e,d,br:one?0:br,j:i>0});one=1;last=isNaN(e)?s:e}}}
    else if(Q.length||ti>=0||di>=0&&/時間|time/i.test(h[di])){kind=kind||'打卡';const tc=ti>=0?ti:di;for(const r of B0){if(skip(r))continue;const[id,nm]=man(r);if(!nm&&!id)continue;const d=dt(r),x=(Q.length?'':r[tc]||'').replace(/^\d{1,4}\s*[-/.年]\s*\d{1,2}\s*[-/.月]\s*\d{1,4}日?[ T]*/,'').replace(/^\d{8}\s+/,''),L=Q.length?Q.map(i=>time(r[i])).filter(t=>!isNaN(t)):TIMES.test(x)?[...x.matchAll(MANY)].map(m=>+m[1]*60+ +m[2]):[time(x)].filter(t=>!isNaN(t));
        if(isNaN(d)||!L.length){if(!isNaN(d)&&!x&&!(Q.length&&Q.some(i=>/\d/.test(r[i]))))continue;bad++;continue}rows++;see(d);const w=who(id,nm,at(r));if(L.length>1||Q.length){many(w,d,L);continue}const y=tp>=0?r[tp]:'';w.pun.push({t:d*DAY+L[0],y:IN.test(y)&&!OUT.test(y)?'i':OUT.test(y)?'o':''})}}
    else note.push('no-header');if(nm0&&!note.includes('no-month'))note.push('no-month')}
  fill();for(const w of Object.values(P))if(w.pun.length)w.seg.push(...pair(w.pun));
  /* 班表和打卡檔一起放：以前同一天算兩次，9 小時變 18 小時，每天都標紅（12/30）。打卡檔蓋到的那幾天只看打卡，後面還沒到的日子才看班表。班表沒寫工號、名字後面多了（店長）的，兩邊同名都只有一個人就當同一個 */
  let both=0;{const real=x=>!x.pl,dayx=x=>x.d??Math.floor((isNaN(x.s)?x.e:x.s)/DAY);let a=1e9,b=-1e9;const RW=new Map,bn=n=>String(n).replace(/(?<=\S)\s*[（(][^（()）]*[）)]$/,''),RB=new Map;for(const w of Object.values(P)){let t=0;for(const x of w.seg)if(real(x)){const d=dayx(x);if(d<a)a=d;if(d>b)b=d;t=1}const M=t?RW:RB;M.set(bn(w.n),(M.get(bn(w.n))||[]).concat(w))}
    if(RW.size){for(const[k,w]of Object.entries(P)){if(!w.seg.length||w.seg.some(real))continue;const q=RW.get(bn(w.n));if(q&&q.length===1&&RB.get(bn(w.n)).length===1&&(!w.id||!q[0].id)){q[0].seg.push(...w.seg);q[0].s=q[0].s||w.s;delete P[k]}}
      let pn=0;for(const w of Object.values(P)){if(w.seg.some(real)){const n=w.seg.length;w.seg=w.seg.filter(x=>real(x)||x.d>b||x.d<a);both+=n-w.seg.length}pn+=w.seg.some(x=>x.pl)}if(both)kind=pn?'打卡，後面的日子看班表':'打卡'}}
  /* 同一段匯出兩次：同一個人同一天、上下班一分不差的是同一筆，只算一次（12/27 髒檔考試：加班費會變四倍） */
  let dup=0;for(const w of Object.values(P)){const K=new Set;w.seg=w.seg.filter(x=>{if(isNaN(x.s)&&isNaN(x.e))return true;const k=x.d+'|'+x.s+'|'+x.e;if(K.has(k)){dup++;return false}K.add(k);return true})}
  /* 同一個時間有兩筆不一樣的班，而且不只一天：多半是兩個人同名、檔案又沒有工號，加班費會被加在一起（12/28） */
  const twin=[];for(const w of Object.values(P)){const G=w.seg.filter(x=>x.e>x.s).sort((a,b)=>a.s-b.s),D2=new Set;for(let i=1;i<G.length;i++)if(G[i].s<G[i-1].e-5)D2.add(G[i].d);if(D2.size>1)twin.push([w.n,D2.size])}
  return{P:Object.values(P).filter(w=>w.seg.length||w.plan),lo,hi,kind,need:[...need],note,left,bad,rows,dup,vs,twin,both}}
/* 一筆一筆的打卡配成上班、下班。漏打的那一筆自己單獨一列，不硬配 */
function pair(U){U=[...U].sort((a,b)=>a.t-b.t);const p=[];for(const u of U){const z=p[p.length-1];if(z&&u.t-z.t<=3&&(z.y===u.y||!u.y||!z.y)){z.y=z.y||u.y;continue}p.push({...u})}
  const n=p.length,F=Array(n+1).fill(1e9),W=Array(n+1).fill(0);F[0]=0;for(let i=1;i<=n;i++){F[i]=F[i-1]+5;W[i]=1;if(i>1){const a=p[i-2],b=p[i-1],g=b.t-a.t;if(g<=16*60&&a.y!=='o'&&b.y!=='i'){const c=F[i-2]+(((a.t%DAY)+DAY)%DAY<330?.3:0)+(Math.floor(a.t/DAY)!==Math.floor(b.t/DAY)?.1:0)+(g>13*60?.2:0);if(c<F[i]){F[i]=c;W[i]=2}}}}
  const o=[];for(let i=n;i>0;){if(W[i]===2){o.push({s:p[i-2].t,e:p[i-1].t});i-=2}else{const a=p[i-1];o.push(a.y==='o'?{s:NaN,e:a.t}:a.y==='i'?{s:a.t,e:NaN}:{s:a.t,e:NaN,q:1});i--}}return o.reverse()}
/* 一段一段的打卡，合成一天一班：同一天開始的算同一班；過了半夜、離上一段不到 4 小時的也算 */
function shifts(w){const g=w.seg.map(x=>({...x,k:isNaN(x.s)?x.e:x.s})).sort((a,b)=>a.k-b.k),o=[];
  for(const x of g){const d0=x.d??Math.floor(x.k/DAY),z=o[o.length-1];if(z&&(x.j||d0===z.d||x.k-z.end<240)){z.seg.push(x);z.end=Math.max(z.end,isNaN(x.e)?x.k:x.e)}else o.push({d:d0,seg:[x],end:isNaN(x.e)?x.k:x.e})}
  return o}
/* ---------- 選欄位 ---------- */
const SET={name:'姓名',id:'工號',store:'門市',date:'日期',in1:'上班1',out1:'下班1',in2:'上班2',out2:'下班2',br:'休息分鐘',time:'打卡時間',type:'進出'},NEED={day:[['name','id','store','date','in1','out1','in2','out2','br'],['in1','out1']],punch:[['name','id','store','date','time','type'],['time']]};
/* 找出標題列，猜每一欄是什麼。標題看不懂就看裡面的字 */
function look(T){const R=T.map(r=>[...r].map(c=>String(c??'').trim())),dtm=x=>/\d[-\/.年]\s?\d/.test(x)&&!isNaN(date(x,2026,order([x]))),tim=x=>/\d[:：]\d\d/.test(x)&&!isNaN(time(x));let H=-1,b=0;for(let i=0;i<Math.min(R.length,15);i++){const n=R[i].filter(c=>c).length;if(n>b){b=n;H=i}}if(H<0||b<2)return null;
  const none=R[H].some(c=>dtm(c)||tim(c)),h=none?R[H].map(()=>''):R[H],B=R.slice(none?H:H+1).filter(r=>r.some(c=>c));if(!B.length)return null;const K=cols(h.map(zh),B),M={},put=(k,i)=>{if(i>=0&&i!==undefined&&!Object.values(M).includes(i))M[k]=i};put('name',K.ni);put('id',K.ii);put('store',K.si);put('date',K.di);
  const W=Math.max(...B.map(r=>r.length)),share=(i,p)=>{const v=B.slice(0,200).map(r=>r[i]||'').filter(Boolean);return v.length?v.filter(p).length/v.length:0},free=p=>{for(let i=0;i<W;i++)if(!Object.values(M).includes(i)&&!PLAN.test(h[i]||'')&&share(i,p)>=.8)return i;return -1};
  if(M.date===undefined)put('date',free(x=>dtm(x)&&!tim(x)));const kind=K.A.length&&K.B.length?'day':K.ti>=0||K.Q.length?'punch':[...Array(W).keys()].filter(i=>share(i,tim)>=.8).length>1?'day':'punch';
  if(kind==='day'){put('in1',K.A[0]??-1);put('out1',K.B[0]??-1);if(M.in1===undefined)put('in1',free(tim));if(M.out1===undefined)put('out1',free(tim));put('in2',K.A[1]??-1);put('out2',K.B[1]??-1);put('br',K.bi)}else{put('time',K.ti);if(M.time===undefined)put('time',free(tim));put('type',K.tp)}
  /* 沒有標題可看：不重複的字最多的是姓名，少的是門市；跟姓名一對一的編號是工號 */
  if(M.name===undefined){const V=i=>new Set(B.map(r=>r[i]).filter(Boolean)),t=[...Array(W).keys()].filter(i=>!Object.values(M).includes(i)&&!PLAN.test(h[i])&&!NOT.test(h[i])&&share(i,x=>!/\d/.test(x)&&x.length<20)>=.8&&!B.slice(0,50).every(r=>/^([一二三四五六日]|星期.|週.|[上下]班|進|出|in|out|正常)?$/i.test(r[i]||''))).sort((a,b)=>V(b).size-V(a).size);if(t.length&&(M.id===undefined||V(t[0]).size>1)){put('name',t[0]);if(M.store===undefined&&t[1]!==undefined&&V(t[1]).size>1&&V(t[1]).size<V(t[0]).size)put('store',t[1]);
    if(M.id===undefined){const n=V(t[0]).size;for(let i=0;i<W;i++)if(!Object.values(M).includes(i)&&share(i,x=>/^[A-Za-z]{0,3}-?\d{1,8}$/.test(x))>=.8&&V(i).size===n&&n>1&&new Set(B.map(r=>r[i]+'|'+r[t[0]])).size===n){put('id',i);break}}}}
  return{H:Array.from({length:W},(_,i)=>h[i]||''),R:B,top:R.slice(0,H),kind,M}}
/* 選的欄對不對：時間欄裡要真的是時間，日期欄裡要真的是日期。不對就回傳是哪一欄 */
function fit(f,k,M){const V=c=>f.R.slice(0,400).map(r=>r[M[c]]||'').filter(x=>/\S/.test(x)),half=(v,p)=>!v.length||v.filter(p).length>=v.length*.5;for(const c of['in1','out1','in2','out2','time'])if(NEED[k][0].includes(c)&&M[c]>=0&&!half(V(c),x=>!isNaN(time(x))||TIMES.test(x)))return c;
  const isD=x=>!isNaN(date(x,2026,order([x])))||/^\d{1,2}\s*日?\s*([（(]?[一二三四五六日][）)]?)?$/.test(x);if(M.date>=0){if(!half(V('date'),isD))return'date'}else{const c=k==='day'?'in1':'time';if(!half(V(c),x=>!isNaN(date(x,2026,order([x])))))return'nodate'}return null}
/* 照選好的欄位，換成我們認得的標題。沒選姓名和工號的，用「姓名：」那一列或檔名 */
function remap(T,f,k,M){const C=NEED[k][0].filter(c=>M[c]>=0),o=[...f.top.map(r=>[...r]),C.map(c=>SET[c]),...f.R.map(r=>lab(r,LN)!==null||lab(r,LI)!==null?r:C.map(c=>r[M[c]]??''))];o.name=T.name;o.file=T.file;o.set=1;return o}
/* ---------- 錢 ---------- */
const payDay=m=>Math.min(m,120)*4/3+Math.max(0,m-120)*5/3,payRest=m=>Math.min(m,120)*4/3+Math.max(0,Math.min(m,480)-120)*5/3+Math.max(0,m-480)*8/3,payOff=m=>480+Math.max(0,m-480)*2;
/* ---------- 檢查 ---------- */
const LAW={rdw:'第 24 條',d12:'第 32 條',q138:'第 32 條',m46:'第 32 條',off:'第 36 條',gap:'第 34 條',rest:'第 35 條',pay:'第 24 條',hol:'第 39 條',miss:'第 30 條',same:'第 30 條'};
function run(D,o={}){o={mode:'std',brk:60,grace:15,cap:46,wage:196,hol:[],...o};const hol=new Set(o.hol),I=[],S=[],roster=D.kind==='班表';
  for(const w of D.P){const X=shifts(w),add=(k,c,d,x)=>I.push({p:w.n,id:w.id,s:w.s,k,c,law:LAW[k],d,...x});
    for(const x of X){const ok=x.seg.filter(g=>!isNaN(g.s)&&!isNaN(g.e));x.miss=x.seg.length-ok.length;x.a=ok.length?Math.min(...ok.map(g=>g.s)):NaN;x.b=ok.length?Math.max(...ok.map(g=>g.e)):NaN;const sum=ok.reduce((t,g)=>t+g.e-g.s,0),eb=ok.find(g=>g.br!=null)?.br;x.cut=eb!=null?Math.min(eb,sum):ok.length===1&&sum>240?Math.min(o.brk,sum-240):0;x.see=eb!=null||ok.length>1;x.w=sum-x.cut;
      if(x.miss){const g=x.seg.find(g=>isNaN(g.s)||isNaN(g.e));add('miss','y',x.d,{v:isNaN(g.s)?'沒有上班卡':g.q?'只打一次卡':'沒有下班卡',t:isNaN(g.s)?g.e:g.s,end:!isNaN(g.s)&&x.d===D.hi?1:0})}
      if(x.w>720+o.grace)add('d12','r',x.d,{m:x.w,a:x.a,b:x.b,cut:x.cut});
      /* 連續工作超過 4 小時，中間沒有 30 分鐘 */
      if(ok.length>1){const q=[...ok].sort((a,b)=>a.s-b.s);let s=q[0].s,e=q[0].e,mx=[0];const end=()=>{if(e-s>mx[0])mx=[e-s,s,e]};for(const g of q.slice(1)){if(g.s-e>=30){end();s=g.s;e=g.e}else e=Math.max(e,g.e)}end();if(mx[0]>240+o.grace){w._r=w._r||{c:0,ds:[]};w._r.c++;w._r.ds.push(x.d);if(!(w._r.m>=mx[0]))Object.assign(w._r,{m:mx[0],a:mx[1],b:mx[2],d:x.d})}}}
    if(w._r){const z=w._r;delete w._r;add('rest','y',z.d,{m:z.m,a:z.a,b:z.b,cnt:z.c,ds:z.ds})}
    const hd=X.filter(x=>hol.has(x.d)&&x.w>0);if(hd.length)add('hol','y',hd[0].d,{m:hd.reduce((t,x)=>t+x.w,0),cnt:hd.length,ds:hd.map(x=>x.d),amt:Math.round(480*o.wage/60)*hd.length})
    /* 換班：上班時間差 1 小時以上才算換班次 */
    for(let i=1;i<X.length;i++){const a=X[i-1],b=X[i];if(isNaN(a.b)||isNaN(b.a)||a.seg.some(g=>isNaN(g.e)))continue;const g=b.a-a.b;let q=Math.abs(b.a%DAY-a.a%DAY);q=Math.min(q,DAY-q);if(g<660&&q>=60)add('gap','r',b.d,{m:g,a:a.b,b:b.a})}
    const Z=X.filter(x=>x.w>0||x.miss),by=new Map(Z.map(x=>[x.d,x])),days=[...by.keys()].sort((a,b)=>a-b);
    let r=MODE[o.mode]?bestN(days,by,o):best1(days,by,o);if(!(MODE[o.mode]||{}).h14){
      let run=[];const fl=()=>{for(let i=6;i<run.length;i+=7)add('off','r',run[i],{n:run.length,a:run[0],b:run[run.length-1]})};for(const d of days){if(run.length&&d!==run[run.length-1]+1){fl();run=[]}run.push(d)}fl()}
    for(const v of r.off||[])add('off','r',v.d,v);for(const v of r.rdw||[])add('rdw','y',v.d,v);
    for(const[m,t]of Object.entries(r.mon))if(t>o.cap*60)add('m46','r',r.last[m],{m:t,mon:+m,cap:o.cap});
    /* 同意過 54 小時的，三個月合計不能超過 138。哪三個月算一輪不知道，所以只列「要確認」 */
    if(o.cap>46){const K=Object.keys(r.mon).map(Number).sort((a,b)=>a-b),nx=k=>k%100===12?k+89:k+1;for(const k of K){const q=[k,nx(k),nx(nx(k))],t=q.reduce((z,m)=>z+(r.mon[m]||0),0);if(q.every(m=>K.includes(m))&&t>138*60)add('q138','y',r.last[q[2]]||days[days.length-1],{m:t,m1:q[0]%100,m3:q[2]%100})}}
    const amt=Math.round(r.pay*o.wage/60);if(amt>0)add('pay','p',days[days.length-1],{amt,ot:r.ot,rd:r.rd,hd:r.hd});
    if(!roster){const q=Z.flatMap(x=>x.seg.flatMap(g=>[g.s,g.e])).filter(t=>!isNaN(t));if(q.length>=20&&q.filter(t=>t%30===0).length>=q.length*.9)add('same','y',days[0],{n:q.length,k2:q.filter(t=>t%30===0).length})}
    S.push({p:w.n,id:w.id,s:w.s,days:days.length,work:Z.reduce((t,x)=>t+x.w,0),ot:r.ot,rd:r.rd,hd:r.hd,pay:amt,eq:r.pay/60,ws:r.ws,X})}
  const O={r:0,y:1,p:2},K=['off','d12','gap','m46','q138','rdw','rest','hol','miss','same','pay'];I.sort((a,b)=>O[a.c]-O[b.c]||K.indexOf(a.k)-K.indexOf(b.k)||(b.m||b.n||b.amt||0)-(a.m||a.n||a.amt||0)||a.d-b.d||(a.p<b.p?-1:1));
  return{I,S,lo:D.lo,hi:D.hi,kind:D.kind,pay:S.reduce((t,s)=>t+s.pay,0),o}}
const mon=d=>{const[y,m]=ymd(d);return y*100+m};
/* 一般：7 天一週。週從哪天開始不知道，7 種都試，挑加班費最少的那一種 */
function best1(days,by,o){let B=null;const ot=x=>{const q=x.w-480;return q>o.grace?q:0};
  for(let ws=0;ws<7;ws++){const W=new Map();for(const d of days){const k=Math.floor((d+3-ws)/7);W.has(k)?W.get(k).push(by.get(d)):W.set(k,[by.get(d)])}
    let pay=0,tot=0,rd=0,hd=0;const mn={},last={},put=(x,m)=>{const k=mon(x.d);mn[k]=(mn[k]||0)+m;if(m)last[k]=x.d;tot+=m};
    for(const L of W.values()){let c=null;const n=L.length,R=n>=6?L.map((_,i)=>i):[-1],F=n>=7?L.map((_,i)=>i):[-1];for(const i of R)for(const j of F){if(i>=0&&i===j)continue;let p=0;L.forEach((x,k)=>{p+=k===i?payRest(x.w):k===j?payOff(x.w):payDay(ot(x))});if(!c||p<c.p-1e-9)c={p,i,j}}
      pay+=c.p;L.forEach((x,k)=>{if(k===c.i){put(x,x.w);rd++}else if(k===c.j){hd++;put(x,Math.max(0,x.w-480))}else put(x,ot(x))})}
    if(!B||pay<B.pay-1e-9)B={pay,ot:tot,rd,hd,mon:mn,last,ws}}return B}
/* 變形工時三種。n 一輪幾天、norm 一輪最多排幾個工作日、day 一天幾分鐘內不算加班、week 一週上限、tot 一輪上限、h14 兩週要有 2 天例假（其他是每 7 天 1 天）
   第 30 條第 2 項（二週）、第 3 項（八週）、第 30 條之 1（四週）、第 36 條。沒填起算日，每一天都試，挑違法最少、加班費最少的
   例假不夠才是紅的。休息日可以上班，要給休息日加班費，所以只列「看一下」（12/27 改，以前四週的這一項標成紅的） */
const MODE={'2w':{n:14,norm:10,day:600,week:2880,tot:4800},'4w':{n:28,norm:20,day:600,week:0,tot:9600,h14:1},'8w':{n:56,norm:40,day:480,week:2880,tot:19200}};
function bestN(days,by,o){let B=null;const Z=MODE[o.mode],N=Z.n,T=o.cyc!=null?[((o.cyc%N)+N)%N]:Array.from({length:N},(_,i)=>i),ot=x=>{const q=x.w-Z.day;return q>o.grace?q:0};
  for(const c of T){const V=[],Y=[];let pay=0,tot=0,rd=0;const mn={},last={},put=(x,m)=>{const k=mon(x.d);mn[k]=(mn[k]||0)+m;if(m)last[k]=x.d;tot+=m};const g=(n)=>{const W=new Map();for(const d of days){const k=Math.floor((d-c)/n);W.has(k)?W.get(k).push(d):W.set(k,[d])}return W};
    if(Z.h14)for(const[k,L]of g(14))if(L.length>12)V.push({d:L[12],n:L.length,win:14,a:k*14+c,b:k*14+c+13});
    for(const[k,L]of g(N)){if(L.length>Z.norm)Y.push({d:L[Z.norm],n:L.length,ov:L.length-Z.norm,norm:Z.norm,win:N,a:k*N+c,b:k*N+c+N-1});const X=L.map(d=>by.get(d)).sort((a,b)=>a.w-b.w||a.d-b.d),e=Math.max(0,L.length-Z.norm),wk=new Map();let cap=0,over=0;X.forEach((x,i)=>{if(i<e){pay+=payRest(x.w);rd++;put(x,x.w)}else{const m=Math.min(x.w,Z.day),q=Math.floor((x.d-c)/7);pay+=payDay(ot(x));put(x,ot(x));cap+=m;const w=wk.get(q)||{m:0,c:0,x};w.m+=m;w.c++;if(x.d>w.x.d)w.x=x;wk.set(q,w)}});
      if(Z.week)for(const w of wk.values())if(w.m-Z.week>o.grace*w.c){pay+=(w.m-Z.week)*4/3;put(w.x,w.m-Z.week);over+=w.m-Z.week}
      /* 每天早到晚走不到 15 分鐘的，累積起來也不算 */if(cap-over-Z.tot>o.grace*(X.length-e)){pay+=(cap-over-Z.tot)*4/3;put(X[X.length-1],cap-over-Z.tot)}}
    if(!B||V.length<B.off.length||V.length===B.off.length&&pay<B.pay-1e-9)B={off:V,rdw:Y,pay,ot:tot,rd,hd:0,mon:mn,last,ws:c}}return B}
/* 勞工的國定假日（2025-05-28 起的紀念日及節日實施條例） */
const HOL=['2026-01-01','2026-02-15','2026-02-16','2026-02-17','2026-02-18','2026-02-19','2026-02-28','2026-04-04','2026-04-05','2026-05-01','2026-06-19','2026-09-25','2026-09-28','2026-10-10','2026-10-25','2026-12-25','2027-01-01','2027-02-04','2027-02-05','2027-02-06','2027-02-07','2027-02-08','2027-02-28','2027-04-04','2027-04-05','2027-05-01','2027-06-09','2027-09-15','2027-09-28','2027-10-10','2027-10-25','2027-12-25'].map(s=>date(s));
G.CK={MODE,look,fit,remap,NEED,order,read,run,date,time,cell,pair,iso,md,hm,hrs,wk,ymd,HOL,DAY,LAW};
if(typeof module!=='undefined')module.exports=G.CK;
})(typeof window!=='undefined'?window:globalThis);
