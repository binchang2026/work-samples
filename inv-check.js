/* Supplier invoices against purchase orders and goods received. Every invoiced cent gets exactly one reason, so the reasons add up to the invoices.
   PO  {po,item,qty,price}   GR {po,item,qty} or null   INV {inv,po,item,qty,price,amount,date}   all rows already read as numbers. uom is optional on all three */
const IC=(()=>{const c2=n=>Math.sign(n)*Math.round((Math.abs(n)+1e-9)*100)/100,key=s=>String(s??'').trim().replace(/^="?(.*?)"?$/,'$1').replace(/\s+/g,'').replace(/^0+(?=\d)/,'').toUpperCase();
/* lines that are never on an order as goods */
const EXTRA=/freight|shipping|delivery (charge|fee|cost)|transport|surcharge|handling|packing (charge|fee|cost)|\b(sales )?tax\b|\bvat\b|\bgst\b|customs|insurance|運費|稅額?$|營業稅|包裝費|報關|手續費|保險費/i;
const FACT=[10,12,20,24,25,50,100,144,500,1000];
/* units both sides may write. Same kind: the factor is known. 箱 袋 卷 桶 套 set box: nobody knows how many, so they are not here. Bare "ton", 尺 and 才 mean different things to different people, so they are not here either */
const UN={};for(const[k,L]of Object.entries({
n:{1:'pcs pc piece pieces ea each nos 個 支 只 隻 件 片 張 條 枚 粒 顆 根 塊 sheet sheets sht pce',2:'雙 對 pair pairs pr prs',12:'打 dozen doz dz',144:'羅 籮 gross grs',100:'百 百個 百支 百張 百片',500:'令 ream reams rm',1000:'千 千個 千支 千片 千張 千只 千粒 千顆 千pcs kpcs kpc mpcs 1000pcs'},
kg:{.001:'g gram 克 公克',1:'kg kgs kilogram 公斤 千克',.6:'台斤',1000:'公噸 mt tonne tonnes metricton',.45359237:'lb lbs 磅',.028349523125:'oz 盎司'},
m:{.001:'mm 公釐 毫米',.01:'cm 公分 厘米',1:'m 米 公尺 mtr mtrs meter meters metre metres',.9144:'碼 yd yds yard yards',.3048:'呎 英呎 ft feet foot',.0254:'吋 英吋 inch inches'},
l:{.001:'ml cc 毫升',1:'l 公升 升 liter liters litre litres ltr',3.785411784:'gal gallon gallons 加侖'},
m2:{1:'m2 sqm 平方公尺 平方米',.09290304:'ft2 sqft'}}))for(const f in L)for(const w of L[f].split(' '))UN[w]=[k,+f];
const un=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s.()\/_-]/g,''),dp=v=>{const m=String(v).match(/\.(\d+)$/);return m?m[1].length:0},half=v=>.5*10**-dp(v)*1.001;
/* how many of unit b one unit a is: a number, 1 when the same or not written, 0 when it cannot be known */
const conv=(a,b)=>{a=un(a);b=un(b);if(!a||!b||a===b)return 1;const x=UN[a],y=UN[b];return x&&y&&x[0]===y[0]?x[1]/y[1]:0};
function run(PO,GR,INV,o={}){const tol=o.tol??0.005,T=new Map,k=(r)=>key(r.po)+'\u0001'+key(r.item);
  for(const r of PO){const t=T.get(k(r));if(!t)T.set(k(r),{...r,qty:r.qty,price:r.price,val:r.qty*r.price,got:GR?0:Infinity,billed:0});else{t.val+=r.qty*r.price;t.qty+=r.qty;t.price=t.qty?t.val/t.qty:t.price}}
  const stray=[];if(GR)for(const r of GR){const t=T.get(k(r));if(t){const v=r.qty*(conv(r.uom,t.uom)||1);t.got+=v;(t.rows=t.rows||[]).push(v)}else stray.push(r)}
  const POS=new Set(PO.map(r=>key(r.po))),seen=new Map,L=[];/* invoices in whole dollars (NT$): less than 1 off is rounding, not a mistake */const W=INV.some(r=>r.amount!=null)&&INV.every(r=>r.amount==null||Number.isInteger(r.amount));
  for(const r of INV){const x={...r,why:{},ok:0,note:''},put=(w,v)=>{v=c2(v);if(v)x.why[w]=c2((x.why[w]||0)+v)};let q=r.qty,p=r.price;let line=c2(q*p);const amt=r.amount??line;if(W&&Math.abs(amt-line)<1)line=amt;if(Math.abs(amt-line)>=.01)put('math',amt-line);
    const t=T.get(k(r));L.push(x);if(t){x.oq=t.qty;x.gq=t.got;x.was=t.billed;x.pp=t.price}if(!t&&EXTRA.test(r.item+' '+(r.desc||''))){put('extra',line);continue}
    /* credit note: money back. It settles an invoice sent twice, or takes goods back off the order */
    if(q<0||p<0){put('credit',line);if(t){const d=(t.dup||[]).indexOf(Math.abs(q));if(d>=0)t.dup.splice(d,1);else t.billed=Math.max(0,t.billed-Math.abs(q))}continue}
    if(!t){put(POS.has(key(r.po))?'noitem':'nopo',line);x.note=POS.has(key(r.po))?'item is not on this order':'order number not found';continue}
    /* boxes against pieces: price is N times higher and the quantity N times lower. That is a unit, not an overcharge */
    let cv=conv(r.uom,t.uom),sl=0,tl=tol*t.price;const big=t.price>0&&p>0&&Math.abs(p/t.price-1)>.5,left0=Math.max(0,t.qty-t.billed),room0=Math.max(0,t.got-t.billed),near=(a,b)=>b>0&&b!==Infinity&&Math.abs(a/b-1)<.006;
    const use=(f,l)=>{sl=half(q)*f+1e-9;/* a price for 1000 rounded to a piece, or a yard rounded to cents, is not a price rise. Never more than 2% */tl=Math.max(tl,Math.min(Math.max(half(p)/f,.005*10**-Math.max(0,dp(t.price)-2)),.02*t.price));q*=f;p/=f;x.unit=f;x.tu=String(t.uom||'').trim();x.note=l||(f>=1?`unit: 1 = ${+f.toFixed(4)}`:`unit: ${+(1/f).toFixed(4)} = 1`)};
    if(cv&&cv!==1)use(cv);
    else if(big){let done=0;for(const f of FACT){if(Math.abs(p/f/t.price-1)<.02&&q*f<=t.qty*1.001){use(f,`unit: 1 = ${f}`);done=1;break}if(Math.abs(p*f/t.price-1)<.02&&q/f<=t.qty*1.001&&q>t.qty){use(1/f,`unit: ${f} = 1`);done=1;break}}
      /* a roll of 37.5 m, a drum of 18 kg: the price says how many, and that many is exactly what was received (or ordered, when both units are written) */
      if(!done){const f=p/t.price,v=q*f,A=[...(GR?[room0,...(t.rows||[])]:[]),...(cv===0?[left0,t.qty]:[])],hit=A.find(a=>near(v,a));if(hit&&!A.some(a=>near(q,a)))use(hit/q);
        else if(cv===0){put('unit',line);x.pu=`${+t.price.toFixed(4)} / ${String(t.uom).trim()}`;x.iu=`${p} / ${String(r.uom).trim()}`;x.note=`unit: ${String(r.uom).trim()} / ${String(t.uom).trim()}`;continue}}}
    /* no units written: metres against yards, or 台斤 against kilograms, only when the warehouse count says so too */
    else if(GR&&!un(r.uom)&&!un(t.uom)&&t.price>0&&p>0)for(const f of[.9144,1/.9144,.6,1/.6])if(near(p/f,t.price)){const A=[room0,...(t.rows||[])],h=A.find(a=>near(q*f,a));if(h!==undefined&&!A.some(a=>near(q,a)))use(f);break}
    /* 546.81 yards is 500 metres: the last digit is rounding, not more than ordered */
    if(sl){if(Math.abs(q-left0)<=sl)q=left0;else if(t.got!==Infinity&&Math.abs(q-room0)<=sl)q=room0}
    const id=[key(r.po),key(r.item),q,p].join('\u0001'),same=seen.get(id)||[],left=Math.max(0,t.qty-t.billed),again=same.find(s=>key(s.inv)===key(r.inv)||left<q);if(again){put('twice',line);(t.dup=t.dup||[]).push(q);x.note='already on invoice '+again.inv;continue}same.push(r);seen.set(id,same);
    const oq=Math.max(0,q-left),room=Math.max(0,t.got-t.billed),rq=Math.max(0,q-oq-room),g=q-oq-rq;t.billed+=q;if(oq)put('order',oq*p);if(rq)put('recv',rq*p);const d=p-t.price;if(Math.abs(d)>tl)put(d>0?'price':'low',g*d);
    x.ok=c2(amt-Object.values(x.why).reduce((s,v)=>s+v,0));x.pp=t.price}
  /* an order number nobody knows: when exactly one order line has the same item, quantity and price and no invoice yet, say which one. The money still waits for an answer */
  let TI=null;for(const x of L)if(x.why.nopo&&x.qty>0){if(!TI){TI=new Map;for(const t of T.values()){const i=key(t.item);if(!TI.has(i))TI.set(i,[]);TI.get(i).push(t)}}const m=(TI.get(key(x.item))||[]).filter(t=>Math.abs(t.qty-x.qty)<=half(x.qty)&&t.price>0&&Math.abs(x.price/t.price-1)<=.005&&!t.billed);if(m.length===1)x.like=String(m[0].po).trim()}
  for(const x of L)if(!x.ok)x.ok=c2((x.amount??c2(x.qty*x.price))-Object.values(x.why).reduce((s,v)=>s+v,0));
  const S={},N={};for(const x of L)for(const w in x.why){S[w]=c2((S[w]||0)+x.why[w]);N[w]=(N[w]||0)+1}const tot=c2(L.reduce((s,x)=>s+(x.amount??c2(x.qty*x.price)),0)),ok=c2(L.reduce((s,x)=>s+x.ok,0));
  return{L,S,N,tot,ok,gap:c2(tot-ok-Object.values(S).reduce((s,v)=>s+v,0)),open:[...T.values()].filter(t=>t.billed<Math.min(t.qty,t.got===Infinity?t.qty:t.got)).length,stray}}
