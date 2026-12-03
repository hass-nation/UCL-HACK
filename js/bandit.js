/* Contextual bandit: softmax linear policy, online SGD (REINFORCE) */
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.length===3&&s[0].length===6)return s}catch(e){}return PRIOR.map(r=>r.slice())}
function save(){try{localStorage.setItem(KEY,JSON.stringify(W))}catch(e){}}

/* ML */
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
function ctxVec(e,d){return[1,clamp(e.rain/8),clamp(e.windKmh/50),e.tube,clamp(d/12),clamp((10-e.temp)/10)]}
function softmax(x){const z=W.map(w=>w.reduce((s,v,i)=>s+v*x[i],0)),m=Math.max(...z),ex=z.map(v=>Math.exp(v-m)),s=ex.reduce((a,b)=>a+b,0);return ex.map(v=>v/s)}
function learn(x,arm,r){const p=softmax(x);for(let k=0;k<3;k++){const g=r*((k===arm?1:0)-p[k]);for(let i=0;i<6;i++)W[k][i]+=LR*g*x[i]}save()}
