const AR=["Hyderabad","Narsingi","Kokapet","Gachibowli","Manikonda","Wanaparthy"];
const NAV=[["home","Overview","▦"],["props","Properties","⌂"],["agent","Brokers & Agents","♙"],["lawyer","Property Lawyers","⚖"],["valuer","Valuation Agents","⌁"],["govt","Government Offices","▤"],["build","Construction","▥"],["saved","Saved","♥"]];
const SVC=[["props","Properties","Buy, rent, sell and compare properties.","View listings"],["agent","Brokers & agents","Find local property consultants by area.","Find an agent"],["lawyer","Property lawyers","Title checks, registration and legal support.","Find legal help"],["valuer","Valuation agents","Market estimates, surveys and inspections.","Get a valuation"],["govt","Government offices","Locate relevant land and registration offices.","Find an office"],["build","Construction & materials","Dealers, engineers, architects and designers by pincode.","Find suppliers"]];
let P=[["Gachibowli","3BHK apartment, gated community","buy",14500000,1850,1],["Kokapet","4BHK villa near ORR","buy",52000000,3400,1],["Narsingi","2BHK flat, ready to move","buy",8900000,1180,0],["Manikonda","1BHK furnished flat","rent",22000,640,1],["Gachibowli","3BHK near IT corridor","rent",58000,1700,1],["Hyderabad","Heritage house, old city","buy",21000000,2200,0],["Wanaparthy","Residential plot, 200 sq yd","buy",3600000,1800,1],["Kokapet","Plot, 300 sq yd, corner","buy",39000000,2700,1],["Manikonda","2BHK lake-view flat","buy",9800000,1250,1],["Narsingi","Independent house, rent","rent",45000,2000,0]].map(p=>({a:p[0],t:p[1],m:p[2],p:p[3],s:p[4],v:p[5]}));
const N={agent:[["Maya Rao","Residential sales","Rao Realty"],["Dev Malhotra","Rentals and leasing","UrbanKey"],["Sana Iqbal","Plots and commercial","Iqbal Estates"]],
lawyer:[["Adv. R. Menon","Title checks, sale deeds","Menon Legal"],["Adv. Priya Shah","Registration and tenancy","Shah Associates"],["Adv. T. Reddy","Property disputes","Reddy & Co"]],
valuer:[["K. Subramanian","Residential valuation","Registered valuer"],["Anita Joshi","Land and commercial","Registered valuer"],["Nadeem Khan","Bank loan valuation","Bank-panel valuer"]],
govt:[["Sub-Registrar Office","Sale deed registration, stamp duty","Registration dept."],["Municipal / HMDA Office","Layout and building approvals, property tax","Urban local body"],["Mandal Revenue Office","Land records, mutation, survey","Revenue dept."]]};
const D={};for(const k in N){D[k]=[];AR.forEach((a,ai)=>N[k].forEach((n,i)=>D[k].push({a,n:n[0],r:n[1],o:n[2],v:(ai+i)%3!==2,t:"+91 9"+String(1000000000+(ai*7919+i*104729+k.length*31337)%900000000).slice(0,9)})))}
let tab="home",area="",mode="buy",DB=null,UID=null,CAN=false,L=[],FAV=[],DL=[],CAT="",PIN="";
const CATS=[["sand","Sand","Sand Suppliers"],["cement","Cement","Cement Depot"],["brick","Brick","Brick Works"],["tiles","Tiles","Tiles Gallery"],["iron","Iron & Steel","Iron & Steel Traders"],["paint","Paint","Paint House"],["sanitary","Sanitary","Sanitaryware Mart"],["plumbing","Plumbing","Plumbing Supplies"],["wood","Wood","Timber Traders"],["electrical","Electrical","Electricals"],["engineer","Civil Engineers","Civil Engineers"],["architect","Architects","Architects"],["interior","Interior Designers","Interior Studio"]];
const PINS={Hyderabad:"500001",Narsingi:"500075",Kokapet:"500075",Gachibowli:"500032",Manikonda:"500089",Wanaparthy:"509103"},PRE=["Sri Sai","Balaji","Lakshmi","Venkat","Ganesh","Surya"];
const SD=[];AR.forEach((a,ai)=>CATS.forEach((c,ci)=>SD.push({n:PRE[(ai+ci)%6]+" "+c[2],c:c[0],a,pin:PINS[a],ph:"+91 9"+String(100000000+(ai*7331+ci*9127)%800000000).slice(0,9),v:(ai+ci)%3!==0})));
const dl=d=>{const t=String(d.ph||"").replace(/[^\d+]/g,"");return `<article class="card"><strong>${esc(d.n)}</strong><div class="tags"><span class="tag">${(CATS.find(c=>c[0]===d.c)||[0,"Other"])[1]}</span><span class="tag">${esc(d.a)}</span><span class="tag">PIN ${esc(d.pin)}</span>${d.v?'<span class="tag ok">✓ Verified</span>':""}</div><div class="btns"><a class="p" href="tel:${t}">Call</a><a href="sms:${t}">Message</a>${DB&&d.id&&(d.mine||CAN)?`<button data-delb="${d.id}">Delete</button>`:""}</div></article>`};
const shrink=f=>new Promise(r=>{const i=new Image();i.onload=()=>{const k=Math.min(1,1280/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=i.width*k;c.height=i.height*k;c.getContext("2d").drawImage(i,0,0,c.width,c.height);c.toBlob(b=>r(b||f),"image/jpeg",.8)};i.onerror=()=>r(f);i.src=URL.createObjectURL(f)});
const pics=p=>{const u=(p.ph||[]).filter(i=>/^[0-9a-f]{32}$/.test(i)).map(i=>"/_blob/"+i);return `<div class="ph">${u.length?u.map(s=>`<img src="${s}" alt="${esc(p.t)}" loading="lazy">`).join(""):'<div style="display:grid;place-items:center;font-size:42px;color:var(--mute)">⌂</div>'}</div>`};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
const inr=(p,m)=>m==="rent"?"₹"+p.toLocaleString("en-IN")+" / month":p>=1e7?"₹"+(p/1e7).toFixed(2).replace(/\.?0+$/,"")+" Cr":"₹"+(p/1e5).toFixed(p%1e5?1:0).replace(/\.0$/,"")+" L";
const chips=(arr,sel,attr)=>arr.map(x=>`<button ${attr}="${x[0]}" aria-pressed="${x[0]===sel}">${x[2]?x[2]+" ":""}${x[1]}</button>`).join("");
const prop=p=>`<article class="card">${pics(p)}<div class="price">${inr(p.p,p.m)}</div><div>${esc(p.t)}</div><div class="meta">${p.a}</div><div class="tags"><span class="tag">${p.s} sq ft</span><span class="tag">${p.m==="buy"?"For sale":"For rent"}</span>${p.v?'<span class="tag ok">✓ Verified</span>':p.st==="pending"?'<span class="tag">Verification pending</span>':""}</div><div class="btns"><button data-go="agent" data-a="${p.a}">Brokers in ${p.a}</button><button data-go="lawyer" data-a="${p.a}">Legal help</button></div>${p.id?`<div class="btns"><button data-fav="${p.id}">${FAV.includes(p.id)?"♥ Saved":"♡ Save"}</button>${!p.v&&p.st!=="pending"?`<button data-ver="${p.id}">Request verification</button>`:""}${CAN&&p.st==="pending"?`<button data-ok="${p.id}">Approve</button>`:""}${p.mine||CAN?`<button data-del="${p.id}">Delete</button>`:""}</div>`:""}</article>`;
const pro=d=>`<article class="card"><strong>${d.n}</strong> <span class="meta">${d.o}</span><div class="tags"><span class="tag">${d.a}</span><span class="tag">${d.r}</span>${d.v?'<span class="tag ok">✓ Verified</span>':""}</div><div class="btns"><a class="p" href="tel:${d.t.replace(/ /g,"")}">Call</a><a href="sms:${d.t.replace(/ /g,"")}">Message</a></div></article>`;
function render(){
 $("nav").innerHTML=chips(NAV,tab,"data-t");
 $("areas").innerHTML=chips([["","All areas"]].concat(AR.map(a=>[a,a])),area,"data-ar");
 const fp=[...L,...P].filter(p=>!area||p.a===area);let h="";
 if(tab==="home"){
  const pc=Object.values(D).flat().filter(d=>!area||d.a===area).length;
  h=`<section class="hero"><small>PROPERTY INTELLIGENCE PLATFORM</small><h1>Find property. Find the right people.</h1><p>Explore listings and trusted local property professionals in one place.</p><button class="btn" data-add>＋ Add a property</button></section>
  <div class="stats"><div class="card stat"><b>${area?fp.length:"1,248"}</b><span>${area?"Listings in "+area:"Property listings"}</span></div><div class="card stat"><b>${area?pc:"386"}</b><span>Local professionals</span></div><div class="card stat"><b>72</b><span>Verification requests</span></div><div class="card stat"><b>18</b><span>Areas covered</span></div></div>
  <h2>Explore by service</h2>`+SVC.map((s,i)=>`<button class="card svc" data-t="${s[0]}"><i>${NAV[i+1][2]}</i><span><strong>${s[1]}</strong><br><span class="meta">${s[2]}</span><br><em>${s[3].toUpperCase()} →</em></span></button>`).join("")
  +`<h2>Featured properties <button data-t="props">View all</button></h2>`+fp.filter(p=>p.v).slice(0,3).map(prop).join("");
 }else if(tab==="build"){const r=[...DL,...SD].filter(d=>(!area||d.a===area)&&(!CAT||d.c===CAT)&&(!PIN||d.pin===PIN));
  h=`<div class="chips" style="margin:0 -16px">${chips([["","All"]].concat(CATS),CAT,"data-cat")}</div><div style="display:flex;gap:8px"><input id="pin" type="search" inputmode="numeric" maxlength="6" placeholder="Search by pincode" value="${esc(PIN)}" style="flex:1;min-width:0;font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px"><button class="btn" data-addb>＋ Add business</button></div><h2>Construction &amp; building services <span class="meta">${r.length} found</span></h2>`+(r.length?r.map(dl).join(""):'<div class="empty">Nobody listed for this search yet. Be the first: tap Add business.</div>');
 }else if(tab==="saved"){const r=fp.filter(p=>FAV.includes(p.id));h="<h2>Saved properties</h2>"+(r.length?r.map(prop).join(""):'<div class="empty">Nothing saved yet. Tap ♡ Save on a listing.</div>');
 }else if(tab==="props"){
  const r=fp.filter(p=>p.m===mode);
  h=`<div class="sub"><button data-m="buy" aria-pressed="${mode==="buy"}">Buy</button><button data-m="rent" aria-pressed="${mode==="rent"}">Rent</button><button data-add style="margin-left:auto;color:var(--acc)">＋ Add</button></div>`+(r.length?r.map(prop).join(""):`<div class="empty">No ${mode==="buy"?"sale":"rental"} listings here yet. Pick another area or add a property.</div>`);
 }else{
  const r=D[tab].filter(d=>!area||d.a===area);
  h=`<h2>${NAV.find(n=>n[0]===tab)[1]}${area?" in "+area:""}</h2>`+r.map(pro).join("");
 }
 h+=`<p class="note">Demo experience. Listings and professional profiles are sample data.</p>`;
 $("view").innerHTML=h;
 save();
}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 const d=b.dataset;if(d.cat!==undefined||"addb"in d||d.delb){bact(d);return}if(d.fav||d.ver||d.ok||d.del){act(d);return}
 if(d.t!==undefined)tab=d.t;
 else if(d.ar!==undefined)area=d.ar;
 else if(d.m)mode=d.m;
 else if(d.go){tab=d.go;area=d.a;scrollTo(0,0)}
 else if("add"in d){$("fa").innerHTML=AR.map(a=>`<option${a===area?" selected":""}>${a}</option>`).join("");$("dlg").showModal();return}
 else return;
 render();
});
$("cx").onclick=()=>$("dlg").close();
$("f").onsubmit=async e=>{const f=new FormData(e.target);const o={a:f.get("a"),t:f.get("t"),m:f.get("m"),p:+f.get("p"),s:+f.get("s"),v:false,st:"",ts:Date.now()};const fl=[...$("ph").files].slice(0,4);e.target.reset();
 if(DB){try{o.owner=UID;o.ph=[];const as=await claude.use("assets");if(as)for(const x of fl)o.ph.push((await as.upload(await shrink(x))).id);await DB.collection("listings").add(o)}catch(x){alert("Could not save. You may have view-only access.")}}else P.unshift({...o,id:"p"+o.ts,mine:true});
 tab="props";mode=o.m;render();scrollTo(0,0)};
