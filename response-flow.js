(()=>{
"use strict";
const $=id=>document.getElementById(id), stages=Array.from(document.querySelectorAll(".cdo-rsp-timeline > div")), dock=document.querySelector(".starship-action-dock"), buttons=Array.from(dock.querySelectorAll(".starship-action"));
const put=(id,value)=>{const e=$(id);if(e&&e.textContent!==String(value))e.textContent=String(value)};
let phase=0, lastState="", started=0, lastAction="", handoffTimer, logEntries=[];
const actionName={inspect:"INSPECT IP",isolate:"ISOLATE HOST",honeypot:"HONEYPOT",block:"BLOCK IP"};
const paths=['<circle cx="12" cy="12" r="8"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>','<path d="M4 19V5m0 14h16M8 15l4-5 4 2 4-6"/>','<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 9h6v6H9z"/>','<path d="M12 3 21 7v6c0 5-5 8-9 10-4-2-9-5-9-10V7z"/><path d="m8 12 3 3 5-6"/>','<path d="m5 12 4 4L19 6"/>'];
stages.forEach((stage,i)=>{const icon=stage.querySelector("i");icon.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[i]+'</svg>'});
function tone(id,value){const e=$(id);if(e)e.dataset.tone=value}
function render(){
 const active=lastState==="RUNNING",completed=phase===5,ready=phase>=4;
 stages.forEach((el,i)=>{
  const done=i<phase&&(i!==3||completed);
  el.classList.toggle("done",done);
  el.classList.toggle("ready",i===3&&phase===4);
  el.classList.toggle("pending",i>=phase&&!(i===3&&ready));
  el.classList.toggle("executed-now",i===4&&completed);
 });
 put("rspRecommendedAction",phase===0?"NO ACTION":completed?actionName[lastAction]||"COMPLETED":ready?"ISOLATE HOST":"ANALYZING");
 put("rspRecommendedSub",phase===0?"No active threat":completed?"Response completed":ready?"Contain the source host":"Evaluating incident");
 put("rspExecutionStatus",completed?"EXECUTED":ready?"READY":phase?"ANALYZING":"IDLE");
 put("rspExecutionSub",completed?"Response completed":ready?"Awaiting execution":phase?"Processing incident":"Awaiting threat");
 tone("rspExecutionStatus",completed?"green":ready?"amber":phase?"amber":"green");
 put("rspTargetHost",phase?$("attackSourceSelect").value.toUpperCase():"-");
 put("rspTargetIp",phase?$("topologyAttackerIp").textContent.split("?").pop().trim():"No target");
 put("rspThreatType",phase?$("proAttackType").textContent:"NO ACTIVE THREAT");
 put("rspRiskLevel",phase>=2?(completed?"LOW":"HIGH"):"LOW");tone("rspRiskLevel",phase>=2&&!completed?"red":"green");
 put("rspRiskScore",phase>=2?(completed?"18":"82"):"0");put("rspConfidence",phase>=3?(completed?"96%":"92%"):"0%");
 put("rspReason",completed?"The selected response has been applied.":ready?"The source host requires containment. Review the available response actions.":phase?"The incident is being assessed.":"No active threat requiring response.");
 put("rspGuidance",completed?"Response completed. Continue monitoring the network.":ready?"Proceed to Attack Control to execute the selected response.":phase?"Analyzing the current incident.":"Start an incident from Attack Control to generate a response recommendation.");
}
function tick(){
 const state=$("proAttackState").textContent.trim();
 if(state==="RUNNING"&&lastState!=="RUNNING"){phase=1;started=performance.now();lastAction="";}
 if(state==="RUNNING"&&phase<4)phase=Math.min(4,1+Math.floor((performance.now()-started)/450));
 if(state==="ISOLATED"&&lastState!=="ISOLATED"){phase=5;}
 if(state==="STOPPED"&&lastState==="RUNNING"&&phase<5)phase=4;
 lastState=state;render();
}
function showActions(){
 document.querySelector('.nav-item[data-target="attack-section"]').click();
 clearTimeout(handoffTimer);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  buttons.forEach(b=>b.classList.add("rsp-response-action-focus"));
  dock.classList.add("cdo-response-focus-pulse");
  dock.scrollIntoView({behavior:"smooth",block:"center",inline:"nearest"});
  handoffTimer=setTimeout(()=>{buttons.forEach(b=>b.classList.remove("rsp-response-action-focus"));dock.classList.remove("cdo-response-focus-pulse")},6500);
 }));
}
["openResponseActionsBtn","openResponseActionsBtn2"].forEach(id=>{const b=$(id);b.disabled=false;b.addEventListener("click",showActions)});
buttons.forEach(b=>b.addEventListener("click",()=>{
 if(phase===0||b.dataset.action==="inspect")return;
 lastAction=b.dataset.action;phase=5;
 logEntries.unshift([actionName[lastAction],$("attackSourceSelect").value.toUpperCase(),"EXECUTED",new Date().toLocaleTimeString()]);
 renderLog();render();
}));
function renderLog(){
 const body=$("rspExecutionLog");
 if(!logEntries.length)return;
 const rows=logEntries.map(values=>{const tr=document.createElement("tr");values.forEach((value,i)=>{const td=document.createElement("td");td.textContent=value;if(i===2)td.className="rsp-status-pill done";tr.append(td)});return tr});
 body.replaceChildren(...rows);
}
setInterval(()=>{tick();if(logEntries.length)renderLog()},160);
tick();
})();