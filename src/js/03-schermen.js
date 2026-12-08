/* ---- Schermen en café-niveau ----
   Drie tabs: het luik (cafe), het badendorp (dorp) en de rest (meer, met sub "school" of "advent"). */
function navDots(){const o={};try{o.meer=tab!=="meer"&&((winterOn()&&nextDoor()>=0)||(isOpen("daily")&&!S.dailyDone[dayNo()]));o.dorp=tab!=="dorp"&&(S.road.length>(S.roadSeen||0)||giftAt()>=0)}catch(e){}return o}
function renderNav(){nav.style.display=G||CAFE.busy()?"none":"";const dt=navDots();nav.innerHTML=[["cafe","Café"],["dorp","Village"],["meer","Extras"]].map(([k,l])=>`<button data-tab="${k}" ${tab===k?'aria-current="page"':""}>${dt[k]?`<i class="ndot" aria-label="Something new"></i>`:""}${ic(k)}${l}</button>`).join("")}
/* kleuren: het toestel volgen, of altijd licht of donker */
function themeSet(){const t=S.theme,r=document.documentElement;if(t===W.thm)return;if(t)r.dataset.theme=t;else delete r.dataset.theme;W.thm=t;$$("meta[name=theme-color]").forEach((m,i)=>m.content=(t?t==="dark":i)?"#12262B":"#D7ECE6")}
function syncRoot(){const c=document.documentElement.classList;c.toggle("calm",!!S.calm);c.toggle("cb",!!S.cb);c.toggle("noclock",!!S.noclock);c.toggle("winter",winterOn());["spring","summer","autumn"].forEach(k=>c.toggle(k,seasonOn()===k));c.toggle("rain",rainOn());themeSet();lookSet();c.toggle("stage",!!G||tab==="cafe"&&!sub);c.toggle("wide",!G&&tab==="dorp"&&!sub)}
function render(){syncRoot();clearInterval(timerId);dayHints();view.style.padding="";view.style.overflow="";
 if(tab!=="cafe")CAFE.leave();
 if(sub==="guests")renderGuests();else if(tab==="cafe")CAFE.home();else if(tab==="dorp")renderVillage();else renderMore();
 renderNav();if(tab!=="dorp")view.scrollTop=0;screenIn("t:"+tab+(sub||""),false)}
function screenIn(key,game){setTimeout(syncHist,0);if(W.scr===key)return;const first=W.scr===undefined;W.scr=key;if(first||game||tab==="cafe")return;view.classList.remove("vin");void view.offsetWidth;view.classList.add("vin")}
/* van het café naar het dorp zoomt de camera uit, en terug weer in */
async function goTab(k){if(k===tab&&!sub){if(k==="dorp")view.scrollTo({top:0,behavior:S.calm?"auto":"smooth"});return}if(W.zm)return;const a=sub?"":tab,c=CAFE.calm();W.zm=true;
 try{if(a==="cafe"&&k==="dorp"&&!c)await CAFE.zoomOut();if(a==="dorp"&&k==="cafe"&&!c){const v=$(".vmap"),b=$(".vcf");if(v&&b&&view.scrollTop<260){const r=b.getBoundingClientRect(),q=v.getBoundingClientRect();v.style.transformOrigin=`50% ${r.top-q.top+r.height*.6}px`;await v.animate([{transform:"none",opacity:1},{transform:"scale(2.300)",opacity:0}],{duration:320,easing:"ease-in"}).finished.catch(()=>{})}}}finally{W.zm=false}
 if(a==="cafe"&&k==="dorp")W.vy=0;tab=k;sub=null;render();if(a==="dorp"&&k==="cafe")CAFE.zoomIn();if(a==="cafe"&&k==="dorp"&&!c){const v=$(".vmap");v.style.transformOrigin="50% 230px";v.animate([{transform:"scale(1.900)",opacity:0},{transform:"none",opacity:1}],{duration:380,easing:"cubic-bezier(.2,.8,.3,1)"})}}
