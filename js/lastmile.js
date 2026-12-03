/* Last Mile demo: destination-matched walking/cycling groups. No location tracking or network writes. */
const LAST_MILE_GROUPS=[
  {id:"waterloo-walk-a",mode:"walk",destination:"Waterloo",title:"Waterloo & South Bank",meet:"Campus main entrance · public meetup",leaves:"in 8 min",people:2,capacity:4},
  {id:"waterloo-walk-b",mode:"walk",destination:"Waterloo",title:"Waterloo via Holborn",meet:"Campus main entrance · public meetup",leaves:"in 19 min",people:1,capacity:4},
  {id:"waterloo-cycle",mode:"cycle",destination:"Waterloo",title:"Cycle towards Waterloo",meet:"Campus bike racks · public meetup",leaves:"in 12 min",people:2,capacity:4},
  {id:"shoreditch-walk",mode:"walk",destination:"Shoreditch",title:"Shoreditch together",meet:"Campus main entrance · public meetup",leaves:"in 11 min",people:2,capacity:4},
  {id:"shoreditch-cycle",mode:"cycle",destination:"Shoreditch",title:"Ride towards Shoreditch",meet:"Campus bike racks · public meetup",leaves:"in 7 min",people:3,capacity:5},
  {id:"kings-cross-walk",mode:"walk",destination:"King’s Cross",title:"King’s Cross & Angel",meet:"Campus main entrance · public meetup",leaves:"in 14 min",people:2,capacity:4},
  {id:"kings-cross-cycle",mode:"cycle",destination:"King’s Cross",title:"Cycle towards King’s Cross",meet:"Campus bike racks · public meetup",leaves:"in 16 min",people:1,capacity:4},
  {id:"canary-wharf-walk",mode:"walk",destination:"Canary Wharf",title:"Canary Wharf group walk",meet:"Campus main entrance · public meetup",leaves:"in 22 min",people:2,capacity:4},
  {id:"canary-wharf-cycle",mode:"cycle",destination:"Canary Wharf",title:"Ride towards Canary Wharf",meet:"Campus bike racks · public meetup",leaves:"in 18 min",people:2,capacity:5}
];
let lastMileMode="walk",lastMileModeChosen=false,lastMileJoined=new Set();
try{lastMileJoined=new Set(JSON.parse(localStorage.getItem("lastmile_joined_v1")||"[]"))}catch(e){}
function lmNormalize(s){return(s||"").trim().toLowerCase().replace(/[’']/g,"").replace(/\s+/g," ")}
function renderLastMile(){
  if(!lastMileModeChosen&&typeof rec!=="undefined")lastMileMode=rec===0?"cycle":"walk";
  const dest=($("to").value||"").trim()||"your destination";
  $("lm-destination").textContent=dest;
  document.querySelectorAll("[data-lm-mode]").forEach(b=>b.classList.toggle("active",b.dataset.lmMode===lastMileMode));
  const query=lmNormalize(dest);
  const groups=LAST_MILE_GROUPS.filter(g=>g.mode===lastMileMode&&(!query||lmNormalize(g.destination).includes(query)||query.includes(lmNormalize(g.destination))));
  $("lm-groups").innerHTML=groups.map(g=>{
    const joined=lastMileJoined.has(g.id);
    return `<article class="lm-group"><div class="lm-group-top"><div class="lm-group-title">${g.title}</div><span class="lm-demo-tag">Sample</span></div><div class="lm-group-meta">${g.people} going · ${g.capacity-g.people} spots left · leaves ${g.leaves}<br>Meet at ${g.meet}</div><button type="button" class="lm-join ${joined?"joined":""}" data-join-group="${g.id}" aria-pressed="${joined}">${joined?"Joined ✓":"Join group"}</button></article>`;
  }).join("");
  $("lm-status").textContent=groups.length?(`Showing ${groups.length} sample ${lastMileMode==="walk"?"walking":"cycling"} group${groups.length===1?"":"s"} towards ${dest}.`):`No sample ${lastMileMode==="walk"?"walking":"cycling"} groups for “${dest}”. Try Waterloo, Shoreditch, King’s Cross or Canary Wharf.`;
}
document.querySelectorAll("[data-lm-mode]").forEach(b=>b.addEventListener("click",()=>{lastMileMode=b.dataset.lmMode;lastMileModeChosen=true;renderLastMile()}));
$("lm-find").addEventListener("click",renderLastMile);
$("lm-groups").addEventListener("click",ev=>{
  const b=ev.target.closest("[data-join-group]");if(!b)return;
  const id=b.dataset.joinGroup;
  if(lastMileJoined.has(id))lastMileJoined.delete(id);else lastMileJoined.add(id);
  try{localStorage.setItem("lastmile_joined_v1",JSON.stringify([...lastMileJoined]))}catch(e){}
  renderLastMile();
  $("lm-status").textContent=lastMileJoined.has(id)?"Joined the sample group. This demo does not send an invite or message.":"Left the sample group.";
});
