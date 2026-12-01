function radarHash(input) {
    const text = String(input ?? "radar");
    let hash = 0;
    for (let index = 0; index < text.length; index += 1) {
        hash = ((hash << 5) - hash) + text.charCodeAt(index);
        hash |= 0;
    }
    return Math.abs(hash);
}

function radarPositionFor(item, index, total) {
    const key = item.ssid || item.ip || item.mac || item.name || `item-${index}`;
    const hash = radarHash(key);
    const angle = ((hash % 360) * Math.PI) / 180;
    const ring = 26 + ((hash % 47));
    const jitter = total > 0 ? (index / Math.max(total, 1)) * 8 : 0;
    const radius = Math.min(78, ring + jitter);

    const left = 50 + Math.cos(angle) * radius * 0.52;
    const top = 50 + Math.sin(angle) * radius * 0.52;

    return {
        left: Math.max(8, Math.min(92, left)),
        top: Math.max(8, Math.min(92, top)),
    };
}

function clearRadarBlips() {
    document.querySelectorAll(".radar-blip").forEach((node) => node.remove());
}

function createRadarBlip(stage, item, type, index, total) {
    const pos = radarPositionFor(item, index, total);
    const blip = document.createElement("div");
    blip.className = `radar-blip ${type}`;
    blip.style.left = `${pos.left}%`;
    blip.style.top = `${pos.top}%`;
    blip.title = item.ssid || item.ip || item.name || item.mac || type;

    const core = document.createElement("div");
    core.className = "radar-blip-core";

    blip.appendChild(core);
    stage.appendChild(blip);
}


