(()=>{
"use strict";
const $=id=>document.getElementById(id);
const text=(id,v)=>{if($(id))$(id).textContent=v};
const state={attackRunning:false,source:"h1",target:"h4",pickMode:"source",dash:0,pps:0,peak:0,seconds:0,duration:60,visualTraffic:Array(150).fill(0)};
const ip=h=>"192.0.2."+String(h).slice(1);
let controller=false,topology=false,isolated=false,total=0,started=0,selectedAction="";
function log(level,message){const d=document.createElement("div");d.textContent="[DEMO] "+message;$("sdnLiveConsole").prepend(d);while($("sdnLiveConsole").children.length>30)$("sdnLiveConsole").lastChild.remove();}
function setPickMode(mode){state.pickMode=mode;$("pickSourceBtn").classList.toggle("active",mode==="source");$("pickTargetBtn").classList.toggle("active",mode==="target");text("cleanTopologyHint","Mode: Pick "+mode);}
function syncSelections(){state.source=$("attackSourceSelect").value;state.target=$("attackTargetSelect").value;state.duration=Math.max(5,Math.min(300,Number($("attackDurationInput").value)||60));render();}
function render(){
 const title=$("attackTypeSelect").selectedOptions[0].textContent.trim(), flow=$("topologyLiveFlowPanel"), elapsed=state.seconds;
 flow.classList.toggle("live",state.attackRunning);flow.classList.toggle("runtime-blocked",isolated);
 const vals={proControllerState:controller?"RUNNING":"STOPPED",proTopologyState:topology?"RUNNING":"STOPPED",proSwitchCount:topology?4:0,proHostCount:topology?8:0,proLinkCount:topology?12:0,proTopologyStatusText:topology?"ONLINE":"STANDBY",proAttackState:state.attackRunning?"RUNNING":isolated?"ISOLATED":"STOPPED",proAttackType:title,proSourceHost:state.source+" ("+ip(state.source)+")",proTargetHost:state.target+" ("+ip(state.target)+")",proDuration:state.duration+" seconds",proPackets:total,proTotalPackets:total,topologyPackets:total,topologyElapsed:elapsed+"s",proProgress:Math.min(100,Math.round(elapsed/state.duration*100))+"%",currentTrafficValue:state.pps+" pps",peakTrafficValue:state.peak+" pps",topologyRate:(state.pps*.0064).toFixed(2)+" Mbps",topologyAttackerIp:state.source+" · "+ip(state.source),topologyTargetIp:state.target+" · "+ip(state.target),topologyFlowPath:ip(state.source)+" → "+ip(state.target),topologyAttackType:title,topologyFlowStatus:state.attackRunning?"ACTIVE":isolated?"ISOLATED":"STANDBY",topologyRisk:state.attackRunning?"HIGH":"LOW",proAiGuidance:"Illustrative scenario: "+(selectedAction||"awaiting interaction")+". No real system operation.",riskLevelValue:state.attackRunning?"HIGH":"LOW",riskScoreValue:state.attackRunning?82:0,riskSummaryLevel:state.attackRunning?"HIGH":"LOW",riskSummaryScore:state.attackRunning?82:0,aiPageStatus:"DEMO",aiPageSummary:"Illustrative scenario: "+(selectedAction||"standby"),rspExecutionStatus:isolated?"DEMO RESPONSE":"STANDBY",systemStatusTop:state.attackRunning?"DEMO ALERT":"DEMO SECURE"};
 Object.entries(vals).forEach(([k,v])=>text(k,v));$("cleanProgressBar").style.width=vals.proProgress;
 document.querySelectorAll(".ref-attack-list button").forEach(b=>b.classList.toggle("active",b.dataset.type===$("attackTypeSelect").value));
}
function stop(message){state.attackRunning=false;state.pps=0;selectedAction=message;log("info",message);render();}
function bind(id,fn){const e=$(id);if(!e)return;e.disabled=false;e.title="Visual simulation only";e.addEventListener("click",fn);}
["attackTypeSelect","attackSourceSelect","attackTargetSelect","attackDurationInput"].forEach(id=>{$(id).disabled=false;$(id).addEventListener("change",syncSelections)});
document.querySelectorAll(".ref-attack-list button").forEach(b=>{b.disabled=false;b.addEventListener("click",()=>{$("attackTypeSelect").value=b.dataset.type;syncSelections()})});
bind("startControllerBtn",()=>{controller=true;log("info","Controller ready");render()});
bind("stopControllerBtn",()=>{controller=false;topology=false;stop("Controller stopped")});
bind("startTopologyBtn",()=>{if(!controller){log("info","Start the virtual controller first");return}topology=true;isolated=false;log("info","Virtual topology ready");render()});
bind("stopTopologyBtn",()=>{topology=false;stop("Virtual topology stopped")});
bind("startAttackBtn",()=>{if(!controller||!topology||isolated||state.source===state.target){log("info","Select distinct virtual hosts and initialize the demo");return}if(state.attackRunning)return;state.attackRunning=true;state.seconds=0;total=0;state.peak=0;started=Date.now();text("proStartTime",new Date().toLocaleTimeString());selectedAction="Synthetic incident running";log("info",selectedAction);render()});
bind("stopAttackBtn",()=>stop("Synthetic incident stopped"));
bind("emergencyStopBtn",()=>{controller=false;topology=false;stop("Demo emergency stop")});
bind("refreshSdnBtn",render);
bind("pickSourceBtn",()=>setPickMode("source"));bind("pickTargetBtn",()=>setPickMode("target"));
function swap(){const a=$("attackSourceSelect").value;$("attackSourceSelect").value=$("attackTargetSelect").value;$("attackTargetSelect").value=a;syncSelections()}
bind("swapHostsBtn",swap);bind("swapHostsBtn2",swap);
document.querySelectorAll(".starship-action").forEach(b=>{b.disabled=false;b.title="Visual simulation only";b.addEventListener("click",()=>{selectedAction=b.querySelector("span").textContent+" (illustrative)";if(b.dataset.action!=="inspect"){isolated=true;stop(selectedAction)}else{log("info",selectedAction);render()}})});
bind("clearAttackLog",()=>$("sdnLiveConsole").replaceChildren());bind("cleanRuntimeLogsBtn",()=>$("sdnLiveConsole").replaceChildren());
setInterval(()=>{if(state.attackRunning){state.seconds=Math.floor((Date.now()-started)/1000);if(state.seconds>=state.duration){stop("Demo interval completed");return}state.pps=120+Math.round(20*Math.sin(state.seconds));total+=state.pps;state.peak=Math.max(state.peak,state.pps);render()}},1000);
    function drawRounded(ctx,x,y,w,h,r){
        ctx.beginPath();
        ctx.moveTo(x+r,y);
        ctx.lineTo(x+w-r,y);
        ctx.quadraticCurveTo(x+w,y,x+w,y+r);
        ctx.lineTo(x+w,y+h-r);
        ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
        ctx.lineTo(x+r,y+h);
        ctx.quadraticCurveTo(x,y+h,x,y+h-r);
        ctx.lineTo(x,y+r);
        ctx.quadraticCurveTo(x,y,x+r,y);
        ctx.closePath();
    }

    function drawNode(ctx,x,y,label,color,w=50,h=38,sub=null){
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = state.attackRunning ? 6 : 3;
        ctx.fillStyle = "rgba(4,17,39,.96)";
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        drawRounded(ctx,x-w/2,y-h/2,w,h,8);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if(sub){
            ctx.font = "600 13px \"Segoe UI\", sans-serif";
            ctx.fillText(label,x,y-5);
            ctx.fillStyle = "#9be7ff";
            ctx.font = "500 10px \"Segoe UI\", sans-serif";
            ctx.fillText(sub,x,y+9);
        }else{
            ctx.font = "650 15px \"Segoe UI\", sans-serif";
            ctx.fillText(label,x,y+1);
        }
        ctx.restore();
    }

    // CDO_PATCH_5_ATTACK_CANVAS_RENDER_THROTTLE
    // CDO_PATCH_14_TOPOLOGY_CANVAS_SMOOTH_RENDER
    // Keep accepted visuals, but split topology and traffic canvas cadence.
    // Topology path needs smoother motion; traffic graph does not need high FPS.
    function cdoCanvasFrameDelay(key){
        const fullscreen =
            document.querySelector(".ref-fullscreen") ||
            document.fullscreenElement;

        const active = Boolean(state.attackRunning || Number(state.pps || 0) > 0);

        // CDO_PATCH_15_TOPOLOGY_CANVAS_LIGHTER_FINAL_TUNE
        if(key === "topologyCanvasTimer"){
            if(active) return fullscreen ? 46 : 42;     // ~22-24fps active topology, smoother under VM CPU load
            return fullscreen ? 180 : 240;              // calmer idle topology
        }

        if(key === "trafficCanvasTimer"){
            if(active) return fullscreen ? 230 : 250;   // graph does not need high FPS
            return fullscreen ? 420 : 520;              // calm idle graph
        }

        if(active) return 80;
        return fullscreen ? 140 : 220;
    }

    function cdoScheduleCanvasFrame(fn, key){
        const delay = cdoCanvasFrameDelay(key);
        if(state[key]) return;
        state[key] = setTimeout(() => {
            state[key] = null;
            requestAnimationFrame(fn);
        }, delay);
    }

    // CDO_PATCH_6_CANVAS_SIZE_AND_CLICK_BIND_OPT
    // Avoid reallocating canvas backing store on every frame.
    function cdoEnsureCanvasSize(canvas, box, dpr){
        const w = Math.max(1, Math.floor(box.width * dpr));
        const h = Math.max(1, Math.floor(box.height * dpr));
        if(canvas.width !== w || canvas.height !== h || canvas.__cdoDpr !== dpr){
            canvas.width = w;
            canvas.height = h;
            canvas.__cdoDpr = dpr;
            return true;
        }
        return false;
    }

    function drawTopology(){
        const canvas = $("attackTopologyCanvas");
        if(!canvas){
            cdoScheduleCanvasFrame(drawTopology, "topologyCanvasTimer");
            return;
        }

        const box = canvas.parentElement.getBoundingClientRect();
        const dpr = Math.min(1.0, window.devicePixelRatio || 1);
        cdoEnsureCanvasSize(canvas, box, dpr);
        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr,0,0,dpr,0,0);

        const W = box.width;
        const H = box.height;
        ctx.clearRect(0,0,W,H);

        const controller = {x:W*0.50,y:H*0.14};
        const switches = {
            s1:{x:W*0.14,y:H*0.36},
            s2:{x:W*0.38,y:H*0.36},
            s3:{x:W*0.62,y:H*0.36},
            s4:{x:W*0.86,y:H*0.36},
        };
        const hosts = {
            h1:{x:W*0.08,y:H*0.78,s:"s1"}, h2:{x:W*0.20,y:H*0.78,s:"s1"},
            h3:{x:W*0.32,y:H*0.78,s:"s2"}, h4:{x:W*0.44,y:H*0.78,s:"s2"},
            h5:{x:W*0.56,y:H*0.78,s:"s3"}, h6:{x:W*0.68,y:H*0.78,s:"s3"},
            h7:{x:W*0.80,y:H*0.78,s:"s4"}, h8:{x:W*0.92,y:H*0.78,s:"s4"},
        };

        ctx.lineWidth = 1.3;
        ctx.strokeStyle = "rgba(47,224,127,.72)";

        Object.values(switches).forEach(sw => {
            ctx.beginPath();
            ctx.moveTo(controller.x, controller.y+20);
            ctx.lineTo(sw.x, sw.y-19);
            ctx.stroke();
        });

        Object.values(hosts).forEach(h => {
            const sw = switches[h.s];
            ctx.beginPath();
            ctx.moveTo(sw.x, sw.y+19);
            ctx.lineTo(h.x, h.y-19);
            ctx.stroke();
        });

        if(state.attackRunning && hosts[state.source] && hosts[state.target]){
            const src = hosts[state.source];
            const dst = hosts[state.target];
            const srcSw = switches[src.s];
            const dstSw = switches[dst.s];

            const dashNow = performance.now();
            const dashDelta = state.lastDashTick ? Math.min(80, dashNow - state.lastDashTick) : 32;
            state.lastDashTick = dashNow;
            state.dash += dashDelta * 0.045;

            ctx.save();
            ctx.strokeStyle = "#ff3152";
            ctx.lineWidth = 2.6;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.setLineDash([12,8]);
            ctx.lineDashOffset = -state.dash;
            ctx.shadowColor = "#ff3152";
            ctx.shadowBlur = 1;
            ctx.beginPath();
            ctx.moveTo(src.x, src.y-19);
            ctx.lineTo(srcSw.x, srcSw.y+19);
            ctx.lineTo(srcSw.x, srcSw.y-19);
            ctx.lineTo(controller.x, controller.y+20);
            ctx.lineTo(dstSw.x, dstSw.y-19);
            ctx.lineTo(dstSw.x, dstSw.y+19);
            ctx.lineTo(dst.x, dst.y-19);
            ctx.stroke();
            ctx.restore();
        }

        drawNode(ctx, controller.x, controller.y, "Controller", "#41d7ff", 90, 44, "Controller");
        Object.entries(switches).forEach(([id,sw]) => drawNode(ctx, sw.x, sw.y, id, "#60a5fa", 45, 34));

        Object.entries(hosts).forEach(([id,h]) => {
            let c = "#2fe07f";
            if(id === state.source) c = "#ff3152";
            if(id === state.target) c = "#ffb02f";
            drawNode(ctx, h.x, h.y, id, c, 44, 36);

            ctx.save();
            ctx.font = "10px Inter, system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = "rgba(210,235,255,.88)";
            ctx.shadowColor = c;
            ctx.shadowBlur = 4;
            ctx.fillText(ip(id), h.x, h.y + 32);
            ctx.restore();
        });


        canvas.__cdoTopologyHosts = hosts;

        if(!canvas.__cdoTopologyClickBound){
            canvas.__cdoTopologyClickBound = true;
            canvas.onclick = function(ev){
                const rect = canvas.getBoundingClientRect();
                const x = ev.clientX - rect.left;
                const y = ev.clientY - rect.top;
                let picked = null;

                Object.entries(canvas.__cdoTopologyHosts || {}).forEach(([id,h]) => {
                    if(Math.abs(x-h.x) < 34 && Math.abs(y-h.y) < 32) picked = id;
                });

                if(!picked) return;

                if(state.pickMode === "source"){
                    $("attackSourceSelect").value = picked;
                    log("info", "Source selected from topology: " + picked + " (" + ip(picked) + ")");
                    setPickMode("target");
                }else{
                    $("attackTargetSelect").value = picked;
                    log("info", "Target selected from topology: " + picked + " (" + ip(picked) + ")");
                    setPickMode("source");
                }

                syncSelections();
            };
        }

        cdoScheduleCanvasFrame(drawTopology, "topologyCanvasTimer");
    }

    function drawTraffic(){
        const canvas = $("attackTrafficCanvas");
        if(!canvas){
            cdoScheduleCanvasFrame(drawTraffic, "trafficCanvasTimer");
            return;
        }

        const box = canvas.getBoundingClientRect();
        const dpr = Math.min(1.0, window.devicePixelRatio || 1);
        cdoEnsureCanvasSize(canvas, box, dpr);

        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr,0,0,dpr,0,0);

        const W = box.width;
        const H = box.height;
        const padX = 38;
        const padY = 14;
        const graphW = Math.max(1, W - padX * 2);
        const graphH = Math.max(1, H - padY * 2);

        ctx.clearRect(0,0,W,H);

        const bg = ctx.createLinearGradient(0,0,0,H);
        bg.addColorStop(0,"rgba(2,15,35,.95)");
        bg.addColorStop(1,"rgba(2,8,20,.42)");
        ctx.fillStyle = bg;
        ctx.fillRect(0,0,W,H);

        const now = performance.now();
        if(!state.lastVisualTick){
            state.lastVisualTick = now;
        }

        const durationLimit = Math.max(1, Number(state.attackDuration || state.duration || 60));
        const elapsedNow = Math.max(0, Number(state.attackElapsed || state.seconds || 0));
        const durationReached = elapsedNow >= durationLimit;

        if(now - state.lastVisualTick >= 140){
            state.lastVisualTick = now;

            let realPps = Math.max(0, Number(state.pps || 0));
            if(durationReached){
                realPps = 0;
                state.pps = 0;
                state.bitrateTarget = 0;
                state.displayBitrate = 0;
            }

            const currentVisual = Math.max(0, Number(state.visualValue || 0));

            const activeSignal = !durationReached && (realPps > 0 || state.attackRunning);
            let nextValue = activeSignal
                ? ((realPps >= currentVisual ? 0.48 : 0.24) * realPps) + ((1 - (realPps >= currentVisual ? 0.48 : 0.24)) * currentVisual)
                : 0;

            if(!activeSignal){
                state.visualValue = 0;
                state.visualScale = 10;
                if(Array.isArray(state.visualTraffic)){
                    state.visualTraffic = state.visualTraffic.map(() => 0);
                }
            }else{
                const noiseBase = Math.max(8, nextValue * (state.attackRunning ? 0.085 : 0.045));
                const jitter = (Math.random() - 0.5) * noiseBase;
                const ripple = Math.sin(now / 170) * noiseBase * 0.22;
                nextValue = Math.max(0, nextValue + jitter + ripple);
            }

            if(nextValue < 0.5){
                nextValue = 0;
            }

            state.visualValue = nextValue;

            if(!Array.isArray(state.visualTraffic)){
                state.visualTraffic = Array(150).fill(0);
            }

            state.visualTraffic.push(nextValue);
            while(state.visualTraffic.length > 150){
                state.visualTraffic.shift();
            }

            const recentMax = Math.max(
                10,
                ...state.visualTraffic,
                Number(state.pps || 0),
                Number(state.peak || 0) * 0.60
            );

            if(!Number.isFinite(state.visualScale) || state.visualScale < 10){
                state.visualScale = recentMax;
            }

            if(recentMax > state.visualScale){
                state.visualScale = recentMax * 1.08;
            }else{
                state.visualScale = (state.visualScale * 0.995) + (recentMax * 0.005);
            }
        }

        const samples = Array.isArray(state.visualTraffic)
            ? state.visualTraffic.slice(-150)
            : Array(150).fill(0);

        while(samples.length < 150){
            samples.unshift(0);
        }

        const scale = Math.max(10, Number(state.visualScale || 10));

        ctx.save();
        ctx.font = "10px system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(204,236,255,.72)";
        ctx.strokeStyle = "rgba(65,215,255,.12)";
        ctx.lineWidth = 1;

        for(let i=0;i<=4;i++){
            const ratio = i / 4;
            const y = padY + graphH - (ratio * graphH);
            const value = Math.round(scale * ratio);

            ctx.beginPath();
            ctx.moveTo(padX, y);
            ctx.lineTo(W - padX, y);
            ctx.stroke();

            ctx.textAlign = "right";
            ctx.fillText(value.toLocaleString(), padX - 7, y);
        }

        ctx.strokeStyle = "rgba(65,215,255,.06)";
        ctx.fillStyle = "rgba(204,236,255,.62)";
        ctx.textBaseline = "top";
        ctx.textAlign = "center";

        const elapsed = durationReached ? durationLimit : Math.max(0, Number(state.attackElapsed || state.seconds || 0));
        const windowSeconds = Math.max(1, Math.round(samples.length * 0.14));
        const startSecond = Math.max(0, elapsed - windowSeconds);

        for(let i=0;i<=4;i++){
            const ratio = i / 4;
            const x = padX + (graphW * ratio);
            const labelSecond = Math.round(startSecond + ((elapsed - startSecond) * ratio));

            ctx.beginPath();
            ctx.moveTo(x, padY);
            ctx.lineTo(x, H - padY);
            ctx.stroke();

            ctx.fillText(labelSecond + "s", x, H - padY + 4);
        }

        ctx.fillStyle = "rgba(204,236,255,.76)";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText("PPS", padX, 3);

        ctx.restore();

        const pts = samples.map((v,i)=>{
            const x = padX + (i/(samples.length-1))*graphW;
            const normalized = Math.min(0.92, Math.max(0, Number(v || 0) / scale));
            const y = padY + graphH - (normalized * graphH);
            return {x,y,v};
        });

        const active = !durationReached && (state.attackRunning || Number(state.pps || 0) > 0);
        const lineColor = state.attackRunning ? "#ff3152" : "#2fe07f";
        const fillColor = state.attackRunning ? "rgba(255,49,82,.11)" : "rgba(47,224,127,.10)";

        ctx.beginPath();
        ctx.moveTo(pts[0].x, H-padY);
        pts.forEach((pnt, i)=>{
            if(i === 0){
                ctx.lineTo(pnt.x, pnt.y);
            }else{
                ctx.lineTo(pnt.x, pnt.y);
            }
        });
        const last = pts[pts.length-1];
        ctx.lineTo(last.x, H-padY);
        ctx.closePath();
        ctx.fillStyle = fillColor;
        ctx.fill();

        ctx.beginPath();
        pts.forEach((pnt, i)=>{
            if(i === 0){
                ctx.moveTo(pnt.x, pnt.y);
            }else{
                ctx.lineTo(pnt.x, pnt.y);
            }
        });

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = active ? 2.05 : 1.7;
        ctx.shadowColor = lineColor;
        ctx.shadowBlur = active ? 4 : 2;
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.moveTo(padX, H - padY);
        ctx.lineTo(W - padX, H - padY);
        ctx.strokeStyle = "rgba(148,227,255,.10)";
        ctx.lineWidth = 1;
        ctx.stroke();

        const tail = pts[pts.length-1];
        ctx.beginPath();
        ctx.arc(tail.x, tail.y, active ? 3.2 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = lineColor;
        ctx.shadowColor = lineColor;
        ctx.shadowBlur = active ? 4 : 2;
        ctx.fill();
        ctx.shadowBlur = 0;

        cdoScheduleCanvasFrame(drawTraffic, "trafficCanvasTimer");
    }


render();requestAnimationFrame(drawTopology);requestAnimationFrame(drawTraffic);
})();