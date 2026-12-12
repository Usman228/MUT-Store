const $=s=>document.querySelector(s),fmt=n=>"Rs. "+Number(n).toLocaleString("en-PK");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const WA="923356551441",P=document.body.dataset.page,ST=["Pending","Confirmed","Dispatched","Delivered","Cancelled"],FREE=3000,FEE=250;
let products=[],cart={};try{cart=JSON.parse(localStorage.getItem("mut_cart")||"{}")}catch(e){}
const off=p=>p.original_price&&+p.original_price>+p.price?Math.round((1-p.price/p.original_price)*100):0;
const im0=p=>(p.images&&p.images[0])||"";
const saveCart=()=>{try{localStorage.setItem("mut_cart",JSON.stringify(cart))}catch(e){}const c=$("#cc");if(c)c.textContent=Object.values(cart).reduce((a,b)=>a+b,0)};
const lines=()=>Object.entries(cart).map(([id,qty])=>({p:products.find(x=>x.id===id),qty})).filter(l=>l.p&&l.p.in_stock);
const totals=()=>{const sub=lines().reduce((a,l)=>a+l.p.price*l.qty,0),fee=sub>0&&sub<FREE?FEE:0;return{sub,fee,total:sub+fee}};
const tgl=n=>$("#dr").classList.toggle("on",n);
const waLink=t=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const LOGO=`<img src="logo.png" alt="MUT Crockery & Kitchenware" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'lt',textContent:'MUT — Crockery & Kitchenware'}))">`;

/* ---------- shell ---------- */
$("#hd").innerHTML=`<header class="top"><a class="logo" href="index.html">${LOGO}</a><form class="sb" id="sf"><select id="sc"><option value="">All</option></select><input id="sq" placeholder="Search MUT Crockery & Kitchenware"><button aria-label="Search">🔍</button></form><a class="tl2" href="track-order.html">📦 Track Order</a><button class="cart" onclick="drawCart();tgl(1)" aria-label="Cart">🛒<b id="cc">0</b></button></header><nav class="sub" id="subnav"></nav><div id="dr" class="dr" onclick="if(event.target===this)tgl(0)"><div class="dp"><h3>Your Cart</h3><div id="db"></div></div></div><a class="wa" target="_blank" href="${waLink("Assalam o Alaikum! I need help from MUT Crockery & Kitchenware.")}">💬 WhatsApp</a>`;
$("#ft").innerHTML=`<footer><div class="fc"><div><span class="fl"><img src="logo.png" alt="MUT" onerror="this.parentNode.textContent='MUT'"></span><p style="margin-top:10px">Smart kitchen & home essentials.<br>Cash on Delivery all over Pakistan.</p></div><div><h3>Explore</h3><a href="index.html">All Products</a><a href="track-order.html">Track Order</a></div><div><h3>WhatsApp</h3><a target="_blank" href="https://wa.me/${WA}">+92 335 6551441</a></div></div>© 2026 MUT Crockery & Kitchenware · <a href="admin.html" style="display:inline">Admin</a></footer>`;
$("#sf").onsubmit=e=>{e.preventDefault();location.href=`index.html?q=${encodeURIComponent($("#sq").value)}&cat=${encodeURIComponent($("#sc").value)}`};
saveCart();

const catsOf=()=>[...new Set(products.map(p=>(p.category||"").trim()).filter(Boolean))].sort();
function renderHead(){
  const u=new URLSearchParams(location.search),c=u.get("cat")||"",l=catsOf();
  $("#sc").innerHTML=`<option value="">All</option>`+l.map(x=>`<option ${x===c?"selected":""}>${esc(x)}</option>`).join("");
  $("#sq").value=u.get("q")||"";
  $("#subnav").innerHTML=`<a href="index.html">All Products</a>`+l.map(x=>`<a href="index.html?cat=${encodeURIComponent(x)}">${esc(x)}</a>`).join("")+`<a href="index.html?deals=1">🔥 Today's Deals</a>`;
}