async function bact(d){if(d.cat!==undefined){CAT=d.cat;render()}else if("addb"in d){$("bc").innerHTML=CATS.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join("");$("ba").innerHTML=AR.map(a=>`<option${a===area?" selected":""}>${a}</option>`).join("");$("dlb").showModal()}else if(d.delb&&confirm("Delete this business?")){try{await DB.doc("dealers/"+d.delb).delete()}catch(x){alert("Could not delete.")}}}
document.addEventListener("change",e=>{if(e.target.id==="pin"){PIN=e.target.value.replace(/\D/g,"");render()}});
$("cb").onclick=()=>$("dlb").close();
$("fb").onsubmit=async e=>{const f=new FormData(e.target);const o={n:f.get("n").trim(),c:f.get("c"),a:f.get("a"),pin:f.get("pin"),ph:f.get("ph").replace(/[^\d+]/g,""),ts:Date.now(),v:false};e.target.reset();
 if(DB){try{o.owner=UID;await DB.collection("dealers").add(o)}catch(x){alert("Could not save. You may have view-only access.")}}else DL.unshift({...o,id:"l"+o.ts,mine:true});
 tab="build";CAT=o.c;PIN=o.pin;render();scrollTo(0,0)};
async function act(d){try{
 if(!DB&&!d.fav){const x=P.find(p=>p.id===(d.ver||d.ok||d.del));
  if(d.ver&&x)x.st="pending";else if(d.ok&&x){x.v=true;x.st="verified"}else if(d.del&&confirm("Delete this listing?"))P=P.filter(p=>p.id!==d.del);
  render();return}
 if(d.fav){const i=FAV.indexOf(d.fav);i<0?FAV.push(d.fav):FAV.splice(i,1);render();if(DB)await DB.doc("data/users/"+UID+"/favs").set({ids:FAV})}
 else if(d.ver)await DB.doc("listings/"+d.ver).update({st:"pending"});
 else if(d.ok)await DB.doc("listings/"+d.ok).update({v:true,st:"verified"});
 else if(d.del&&confirm("Delete this listing?"))await DB.doc("listings/"+d.del).delete();
}catch(x){alert("That didn't save. You may have view-only access.")}}
async function init(){try{
 if(typeof claude==="undefined")return;
 const u=await claude.use("user"),db=await claude.use("db");if(!u||!db)return;
 DB=db;UID=await u.id();CAN=await u.canEdit();
 db.collection("listings").orderBy("ts","desc").limit(300).onSnapshot(s=>{L=s.docs.map(x=>{const o=x.data();return{...o,id:x.id,mine:o.owner===UID,a:AR.includes(o.a)?o.a:"Hyderabad"}});render()});
 db.collection("dealers").orderBy("ts","desc").limit(500).onSnapshot(s=>{DL=s.docs.map(x=>{const o=x.data();return{...o,id:x.id,mine:o.owner===UID}});render()});
 db.doc("data/users/"+UID+"/favs").onSnapshot(s=>{FAV=s.exists?(s.data().ids||[]):[];render()});
}catch(x){}}
/* Standalone mode (no Claude runtime): keep data in this browser's localStorage */
const LS=k=>{try{return JSON.parse(localStorage.getItem("varyan_"+k))}catch(e){return null}};
function save(){if(DB)return;try{localStorage.setItem("varyan_P",JSON.stringify(P));localStorage.setItem("varyan_DL",JSON.stringify(DL));localStorage.setItem("varyan_FAV",JSON.stringify(FAV))}catch(e){}}
P=LS("P")||P;DL=LS("DL")||DL;FAV=LS("FAV")||FAV;
init();
render();
