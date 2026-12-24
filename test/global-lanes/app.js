"use strict";
(() => {
const D=window.GLOBAL_LANES_DATA, G=window.GLOBAL_LANES_GEO;
const $=id=>document.getElementById(id), all=q=>[...document.querySelectorAll(q)];
const P=Object.fromEntries(D.partners.map(p=>[p.id,p]));
const I=Object.fromEntries(D.industries.map(i=>[i.id,i]));
const state={view:"tariff",industry:"auto",country:"DEU",dir:"imports",lang:"plain",search:"",projection:"flat",lon:-98.5,lat:16,zoom:1,amount:I.auto.amount};
const fmt=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2});
const pct=x=>x===null?"—":Number(x).toLocaleString("en-US",{maximumFractionDigits:2})+"%";
const bn=x=>x===null?"—":"$"+x.toFixed(1)+"B";
const iconPaths={
 car:'<rect x="3" y="10" width="18" height="7" rx="2"/><path d="m5 10 2-5h10l2 5M5 17v3m14-3v3M6 13h2m8 0h2"/>',
 chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/>',
 shirt:'<path d="m7 3-5 4 3 5 3-2v11h8V10l3 2 3-5-5-4-3 2h-4Z"/>',
 layers:'<path d="m12 3-10 5 10 5 10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
 monitor:'<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M12 16v5m-5 0h10"/>',
 coffee:'<path d="M4 7h13v6a6.5 6.5 0 0 1-13 0ZM17 8h2a3 3 0 0 1 0 6h-2M3 21h17M8 2v2m5-2v2"/>',
 pill:'<rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="m9 9 6 6"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+iconPaths[k]+'</svg>';
const product=()=>I[state.industry], provision=(id=state.country)=>D.provisions[state.industry+":"+id]||null;
const eligible=()=>state.view==="tariff"?product().partners.map(id=>P[id]):D.partners.filter(p=>p.rank!==null&&p.rank<=5).sort((a,b)=>b[state.dir]-a[state.dir]);
const formatPartner=p=>state.view==="trade"?bn(p[state.dir]):pct(provision(p.id)?.rate??product().base)+(provision(p.id)?"":" base");
const routeArrow='<svg viewBox="0 0 54 22" fill="none" aria-hidden="true"><circle cx="4" cy="11" r="3" stroke-width="1.3"/><path d="M7 11h43m-7-5 7 5-7 5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function setPressed(el,active){el.classList.toggle("active",active);el.setAttribute("aria-pressed",String(active));}
function setView(view){state.view=view; if(view==="tariff")state.dir="imports"; if(!eligible().some(p=>p.id===state.country))state.country=eligible()[0].id;state.search="";state.amount=product().amount;if(state.projection==="globe"&&W&&H)fitSelected();else focusLane();render();}
function chooseIndustry(id){state.industry=id;state.country=product().partners.includes(state.country)?state.country:product().partners[0];state.amount=product().amount;$("share").value=50;state.search="";if(state.projection==="globe"&&W&&H)fitSelected();else focusLane();render();}
function chooseCountry(id,focus=true){if(!eligible().some(p=>p.id===id))return;state.country=id;if(!(P[id].name+" "+P[id].short).toLowerCase().includes(state.search.toLowerCase().trim()))state.search="";if(focus&&W&&H&&!laneVisible(id))fitSelected();render();}
function renderControls(){
 all("[data-view]").forEach(b=>setPressed(b,b.dataset.view===state.view));
 all("[data-dir]").forEach(b=>{setPressed(b,b.dataset.dir===state.dir);b.disabled=state.view==="tariff"&&b.dataset.dir==="exports";b.title=b.disabled?"US import tariffs only; use Trade flows for exports":""});
 $("industrySection").hidden=state.view==="trade";$("directionSection").hidden=state.view==="tariff";$("hubSub").textContent=state.view==="tariff"?"U.S. import duty perspective":"Two-way merchandise trade";
 $("industries").innerHTML=D.industries.map(i=>'<button class="industry '+(i.id===state.industry?"active":"")+'" aria-pressed="'+(i.id===state.industry)+'" data-industry="'+i.id+'">'+icon(i.icon)+'<span>'+names[i.id]+'</span><span class="num">'+i.partners.length+'</span></button>').join("");
 $("industries").querySelectorAll("button").forEach(b=>b.onclick=()=>chooseIndustry(b.dataset.industry));
 $("search").value=state.search;
 const list=eligible().filter(p=>(p.name+" "+p.short).toLowerCase().includes(state.search.toLowerCase().trim()));
 $("count").textContent=list.length+" lanes";
 $("partners").innerHTML=list.length?list.map(p=>'<button class="partner '+(state.country===p.id?"active":"")+'" aria-pressed="'+(state.country===p.id)+'" data-country="'+p.id+'"><span class="iso">'+p.short+'</span><span>'+p.name+'</span><span class="pv '+(state.view==="tariff"&&!provision(p.id)?"base":"")+'">'+formatPartner(p)+'</span></button>').join(""):'<p class="empty">No matching countries in this view.</p>';
 $("partners").querySelectorAll("button").forEach(b=>b.onclick=()=>chooseCountry(b.dataset.country));
 setPressed($("globeBtn"),state.projection==="globe");setPressed($("flatBtn"),state.projection==="flat");
}
function renderMapText(){
 const tariff=state.view==="tariff";
 $("mapEyebrow").textContent=tariff?"UNITED STATES · IMPORT TARIFFS":"UNITED STATES · GOODS TRADE";
 $("mapTitle").textContent=tariff?product().name:(state.dir==="imports"?"Imports into the United States":"Exports from the United States");
 $("mapSub").textContent=tariff?product().product+" · HTS "+product().code:"October 2026 · Top five overall partners";
 $("mapKey1").innerHTML='<i></i> '+(tariff?"Selected lane":"Selected trade lane");
 $("mapKey2").innerHTML='<i></i> '+(tariff?"Other industry partners":"Line width = goods value");
 $("mapSelected").textContent="United States · "+P[state.country].name;
 $("mapSelectedValue").textContent=formatPartner(P[state.country]);
 $("mapFootnote").textContent=tariff?"U.S.-centered links compare import duties on goods from each partner; not shipping routes.":"Conceptual country-to-country routes, not actual shipments.";
 $("mapHelp").textContent=state.projection==="globe"?"Drag to rotate · Pinch or scroll to zoom":"Drag to pan · Pinch or scroll to zoom";
}
function endpoints(p){
 const tar=state.view==="tariff",start=tar||state.dir==="exports"?D.us:p,end=tar||state.dir==="exports"?p:D.us;
 return '<div class="route-endpoints"><div class="endpoint"><strong>'+start.short+'</strong><span>'+start.name+'</span></div><div class="route-arrow">'+(tar?'<svg viewBox="0 0 54 22" fill="none" aria-hidden="true"><circle cx="4" cy="11" r="3" stroke-width="1.3"/><path d="M7 11H47" stroke-width="1.5"/><circle cx="50" cy="11" r="3" stroke-width="1.3"/></svg>':routeArrow)+'</div><div class="endpoint"><strong>'+end.short+'</strong><span>'+end.name+'</span></div></div>';
}
const row=(label,val,extra="")=>'<div class="raterow '+extra+'"><span>'+label+'</span><strong>'+val+'</strong></div>';
function renderDetail(){
 const p=P[state.country], i=product(), rule=provision(),tariff=state.view==="tariff";
 $("detailStatus").textContent=tariff?(rule?"IDENTIFIED PROVISION":"BASE RATE ONLY"):"MONTHLY TRADE";
 $("detailStatus").classList.toggle("base",!tariff||!rule);
 let html=tariff?"":endpoints(p);
 if(tariff){
  const rate=rule?.rate??i.base;
  html+='<div class="productline"><h2>'+i.product+'</h2><p>HTS '+i.code+' · '+p.name+' origin</p></div><div class="ratehero"><div><div class="value">'+pct(rate)+'</div><div class="sub">'+(rule?(rule.kind==="exempt"?"Base + documented exemption":"Base + identified provisions"):"Ordinary general duty only")+'</div></div><div class="chip">'+(rule?rule.program:"HTS · Column 1 General")+'</div></div><div class="ratebreak">'+row("General base duty",pct(i.base))+(rule?.layers?rule.layers.map(l=>row(l.label,pct(l.rate))).join(""):row(rule?(rule.kind==="exempt"?"Section 301 · product exemption":rule.kind==="additional232"?"Additional Section 232":"Additional Section 301"):"Other duty measures",rule?pct(rule.additional):"Not calculated"))+row("Rate represented",pct(rate),"total")+'</div>';
  if(i.roles?.[p.id])html+='<div class="lane-context"><h3>Why this partner?</h3><p>'+i.roles[p.id]+'</p></div>';
  if(rule?.assumption)html+='<p class="note">'+rule.assumption+'</p>';
  else if(i.prefer?.includes(p.id))html+='<p class="note">A qualifying trade-agreement preference may change the base rate. No preference assumed in this example.</p>';
  if(!rule)html+='<p class="note">Not an all-in rate. Country-specific duties, exclusions and other measures have not been calculated.</p>';
  else html+='<p class="note">Only the listed provisions are included. Other duties and fees may apply.'+'</p>';
  $("rules").innerHTML=html;
  $("example").hidden=false;
  $("example").innerHTML='<h3>Shipment cost example</h3><label class="amountlabel" for="amount">Customs value</label><div class="amount"><span>$</span><input id="amount" type="number" min="0" max="100000000" step="any" value="'+state.amount+'" aria-label="Customs value in dollars"><span>USD</span></div><div id="calculation"></div>';
  $("amount").addEventListener("input",e=>{let val=Number(e.target.value);state.amount=Math.max(0,Math.min(100000000,Number.isFinite(val)?Math.round(val*100)/100:0));if(val!==state.amount)e.target.value=state.amount;updateCalc();renderExplanation();renderTable();simulate();});
  updateCalc();
  $("routeSources").innerHTML='<h3>Sources for this lane</h3><a href="'+i.source+'" target="_blank" rel="noopener">HTS base-rate evidence ↗</a><a href="https://hts.usitc.gov/search?query='+i.code+'" target="_blank" rel="noopener">Current HTS classification ↗</a>'+(rule?'<a href="'+rule.source+'" target="_blank" rel="noopener">Identified duty provision ↗</a><a href="'+rule.current+'" target="_blank" rel="noopener">Related tariff reference ↗</a>':'')+'<a href="'+i.sectorSource+'" target="_blank" rel="noopener">Industry sourcing context ↗</a><a href="'+D.sources.remedies+'"  target="_blank" rel="noopener">CBP trade remedies ↗</a><p>Reference edition: '+D.htsEdition+' · Static review: '+D.updated+'. Check current rules before filing.</p>';
 } else {
  let balance=p.exports-p.imports;
  html+='<div class="productline"><h2>All merchandise</h2><p>October 2026 · Not industry-specific</p></div><div class="ratehero"><div><div class="value">'+bn(p[state.dir])+'</div><div class="sub">'+(state.dir==="imports"?"US imports from "+p.name:"US exports to "+p.name)+'</div></div></div><div class="ratebreak">'+row("US imports",bn(p.imports))+row("US exports",bn(p.exports))+row("US trade balance",(balance<0?"−":"+")+bn(Math.abs(balance)),"total")+row("Jan–Oct total trade · #"+p.rank,bn(p.ytd))+'</div>';
  $("routeDetail").innerHTML=html;
  $("example").hidden=false;
  const portion=100*p.imports/(p.imports+p.exports);
  $("example").innerHTML='<h3>Two-way goods trade</h3><div class="costbar"><div style="width:'+portion+'%;background:#70d6c4"></div><div class="duty" style="width:'+(100-portion)+'%"></div></div><div class="costlegend"><span>US imports · '+bn(p.imports)+'</span><span>US exports · '+bn(p.exports)+'</span></div><div class="raterow"><span>Sum of rounded values</span><strong>'+bn(p.imports+p.exports)+'</strong></div>';
  $("routeSources").innerHTML='<h3>Sources for this lane</h3><a href="'+D.sources.census+'" target="_blank" rel="noopener">U.S. Census Bureau — October 2026 ↗</a><a href="'+D.sources.censusYtd+'" target="_blank" rel="noopener">U.S. Census Bureau — year-to-date ranking ↗</a><p>Goods only, Census basis, unrevised. Figures rounded to $0.1 billion.</p>';
 }
 renderExplanation();
}
function updateCalc(){
 const rate=provision()?.rate??product().base, amount=state.amount,duty=Math.round(amount*rate)/100,subtotal=amount+duty,div=100*amount/(subtotal||1);
 $("calculation").innerHTML='<p class="formula">'+pct(rate)+' as a decimal<br>'+rate+' ÷ 100 = '+(rate/100)+'<br>'+fmt.format(amount)+' × '+(rate/100)+' = <b>'+fmt.format(duty)+'</b></p>'+row("Tariff paid",fmt.format(duty))+row("Total with tariff",fmt.format(subtotal),"total")+'<p class="caution">'+(provision()?"This example covers one product. Other rules and fees can change the tax.":"Starting rate only. Other taxes may apply, even when this shows 0%.")+'</p><button id="tryIt">Decide what to charge →</button>';
 $("tryIt").onclick=()=>{$("decision").scrollIntoView({block:"center"});$("share").focus({preventScroll:true})};
}
function renderExplanation(){
 const p=P[state.country],i=product(),r=provision(),technical=state.lang==="technical";
 all("[data-lang]").forEach(b=>setPressed(b,b.dataset.lang===state.lang));
 let html="";
 if(state.view==="tariff"){
  const rate=r?.rate??i.base;
  if(technical)html='<p><strong>Classification:</strong> '+i.detail+' Column 1 General is '+pct(i.base)+'.</p><p>'+(r?'<strong>'+r.code+':</strong> '+r.notes:'<strong>Scope:</strong> The mapped rate is the ordinary general duty, not an origin-specific effective duty. Chapter 99, special rates and other charges require separate checks.')+'</p><p><strong>Calculation:</strong> '+fmt.format(state.amount)+' × '+pct(rate)+' = '+fmt.format(state.amount*rate/100)+' in illustrated duty.</p>';
  else html='<p>For an illustrative shipment of '+i.product.toLowerCase()+' from '+p.name+', the rate shown means <strong>'+fmt.format(rate)+' in listed duty for every $100 of customs value.</strong></p><p>'+(r?(r.plain||(r.kind==="exempt"?"The ordinary rate is "+pct(i.base)+" and this product is exempt from the specified additional duty.":"The ordinary tariff is "+pct(i.base)+" and the identified additional duty is "+pct(r.additional)+".")+(r.assumption&&!r.plain?" "+r.assumption:"")):"This is the ordinary starting rate, not the final country-specific amount. Other rules could add duty or reduce it.")+'</p><p>'+i.impact+' The US importer usually pays customs, but the final effect on prices depends on business decisions.</p>';
 } else {
  const balance=p.exports-p.imports;
  html=technical?'<p><strong>Reported merchandise trade:</strong> '+bn(p.imports)+' general imports and '+bn(p.exports)+' exports on the Census basis during October 2026.</p><p><strong>Balance:</strong> US exports minus US imports = '+(balance<0?"−":"+")+bn(Math.abs(balance))+' (rounded). This is a bilateral goods balance, not a tariff rate, and excludes services.</p>':'<p>In October 2026, US businesses and consumers bought <strong>'+bn(p.imports)+'</strong> in goods from '+p.name+', while US businesses sold '+bn(p.exports)+' in goods there.</p><p>That means the US '+(balance<0?"bought more than it sold":"sold more than it bought")+' in this goods relationship. The map measures trade value, not the taxes charged on it.</p>';
 }
 $("explainText").innerHTML=html;
}
function renderTable(){
 const tar=state.view==="tariff";
 $("compareTitle").textContent=tar?product().name+" examples":"Five leading trading partners";
 $("tablePeriod").textContent=tar?"Same product code":"October 2026";
 $("thead").innerHTML=tar?"<tr><th>Origin</th><th>Rate</th><th>Tariff</th><th>Total cost</th></tr>":"<tr><th>Partner</th><th>US imports</th><th>US exports</th><th>Jan–Oct total</th></tr>";
 $("tbody").innerHTML=eligible().map(p=>{const r=provision(p.id);
 return '<tr class="'+(state.country===p.id?"selected":"")+'"><td><button data-row="'+p.id+'">'+p.name+'</button></td>'+(tar?'<td>'+formatPartner(p)+'</td><td>'+fmt.format(Math.round(state.amount*(r?.rate??product().base))/100)+'</td><td>'+fmt.format(state.amount+Math.round(state.amount*(r?.rate??product().base))/100)+'</td>':'<td>'+bn(p.imports)+'</td><td>'+bn(p.exports)+'</td><td>'+bn(p.ytd)+'</td>')+'</tr>';}).join("");
 all("[data-row]").forEach(b=>b.onclick=()=>chooseCountry(b.dataset.row));
}
function render(){renderControls();renderMapText();renderDetail();renderTable();lesson();scheduleDraw();}

// Local geographic renderer: orthographic globe and wrap-aware flat map, no third-party runtime or API.
const canvas=$("map"),ctx=canvas.getContext("2d"),rad=Math.PI/180,deg=180/Math.PI,TAU=2*Math.PI;
let W=0,H=0,ratio=1,frame=null,hit=[],drag=null,pinch=null,hoverId=null,centralPoint=null;
const pointers=new Map(), MIN_ZOOM=.65,MAX_ZOOM=6;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), wrap=x=>((x+180)%360+360)%360-180;
const vec=([lng,lat])=>{let l=lng*rad,b=lat*rad;return [Math.cos(b)*Math.cos(l),Math.cos(b)*Math.sin(l),Math.sin(b)]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], norm=v=>{let d=Math.hypot(...v)||1;return v.map(x=>x/d)}, mix=(a,b,t)=>a.map((x,j)=>x*(1-t)+b[j]*t);
const lonlat=v=>[Math.atan2(v[1],v[0])*deg,Math.asin(clamp(v[2],-1,1))*deg];
function slerp(a,b,t){const ang=Math.acos(clamp(dot(a,b),-1,1));if(ang<1e-6)return a;const k=Math.sin(ang);if(Math.abs(k)<1e-6)return norm(mix(a,b,t));return a.map((x,j)=>(x*Math.sin((1-t)*ang)+b[j]*Math.sin(t*ang))/k)}
const geometry=G.map(f=>({id:f.id,name:f.name,polys:(f.t==="P"?[f.g]:f.g).map(poly=>poly.map(ring=>({coords:ring,vecs:ring.map(vec)})))}));
const routes=Object.fromEntries(D.partners.map(p=>{let a=vec(p.ll),b=vec(D.us.ll);return[p.id,Array.from({length:81},(_,j)=>slerp(a,b,j/80))]}));
function focusLane(){
 state.zoom=1;state.lon=D.us.ll[0];state.lat=state.projection==="flat"?13:D.us.ll[1];hoverId=null;
}
function laneVisible(id){
 const m=projParams(),pad=25;return [D.us,P[id]].every(p=>{const q=projected(vec(p.ll),m);return q[2]>.02&&q[0]>pad&&q[0]<W-pad&&q[1]>pad&&q[1]<H-pad;});
}
function fitSelected(){
 const p=P[state.country],u=D.us.ll;state.zoom=1;
 if(state.projection==="flat"){
  const dl=wrap(p.ll[0]-u[0]);state.lon=wrap(u[0]+dl/2);state.lat=clamp((p.ll[1]+u[1])/2+5,-70,75);
  const b=projParams().scale,dx=Math.abs(dl),dy=Math.abs(p.ll[1]-u[1]);
  state.zoom=clamp(Math.min((W-96)/(Math.max(dx,12)*b),(H-100)/(Math.max(dy+16,24)*b),4.8),MIN_ZOOM,MAX_ZOOM);
 }else{
  const a=vec(u),b=vec(p.ll),ll=lonlat(slerp(a,b,.5));state.lon=ll[0];state.lat=clamp(ll[1],-85,85);
  const q=projected(a,projParams()),m=projParams(),dx=Math.abs(q[0]-m.CX)*2,dy=Math.abs(q[1]-m.CY)*2;
  state.zoom=clamp(Math.min((W-86)/Math.max(dx,30),(H-96)/Math.max(dy,30),2.9),MIN_ZOOM,MAX_ZOOM);
 }
 hoverId=null;scheduleDraw();
}
function scheduleDraw(){syncZoom();if(frame!==null)return;frame=requestAnimationFrame(()=>{frame=null;draw();});}
function resize(){const b=canvas.getBoundingClientRect(),r=Math.min(2.5,window.devicePixelRatio||1);if(b.width===W&&b.height===H&&r===ratio&&canvas.width>0)return;W=b.width;H=b.height;ratio=r;canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);scheduleDraw();}
new ResizeObserver(resize).observe(canvas);
function projParams(){
 const globe=state.projection==="globe";const R=Math.max(20,Math.min(W*.465,(H-55)*.5))*state.zoom;
 const lon=state.lon*rad,lat=state.lat*rad;
 return {globe,R,CX:W/2,CY:H/2+5,front:vec([state.lon,state.lat]),east:[-Math.sin(lon),Math.cos(lon),0],north:[-Math.sin(lat)*Math.cos(lon),-Math.sin(lat)*Math.sin(lon),Math.cos(lat)],scale:Math.max(.1,Math.min(W/385,(H-40)/185))*state.zoom};
}
function projected(v,m,alt=1){
 if(m.globe){let z=dot(v,m.front);return [m.CX+m.R*dot(v,m.east)*alt,m.CY-m.R*dot(v,m.north)*alt,z];}
 const ll=lonlat(v);return [m.CX+wrap(ll[0]-state.lon)*m.scale,m.CY-(ll[1]-state.lat)*m.scale,1];
}
function horizon(a,b,m){const za=dot(a,m.front),zb=dot(b,m.front),t=za/(za-zb);return norm(mix(a,b,t));}
function globeRing(r,m){
 const vs=r.vecs,n=vs.length;
 let start=vs.findIndex(v=>dot(v,m.front)>=0);if(start===-1)return false;
 let a=vs[start],pa=projected(a,m);ctx.moveTo(pa[0],pa[1]);let exit=null;
 for(let i=1;i<=n;i++){const b=vs[(start+i)%n],az=dot(a,m.front)>=0,bz=dot(b,m.front)>=0;
 if(az&&bz){let q=projected(b,m);ctx.lineTo(q[0],q[1]);}
 else if(az&&!bz){let q=projected(horizon(a,b,m),m);ctx.lineTo(q[0],q[1]);exit=q;}
 else if(!az&&bz){let q=projected(horizon(a,b,m),m);if(exit){let s=Math.atan2(exit[1]-m.CY,exit[0]-m.CX),e=Math.atan2(q[1]-m.CY,q[0]-m.CX),d=((e-s+Math.PI)%TAU+TAU)%TAU-Math.PI;ctx.arc(m.CX,m.CY,m.R,s,s+d,d<0);}else ctx.lineTo(q[0],q[1]);let w=projected(b,m);ctx.lineTo(w[0],w[1]);exit=null;}a=b;
 }ctx.closePath();return true;
}
function flatRing(r,m){
 let points=[],prev=null;for(const c of r.coords){let x=wrap(c[0]-state.lon);if(prev!==null){while(x-prev>180)x-=360;while(x-prev< -180)x+=360;}points.push([x,c[1]]);prev=x;}if(!points.length)return false;
 for(let offset=-720;offset<=720;offset+=360){let min=Math.min(...points.map(p=>p[0]+offset)),max=Math.max(...points.map(p=>p[0]+offset));if(m.CX+max*m.scale<0||m.CX+min*m.scale>W)continue;points.forEach((p,k)=>{let x=m.CX+(p[0]+offset)*m.scale,y=m.CY-(p[1]-state.lat)*m.scale;k?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.closePath();}return true;
}
function drawCurve(vs,m){ctx.beginPath();let prev=null;for(const v of vs){let q=projected(v,m);if(q[2]<0){prev=null;continue;}if(!prev||(!m.globe&&Math.abs(q[0]-prev[0])>180*m.scale))ctx.moveTo(q[0],q[1]);else ctx.lineTo(q[0],q[1]);prev=q;}ctx.stroke();}
function mapOcean(m){
 const grad=ctx.createRadialGradient(m.CX,m.CY,0,m.CX,m.CY,Math.max(W,H)*.75);
 grad.addColorStop(0,"#152a39");grad.addColorStop(1,"#0b1926");return grad;
}
function roundBox(x,y,w,h,r){
 ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
}
function draw(){
 if(!W||!H)return;
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);hit=[];
 const m=projParams(),tar=state.view==="tariff",partners=eligible(),selected=P[state.country];
 ctx.save();
 if(m.globe){ctx.beginPath();ctx.arc(m.CX,m.CY,m.R,0,TAU);ctx.fillStyle=mapOcean(m);ctx.fill();ctx.strokeStyle="#54717e";ctx.lineWidth=1;ctx.stroke();ctx.clip();}
 else{ctx.fillStyle=mapOcean(m);ctx.fillRect(0,0,W,H);}
 ctx.strokeStyle="#264052";ctx.lineWidth=.45;
 for(let lat=-75;lat<=75;lat+=15){let vs=[];for(let lon=-180;lon<=180;lon+=3)vs.push(vec([lon,lat]));drawCurve(vs,m);}
 for(let lon=-180;lon<180;lon+=30){let vs=[];for(let lat=-90;lat<=90;lat+=3)vs.push(vec([lon,lat]));drawCurve(vs,m);}
 const activeIds=new Set(partners.map(p=>p.id));
 for(const f of geometry){let highlight=f.id===state.country||f.id==="USA";ctx.beginPath();let any=false;for(const poly of f.polys)for(const ring of poly)any=(m.globe?globeRing(ring,m):flatRing(ring,m))||any;if(!any)continue;
 ctx.fillStyle=highlight?(f.id==="USA"?"#2b6265":"#426765"):activeIds.has(f.id)?"#2b4650":"#263946";ctx.fill("evenodd");ctx.strokeStyle=highlight?"#71aba6":activeIds.has(f.id)?"#54777e":"#405561";ctx.lineWidth=highlight?1.05:.55;ctx.stroke();
 }ctx.restore();
 if(m.globe){ctx.beginPath();ctx.arc(m.CX,m.CY,m.R,0,TAU);ctx.strokeStyle="#55747e";ctx.lineWidth=.8;ctx.stroke();}
 const routeOrder=[...partners.filter(p=>p.id!==state.country),selected];
 for(const p of routeOrder){let isSel=p.id===state.country,hot=p.id===hoverId,rule=provision(p.id),pts=routes[p.id],pieces=[],last=null,width=tar?(isSel?3.1:hot?2.8:rule?1.8:1.2):(isSel?3.3:hot?3:1+Math.sqrt(p[state.dir]/67)*3);
 ctx.beginPath();const start=projected(vec(p.ll),m),end=projected(vec(D.us.ll),m),dx=end[0]-start[0],dy=end[1]-start[1],bend=Math.min(105,Math.hypot(dx,dy)*.24)+(partners.indexOf(p)%4)*5;for(let k=0;k<pts.length;k++){let v=pts[k],t=k/(pts.length-1),q=m.globe?projected(v,m,1+.10*Math.sin(Math.PI*t)):[start[0]+dx*t,start[1]+dy*t-Math.sin(Math.PI*t)*bend,1];if(q[2]<0){last=null;continue;}if(!last||(!m.globe&&Math.abs(q[0]-last[0])>180*m.scale))ctx.moveTo(q[0],q[1]);else{ctx.lineTo(q[0],q[1]);pieces.push([last,q]);}last=q;}
 ctx.strokeStyle=isSel?"#f2c382":hot?"#aeeadf":tar&&rule?"#83cbba":"#77a7b7";ctx.globalAlpha=isSel||hot?1:.68;ctx.lineWidth=width;ctx.setLineDash(tar&&!rule?[5,5]:[]);ctx.lineCap="round";
 if(isSel){ctx.shadowColor="#edb76888";ctx.shadowBlur=8;}ctx.stroke();ctx.shadowBlur=0;ctx.setLineDash([]);ctx.globalAlpha=1;hit.push({id:p.id,pieces});
 if((!tar||isSel)&&pieces.length>4){const j=Math.floor(pieces.length*.58),[a,b]=pieces[j],angle=Math.atan2(b[1]-a[1],b[0]-a[0])+(state.dir==="exports"?Math.PI:0);let x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;ctx.save();ctx.translate(x,y);ctx.rotate(angle);if(isSel){ctx.scale(1.9,1.9);ctx.strokeStyle="#142332";ctx.lineWidth=1.8}ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-3,-3.5);ctx.lineTo(-1,0);ctx.lineTo(-3,3.5);ctx.closePath();if(isSel)ctx.stroke();ctx.fillStyle=isSel?"#f0bf77":"#83aeba";ctx.fill();ctx.restore();}
 }
 // Draw pin markers first, then collision-aware country labels with generous click targets.
 let labels=[],markers=[];const points=[{...D.us,central:true},selected,...partners.filter(p=>p.id!==state.country)];
 centralPoint=null;
 for(const p of points){
  const q=projected(vec(p.ll),m),sel=p.id===state.country,central=!!p.central,hot=p.id===hoverId;
  if(q[2]<.015||q[0]<5||q[1]<5||q[0]>W-5||q[1]>H-5)continue;
  const color=central?"#7de1cc":sel?"#f2c382":hot?"#c5f4eb":"#a7c9c9",radius=central?6.5:sel?5.7:hot?5:4;
  ctx.beginPath();ctx.arc(q[0],q[1],radius+5,0,TAU);ctx.fillStyle=central?"#70d6c429":sel?"#edb7682e":"#abd5d41a";ctx.fill();
  ctx.beginPath();ctx.arc(q[0],q[1],radius,0,TAU);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle="#10202d";ctx.lineWidth=1.5;ctx.stroke();
  if(central){centralPoint=q;ctx.beginPath();ctx.arc(q[0],q[1],radius+5,0,TAU);ctx.strokeStyle="#70d6c47a";ctx.lineWidth=1.1;ctx.stroke();}
  else hit.push({id:p.id,point:q});
  markers.push({p,q,sel,central,hot,color,radius});
 }
 // Keep the legend clear and avoid obscuring nearby partner pins/labels.
 labels.push({x:9,y:9,w:W<430?216:265,h:30});
 for(const o of markers){
  const {p,q,sel,central,hot,color}=o;
  const compact=W<560&&state.zoom<1.45,name=central?"United States":(compact&&!sel?p.short:p.name);
  const value=central?"":formatPartner(p),displayValue=central?"":(sel||hot||W>=615||state.zoom>1.65?"  "+value:"");
  let txt=name+displayValue,fs=central||sel?13:W<560?11:12;
  ctx.font=(central||sel?"650 ":"550 ")+fs+"px system-ui";
  let tw=ctx.measureText(txt).width,bw=tw+14,bh=23;
  const dirs=[[13,-bh/2],[-bw-13,-bh/2],[13,9],[-bw-13,9],[13,-bh-9],[-bw-13,-bh-9],[-bw/2,14],[-bw/2,-bh-14],[-bw/2,38],[-bw/2,-bh-38]];
  let box=null;
  for(const [dx,dy] of dirs){
   let r={x:q[0]+dx,y:q[1]+dy,w:bw,h:bh};
   if(r.x<5||r.y<5||r.x+r.w>W-5||r.y+r.h>H-5)continue;
   if(labels.some(l=>r.x<l.x+l.w+2&&r.x+r.w+2>l.x&&r.y<l.y+l.h+2&&r.y+r.h+2>l.y))continue;
   if(markers.some(m=>m!==o&&m.q[0]>r.x-5&&m.q[0]<r.x+r.w+5&&m.q[1]>r.y-5&&m.q[1]<r.y+r.h+5))continue;
   box=r;break;
  }
  if(!box&&(sel||central)){box={x:clamp(q[0]+12,5,Math.max(5,W-bw-5)),y:clamp(q[1]+14,5,Math.max(5,H-bh-5)),w:bw,h:bh};}
  if(!box)continue;
  labels.push(box);const cx=clamp(q[0],box.x,box.x+box.w),cy=clamp(q[1],box.y,box.y+box.h);
  ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(cx,cy);ctx.strokeStyle=sel||central?color:"#7797a0";ctx.lineWidth=.8;ctx.globalAlpha=.7;ctx.stroke();ctx.globalAlpha=1;
  roundBox(box.x,box.y,box.w,box.h,5);ctx.fillStyle=central?"#112e33f2":sel?"#392c21f2":"#10202de8";ctx.fill();ctx.strokeStyle=central?"#48867e":sel?"#a67c49":"#455e68";ctx.lineWidth=.8;ctx.stroke();
  ctx.fillStyle=color;ctx.textBaseline="middle";ctx.fillText(txt,box.x+7,box.y+box.h/2+.3);ctx.textBaseline="alphabetic";
  if(!central)hit.push({id:p.id,rect:box});
 }

}
function distance(x,y,a,b){const vx=b[0]-a[0],vy=b[1]-a[1],t=clamp(((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy||1),0,1);return Math.hypot(x-a[0]-t*vx,y-a[1]-t*vy);}
function findHit(x,y,touch=false){
 const hitPad=touch?19:11;
 // Labels and country pins always outrank route segments.
 for(let i=hit.length-1;i>=0;i--){const h=hit[i],r=h.rect;if(r&&x>=r.x-3&&x<=r.x+r.w+3&&y>=r.y-3&&y<=r.y+r.h+3)return h.id;}
 let best=null,min=hitPad+3;
 for(const h of hit)if(h.point){const d=Math.hypot(h.point[0]-x,h.point[1]-y);if(d<min){best=h.id;min=d;}}
 if(best)return best;
 if(centralPoint&&Math.hypot(centralPoint[0]-x,centralPoint[1]-y)<17)return null;
 min=hitPad;
 for(const h of hit)if(h.pieces)for(const [a,b] of h.pieces){const d=distance(x,y,a,b);if(d<min){best=h.id;min=d;}}
 return best;
}
function xy(e){const b=canvas.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top];}
function syncZoom(){
 const z=$("zoomLevel"),slider=$("zoomRange");if(!z||!slider)return;
 const value=Math.round(state.zoom*100)+"%";z.textContent=value;slider.value=String(Math.log2(state.zoom));slider.setAttribute("aria-valuetext",value);
 $("zoomOut").disabled=state.zoom<=MIN_ZOOM+.001;$("zoomIn").disabled=state.zoom>=MAX_ZOOM-.001;
}
function unproject(x,y,m){
 if(!m.globe)return [wrap(state.lon+(x-m.CX)/m.scale),clamp(state.lat-(y-m.CY)/m.scale,-90,90)];
 const dx=(x-m.CX)/m.R,dy=(m.CY-y)/m.R,rr=dx*dx+dy*dy;if(rr>=.98)return null;
 const z=Math.sqrt(1-rr);return lonlat(norm(m.front.map((f,i)=>z*f+dx*m.east[i]+dy*m.north[i])));
}
function setZoom(target,x=W/2,y=H/2){
 const next=clamp(target,MIN_ZOOM,MAX_ZOOM);if(Math.abs(next-state.zoom)<1e-6){syncZoom();return;}
 if(x===W/2&&y===H/2&&next>state.zoom&&laneVisible(state.country)){const m=projParams(),a=projected(vec(D.us.ll),m),b=projected(vec(P[state.country].ll),m);x=(a[0]+b[0])/2;y=(a[1]+b[1])/2;}
 const before=projParams(),point=unproject(x,y,before);state.zoom=next;
 if(point){const after=projParams();
  if(!after.globe){state.lon=wrap(point[0]-(x-after.CX)/after.scale);state.lat=clamp(point[1]+(y-after.CY)/after.scale,-80,80);}
  else{const q=unproject(x,y,after);if(q){state.lon=wrap(state.lon+wrap(point[0]-q[0]));state.lat=clamp(state.lat+point[1]-q[1],-85,85);}}
 }
 scheduleDraw();
}
function zoom(mult,x=W/2,y=H/2){setZoom(state.zoom*mult,x,y);}
function panPixels(dx,dy){
 const m=projParams(),speed=m.globe?deg/m.R:1/m.scale;
 state.lon=wrap(state.lon-dx*speed);state.lat=clamp(state.lat+dy*speed,-80,80);scheduleDraw();
}
function setHover(id){
 if(hoverId===id)return;hoverId=id;canvas.style.cursor=id?"pointer":"grab";$("mapStatus").textContent=id?P[id].name+" · "+formatPartner(P[id]):"";scheduleDraw();
}
function gesture(){const [a,b]=[...pointers.values()];if(!a||!b)return null;return {dist:Math.max(10,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
canvas.addEventListener("pointerdown",e=>{
 if(e.pointerType==="mouse"&&e.button!==0)return;
 const [x,y]=xy(e);pointers.set(e.pointerId,{x,y});canvas.setPointerCapture(e.pointerId);setHover(null);canvas.style.cursor="grabbing";
 if(pointers.size===1){drag={x,y,startX:x,startY:y,moved:false};pinch=null;}
 else{pinch=gesture();if(drag)drag.moved=true;}
});
canvas.addEventListener("pointermove",e=>{
 const [x,y]=xy(e);
 if(!pointers.has(e.pointerId)){if(e.pointerType!=="touch")setHover(findHit(x,y));return;}
 pointers.set(e.pointerId,{x,y});
 if(pointers.size>=2){const now=gesture();if(pinch&&now){panPixels(now.x-pinch.x,now.y-pinch.y);zoom(now.dist/pinch.dist,now.x,now.y);}pinch=now;return;}
 if(drag){if(Math.hypot(x-drag.startX,y-drag.startY)>4)drag.moved=true;if(drag.moved)panPixels(x-drag.x,y-drag.y);drag.x=x;drag.y=y;}
});
function endPointer(e,cancel=false){
 if(!pointers.has(e.pointerId))return;const [x,y]=xy(e),wasMulti=pointers.size>1||!!pinch;const clicked=drag&&!drag.moved&&!wasMulti&&!cancel;
 pointers.delete(e.pointerId);
 if(clicked){const id=findHit(x,y,e.pointerType==="touch");if(id)chooseCountry(id,false);}
 if(pointers.size===1){const q=[...pointers.values()][0];drag={x:q.x,y:q.y,startX:q.x,startY:q.y,moved:true};pinch=null;}
 else if(pointers.size>=2)pinch=gesture();
 else{drag=null;pinch=null;canvas.style.cursor="grab";if(e.pointerType!=="touch")setHover(findHit(x,y));}
}
canvas.addEventListener("pointerup",e=>endPointer(e));canvas.addEventListener("pointercancel",e=>endPointer(e,true));canvas.addEventListener("lostpointercapture",e=>endPointer(e,true));
canvas.addEventListener("pointerleave",()=>{if(!pointers.size)setHover(null);});
canvas.addEventListener("wheel",e=>{
 e.preventDefault();const [x,y]=xy(e),delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?H:1);zoom(Math.exp(clamp(-delta*.0022,-.55,.55)),x,y);
},{passive:false});
canvas.addEventListener("dblclick",e=>{const [x,y]=xy(e);zoom(e.shiftKey?1/1.5:1.5,x,y);});
canvas.addEventListener("keydown",e=>{
 const keys={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]};
 if(e.key in keys){e.preventDefault();panPixels(...keys[e.key]);}
 else if(e.key==="+"||e.key==="="){e.preventDefault();zoom(1.35);}
 else if(e.key==="-"){e.preventDefault();zoom(1/1.35);}
 else if(e.key==="Home"||e.key==="0"){e.preventDefault();focusLane();scheduleDraw();}
});
let expanded=false,expandedScroll=0;
function toggleExpanded(next=!expanded){
 if(expanded===next)return;
 if(next)expandedScroll=window.scrollY;
 expanded=next;$("mapPanel").classList.toggle("is-expanded",expanded);if(expanded){$("mapPanel").setAttribute("role","dialog");$("mapPanel").setAttribute("aria-modal","true");$("mapPanel").setAttribute("aria-label","Expanded global trade map");}else{$("mapPanel").removeAttribute("role");$("mapPanel").removeAttribute("aria-modal");$("mapPanel").removeAttribute("aria-label");}document.body.classList.toggle("map-open",expanded);
 $("expandMap").setAttribute("aria-expanded",String(expanded));$("expandMap").title=expanded?"Close expanded map":"Expand map";
 $("expandLabel").textContent=expanded?"Close map":"Expand map";$("expandGlyph").setAttribute("d",expanded?"M6 6l12 12M18 6 6 18":"M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7");
 if(!expanded)window.scrollTo({top:expandedScroll,behavior:"instant"});
 setHover(null);resize();requestAnimationFrame(resize);
 $("expandMap").focus({preventScroll:true});
}
document.addEventListener("keydown",e=>{
 if(!expanded)return;if(e.key==="Escape"){e.preventDefault();toggleExpanded(false);return;}
 if(e.key==="Tab"){const items=[...$("mapPanel").querySelectorAll("button:not([disabled]),input:not([disabled]),canvas[tabindex]")];const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
});
all("[data-view]").forEach(b=>b.onclick=()=>setView(b.dataset.view));
all("[data-dir]").forEach(b=>b.onclick=()=>{if(state.view==="tariff")return;state.dir=b.dataset.dir;render();});
all("[data-lang]").forEach(b=>b.onclick=()=>{state.lang=b.dataset.lang;renderExplanation();});
$("search").addEventListener("input",e=>{state.search=e.target.value;renderControls();});
$("globeBtn").onclick=()=>{if(state.projection==="globe")return;state.projection="globe";fitSelected();state.zoom=1;renderControls();$("mapHelp").textContent=state.projection==="globe"?"Drag to spin · Pinch to zoom":"Drag to pan · Pinch to zoom";scheduleDraw();};
$("flatBtn").onclick=()=>{if(state.projection==="flat")return;state.projection="flat";focusLane();renderControls();$("mapHelp").textContent=state.projection==="globe"?"Drag to spin · Pinch to zoom":"Drag to pan · Pinch to zoom";scheduleDraw();};
$("zoomIn").onclick=()=>zoom(1.35);$("zoomOut").onclick=()=>zoom(1/1.35);
$("zoomRange").addEventListener("input",e=>setZoom(Math.pow(2,Number(e.target.value))));
$("resetMap").onclick=()=>{if(state.projection==="globe"){state.projection="flat";renderControls();$("mapHelp").textContent="Drag to pan · Pinch to zoom";}focusLane();scheduleDraw();};
$("fitLaneBtn").onclick=()=>fitSelected();
$("expandMap").onclick=()=>toggleExpanded();
$("detailLink").onclick=()=>{if(expanded)toggleExpanded(false);$("detailPanel").scrollIntoView({behavior:"smooth",block:"start"});$("detailPanel").focus({preventScroll:true});};
const method=$("methodology");$("sourceBtn").onclick=$("footerSource").onclick=()=>method.showModal();$("closeMethod").onclick=()=>method.close();method.addEventListener("click",e=>{if(e.target===method)method.close();});
const rules=document.createElement("details");
rules.id="extra";rules.innerHTML='<summary>How was this rate set?</summary><div id="rules"></div>';
$("example").after(rules);
rules.append(document.querySelector(".explanation"),$("routeSources"));
const names={auto:"Cars",chips:"Computer chips",apparel:"T-shirts",metals:"Steel",electronics:"Laptops"};
const items={auto:"a gas-powered car",chips:"a shipment of computer chips",apparel:"a shipment of cotton T-shirts",metals:"a roll of steel",electronics:"a laptop"};
const side=document.querySelector(".sidehead");
$("sourceBtn").textContent="Sources";
document.querySelector(".brand div span").textContent="Global business · MRDHQ";
$("industrySection").querySelector("h2").textContent="Choose a product";
document.querySelector(".routetable").insertAdjacentHTML("beforebegin",`
<section id="decision" class="learn">
<p class="eyebrow">03 · YOUR DECISION</p><h2>Would you raise the price?</h2>
<p id="story"></p>
<label for="share">How much of the tariff will you add to the price? <b id="percent"></b></label>
<input id="share" type="range" min="0" max="100" step="5" value="50">
<div class="choices"><button data-share="0">Keep the price</button><button data-share="50">Split it</button><button data-share="100">Add it all</button></div>
<div id="split"><div></div></div>
<div id="outcome" aria-live="polite"></div>
<p id="think"></p>
</section>
<section class="learn" id="check"><p class="eyebrow">QUICK CHECK</p><h2 id="question"></h2><div id="answers"></div><p role="status" id="feedback"></p></section>`);
function simulate(){
 const val=state.amount,rate=provision()?.rate??product().base;
 const duty=Math.round(val*rate)/100,share=+$("share").value;
 const increase=Math.round(duty*share)/100,profit=Math.round(val*20)/100;
 $("story").textContent="You run the U.S. business. Before the tariff, you planned to sell the whole order for "+fmt.format(val+profit)+", leaving "+fmt.format(profit)+" in profit (money left after costs). Assume you sell everything and have no other costs.";
 $("percent").textContent=pct(share);
 $("split").firstElementChild.style.width=share+"%";
 $("split").hidden=!duty;
 all("[data-share]").forEach(b=>setPressed(b,+b.dataset.share===share));
 const left=Math.round((profit-duty+increase)*100)/100;
 $("outcome").innerHTML=`<div>Customers pay extra<strong>${fmt.format(increase)}</strong>New price · ${fmt.format(val+profit+increase)}</div><div>Business covers<strong>${fmt.format(duty-increase)}</strong>${left<0?"Loss":"Profit"} · ${fmt.format(Math.abs(left))}</div>`;
 $("think").textContent=duty?"Discuss with a partner. What might customers do if a competitor keeps its old price?":val?"This example adds $0. Try a car from Germany to see how a tariff changes profit.":"Enter a shipment value above $0 to try a pricing decision.";
}
$("share").oninput=simulate;
all("[data-share]").forEach(b=>b.onclick=()=>{$("share").value=b.dataset.share;simulate()});
function question(){
 const trade=state.view==="trade",rate=provision()?.rate??product().base;
 const q=trade?["A U.S. company sells goods to another country. What is that called?",["An import","An export","A tariff"],1,"An export leaves the U.S. An import comes in."]:["Who pays the tariff to the U.S. government in this example?",["The foreign government","The shopper at checkout","The U.S. business bringing in the goods"],2,"The importer pays first. Its pricing decision determines how much customers pay later."];
 const math=["What tariff would the example rate of "+pct(rate)+" add to a $200 order?",[fmt.format(rate||10),fmt.format(rate*2),fmt.format(200+rate*2)],1,"Multiply $200 by "+pct(rate)+". The tariff alone is "+fmt.format(rate*2)+"."];
 function ask(a){
 $("question").textContent=a[0];$("feedback").textContent="";
 $("answers").replaceChildren();
 a[1].forEach((s,j)=>{const b=document.createElement("button");b.textContent=s;b.onclick=()=>{
 if(j!==a[2]){$("feedback").textContent=a===math?"Try again. $200 is twice $100. Find just the tax.":trade?"Try again. Think about which way the goods travel.":"Try again. Who brings the goods across the border?";return}
 b.classList.add("active");$("feedback").textContent="Correct! "+a[3];
 all("#answers button").forEach(el=>el.disabled=true);
 if(!trade&&a===q){const next=document.createElement("button");next.textContent="Try the math →";next.onclick=()=>ask(math);$("answers").append(next);}
 };$("answers").append(b)});
 }
 ask(q)
}
function lesson(){
 const t=state.view==="tariff",p=P[state.country],incoming=t||state.dir==="imports";
 side.innerHTML=t?'<p class="eyebrow">01 · EXPLORE</p><h1>What is a tariff?</h1><p>A tariff is a tax on goods brought into a country. Those goods are called imports.</p>':'<p class="eyebrow">TRADE BASICS</p><h1>Which way?</h1><p>Imports come into the U.S. Exports leave the U.S. Here, B means billion dollars.</p>';
 $("hubSub").textContent=t?"Buying from abroad":"Buying and selling";
 $("mapEyebrow").textContent=t?"01 · FOLLOW AN IMPORT":"ALL GOODS · OCTOBER 2026";
 $("mapTitle").textContent=incoming?p.name+" → United States":"United States → "+p.name;
 $("mapSub").textContent=t?"A U.S. business buys "+items[state.industry]+" from "+p.name+". Pick another line to compare.":(incoming?"Imports are goods the U.S. buys.":"Exports are goods the U.S. sells.")+" Select a line to see the dollar value.";
 $("mapSelected").textContent=$("mapTitle").textContent;
 $("mapFootnote").textContent="Lines show trade partners. Routes are illustrative.";
 $("mapKey1").innerHTML="<i></i> "+(incoming?"Into the U.S.":"Out of the U.S.");
 $("detailLink").textContent=t?"See the math ↓":"See trade totals ↓";
 $("decision").hidden=!t;
 $("rules").hidden=!t;
 $("extra").querySelector("summary").textContent=t?"Tariff rules & sources":"Trade details & sources";
 $("detailPanel").classList.toggle("student",t);
 document.querySelector(".detail-top .eyebrow").textContent=t?"02 · DO THE MATH":"TRADE TOTALS";
 if(!t)$("example").insertAdjacentHTML("beforeend","<p class=\"caution\">B means billion dollars. These totals include all goods traded that month.</p>");
 if(t){
 $("detailStatus").textContent="EXAMPLE";
 $("routeDetail").innerHTML='<div class="learnRate"><strong>'+formatPartner(p)+'</strong><p id="hundred"></p></div>';
 $("hundred").textContent="For every $100 of goods, the U.S. importer (the buyer) pays "+fmt.format(provision()?.rate??product().base)+" to the U.S. government in this example.";
 $("example").querySelector("h3").textContent="Try a different order";
 $("example").querySelector("label").textContent="Order value before the tax";
 $("amount").setAttribute("aria-label","Order value before tax in dollars");
 $("compareTitle").textContent=names[state.industry]+" · same order value";
 $("tablePeriod").textContent="Example rates";
 simulate();
 }
 question();
}

const narrow=matchMedia("(max-width:900px)");
function arrangeSteps(){
 if(narrow.matches)$("mapPanel").after($("detailPanel"));
 else document.querySelector(".map-area").after($("detailPanel"));
}
narrow.addEventListener("change",arrangeSteps);
arrangeSteps();
focusLane();render();resize();
})();