/* ---------- cart ---------- */
function drawCart(){
  const L=lines(),t=totals();
  $("#db").innerHTML=!L.length?"<p style='margin:14px 0'>Your cart is empty.</p>":L.map(l=>`<div class="row"><img src="${esc(im0(l.p))}" alt=""><div style="flex:1">${esc(l.p.title).slice(0,60)}<br><small>${fmt(l.p.price)}</small></div><div class="qty"><button onclick="chg('${l.p.id}',-1)">−</button> ${l.qty} <button onclick="chg('${l.p.id}',1)">+</button></div></div>`).join("")+
  `<div class="tot" style="margin-top:10px"><span>Subtotal</span><span>${fmt(t.sub)}</span></div><div class="tot"><span>Delivery</span><span>${t.fee?fmt(t.fee):"FREE"}</span></div><div class="tot g"><span>Total (COD)</span><span>${fmt(t.total)}</span></div><small>Free delivery above Rs. 3,000</small><a class="btn g w" style="margin-top:12px" href="checkout.html">Proceed to Checkout</a><button class="btn wa2 w" onclick="waCart()">Order on WhatsApp</button>`;
  $("#db").innerHTML+=`<button class="btn o w" style="margin-top:8px" onclick="tgl(0)">Close</button>`;
}
function chg(id,d){cart[id]=(cart[id]||0)+d;if(cart[id]<=0)delete cart[id];saveCart();drawCart();if(P==="checkout")checkout()}
function add(id,q=1){cart[id]=(cart[id]||0)+q;saveCart();drawCart();tgl(1)}
function waCart(){
  const L=lines(),t=totals(),g=i=>($(i)?.value||"").trim();if(!L.length)return alert("Your cart is empty.");
  open(waLink("Assalam o Alaikum! I'd like to place a Cash on Delivery order:\n"+L.map(l=>`${l.qty} x ${l.p.title} — ${fmt(l.p.price*l.qty)}`).join("\n")+`\nDelivery: ${t.fee?fmt(t.fee):"FREE"}\nTotal: ${fmt(t.total)}`+(g("#cn")?`\nName: ${g("#cn")}`:"")+(g("#cp")?`\nPhone: ${g("#cp")}`:"")+(g("#ci")?`\nCity: ${g("#ci")}`:"")+(g("#ca")?`\nAddress: ${g("#ca")}`:"")+(g("#cno")?`\nNotes: ${g("#cno")}`:"")),"_blank");
}

