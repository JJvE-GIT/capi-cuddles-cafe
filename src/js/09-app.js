/* ---- Instellingen, knoppen en opstarten ---- */
function settings(){const y=dlg.open&&dlg.classList.contains("setdlg")?dlg.scrollTop:0;
 const sw=(k,on,l,t)=>`<button class="row swr" role="switch" aria-checked="${!!on}" data-act="toggle" data-k="${k}"><span>${l}${t?`<small class="rowsub">${t}</small>`:""}</span><i class="sw"></i></button>`,
 seg=(k,l,v,o)=>`<div class="row"><span>${l}</span><span class="seg" role="group" aria-label="${l}">${o.map(([x,t])=>`<button data-act="seg" data-k="${k}" data-x="${x}" aria-pressed="${x===v}">${t}</button>`).join("")}</span></div>`,
 vol=(k,l,v)=>`<div class="row vrow"><span>${l}</span><input type="range" min="0" max="100" step="5" value="${v}" style="--v:${v}%" data-vol="${k}" aria-label="${l} volume"></div>`;
 dlg.className="sheet setdlg";dlg.innerHTML=`<div class="grab"></div><h2 data-act="betatap">Settings</h2>${S.betaOn?`<div class="sbox">${sw("beta",S.beta,"Beta mode","Everything is unlocked. Puzzles you solve still count.")}</div>`:""}${S.prof?`<button class="setprof" data-act="profedit">${avaSVG(S.prof.ava)}<span><b>${String(S.prof.name).replace(/</g,"&lt;")}</b><small>Your name and look</small></span>${CHEV}</button>`:""}
 <p class="sect">Sound</p><div class="sbox">${vol("sound","Sound effects",S.sound?Math.round((S.vol??1)*100):0)}${vol("music","Music",S.music?Math.round((S.mvol??1)*100):0)}${sw("haptics",S.haptics,"Vibration")}</div>
 <p class="sect">Puzzles</p><div class="sbox">${seg("after","After a capy",S.autoX?"x":S.auto?"dots":"no",[["no","Nothing"],["dots","Dots"],["x","Xs"]])}${sw("glow",S.glow!==false,"Highlight a color on touch")}${sw("clock",!S.noclock,"Show the timer")}${sw("quick",S.quick,"Quick service","Skip finishing the dish and go straight to the next order.")}</div>
 <p class="sect">Display</p><div class="sbox">${seg("theme","Colors",S.theme||"auto",[["auto","Auto"],["light","Light"],["dark","Dark"]])}${sw("cb",S.cb,"Colorblind patterns")}${sw("calm",S.calm,"Calm mode","Fewer animations and less movement.")}</div>
 <div class="setlist">${isStandalone()||onArtifactHost()?"":`<button data-act="install"><span>Play as an app</span>${CHEV}</button>`}<button data-act="savesheet"><span>Save or transfer progress</span>${CHEV}</button><button data-act="replaytut"><span>Replay the tutorial</span>${CHEV}</button>${matchMedia("(hover:hover)").matches?`<button data-act="keys"><span>Mouse and keyboard</span>${CHEV}</button>`:""}<button data-act="about"><span>About Capi Café</span>${CHEV}</button></div><button class="linkbtn setreset" data-act="reset">Start over</button><button class="btn setdone" data-act="close">Done</button>`;
 if(!dlg.open)dlg.showModal();else dlg.style.animation="none";setTimeout(()=>dlg.style.animation="",50);dlg.scrollTop=y;
}
/* zeven snelle tikken op de titel: dan staat beta mode voortaan bij de instellingen */
let btN=0,btT=0;
function betaTap(){const n=Date.now();btN=n-btT<600?btN+1:1;btT=n;if(btN<7)return;btN=0;if(S.betaOn)return;S.betaOn=true;save();sfx.gift();hap([12,30,12]);settings();dlg.scrollTop=0;toast("Beta mode is now in your settings.")}
/* aan: alle sloten open. Uit: wat nog niet echt vrij is, gaat ook van de bonnen, de wensen en de muur. */
function betaSet(){if(CAFE.busy())return toast("Go back to the café first.");S.beta=!S.beta;
 if(!S.beta){const own=owned().map(c=>c.name),s=S.shift;if(s&&s.o&&s.o.slice(s.k).some(o=>!isOpen(o.m)||o.w.some(w=>!own.includes(w))))s.k=9;
  if(S.wish)S.wish=S.wish.filter(x=>own.includes(x.w)&&(x.k!=="make"||isOpen(x.m))&&(x.k!=="with"||own.includes(x.g))&&(!["rush","daily"].includes(x.k)||isOpen(x.k)));
  for(const k of LOOKK)if(S.look&&S.look[k]&&!lookOpen(LK(k)))delete S.look[k]}
 save();sfx.plop();hap(10);lookSet();CAFE.restyle();render();settings()}
