/* State, rendering and event wiring */
let W=load(),scene="live",env={...FALLBACK},live=null,active="to",ctx=null,rec=null;

/* clock */
function tick(){const d=new Date();$("time").textContent=d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/London"});$("date").textContent=d.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",timeZone:"Europe/London"})}
setInterval(tick,1000);tick();

/* render */
function render(){
  const e=env,A=coord($("from").value),B=coord($("to").value),d=km(A,B);
  const x=ctxVec(e,d),p=softmax(x);let best=0;p.forEach((v,i)=>{if(v>p[best])best=i});
  ctx={x,e,d};rec=best;const arm=ARMS[best];
  const mph=Math.round(e.windKmh/1.609);
  $("pill").innerHTML=`<span>${e.rain>1?"🌧️":e.windKmh>35?"💨":e.temp<8?"🥶":e.rain>0.1?"🌦️":"⛅"} ${Math.round(e.temp)}°C</span><span>💧 ${e.rain.toFixed(1)} mm</span><span>💨 ${mph} mph</span>`;
  $("src").textContent=scene==="live"?(e.real?"LIVE · OPEN-METEO + TFL"+(e.via?" · VIA SERVER":"")+(e.stale?" · CACHED":""):"OFFLINE FALLBACK DATA"+(e.wOk?" · WEATHER LIVE":e.tOk?" · TFL LIVE":"")):"DEMO SCENARIO · TUBE DISRUPTION "+Math.round(e.tube*100)+"%";
  $("ic").textContent=ICON[arm];$("mn").textContent=NAME[arm];
  $("dur").textContent=`~${mins(arm,d,e)} min · ${d.toFixed(1)} km`;
  $("conf").textContent=`${Math.round(p[best]*100)}% confident`;
  $("why").textContent=reasonFor(best,x,e);
  const alts=ARMS.map((a,i)=>i).filter(i=>i!==best);
  $("fb").innerHTML=`<button class="ok" data-a="ok">👍 Take it</button>`+alts.map(i=>`<button data-a="${i}">Prefer: ${SHORT[ARMS[i]]}</button>`).join("");
  $("ml").innerHTML=`<div style="color:var(--mut);margin-bottom:4px">P(a | x) — softmax policy</div>`+
   ARMS.map((a,i)=>`<div class="bar"><span>${ICON[a]} ${SHORT[a]}</span><div class="track"><div class="fill" style="width:${(p[i]*100).toFixed(1)}%"></div></div><span>${(p[i]*100).toFixed(1)}%</span></div>`).join("")+
   `<table class="wt"><tr><th>W</th>${["bias","rain","wind","tube","dist","cold"].map(f=>`<th>${f}</th>`).join("")}</tr>`+
   ARMS.map((a,k)=>`<tr><td>${SHORT[a]}</td>${W[k].map(v=>`<td class="${v>.05?"pos":v<-.05?"neg":""}">${v.toFixed(2)}</td>`).join("")}</tr>`).join("")+
   `<tr><td>x</td>${x.map(v=>`<td>${v.toFixed(2)}</td>`).join("")}</tr></table><button class="reset" id="reset">Reset to priors</button>`;
  renderLastMile();
}
function flash(t){$("flash").textContent=t;setTimeout(()=>{if($("flash").textContent===t)$("flash").textContent=""},2200)}

/* events */
$("fb").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b||!ctx)return;
  if(b.dataset.a==="ok"){learn(ctx.x,rec,1);flash("Learned: "+SHORT[ARMS[rec]]+" reinforced ✓")}
  else{const i=+b.dataset.a;learn(ctx.x,rec,-1);learn(ctx.x,i,1);flash("Learned: you prefer "+SHORT[ARMS[i]]+" here ✓")}
  render()});
$("ml").addEventListener("click",ev=>{if(ev.target.id==="reset"){W=PRIOR.map(r=>r.slice());save();flash("Weights reset");render()}});
$("tg").onclick=()=>{const o=$("ml").classList.toggle("open");$("tg").textContent="ML Weights "+(o?"▴":"▾")};
$("swap").onclick=()=>{const f=$("from").value;$("from").value=$("to").value;$("to").value=f;render()};
$("from").onfocus=()=>active="from";$("to").onfocus=()=>active="to";
["from","to"].forEach(i=>{$(i).addEventListener("input",render);$(i).addEventListener("change",render)});
$("pl").innerHTML=PRESETS.map(p=>`<option value="${p}">`).join("");
$("chips").innerHTML=PRESETS.map(p=>`<button class="chip">${p}</button>`).join("");
$("chips").onclick=ev=>{const c=ev.target.closest(".chip");if(!c)return;$(active).value=c.textContent;active=active==="from"?"to":"from";render()};
$("demo").onclick=async ev=>{const b=ev.target.closest("button");if(!b)return;
  document.querySelectorAll(".demo button").forEach(x=>x.classList.toggle("on",x===b));scene=b.dataset.s;
  if(scene==="live"){env=live||{...FALLBACK};render();if(!live){live=await fetchLive();if(scene==="live"){env=live;render()}}}
  else{env={...SCEN[scene],real:true};render()}};

env={...FALLBACK};render();
fetchLive().then(r=>{live=r;if(scene==="live"){env=r;render()}});