/* ---------- storefront ---------- */
const card=p=>{const o=off(p),im=p.images||[];return `<div class="card" onclick="location='product.html?id=${p.id}'"><div class="ci">${p.badge?`<span class="badge">${esc(p.badge)}</span>`:""}<img src="${esc(im[0])}" alt="${esc(p.title)}" loading="lazy">${im[1]?`<img class="h" src="${esc(im[1])}" alt="" loading="lazy">`:""}</div><div class="in"><h3>${esc(p.title)}</h3><div class="price"><b>${fmt(p.price)}</b>${o?`<s>${fmt(p.original_price)}</s><span class="off">${o}% OFF</span>`:""}</div><small class="cod">Cash on Delivery Available</small></div><button class="btn g" ${p.in_stock?"":"disabled"} onclick="event.stopPropagation();add('${p.id}',1)">${p.in_stock?"Add to Cart":"Sold Out"}</button></div>`};
function renderIndex(){
  const u=new URLSearchParams(location.search),q=(u.get("q")||"").toLowerCase(),c=u.get("cat")||"",d=u.get("deals");
  const l=products.filter(p=>(!c||p.category===c)&&(!d||off(p))&&(p.title+" "+(p.category||"")+" "+(p.description||"")).toLowerCase().includes(q));
  $("#hero").classList.toggle("hide",!!(q||c||d));
  $("#rt").textContent=(q||c||d)?`${l.length} result${l.length==1?"":"s"}${c?" in "+c:""}${q?` for "${u.get("q")}"`:""}${d?" · Today's Deals":""}`:"New Arrivals & Trending";
  $("#grid").innerHTML=l.map(card).join("")||"<p>No products found.</p>";
}
let IM=[],gi=0;
function pick(i){gi=(i+IM.length)%IM.length;$("#mi").src=IM[gi];document.querySelectorAll(".th img").forEach((e,n)=>e.classList.toggle("on",n===gi))}
function renderProduct(){
  const id=new URLSearchParams(location.search).get("id"),p=products.find(x=>x.id===id),el=$("#pd");
  if(!p){el.innerHTML="<p>Product not found. <a href='index.html'><u>Back to shop</u></a></p>";return}
  document.title=p.title+" | MUT";IM=p.images&&p.images.length?p.images:[""];gi=0;
  const o=off(p),hl=p.highlights||[];
  el.innerHTML=`<div class="pd"><div class="gal"><div class="th">${IM.map((u,i)=>`<img src="${esc(u)}" class="${i?"":"on"}" onclick="pick(${i})" alt="">`).join("")}</div><div class="zm" id="zm"><img id="mi" src="${esc(IM[0])}" alt="${esc(p.title)}"></div></div>
  <div class="info"><small class="cat">${esc(p.category)}</small><h1>${esc(p.title)}</h1>${p.badge?`<span class="badge s">${esc(p.badge)}</span>`:""}<hr style="border:0;border-top:1px solid var(--line);margin:10px 0">
  <div class="price big">${o?`<span class="off">-${o}%</span> `:""}<b>${fmt(p.price)}</b>${o?`<div style="color:var(--sl)">M.R.P.: <s>${fmt(p.original_price)}</s> · You save ${fmt(p.original_price-p.price)}</div>`:""}</div>
  ${hl.length?`<h3 style="margin-top:16px">About this item</h3><ul>${hl.map(h=>`<li>${esc(h)}</li>`).join("")}</ul>`:""}${p.description?`<h3 style="margin-top:16px">Product Description</h3><p style="white-space:pre-line;color:var(--sl)">${esc(p.description)}</p>`:""}</div>
  <div class="buy"><div class="price big"><b>${fmt(p.price)}</b></div><p style="margin:8px 0">🚚 <b>FREE Delivery</b> above Rs. 3,000 (or Rs. 250 flat)</p><p>💵 Cash on Delivery (Pay at Doorstep)</p><p class="${p.in_stock?"stk":"err"}" style="margin:8px 0">${p.in_stock?"In Stock":"Currently Sold Out"}</p>
  <label>Quantity</label><select id="qs">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<option>${n}</option>`).join("")}</select>
  <button class="btn g w" ${p.in_stock?"":"disabled"} onclick="add('${p.id}',+$('#qs').value)">Add to Cart</button><button class="btn w" ${p.in_stock?"":"disabled"} onclick="buyNow('${p.id}')">Buy Now (Fast Checkout)</button><button class="btn wa2 w" ${p.in_stock?"":"disabled"} onclick="waOne('${p.id}')">Order on WhatsApp (+92 335 6551441)</button></div></div>`;
  const z=$("#zm"),m=$("#mi");
  if(matchMedia("(hover:hover)").matches){z.onmousemove=e=>{const r=z.getBoundingClientRect();m.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;m.style.transform="scale(2)"};z.onmouseleave=()=>m.style.transform=""}
  let sx=0;z.ontouchstart=e=>sx=e.touches[0].clientX;z.ontouchend=e=>{const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)pick(gi+(dx<0?1:-1))};
}
function buyNow(id){cart[id]=(cart[id]||0)+ +$("#qs").value;saveCart();location="checkout.html"}
function waOne(id){const p=products.find(x=>x.id===id),q=+$("#qs").value||1;open(waLink(`Assalam o Alaikum! I'd like to order from MUT Crockery & Kitchenware:\n${q} x ${p.title} — ${fmt(p.price)} each\nTotal: ${fmt(p.price*q)} (+ delivery if under Rs. 3,000)\nPlease confirm availability. My address: `),"_blank")}

