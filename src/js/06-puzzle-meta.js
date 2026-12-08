/* wie er met je meedenkt: de eerste gast aan het luik */
const bestFriend=()=>G&&G.duo&&capy(G.duo[0])||CAPYS[0];
/* ---- Vastgelopen ---- */
function freeCellsUnits(){const bl=pairBlocked();return G.C.units.filter(u=>u.full&&u.c.filter(x=>G.cells[x]===2).length<2).map(u=>({k:u.k,f:u.f,m:u.m,c:u.c.filter(x=>G.cells[x]===0&&!bl.has(x))}))}
function stuckTip(){if(!G||G.over)return;const all=freeCellsUnits().filter(u=>u.c.length>0).sort((a,b)=>a.c.length-b.c.length),u=all.find(x=>x.c.length>=2)||all[0];if(!u)return;G.nudged=true;G.lastProg=G.time;
 if(G.F>1&&u.f!==G.fl)gotoFloor(u.f);if(u.m!==undefined)setSky(u.m);
 u.c.forEach(x=>{const el=$(`.cell[data-i="${x}"]`);if(el){el.classList.add("nudgehl");setTimeout(()=>el.classList.remove("nudgehl"),3500)}});
 const name=u.k==="color"?"this color":`this ${u.k}`;$("#coach").innerHTML=`${bestFriend().name}: take a look at ${name}. ${u.c.length===1?"Only one spot is left there":`Only ${u.c.length} spots are left there`}.`;CAFE.react("talk");tone(880,.08,"sine",.05);persist()}
function stuckTick(){if(!G||G.over||G.mode==="rush"||G.tut!==null)return;
 if(G.time-(G.lastAct??G.time)>=25&&!G.zz){G.zz=true;CAFE.react("zz")}
 const st=G.time-(G.lastProg??G.time);
 if(st>=60&&!G.nudgeOffered){G.nudgeOffered=true;G.zz=false;$("#coach").innerHTML=`${bestFriend().name}: are you stuck? <button class="nudgeb" data-act="nudge">Small tip</button>`;CAFE.react("talk")}
 else if(G.nudged&&st>=60&&!G.hintPulse){G.hintPulse=true;const hb=$("#hintb");if(hb)hb.classList.add("pulseh");$("#coach").textContent=`${bestFriend().name}: still tricky? A hint shows you a real move.`}}
