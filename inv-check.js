/* Supplier invoices against purchase orders and goods received. Every invoiced cent gets exactly one reason, so the reasons add up to the invoices.
   PO  {po,item,qty,price}   GR {po,item,qty} or null   INV {inv,po,item,qty,price,amount,date}   all rows already read as numbers */
const IC=(()=>{const c2=n=>Math.sign(n)*Math.round((Math.abs(n)+1e-9)*100)/100,key=s=>String(s??'').trim().replace(/^="?(.*?)"?$/,'$1').replace(/\s+/g,'').replace(/^0+(?=\d)/,'').toUpperCase();
/* lines that are never on an order as goods */
const EXTRA=/freight|shipping|delivery (charge|fee|cost)|transport|surcharge|handling|packing (charge|fee|cost)|\b(sales )?tax\b|\bvat\b|\bgst\b|customs|insurance|運費|稅額?$|營業稅|包裝費|報關|手續費|保險費/i;
const FACT=[10,12,20,24,25,50,100,144,500,1000];
function run(PO,GR,INV,o={}){const tol=o.tol??0.005,T=new Map,k=(r)=>key(r.po)+'\u0001'+key(r.item);
  for(const r of PO){const t=T.get(k(r));if(!t)T.set(k(r),{...r,qty:r.qty,price:r.price,val:r.qty*r.price,got:GR?0:Infinity,billed:0});else{t.val+=r.qty*r.price;t.qty+=r.qty;t.price=t.qty?t.val/t.qty:t.price}}
  const stray=[];if(GR)for(const r of GR){const t=T.get(k(r));if(t)t.got+=r.qty;else stray.push(r)}
  const POS=new Set(PO.map(r=>key(r.po))),seen=new Map,L=[];/* invoices in whole dollars (NT$): less than 1 off is rounding, not a mistake */const W=INV.some(r=>r.amount!=null)&&INV.every(r=>r.amount==null||Number.isInteger(r.amount));
  for(const r of INV){const x={...r,why:{},ok:0,note:''},put=(w,v)=>{v=c2(v);if(v)x.why[w]=c2((x.why[w]||0)+v)};let q=r.qty,p=r.price;let line=c2(q*p);const amt=r.amount??line;if(W&&Math.abs(amt-line)<1)line=amt;if(Math.abs(amt-line)>=.01)put('math',amt-line);
    const t=T.get(k(r));L.push(x);if(t){x.oq=t.qty;x.gq=t.got;x.was=t.billed;x.pp=t.price}if(!t&&EXTRA.test(r.item+' '+(r.desc||''))){put('extra',line);continue}
    /* credit note: money back. It settles an invoice sent twice, or takes goods back off the order */
    if(q<0||p<0){put('credit',line);if(t){const d=(t.dup||[]).indexOf(Math.abs(q));if(d>=0)t.dup.splice(d,1);else t.billed=Math.max(0,t.billed-Math.abs(q))}continue}
    if(!t){put(POS.has(key(r.po))?'noitem':'nopo',line);x.note=POS.has(key(r.po))?'item is not on this order':'order number not found';continue}
    /* boxes against pieces: price is N times higher and the quantity N times lower. That is a unit, not an overcharge */
    if(t.price>0&&p>0&&Math.abs(p/t.price-1)>.5)for(const f of FACT){if(Math.abs(p/f/t.price-1)<.02&&q*f<=t.qty*1.001){x.note=`unit: 1 = ${f}`;q*=f;p/=f;x.unit=f;break}if(Math.abs(p*f/t.price-1)<.02&&q/f<=t.qty*1.001&&q>t.qty){x.note=`unit: ${f} = 1`;q/=f;p*=f;x.unit=1/f;break}}
    const id=[key(r.po),key(r.item),q,p].join('\u0001'),same=seen.get(id)||[],left=Math.max(0,t.qty-t.billed),again=same.find(s=>key(s.inv)===key(r.inv)||left<q);if(again){put('twice',line);(t.dup=t.dup||[]).push(q);x.note='already on invoice '+again.inv;continue}same.push(r);seen.set(id,same);
    const oq=Math.max(0,q-left),room=Math.max(0,t.got-t.billed),rq=Math.max(0,q-oq-room),g=q-oq-rq;t.billed+=q;if(oq)put('order',oq*p);if(rq)put('recv',rq*p);const d=p-t.price;if(Math.abs(d)>tol*t.price)put(d>0?'price':'low',g*d);
    x.ok=c2(amt-Object.values(x.why).reduce((s,v)=>s+v,0));x.pp=t.price}
  for(const x of L)if(!x.ok)x.ok=c2((x.amount??c2(x.qty*x.price))-Object.values(x.why).reduce((s,v)=>s+v,0));
  const S={},N={};for(const x of L)for(const w in x.why){S[w]=c2((S[w]||0)+x.why[w]);N[w]=(N[w]||0)+1}const tot=c2(L.reduce((s,x)=>s+(x.amount??c2(x.qty*x.price)),0)),ok=c2(L.reduce((s,x)=>s+x.ok,0));
  return{L,S,N,tot,ok,gap:c2(tot-ok-Object.values(S).reduce((s,v)=>s+v,0)),open:[...T.values()].filter(t=>t.billed<Math.min(t.qty,t.got===Infinity?t.qty:t.got)).length,stray}}
return{run,c2,key}})();if(typeof module!=='undefined')module.exports=IC;
