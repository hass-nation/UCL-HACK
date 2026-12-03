/* Constants, priors and shared helpers */
const ARMS=["bike","tube","bus"],NAME={bike:"Ride a Bike",tube:"Take the Tube",bus:"Take the Bus"},ICON={bike:"🚲",tube:"🚇",bus:"🚌"},SHORT={bike:"Bike",tube:"Tube",bus:"Bus"};
const FEAT=["bias","rain","wind","tube","dist","cold"];
const PRIOR=[[2.0,-4,-2,1.8,-1.0,-0.6],[0.3,1.5,0.8,-4,0.5,0.3],[-0.4,0.8,0.3,1.5,0.2,0.2]];
const KEY="getsetgo_W_v1",LR=0.5;
const PLACES={"shoreditch":[51.5246,-0.0780],"king’s cross":[51.5309,-0.1233],"kings cross":[51.5309,-0.1233],"canary wharf":[51.5054,-0.0235],"waterloo":[51.5031,-0.1132],"soho":[51.5136,-0.1318],"south kensington":[51.4941,-0.1738],"clapham":[51.4620,-0.1380]};
const PRESETS=["Shoreditch","King’s Cross","Canary Wharf","Waterloo","Soho","South Kensington","Clapham"];
const FALLBACK={temp:14,rain:0.2,windKmh:14,tube:0.5*0,real:false};
const SCEN={live:null,storm:{temp:11,rain:6.5,windKmh:28*1.609,tube:0},strike:{temp:15,rain:0,windKmh:9,tube:1}};
const $=id=>document.getElementById(id);