/* niveau, sterren en instellingen: dezelfde balk in café en dorp */
const hudHTML=()=>{const lv=cafeLv(),st=totalStars(),a=lvNeed(lv),b=lvNeed(lv+1);return`<button class="lvchip" data-act="roadmap" aria-label="Café level ${lv}, ${st} of ${b} stars"><span class="lvn">${lv}</span><span class="lvt"><b>Café level ${lv}</b><i class="bar"><i style="transform:scaleX(${Math.max(0,Math.min(1,(st-a)/(b-a)))})"></i></i></span><span class="lvs">${STARI}${st}/${b}</span></button><button class="iconbtn" data-act="settings" aria-label="Settings">${ic("gear")}</button>`};
const topbar=(t,back)=>`<header class="top">${back?`<button class="iconbtn" data-act="subback" aria-label="Back">${ic("back")}</button>`:""}<h1>${t}</h1><button class="iconbtn" data-act="settings" aria-label="Settings">${ic("gear")}</button></header>`;
const BOLT=`<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M13 2L5 14h6l-1 8 8-12h-6z" fill="currentColor"/></svg>`;
const LOCK=`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round"/></svg>`;
const STARI=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.500 7 .9-5.100 4.900 1.300 7L12 18l-6.200 3.300 1.300-7L2 9.400l7-.9z" fill="currentColor"/></svg>`;
/* hints: elke dag aangevuld, en een extra na elke drie bestellingen */
function dayHints(){const d=dayNo();if(S.hintDay===d)return;S.hintDay=d;if(S.hints<HINTDAY)S.hints=HINTDAY;save()}
const addHints=n=>{S.hints=Math.min(99,S.hints+n)};
/* ---- Niveaus: sterren openen gerechten, spellen en nieuwe gasten ---- */
const LVT=[
 {need:0,items:[{t:"mode",id:"level"},{t:"capy",id:"Yuzu"},{t:"capy",id:"Mochi"}]},
 {need:6,items:[{t:"mode",id:"vorm"},{t:"capy",id:"Boba"},{t:"more",id:"school",name:"Capy School"}]},
 {need:15,items:[{t:"mode",id:"stoom"},{t:"capy",id:"Latte"},{t:"more",id:"daily",name:"Dish of the day"}]},
 {need:27,items:[{t:"mode",id:"etage"},{t:"capy",id:"Noa"},{t:"more",id:"league",name:"Best Capi Café"}]},
 {need:42,items:[{t:"mode",id:"nacht"},{t:"capy",id:"Pip"},{t:"more",id:"rush",name:"Rush Orders"}]},
 {need:60,items:[{t:"mode",id:"groei"},{t:"capy",id:"Kiki"},{t:"hint",n:3}]},
 {need:80,items:[{t:"more",id:"zen",name:"Zen"},{t:"capy",id:"Baron"}]}];
/* na niveau 7 komt er elke 35 sterren iets nieuws: om en om een gast en iets voor het café */
["Sunny","Skipper","Sage","Rocco","Luna","Truffle","Cosmo","Ziggy","Pearl"].forEach((n,i)=>{LVT[8+i*2]={need:80+35*(2+i*2),items:[{t:"capy",id:n},{t:"hint",n:2}]}});
const lvNeed=l=>l<=LVT.length?LVT[l-1].need:80+35*(l-7),lvItems=l=>l<=LVT.length?LVT[l-1].items:[{t:"hint",n:3}];
const sumO=o=>o?Object.values(o).reduce((a,v)=>a+(typeof v==="number"?v:0),0):0;
const totalStars=()=>MKEYS.reduce((a,m)=>a+sumO(S[MODES[m].d]),0)+Object.keys(S.dailyDone).length*2+sumO(S.adone);
function lvAt(s){let l=1;while(s>=lvNeed(l+1))l++;return l}
function spBar(prev){const L=lvAt(prev),a=lvNeed(L),b=lvNeed(L+1);return `<div class="progress sp" id="sp"><div class="lbl"><span>Café level <b id="spL">${L}</b></span><span class="spc" id="spc">${STARI}<b id="stc">${prev}</b>/<span id="stb">${b}</span></span></div><div class="bar"><i id="winbar" style="transform:scaleX(${Math.min(1,(prev-a)/(b-a))})"></i></div></div>`}
function starFly(prev,now,delay,host=dlg){const d=now-prev;if(d<=0)return;let cur=prev;const src=[...host.querySelectorAll(".stars svg.on")],tgt=()=>$("#spc"),n=Math.min(d,6);
 const bump=k=>{cur=Math.min(now,prev+Math.round(d*(k+1)/n));let L=lvAt(cur);const a=lvNeed(L),b=lvNeed(L+1),c=$("#stc"),bar=$("#winbar"),sl=$("#spL");if(!c)return;
  if(sl&&+sl.textContent!==L){sl.textContent=L;$("#stb").textContent=b;bar.style.transition="none";bar.style.transform="scaleX(0)";requestAnimationFrame(()=>{bar.style.transition=""});$("#sp").classList.add("lvflash");tone(1047,.2,"triangle",.08)}
  c.textContent=cur;$("#stb").textContent=b;bar.style.transform=`scaleX(${Math.min(1,(cur-a)/(b-a))})`;const sc=$("#spc");sc.classList.remove("bump");requestAnimationFrame(()=>sc.classList.add("bump"));tone(660+k*90,.09,"triangle",.07);hap(6)};
 for(let k=0;k<n;k++)setTimeout(()=>{const s=src.length?src[k%src.length]:null,T=tgt();if(!T){bump(k);return}const tr=T.getBoundingClientRect(),sr=s?s.getBoundingClientRect():{left:tr.left,top:tr.top-80,width:30,height:30};
  const f=document.createElement("i");f.className="flystar";f.style.position="fixed";f.innerHTML=STARI;f.style.left=sr.left+sr.width/2-14+"px";f.style.top=sr.top+sr.height/2-14+"px";host.appendChild(f);
  const dx=tr.left+14-(sr.left+sr.width/2),dy=tr.top+tr.height/2-(sr.top+sr.height/2);
  const an=f.animate([{transform:"translate(0,0) scale(1)"},{transform:`translate(${dx*.45}px,${dy*.45-70}px) scale(1.25)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(.55)`}],{duration:620,easing:"cubic-bezier(.5,0,.6,1)"});
  an.onfinish=()=>{f.remove();bump(k);}},delay+k*170)}