/* wat een schakelaar of keuze in de opslag verandert */
function setOpt(k,x){if(k==="after"){S.auto=x==="dots";S.autoX=x==="x"}else if(k==="theme"){if(x==="auto")delete S.theme;else S.theme=x}else if(k==="glow")S.glow=S.glow===false;else if(k==="clock")S.noclock=!S.noclock;else S[k]=!S[k];
 save();syncRoot();if(onBoard())paint()}
function keysSheet(){dlg.className="sheet";dlg.innerHTML=`<div class="grab"></div><h2>Mouse and keyboard</h2><dl class="keys">${[["Click","Mark or clear an X"],["Double-click or right-click","Place a capy"],["Drag","Mark several Xs"],["Hold a capy","Cross out everything it blocks"],["Arrow keys","Move over the board"],["Enter and Space","X and capy"],["Z and Y","Undo and redo"],["H","Hint"],["F","Focus"],["N","Day or night"],["Page Up and Down","Another cake layer, or roll the sushi"],["Esc","Back"]].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl><button class="btn" data-act="close">Got it</button>`}
function shareLink(){return /^https?:/.test(location.protocol)&&!onArtifactHost()?"\n"+location.origin+location.pathname:""}
async function doShare(){const text=$("#sharetxt").textContent+shareLink(),b=$("[data-act=share]");try{if(navigator.share){await navigator.share({text});return}await navigator.clipboard.writeText(text);b.textContent="Copied"}catch(e){if(e&&e.name==="AbortError")return;b.textContent="Select the text to share"}}
const shut=()=>{if(dlg.open)dlg.close();dlg.className=""};
/* weg van het bord: terug naar waar je vandaan kwam */
function goBack(to){talkEnd();persist();const r=to||W.ret||{tab:"cafe"};G=null;shut();tab=r.tab;sub=r.sub||null;render()}
/* een eerder opgelost bord nog eens, vanuit het dorp */
function playAgain(m,i){shut();goPlay();const L=MODES[m].L[i];start(m==="groei"?L[0]:L,m,m==="groei"?i*10:i)}
/* de tegels onder Extras */
function moreGo(k){if(k==="stats")return statsSheet();if(k==="install")return installApp();if(k!=="advent"&&k!=="guests"&&!isOpen(k))return toast(lockMsg(k));
 if(k==="school"||k==="advent"||k==="guests"){sub=k;return render()}
 return({daily:dailyCal,rush:rushIntro,zen:zenSheet,league:()=>S.prof?lgSheet():profSheet(true)})[k]()}
