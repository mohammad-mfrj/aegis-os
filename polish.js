(()=>{
"use strict";
const $=id=>document.getElementById(id), all=(s,r=document)=>Array.from(r.querySelectorAll(s));
const put=(id,v)=>{const e=$(id);if(e)e.textContent=String(v)};
const number=id=>parseFloat(($(id)?.textContent||"0").replace(/,/g,""))||0;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const metricConfig=[["blue","totalEventsValue","#37a3ff"],["red","threatsDetectedValue","#ff4c6a"],["amber","riskScoreAvgValue","#ff9b16"],["green","responsesExecutedValue","#27db7c"],["neon","healthScoreValue","#42ff87"],["purple","aiConfidenceValue","#b05cff"]];
const waveStates=metricConfig.map(([name,id,color],i)=>{
 const card=document.querySelector(".metric-card."+name), wave=card?.querySelector(".mini-wave");
 if(!wave)return null;
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"polyline"),area=document.createElementNS(ns,"polygon"),dot=document.createElementNS(ns,"circle");
 svg.setAttribute("viewBox","0 0 240 40");svg.setAttribute("preserveAspectRatio","none");svg.setAttribute("aria-hidden","true");
 path.setAttribute("fill","none");path.setAttribute("stroke",color);path.setAttribute("stroke-width","2.2");path.setAttribute("stroke-linecap","round");path.setAttribute("stroke-linejoin","round");
 area.setAttribute("fill",color);area.setAttribute("opacity",".10");dot.setAttribute("r","2.7");dot.setAttribute("fill",color);
 svg.append(area,path,dot);wave.replaceChildren(svg);
 const bar=document.createElement("div");bar.className="metric-control-bar";
 const toggle=document.createElement("button");toggle.type="button";toggle.className="metric-toggle is-on";toggle.dataset.state="on";toggle.setAttribute("aria-label","Toggle "+name+" metric animation");toggle.setAttribute("aria-pressed","true");
 const status=document.createElement("div");status.className="metric-status-dot";bar.append(toggle,status);card.append(bar);
 toggle.addEventListener("click",()=>{const enabled=toggle.dataset.state==="off";toggle.dataset.state=enabled?"on":"off";toggle.classList.toggle("is-on",enabled);card.classList.toggle("metric-disabled",!enabled);toggle.setAttribute("aria-pressed",String(enabled))});
 return {card,wave,path,area,dot,id,color,i,samples:Array(49).fill(0),last:0};
}).filter(Boolean);
let sampleAt=0,lastFrame=0,lastHealth=96,lastState="",clock=performance.now();
function active(){return /^RUNNING/.test($("proAttackState")?.textContent||"")}
function isolated(){return /^ISOLATED/.test($("proAttackState")?.textContent||"")}
function tone(el,name){if(!el)return;el.dataset.tone=name}
function status(){
 const running=active(),blocked=isolated(),ready=$("proControllerState")?.textContent==="RUNNING";
 tone($("proAttackState"),running?"red":blocked?"amber":"green");
 tone($("proControllerState"),ready?"green":"red");
 tone($("proTopologyState"),$("proTopologyState")?.textContent==="RUNNING"?"green":"red");
 tone($("proTopologyStatusText"),$("proTopologyState")?.textContent==="RUNNING"?"green":"amber");
 tone($("topologyFlowStatus"),running?"red":blocked?"amber":"green");
 tone($("riskLevelValue"),running?"red":"green");tone($("riskSummaryLevel"),running?"red":"green");
 tone($("systemStatusTop"),running?"red":"green");tone($("systemStatusValue"),running?"red":"green");
 tone($("currentTrafficValue"),running?"red":"green");
 put("systemStatusTop",running?"THREAT DETECTED":"SYSTEM SECURE");
 put("systemStatusValue",running?"ALERT":"SECURE");
 put("riskScoreAvgValue",(running?82:blocked?18:6)+" / 100");
 put("riskScoresValue",running?"High":blocked?"Low":"Low");tone($("riskScoresValue"),running?"red":"green");
 put("normalizedEventsValue","+"+number("totalEventsValue"));
 put("threatEnrichmentValue","+"+number("threatsDetectedValue"));
 put("evidenceRecordsValue","+"+number("responsesExecutedValue"));
 put("aiConfidenceValue",running?"92%":blocked?"96%":"98%");
 put("aiAnalysisValue",running?"Analyzing":"Monitoring");
 put("aiPageStatus",running?"ANALYZING":"ACTIVE");
 put("aiPageConfidence",running?"92%":"98%");
 const secure=document.querySelector(".system-secure-box");if(secure)secure.classList.toggle("presentation-alert",running);
 const ref=document.querySelector(".ref-status-card.secure");if(ref){ref.classList.toggle("presentation-alert",running);const b=ref.querySelector("b");if(b)b.textContent=running?"THREAT DETECTED":"SYSTEM SECURE";}
 const ai=document.querySelector(".ref-status-card.ai b");if(ai)ai.textContent=running?"AI ANALYZING":"AI ACTIVE";
 if(lastState!==String(running)+String(blocked)){lastState=String(running)+String(blocked);document.body.classList.toggle("presentation-incident",running)}
}
function health(now){
 const running=active(),phase=now/2400;
 const cpu=clamp(Math.round((running?63:17)+4*Math.sin(phase)+2*Math.cos(phase*1.7)),1,98);
 const memory=Math.round((running?48:34)+2*Math.sin(phase*.53));
 const storage=28, net=running?Math.round(number("currentTrafficValue")):Math.round(2+Math.sin(phase));
 const target=running?Math.max(70,100-Math.round(cpu*.25)):isolated()?96:98;
 lastHealth+=(target-lastHealth)*.18;const score=Math.round(lastHealth);
 const ring=$("healthCircle"),color=score>=90?"#39ee96":score>=78?"#ffc24b":"#ff5370";
 if(ring){ring.style.setProperty("background","conic-gradient("+color+" 0deg "+score*3.6+"deg,rgba(255,255,255,.08) "+score*3.6+"deg 360deg)","important");ring.style.setProperty("--health-accent",color)}
 put("healthScoreValue",score+"%");tone($("healthScoreValue"),score>=90?"green":"amber");
 const label=document.querySelector(".health-label");if(label)label.textContent=score>=90?"HEALTHY":"MONITORING";
 const ar=document.querySelector(".health-label-ar");if(ar)ar.textContent=score>=90?"\u0633\u0644\u064a\u0645":"\u0645\u0631\u0627\u0642\u0628\u0629";
 put("anomalyResultsValue",cpu+"%");put("legalMappingsValue",memory+"%");put("threatMetricValue",storage+"%");put("responseMetricValue",net+" pps");put("systemHealth",score+"%");put("settingsHealthScore",score+"%");
 tone($("anomalyResultsValue"),cpu>60?"amber":"green");
}
function draw(now){
 if(now-lastFrame<50){requestAnimationFrame(draw);return}lastFrame=now;
 if(now-sampleAt>=160){sampleAt=now;status();health(now);
 const running=active(),traffic=number("currentTrafficValue");
 for(const w of waveStates){
  const raw=number(w.id),phase=now/900+w.i*1.7,base=w.i===0?raw*3+(running?traffic*.10:0):w.i===1?raw*5+(running?traffic*.15:0):w.i===2?raw:w.i===3?raw*8:w.i===4?raw*.65:raw*.6;
  const signal=clamp(base+Math.sin(phase)*6+Math.sin(phase*2.1)*3+(running&&w.i<3?Math.max(0,Math.sin(phase*1.7))*10:0),0,100);
  if(w.card.classList.contains("metric-disabled"))continue;
  w.samples.push(signal);w.samples.shift();
  const min=Math.min(...w.samples),max=Math.max(min+18,...w.samples);
  const coords=w.samples.map((v,i)=>[i*5,34-29*(v-min)/(max-min)]);
  const points=coords.map(([x,y])=>x+","+y.toFixed(2)).join(" ");
  w.path.setAttribute("points",points);w.area.setAttribute("points","0,40 "+points+" 240,40");
  const end=coords.at(-1);w.dot.setAttribute("cx",end[0]);w.dot.setAttribute("cy",end[1]);w.wave.style.filter="drop-shadow(0 0 "+(running?4:2)+"px "+w.color+")";
 }
 }
 requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
})();