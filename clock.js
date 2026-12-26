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
function date(s,Y){s=String(s??'').trim();let m;
  if(/^\d{5}(\.\d+)?$/.test(s)&&+s>40000&&+s<60000)return Math.floor(+s)-25569;
  if(m=s.match(/^(\d{4})(\d{2})(\d{2})(?!\d)/))return dnum(+m[1],+m[2],+m[3]);
  if(m=s.match(/^(1\d{2})(\d{2})(\d{2})$/))return dnum(+m[1]+1911,+m[2],+m[3]);
  if(m=s.match(/^(\d{2,4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/)){let y=+m[1];if(m[1].length<4)y+=y>=100?1911:2000;return dnum(y,+m[2],+m[3])}
  if((m=s.match(/^(\d{1,2})\s*[-/.月]\s*(\d{1,2})(?![\d:])/))&&Y)return dnum(Y,+m[1],+m[2]);return NaN}
function time(s){s=String(s??'').trim();if(!s||/^[-–—xX無]+$/.test(s))return NaN;let m;
  if(/^0?\.\d+$/.test(s)||s==='0')return Math.round(+s*DAY)%DAY;
  if(/^\d{5}\.\d+$/.test(s))return Math.round((+s%1)*DAY)%DAY;
  const pm=/下午|晚上|PM/i.test(s),am=/上午|凌晨|AM/i.test(s);
  if(m=s.match(/(\d{1,2})\s*[:：時]\s*(\d{1,2})/)){let h=+m[1];if(pm&&h<12)h+=12;if(am&&h===12)h=0;return h<48&&+m[2]<60?h*60+ +m[2]:NaN}
  if(/^\d{5,6}$/.test(s)){s=s.padStart(6,'0');return +s.slice(0,2)<30&&+s.slice(2,4)<60?+s.slice(0,2)*60+ +s.slice(2,4):NaN}
  if(/^\d{3,4}$/.test(s)){s=s.padStart(4,'0');return +s.slice(0,2)<30&&+s.slice(2)<60?+s.slice(0,2)*60+ +s.slice(2):NaN}return NaN}
/* 班表的一格：10:00-19:00、10-19、1100-1400/1700-2200。回傳 [[起,迄],…] */
function cell(s){const o=[];const re=/(\d{1,2})(?:[:：]?([0-5]\d))?\s*(?:-|–|—|~|～|至|到)\s*(\d{1,2})(?:[:：]?([0-5]\d))?/g;let m;while(m=re.exec(s)){let a=+m[1]*60+ +(m[2]||0),b=+m[3]*60+ +(m[4]||0);if(+m[1]>30||+m[3]>36)return[];if(b<=a)b+=DAY;o.push([a,b])}
  for(let i=1;i<o.length;i++)while(o[i][0]<o[i-1][1]){o[i][0]+=DAY;o[i][1]+=DAY}return o}
const OFF=/^(休|例|例假|休假|休息日?|國|國定(假日)?|特休?|年假|事假?|病假?|公假?|喪假?|婚假?|補休|off|x|－|-|—|\/|空班?|)$/i;
const NM=/姓名|^員工(名稱)?$|^人員$|^同仁$|^name$|^employee$|^staff$|(employee|staff) ?name/i,ID=/工號|員編|考勤號碼|(員工|人員)(編號|代號|代碼)|^編號$|(employee|staff) ?(id|no|code|number)|^(ac.?)?no\.?$|^id$/i,ST=/門市|店別|店名|分店|部門|單位|^store$|department|branch/i,DT=/日期|^date$|^日$|^(出勤|歸屬|刷卡|打卡|工作|上班)日$/i,
  PLAN=/應|表定|排定|預定|班別|規定/,IN=/上班|簽到|^進|(clock|check|punch)(ed)? ?in|^(time )?in ?\d*$|開始/i,OUT=/下班|簽退|^退|^出|(clock|check|punch)(ed)? ?out|^(time )?out ?\d*$|結束/i,TP=/類別|類型|進出|上下班|狀態|^type$/i,TM=/(打卡|刷卡|簽到)?(日期)?時間|時分$|^time$|timestamp|date ?.? ?time/i,BR=/休息.*(分|時|長)|break/i;
const lab=(r,p)=>{for(let i=0;i<r.length;i++){const m=r[i].match(p);if(m)return m[1]||r.slice(i+1).find(c=>c)||''}return null},LN=/^(?:員工)?姓\s*名\s*[:：]?\s*(.*)$/,LI=/^(?:工號|員工編號|員工代號)\s*[:：]?\s*(.*)$/,LS=/^(?:門市|店別|分店|部門|單位)\s*[:：]?\s*(.*)$/;
const TIMES=/^(?:\s*(?:[01]?\d|2[0-3])[:：][0-5]\d(?::[0-5]\d)?[\s,;、/]*)+$/;
function read(tables,opt={}){const P={},need=new Set(),note=[];let kind='',lo=1e9,hi=-1e9,bad=0,rows=0;
  const who=(id,name,store)=>{const k=(id||'')+'|'+(name||'');return P[k]??={id:id||'',n:name||id||'?',s:store||'',seg:[],pun:[],plan:0}};
  const see=d=>{if(d<lo)lo=d;if(d>hi)hi=d};
  for(const T of tables){const R=T.map(r=>[...r].map(c=>String(c??'').trim()));let best=-1,H=-1;
    /* 班表：一列有 7 格以上連續的日子 */
    let Y=0,M=0;for(const r of R.slice(0,12))for(const c of r){const m=c.match(/(\d{3,4})\s*[年\/.-]\s*(\d{1,2})\s*(月|$|[-\/.]\s*\d)/);if(m&&!Y){Y=+m[1]<1911?+m[1]+1911:+m[1];M=+m[2]}}
    if(!Y&&opt.month){Y=+opt.month.slice(0,4);M=+opt.month.slice(5,7)}
    const dayOf=c=>{const m=c.match(/^(\d{1,2})\s*日?\s*(?:[（(]?[一二三四五六日][）)]?)?$/);if(m&&+m[1]>=1&&+m[1]<=31)return{n:+m[1]};const d=date(c,Y||new Date().getFullYear());return isNaN(d)?null:{d}};
    let gh=-1;for(let i=0;i<Math.min(R.length,15);i++){let run=0,mx=0,pv=null;for(const c of R[i]){const q=dayOf(c);const v=q&&(q.d??q.n);if(q&&(pv===null||v===pv+1||(q.n===1&&pv>=28))){run++;pv=v}else{run=q?1:0;pv=q?v:null}mx=Math.max(mx,run)}if(mx>=7){gh=i;break}}
    if(gh>=0){kind='班表';if(!Y&&R[gh].some(c=>dayOf(c)?.n)){note.push('no-month');continue}
      const cols=[];let ym=Y,mm=M,pv=0;R[gh].forEach((c,i)=>{const q=dayOf(c);if(!q)return;let d=q.d;if(d===undefined){if(q.n<pv){mm++;if(mm>12){mm=1;ym++}}pv=q.n;d=dnum(ym,mm,q.n)}if(!isNaN(d))cols.push([i,d])});
      const first=cols[0][0],hd=R[gh].slice(0,first);let ni=hd.findIndex(c=>NM.test(c)),ii=hd.findIndex(c=>ID.test(c)),si=hd.findIndex(c=>ST.test(c));if(ni<0)ni=ii>=0?-1:Math.max(0,first-1);
      const L={...(opt.codes||{})};for(const r of R)for(const c of r){const m=c.match(/^([^\d\s:：=＝]{1,4}|[A-Za-z]\d?)\s*[:：=＝\s]\s*(\d.*)$/);if(m){const q=cell(m[2]);if(q.length&&!L[m[1]])L[m[1]]=q}}
      let ps=T.name||'',q0=null;for(const r of R.slice(gh+1)){const a0=lab(r,LN),b0=lab(r,LI);if(a0!==null||b0!==null){q0={n:a0||'',i:b0||'',s:lab(r,LS)||''};continue}let nm=ni>=0?r[ni]:'',id=ii>=0?r[ii]:'';if(q0){nm=q0.n;id=q0.i;ps=q0.s||ps}if(si>=0&&r[si])ps=r[si];if(!nm&&!id||/合計|總計|人數|備註|說明/.test(nm)||cell(nm).length)continue;const cs=cols.map(([i,d])=>[r[i]||'',d]);if(!cs.some(([c])=>c)||/^[一二三四五六日]$/.test(cs[0][0]))continue;
        const w=who(id,nm,ps);w.plan=1;rows++;for(const[c,d]of cs){see(d);if(OFF.test(c))continue;if(TIMES.test(c)){w.plan=0;kind='打卡';for(const m of c.matchAll(/([01]?\d|2[0-3])[:：]([0-5]\d)(?::[0-5]\d)?/g))w.pun.push({t:d*DAY+ +m[1]*60+ +m[2],y:''});continue}let q=cell(c);if(!q.length)q=L[c]||L[c.replace(/班$/,'')]||[];if(!q.length){need.add(c);continue}w.seg.push(...q.map(([a,b],i)=>({s:d*DAY+a,e:d*DAY+b,d,j:i>0})))}}
      continue}
    /* 打卡檔：找標題列 */
    for(let i=0;i<Math.min(R.length,20);i++){const n=R[i].filter(c=>c.length<16&&[NM,ID,DT,IN,OUT,TM,ST].some(p=>p.test(c))).length;if(n>best){best=n;H=i}}
    if(best<2){ /* 指紋機的 attlog：沒有標題列，編號、日期時間、機號、進出、… */
      const N=R.filter(r=>r.some(c=>c)),W=Math.max(0,...N.map(r=>r.length));let di=-1;for(let i=0;i<W;i++)if(N.filter(r=>/\d[-/.]\d{1,2}[-/.]\d{1,2}[ T]+\d{1,2}:\d\d/.test(r[i]||'')).length>=N.length*.8){di=i;break}
      if(di<0||N.length<2){note.push('no-header');continue}const ii=Array.from({length:W},(_,i)=>i).find(i=>i!==di&&N.every(r=>r[i])),yi=Array.from({length:W-di-1},(_,k)=>di+1+k).find(i=>{const q=N.map(r=>r[i]),z=q.filter(c=>c==='0').length,o=q.filter(c=>c==='1').length;return z+o===q.length&&o>q.length*.3&&z>q.length*.3});
      if(ii===undefined){note.push('no-header');continue}kind=kind||'打卡';for(const r of N){const x=r[di]||'',d=date(x),t=time(x.replace(/^[^ T]*[ T]+/,''));if(isNaN(d)||isNaN(t)||!r[ii]){bad++;continue}rows++;see(d);who(r[ii],r[ii]+' 號',T.name||'').pun.push({t:d*DAY+t,y:yi===undefined?'':r[yi]==='0'?'i':'o'})}continue}
    const h=R[H],f=(p,no)=>h.findIndex((c,i)=>p.test(c)&&!(no&&no.test(c)));const ni=f(NM),ii=f(ID),si=f(ST),di=f(DT,/時間/),bi=f(BR);
    const NOT=/日期|日$|時數|工時|狀態|地點|地址|備註|方式|遲到|早退|加班|裝置|機號|照片|IP|GPS|結果|異常/i,A=h.map((c,i)=>IN.test(c)&&!PLAN.test(c)&&!OUT.test(c)&&!NOT.test(c)?i:-1).filter(i=>i>=0),B=h.map((c,i)=>OUT.test(c)&&!PLAN.test(c)&&!IN.test(c)&&!NOT.test(c)?i:-1).filter(i=>i>=0);
    const cur={n:'',i:'',s:''},solo=ni<0&&ii<0,seek=r=>{if(!solo)return false;const a=lab(r,LN),b=lab(r,LI),c=lab(r,LS);if(a!==null&&b===null&&a!==cur.n)cur.i='';if(a!==null)cur.n=a;if(b!==null)cur.i=b;if(c!==null)cur.s=c;return a!==null||b!==null||c!==null};
    if(solo){for(const r of R.slice(0,H))seek(r);if(!cur.n&&!cur.i&&T.name)cur.n=T.name}
    const tp=f(TP),ti=h.findIndex((c,i)=>i!==di&&TM.test(c)&&!PLAN.test(c)&&!A.includes(i)&&!B.includes(i));
    const Y2=Y||(opt.month?+opt.month.slice(0,4):0);
    if(A.length&&B.length){kind=kind||'打卡';for(const r of R.slice(H+1)){if(!r.some(c=>c)||/^(合計|總計|小計)/.test(r[0]))continue;if(seek(r)||solo&&r.every((c,i)=>c===h[i]))continue;const nm=solo?cur.n:ni>=0?r[ni]:'',id=solo?cur.i:ii>=0?r[ii]:'';if(!nm&&!id)continue;let d=di>=0?date(r[di],Y2):date(r[A[0]],Y2);if(isNaN(d)){if(r.some((c,i)=>(A.includes(i)||B.includes(i))&&c))bad++;continue}rows++;see(d);const w=who(id,nm,si>=0?r[si]:cur.s||(solo?'':T.name||''));let br=null;if(bi>=0&&r[bi]!==''){const v=+r[bi].replace(/[^\d.]/g,'');if(!isNaN(v))br=/時/.test(h[bi])||/hour/i.test(h[bi])?Math.round(v*60):v>0&&v<5?Math.round(v*60):v}
        let last=d*DAY,one=0;for(let i=0;i<Math.max(A.length,B.length);i++){const a=time(r[A[i]]),b=time(r[B[i]]);if(isNaN(a)&&isNaN(b)){if([r[A[i]],r[B[i]]].some(c=>/\d/.test(c||'')))bad++;continue}
          let s=isNaN(a)?NaN:d*DAY+a,e=isNaN(b)?NaN:d*DAY+b;if(!isNaN(s))while(s<last&&i>0)s+=DAY;if(!isNaN(e))while(e<(isNaN(s)?last:s))e+=DAY;w.seg.push({s,e,d,br:one?0:br,j:i>0});one=1;last=isNaN(e)?s:e}}}
    else if(ti>=0||di>=0){kind=kind||'打卡';for(const r of R.slice(H+1)){if(!r.some(c=>c))continue;if(seek(r)||solo&&r.every((c,i)=>c===h[i]))continue;const nm=solo?cur.n:ni>=0?r[ni]:'',id=solo?cur.i:ii>=0?r[ii]:'';if(!nm&&!id)continue;const x=(ti>=0?r[ti]:r[di])||'';let d=di>=0?date(r[di],Y2):date(x,Y2);const tt=x.replace(/^\d{2,4}[-/.年]\d{1,2}[-/.月]\d{1,2}日?[ T]*/,'').replace(/^\d{8}\s+/,'');const t=time(tt);if(isNaN(d)||isNaN(t)){bad++;continue}rows++;see(d);const y=tp>=0?r[tp]:'';who(id,nm,si>=0?r[si]:cur.s||(solo?'':T.name||'')).pun.push({t:d*DAY+t,y:IN.test(y)&&!OUT.test(y)?'i':OUT.test(y)?'o':''})}}
    else note.push('no-header')}
  for(const w of Object.values(P))if(w.pun.length)w.seg.push(...pair(w.pun));
  return{P:Object.values(P).filter(w=>w.seg.length||w.plan),lo,hi,kind,need:[...need],note,bad,rows}}
/* 一筆一筆的打卡配成上班、下班。漏打的那一筆自己單獨一列，不硬配 */
function pair(U){U=[...U].sort((a,b)=>a.t-b.t);const p=[];for(const u of U){const z=p[p.length-1];if(z&&u.t-z.t<=3&&(z.y===u.y||!u.y||!z.y)){z.y=z.y||u.y;continue}p.push({...u})}
  const n=p.length,F=Array(n+1).fill(1e9),W=Array(n+1).fill(0);F[0]=0;for(let i=1;i<=n;i++){F[i]=F[i-1]+5;W[i]=1;if(i>1){const a=p[i-2],b=p[i-1],g=b.t-a.t;if(g<=16*60&&a.y!=='o'&&b.y!=='i'){const c=F[i-2]+(((a.t%DAY)+DAY)%DAY<330?.3:0)+(Math.floor(a.t/DAY)!==Math.floor(b.t/DAY)?.1:0)+(g>13*60?.2:0);if(c<F[i]){F[i]=c;W[i]=2}}}}
  const o=[];for(let i=n;i>0;){if(W[i]===2){o.push({s:p[i-2].t,e:p[i-1].t});i-=2}else{const a=p[i-1];o.push(a.y==='o'?{s:NaN,e:a.t}:a.y==='i'?{s:a.t,e:NaN}:{s:a.t,e:NaN,q:1});i--}}return o.reverse()}
/* 一段一段的打卡，合成一天一班：同一天開始的算同一班；過了半夜、離上一段不到 4 小時的也算 */
function shifts(w){const g=w.seg.map(x=>({...x,k:isNaN(x.s)?x.e:x.s})).sort((a,b)=>a.k-b.k),o=[];
  for(const x of g){const d0=x.d??Math.floor(x.k/DAY),z=o[o.length-1];if(z&&(x.j||d0===z.d||x.k-z.end<240)){z.seg.push(x);z.end=Math.max(z.end,isNaN(x.e)?x.k:x.e)}else o.push({d:d0,seg:[x],end:isNaN(x.e)?x.k:x.e})}
  return o}
/* ---------- 錢 ---------- */
const payDay=m=>Math.min(m,120)*4/3+Math.max(0,m-120)*5/3,payRest=m=>Math.min(m,120)*4/3+Math.max(0,Math.min(m,480)-120)*5/3+Math.max(0,m-480)*8/3,payOff=m=>480+Math.max(0,m-480)*2;
/* ---------- 檢查 ---------- */
const LAW={d12:'第 32 條',q138:'第 32 條',m46:'第 32 條',off:'第 36 條',gap:'第 34 條',rest:'第 35 條',pay:'第 24 條',hol:'第 39 條',miss:'第 30 條',same:'第 30 條'};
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
    let r;if(o.mode==='4w')r=best4(days,by,o,D);else{r=best1(days,by,o);
      let run=[];const fl=()=>{for(let i=6;i<run.length;i+=7)add('off','r',run[i],{n:run.length,a:run[0],b:run[run.length-1]})};for(const d of days){if(run.length&&d!==run[run.length-1]+1){fl();run=[]}run.push(d)}fl()}
    for(const v of r.off||[])add('off','r',v.d,v);
    for(const[m,t]of Object.entries(r.mon))if(t>o.cap*60)add('m46','r',r.last[m],{m:t,mon:+m,cap:o.cap});
    /* 同意過 54 小時的，三個月合計不能超過 138。哪三個月算一輪不知道，所以只列「要確認」 */
    if(o.cap>46){const K=Object.keys(r.mon).map(Number).sort((a,b)=>a-b),nx=k=>k%100===12?k+89:k+1;for(const k of K){const q=[k,nx(k),nx(nx(k))],t=q.reduce((z,m)=>z+(r.mon[m]||0),0);if(q.every(m=>K.includes(m))&&t>138*60)add('q138','y',r.last[q[2]]||days[days.length-1],{m:t,m1:q[0]%100,m3:q[2]%100})}}
    const amt=Math.round(r.pay*o.wage/60);if(amt>0)add('pay','p',days[days.length-1],{amt,ot:r.ot,rd:r.rd,hd:r.hd});
    if(!roster){const q=Z.flatMap(x=>x.seg.flatMap(g=>[g.s,g.e])).filter(t=>!isNaN(t));if(q.length>=20&&q.filter(t=>t%30===0).length>=q.length*.9)add('same','y',days[0],{n:q.length,k2:q.filter(t=>t%30===0).length})}
    S.push({p:w.n,id:w.id,s:w.s,days:days.length,work:Z.reduce((t,x)=>t+x.w,0),ot:r.ot,rd:r.rd,hd:r.hd,pay:amt,eq:r.pay/60,ws:r.ws,X})}
  const O={r:0,y:1,p:2},K=['off','d12','gap','m46','q138','rest','hol','miss','same','pay'];I.sort((a,b)=>O[a.c]-O[b.c]||K.indexOf(a.k)-K.indexOf(b.k)||(b.m||b.n||b.amt||0)-(a.m||a.n||a.amt||0)||a.d-b.d||(a.p<b.p?-1:1));
  return{I,S,lo:D.lo,hi:D.hi,kind:D.kind,pay:S.reduce((t,s)=>t+s.pay,0),o}}