/* ---------- checkout + receipt ---------- */
function checkout(){
  const L=lines(),t=totals(),co=$("#co");if(!co||$("#rc"))return;
  if(!L.length){co.innerHTML="<p>Your cart is empty. <a href='index.html'><u>Continue shopping</u></a></p>";return}
  co.innerHTML=`<div class="two"><form id="cf" class="box"><h3>Delivery Details</h3><label>Full Name</label><input id="cn" required minlength="3"><label>Mobile (03XX-XXXXXXX)</label><input id="cp" type="tel" placeholder="0300-1234567" required pattern="03[0-9]{2}-?[0-9]{7}"><label>City</label><input id="ci" required><label>Complete Home Address</label><textarea id="ca" rows="2" required minlength="8"></textarea><label>Delivery Notes (optional)</label><input id="cno"><p class="err" id="ce"></p><button class="btn g w" id="cb" style="margin-top:14px">Confirm Cash on Delivery Order</button><button type="button" class="btn wa2 w" onclick="waCart()">Order on WhatsApp</button></form>
  <div class="box"><h3>Order Summary</h3>${L.map(l=>`<div class="row"><img src="${esc(im0(l.p))}" alt=""><div style="flex:1">${esc(l.p.title).slice(0,70)}<br><small>${fmt(l.p.price)}</small></div><div class="qty"><button type="button" onclick="chg('${l.p.id}',-1)">−</button> ${l.qty} <button type="button" onclick="chg('${l.p.id}',1)">+</button></div></div>`).join("")}<div class="tot" style="margin-top:10px"><span>Subtotal</span><span>${fmt(t.sub)}</span></div><div class="tot"><span>Delivery</span><span>${t.fee?fmt(t.fee):"FREE"}</span></div><div class="tot g"><span>Total (COD)</span><span>${fmt(t.total)}</span></div></div></div>`;
  $("#cf").onsubmit=async e=>{
    e.preventDefault();$("#cb").disabled=true;$("#ce").textContent="";
    const v={p_name:$("#cn").value.trim(),p_phone:$("#cp").value.trim(),p_city:$("#ci").value.trim(),p_address:$("#ca").value.trim(),p_notes:$("#cno").value.trim(),p_items:L.map(l=>({id:l.p.id,qty:l.qty}))};
    const{data,error}=await sb.rpc("place_order",v);
    if(error){$("#cb").disabled=false;return $("#ce").textContent="Order failed. Check your details and try again."}
    const msg=`Assalam o Alaikum! My order ${data} (COD):\n`+L.map(l=>`${l.qty} x ${l.p.title}`).join("\n")+`\nTotal: ${fmt(t.total)}\nName: ${v.p_name}\nPhone: ${v.p_phone}\nAddress: ${v.p_address}, ${v.p_city}`;
    cart={};saveCart();
    co.innerHTML=`<div id="rc" class="box" style="max-width:580px"><img src="logo.png" style="height:56px" alt="MUT"><h3>Order Receipt</h3><div class="msg" style="text-align:center"><small>YOUR ORDER NUMBER — use it to track anytime</small><h2 style="color:var(--gold);letter-spacing:2px">${esc(data)}</h2></div><p><small>${new Date().toLocaleString()}</small></p>${L.map(l=>`<div class="row"><span>${l.qty} × ${esc(l.p.title).slice(0,60)}</span><span>${fmt(l.p.price*l.qty)}</span></div>`).join("")}<div class="tot"><span>Delivery</span><span>${t.fee?fmt(t.fee):"FREE"}</span></div><div class="tot g"><span>Pay on delivery</span><span>${fmt(t.total)}</span></div><p style="margin-top:8px">${esc(v.p_address)}, ${esc(v.p_city)} · ${esc(v.p_phone)}</p><div class="noprint"><a class="btn wa2 w" style="margin-top:12px" target="_blank" href="${waLink(msg)}">Confirm Order on WhatsApp</a><button class="btn o w" style="margin-top:8px" onclick="print()">Print Receipt</button><a class="btn o w" style="margin-top:8px" href="track-order.html">Track Order</a></div></div>`;
  };
}

