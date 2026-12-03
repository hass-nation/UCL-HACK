/* geo */
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function coord(n){const k=n.trim().toLowerCase();if(PLACES[k])return PLACES[k];const h=hash(k||"x");return[51.5072+((h%1000)/1000-.5)*.14,-0.1276+(((h>>10)%1000)/1000-.5)*.2]}
function km(a,b){const R=6371,r=x=>x*Math.PI/180,dl=r(b[0]-a[0]),dn=r(b[1]-a[1]);const h=Math.sin(dl/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(dn/2)**2;return Math.max(1,2*R*Math.asin(Math.sqrt(h))*1.3)}