const mon=d=>{const[y,m]=ymd(d);return y*100+m};
/* 一般：7 天一週。週從哪天開始不知道，7 種都試，挑加班費最少的那一種 */
function best1(days,by,o){let B=null;const ot=x=>{const q=x.w-480;return q>o.grace?q:0};
  for(let ws=0;ws<7;ws++){const W=new Map();for(const d of days){const k=Math.floor((d+3-ws)/7);W.has(k)?W.get(k).push(by.get(d)):W.set(k,[by.get(d)])}
    let pay=0,tot=0,rd=0,hd=0;const mn={},last={},put=(x,m)=>{const k=mon(x.d);mn[k]=(mn[k]||0)+m;if(m)last[k]=x.d;tot+=m};
    for(const L of W.values()){let c=null;const n=L.length,R=n>=6?L.map((_,i)=>i):[-1],F=n>=7?L.map((_,i)=>i):[-1];for(const i of R)for(const j of F){if(i>=0&&i===j)continue;let p=0;L.forEach((x,k)=>{p+=k===i?payRest(x.w):k===j?payOff(x.w):payDay(ot(x))});if(!c||p<c.p-1e-9)c={p,i,j}}
      pay+=c.p;L.forEach((x,k)=>{if(k===c.i){put(x,x.w);rd++}else if(k===c.j){hd++;put(x,Math.max(0,x.w-480))}else put(x,ot(x))})}
    if(!B||pay<B.pay-1e-9)B={pay,ot:tot,rd,hd,mon:mn,last,ws}}return B}
