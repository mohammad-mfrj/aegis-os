"use strict";
const all=s=>Array.from(document.querySelectorAll(s));
function openPage(id){if(!document.getElementById(id))return;all(".content-screen").forEach(el=>{el.hidden=el.id!==id;el.classList.toggle("active-screen",el.id===id)});all(".nav-item").forEach(el=>el.classList.toggle("active",el.dataset.target===id))}
all("button").forEach(b=>{if(!b.dataset.target){b.disabled=true;b.title="Visual preview only"}});
all("[data-target]").forEach(b=>b.addEventListener("click",()=>{openPage(b.dataset.target);if(b.dataset.target==="about-section"){history.replaceState(null,"","#about");window.scrollTo(0,0)}else if(location.hash==="#about"||location.hash==="#about-section"){history.replaceState(null,"",location.pathname+location.search)}}));
all("input,select").forEach(e=>e.disabled=true);
all("a").forEach(e=>e.addEventListener("click",event=>event.preventDefault()));
function openAboutHash(){if(location.hash==="#about"||location.hash==="#about-section"){openPage("about-section");window.scrollTo(0,0);return true}return false}
if(!openAboutHash())openPage("dashboard-section");
window.addEventListener("hashchange",openAboutHash);