(()=>{
"use strict";
const $=id=>document.getElementById(id), all=(s,r=document)=>Array.from(r.querySelectorAll(s)), put=(id,v)=>{if($(id))$(id).textContent=v}, bind=(id,fn)=>{const e=$(id);if(e){e.disabled=false;e.title="Browser-only demo";e.addEventListener("click",fn)}};
const page=id=>document.querySelector('.nav-item[data-target="'+id+'"]').click();
const show=id=>$(id).classList.add("show");
all(".modal-overlay").forEach(m=>{m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("show")});all(".close-btn",m).forEach(b=>{b.disabled=false;b.addEventListener("click",()=>m.classList.remove("show"))})});
document.addEventListener("keydown",e=>{if(e.key==="Escape")all(".modal-overlay.show").forEach(m=>m.classList.remove("show"))});
function full(el){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else el.requestFullscreen().catch(()=>{});}
bind("topFullscreenBtn",()=>full(document.documentElement));bind("attackPageFullscreenBtn",()=>full(document.documentElement));bind("topologyFullscreenBtn",()=>full($("topologyPanelBox")));bind("logFullscreenBtn",()=>full($("sdnLiveConsole")));bind("topAiShortcutBtn",()=>page("ai-section"));bind("topSettingsShortcutBtn",()=>page("settings-section"));
const menu=document.querySelector(".menu-icon");menu.disabled=false;menu.addEventListener("click",()=>document.body.classList.toggle("preview-collapsed"));
$("lightModeBtn").style.display="none";$("darkModeBtn").textContent="☾";
function radar(){const stage=$("networkRadarStage"),list=$("radarDeviceList");all(".radar-blip",stage).forEach(x=>x.remove());list.replaceChildren();$("radarEmptyNote").style.display="none";for(let i=1;i<=8;i++){const item={name:"h"+i,ip:"192.0.2."+i};createRadarBlip(stage,item,"device",i-1,8);const r=document.createElement("div");r.className="radar-row device cdo-radar-simple-card lan-device";const dot=document.createElement("span");dot.className="radar-row-dot";const main=document.createElement("div");main.className="cdo-radar-simple-main";const name=document.createElement("strong");name.className="cdo-radar-simple-ip";name.textContent=item.ip;const detail=document.createElement("small");detail.textContent=item.name+" • VIRTUAL HOST";main.append(name,detail);r.append(dot,main);list.append(r)}put("radarDeviceCount",8);put("radarStatusText","RADAR DEMO");put("radarTimestampText","Synthetic device inventory; no scan");}
bind("quickScanSystemBtn",()=>{radar();put("quickActionsStatus","Synthetic inventory refreshed.")});bind("quickBlockIpBtn",()=>page("attack-section"));bind("quickEmergencyBtn",()=>{page("attack-section");$("emergencyStopBtn").click()});bind("quickGenerateReportBtn",()=>page("reports-section"));
all(".mode-btn").forEach(b=>{b.disabled=false;b.addEventListener("click",()=>{all(".mode-btn").forEach(x=>x.classList.toggle("active",x===b));put("rspMode",b.classList.contains("guided-mode")?"GUIDED":"AUTO")})});
all(".view-all-link").forEach((a,i)=>a.addEventListener("click",()=>page(["events-section","threat-section","response-section"][i]||"events-section")));
["openResponseActionsBtn","openResponseActionsBtn2"].forEach(id=>bind(id,()=>page("attack-section")));bind("openAiIntelFromAiScreenBtn",()=>{put("aiIntelRuntime","Illustrative analysis only. "+$("aiPageSummary").textContent);show("aiIntelModal")});
let records=[],responses=[],last="",reports=0,paused=false;
function rows(id,data){const body=$(id);body.replaceChildren();data.forEach(values=>{const tr=document.createElement("tr");values.forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.append(td)});body.append(tr)});}
function feed(id,data){const root=$(id);if(!root)return;root.replaceChildren();data.forEach(v=>{const p=document.createElement("div");p.className="preview-feed";p.textContent=v;root.append(p)})}
function monitors(){const values={events:records.map(r=>[r.time,r.source,r.target,r.protocol,r.label,"HIGH","DEMO","Synthetic event"]),threats:records.map(r=>[r.source,"match","HIGH","Illustrative",r.time,r.label]),anomalies:records.map(r=>[r.time,"Demo rule","Anomaly","0.82",r.source,r.label,"Illustrative"])};all("[data-monitor-page]").forEach(p=>{if(paused&&p.dataset.monitorPage==="events")return;let data=values[p.dataset.monitorPage]||[];const q=p.querySelector('input[data-monitor-filter="search"]').value.toLowerCase();data=data.filter(r=>r.join(" ").toLowerCase().includes(q));all("select[data-monitor-filter]",p).forEach(f=>{if(f.value)data=data.filter(r=>r.join(" ").toLowerCase().includes(f.value.toLowerCase()))});const body=p.querySelector("[data-monitor-body]");body.replaceChildren();data.forEach(r=>{const tr=document.createElement("tr");r.forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.append(td)});tr.addEventListener("click",()=>p.querySelector("[data-monitor-details]").textContent=r.join(" | "));body.append(tr)});all("[data-monitor-metric]",p).forEach(x=>x.textContent=data.length);p.querySelector("[data-monitor-state]").textContent="DEMO";p.querySelector("[data-monitor-provenance]").textContent="Synthetic browser records only";p.demoRows=data;});}
function refresh(){const st=$("proAttackState").textContent;if(st!==last){if(st.includes("RUNNING")){records.unshift({time:new Date().toLocaleTimeString(),source:$("topologyAttackerIp").textContent,target:$("topologyTargetIp").textContent,protocol:$("attackTypeSelect").value.toUpperCase(),label:$("proAttackType").textContent});}if(st.includes("ISOLATED"))responses.unshift({time:new Date().toLocaleTimeString(),host:$("topologyAttackerIp").textContent,action:"Virtual response"});last=st;const n=records.length;for(const id of ["totalEventsValue","threatsDetectedValue","riskDetectionsValue","riskSummaryDetections","forensicsEvidenceCount","repPreviewEvents","repPreviewThreats","repPreviewEvidence","rawEvents","anomalies","threatMatches"])put(id,n);for(const id of ["responsesExecutedValue","repPreviewResponses","responses","blockedIPs"])put(id,responses.length);put("riskSummaryAttack",n?records[0].label:"—");put("riskAttackType",n?records[0].label:"—");put("aiPageAttackType",n?records[0].label:"—");put("aiPageConfidence","Not measured");put("aiConfidenceValue","DEMO");put("repPreviewRisk",st.includes("RUNNING")?"HIGH":"LOW");put("repAiRecommendation","Illustrative demo guidance; no live AI analysis.");put("forensicsTimelineCount",n+responses.length);put("forensicsIntegrityStatus","DEMO");put("forensicsSourceProfile",n?records[0].source:"No virtual event");put("forensicsTargetProfile",n?records[0].target:"No virtual event");feed("alertsList",records.slice(0,4).map(r=>r.label+" · DEMO"));feed("threatFeedList",records.slice(0,4).map(r=>r.source+" · synthetic match"));feed("responseFeedList",responses.map(r=>r.action+" · "+r.host));feed("forensicsEvidenceTable",records.map(r=>r.time+" · "+r.label+" · synthetic"));feed("forensicsTimelineList",records.map(r=>r.time+" · "+r.label).concat(responses.map(r=>r.time+" · "+r.action)));rows("riskResultsTable",records.map((r,i)=>["DEMO-"+(i+1),82,"HIGH",r.time]));rows("rspExecutionLog",responses.map(r=>[r.time,r.action,r.host,"DEMO"]));monitors();}}
all("[data-monitor-filter]").forEach(e=>{e.disabled=false;e.addEventListener("input",monitors)});
function save(name,content,type){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
all("[data-monitor-action]").forEach(b=>{b.disabled=false;b.addEventListener("click",()=>{const p=b.closest("[data-monitor-page]");if(b.dataset.monitorAction==="export")save("aegis-demo-data.json",JSON.stringify(p.demoRows||[],null,2),"application/json");else if(b.dataset.monitorAction==="pause"){paused=!paused;b.firstChild.textContent=paused?"Resume ":"Pause ";monitors()}else monitors()})});
bind("clearRiskResultsBtn",()=>rows("riskResultsTable",[]));bind("forensicsRefreshBtn",()=>put("forensicsLastUpdated",new Date().toLocaleTimeString()));
$("forensicsUrlInput").disabled=false;bind("forensicsAnalyzeUrlBtn",()=>{try{const u=new URL($("forensicsUrlInput").value);put("forensicsUrlResult",["http:","https:"].includes(u.protocol)?"Syntax valid. No request sent; safety not verified.":"Unsupported URL scheme.")}catch{put("forensicsUrlResult","Invalid URL.")}});
$("forensicsFileInput").disabled=false;bind("forensicsFilePickBtn",()=>$("forensicsFileInput").click());async function file(f){if(!f)return;if(f.size>20*1024*1024){put("forensicsFileResult","Demo limit: 20 MB");return}try{const digest=await crypto.subtle.digest("SHA-256",await f.arrayBuffer());put("forensicsFileResult",f.name+" · "+f.size+" bytes · SHA-256 "+Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,"0")).join("")+" · local only; no malware verdict.")}catch{put("forensicsFileResult","Local hash unavailable.")}}
$("forensicsFileInput").addEventListener("change",e=>file(e.target.files[0]));$("forensicsFilePickBtn").addEventListener("dragover",e=>e.preventDefault());$("forensicsFilePickBtn").addEventListener("drop",e=>{e.preventDefault();file(e.dataTransfer.files[0])});
all(".rep-type,.rep-range").forEach(b=>{b.disabled=false;b.addEventListener("click",()=>{all(b.classList.contains("rep-type")?".rep-type":".rep-range").forEach(x=>x.classList.toggle("active",x===b));if(b.dataset.range)put("repRangeText",b.dataset.range)})});all("#reports-section input[type=checkbox],#reports-section input[type=radio]").forEach(e=>e.disabled=false);
function report(legal){reports++;for(const id of ["repTotalReports","repTodayReports","repWeekReports","repMonthReports"])put(id,reports);put("repReportId","DEMO-"+reports);put("repGeneratedAt",new Date().toISOString());const data={demo:true,type:legal?"legal (illustrative, unverified)":document.querySelector(".rep-type.active").dataset.reportType,records,responses};const format=legal?"json":document.querySelector('input[name="repFormat"]:checked').value;if(format==="pdf"){put("reportGenerateResult","Browser print dialog: choose Save as PDF.");window.print()}else if(format==="html"){const pre=document.createElement("pre");pre.textContent=JSON.stringify(data,null,2);save("aegis-demo-report.html","<!doctype html><meta charset=utf-8><title>AEGIS OS DEMO</title>"+pre.outerHTML,"text/html");put("reportGenerateResult","Illustrative HTML report created.")}else{save("aegis-demo-report.json",JSON.stringify(data,null,2),"application/json");put("reportGenerateResult","Illustrative JSON report created.")}}
bind("generateMainReportBtn",()=>report(false));bind("generateLegalReportBtn",()=>report(true));bind("reportBrowseBtn",()=>put("reportGenerateResult","Downloads are handled by your browser."));
["settingsHealthBtn","settingsCleanupPreviewBtn","settingsCleanupRunBtn","settingsRuntimeResetBtn","settingsRestartBtn","settingsShutdownBtn"].forEach(id=>bind(id,()=>{if(["settingsRuntimeResetBtn","settingsRestartBtn","settingsShutdownBtn"].includes(id))$("emergencyStopBtn").click();put("settingsConsole","[DEMO] "+$(id).innerText.trim()+" — display-only; no host or database changes.");put("settingsHealthScore","DEMO");put("settingsHealthNote","Browser-only preview");put("settingsRuntimeBox","Virtual runtime state: "+$("proControllerState").textContent);put("settingsDatabaseBox","No database connected.")}));
const boot=Date.now();setInterval(()=>{const d=new Date(),t=Math.floor((Date.now()-boot)/1000);put("topLiveTime",d.toLocaleTimeString());put("topLiveDate",d.toLocaleDateString());put("topLiveZone","DEMO");put("systemUptimeValue",[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(x=>String(x).padStart(2,"0")).join(":"));refresh()},350);
radar();refresh();
})();