const onBoard=()=>G&&!G.over&&CAFE.phase()==="puzzel";
document.addEventListener("click",e=>{
 const t=e.target.closest("[data-wish],[data-wswap],[data-stick],[data-rec],[data-lk],[data-look],[data-guest],[data-gtab],[data-bath],[data-again],[data-vf],[data-more],[data-pava],[data-dday],[data-les],[data-door],[data-advent],[data-zen],[data-tab],[data-act],[data-sky],[data-floor],.rolb");if(!t||t.disabled)return;
 const ds=t.dataset;
 if(!(G&&!dlg.open)&&ds.act!=="betatap")sfx.ui();
 if(ds.wish)return wishGo(+ds.wish);
 if(ds.wswap)return wishSwap(+ds.wswap);
 if(ds.stick)return stickSheet(ds.stick);
 if(ds.rec)return recTap(ds.rec);
 if(ds.lk)return lookSheet(ds.lk);
 if(ds.look)return lookPick(ds.look);
 if(ds.tab)return void goTab(ds.tab);
 if(ds.guest!==undefined)return guestSheet(+ds.guest);
 if(ds.gtab){W.gtab=ds.gtab;renderGuests();view.scrollTop=0;return save()}
 if(ds.bath!==undefined)return bathSheet(+ds.bath);
 if(ds.again){const[m,i]=ds.again.split("|");return playAgain(m,+i)}
 if(ds.vf!==undefined)return villageFilter(ds.vf);
 if(ds.more)return moreGo(ds.more);
 if(ds.zen)return zenStart(+ds.zen);
 if(ds.les!==undefined){const li=+ds.les;if(!lesOpen(li))return toast("Finish the previous lesson first.");shut();return lesStart(li)}
 if(ds.door!==undefined)return advTap(+ds.door);
 if(ds.advent!==undefined){shut();return advStart(+ds.advent)}
 if(ds.floor!==undefined){if(onBoard())gotoFloor(+ds.floor,true);return}
 if(ds.roll){if(onBoard())rollBy(+ds.roll);return}
 if(ds.sky!==undefined){if(onBoard()&&!G.anim)setSky(+ds.sky,true);return}
 if(ds.pava){W.pava=ds.pava;$$(".pfa").forEach(b=>b.classList.toggle("on",b.dataset.pava===ds.pava));const st=$("#pfst");if(st)st.innerHTML=stallSVG(ds.pava,MYCOL(),favMode());return}
 if(ds.dday!==undefined)return dailyPlay(+ds.dday);
 switch(ds.act){
  case"close":return shut();
  case"settings":return settings();
  case"betatap":return betaTap();
  case"roadmap":return roadmap();
  case"look":return lookSheet();
  case"subback":sub=null;return render();
  case"quit":return goBack();
  case"omenu":return goBack({tab:"cafe"});
  case"dnow":shut();return CAFE.serveNow(ds.m);
  case"dall":shut();return CAFE.serveAll(ds.m);
  case"nextbath":return CAFE.order();
  case"invite":{const c=CAPYS[+ds.g];shut();CAFE.invite(c.name);toast(`${c.name} is on the way!`);sub=null;tab="cafe";return render()}
  case"toschool":return goBack({tab:"meer",sub:"school"});
  case"rules":return G&&G.tut===null?rulesDlg(false):undefined;
  case"zoom":return onBoard()?setZoom((G.z||1)>1.01?1:G.n>=10?2.2:1.7):undefined;
  case"focus":return onBoard()&&!G.anim?CAFE.focus():undefined;
  case"nudge":return stuckTip();
  case"replay":return G&&G.over?replaySolve(CAFE.dbg.P.W):undefined;
  case"share":return doShare();
  case"league":return S.prof?lgSheet():profSheet(true);
  case"profedit":return profSheet(false);
  case"pfdice":{const i=$("#pfn");if(i)i.value=funnyName();return}
  case"pfsave":return pfSave();
  case"zen":return zenSheet();
  case"zennext":return zenStart(G?G.n:S.zenSize||8);
  case"zenresume":{const c=S.part.zen;shut();goPlay();return start(c.zl,"zen",c.idx)}
  case"sgo":shut();goPlay();return rushGo();
  case"skipb":return rushSkip();
  case"tutgo":shut();if(G&&G.tut!==null)setTimeout(()=>{if(G&&G.tut!==null)drawTut()},300);return;
  case"skiptut":talkEnd();S.knuffelSeen=true;G.tut=null;S.tut=true;G.cells=G.cells.map((v,i)=>v===1?G.init[i]:v);G.hist=[];$(".tools").innerHTML=toolsHTML();$("#coach").textContent=coachText();drawTut();paint();CAFE.layout();return persist();
  case"lesskip":{if(!G||!G.les)return;const li=G.les.li;talkEnd();S.school=S.school||{};S.school[li]=Math.max(S.school[li]||0,1);save();return lesPractice(li)}
  case"undo":{let h;while((h=G.hist.pop())){const live=h.filter(([i])=>G.cells[i]<2);if(live.length){(G.redo=G.redo||[]).push(live.map(([i])=>[i,G.cells[i]]));live.forEach(([i,v])=>G.cells[i]=v);gotoFloor(live[0][0]/G.NN|0);break}}lastTap.i=-1;sfx.erase();paint();$("#coach").textContent=coachText();return persist()}
  case"redo":{const r=(G.redo||[]).pop();if(!r)return;const live=r.filter(([i])=>G.cells[i]<2);if(!live.length)return paint();G.hist.push(live.map(([i])=>[i,G.cells[i]]));live.forEach(([i,v])=>G.cells[i]=v);gotoFloor(live[0][0]/G.NN|0);sfx.tick();paint();return persist()}
  case"clearsheet":{dlg.className="sheet";dlg.innerHTML=`<div class="grab"></div><h2>Tidy up</h2><p class="intro">What do you want to clear?</p><button class="btn quiet" data-act="clear">Only the Xs${G.F>1?" on this layer":""}</button>${G.mode==="school"?"":`<button class="btn quiet" data-act="restart">Restart the whole puzzle</button><p class="tip">Restarting removes all your capys and Xs. Your time, mistakes and hints still count.</p>`}`;return dlg.showModal()}
  case"restart":{shut();if(!onBoard()||!G.init)return;G.cells=G.init.slice();if(G.steam){G.hid=[...G.l.m].map(Number);G.C=pairCtx(G.n,G.reg,G.F,G.reg2,G.hid);G.cells.forEach((v,i)=>{if(v===2)pairLift(pairClear(i))});$$(".cell").forEach(c=>{c.dataset.v="?"});CAFE.skin()}G.hist=[];G.redo=[];G.hearts=new Set();$$(".heart").forEach(h=>h.remove());lastTap.i=-1;sfx.erase();paint();$("#coach").textContent="The board is empty again. Fresh start!";return persist()}
  case"clear":{shut();if(!onBoard())return;const ch=[];G.cells.forEach((v,i)=>{if(v===1&&(i/G.NN|0)===G.fl)ch.push([i,0])});if(ch.length){setCells(ch);paint();persist()}return}
  case"hint":{if(!onBoard())return;if(G.mode!=="zen"&&G.mode!=="school"&&!(S.hints>0)){dlg.className="sheet";dlg.innerHTML=`<div class="grab"></div><div class="sh-h"><span class="sh-ic">${ic("hint")}</span><div><h2>Out of hints</h2><p>Tomorrow you’ll have ${HINTDAY} again.</p></div></div><p class="intro">You also get a hint for every full round of three orders${isOpen("school")?", and for every Capy School diploma":""}. The small tips from your guests are always free.</p><button class="btn" data-act="close">Got it</button>`;return dlg.showModal()}return hint()}
  case"install":shut();return installApp();
  case"instx":S.installDismissed=true;save();return render();
  case"about":return aboutSheet();
  case"savesheet":return saveSheet();
  case"codecopy":return codeCopy();
  case"codeshare":return codeShare();
  case"codeload":return codeLoad();
  case"codeapply":return codeApply();
  case"advshare":return advShare();
  case"seg":setOpt(ds.k,ds.x);$$(`.seg [data-k="${ds.k}"]`).forEach(b=>b.setAttribute("aria-pressed",b===t));return;
  case"toggle":if(ds.k==="beta")return betaSet();setOpt(ds.k);t.setAttribute("aria-checked",t.getAttribute("aria-checked")!=="true");return;
  case"keys":return keysSheet();
  case"replaytut":S.tut=false;save();shut();return toast("The tutorial starts with your next new waffle.");
  case"reset":if(ds.sure){const s=S.sound;S=fresh();S.sound=s;save();shut();G=null;W.ret=null;tab="cafe";sub=null;render();return firstOrder()}ds.sure="1";t.textContent="Tap again to erase everything";return;
 }
});
document.addEventListener("keydown",e=>{const k=e.key.toLowerCase(),cmd=e.ctrlKey||e.metaKey,hit=a=>{const b=$(`#game [data-act=${a}]`);if(b&&!b.disabled){e.preventDefault();b.click()}};
 if((e.key==="Enter"||e.key===" ")&&e.target.closest&&e.target.closest("svg [role=button]")){e.preventDefault();return e.target.closest("[role=button]").dispatchEvent(new MouseEvent("click",{bubbles:true}))}
 if(dlg.open||e.altKey||e.target.matches("input,textarea"))return;
 if(k==="escape"&&navDeep()){e.preventDefault();return backAction()}
 if(!onBoard()||G.anim)return;
 if(k==="z"&&!(cmd&&e.shiftKey))return hit("undo");if(k==="y"||k==="z")return hit("redo");if(cmd)return;
 if(k==="n"&&G.reg2)setSky(1-G.m,true);if(k==="f")CAFE.focus();if(k==="h")hit("hint")});