/* The supplier writes our number his own way: 26110, PO26110, 採購單PO-26110, PO-26110-1, B-203-73. Same number when ours is inside his, with no letter or digit glued to it, and only one of ours fits.
   PO-261101 is not PO-26110: that may be a typo, so it stays "not found". L: our numbers. Gives back a function: his text → our number, or null */
const same=(L,min)=>{const U=[...new Map(L.filter(v=>String(v??'').trim()).map(v=>[key(v),String(v).trim()])).entries()],has=new Set(U.map(u=>u[0])),nf=s=>String(s??'').normalize('NFKC').toUpperCase().trim(),rx=(v,cut)=>{let t=nf(v).split(/[^A-Z0-9\u4e00-\u9fff]+/).filter(Boolean);if(!t.length)return null;if(cut){if(/^[A-Z]+$/.test(t[0])&&t.length>1)t=t.slice(1);else t[0]=t[0].replace(/^[A-Z]+(?=\d)/,'')}const j=t.join('');if(j.length<min||!/\d/.test(j)||cut&&j===nf(v).replace(/[^A-Z0-9\u4e00-\u9fff]+/g,''))return null;return[j,new RegExp((/^\d/.test(j)?'(?<![0-9])':'(?<![A-Z0-9])')+t.join('[^A-Z0-9\\u4e00-\\u9fff]*')+'(?![A-Z0-9])')]},P=[0,1].map(c=>{const I=new Map;for(const[k,v]of U){const x=rx(v,c);if(x)I.set(x[0],(I.get(x[0])||[]).concat([[k,v,x[1]]]))}return[I,[...new Set([...I.keys()].map(j=>j.length))]]}),M=new Map;
  return s=>{const k=key(s);if(!k||has.has(k))return null;if(M.has(k))return M.get(k);let o=null;const z=nf(s).slice(0,80),sq=z.replace(/[^A-Z0-9\u4e00-\u9fff]+/g,'');for(const[I,LS]of P){const h=[];for(const n of LS)for(let i=0;i+n<=sq.length;i++)for(const x of I.get(sq.substr(i,n))||[])if(!h.includes(x)&&x[2].test(z))h.push(x);/* 203-73 and 203-73-2 both fit "203-73-2": the longest one is meant */const m=Math.max(0,...h.map(x=>x[0].length)),b=h.filter(x=>x[0].length===m);if(b.length===1){o=b[0][1];break}if(b.length)break}M.set(k,o);return o}};
/* bring order numbers and item codes of goods-in and invoices to the way our order list writes them */
const align=(PO,GR,INV,what)=>{let n=0;if(what==='po'){const f=same(PO.map(r=>r.po),4);for(const r of[...GR,...INV]){const v=r.po&&f(r.po);if(v){r.po=v;n++}}}else{const by=new Map;for(const r of PO){const k=key(r.po);by.set(k,(by.get(k)||[]).concat(r.item))}const F=new Map;for(const r of[...GR,...INV]){const k=key(r.po),L=by.get(k);if(!L||!r.item||L.some(v=>key(v)===key(r.item))||EXTRA.test(r.item+' '+(r.desc||'')))continue;if(!F.has(k))F.set(k,same(L,3));const v=F.get(k)(r.item);if(v){r.item=v;n++}}}return n};
return{run,c2,key,conv,align}})();if(typeof module!=='undefined')module.exports=IC;
