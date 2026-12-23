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
function setView(view){state.view=view; if(view==="tariff")state.dir="imports"; if(!eligible().some(p=>p.id===state.country))state.country=eligible()[0].id;state.search="";state.amount=product().amount;focusLane();render();}
function chooseIndustry(id){state.industry=id;state.country=product().partners.includes(state.country)?state.country:product().partners[0];state.amount=product().amount;state.search="";focusLane();render();}
function chooseCountry(id,focus=true){if(!eligible().some(p=>p.id===id))return;state.country=id;if(!(P[id].name+" "+P[id].short).toLowerCase().includes(state.search.toLowerCase().trim()))state.search="";if(focus&&state.projection==="globe")focusLane();render();}
function renderControls(){
 all("[data-view]").forEach(b=>setPressed(b,b.dataset.view===state.view));
 all("[data-dir]").forEach(b=>{setPressed(b,b.dataset.dir===state.dir);b.disabled=state.view==="tariff"&&b.dataset.dir==="exports";b.title=b.disabled?"US import tariffs only; use Trade flows for exports":""});
 $("industrySection").hidden=state.view==="trade";$("directionSection").hidden=state.view==="tariff";$("hubSub").textContent=state.view==="tariff"?"U.S. import duty perspective":"Two-way merchandise trade";
 $("industries").innerHTML=D.industries.map(i=>'<button class="industry '+(i.id===state.industry?"active":"")+'" aria-pressed="'+(i.id===state.industry)+'" data-industry="'+i.id+'">'+icon(i.icon)+'<span>'+i.name+'</span><span class="num">'+i.partners.length+'</span></button>').join("");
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
 $("legendLabel").textContent=tariff?"Tariff snapshot":"Selected country";
 $("mapFooterStat").textContent=tariff?(provision()?pct(provision().rate)+" · identified provisions":pct(product().base)+" · general base only"):bn(P[state.country][state.dir])+" · Oct 2026";
 $("mapFootnote").textContent=tariff?"U.S.-centered links compare import duties on goods from each partner; not shipping routes.":"Conceptual country-to-country routes, not actual shipments.";
 $("mapHelp").textContent=state.projection==="globe"?"Drag to rotate · Scroll to zoom · Select a lane":"Drag to pan · Scroll to zoom · Select a lane";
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
 let html=endpoints(p);
 if(tariff){
  const rate=rule?.rate??i.base;
  html+='<div class="productline"><h2>'+i.product+'</h2><p>HTS '+i.code+' · '+p.name+' origin</p></div><div class="ratehero"><div><div class="value">'+pct(rate)+'</div><div class="sub">'+(rule?(rule.kind==="exempt"?"Base + documented exemption":"Base + identified provisions"):"Ordinary general duty only")+'</div></div><div class="chip">'+(rule?rule.program:"HTS · Column 1 General")+'</div></div><div class="ratebreak">'+row("General base duty",pct(i.base))+(rule?.layers?rule.layers.map(l=>row(l.label,pct(l.rate))).join(""):row(rule?(rule.kind==="exempt"?"Section 301 · product exemption":rule.kind==="additional232"?"Additional Section 232":"Additional Section 301"):"Other duty measures",rule?pct(rule.additional):"Not calculated"))+row("Rate represented",pct(rate),"total")+'</div>';
  if(i.roles?.[p.id])html+='<div class="lane-context"><h3>Why this partner?</h3><p>'+i.roles[p.id]+'</p></div>';
  if(rule?.assumption)html+='<p class="note">'+rule.assumption+'</p>';
  else if(i.prefer?.includes(p.id))html+='<p class="note">A qualifying trade-agreement preference may change the base rate. No preference assumed in this example.</p>';
  if(!rule)html+='<p class="note">Not an all-in rate. Country-specific duties, exclusions and other measures have not been calculated.</p>';
  else html+='<p class="note">Only the listed provisions are included. Other duties and fees may apply.'+'</p>';
  $("routeDetail").innerHTML=html;
  $("example").hidden=false;
  $("example").innerHTML='<h3>Shipment cost example</h3><label class="amountlabel" for="amount">Customs value</label><div class="amount"><span>$</span><input id="amount" type="number" min="0" max="100000000" step="any" value="'+state.amount+'" aria-label="Customs value in dollars"><span>USD</span></div><div id="calculation"></div>';
  $("amount").addEventListener("input",e=>{let val=Number(e.target.value);state.amount=Math.max(0,Math.min(100000000,Number.isFinite(val)?val:0));updateCalc();renderExplanation();});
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
 const rate=provision()?.rate??product().base, amount=state.amount,duty=amount*rate/100,subtotal=amount+duty,div=100*amount/(subtotal||1);
 $("calculation").innerHTML='<div class="costbar" role="img" aria-label="Customs value plus illustrated duty"><div style="width:'+div+'%"></div><div class="duty" style="width:'+(100-div)+'%"></div></div><div class="costlegend"><span>Goods value</span><span>Illustrated duty · '+pct(rate)+'</span></div><div class="calcrows">'+row("Illustrated duty",fmt.format(duty))+row("Value + illustrated duty",fmt.format(subtotal))+'</div>';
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
 $("thead").innerHTML=tar?"<tr><th>Origin</th><th>Base</th><th>Identified measure</th><th>Shown rate</th></tr>":"<tr><th>Partner</th><th>US imports</th><th>US exports</th><th>Jan–Oct total</th></tr>";
 $("tbody").innerHTML=eligible().map(p=>{const r=provision(p.id);
 return '<tr class="'+(state.country===p.id?"selected":"")+'"><td><button data-row="'+p.id+'">'+p.name+'</button></td>'+(tar?'<td>'+pct(product().base)+'</td><td>'+(r?(r.tableLabel??(r.kind==="exempt"?"§301 exempt":(r.kind==="additional232"?"§232 +":"§301 +")+pct(r.additional))):'<span class="smalltag">Not calculated</span>')+'</td><td>'+pct(r?.rate??product().base)+(r?"":" base")+'</td>':'<td>'+bn(p.imports)+'</td><td>'+bn(p.exports)+'</td><td>'+bn(p.ytd)+'</td>')+'</tr>';}).join("");
 all("[data-row]").forEach(b=>b.onclick=()=>chooseCountry(b.dataset.row));
}
function render(){renderControls();renderMapText();renderDetail();renderTable();scheduleDraw();}

// Local geographic renderer: orthographic globe and wrap-aware flat map, no third-party runtime or API.
const canvas=$("map"),ctx=canvas.getContext("2d"),rad=Math.PI/180,deg=180/Math.PI,TAU=2*Math.PI;
let W=0,H=0,ratio=1,frame=null,hit=[],drag=null;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), wrap=x=>((x+180)%360+360)%360-180;
const vec=([lng,lat])=>{let l=lng*rad,b=lat*rad;return [Math.cos(b)*Math.cos(l),Math.cos(b)*Math.sin(l),Math.sin(b)]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], norm=v=>{let d=Math.hypot(...v)||1;return v.map(x=>x/d)}, mix=(a,b,t)=>a.map((x,j)=>x*(1-t)+b[j]*t);
const lonlat=v=>[Math.atan2(v[1],v[0])*deg,Math.asin(clamp(v[2],-1,1))*deg];
function slerp(a,b,t){const ang=Math.acos(clamp(dot(a,b),-1,1));if(ang<1e-6)return a;const k=Math.sin(ang);if(Math.abs(k)<1e-6)return norm(mix(a,b,t));return a.map((x,j)=>(x*Math.sin((1-t)*ang)+b[j]*Math.sin(t*ang))/k)}
const geometry=G.map(f=>({id:f.id,name:f.name,polys:(f.t==="P"?[f.g]:f.g).map(poly=>poly.map(ring=>({coords:ring,vecs:ring.map(vec)})))}));
const routes=Object.fromEntries(D.partners.map(p=>{let a=vec(p.ll),b=vec(D.us.ll);return[p.id,Array.from({length:81},(_,j)=>slerp(a,b,j/80))]}));
function focusLane(){state.zoom=1;if(state.projection==="flat"){state.lon=D.us.ll[0];state.lat=16;return;}let p=P[state.country],ll=lonlat(slerp(vec(p.ll),vec(D.us.ll),.5));state.lon=ll[0];state.lat=clamp(ll[1]-4,-60,65);}
function scheduleDraw(){if(frame!==null)return;frame=requestAnimationFrame(()=>{frame=null;draw();});}
function resize(){const b=canvas.getBoundingClientRect();W=b.width;H=b.height;ratio=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);scheduleDraw();}
new ResizeObserver(resize).observe(canvas);
function projParams(){
 const globe=state.projection==="globe";const R=Math.min(W*.46,(H-85)*.5)*state.zoom;
 const lon=state.lon*rad,lat=state.lat*rad;
 return {globe,R,CX:W/2,CY:H/2+5,front:vec([state.lon,state.lat]),east:[-Math.sin(lon),Math.cos(lon),0],north:[-Math.sin(lat)*Math.cos(lon),-Math.sin(lat)*Math.sin(lon),Math.cos(lat)],scale:Math.min(W/380,(H-56)/196)*state.zoom};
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
function draw(){
 if(!W||!H)return;
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);hit=[];
 const m=projParams(),tar=state.view==="tariff",partners=eligible(),selected=P[state.country];
 ctx.save();
 if(m.globe){ctx.beginPath();ctx.arc(m.CX,m.CY,m.R,0,TAU);ctx.fillStyle="#101f2d";ctx.fill();ctx.strokeStyle="#40616e";ctx.lineWidth=1;ctx.stroke();ctx.clip();}
 else{ctx.fillStyle="#10212e";ctx.fillRect(0,0,W,H);}
 ctx.strokeStyle="#2a4151";ctx.lineWidth=.5;
 for(let lat=-75;lat<=75;lat+=15){let vs=[];for(let lon=-180;lon<=180;lon+=3)vs.push(vec([lon,lat]));drawCurve(vs,m);}
 for(let lon=-180;lon<180;lon+=30){let vs=[];for(let lat=-90;lat<=90;lat+=3)vs.push(vec([lon,lat]));drawCurve(vs,m);}
 const activeIds=new Set(partners.map(p=>p.id));
 for(const f of geometry){let highlight=f.id===state.country||f.id==="USA";ctx.beginPath();let any=false;for(const poly of f.polys)for(const ring of poly)any=(m.globe?globeRing(ring,m):flatRing(ring,m))||any;if(!any)continue;
 ctx.fillStyle=highlight?(f.id==="USA"?"#2b6468":"#38636a"):activeIds.has(f.id)?"#233f4c":"#20343f";ctx.fill("evenodd");ctx.strokeStyle=highlight?"#6b9c9c":"#38505b";ctx.lineWidth=highlight?.8:.45;ctx.stroke();
 }ctx.restore();
 if(m.globe){ctx.beginPath();ctx.arc(m.CX,m.CY,m.R,0,TAU);ctx.strokeStyle="#55747e";ctx.lineWidth=.8;ctx.stroke();}
 const routeOrder=[...partners.filter(p=>p.id!==state.country),selected];
 for(const p of routeOrder){let isSel=p.id===state.country,rule=provision(p.id),pts=routes[p.id],pieces=[],last=null,width=tar?(isSel?2.6:rule?1.8:1):(isSel?3:1+Math.sqrt(p[state.dir]/67)*3);
 ctx.beginPath();const start=projected(vec(p.ll),m),end=projected(vec(D.us.ll),m),dx=end[0]-start[0],dy=end[1]-start[1],bend=Math.min(105,Math.hypot(dx,dy)*.24)+(partners.indexOf(p)%4)*5;for(let k=0;k<pts.length;k++){let v=pts[k],t=k/(pts.length-1),q=m.globe?projected(v,m,1+.10*Math.sin(Math.PI*t)):[start[0]+dx*t,start[1]+dy*t-Math.sin(Math.PI*t)*bend,1];if(q[2]<0){last=null;continue;}if(!last||(!m.globe&&Math.abs(q[0]-last[0])>180*m.scale))ctx.moveTo(q[0],q[1]);else{ctx.lineTo(q[0],q[1]);pieces.push([last,q]);}last=q;}
 ctx.strokeStyle=isSel?"#f0bf77":tar&&rule?"#83cbba":"#77a7b7";ctx.globalAlpha=isSel?1:.58;ctx.lineWidth=width;ctx.setLineDash(tar&&!rule?[5,5]:[]);ctx.lineCap="round";
 if(isSel){ctx.shadowColor="#edb76888";ctx.shadowBlur=6;}ctx.stroke();ctx.shadowBlur=0;ctx.setLineDash([]);ctx.globalAlpha=1;hit.push({id:p.id,pieces});
 if(!tar&&pieces.length>4){const j=Math.floor(pieces.length*.58),[a,b]=pieces[j],angle=Math.atan2(b[1]-a[1],b[0]-a[0])+(state.dir==="exports"?Math.PI:0);let x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-3,-3.5);ctx.lineTo(-1,0);ctx.lineTo(-3,3.5);ctx.closePath();ctx.fillStyle=isSel?"#f0bf77":"#83aeba";ctx.fill();ctx.restore();}
 }
 let labels=[];let points=[{...D.us,central:true},selected,...partners.filter(p=>p.id!==state.country)];
 for(const p of points){let q=projected(vec(p.ll),m);if(q[2]<.015)continue;let sel=p.id===state.country,central=p.central;let c=sel?"#f0bf77":central?"#70d6c4":"#abc3cb";
 if(q[0]<8||q[1]<15||q[0]>W-8||q[1]>H-12)continue;ctx.beginPath();ctx.arc(q[0],q[1],sel||central?8:5,0,TAU);ctx.fillStyle=sel?"#ebba7528":central?"#70d6c428":"#91afba20";ctx.fill();ctx.beginPath();ctx.arc(q[0],q[1],sel||central?3.7:2.7,0,TAU);ctx.fillStyle=c;ctx.fill();
 if(!central)hit.push({id:p.id,point:q});
 let name=central?"United States":(sel||W>=650?p.name:p.short),value=central?"":(sel?(tar?formatPartner(p):bn(p[state.dir])):"");
 let txt=name+(value?"  "+value:"");ctx.font=(sel||central?"600 ":"500 ")+(W<475?11:12)+"px system-ui";let tw=ctx.measureText(txt).width,tx=q[0]+10,ty=q[1]-7;if(tx+tw>W-8)tx=q[0]-tw-10;if(ty<18)ty=q[1]+17;
 let box={x:tx-3,y:ty-12,w:tw+6,h:17};let overlap=labels.some(l=>box.x<l.x+l.w&&box.x+box.w>l.x&&box.y<l.y+l.h&&box.y+box.h>l.y);
 if(overlap&&!sel&&!central)continue;if(overlap){ty=q[1]+19;box.y=ty-12;}
 labels.push(box);ctx.fillStyle="#0b1721dc";ctx.fillRect(box.x,box.y,box.w,box.h);ctx.fillStyle=c;ctx.fillText(txt,tx,ty);
 }
}
function distance(x,y,a,b){const vx=b[0]-a[0],vy=b[1]-a[1],t=clamp(((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy||1),0,1);return Math.hypot(x-a[0]-t*vx,y-a[1]-t*vy);}
function findHit(x,y){let best=null,min=12;for(const h of hit){if(h.point){const d=Math.hypot(h.point[0]-x,h.point[1]-y);if(d<min){best=h.id;min=d;}}else for(const [a,b] of h.pieces){let d=distance(x,y,a,b);if(d<min){best=h.id;min=d;}}}return best;}
function xy(e){const b=canvas.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top];}
canvas.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,lon:state.lon,lat:state.lat,moved:false};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener("pointermove",e=>{if(drag){let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>4)drag.moved=true;if(drag.moved){state.lon=wrap(drag.lon-dx/(state.projection==="globe"?1.9:projParams().scale));state.lat=clamp(drag.lat+dy/(state.projection==="globe"?1.9:projParams().scale),-75,75);scheduleDraw();}return;}const id=findHit(...xy(e));canvas.style.cursor=id?"pointer":"grab";$("mapStatus").textContent=id?P[id].name+" · "+formatPartner(P[id]):"";});
canvas.addEventListener("pointerup",e=>{if(drag&&!drag.moved){const id=findHit(...xy(e));if(id)chooseCountry(id,false);}drag=null;});
canvas.addEventListener("pointercancel",()=>{drag=null;});canvas.addEventListener("pointerleave",()=>{$("mapStatus").textContent="";});
function zoom(d){state.zoom=clamp(state.zoom*d,.65,2.5);scheduleDraw();}
canvas.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001));},{passive:false});
all("[data-view]").forEach(b=>b.onclick=()=>setView(b.dataset.view));
all("[data-dir]").forEach(b=>b.onclick=()=>{if(state.view==="tariff")return;state.dir=b.dataset.dir;render();});
all("[data-lang]").forEach(b=>b.onclick=()=>{state.lang=b.dataset.lang;renderExplanation();});
$("search").addEventListener("input",e=>{state.search=e.target.value;renderControls();});
$("globeBtn").onclick=()=>{state.projection="globe";focusLane();renderControls();renderMapText();scheduleDraw();};
$("flatBtn").onclick=()=>{state.projection="flat";focusLane();renderControls();renderMapText();scheduleDraw();};
$("zoomIn").onclick=()=>zoom(1.2);$("zoomOut").onclick=()=>zoom(1/1.2);$("resetMap").onclick=()=>{focusLane();scheduleDraw();};
const method=$("methodology");$("sourceBtn").onclick=$("footerSource").onclick=()=>method.showModal();$("closeMethod").onclick=()=>method.close();method.addEventListener("click",e=>{if(e.target===method)method.close();});
focusLane();render();resize();
})();
