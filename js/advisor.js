/* Journey time estimates and human-readable reasons */
function mins(arm,d,e){const rain=clamp(e.rain/8);
  if(arm==="bike")return Math.round(d/15*60*(1+.15*clamp(e.windKmh/50))+2);
  if(arm==="tube")return Math.round(d/28*60*(1+1.4*e.tube)+8+e.tube*12);
  return Math.round(d/14*60*(1+.2*rain+.4*e.tube*0)+6+(e.tube>.4?0:3))}

function reasonFor(arm,x,e){
  const mm=e.rain.toFixed(1),mph=Math.round(e.windKmh/1.609),td=Math.round(e.tube*100);
  if(arm===0){if(x[3]>.4)return`Tube disruption is at ${td}% and it’s dry (${mm} mm), so cycling beats waiting on a platform.`;
    return`Dry and calm at ${Math.round(e.temp)}°C with ${mph} mph wind, so cycling is the quickest door to door.`}
  if(arm===1){if(x[1]>.3||x[2]>.5)return`${mm} mm of rain and ${mph} mph wind make riding miserable, and the Tube is ${x[3]<.25?"running well":"coping"}.`;
    return`Service is ${x[3]<.25?"good":"patchy"} and the trip is long enough that the Tube is the most reliable bet.`}
  if(x[3]>.4)return`Tube disruption is at ${td}% and it’s wet or windy, so the bus is the steadier fallback.`;
  return`The bus balances ${mm} mm of rain and ${mph} mph wind against current delays for this trip.`}