/* ---- Regelplaatjes ---- */
function miniRule(kind){const C=(x,y,f)=>`<rect x="${x*10}" y="${y*10}" width="9" height="9" rx="2" fill="${f}"/>`,X=(x,y)=>`<path d="M${x*10+2.500} ${y*10+2.500}l4 4M${x*10+6.500} ${y*10+2.500}l-4 4" stroke="var(--ink)" stroke-width="1.600" stroke-linecap="round"/>`,CP=(x,y)=>`<circle cx="${x*10+4.500}" cy="${y*10+4.500}" r="3.600" fill="#A9683A"/><circle cx="${x*10+4.500}" cy="${y*10+5.500}" r="1.800" fill="#C98E5E"/>`;let s="";
 for(let y=0;y<3;y++)for(let x=0;x<3;x++){const reg=kind==="color"?(x===0||y===2?"var(--r2)":"var(--r4)"):kind==="pair"?(y<2&&x<2?"var(--r5)":"var(--r3)"):"var(--surface2)";s+=C(x,y,reg)}
 if(kind==="color"){s+=CP(1,0);[[0,0],[0,1],[0,2],[1,2],[2,2]].forEach(([x,y])=>{});[[2,0],[1,1],[2,1]].forEach(([x,y])=>s+=X(x,y))}
 if(kind==="row"){s+=CP(1,1);[[0,1],[2,1],[1,0],[1,2]].forEach(([x,y])=>s+=X(x,y))}
 if(kind==="raak"){s+=CP(1,1);[[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2]].forEach(([x,y])=>s+=X(x,y))}
 if(kind==="pair"){s+=CP(0,0)+CP(1,1);[[2,0],[2,1],[0,2],[1,2],[2,2]].forEach(([x,y])=>s+=X(x,y))}
 if(kind==="twee"){s+=CP(0,1)+CP(2,1)+CP(1,0)+CP(1,2);}
 if(kind==="above")s=`<rect x="2" y="12" width="26" height="14" rx="3" fill="var(--r3)"/><rect x="2" y="2" width="26" height="14" rx="3" fill="var(--r1)" stroke="var(--edge)" stroke-width="1"/>`+CP(1,.3)+`<path d="M12 21l6 4M18 21l-6 4" stroke="var(--berry)" stroke-width="2" stroke-linecap="round"/>`;
 if(kind==="sky")s=`<path d="M2 2h26L2 28z" fill="var(--r1)"/><path d="M28 2v26H2z" fill="var(--n0)"/><rect x="2" y="2" width="26" height="26" rx="3" fill="none" stroke="var(--edge)" stroke-width="1"/><circle cx="10" cy="10" r="4" fill="#F28A1E"/><path d="M24.500 21.500a5 5 0 01-6-6 5 5 0 106 6z" fill="#fff"/>`;
 if(kind==="vorm")s=`<path d="M4 2l7 6h8l7-6v15q0 11-11 11T4 17z" fill="var(--r1)"/><path d="M15 8v20M4 17h22" stroke="var(--edge)" stroke-opacity=".35" stroke-width="1.5"/>`+CP(.35,.9)+CP(1.65,.9);
 if(kind==="grow")s=`<rect x="1" y="17" width="11" height="11" rx="3" fill="var(--r6)"/><rect x="14" y="4" width="15" height="24" rx="4" fill="var(--r1)"/><path d="M6.500 13V5M3 8.500L6.500 5 10 8.500" stroke="var(--edge)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`+CP(1.700,1.700);
 if(kind==="rol")s=[0,1,2].map(y=>[0,1].map(x=>C(x,y,y===1?"var(--surface2)":"var(--r5)")).join("")).join("")+CP(0,0)+CP(0,2)+`<path d="M22 25q7-2 7-10t-7-10M25.500 1.500L22 5l4 3" stroke="var(--berry)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(kind==="steam")s=`<rect x="1" y="1" width="28" height="28" rx="3" fill="var(--r3)"/>`+CP(0,1)+CP(1,1)+`<g transform="translate(13 -12) scale(.24)" fill="var(--steam2)" stroke="var(--edge)" stroke-width="5">${CLOUD}</g><g transform="translate(13 8) scale(.24)" fill="var(--steam2)" stroke="var(--edge)" stroke-width="5">${CLOUD}</g>`;
 return `<svg viewBox="-1 -1 31 31" aria-hidden="true">${s}</svg>`}
/* ---- Gerecht van de dag: elke weekdag een eigen soort bord, week na week een ander ---- */
const CALI=`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 6h16v14H4zM4 11h16M8 3v5M16 3v5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const dateOfDay=d=>new Date(d*864e5+new Date().getTimezoneOffset()*6e4);
const dailyBoard=d=>{const L=DATA.daily[weekday(d)];return L[Math.floor((d+3)/7)%L.length]};
function dailyPlay(d){const today=dayNo();if(!isOpen("daily"))return toast(lockMsg("daily"));if(d>today)return;if(S.dailyDone[d])return toast(d===today?"You’ve already made today’s dish.":"You’ve already played this day.");if(dlg.open){dlg.close();dlg.className=""}goPlay();start(dailyBoard(d),"daily",d)}
/* onthoud waar je vandaan kwam, zodat terug ook echt terug is */
function goPlay(){if(!G||G.over)W.ret={tab,sub};G=null}
const STATI=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M10 20V5M15 20v-7M20 20V8" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg>`;
function statsSheet(){const n=o=>Object.keys(o||{}).length,modes=[...MKEYS.map(m=>[MODES[m].name.replace("&","&amp;"),doneOf(m),MODES[m].ic]),["Dish of the day",n(S.dailyDone)],["Advent",n(S.adone)]].filter(x=>x[1]);
 const tot=modes.reduce((a,x)=>a+x[1],0),fav=modes.slice().sort((a,b)=>b[1]-a[1])[0],dip=Object.values(S.school||{}).filter(v=>v>=2).length,perf=MKEYS.reduce((a,m)=>a+Object.values(S[MODES[m].d]).filter(v=>v>=3).length,0);
 const tile=(v,l)=>`<div class="stt"><b>${v}</b><span>${l}</span></div>`;
 dlg.className="sheet";dlg.innerHTML=`<div class="grab"></div><h2>Your stats</h2><div class="stg">${tile(tot,"puzzles solved")}${tile(totalStars(),"stars")}${tile(cafeLv(),"café level")}${tile(perf,"with 3 stars")}${tile(S.pbest||0,"best perfect streak")}${tile(S.dbest||curStreak(),"best daily streak")}${tile(owned().length,"guests met")}${tile(dip,"diplomas")}</div><div class="stl">${modes.map(([k,v,i])=>`<div>${i?dishSvg(i):`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON.star}</svg>`}<span>${k}<i class="bar"><i style="transform:scaleX(${v/fav[1]})"></i></i></span><b>${v}</b></div>`).join("")}</div><p class="tip">${tot?`You’ve played ${fav[0]} the most.`:"Solve a puzzle to start your stats."}</p><button class="btn quiet" data-act="close" autofocus>Close</button>`;dlg.showModal()}
function dailyCal(){if(!isOpen("daily"))return toast(lockMsg("daily"));const today=dayNo(),now=new Date(),y=now.getFullYear(),mo=now.getMonth(),first=new Date(y,mo,1),days=new Date(y,mo+1,0).getDate(),off=(first.getDay()+6)%7,d0=today-(now.getDate()-1);
 let cells="";for(let k=0;k<off;k++)cells+=`<span class="dc empty"></span>`;let missed=0,played=0;
 for(let k=1;k<=days;k++){const d=d0+k-1,dd=S.dailyDone[d],st=dd?(dd.late?"late":"done"):d===today?"today":d<today?"miss":"future";if(st==="miss")missed++;if(dd)played++;
  cells+=`<button class="dc ${st}" ${st==="miss"||st==="today"?`data-dday="${d}"`:"disabled"} aria-label="${MON[mo]} ${k}${dd?", played":st==="miss"?", missed, tap to catch up":st==="today"?", today":""}"><b>${k}</b>${dd?`<i>${dd.s?STARI.repeat(Math.max(1,Math.min(3,dd.s))):CHECKI}</i>`:st==="miss"?`<i class="plus">+</i>`:""}</button>`}
 const st=curStreak(),tdone=!!S.dailyDone[today];
 dlg.className="sheet";dlg.innerHTML=`<div class="grab"></div><h2>${MON[mo]} ${y}</h2><p class="intro">${played} ${played===1?"dish":"dishes"} this month · streak ${st} ${st===1?"day":"days"}${S.dbest>st?` · best ${S.dbest}`:""}</p><div class="dcal"><div class="dh">${["M","T","W","T","F","S","S"].map(x=>`<span>${x}</span>`).join("")}</div><div class="dg">${cells}</div></div>${missed?`<p class="tip">Missed a day? Tap it to catch up. Catch-ups don’t change your streak.</p>`:""}${tdone?`<p class="tip">Today’s dish is done. A new one arrives tomorrow.</p>`:`<button class="btn" data-dday="${today}">${S.part.daily&&S.part.daily.idx===today?`Continue today’s ${DISHN[DAYDISH[weekday(today)]].toLowerCase()}`:`Make today’s ${DISHN[DAYDISH[weekday(today)]].toLowerCase()}`}</button>`}<button class="btn quiet" data-act="close">Close</button>`;dlg.showModal()}
const MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
/* ---- Capy-school ---- */
const SCHOOL=DATA.school;
const LES=[
 {k:"pairdone",t:"A complete pair",d:"Two buddies that touch are a complete cuddle pair. No other capy can stand around them.",task:"Cross out every cell around the complete pair."},
 {k:"full",t:"Two per line",d:"Every row and column gets exactly two capys. Are they both seated? Then the rest of that line can go.",task:"Find the row or column with two capys and cross out the rest."},
 {k:"buddy",t:"One spot for the buddy",d:"A capy never stays alone. If only one cell of its color is free next to it, its buddy goes there.",task:"Find the capy that is still alone and seat its buddy."},
 {k:"noopt",t:"No room for this pair",d:"A pair always needs two cells that touch. If a cell has no spot next to it for a buddy, no capy can go there.",task:"Find the cells where a buddy can’t fit and cross them out."},
 {k:"inall",t:"Every way uses this cell",d:"Look at every way a pair can still fit. Is there a cell that is in all of them? Then a capy goes there.",task:"Find the cell that every way uses and place a capy."},
 {k:"ptouch",t:"The pair always touches",d:"Look at every way a cuddle pair can still fit. Is there a cell that every way touches? Then no capy of another color can go there.",task:"Cross out the cells the pair always touches."},
 {k:"plines",t:"Pairs fill the lines",d:"If a cuddle pair can only fit inside one row or column, its two capys fill that line. Every other cell in it gets an X.",task:"Find the line a pair fills and cross out the rest of it."}];
const CAPI=`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2.500 9 2.500 12 0v-5M22 9v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
function lesOpen(i){const done=k=>((S.school||{})[k]||0)>=2;return!!S.beta||done(i)||i===0||done(i-1)}
function schoolHTML(){S.school=S.school||{};const done=i=>(S.school[i]||0)>=2,nx=LES.findIndex((_,i)=>!done(i)&&lesOpen(i));
 return `<div class="school"><div class="schhead"><span class="sf">${CAPI}</span><div><h2>Capy School</h2><p>Your capy shows a trick, then you try it. ${LES.filter((_,i)=>done(i)).length} of ${LES.length} diplomas.</p></div></div>${LES.map((l,i)=>{const ok=done(i),open=lesOpen(i);return `<button class="les ${ok?"ok":""} ${!open?"locked":""} ${i===nx?"now":""}" data-les="${i}"><span class="ln">${ok?CHECKI:i+1}</span><span class="lt"><b>${l.t}</b><small>${ok?"Diploma earned":open?"Watch, then try":"Finish the previous lesson first"}</small></span><span class="lgo">${ok?"Again":open?"Start":LOCK}</span></button>`}).join("")}</div>`}
const SHORT=Object.fromEntries(LES.map(l=>[l.k,l.task]));
const plur=(n,w)=>n+" "+w+(n===1?"":"s");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function lesBoard(li,ex){const L=LES[li],X=SCHOOL[L.k][ex];if(!G)W.ret={tab:"meer",sub:"school"};start(X.l,"school",li*10+ex);G.cells=X.cells.slice();G.init=G.cells.slice();G.hist=[];G.les={li,ex,X,demo:ex===0};G.les.tgt=X.place!=null?[X.place]:X.t.map(a=>a[0]);paint();return X}
function stickClear(){$$(".stick").forEach(s=>s.remove());$$(".sticktip").forEach(s=>s.remove())}
function pointAt(i){stickClear();const b=$("#board");if(!b||!TK.pos||!G)return;const n=G.n,p=vis(i),tx=(p%n+.5)/n*100,ty=((p/n|0)+.5)/n*100,bw=b.clientWidth,ww=Math.min(bw/n*1.25,78)/bw*100,hx=TK.pos.x*100+TK.pos.dir*ww*.38,hy=TK.pos.y*100-ww*.42;
 const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("class","stick");s.setAttribute("viewBox","0 0 100 100");s.setAttribute("preserveAspectRatio","none");
 const dx=tx-hx,dy=ty-hy,L=Math.hypot(dx,dy),ex=tx-dx/L*2.2,ey=ty-dy/L*2.2;
 s.innerHTML=`<line x1="${hx}" y1="${hy}" x2="${ex}" y2="${ey}" stroke="#6B3E1E" stroke-width="1.700" stroke-linecap="round" pathLength="1" class="stl"/><line x1="${hx}" y1="${hy}" x2="${ex}" y2="${ey}" stroke="#B8763A" stroke-width=".900" stroke-linecap="round" pathLength="1" class="stl"/><circle cx="${ex}" cy="${ey}" r="1.500" fill="#FFD24D" stroke="#6B3E1E" stroke-width=".500" class="sttip"/>`;b.appendChild(s);
 const ring=document.createElement("i");ring.className="sticktip";ring.style.left=tx+"%";ring.style.top=ty+"%";b.appendChild(ring);tone(980,.05,"triangle",.04)}
function talkNear(cs,focus){if(!G)return;const n=G.n,N=n*n,cd=(a,c)=>Math.max(Math.abs((a/n|0)-(c/n|0)),Math.abs(a%n-c%n)),set=new Set(cs);let best=null,bs=1e9;
 for(let x=0;x<N;x++){if(G.reg[x]<0||set.has(x)||x===focus)continue;const d=cd(x,focus),near=Math.min(...cs.map(c=>cd(x,c)));const sc=Math.abs(d-1.6)*2+(near<1?3:0)+(x%n===0||x%n===n-1?.3:0);if(sc<bs){bs=sc;best=x}}
 if(best===null)best=focus;talkMove(best);setTimeout(()=>pointAt(focus),380)}
function demoGhost(i,bad){const c=$(`.cell[data-i="${i}"]`);if(!c)return;c.insertAdjacentHTML("beforeend",`<span class="pvghost tg ${bad?"bad":""}">${capyHead(CAPYS[1])}</span>`);if(bad){c.classList.remove("dbad");void c.offsetWidth;c.classList.add("dbad");sfx.bad();hap(15)}}
function demoClear(){stickClear();$$(".pvghost.tg").forEach(g=>g.remove());$$(".cell.dbad").forEach(c=>c.classList.remove("dbad"));$$(".cell.pvx").forEach(c=>c.classList.remove("pvx"));talkHL([])}
async function lesStart(li){const L=LES[li],X=lesBoard(li,0),tok=G;const ok=()=>G===tok&&!!G;const n=G.n,row=x=>x/n|0,col=x=>x%n;
 const b=$("#board");b.classList.add("animing");$(".tools").innerHTML=`<button class="tskip" data-act="lesskip">Skip the example</button>`;$("#coach").textContent=`Lesson ${li+1}: ${L.t}`;
 const say=async(m,ms=1900)=>{if(!ok())return false;talkBubble(m,false);bubbleAvoid(TK.b,TK.w,[...$$(".cell.tuthl")].map(c=>+c.dataset.i));await sleep(ms);return ok()};
 const walkCross=async cells=>{stickClear();for(const i of cells){if(!ok())return false;talkMove(i);await sleep(330);G.cells[i]=1;paint();sfx.tick();hap(4);const c=$(`.cell[data-i="${i}"]`);if(c){c.classList.add("hpop");setTimeout(()=>c.classList.remove("hpop"),350)}}return ok()};
 await sleep(650);if(!ok())return;const cn=x=>CADJ[G.reg[x]%n];
 try{
 if(L.k==="pairdone"){const[a,b]=X.cause,T=X.t.map(q=>q[0]);
  talkNear([a,b],a);talkHL([a,b]);await sleep(500);if(!await say("These two are buddies. They touch, so this cuddle pair is complete.",2500))return;
  talkNear([a,b,...T],T[0]);talkHL([a,b,...T]);await sleep(400);demoGhost(T[0],true);if(!await say("Nobody else may touch them, not even diagonally.",2300))return;demoClear();
  talkBubble("So everything around them can go!",false);if(!await walkCross(T))return;await sleep(700)}
 else if(L.k==="full"){const Cs=X.cause,T=X.t.map(q=>q[0]),inRow=row(Cs[0])===row(Cs[1]),ln=inRow?"row":"column",all=[...Array(n).keys()].map(k=>inRow?row(Cs[0])*n+k:k*n+col(Cs[0]));
  talkNear(all,Cs[0]);talkHL(all);await sleep(500);if(!await say(`Every ${ln} gets exactly two capys.`))return;
  talkHL(Cs);if(!await say(`In this ${ln}, both are already seated.`,2100))return;
  talkHL(all);demoGhost(T[0],true);if(!await say("A third one is one too many.",1900))return;demoClear();
  talkBubble(`So the rest of the ${ln} can go!`,false);if(!await walkCross(T))return;await sleep(700)}
 else if(L.k==="buddy"){const C=X.cause[0],Pp=X.place;
  talkNear([C],C);talkHL([C]);await sleep(500);if(!await say("This capy is still alone. It needs a buddy right next to it.",2400))return;
  const ring=G.C.nb[C].filter(x=>G.reg[x]===G.reg[C]);talkHL([C,...ring]);if(!await say(`The buddy must be ${cn(C)} too.`,1900))return;
  pointAt(Pp);demoGhost(Pp,false);if(!await say("Only one spot is left. There!",1700))return;demoClear();G.cells[Pp]=2;paint();sfx.hug();await sleep(1000)}
 else if(L.k==="noopt"){const T=X.t.map(q=>q[0]),kl=cn(T[0]),ar=[...Array(n*n).keys()].filter(x=>G.reg[x]===G.reg[T[0]]);
  talkNear(ar,T[0]);talkHL(ar);await sleep(500);if(!await say(`The ${kl} pair needs two free cells that touch.`,2300))return;
  talkHL(T);pointAt(T[0]);demoGhost(T[0],false);if(!await say("Say a capy sat here. Where would its buddy go?",2300))return;
  demoClear();demoGhost(T[0],true);if(!await say("Every spot next to it is taken, or breaks a row or column.",2500))return;demoClear();
  talkBubble("No buddy, no capy. So it gets an X!",false);if(!await walkCross(T))return;await sleep(700)}
 else if(L.k==="inall"){const Pp=X.place,Cs=X.cause,kl=cn(Pp),cap=[...Array(n*n).keys()].find(x=>G.cells[x]===2&&G.reg[x]===G.reg[Pp]),ops=cap!==undefined?[[Pp]]:Cs.filter(x=>x!==Pp&&G.C.nb[Pp].includes(x)).map(x=>[Pp,x]);
  talkNear(Cs,Pp);talkHL(Cs);await sleep(500);if(!await say(`Let’s try every way the ${kl} pair still fits.`,2100))return;
  for(const o of ops.slice(0,5)){if(!ok())return;demoClear();talkHL(Cs);o.forEach(x=>demoGhost(x,false));await sleep(950)}demoClear();
  pointAt(Pp);talkHL([Pp]);if(!await say("This cell is used every single time.",2000))return;
  talkBubble("So a capy goes here!",false);G.cells[Pp]=2;paint();sfx.capy(3);await sleep(1200)}
 else if(L.k==="ptouch"){const T=X.t.map(a=>a[0]),O=X.opts||[],ar=[...Array(n*n).keys()].filter(x=>G.reg[x]===X.area),kl=cn(ar[0]);
  talkNear(ar,ar[0]);talkHL(ar);await sleep(500);if(!await say(`The ${kl} pair needs two touching spots in this area.`,2300))return;
  if(!await say(`Let’s try every way it fits.`,1500))return;
  for(const o of O.slice(0,5)){if(!ok())return;demoClear();talkHL([...o,...T]);o.forEach(x=>demoGhost(x,false));pointAt(o[0]);await sleep(950)}demoClear();
  talkHL([...X.cause,...T]);talkNear([...X.cause,...T],T[0]);await sleep(400);if(!await say(`Every way touches ${T.length>1?"these cells":"this cell"}.`,2300))return;
  demoGhost(T[0],true);if(!await say("A capy of another color here would touch the pair. Not allowed!",2400))return;demoClear();
  talkBubble("So they get an X!",false);if(!await walkCross(T))return;await sleep(700)}
 else if(L.k==="plines"){const T=X.t.map(a=>a[0]),ln=X.kind,Rr=X.R,line=[...Array(n*n).keys()].filter(x=>Rr.includes(ln==="row"?row(x):col(x))),cf=X.conf,a0=[...Array(n*n).keys()].find(x=>G.reg[x]===cf[0].a),kl=cn(a0),capsIn=line.filter(x=>G.cells[x]===2),oc=[...new Set(cf.flatMap(z=>z.ops.flat()))];
  talkNear(line,line[0]);talkHL(line);await sleep(500);if(!await say(`This ${ln} needs two capys.`,1800))return;
  if(capsIn.length){talkHL(capsIn);if(!await say(`One is already here.`,1700))return}
  talkHL(oc);talkNear(oc,oc[0]);await sleep(400);if(!await say(`The ${kl} pair can only fit inside this ${ln}.`,2300))return;
  for(const o of cf[0].ops.slice(0,3)){if(!ok())return;demoClear();talkHL(oc);o.forEach(x=>demoGhost(x,false));pointAt(o[0]);await sleep(900)}demoClear();
  talkHL(line);if(!await say(capsIn.length?`Its capy plus the one already here: the ${ln} is full.`:`Its two capys fill the whole ${ln}.`,2400))return;
  talkNear(line,T[0]);demoGhost(T[0],true);if(!await say("No other capy fits.",1700))return;demoClear();talkBubble("Away they go!",false);if(!await walkCross(T))return;await sleep(700)}
 }catch(e){console.error("les",e)}
 if(!ok())return;S.school=S.school||{};S.school[li]=Math.max(S.school[li]||0,1);save();talkEnd();lesPractice(li)}
function lesPractice(li){const L=LES[li],X=lesBoard(li,1),tok=G;$("#coach").textContent=`Your turn! ${SHORT[L.k]}`;
 setTimeout(()=>{if(G!==tok)return;const fc=(G.les.X.cause&&G.les.X.cause[0])??G.les.tgt[0];talkNear([...(G.les.X.cause||[])],fc);setTimeout(()=>{if(G!==tok)return;talkBubble(`<span class="lesh">Your turn!</span>${SHORT[L.k]}`,false);bubbleAvoid(TK.b,TK.w,[...(X.cause||[]),...G.les.tgt]);setTimeout(()=>{if(G===tok&&!G.les.done)talkEnd()},2600)},400)},500)}
function lesCheck(){if(!G||!G.les||G.les.done||G.les.demo)return;const X=G.les.X,ok=X.place!=null?G.cells[X.place]===2:X.t.every(([i])=>G.cells[i]===1);if(!ok)return;G.les.done=true;G.over=true;clearInterval(timerId);sfx.win();hap([20,40,20]);CAFE.react("dance");
 const{li}=G.les;S.school=S.school||{};S.school[li]=2;save();talkEnd();setTimeout(()=>{talkMove(G.les.tgt[0]);talkHL(G.les.tgt);setTimeout(()=>talkBubble("Well done! That’s the trick.",false),380)},350);
 setTimeout(()=>{talkEnd();lesDiploma(li)},2300)}
function lesDiploma(li){S.schoolPaid=S.schoolPaid||{};const first=!S.schoolPaid[li];if(first){S.schoolPaid[li]=1;addHints(1)}S.fin=S.fin||{};const grad=LES.every((l,i)=>(S.school[i]||0)>=2)&&!S.fin.school;if(grad){S.fin.school=1;addHints(5)}save();sfx.level();if(grad)setTimeout(()=>partyAt(dlg),350);
 dlg.className="";dlg.innerHTML=`<div class="diploma"><span class="sf">${CAPI}</span><b>Diploma</b><span class="dt2">${LES[li].t}</span><svg viewBox="0 -2 140 102" class="dcapy">${side(bestFriend())}</svg></div><p class="intro">Hints explain this trick the same way, so you’ll spot it everywhere.</p>${first?`<div class="reward">${ic("hint")}<span>+1 hint</span></div>`:""}${grad?`<div class="newcapy finw">${TROPHY}<b>You graduated from Capy School!</b><span>All ${LES.length} tricks learned. You’re ready for any board.</span><span class="finy">${ic("hint")}+5 hints</span></div>`:""}${LES[li+1]&&lesOpen(li+1)?`<button class="btn" data-les="${li+1}">Next lesson</button>`:""}<button class="btn quiet" data-act="toschool">Back to school</button>`;dlg.showModal();dlg.scrollTop=0}

/* ---- De kleine ruiter die af en toe door het dorp komt ---- */
const RD={D:"#6A4430",SK:"#F7D8C4",SK2:"#EBBFA6",DEN:"#9DC4E2",DEN2:"#7BA7CB",CR:"#F3EADB",CR2:"#DCCFB8",CRB:"#E4D8C4"};
function riderBody(){const{D,DEN,DEN2,CR,CR2,CRB}=RD,F="#C99A6B",FD="#9C6E45",SN="#E6C29A";
 return `<g class="r-lines"><path d="M-6 30h22M-14 44h26M-4 58h18" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/></g>
 <g transform="rotate(-6 58 30)"><g class="r-ride">
 <path d="M68 2c7 3 12 8 15 13" fill="none" stroke="${CR2}" stroke-width="8" stroke-linecap="round"/><path d="M68 2c7 3 12 8 15 13" fill="none" stroke="${CRB}" stroke-width="5.500" stroke-linecap="round"/><ellipse cx="85" cy="16" rx="4.600" ry="3.800" fill="${FD}"/>
 <path d="M48 30c-4-6-5-14-2-22c3-8 9-13 16-13c6 1 10 6 11 13l1 14c0 6-5 9-12 9c-6 0-11-0-14-1z" fill="${CR}" stroke="${CR2}" stroke-width="1.500"/>
 <path d="M45 10c3 0 6 1 8 3h9V4c4 0 8 1 11 3l1 15c0 6-5 9-12 9c-6 0-11 0-14-1c-4-6-5-13-3-20z" fill="${DEN}" stroke="${DEN2}" stroke-width="1.500" stroke-linejoin="round"/>
 <path d="M53 13h9" stroke="${DEN2}" stroke-width="1.200" stroke-linecap="round"/>
 <path d="M68 5C65 -5 55 -6 50 9" fill="none" stroke="${DEN}" stroke-width="4" stroke-linecap="round"/><circle cx="68" cy="7" r="1.600" fill="${DEN2}"/><circle cx="50.500" cy="10" r="1.400" fill="${DEN2}"/>
 <g transform="translate(55 22) scale(.75)">${[0,72,144,216,288].map(a=>`<circle cx="${(3*Math.cos(a*Math.PI/180)).toFixed(2)}" cy="${(3*Math.sin(a*Math.PI/180)).toFixed(2)}" r="1.600" fill="#fff"/>`).join("")}<circle r="1.300" fill="#FFD24D"/></g>
 <g class="r-leg"><path d="M58 28c7 2 12 4 15 8c2 3 0 7-2 11" fill="none" stroke="${DEN}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="71" cy="50" rx="6.200" ry="4.500" fill="#3E8E9C" transform="rotate(25 71 50)"/></g>
 <path d="M68 3c8 2 14 6 18 12" fill="none" stroke="${CR2}" stroke-width="10" stroke-linecap="round"/><path d="M68 3c8 2 14 6 18 12" fill="none" stroke="${CR}" stroke-width="7.500" stroke-linecap="round"/>
 <ellipse cx="88" cy="17" rx="5.200" ry="4.400" fill="${F}" stroke="${FD}" stroke-width="1.200"/><path d="M86 20.500v-2M89 20.700v-2" stroke="${FD}" stroke-width="1" stroke-linecap="round"/>
 <path d="M57 0c0-5 5-8 9-5c3-3 8-1 9 3c3 1 4 5 1 8c-2-2-5-2-7-1c-2-3-6-4-9-2c-2-2-3-2-3-3z" fill="${CR}" stroke="${CR2}" stroke-width="1.400" stroke-linejoin="round"/>
 <path d="M61 -1q2-3 5-2M68 -1q2-2 5 0M70 4q2-1 4 1" fill="none" stroke="${CR2}" stroke-width="1"/>
 <g class="r-head"><g transform="translate(-5 -49) scale(.67)">
  <ellipse cx="91" cy="22" rx="7" ry="8" fill="${FD}"/><ellipse cx="91" cy="23" rx="3.500" ry="4.500" fill="#E9B7A0"/>
  <path d="M82 32c8-13 26-14 36-4l15 15c7 7 6 21-3 25l-23 6C94 77 82 70 80 56c-1-9-1-17 2-24z" fill="${F}"/>
  <path d="M108 58l25-14c6 7 5 20-3 24l-20 5c-6-3-7-11-2-15z" fill="${SN}"/>
  <ellipse cx="131" cy="50" rx="2.400" ry="3.200" fill="#22150D"/>
  <path d="M122 61q5 7 11 1" fill="#A9584D" stroke="#3B2518" stroke-width="1.800" stroke-linejoin="round"/>
  <circle cx="108" cy="40" r="5.800" fill="#22150D"/><circle cx="110" cy="37.600" r="2" fill="#fff"/>
  <ellipse cx="101" cy="55" rx="6.500" ry="4" fill="#F2A3A0" opacity=".55"/>
  <path d="M83 33c1-13 13-21 26-18c7 2 11 6 13 11c-4-2-8-2-11 0c-3-3-8-3-11 0c-3-2-7-1-10 2c-2 0-5 2-7 5z" fill="${D}"/><path d="M95 22q4 3 8 1M104 21q3 3 6 2" fill="none" stroke="#8A5A40" stroke-width="1.600" stroke-linecap="round"/>
  <path class="r-tuft" d="M101 17c-2-9 4-14 11-12c-5 0-8 4-5 9" fill="none" stroke="${D}" stroke-width="4" stroke-linecap="round"/>
 </g></g></g></g>`}
function riderSVG(){const c={...CAPYS[1],acc:"none"},cap=side(c).replace(/<g transform="translate\(70 12\) scale\(.58\)">[\s\S]*?<\/g>(?=$|<g class="wear">)/,"");return `<svg class="rider" viewBox="0 -62 150 164" aria-hidden="true"><ellipse cx="62" cy="98" rx="58" ry="5" fill="#000" opacity=".12"/><g class="r-cap">${cap}${riderBody()}</g></svg>`}
const riderOn=()=>!!S.rider;
/* ---- Jouw café en de andere Capi Cafés ---- */
const AVA=[
 {id:"plain",fur:"#A9683A",d:"#7B4725",s:"#C98E5E",svg:``},
 {id:"glasses",fur:"#BE8650",d:"#8E5B30",s:"#E0B282",svg:`<g fill="rgba(255,255,255,.25)" stroke="#2A2A2A" stroke-width="3"><circle cx="29" cy="39" r="10"/><circle cx="71" cy="39" r="10"/></g><path d="M39 39q11-6 22 0" fill="none" stroke="#2A2A2A" stroke-width="3"/>`},
 {id:"chef",fur:"#D2A777",d:"#A67A4C",s:"#EFD0A8",svg:`<path d="M26 14c-10-2-12-16-2-19c1-9 13-11 18-5c5-7 17-5 19 2c9-2 15 8 9 15c4 7-2 11-8 9z" fill="#fff" stroke="#DDD" stroke-width="2"/><rect x="25" y="8" width="50" height="10" rx="3" fill="#fff" stroke="#DDD" stroke-width="2"/>`},
 {id:"snorkel",fur:"#8B5530",d:"#633819",s:"#B27C50",svg:`<rect x="16" y="28" width="68" height="22" rx="11" fill="rgba(160,220,255,.55)" stroke="#2E6FB8" stroke-width="3.500"/><path d="M84 40h6v-38" fill="none" stroke="#FFB31A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M84 40h6v-38" fill="none" stroke="#E8463F" stroke-width="5" stroke-dasharray="4 6" stroke-linecap="round"/>`},
 {id:"crown",fur:"#C69162",d:"#986539",s:"#E9C69C",svg:`<path d="M28 14l-4-20 13 10 13-14 13 14 13-10-4 20z" fill="#FFD24D" stroke="#B88A00" stroke-width="2.500" stroke-linejoin="round"/><circle cx="50" cy="2" r="3" fill="#E8463F"/><circle cx="34" cy="8" r="2" fill="#5CB8FF"/><circle cx="66" cy="8" r="2" fill="#5CB8FF"/>`},
 {id:"phones",fur:"#A9683A",d:"#7B4725",s:"#D2A070",svg:`<path d="M15 44C12 8 88 8 85 44" fill="none" stroke="#3A3A4A" stroke-width="5"/><rect x="8" y="34" width="13" height="22" rx="6" fill="#E8463F" stroke="#3A3A4A" stroke-width="2.500"/><rect x="79" y="34" width="13" height="22" rx="6" fill="#E8463F" stroke="#3A3A4A" stroke-width="2.500"/>`},
 {id:"flowers",fur:"#BE8650",d:"#8E5B30",s:"#E0B282",svg:`<path d="M20 20Q50 2 80 20" fill="none" stroke="#3E9B4F" stroke-width="3"/>${[[22,19,"#FF8FB5"],[36,11,"#FFD24D"],[50,8,"#fff"],[64,11,"#FF8FB5"],[78,19,"#FFD24D"]].map(([x,y,c])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<circle cx="${(4*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(4*Math.sin(a*Math.PI/180)).toFixed(1)}" r="3.200" fill="${c}"/>`).join("")}<circle r="2.200" fill="#FFB31A"/></g>`).join("")}`},
 {id:"beanie",fur:"#D2A777",d:"#A67A4C",s:"#EFD0A8",svg:`<path d="M18 26C18 -4 82 -4 82 26z" fill="#5CB8FF"/><rect x="15" y="20" width="70" height="11" rx="5" fill="#2E6FB8"/><path d="M30 6v14M42 2v18M54 2v18M66 6v14" stroke="#8FD0FF" stroke-width="2.500"/><circle cx="50" cy="-6" r="7" fill="#fff"/>`},
 {id:"tophat",fur:"#8B5530",d:"#633819",s:"#B27C50",svg:`<rect x="30" y="-16" width="40" height="28" rx="3" fill="#2A2A2A"/><rect x="22" y="9" width="56" height="7" rx="3" fill="#2A2A2A"/><rect x="30" y="2" width="40" height="5" fill="#B23A48"/><circle cx="71" cy="39" r="9" fill="rgba(255,255,255,.3)" stroke="#E0B23C" stroke-width="2.500"/><path d="M80 41q4 10 2 20" fill="none" stroke="#E0B23C" stroke-width="1.500"/>`},
 {id:"party",fur:"#C69162",d:"#986539",s:"#E9C69C",svg:`<path d="M38 15L52 -18 66 15z" fill="#7C5CD6"/><path d="M45 0l12 4M41 9l20 3" stroke="#FFD24D" stroke-width="3"/><circle cx="52" cy="-18" r="5" fill="#FF8FB5"/><path d="M14 52l-8 3M86 52l8 3" stroke="#FF8FB5" stroke-width="2.500" stroke-linecap="round"/>`},
 {id:"pirate",fur:"#A9683A",d:"#7B4725",s:"#C98E5E",svg:`<path d="M18 22C22 2 78 2 82 22z" fill="#E8463F"/><circle cx="34" cy="14" r="2.200" fill="#fff"/><circle cx="58" cy="10" r="2.200" fill="#fff"/><path d="M80 18l12-4-4 10z" fill="#E8463F"/><circle cx="71" cy="39" r="8" fill="#2A2A2A"/><path d="M60 33L84 24M62 45l22 8" stroke="#2A2A2A" stroke-width="2"/>`},
 {id:"shades",fur:"#BE8650",d:"#8E5B30",s:"#E0B282",svg:`<path d="M18 33h26q0 13-13 13t-13-13zM56 33h26q0 13-13 13t-13-13z" fill="#2A2A2A"/><path d="M44 35h12" stroke="#2A2A2A" stroke-width="3"/><path d="M22 36l5-1" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`}];
const avaIn=id=>{const a=AVA.find(x=>x.id===id)||AVA[0];return`${head({fur:a.fur,dark:a.d,snout:a.s,acc:"none"})}<g transform="translate(50 33) scale(.84 .96) translate(-50 -39)">${a.svg}</g>`};
const avaSVG=(id,cls="")=>`<svg class="ava ${cls}" viewBox="4 -22 92 118" aria-hidden="true">${avaIn(id)}</svg>`;
const NADJ=["Sleepy","Fluffy","Soggy","Snoozy","Chubby","Zippy","Cozy","Bubbly","Wobbly","Toasty","Fuzzy","Mellow","Dozy","Puffy","Giggly","Squishy"],NNOUN=["Biscuit","Bean","Muffin","Noodle","Pebble","Puddle","Waffle","Dumpling","Teacup","Pancake","Sprout","Marshmallow","Pickle","Crumpet","Nugget","Tofu"];
const funnyName=()=>NADJ[Math.random()*NADJ.length|0]+" "+NNOUN[Math.random()*NNOUN.length|0];
const CHEV=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`;
function profSheet(first){const pr=S.prof||{name:funnyName(),ava:AVA[(Math.random()*AVA.length)|0].id};W.pava=pr.ava;
 dlg.className=first?"":"sheet";dlg.innerHTML=`${first?"":`<div class="grab"></div>`}<h2>${first?"Best Capi Café":"Your café"}</h2><p class="intro">${first?"There’s a Capi Café on every corner, and they all think theirs is the best. Happy guests give your café hearts. First, your café needs a name.":"Change the name of your café, or who runs it."}</p>
 <div class="pfrow"><span id="pfst">${stallSVG(pr.ava,MYCOL(),favMode())}</span><div class="pfname"><label for="pfn">Capi Café</label><div class="pfin"><input id="pfn" maxlength="16" value="${pr.name.replace(/"/g,"&quot;")}" autocomplete="off" spellcheck="false"><button class="pfdice" data-act="pfdice" aria-label="Another funny name">${DICEI}</button></div></div></div>
 <div class="pfgrid">${AVA.map(a=>`<button class="pfa ${a.id===pr.ava?"on":""}" data-pava="${a.id}" aria-label="${a.id}">${avaSVG(a.id)}</button>`).join("")}</div>
 <button class="btn" data-act="pfsave">${first?"Open my café":"Save"}</button>${first?"":`<button class="btn quiet" data-act="close">Cancel</button>`}`;if(!dlg.open)dlg.showModal()}
const DICEI=`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="8" r="1.600" fill="currentColor"/><circle cx="16" cy="16" r="1.600" fill="currentColor"/><circle cx="12" cy="12" r="1.600" fill="currentColor"/><circle cx="16" cy="8" r="1.600" fill="currentColor"/><circle cx="8" cy="16" r="1.600" fill="currentColor"/></svg>`;
function pfSave(){const n=($("#pfn").value||"").trim().slice(0,16)||funnyName();const first=!S.prof;S.prof={name:n,ava:W.pava||AVA[0].id};save();dlg.close();dlg.className="";sfx.plop();if(first)return lgSheet();if(!G)render()}
/* ---------- De strijd om het beste Capi Café: eerst de buurt, dan de stad, het land, de wereld en de maan ---------- */
const TIERS=[["Neighborhood","#3E8F4F","in the neighborhood"],["City","#2E6FB8","in the city"],["Country","#C9662B","in the country"],["World","#7A55B5","in the world"],["Moon","#A97A0C","on the Moon"]];
const ROMAN=["","","II","III","IV","V","VI","VII","VIII","IX","X"];
const tierName=t=>TIERS[t%5][0]+(t>=5?" "+(ROMAN[Math.floor(t/5)+1]||Math.floor(t/5)+1):"");
const tierCol=t=>TIERS[t%5][1],tierIn=t=>TIERS[t%5][2];
/* per ronde veertien andere vestigingen */
const PLACES=["Corner Street,Station,Library,Duck Pond,Market Square,Bakery Lane,Old Mill,Rose Garden,Harbor,School Street,Bridge,Playground,Canal,Bus Stop","Downtown,Museum,Opera,Airport,Stadium,Zoo,Rooftop,Night Market,University,City Park,Cinema,Main Street,Riverside,Tram Depot","Lighthouse,Vineyard,Mountain Hut,Hot Springs,Windmill,Forest Cabin,Ferry,Castle,Farm,Beach,Ski Slope,Tulip Field,Sleeper Train,Lake House","Kyoto,Paris,Lima,Cairo,Amsterdam,New York,Reykjavik,Nairobi,Rio,Istanbul,Seoul,Sydney,Naples,Mumbai","Crater One,Quiet Sea,Moon Base,Rocket Pad,Dark Side,Low Gravity,Space Dock,Stardust,Comet Stop,Orbit,Lunar Spa,Cheese Mine,Satellite,Earthview"].map(x=>x.split(","));
const BOSS=["Chef Pudding","Lady Fluff","Sir Snooze","Momo","Captain Suds","Nibbles","Grandma Bean","DJ Melon","Professor Steam","Pebble","Little Leaf","Doze","Bubbles","Zest","Luna","Kettle","Splashy","Pip Squeak","Romaine","Butter"];
const MYCOL=()=>LK("awn").c[0],AWN=["#2E8A7F","#7A5CC2","#3B7DC0","#D08A1E","#C25487","#4C9A45","#55607A"];
const favMode=()=>MKEYS.reduce((a,m)=>doneOf(m)>doneOf(a)?m:a,"level");
/* een Capi Café van de buitenkant: luifel, baas in het luik, en een bordje met waar het bekend om is */
const stallSVG=(ava,col,m)=>`<svg class="stall" viewBox="0 0 72 72" aria-hidden="true"><rect x="7" y="16" width="58" height="52" rx="5" fill="#EBCF9C"/><rect x="12" y="20" width="48" height="36" fill="#5A4030"/><path d="M5 8q0-4 4-4h54q4 0 4 4v10H5z" fill="#FFF6E2" stroke="${col}" stroke-width="2"/><path d="M5 8q0-4 4-4h6.500v14H5zM25.700 4h10.300v14H25.700zM46.300 4h10.300v14H46.300z" fill="${col}"/><path d="M5 18h10.300v2a5.100 5 0 01-10.300 0zM25.700 18H36v2a5.100 5 0 01-10.300 0zM46.300 18h10.300v2a5.100 5 0 01-10.300 0z" fill="${col}"/><path d="M15.300 18h10.400v2a5.200 5 0 01-10.400 0zM36 18h10.300v2a5.100 5 0 01-10.300 0zM56.600 18H67v2a5.200 5 0 01-10.400 0z" fill="#FFF6E2"/><svg x="17" y="15" width="38" height="43" viewBox="4 -22 92 104">${avaIn(ava)}</svg><rect x="4" y="54" width="64" height="6" rx="2" fill="#A9713F"/><rect x="7" y="60" width="58" height="8" fill="${col}"/><circle cx="58" cy="58" r="12" fill="#fff"/><g transform="translate(49.600 49.600) scale(.35)">${DISH[MODES[m].ic]}</g></svg>`;
function lgRand(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function lgNew(tier){const seed=(Date.now()&0xffffff)^(tier*7919),r=lgRand(seed),T=260+tier*90,mix=a=>a.map(x=>[r(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]),bs=mix(BOSS);
 const rv=mix(PLACES[tier%5]).map((name,k)=>{const f=k/13;return{name,boss:bs[k],m:MKEYS[r()*6|0],c:k%AWN.length,ava:AVA[(r()*AVA.length)|0].id,base:Math.round(T*(.05+.95*Math.pow(f,1.15))*(.92+r()*.16)),rate:+(1.2+f*5+r()*1.5).toFixed(2),s:+(.05+f*.25+r()*.06).toFixed(3),got:0}});
 return{v:3,tier,pts:0,since:Date.now(),rv,ups:(S.lg&&S.lg.ups)||0}}
/* een oude stand houdt zijn plaats en punten; de namen worden andere Capi Cafés */
function lgState(){const L=S.lg;if(!L||!(L.v>=2)){S.lg=lgNew(L&&L.tier||0);save()}else if(L.v===2){const N=lgNew(L.tier).rv;L.rv=L.rv.slice(0,14).map((x,k)=>({...N[k],base:x.base,rate:x.rate,s:x.s,got:x.got}));L.v=3;save()}return S.lg}
function lgRivalPts(x,at){const L=S.lg,h=Math.max(0,((at??Date.now())-L.since)/36e5);return Math.round(x.base+x.got+x.rate*Math.min(h,96))}
function lgTable(at){const L=lgState(),rv=L.rv.map(x=>({...x,pts:lgRivalPts(x,at)})),me={me:1,name:(S.prof||{}).name||"You",m:favMode(),ava:(S.prof||{}).ava||"plain",pts:L.pts};return [...rv,me].sort((a,b)=>b.pts-a.pts||(a.me?1:b.me?-1:0))}
/* hartjes voor een bestelling */
const lgPts=(R)=>{const n=G.n,base=8+R.stars*4+Math.max(0,n-4)*2+(G.mode==="daily"?15:0)+((R.streak||0)>=2?5:0)+(G.F>1?6:0);return G.mode==="school"||G.mode==="zen"||G.mode==="rush"?0:base};
const lgOpen=()=>!!S.prof&&(isOpen("league")||!!(S.lg&&S.lg.pts>0));
function lgAdd(R,p){if(!lgOpen())return;p=p||lgPts(R);if(!p)return;const L=lgState(),before=lgTable(),r0=before.findIndex(x=>x.me)+1;
 L.pts+=p;const rr=lgRand(L.pts*31+L.rv.length);L.rv.forEach(x=>{x.got+=Math.round(p*x.s*(.5+rr()))});const after=lgTable(),r1=after.findIndex(x=>x.me)+1;
 const passed=before.slice(r1-1,r0-1).filter(x=>!x.me).map(x=>x.name),next=after[r1-2],pr=before.slice(r1-1,r0-1).filter(x=>!x.me).slice(-3),above=before[r1-2]&&!before[r1-2].me?[before[r1-2]]:[],meB=before[r0-1];
 R.lg={p,r0,r1,passed,gap:next?next.pts-L.pts+1:0,next:next&&next.name,tier:L.tier,rows:[...above,...pr,meB].map(x=>({name:x.name,ava:x.ava,m:x.m,c:x.c,pts:x.me?L.pts-p:x.pts,me:!!x.me})),firstRank:r0-pr.length-above.length,shown:pr.length,newPts:L.pts,after:Object.fromEntries(after.map(x=>[x.name,x.pts]))};W.lgMove={r0,r1};
 if(r1===1){const from=L.tier,rew=3;addHints(rew);S.lg=lgNew(from+1);S.lg.ups=(L.ups||0)+1;R.lg.promo={from,to:from+1,rew};W.lgMove=null}save()}
const lgPromo=g=>`<div class="lgpromo" style="--tc:${tierCol(g.promo.to)};--to:${tierCol(g.promo.from)};--pd:1900ms">${TROPHY}<b class="pt">Best ${tierIn(g.promo.from)}!</b><div class="tswap"><span class="tchip old">${tierName(g.promo.from)}</span><i>→</i><span class="tchip new">${tierName(g.promo.to)}</span></div><span class="ps">Now show the other Capi Cafés ${tierIn(g.promo.to)}.</span><span class="finy">${ic("hint")}+${plur(g.promo.rew,"hint")}</span></div>`;
const stallOf=x=>stallSVG(x.ava,x.me?MYCOL():AWN[x.c],x.m);
function lgMini(g){const nm=s=>s.replace(/</g,"&lt;");return `<button class="lgmini" data-act="league" style="--tc:${tierCol(g.tier)}"><div class="lmh"><b>Best Capi Café ${tierIn(g.tier)}</b><span>${HRTI}+${g.p}</span></div><div class="lml">${g.rows.map((x,k)=>`<div class="lmr ${x.me?"me":""}" data-k="${k}"><span class="lmn">${g.firstRank+k}</span>${stallOf(x)}<span class="lmt">${nm(x.name)}</span><span class="lmp">${x.pts}</span></div>`).join("")}</div><small class="lms">${g.passed.length?`You passed ${g.passed.slice(-2).map(nm).join(" and ")}${g.passed.length>2?` and ${g.passed.length-2} more`:""}!`:g.next?`${plur(g.gap,"heart")} to pass ${nm(g.next)}`:"Number 1!"}</small></button>`}
function lgMiniAnim(g){const box=$(".lgmini");if(!box||!g)return;const rows=[...box.querySelectorAll(".lmr")],me=box.querySelector(".lmr.me"),sh=g.shown;if(!me)return;const hgt=rows.length>1?rows[1].offsetTop-rows[0].offsetTop:me.offsetHeight+4,red=!!S.calm;
 const pv=me.querySelector(".lmp"),from=+pv.textContent,to=g.newPts,t0=performance.now(),cnt=t=>{const k=Math.min(1,(t-t0)/700);pv.textContent=Math.round(from+(to-from)*k);if(k<1)requestAnimationFrame(cnt)};requestAnimationFrame(cnt);
 rows.forEach(r=>{if(r!==me){const nm=r.querySelector(".lmt").textContent,a=g.after[nm];if(a!==undefined)r.querySelector(".lmp").textContent=a}});
 if(!sh)return;if(red){me.querySelector(".lmn").textContent=g.r1;return}
 const passedRows=rows.slice(rows.length-1-sh,rows.length-1);me.classList.add("rise");
 passedRows.forEach((r,k)=>setTimeout(()=>{r.style.transform=`translateY(${hgt}px)`;r.classList.add("passed");r.querySelector(".lmn").textContent=+r.querySelector(".lmn").textContent+1;tone(700+k*120,.08,"triangle",.05);hap(8)},250+k*260));
 me.style.setProperty("--rd",(300+sh*260)+"ms");requestAnimationFrame(()=>requestAnimationFrame(()=>{me.style.transform=`translateY(${-sh*hgt}px)`}));setTimeout(()=>{me.querySelector(".lmn").textContent=g.r1;me.classList.add("landed")},250+sh*260)}
const lgMe=x=>x.me?`data-act="profedit" role="button" tabindex="0" aria-label="Your café, tap to change it"`:"";
function lgRow(x,i){return `<div class="lgr ${x.me?"me":""}" ${lgMe(x)} data-rank="${i}"><span class="lgn">${i}</span>${stallOf(x)}<span class="lgt"><b>Capi Café ${x.name.replace(/</g,"&lt;")}</b><small>${x.me?"Your café":`${x.boss}, known for ${x.m==="vorm"?"lattes":MODES[x.m].dish.toLowerCase()}`}</small></span><span class="lgp">${x.pts}${HRTI}</span></div>`}
const lgTop=(x,i)=>`<div class="lgt3 p${i} ${x.me?"me":""}" ${lgMe(x)}>${i===1?CROWNI:""}${stallOf(x)}<b>${x.name.replace(/</g,"&lt;")}</b><span class="lgp">${x.pts}${HRTI}</span><i>${i}</i></div>`;
const CROWNI=`<svg viewBox="-22 -24 44 34" aria-hidden="true"><path d="M-16 6l-4-18 10 8 10-14 10 14 10-8-4 18z" fill="#FFD24D" stroke="#B88A00" stroke-width="2.500" stroke-linejoin="round"/></svg>`;
function lgSheet(){const L=lgState(),tb=lgTable(),my=tb.findIndex(x=>x.me),up=tb[my-1];
 dlg.className="sheet lgsheet";dlg.innerHTML=`<div class="grab"></div><h2>Best Capi Café ${tierIn(L.tier)}</h2><p class="intro">${up?`You’re number ${my+1} of ${tb.length}. ${plur(up.pts-L.pts+1,"more heart")} and you pass ${up.name}.`:"Nobody does it better."}</p>
 <div class="lgpod" style="--tc:${tierCol(L.tier)}">${[1,0,2].map(k=>lgTop(tb[k],k+1)).join("")}</div><div class="lgl">${tb.slice(3).map((x,k)=>lgRow(x,k+4)).join("")}</div><p class="tip">Every order earns hearts, and so does every rush. The other cafés are made up, but they keep serving too. Number 1 moves on to ${["the city","the country","the world","the Moon","a new neighborhood"][L.tier%5]}.</p><button class="btn quiet" data-act="close">Close</button>`;dlg.showModal();
 const meEl=dlg.querySelector(".lgr.me");const ls=dlg.querySelector(".lgl"),ov=dlg.scrollHeight-dlg.clientHeight;if(ov>0)ls.style.maxHeight=Math.max(108,ls.offsetHeight-ov)+"px";dlg.scrollTop=0;if(meEl){ls.scrollTop=meEl.offsetTop-ls.offsetTop-(ls.clientHeight-meEl.offsetHeight)/2;const mv=W.lgMove;if(mv&&mv.r0>mv.r1&&mv.r1>3&&!!!S.calm){const hgt=meEl.offsetHeight+6;meEl.style.transform=`translateY(${(mv.r0-mv.r1)*hgt}px)`;meEl.style.zIndex=2;requestAnimationFrame(()=>{meEl.style.transition="transform .9s cubic-bezier(.3,.9,.3,1)";meEl.style.transform=""});[...dlg.querySelectorAll(".lgr")].slice(mv.r1-3,mv.r0-3).forEach(r=>{r.style.transform=`translateY(${-hgt}px)`;requestAnimationFrame(()=>{r.style.transition="transform .9s cubic-bezier(.3,.9,.3,1)";r.style.transform=""})});tone(660,.08,"triangle",.05);tone(880,.1,"triangle",.05,.12)}W.lgMove=null}}
/* ---- Bord: lijnen, wegrennen, terugkijken ---- */
function lineCheck(){if(!G||!G.cells)return;const U=G.C.units.map(u=>({c:u.c,k:u.k,need:2}));
 const done=new Set();U.forEach(u=>{const caps=u.c.filter(x=>G.cells[x]===2).length;if(caps===u.need&&u.c.every(x=>G.cells[x]!==0&&G.cells[x]!==3))done.add(u.k+":"+u.c[0]+":"+u.c.length)});
 if(!G.lcInit){G.lcInit=true;G.lcDone=done;return}const fresh=[...done].filter(k=>!G.lcDone.has(k));G.lcDone=done;if(!fresh.length||G.over)return;
 if(!!S.calm)return;let k2=0;
 fresh.slice(0,3).forEach(key=>{const u=U.find(x=>x.k+":"+x.c[0]+":"+x.c.length===key);if(!u)return;u.c.forEach((x,j)=>{const c=$(`.cell[data-i="${x}"]`);if(!c)return;c.style.setProperty("--ld",(j*35+k2*120)+"ms");c.classList.remove("lshine");void c.offsetWidth;c.classList.add("lshine");setTimeout(()=>c.classList.remove("lshine"),900+j*35+k2*120)});k2++});
 tone(1175,.09,"sine",.035);tone(1568,.12,"sine",.03,.08)}
function runAway(i){const b=$("#board"),c=$(`.cell[data-i="${i}"]`);if(!b||!c||!!S.calm)return;const br=b.getBoundingClientRect(),cr=c.getBoundingClientRect(),cx=cr.left-br.left+cr.width/2,cy=cr.top-br.top+cr.height/2;
 const right=cx>br.width/2,el=document.createElement("i");el.className="runaway";el.style.cssText=`left:${cx}px;top:${cy}px;width:${cr.width*.9}px;height:${cr.height*.9}px;--rx:${right?br.width-cx+cr.width:-cx-cr.width}px;--fl:${right?1:-1}`;el.innerHTML=capyHead(faceFor(i));b.appendChild(el);
 const h=c.querySelector(".c");if(h)h.style.opacity="0";setTimeout(()=>el.remove(),1300)}
function recTick(){if(!G||G.replaying||!G.cells)return;if(!G.recSnap){G.recSnap=G.cells.slice();G.recBase=G.cells.slice();G.rec=[];return}const ch=[];G.cells.forEach((v,i)=>{if(v!==G.recSnap[i])ch.push([i,v])});if(!ch.length)return;G.rec.push({t:performance.now(),ch});G.recSnap=G.cells.slice()}
const PLAYI=`<svg viewBox="0 0 24 24" class="ci" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>`;
async function replaySolve(R){if(!G||!G.rec||!G.rec.length||G.replaying)return;G.replaying=true;const fin=G.cells.slice(),tok=G,ph=()=>G===tok&&CAFE.phase()==="puzzel";if(G.l.m)G.hid.fill(0);G.hearts=new Set();G.cells=G.recBase.slice();CAFE.again(gameHTML());CAFE.skin();const b=$("#board");$(".g-low").inert=true;$("#coach").textContent="This is how you solved it.";
 b.classList.add("animing","replaying");$$(".cell .c").forEach(x=>x.style.opacity="");G.cells=G.recBase.slice();paint();const chip=document.createElement("i");chip.className="rchip";chip.innerHTML=`${PLAYI}Your solve`;b.appendChild(chip);
 const ev=G.rec.filter(e=>e.ch.some(([,v])=>v!==3||true)),t0=ev[0].t,span=Math.max(1,ev[ev.length-1].t-t0),sc=Math.min(1,3600/span);let last=0;await sleep(500);
 for(const e of ev){if(!ph())return;const at=(e.t-t0)*sc,wait=Math.max(40,at-last);await sleep(wait);if(!ph())return;last=Math.max(at,last+40);
  for(const[i,v]of e.ch){if(G.F>1&&(i/G.NN|0)!==G.fl)gotoFloor(i/G.NN|0);G.cells[i]=v}paint();
  for(const[i,v]of e.ch){if(v===2){sfx.capy(3);const c=$(`.cell[data-i="${i}"]`);if(c){c.classList.add("ring");setTimeout(()=>c.classList.remove("ring"),500)}}else if(v===3){tone(196,.1,"triangle",.06);setTimeout(()=>runAway(i),120)}else if(v===1)tone(1100,.025,"triangle",.025)}}
 if(!ph())return;G.cells=fin;paint();await sleep(250);if(!ph())return;b.classList.add("won");sfx.win();chip.remove();await sleep(1500);if(!ph())return;G.replaying=false;CAFE.bill(R)}
/* ---- Zen ---- */
const ZENI=`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 4c2 3 2 6 0 9-2-3-2-6 0-9zM12 13c3-3 6-4 9-3-1 4-5 6-9 6zM12 13c-3-3-6-4-9-3 1 4 5 6 9 6zM5 20h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const zenSizes=()=>Object.keys(DATA.zen).map(Number);
function zenSheet(){const cur=S.part.zen&&S.part.zen.zl?S.part.zen:null,z=S.zenSize||8;dlg.className="sheet";
 dlg.innerHTML=`<div class="grab"></div><div class="sh-h"><span class="sh-ic zen">${ZENI}</span><div><h2>Zen</h2><p>The café is closed. No timer, no stars, and hints are free.</p></div></div>${cur?`<button class="btn" data-act="zenresume">Continue ${cur.zl.n} by ${cur.zl.n}</button>`:""}<p class="zlbl">Choose your board size</p><div class="zgrid">${zenSizes().map(n=>`<button class="zsz ${n===z?"on":""}" data-zen="${n}" aria-label="${n} by ${n}"><span class="zmini" style="--g:${n}"></span><b>${n}×${n}</b></button>`).join("")}</div><button class="btn quiet" data-act="close">Close</button>`;
 if(!dlg.open)dlg.showModal()}
function zenStart(n){S.zenSize=n;if(dlg.open)dlg.close();dlg.className="";const l=poolBoard("zen",n);delete S.part.zen;goPlay();start(l,"zen",n*1000+S.zen[n])}
const prand=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