/* ---------- tracking ---------- */
if(P==="track-order")$("#tf").onsubmit=async e=>{
  e.preventDefault();const{data,error}=await sb.rpc("track_order",{q:$("#tq").value});
  $("#tr").innerHTML=error?"<p class='err'>Something went wrong.</p>":!data.length?"<p>No order found. Check your Order Number or phone number.</p>":data.map(o=>{
    const i=ST.indexOf(o.status),dt=x=>x?new Date(x).toLocaleString():"",cancelled=o.status==="Cancelled";
    const steps=[["📝","Order Placed","Received by MUT",o.created_at],["✅","Order Confirmed","Packed & ready",o.confirmed_at],["🚚","Dispatched","On its way to you",o.dispatched_at],["🏠","Delivered","Delivered at your doorstep",o.delivered_at]];
    return `<div class="box"><h3>${esc(o.order_number)}</h3>${cancelled?"<div class='msg'>This order was cancelled.</div>":`<div class="tl">${steps.map((s,n)=>`<div class="st ${n<=i?"d":""}"><i>${s[0]}</i><b>${s[1]}</b><small>${s[2]}</small><small>${dt(s[3])}</small></div>`).join("")}</div>`}
    ${o.status==="Dispatched"?`<div class="msg">🚚 <b>Good news!</b> Your parcel has been dispatched and is on its way to your home!<br><small>Dispatched: ${dt(o.dispatched_at)}</small></div>`:""}
    ${(o.items||[]).map(x=>`<div class="row"><span>${x.image?`<img class="it" src="${esc(x.image)}" alt=""> `:""}${esc(x.qty)} × ${esc(x.name)}</span><span>${fmt(x.price*x.qty)}</span></div>`).join("")}<div class="tot g"><span>COD amount to pay</span><span>${fmt(o.total_amount)}</span></div><p style="color:var(--sl);margin-top:8px">Deliver to: ${esc(o.customer_name)}, ${esc(o.address)}, ${esc(o.city)}</p></div>`}).join("");
};

