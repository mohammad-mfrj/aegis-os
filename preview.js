"use strict";
const all=s=>Array.from(document.querySelectorAll(s));
function openPage(id){if(!document.getElementById(id))return;all(".content-screen").forEach(el=>{el.hidden=el.id!==id;el.classList.toggle("active-screen",el.id===id)});all(".nav-item").forEach(el=>el.classList.toggle("active",el.dataset.target===id))}
all("button").forEach(b=>{if(!b.dataset.target){b.disabled=true;b.title="Visual preview only"}});
all("[data-target]").forEach(b=>b.addEventListener("click",()=>openPage(b.dataset.target)));
all("input,select").forEach(e=>e.disabled=true);
all("a").forEach(e=>e.addEventListener("click",event=>event.preventDefault()));
all(".content-screen").forEach(el=>{const p=document.createElement("p");p.className="preview-note";p.textContent="Interactive demonstration • All operational states and metrics are illustrative.";el.prepend(p)});
openPage("dashboard-section");