/* het scherm blijft aan zolang je puzzelt */
let WL=null;async function awake(){const want=!!G&&!document.hidden;try{if(want&&!WL&&navigator.wakeLock){WL=navigator.wakeLock.request("screen");const l=WL=await WL;l.addEventListener("release",()=>{if(WL===l)WL=null})}else if(!want&&WL&&WL.release){const l=WL;WL=null;await l.release()}}catch(e){WL=null}}
setInterval(awake,5000);
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(G)persist();save()}else if(!G&&S.hintDay!==dayNo()&&!dlg.open)render()});
/* ---- Opstarten ---- */
$("#rotc").innerHTML=`<svg viewBox="-92 -92 184 184"><rect x="-50" y="-88" width="100" height="176" rx="18" fill="var(--surface)" stroke="currentColor" stroke-width="6"/><path d="M-12-76h24" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><g transform="translate(0 10) scale(.5)">${face(CAPYS[1])}</g></svg>`;
/* wie net begint krijgt meteen de eerste bestelling, met uitleg */
function firstOrder(){CAFE.newShift(["level","level","level"]);CAFE.order()}
if(!S.lvSeen)S.lvSeen=cafeLv();
if(bakRestored)setTimeout(()=>toast("Your save had a problem, so we loaded your backup."),1200);
render();
if(!/^#(herstel|restore)=/.test(location.hash)){if(!S.tut&&!doneCount())firstOrder()}
{const sp=document.getElementById("splash");setTimeout(()=>{sp.classList.add("out");setTimeout(()=>sp.remove(),450)},isStandalone()?900:250)}