/* ---------- admin ---------- */
let orders=[],chan=null,flt="All",U=[],editId=null;
async function route(){
  const{data}=await sb.auth.getSession(),ok=!!data.session;
  $("#login").classList.toggle("hide",ok);$("#dash").classList.toggle("hide",!ok);if(!ok)return;
  loadAdmin();if(!chan)chan=sb.channel("o").on("postgres_changes",{event:"INSERT",schema:"public",table:"orders"},()=>{beep();loadAdmin()}).subscribe();
}
function beep(){try{const a=new AudioContext(),o=a.createOscillator();o.connect(a.destination);o.frequency.value=880;o.start();setTimeout(()=>o.stop(),400)}catch(e){}document.title="🔔 New order!"}
const NEXT={Pending:["Confirmed","Confirm Order"],Confirmed:["Dispatched","Mark as Dispatched"],Dispatched:["Delivered","Mark as Delivered"]};
const acts=o=>(NEXT[o.status]?`<button class="btn g sm" onclick="setS('${o.id}','${NEXT[o.status][0]}')">${NEXT[o.status][1]}</button>`:"")+(["Pending","Confirmed","Dispatched"].includes(o.status)?`<button class="btn o sm" onclick="setS('${o.id}','Cancelled')">Cancel</button>`:"");
async function loadAdmin(){
  const{data}=await sb.from("orders").select("*").order("created_at",{ascending:false});orders=data||[];
  const r=await sb.from("products").select("*").order("created_at",{ascending:false});products=r.data||[];
  $("#stats").innerHTML=[["Total Revenue",fmt(orders.filter(o=>o.status==="Delivered").reduce((a,o)=>a+ +o.total_amount,0)),""],["New Pending Orders",orders.filter(o=>o.status==="Pending").length,"hl"],["Dispatched Orders",orders.filter(o=>o.status==="Dispatched").length,""],["Active Products",products.filter(p=>p.in_stock).length,""]].map(s=>`<div class="stat ${s[2]}">${s[0]}<b>${s[1]}</b></div>`).join("");
  $("#tabs").innerHTML=["All","Pending","Confirmed","Dispatched","Delivered","Products"].map(t=>`<button class="chip ${t===flt?"on":""}" onclick="flt='${t}';loadAdmin()">${t}</button>`).join(" ");
  $("#orders").classList.toggle("hide",flt==="Products");$("#prods").classList.toggle("hide",flt!=="Products");
  $("#orders").innerHTML=orders.filter(o=>flt==="All"||o.status===flt).map(o=>{const ph="92"+String(o.phone).replace(/\D/g,"").slice(1);
   return `<div class="box"><div class="row"><b>${esc(o.order_number)}</b><span>${new Date(o.created_at).toLocaleString()}</span><b>${fmt(o.total_amount)}</b></div><p style="margin-top:8px"><b>${esc(o.customer_name)}</b> · <a href="tel:${esc(o.phone)}">📞 ${esc(o.phone)}</a> · <a target="_blank" href="https://wa.me/${ph}">WhatsApp Customer</a><br>${esc(o.address)}, ${esc(o.city)}</p>
   <div style="margin-top:8px">${(o.items||[]).map(i=>`<div style="margin:4px 0">${i.image?`<img class="it" src="${esc(i.image)}" alt=""> `:""}${esc(i.qty)} × ${esc(i.name)}</div>`).join("")}</div>${o.notes?`<p><i>Note: ${esc(o.notes)}</i></p>`:""}
   <div class="ctl"><b style="flex:1 1 100%">Status: ${esc(o.status)}</b>${acts(o)}<button class="btn o sm" onclick="slip('${o.id}')">Print Packing Slip</button></div></div>`}).join("")||"<p>No orders.</p>";
  dl();renderPList();
}
async function setS(id,s){
  if(s==="Cancelled"&&!confirm("Cancel this order?"))return;
  const o=orders.find(x=>x.id===id),now=new Date().toISOString(),patch={status:s};
  if(s==="Confirmed")patch.confirmed_at=now;
  if(s==="Dispatched"){patch.dispatched_at=now;if(!o.confirmed_at)patch.confirmed_at=now}
  if(s==="Delivered")patch.delivered_at=now;
  const{error}=await sb.from("orders").update(patch).eq("id",id);if(error)alert("Update failed");loadAdmin();
}
function slip(id){
  const o=orders.find(x=>x.id===id),w=open("","_blank");
  w.document.write(`<html><head><title>${esc(o.order_number)}</title><style>body{font-family:Arial;padding:24px;max-width:600px}.b{border:2px solid #000;padding:14px;margin-bottom:14px}table{width:100%;border-collapse:collapse}td{padding:5px;border-bottom:1px solid #ccc}</style></head><body><div class="b"><img src="${new URL("logo.png",location.href).href}" style="height:56px" alt="MUT"><h2>MUT Crockery &amp; Kitchenware</h2><p>Order <b>${esc(o.order_number)}</b> · ${new Date(o.created_at).toLocaleDateString()}</p></div><div class="b"><h3>SHIP TO</h3><p style="font-size:20px"><b>${esc(o.customer_name)}</b><br>${esc(o.address)}<br>${esc(o.city)}<br>Phone: ${esc(o.phone)}</p></div><table>${(o.items||[]).map(i=>`<tr><td>${esc(i.qty)} × ${esc(i.name)}</td><td align="right">${fmt(i.price*i.qty)}</td></tr>`).join("")}<tr><td>Delivery</td><td align="right">${fmt(o.delivery_fee)}</td></tr></table><div class="b" style="margin-top:14px"><h2>COLLECT (COD): ${fmt(o.total_amount)}</h2></div><script>onload=()=>print()<\/script></body></html>`);w.document.close();
}
const dl=()=>{const d=$("#cl");if(d)d.innerHTML=catsOf().map(c=>`<option value="${esc(c)}">`).join("")};
function renderPList(){const l=$("#plist");if(!l)return;l.innerHTML=products.map(p=>`<div class="prow"><img class="it" src="${esc(im0(p))}" alt=""><div class="n"><b>${esc(p.title)}</b><br><small>${esc(p.category)}${p.badge?" · "+esc(p.badge):""} · ${fmt(p.price)}${p.original_price?` (MRP ${fmt(p.original_price)})`:""} · ${(p.images||[]).length} photo(s)</small></div><label style="margin:0"><input type="checkbox" style="width:auto" ${p.in_stock?"checked":""} onchange="stock('${p.id}',this.checked)"> In stock</label><button class="btn o sm" onclick="editP('${p.id}')">Edit</button><button class="btn o sm" onclick="delP('${p.id}')">Delete</button></div>`).join("")}
const stock=async(id,v)=>{await sb.from("products").update({in_stock:v}).eq("id",id);loadAdmin()};
async function delP(id){if(!confirm("Delete this product?"))return;const{error}=await sb.from("products").delete().eq("id",id);if(error)alert("Failed");loadAdmin()}
function pv(){$("#pv").innerHTML=U.map((x,i)=>`<div class="pvi"><img src="${esc(x.url)}" alt=""><div><button type="button" onclick="mv(${i},-1)">◀</button><button type="button" onclick="mv(${i},1)">▶</button><button type="button" onclick="rm(${i})">✕</button></div>${i?"":"<b>Main</b>"}</div>`).join("")}
const mv=(i,d)=>{const j=i+d;if(j<0||j>=U.length)return;[U[i],U[j]]=[U[j],U[i]];pv()},rm=i=>{U.splice(i,1);pv()};
function resetF(){editId=null;U=[];["pt","pc","pp","po","pbg","ph","pds"].forEach(i=>$("#"+i).value="");$("#pf").value="";pv();$("#fh").textContent="Add New Product";$("#pb").textContent="Add Product";$("#pcn").classList.add("hide")}
function editP(id){
  const p=products.find(x=>x.id===id);editId=id;U=(p.images||[]).map(u=>({url:u}));
  $("#pt").value=p.title;$("#pc").value=p.category||"";$("#pp").value=p.price;$("#po").value=p.original_price||"";$("#pbg").value=p.badge||"";$("#ph").value=(p.highlights||[]).join("\n");$("#pds").value=p.description||"";
  pv();$("#fh").textContent="Edit Product";$("#pb").textContent="Save Changes";$("#pcn").classList.remove("hide");scrollTo({top:0,behavior:"smooth"});
}
async function shrink(f){try{const b=await createImageBitmap(f),r=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement("canvas");c.width=Math.round(b.width*r);c.height=Math.round(b.height*r);c.getContext("2d").drawImage(b,0,0,c.width,c.height);return await new Promise(res=>c.toBlob(res,"image/jpeg",.85))||f}catch(e){return f}}
async function saveP(){
  const title=$("#pt").value.trim(),cat=$("#pc").value.trim(),price=+$("#pp").value;
  if(!title||!cat||!price||!U.length)return alert("Title, category, price and at least 1 photo are required.");
  const b=$("#pb"),txt=b.textContent;b.disabled=true;b.textContent="Uploading photos...";
  try{
    const urls=[];
    for(const x of U){
      if(!x.file){urls.push(x.url);continue}
      const blob=await shrink(x.file),path=`${Date.now()}-${Math.random().toString(36).slice(2,8)}.jpg`;
      const up=await sb.storage.from("product-images").upload(path,blob,{contentType:"image/jpeg"});if(up.error)throw up.error;
      urls.push(sb.storage.from("product-images").getPublicUrl(path).data.publicUrl);
    }
    const row={title,category:cat,price,original_price:+$("#po").value||null,badge:$("#pbg").value||null,highlights:$("#ph").value.split("\n").map(s=>s.trim()).filter(Boolean).slice(0,5),description:$("#pds").value.trim(),images:urls};
    const r=editId?await sb.from("products").update(row).eq("id",editId):await sb.from("products").insert(row);if(r.error)throw r.error;
    resetF();await loadAdmin();
  }catch(e){alert("Failed: "+(e.message||e))}
  b.disabled=false;b.textContent=editId?"Save Changes":"Add Product";
}
if(P==="admin"){
  $("#lb").onclick=async()=>{const{error}=await sb.auth.signInWithPassword({email:$("#ae").value.trim(),password:$("#ap").value});if(error)return $("#le").textContent="Invalid login.";route()};
  $("#lo").onclick=async()=>{await sb.auth.signOut();location.reload()};$("#rf").onclick=loadAdmin;$("#pb").onclick=saveP;$("#pcn").onclick=resetF;
  $("#pf").onchange=e=>{for(const f of e.target.files){if(U.length>=10){alert("Maximum 10 photos per product.");break}U.push({file:f,url:URL.createObjectURL(f)})}e.target.value="";pv()};
}

/* ---------- boot ---------- */
async function loadP(){
  const{data}=await sb.from("products").select("*").order("created_at",{ascending:false});products=data||[];
  renderHead();if(P==="index")renderIndex();if(P==="product")renderProduct();if(P==="checkout")checkout();
}
if(P==="admin")route();else loadP();
