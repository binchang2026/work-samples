/* CSV, XLSX, number and date reader. Runs in the browser. */
const X={
/* csv */
delim(t){const h=t.split(/\r?\n/).slice(0,5).join('\n');let b=',',m=-1;for(const d of[',',';','\t','|']){let n=0,q=0;for(const c of h){if(c==='"')q=!q;else if(c===d&&!q)n++}if(n>m){m=n;b=d}}return b},
csv(t){const d=X.delim(t),R=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const k=t[i];if(q){if(k==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=k}else if(k==='"'&&!c)q=true;else if(k===d){r.push(c);c=''}else if(k==='\n'||k==='\r'){if(k==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';R.push(r);r=[]}else c+=k}if(c||r.length){r.push(c);R.push(r)}return R},
text(u){if(u[0]===0xff&&u[1]===0xfe)return new TextDecoder('utf-16le').decode(u);if(u[0]===0xfe&&u[1]===0xff)return new TextDecoder('utf-16be').decode(u);try{return new TextDecoder('utf-8',{fatal:true}).decode(u)}catch(e){}
  if(document.documentElement.lang.startsWith('zh'))try{return new TextDecoder('big5',{fatal:true}).decode(u)}catch(e){}return new TextDecoder('windows-1252').decode(u)},
/* zip with csv or xlsx files inside, as Shopify mails large exports. An .xlsx is a zip too and gives an empty list here */
async zip(ab){const v=new DataView(ab),u=new Uint8Array(ab),o=[];let e=ab.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('zip');const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);for(let i=0;i<n;i++){const m=v.getUint16(p+10,true),s=v.getUint32(p+20,true),a=v.getUint16(p+28,true),f=v.getUint32(p+42,true),k=new TextDecoder().decode(u.subarray(p+46,p+46+a));p+=46+a+v.getUint16(p+30,true)+v.getUint16(p+32,true);if(k==='[Content_Types].xml')return[];if(!/\.(csv|tsv|txt|xlsx)$/i.test(k)||/__MACOSX/.test(k))continue;const b=f+30+v.getUint16(f+26,true)+v.getUint16(f+28,true),d=u.subarray(b,b+s);o.push(new File([m?await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer():d],k.split('/').pop()))}if(!o.length)throw Error('zip');return o},
/* xlsx: first sheet */
async xlsx(ab,k=0){const v=new DataView(ab),u=new Uint8Array(ab);let e=ab.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('zip');const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const Z={};
  for(let i=0;i<n;i++){const m=v.getUint16(p+10,true),s=v.getUint32(p+20,true),a=v.getUint16(p+28,true),b=v.getUint16(p+30,true),c=v.getUint16(p+32,true),o=v.getUint32(p+42,true);Z[new TextDecoder().decode(u.subarray(p+46,p+46+a))]={m,s,o};p+=46+a+b+c}
  const get=async k=>{const z=Z[k];if(!z)return null;const s=z.o+30+v.getUint16(z.o+26,true)+v.getUint16(z.o+28,true),d=u.subarray(s,s+z.s);const t=z.m?await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():new TextDecoder().decode(d);return new DOMParser().parseFromString(t,'application/xml')};
  const all=(x,t)=>[...x.getElementsByTagNameNS('*',t)],wb=await get('xl/workbook.xml'),rl=await get('xl/_rels/workbook.xml.rels');if(!wb)throw Error('zip');const SH=all(wb,'sheet');X.sheets=SH.length;X.sheet=SH[k].getAttribute('name');const id=SH[k].getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'),tg=all(rl,'Relationship').find(r=>r.getAttribute('Id')===id).getAttribute('Target');
  const sh=await get(tg[0]==='/'?tg.slice(1):'xl/'+tg),ss=await get('xl/sharedStrings.xml'),tx=s=>all(s,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join(''),SS=ss?all(ss,'si').map(tx):[];
  return all(sh,'row').map(r=>{const o=[];let k=-1;for(const c of all(r,'c')){const a=(c.getAttribute('r')||'').match(/^[A-Z]+/);k=a?[...a[0]].reduce((s,x)=>s*26+x.charCodeAt(0)-64,0)-1:k+1;const t=c.getAttribute('t'),w=all(c,'v')[0];o[k]=t==='inlineStr'?tx(c):!w?'':t==='s'?SS[+w.textContent]:t==='b'?(w.textContent==='1'?'TRUE':'FALSE'):w.textContent}return Array.from(o,x=>x??'')})},
/* which column is which */
F:['order','customer','date','product','qty','price','disc'],
P:{order:[/^(sales |sale |purchase )?(order|so|quotation|invoice)( (no|nr|num|number|id|ref|reference|name|code))?$/,/order (no|nr|num|number|id|ref|reference|code)\b(?!.*(line|product|item))/,/^(id|no|number|ref|reference|doc no|document no)$/,/訂單(編號|號碼|單號)?$|^單號$|銷貨單號/],
 customer:[/(customer|client|partner|buyer) name/,/^(company|company name)$/,/customer|client|partner|buyer|sold to|\bcust\b/,/客戶名稱|公司名稱/,/客戶|公司/],
 date:[/order date|date order|quotation date/,/^date$|日期/,/\bdate\b(?!.*(ship|due|requir|deliver))/],
 product:[/(product|item|article|material) (name|description)/,/^(order lines? )?(product|item|article|sku|part|part no|description)$/,/product|item|sku|article|part no/,/品名|產品名稱|商品名稱/,/產品|商品|料號|貨號/],
 qty:[/qty|quantity/,/^(units|pcs|pieces)$/,/數量/],price:[/unit price|price unit|price each/,/price|\brate\b/,/單價|價格/],disc:[/disc/,/折扣/]},
norm:h=>String(h).replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().replace(/[_\/.\-#:()%]+/g,' ').replace(/\s+/g,' ').trim(),
guess(H){const N=H.map(X.norm),used=new Set,M={};for(const f of['order','qty','price','disc','product','customer','date']){M[f]=-1;for(const p of X.P[f]){const i=N.findIndex((h,k)=>!used.has(k)&&h&&p.test(h));if(i>=0){M[f]=i;used.add(i);break}}}return M},
/* numbers: decide the decimal sign once for the whole column */
comma(V){let c=0;for(const s of V){if(/\.\d+$/.test(s)&&!/,\d+$/.test(s)&&!/\.\d{3}$/.test(s))return false;if(/,\d{1,2}\D*$|,\d{4,}\D*$|^\D*0,\d+\D*$/.test(s))c=1}return !!c},
num(s,co){let t=String(s).trim();if(!t)return null;const neg=/^\(.*\)$/.test(t)||/^\D*-/.test(t);if(/[a-z]{4,}/i.test(t))return NaN;t=t.replace(/[^\d.,eE+]/g,'').replace(/^[.,]+(?=\D|$)/,'');if(/^\d+(\.\d+)?[eE]/.test(t))return Number(s);t=co?t.replace(/\./g,'').replace(',','.'):t.replace(/,/g,'');if(!/^\d*\.?\d*$/.test(t)||!/\d/.test(t))return NaN;return(neg?-1:1)*Number(t)},
/* dates: day first or month first is read from the whole column */
order(V){let d=0,m=0,x=0;for(const s of V){const k=String(s).trim().match(/^(\d{1,2})[\/.\- ](\d{1,2})[\/.\- ](\d{4}|\d{2})\b/);if(!k)continue;x++;if(+k[1]>12)d++;if(+k[2]>12)m++}return{d,m,x,un:x>0&&!d&&!m,mix:d>0&&m>0}},
date(s,df){s=String(s).trim();if(!s)return'';const ok=(y,m,d)=>{const t=new Date(Date.UTC(y,m-1,d));return t.getUTCMonth()===m-1&&t.getUTCDate()===d&&y>1899&&y<2101?t.toISOString().slice(0,10):null};let k;
  if(k=s.match(/^(\d{4})[\/.\-年]?(\d{1,2})[\/.\-月]?(\d{1,2})(?=\D|$)/)){if(/^\d{8}/.test(s)||/^\d{4}\D/.test(s))return ok(+k[1],+k[2],+k[3])}
  if(/^\d{5}(\.\d+)?$/.test(s)&&+s>20000&&+s<80000)return new Date(Math.round((Math.floor(+s)-25569)*864e5)).toISOString().slice(0,10);
  if(k=s.match(/^(\d{1,2})[\/.\- ](\d{1,2})[\/.\- ](\d{4}|\d{2})(?=\D|$)/)){const y=k[3].length===2?+k[3]+(+k[3]<70?2000:1900):+k[3];return df?ok(y,+k[2],+k[1]):ok(y,+k[1],+k[2])}
  if(k=s.match(/^(?:[A-Za-z]{3,9}\.?,? )?(\d{1,2})[ \-]([A-Za-z]{3,9})\.?,?[ \-](\d{4}|\d{2})\b/)||(k=s.match(/^(?:[A-Za-z]{3,9}, )?([A-Za-z]{3,9})\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})\b/))&&[0,k[2],k[1],k[3]]){const m='janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(String(k[2]).slice(0,3).toLowerCase());if(m>=0&&m%3===0){const y=String(k[3]).length===2?+k[3]+(+k[3]<70?2000:1900):+k[3];return ok(y,m/3+1,+k[1])}}
  return null},
r2:n=>Math.sign(n)*Math.round((Math.abs(n)+1e-9)*100)/100,
slug:s=>[...String(s).trim().toLowerCase()].map(c=>/[a-z0-9]/.test(c)?c:/[\s_\-\/.#]/.test(c)?'_':'u'+c.codePointAt(0).toString(16)).join(''),
/* rows -> orders */
build(H,R,M,o={}){const col=f=>M[f]>=0?R.map(r=>String(r[M[f]]??'')):null,C={};for(const f of X.F)C[f]=col(f);const W={num:0,date:0,cust:[],dates:[],blank:0,nohead:0,neg:0},S=new Map;
  const cq=C.qty&&X.comma(C.qty),cp=C.price&&X.comma(C.price),cd=C.disc&&X.comma(C.disc),DO=C.date?X.order(C.date):{},df=o.df??(DO.d>0&&DO.d>=DO.m);
  const dv=C.disc?C.disc.map(s=>({v:X.num(s,cd),p:/%/.test(s)})):[],nz=dv.filter(d=>d.v),frac=o.frac??(nz.length>0&&nz.every(d=>!d.p&&Math.abs(d.v)<=1));let ch=0,last=null,tot=0;
  R.forEach((r,i)=>{const pr=C.product?C.product[i].trim():'',q0=C.qty?C.qty[i].trim():'';if(!pr&&!q0){W.blank++;return}
    let k=C.order[i].trim();if(!k){if(last===null){W.nohead++;return}k=last}last=k;let O=S.get(k);const cu=C.customer?C.customer[i].trim().replace(/\s+/g,' '):'',ds=C.date?C.date[i]:'';let d=X.date(ds,df);if(d===null){W.date++;d=ds.trim()}
    if(!O){O={k,c:cu,d,l:[]};S.set(k,O)}else{if(cu&&O.c&&cu!==O.c&&!W.cust.includes(k))W.cust.push(k);if(d&&O.d&&d!==O.d&&!W.dates.includes(k))W.dates.push(k);O.c=O.c||cu;O.d=O.d||d}
    const val=(f,co)=>{if(!C[f])return'';const s=C[f][i];const n=X.num(s,co);if(n===null)return'';if(Number.isNaN(n)){W.num++;return s.trim()}return n};const q=val('qty',cq),p=val('price',cp);let x='';if(C.disc){const z=dv[i];if(z.v===null)x=0;else if(Number.isNaN(z.v)){W.num++;x=C.disc[i].trim()}else if(frac&&!z.p&&z.v){x=Math.round(z.v*1e6)/1e4;ch++}else x=z.v}
    O.l.push({p:pr.replace(/\s+/g,' '),q,u:p,x});if(typeof q==='number'&&typeof p==='number')tot+=X.r2(q*p*(1-(typeof x==='number'?x:0)/100))});
  const ids=new Map;for(const O of S.values()){let s=X.slug(O.k),n=1,t=s;while(ids.has(t))t=s+'_'+ ++n;ids.set(t,1);O.id=t}
  const used=new Set(X.F.map(f=>M[f]).filter(i=>i>=0));return{O:[...S.values()],W,tot:X.r2(tot),ch,frac,nz:nz.length,DO,df,rows:R.length,left:H.filter((h,i)=>!used.has(i)&&String(h).trim()&&R.some(r=>String(r[i]??'').trim())),has:C}},
/* the shape Odoo wants: order fields only on the first line of each order */
out(B){const c=B.has,HD=['id','name'];if(c.customer)HD.push('partner_id');if(c.date)HD.push('date_order');HD.push('order_line/id','order_line/product_id');if(c.qty)HD.push('order_line/product_uom_qty');if(c.price)HD.push('order_line/price_unit');if(c.disc)HD.push('order_line/discount');
  const rows=[];for(const O of B.O)O.l.forEach((l,j)=>{const r=j?['','']:['order_'+O.id,O.k];if(c.customer)r.push(j?'':O.c);if(c.date)r.push(j?'':/^\d{4}-\d\d-\d\d$/.test(O.d)?O.d+' 12:00:00':O.d);r.push(`line_${O.id}_${j+1}`,l.p);if(c.qty)r.push(l.q);if(c.price)r.push(l.u);if(c.disc)r.push(l.x);rows.push(r)});return{HD,rows}},
write(HD,rows){const q=v=>{v=String(v);return/[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};return[HD,...rows].map(r=>r.map(q).join(',')).join('\r\n')+'\r\n'},
/* cut a long file without cutting an order */
parts(rows,max){const P=[];let c=[],g=[];const push=()=>{if(c.length&&c.length+g.length>max){P.push(c);c=[]}c=c.concat(g);g=[]};for(const r of rows){if(r[0]!==''&&g.length)push();g.push(r)}push();if(c.length)P.push(c);return P}};
if(typeof module!=='undefined')module.exports=X;