/* 四週：每 2 週至少 2 天例假、每 4 週至少休 8 天；一天 10 小時、四週 160 小時內不算加班。沒填起算日就 28 種都試 */
function best4(days,by,o,D){let B=null;const T=o.cyc!=null?[((o.cyc%28)+28)%28]:Array.from({length:28},(_,i)=>i),ot=x=>{const q=x.w-600;return q>o.grace?q:0};
  for(const c of T){const V=[];let pay=0,tot=0,rd=0;const mn={},last={},put=(x,m)=>{const k=mon(x.d);mn[k]=(mn[k]||0)+m;if(m)last[k]=x.d;tot+=m};const g=(n)=>{const W=new Map();for(const d of days){const k=Math.floor((d-c)/n);W.has(k)?W.get(k).push(d):W.set(k,[d])}return W};
    for(const[k,L]of g(14))if(L.length>12)V.push({d:L[12],n:L.length,win:14,a:k*14+c,b:k*14+c+13});
    for(const[k,L]of g(28)){if(L.length>20)V.push({d:L[20],n:L.length,win:28,a:k*28+c,b:k*28+c+27});const X=L.map(d=>by.get(d)).sort((a,b)=>a.w-b.w||a.d-b.d),e=Math.max(0,L.length-20);let cap=0;X.forEach((x,i)=>{if(i<e){pay+=payRest(x.w);rd++;put(x,x.w)}else{pay+=payDay(ot(x));put(x,ot(x));cap+=Math.min(x.w,600)}});if(cap-9600>o.grace*(X.length-e)){ /* 每天早到晚走不到 15 分鐘的，累積起來也不算 */ pay+=(cap-9600)*4/3;put(X[X.length-1],cap-9600)}}
    if(!B||V.length<B.off.length||V.length===B.off.length&&pay<B.pay-1e-9)B={off:V,pay,ot:tot,rd,hd:0,mon:mn,last,ws:c}}return B}
/* 勞工的國定假日（2025-05-28 起的紀念日及節日實施條例） */
const HOL=['2026-01-01','2026-02-15','2026-02-16','2026-02-17','2026-02-18','2026-02-19','2026-02-28','2026-04-04','2026-04-05','2026-05-01','2026-06-19','2026-09-25','2026-09-28','2026-10-10','2026-10-25','2026-12-25','2027-01-01','2027-02-04','2027-02-05','2027-02-06','2027-02-07','2027-02-08','2027-02-28','2027-04-04','2027-04-05','2027-05-01','2027-06-09','2027-09-15','2027-09-28','2027-10-10','2027-10-25','2027-12-25'].map(s=>date(s));
G.CK={read,run,date,time,cell,pair,iso,md,hm,hrs,wk,ymd,HOL,DAY,LAW};
if(typeof module!=='undefined')module.exports=G.CK;
})(typeof window!=='undefined'?window:globalThis);