const cafeLv=()=>lvAt(totalStars());
const lvOf=(t,id)=>{const i=LVT.findIndex(l=>l.items.some(x=>x.id===id&&(!t||x.t===t)));return i<0?1:i+1};
/* beta mode (zeven keer op de titel van Settings tikken) zet alle sloten open zonder iets in de voortgang te veranderen */
const isOpen=id=>!!S.beta||cafeLv()>=lvOf("",id)||!!(MODES[id]&&doneOf(id));
const starsTo=id=>Math.max(0,lvNeed(lvOf("",id))-totalStars());
const lockMsg=id=>`Opens at café level ${lvOf("",id)}. ${plur(starsTo(id),"more star")}.`;
const owned=()=>{if(S.beta)return CAPYS.slice();const L=cafeLv();return CAPYS.filter(c=>c.name==="Flurry"?S.flurry:L>=lvOf("capy",c.name))};
/* alles wat er sinds het vorige niveau bij kwam, precies één keer */
function lvGain(){const now=cafeLv(),from=S.lvSeen||1;if(now<=from)return null;const items=[];for(let l=from+1;l<=now;l++){lvItems(l).forEach(x=>{items.push(x);if(x.t==="hint")addHints(x.n);if(x.t==="mode")(S.fresh=S.fresh||[]).push(x.id);if(x.t==="capy")(S.guest=S.guest||[]).push(x.id)})}S.lvSeen=now;return{lv:now,items}}
const itemIc=x=>x.t==="look"?`<span class="lki">${lookPic(x.k,LOOK[x.k].find(q=>q.id===x.id))}</span>`:x.t==="capy"?capyFace(capy(x.id)):x.t==="hint"?ic("hint"):x.t==="mode"?`<svg viewBox="0 0 48 48" aria-hidden="true">${DISH[MODES[x.id].ic]}</svg>`:({school:CAPI,daily:CALI,league:TROPHY,rush:BOLT,zen:ZENI})[x.id];
const itemTx=x=>x.t==="look"?[lookName(x.k,x.id),"for your café"]:x.t==="capy"?[x.id,"new guest"]:x.t==="hint"?[plur(x.n,"hint"),"a thank-you"]:x.t==="mode"?[MODES[x.id].dish,MODES[x.id].name]:[x.name,"under Extras"];
const itemsHTML=a=>`<div class="lvis">${a.map(x=>{const[b,s]=itemTx(x);return`<span class="lvi">${itemIc(x)}<b>${b}</b><small>${s.replace("&","&amp;")}</small></span>`}).join("")}</div>`;
function roadmap(){const L=cafeLv(),s=totalStars();let rows="";for(let l=1;l<=LVT.length+1;l++){const ok=L>=l,it=lvItems(l);rows+=`<div class="rmr ${ok?"ok":l===L+1?"next":""}"><span class="rmn">${l}</span><span class="rmt">${it.map(x=>x.t==="mode"?`<b>${MODES[x.id].dish}</b> (${MODES[x.id].name.replace("&","&amp;")})`:itemTx(x)[0]).join(", ")}${l>LVT.length?" at every level after that":""}</span><span class="rmi">${it.filter(x=>x.t==="capy"||x.t==="look"||x.t==="mode").slice(0,2).map(itemIc).join("")}</span><span class="rms">${ok?CHECKI:`${STARI}${lvNeed(l)}`}</span></div>`}
 dlg.className="sheet";dlg.innerHTML=`<div class="grab"></div><h2>Café level ${L}</h2><p class="intro">Every star you earn counts. You have ${s}, level ${L+1} needs ${lvNeed(L+1)}.</p><div class="rm">${rows}</div><button class="btn quiet" data-act="close" autofocus>Close</button>`;dlg.showModal();const n=dlg.querySelector(".rmr.next"),b=dlg.querySelector(".rm");if(n&&b)b.scrollTop=n.offsetTop-b.offsetTop-b.clientHeight/2+30}
