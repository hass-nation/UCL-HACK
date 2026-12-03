/* data */
async function getJSON(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),5000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(t)}}
async function fetchDirect(){
  const out={...FALLBACK};let wOk=false,tOk=false;
  try{const w=await getJSON("https://api.open-meteo.com/v1/forecast?latitude=51.5072&longitude=-0.1276&current=temperature_2m,precipitation,wind_speed_10m");
    out.temp=w.current.temperature_2m;out.rain=w.current.precipitation;out.windKmh=w.current.wind_speed_10m;wOk=true}catch(e){}
  try{const t=await getJSON("https://api.tfl.gov.uk/Line/Mode/tube,elizabeth-line,bus/Status");
    const sc=t.filter(l=>l.modeName!=="bus").map(l=>{const s=Math.min(...l.lineStatuses.map(x=>x.statusSeverity));return [10,13,14,18,19].includes(s)?0:[1,2,3,6,16].includes(s)?1:s===20?null:0.5});
    if(sc.length){out.tube=sc.reduce((a,b)=>a+b,0)/sc.length;tOk=true}}catch(e){}
  out.real=wOk&&tOk;out.partial=wOk||tOk;out.wOk=wOk;out.tOk=tOk;return out;
}

/* Prefer the Python backend (/api/context); fall back to calling the APIs directly from the browser */
async function fetchLive(){
  try{const r=await getJSON("/api/context");if(r&&r.real)return r;
    const d=await fetchDirect();if(d.real||!r)return d;return r}catch(e){return fetchDirect()}
}
