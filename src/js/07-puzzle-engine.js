/* ---- Puzzel ---- */
function paintHearts(){const b=$("#board"),{n,NN}=G,X=x=>x%n,Y=x=>vis(x)/n|0,DY=(x,m)=>{const d=Y(m)-Y(x);return G.C.round&&Math.abs(d)>1?-Math.sign(d):d};G.cells.forEach((v,x)=>{if(v!==2)return;const m=pairMates(x)[0];const el=$(`.cell[data-i="${x}"] .c`);if(!el)return;if(m===undefined){el.classList.remove("hug");return}
  el.style.setProperty("--lx",(X(m)-X(x))*7+"%");el.style.setProperty("--ly",DY(x,m)*7+"%");el.classList.add("hug");
  if(x<m&&!G.hearts.has(x)){G.hearts.add(x);const y=Y(x)+.5+DY(x,m)/2;for(const q of y<.1||y>n-.1?[0,n]:[y]){const h=document.createElement("i");h.className="heart";h.style.left=(X(x)+X(m)+1)/2/n*100+"%";h.style.top=q/n*100+"%";h.innerHTML=HEART;b.appendChild(h)}}})}
const HEART=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C6 16.300 2 12.800 2 8.300 2 5.200 4.400 3 7.300 3c1.900 0 3.700 1 4.700 2.700C13 4 14.800 3 16.700 3 19.600 3 22 5.200 22 8.300c0 4.500-4 8-10 12.700z" fill="#EE4D7B" stroke="#fff" stroke-width="2"/></svg>`;
/* ---- Spelregels: bij het eerste bord van een mode en achter het vraagteken ---- */
const RULEK={pair:["Cuddles","knuffelSeen"],shape:["Shapes","vormSeen"],floors:["Towers","etageSeen"],sky:["Day & Night","nachtSeen"],steam:["Steam Bath","steamSeen"],grow:["Growing Bath","groeiSeen"],roll:["Sushi Roll","rolSeen"]};
const rulesKey=()=>G.C.round?"roll":G.mode==="groei"?"grow":G.reg2?"sky":G.steam?"steam":G.F>1?"floors":G.shape?"shape":"pair";
const ruleRows=k=>{const B=[["pair","Every color gets one cuddle pair: two capys that touch. Diagonally counts too."],["twee","Every row and every column gets two capys."],["raak","Different pairs never touch, not even diagonally."]],X={shape:["vorm","The board is a shape. The gaps don’t count, but every row and column still gets two capys."],floors:["above","A capy can’t sit directly above or below another capy. Switch layers under the board."],sky:["sky","One pancake, two sides. Every pair has to fit the day colors and the night colors."],steam:["steam","Steam hides some colors. Every complete pair blows away the steam around it."],grow:["grow","Solve the small dough and it rises. Some of your pairs stay put, the rest find a new spot."],roll:["rol","It’s a roll: the top row touches the bottom row. A pair can sit across the edge."]}[k];return X?[X,...B]:B};
function rulesDlg(first){const k=rulesKey(),[name,flag]=RULEK[k];S[flag]=true;save();dlg.className="rulesd";dlg.innerHTML=`<span class="rdish">${dishSvg(dishOf(G.mode,G.l,G.mode==="groei"?G.run:G.idx))}</span><h2>${name.replace("&","&amp;")}</h2><div class="rrows">${ruleRows(k).map(([i,t],q)=>`<div class="${q===0&&k!=="pair"?"nw":""}">${miniRule(i)}<span>${t}</span></div>`).join("")}</div><p class="intro">Tap for an X, double-tap for a capy. You never have to guess.</p><button class="btn" data-act="close" autofocus>${first?"Let’s go":"Got it"}</button>`;if(!dlg.open)dlg.showModal()}
/* het deeg rijst: de vaste paren blijven zitten, de rest hupt weg */
function growNext(){const run=GROEI[G.run],next=run[G.stage+1],n=G.n;G.over=true;clearInterval(timerId);persist();
 const keep=new Set(next.gc),mv=x=>{const r=x/n|0,c=x%n;return(r+(r>=next.ir))*next.n+c+(c>=next.ic)},b=$("#board");sfx.ding();hap([15,30,15]);CAFE.react("yay");
 $("#coach").textContent="The dough is rising!";
 G.sol.forEach(x=>{if(!keep.has(mv(x))){const el=$(`.cell[data-i="${x}"]`);el&&el.classList.add("leave")}});$$(".heart").forEach(h=>h.remove());
 if(!S.calm)setTimeout(()=>b.isConnected&&b.animate([{transform:"none"},{transform:"scale(1.04,.97)"},{transform:"scale(.99,1.03)"},{transform:"none"}],{duration:420,easing:"ease-in-out"}),520);
 const g0=G;setTimeout(()=>{if(G!==g0)return;GC={time:G.time,mistakes:G.mistakes,hints:G.hints,duo:G.duo};const idx=G.idx+1;delete S.part[G.pk];start(next,"groei",idx);sfx.harvest();if(!S.calm)growAnim(next)},1000)}
/* het nieuwe bad schuift open: vier stukken van het nieuwe bord liggen eerst tegen elkaar (zo groot als het oude bad),
   dan schuiven ze uit elkaar en komen de nieuwe rij en kolom ertussen tevoorschijn, terwijl het geheel krimpt tot het past */
function growAnim(l){const b=$("#board");if(!b)return;const m=l.n,n=m-1,u=100/m,ir=l.ir,ic=l.ic,y0=ir*u,y1=(ir+1)*u,x0=ic*u,x1=(ic+1)*u,k=m/n,T=1100,E="cubic-bezier(.45,0,.2,1)";
 const lay=document.createElement("div");lay.className="growlay";lay.setAttribute("aria-hidden","true");b.parentNode.appendChild(lay);
 Object.assign(lay.style,{left:b.offsetLeft+"px",top:b.offsetTop+"px",width:b.offsetWidth+"px",height:b.offsetHeight+"px"}); /* offset*: de echte maat, ook als het scherm nog in beeld schuift */
 const piece=(clip,dx,dy)=>{const c=b.cloneNode(true);c.removeAttribute("id");c.removeAttribute("role");c.classList.add("growpc");c.style.clipPath=clip;lay.appendChild(c);
  return c.animate([{transform:`scale(${k}) translate(${dx}%,${dy}%)`},{transform:"none"}],{duration:T,easing:E,fill:"both"})};
 const h=u/2,A=[];
 A.push(piece(`polygon(0 0,${x0}% 0,${x0}% ${y0}%,0 ${y0}%)`,h,h),piece(`polygon(${x1}% 0,100% 0,100% ${y0}%,${x1}% ${y0}%)`,-h,h),piece(`polygon(0 ${y1}%,${x0}% ${y1}%,${x0}% 100%,0 100%)`,h,-h),piece(`polygon(${x1}% ${y1}%,100% ${y1}%,100% 100%,${x1}% 100%)`,-h,-h));
 /* de nieuwe rij en kolom: groeien mee open en kleuren in */
 const c=b.cloneNode(true);c.removeAttribute("id");c.removeAttribute("role");c.classList.add("growpc");c.style.clipPath=`polygon(0 ${y0}%,${x0}% ${y0}%,${x0}% 0,${x1}% 0,${x1}% ${y0}%,100% ${y0}%,100% ${y1}%,${x1}% ${y1}%,${x1}% 100%,${x0}% 100%,${x0}% ${y1}%,0 ${y1}%)`;lay.prepend(c);
 A.push(c.animate([{transform:`scale(${k})`,opacity:0,filter:"brightness(1.6)"},{opacity:.6,offset:.45},{transform:"none",opacity:1,filter:"none"}],{duration:T,easing:E,fill:"both"}));
 b.style.visibility="hidden";const g0=G;
 Promise.all(A.map(a=>a.finished)).catch(()=>{}).then(()=>{lay.remove();b.style.visibility="";if(G===g0)b.animate([{filter:"brightness(1.12)"},{filter:"none"}],{duration:380})})}
/* ---- Voorraad voor Zen en Rush Orders: steeds het volgende bord. Is de voorraad op, dan gespiegeld en met andere kleuren opnieuw. ---- */
function flipBoard(l,h,v,c){if(l.name)v=0;const n=l.n,at=(y,x)=>(v?n-1-y:y)*n+(h?n-1-x:x),K=q=>q.toString(36);let r="",s="";for(let y=0;y<n;y++){for(let x=0;x<n;x++){const a=l.r[at(y,x)];r+=a==="x"?a:K((num(a)+c)%n)}const o=(v?n-1-y:y)*2;s+=[num(l.s[o]),num(l.s[o+1])].map(q=>h?n-1-q:q).sort((a,b)=>a-b).map(K).join("")}
 const f={...l,r,s};const map=(q,g)=>[...q].map((_,i)=>g(q[at(i/n|0,i%n)])).join("");if(l.m)f.m=map(l.m,a=>a);if(l.r2)f.r2=map(l.r2,a=>K((num(a)+c)%n));if(l.gc)f.gc=l.gc.map(i=>at(i/n|0,i%n)).sort((a,b)=>a-b);return f}
function poolBoard(kind,n){const L=DATA[kind][n],P=S[kind]=S[kind]||{},i=P[n]||0,t=i/L.length|0;P[n]=i+1;const l=L[i%L.length];return t?flipBoard(l,t&1,t&2,1+t%(n-1)):l}
/* ---- Rush Orders: een rij gasten, elk met een eigen bestelling. Zo snel mogelijk maken en meegeven. ----
   SP.q is de rij: de voorste wordt nu gemaakt, de rest wacht. Elke gast geeft 3, 2 of 1 hartje, naar hoe warm het eten nog is. */
const RUSHT=120,RKIND={level:["w7","w8","w9"],vorm:["v9","v10"],stoom:["s7","s8"],nacht:["n7","n8"],rol:["r7","r8"]};
const HRTI=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C6 16.300 2 12.800 2 8.300 2 5.200 4.400 3 7.300 3c1.900 0 3.700 1 4.700 2.700C13 4 14.800 3 16.700 3 19.600 3 22 5.200 22 8.300c0 4.500-4 8-10 12.700z" fill="currentColor"/></svg>`;
const rushBest=()=>S.rush&&S.rush.best||0;
function rushIntro(){const cs=owned().slice(-3),ds=["dump","wafel","latte"];dlg.className="";dlg.innerHTML=`<div class="rqueue" aria-hidden="true">${cs.map((c,i)=>`<span>${dishSvg(ds[i])}${capyFace(c)}</span>`).join("")}</div><h2>Rush Orders</h2><p class="intro">The line is out the door! Make as many orders as you can before the kitchen closes.</p><div class="rrows rush"><div>${BOLT}<span>You start with 2 minutes. Every order you serve adds time.</span></div><div class="ht">${HRTI}<span>Serve it hot and your guest gives you 3 hearts.</span></div><div>${SKIPI}<span>A wrong capy costs 10 seconds, skipping an order 15.</span></div></div>${rushBest()?`<p class="bonus">Your best: ${plur(rushBest(),"heart")}, ${plur(S.rush.served,"order")}</p>`:""}<button class="btn" data-act="sgo" autofocus>Start</button><button class="btn quiet" data-act="close">Back</button>`;if(!dlg.open)dlg.showModal()}
/* de volgende gast: elke keer een ander gerecht, alleen wat je al kent, en de borden worden groter */
function rushGuest(){const k=SP.k++,ms=Object.keys(RKIND).filter(m=>m==="level"||isOpen(m)&&S[RULEK[{vorm:"shape",stoom:"steam",nacht:"sky",rol:"roll"}[m]][1]]),m=ms[k%ms.length],a=RKIND[m],cs=owned(),l=poolBoard("rush",a[Math.min(a.length-1,k<5?0:k<12?1:2)]);const i=k/ms.length|0;return{l,i,d:dishOf("rush",l,i),w:cs[(SP.c0+k)%cs.length].name}}
function rushGo(){if(dlg.open)dlg.close();SP={time:RUSHT,hearts:0,served:0,hot:0,el:0,pause:false,last:RUSHT+1,k:0,c0:Math.random()*99|0,q:[],log:[]};while(SP.q.length<4)SP.q.push(rushGuest());rushBoard();clearInterval(timerId);timerId=setInterval(rushTick,200)}
function rushBoard(){const o=SP.q[0];if(G&&G.mode==="rush")G.over=true;SP.el=0;GC={duo:[o.w,SP.q[1].w===o.w?"Mochi":SP.q[1].w]};start(o.l,"rush",o.i);rushShow()}
const rushPar=()=>G.n>7||G.steam||G.reg2?40:30,rushHearts=()=>SP.el<=rushPar()?3:SP.el<=rushPar()*2?2:1;
function rushShow(){const t=$("#timer"),m=$("#meter");if(t){t.textContent=fmt(Math.max(0,Math.ceil(SP.time)));t.classList.toggle("low",SP.time<=10)}if(m){const h=rushHearts();[...m.children].forEach((x,i)=>x.classList.toggle("on",i<h));m.setAttribute("aria-label",`Serve now for ${plur(h,"heart")}`)}}
function rushTick(){if(!SP||!G||G.mode!=="rush"||SP.pause||G.over||dlg.open||document.hidden)return;SP.time-=.2;SP.el+=.2;const w=Math.ceil(SP.time);if(w<SP.last){SP.last=w;if(w<=10&&w>0)tone(880,.05,"triangle",.05)}rushShow();if(SP.time<=0)rushEnd()}
/* de voorste gast gaat weg en de rij schuift door; h: hoeveel hartjes */
async function rushNext(h){const s0=SP,g0=G;SP.pause=true;G.over=true;$(".g-low").inert=true;await CAFE.hand(h);if(SP!==s0||G!==g0)return;SP.q.shift();SP.q.push(rushGuest());SP.pause=false;rushBoard()}
function rushWin(){const h=rushHearts(),add=G.n>=8||G.steam?30:20;liftFog(G.hid.map((v,x)=>v?[x,1]:0).filter(Boolean));$("#board").classList.add("won");SP.served++;SP.hearts+=h;if(h===3)SP.hot++;SP.log.push(SP.q[0].d);SP.time+=add;SP.last=Math.ceil(SP.time)+1;sfx.ding();hap([14,30,14]);rushShow();$("#coach").textContent=`${h===3?"Piping hot!":h===2?"Still warm.":"Better late than never."} ${add} seconds extra.`;rushNext(h)}
function rushSkip(){if(!onBoard()||SP.pause)return;SP.time-=15;rushShow();if(SP.time<=0)return rushEnd();sfx.bad();rushNext(0)}
function rushEnd(){G.over=true;clearInterval(timerId);sfx.win();hap([20,40,50]);const{hearts,served,hot,log}=SP,r=S.rush=S.rush||{},rec=hearts>(r.best||0);if(rec){r.best=hearts;r.served=served}const L={};try{if(hearts)lgAdd(L,hearts)}catch(e){}const wr=hearts?wishHit({rush:hearts}).filter(x=>x.done):[],ws=stickNew();if(wr.length||ws.length)setTimeout(()=>toast(wr.length?"Wish granted! A stamp and a hint for you.":`New sticker: ${ws[0].n}`),900);save();
 dlg.className="";dlg.innerHTML=`<h2>Kitchen closed!</h2><p class="intro">${served?`You served ${plur(served,"order")}${hot?`, ${hot===served?"all":hot} piping hot`:""}.`:"Nobody got fed this time. The next line is already forming."}</p>${served?`<div class="rlog" aria-hidden="true">${log.slice(-14).map(d=>dishSvg(d)).join("")}</div><div class="bigscore">${HRTI}${hearts}</div>${rec?`<p class="bonus">New best!</p>`:`<p class="intro">Your best: ${plur(r.best,"heart")}</p>`}`:""}${L.lg&&L.lg.promo?lgPromo(L.lg):L.lg&&L.lg.passed.length?`<p class="bonus">You’re now number ${L.lg.r1} ${tierIn(L.lg.tier)}.</p>`:""}<div class="share" id="sharetxt">Capi Café Rush Orders: ${plur(served,"order")} served, ${plur(hearts,"heart")}</div><button class="btn" data-act="sgo">One more rush</button>${served?`<button class="btn quiet" data-act="share">Share your score</button>`:""}<button class="btn quiet" data-act="quit">Done</button>`;dlg.showModal();dlg.scrollTop=0}
/* ---- Een bord starten ----
   S.part onthoudt per mode waar je was. Een bord dat je al had opgelost speel je onder "again", zo raak je je volgende bestelling niet kwijt. */
function persist(){if(G&&!G.over&&G.tut===null&&!["rush","school"].includes(G.mode)){if(G.cells.some((v,i)=>v!==G.init[i])||G.time>5||G.stage)S.part[G.pk]={mode:G.mode,idx:G.idx,fl:G.fl,rl:G.rl||undefined,m:G.m,cells:G.cells,hints:G.hints,mistakes:G.mistakes,time:G.time,w:G.duo,zl:G.mode==="zen"||G.mode==="advent"?G.l:undefined}}save()}
const runOf=(m,i)=>m==="groei"?i/10|0:i;
function start(l,mode,idx){
 const M=MODES[mode],ri=runOf(mode,idx),pk=M&&ri in S[M.d]?"again":mode,n=l.n,F=l.f||1,k=2,NN=n*n,N=NN*F;let c=S.part[pk];if(!(c&&c.mode===mode&&c.idx===idx&&c.cells&&c.cells.length===N))c=null;
 const reg=[...l.r].map((v,x)=>v==="x"?-1:num(v)+(x/NN|0)*n),shape=l.r.includes("x"),sol=[...l.s].map((v,i)=>{const j=i/k|0;return (j/n|0)*NN+(j%n)*n+num(v)});
 const hid=l.m?[...l.m].map(Number):new Array(N).fill(0),reg2=l.r2?[...l.r2].map(num):undefined,o=S.shift&&S.shift.o[S.shift.k];
 const duo=GC&&GC.duo||c&&c.w&&c.w.every(capy)&&c.w||(mode==="school"?["Yuzu","Mochi"]:o&&o.m===mode&&o.i===ri?o.w:CAFE.duo());
 G={l,n,F,k,shape,name:l.name,C:pairCtx(n,reg,F,reg2,hid,!!l.o),rl:c&&c.rl||0,reg2,m:c&&reg2&&c.m||0,hearts:new Set(),NN,N,fl:c&&c.fl||0,reg,sol,hid,steam:!!l.m,mode,idx,pk,duo,fresh:!c,cells:reg.map(v=>v<0?4:0),hist:[],redo:[],hints:c?c.hints:0,mistakes:c?c.mistakes:0,time:c?c.time:0,combo:0,over:false,tut:null,A:new Set()};
 /* wie zit waar: van elk paar is het eerste vakje de ene gast en het maatje de andere */
 sol.forEach(x=>{const y=G.C.nb[x].find(q=>sol.includes(q));if(!(y<x))G.A.add(x)});
 if(l.gc)pairSeat(l.gc,l.ir??-1,l.ic??-1);G.init=G.cells.slice();if(c)G.cells=c.cells.slice();
 if(G.steam)G.cells.forEach((v,i)=>{if(v===2)pairLift(pairClear(i))});
 if(mode==="groei"){G.run=ri;G.stage=idx%10;if(GC){G.time=GC.time;G.mistakes=GC.mistakes;G.hints=GC.hints}}GC=null;
 if(!c&&mode==="level"&&!S.tut)kTutInit();
 renderNav();renderGame();if(mode==="rush")return;persist();
 if(G.tut===null&&mode!=="school"&&!S[RULEK[rulesKey()][1]])rulesDlg(true);
 clearInterval(timerId);
 timerId=setInterval(()=>{if(!G||G.over||dlg.open||document.hidden)return;G.time++;const t=$("#timer");if(t)t.textContent=fmt(G.time);if(G.time%5===0)persist();stuckTick()},1000);
}
const TIPS=["One cuddle pair per color, two capys per row and column. Pairs never touch.","Every color has one pair, and the two buddies always touch.","Start with the smallest color: it has the fewest spots.","Not sure? Mark Xs first. A wrong capy costs a star."];
const pairsIn=()=>placed().filter(i=>pairMates(i).length).length/2;
/* eerst de regel, en zodra je bezig bent hoeveel paren er nog moeten */
function coachText(){
 if(G.tut!==null)return G.tutSteps[G.tut].msg;
 const all=G.sol.length/2,k=pairsIn(),k0=G.init?G.init.filter(v=>v===2).length/2:0,left=all-k;
 if(G.mode==="level"&&G.idx<4&&k<2)return TIPS[G.idx];
 if(k>k0&&left>0)return G.steam&&G.hid.some(v=>v)&&k<3?`${plur(left,"pair")} to go. Every pair blows away steam.`:left<=1?"One last pair!":k===all/2?`Halfway! ${plur(left,"pair")} to go.`:`${plur(left,"pair")} to go.`;
 if(G.mode==="groei")return G.stage?"A few pairs stayed put. Seat the rest.":"Solve this small dough. Then it rises, and some of your pairs stay put.";
 if(G.reg2)return"Your pairs have to fit the day colors and the night colors.";
 if(G.steam)return"Complete a pair to blow away the steam around it.";
 if(G.C.round)return"Top and bottom touch each other. Roll to look around the edge.";
 if(G.F>1)return"Seat every pair. A capy can’t sit directly above or below another capy.";
 return"Every color gets one cuddle pair, and every row and column gets two capys.";
}
function kTutInit(){const keep=G.cells.slice(),steps=[];
 for(let s=0;s<12&&steps.length<4;s++){const P=pairPlan(),isP=P.place!==undefined,t=isP?[P.place]:P.t.map(a=>a[0]);if(!isP&&t.length>8)break;if(P.k==="whatif"||P.k==="whatif2"||P.k==="answer")break;
  const pl=P.place,cl=x=>CADJ[G.reg[x]%G.n],one=(P.cause||[]).length&&(P.cause||[]).every(x=>G.reg[x]===G.reg[P.cause[0]]),xs=t.length>1?"Tap each one to mark an X.":"Tap it to mark an X.",
   m=P.k==="exact"&&one?`The ${cl(P.cause[0])} area only has room for one pair: right here. Double-tap to place a capy.`:P.k==="othercolor"?`Its buddy must be ${cl(P.cause[0])} too, and other colors can’t touch it. ${xs}`:P.k==="buddy"?"Only one spot is left for its buddy. Double-tap to complete the cuddle pair!":P.k==="pairdone"?`A complete pair! Nothing else may touch it. ${xs}`:P.k==="full"?`${P.msg.split(". ")[0]}. ${xs}`:P.msg+(isP?" Double-tap to place it.":" "+xs);
  steps.push({msg:m,t,gesture:isP?"double":"tap",ok:isP?()=>G.cells[pl]===2:()=>t.every(i=>G.cells[i]===1||G.cells[i]===3)});
  if(P.t)for(const[y]of P.t)G.cells[y]=1;if(isP)G.cells[pl]=2}
 G.cells=keep;if(steps.length<2)return;G.tutSteps=steps;G.tut=0;G.tutIntro=true}
function tutGoal(){dlg.className="rulesd";dlg.innerHTML=`<svg class="steamart" viewBox="0 -14 200 104" aria-hidden="true"><g transform="translate(36 2) scale(.72)">${head(CAPYS[0])}</g><g transform="translate(92 2) scale(.72)">${head(CAPYS[1])}</g><g transform="translate(84 48) scale(1.300)">${HEART.replace(/<\/?svg[^>]*>/g,"")}</g></svg><h2>Your first order</h2><p class="intro">Yuzu and Mochi want a waffle. Seat the capys to make it.</p><div class="rrows">${ruleRows("pair").map(([i,t])=>`<div>${miniRule(i)}<span>${t}</span></div>`).join("")}</div><button class="btn" data-act="tutgo">Show me how</button>`;if(!dlg.open)dlg.showModal()}
function tutStep(){
 if(G.tut===null||!G.tutSteps[G.tut].ok())return;
 G.tut++;
 if(G.tut>=G.tutSteps.length){G.tut=null;S.tut=true;S.knuffelSeen=true;save();$(".tools").innerHTML=toolsHTML();$("#coach").textContent=coachText();paint();drawTut();persist();CAFE.layout();if(TK.w){talkBubble("That’s how cuddle pairs work! Now seat the rest yourself.",false);setTimeout(talkEnd,4200)}return}
 $("#coach").textContent=coachText();drawTut();
}
function drawTut(){
 const b=$("#board");if(!b)return;if(G.tutIntro){G.tutIntro=false;setTimeout(tutGoal,300);return}b.querySelectorAll(".ghost").forEach(x=>x.remove());document.querySelectorAll(".cell.tut").forEach(x=>x.classList.remove("tut"));
 if(G.tut===null)return;
 const st=G.tutSteps[G.tut],n=G.n,g=document.createElement("i"),f=st.t[0];
 st.t.forEach(i=>$(`.cell[data-i="${i}"]`)?.classList.add("tut"));
 g.className="ghost "+st.gesture;g.style.left=(f%n+.5)/n*100+"%";g.style.top=((f/n|0)+.5)/n*100+"%";b.appendChild(g);
 talkMove(f);setTimeout(()=>talkBubble(st.msg,false),380);
}
/* ---- Praatcapy ---- */
const TK={w:null,b:null,off:null};
function talkWalker(){const b=$("#board");if(!b)return null;if(TK.w&&TK.w.isConnected)return TK.w;const w=document.createElement("i");w.className="bwalk idle";w.innerHTML=`<svg viewBox="0 -2 140 102">${side(bestFriend())}</svg>`;w.style.left="-6%";w.style.top="104%";b.appendChild(w);void w.offsetWidth;w.classList.add("hopin");TK.w=w;return w}
function talkMove(i){const w=talkWalker();if(!w||!G)return;const n=G.n,p=vis(i),c=p%n,r=p/n|0,left=c>0,bw=$("#board").clientWidth,cell=bw/n,ww=Math.min(cell*1.25,78),off=(cell/2+ww*.45)/bw,x=(c+.5)/n+(left?-off:off),y=(r+.5)/n+.22/n;TK.pos={x,y,dir:left?1:-1,cell};w.classList.remove("idle");w.style.transition="left .35s ease-in-out,top .35s ease-in-out";w.style.left=x*100+"%";w.style.top=y*100+"%";w.firstChild.style.transform=`scaleX(${left?1:-1})`;setTimeout(()=>w.classList.add("idle"),380)}
function bubbleAt(bub,w){const gm=$("#game");if(!gm||!w)return;const r=w.getBoundingClientRect(),gr=gm.getBoundingClientRect();const W=gr.width,bw=Math.min(250,W-12),capX=r.left-gr.left+r.width*.62,capT=r.top-gr.top+r.height*.12,capB=r.top-gr.top+r.height*.95;bub.style.width=bw+"px";bub.style.visibility="hidden";const bh=bub.offsetHeight;let bx=Math.min(Math.max(6,capX-22),W-6-bw),by=capT-bh-10,below=false;if(by<4){by=capB+10;below=true}bub.style.left=bx+"px";bub.style.top=by+"px";bub.style.setProperty("--ax",Math.max(16,Math.min(bw-16,capX-bx))+"px");bub.classList.toggle("below",below);bub.style.visibility=""}
function talkBubble(msg,tap){if(TK.b)TK.b.remove();const gm=$("#game");if(!gm||!TK.w)return;const bub=document.createElement("div");bub.className="hbub talkb";bub.innerHTML=`<b>${bestFriend().name}</b>${msg}${tap?`<small>Tap to continue</small>`:""}`;gm.appendChild(bub);bubbleAt(bub,TK.w);TK.b=bub;gm.classList.add("talking");tone(760,.06,"sine",.04)}
function talkHL(cells){$$(".cell.tuthl").forEach(c=>c.classList.remove("tuthl"));(cells||[]).forEach(i=>{const c=$(`.cell[data-i="${i}"]`);c&&c.classList.add("tuthl")})}
function talkEnd(){stickClear();{const gm=$("#game");if(gm)gm.classList.remove("talking")}if(TK.off){document.removeEventListener("pointerdown",TK.off,true);TK.off=null}if(TK.b){TK.b.remove();TK.b=null}talkHL([]);$$(".pvghost.tg").forEach(g=>g.remove());$$(".ghost.tipg").forEach(g=>g.remove());const b=$("#board");if(b)b.classList.remove("animing");if(TK.w){const w=TK.w;TK.w=null;w.classList.add("hopout");setTimeout(()=>w.remove(),350)}}
function talkWait(cb){if(TK.off)document.removeEventListener("pointerdown",TK.off,true);const f=e=>{if(e.target.closest&&e.target.closest("[data-act=skiptut],.g-top"))return;e.stopPropagation();e.preventDefault();document.removeEventListener("pointerdown",f,true);TK.off=null;const blk=ev=>{ev.stopPropagation();ev.preventDefault()};document.addEventListener("click",blk,true);setTimeout(()=>document.removeEventListener("click",blk,true),450);cb()};TK.off=f;setTimeout(()=>{if(TK.off===f)document.addEventListener("pointerdown",f,true)},250)}
function tipTalk(msg,at,hl,swipe,g0){if(!G||G.over||TK.w||(g0&&G!==g0))return;if(performance.now()-(G.lastBad||0)<2600){const g=G;setTimeout(()=>tipTalk(msg,at,hl,swipe,g),1500);return}talkMove(at);talkHL(hl||[]);if(swipe!==undefined){const b=$("#board"),n=G.n,g=document.createElement("i");g.className="ghost swipe tipg";g.style.left=(swipe%n+.5)/n*100+"%";g.style.top=((swipe/n|0)+.5)/n*100+"%";b.appendChild(g)}setTimeout(()=>{talkBubble(msg,true);talkWait(talkEnd)},420)}
/* vegen leren: pas vanaf puzzel 4 (daarvoor zijn er te weinig lege vakjes) en alleen over vakjes die door een geplaatste capy echt zijn afgevallen */
function swipeTip(){if(!G||G.over||G.mode!=="level"||G.idx<3||G.idx>15||G.tut!==null||!S.tut||TK.w||(S.tipsSeen||{}).swipe)return;const n=G.n,b=pairBlocked(),ok=i=>b.has(i)&&G.cells[i]===0,a=[...b].sort((x,y)=>x-y).find(i=>i%n<n-1&&ok(i)&&ok(i+1));if(a===undefined)return;(S.tipsSeen=S.tipsSeen||{}).swipe=1;save();tipTalk("No capy fits here anymore. Swipe across the cells to mark them all with an X. Tap an X again to remove it.",a,[a,a+1],a)}
function levelTips(){if(!G||G.mode!=="level"||G.tut!==null||!S.tut)return;S.tipsSeen=S.tipsSeen||{};const n=G.n;
 if(G.idx===2&&!S.tipsSeen.small){const cnt={};G.reg.forEach(r=>cnt[r]=(cnt[r]||0)+1);const r=+Object.keys(cnt).sort((x,y)=>cnt[x]-cnt[y])[0],cells=[...Array(G.N).keys()].filter(i=>G.reg[i]===r);S.tipsSeen.small=1;save();tipTalk("Start with the smallest color, like this one. It has the fewest spots, so that’s where you’ll find a sure move fastest.",cells[0],cells)}}
function toolsHTML(){return G.tut!==null?`<button class="tskip" data-act="skiptut">Skip tutorial</button>`:`<button class="rt" data-act="undo" id="undo"><span class="rc">${ic("undo")}</span>Undo</button><button class="rt" data-act="redo" id="redo"><span class="rc">${REDOI}</span>Redo</button><button class="rt" data-act="clearsheet" id="clr"><span class="rc">${ic("clear")}</span>Clear</button>${G.n>=9?`<button class="rt zb" data-act="zoom" aria-pressed="false"><span class="rc">${ZOOMI}</span>Zoom</button>`:""}<button class="rt fb" data-act="focus" aria-pressed="${!!S.focus}" aria-label="Focus: bigger board, no guests"><span class="rc">${S.focus?UNFOCI:FOCI}</span>Focus</button>${G.mode==="rush"?`<button class="rt" data-act="skipb"><span class="rc">${SKIPI}</span>Skip</button>`:`<button class="rt hintrt" data-act="hint" id="hintb"><span class="rc">${ic("hint")}<em class="badge" id="hintbadge"></em></span><span id="hintl">Hint</span></button>`}`}
const REDOI=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3l5 5-5 5M19 8H9a5 5 0 000 10h2" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CHECKI=`<svg viewBox="0 0 24 24" class="ci" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,CHEVI=`<svg viewBox="0 0 24 24" class="ci" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const SKIPI=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l9 7-9 7zM16 5v14" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const meterHTML=()=>[1,2,3].map(i=>`<svg viewBox="0 0 24 24" class="on" aria-hidden="true">${ICON.star}</svg>`).join("");
const FOCI=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-6.500 6.500M4 20l6.500-6.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>`,UNFOCI=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.500 10.500h-6v-6M4.500 13.500h6v6M13.500 10.500L20 4M10.500 13.500L4 20" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function paintFocus(){const b=$(".fb");if(b){b.setAttribute("aria-pressed",!!S.focus);b.querySelector(".rc").innerHTML=S.focus?UNFOCI:FOCI}}
const ZOOMI=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500" fill="none" stroke="currentColor" stroke-width="2.400"/><path d="M15.500 15.500L21 21M10.500 7.500v6M7.500 10.500h6" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>`;
function setZoom(z,cx,cy){const w=$(".board-wrap"),b=$("#board");if(!w||!b)return;z=Math.max(1,Math.min(3,z));const r=w.getBoundingClientRect(),ax=cx===undefined?r.width/2:cx-r.left,ay=cy===undefined?r.height/2:cy-r.top,px=(w.scrollLeft+ax)/(G.z||1),py=(w.scrollTop+ay)/(G.z||1);
 G.z=z;b.style.setProperty("--z",z);w.classList.toggle("zoomed",z>1.01);w.scrollLeft=px*z-ax;w.scrollTop=py*z-ay;const zb=$(".zb");if(zb)zb.setAttribute("aria-pressed",z>1.01)}
function boardCells(){
 const{n,NN,fl}=G,reg=viewReg(),base=fl*NN;let cells="",first=true;
 for(let p=0;p<NN;p++){const i=base+unvis(p);if(reg[i]<0){cells+=`<i class="hole"></i>`;continue}cells+=`<button class="cell" data-i="${i}" data-r="${reg[i]%n}" style="--d:${((p/n|0)+p%n)*22}ms" tabindex="${first?0:-1}"></button>`;first=false}
 return cells+seamHTML()}
function thumb(f){const{n,NN,reg,cells}=G;let s="";for(let p=0;p<NN;p++){const i=f*NN+p,x=p%n,y=p/n|0;s+=`<rect x="${x}" y="${y}" width="1.020" height="1.020" fill="var(--r${reg[i]%n})"/>`;if(cells[i]===2)s+=`<circle cx="${x+.5}" cy="${y+.5}" r=".42" fill="#7B4725"/>`}return `<svg viewBox="0 0 ${n} ${n}" aria-hidden="true">${s}</svg>`}
const floorCount=f=>{let k=0;for(let p=0;p<G.NN;p++)if(G.cells[f*G.NN+p]===2)k++;return k};
function paintLift(){const l=$("#lift");if(!l)return;let h="";for(let f=0;f<G.F;f++){const k=floorCount(f),done=k===G.n*2;h+=`<button data-floor="${f}" ${f===G.fl?'aria-current="true"':""} class="${done?"done":""}" aria-label="Layer ${f+1}, ${k} of ${G.n*2} capys">${thumb(f)}<b>${done?CHECKI:f+1}</b></button>`}l.innerHTML=h}
function gotoFloor(f,sound){if(G.F<2||f===G.fl)return;const up=f>G.fl,b=$("#board");G.fl=f;G.hearts=new Set();lastTap.i=-1;b.innerHTML=boardCells();CAFE.skin();b.classList.remove("up","down");void b.offsetWidth;b.classList.add(up?"up":"down");if(sound){sfx.ding();hap(6)}paint();persist()}
const gameTitle=()=>{const m=G.mode,i=MODES[m]?numOf(m,runOf(m,G.idx)):G.idx+1;return m==="school"?`Lesson ${(G.idx/10|0)+1}`:m==="zen"?`Zen ${G.n}×${G.n}`:m==="groei"?`Growing Bath ${i}`:m==="daily"?"Dish of the day":m==="rush"?`Order ${SP.served+1}`:m==="advent"?`Door ${i}`:`${MODES[m].name.replace("&","&amp;")} ${i}`};
function gameHTML(){const{n,F,mode}=G,quiet=["zen","school"].includes(mode);
 return `<div class="g-top"><button class="iconbtn" data-act="quit" aria-label="Back">${ic("back")}</button><div class="g-mid"><h2 id="gtitle">${gameTitle()}</h2>${mode==="rush"?`<span class="meter hts" id="meter" role="img">${HRTI.replace("<svg","<svg class=\"on\"").repeat(3)}</span>`:quiet?"":`<span class="meter" id="meter" role="img">${meterHTML()}</span>`}${quiet?"":`<span class="timer" id="timer" aria-label="Time">${fmt(G.time)}</span>`}<i class="gprog"><i></i></i></div>${mode==="rush"?"":`<button class="iconbtn qm" data-act="rules" aria-label="Rules">?</button>`}</div><div class="board-wrap"><div class="board ${G.m?"night ":""}${G.shape?"shape":""}" id="board" role="grid" aria-label="Puzzle board. Enter marks or clears an X, space places a capy.${F>1?" Page Up and Page Down switch layers.":""}${G.reg2?" N switches between day and night.":""}" style="--n:${n};grid-template-columns:repeat(${n},1fr);grid-template-rows:repeat(${n},1fr)">${boardCells()}</div></div><div class="g-low">${G.C.round?`<div class="crow">`:""}${rollB(-1)}<p class="coach" id="coach" aria-live="polite">${coachText()}</p>${rollB(1)}${G.C.round?"</div>":""}${F>1?`<div class="lift" id="lift" role="group" aria-label="Cake layers"></div>`:""}${mode==="groei"?`<div class="gsteps" role="img" aria-label="Dough ${G.stage+1} of ${GROEI[G.run].length}">${GROEI[G.run].map((s,i)=>`<i class="${i<G.stage?"done":i===G.stage?"now":""}">${i<G.stage?CHECKI:s.n}</i>`).join("")}</div>`:""}${skyHTML()}<div class="tools">${toolsHTML()}</div></div>`}
function renderGame(){syncRoot();CAFE.enter(gameHTML());CAFE.skin();bindBoard();paint();drawTut();setTimeout(levelTips,900);screenIn("g:"+G.mode+":"+(G.mode==="rush"?0:runOf(G.mode,G.idx)),true)}
const stars=()=>Math.max(1,3-G.mistakes-(G.hints?1:0));
const placed=()=>{const p=[];G.cells.forEach((v,i)=>{if(v===2)p.push(i)});return p};
const blocked=pairBlocked;
const XSVG=`<svg class="x" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"/></svg>`;
const SHADE=(u,d)=>`<svg class="shade" viewBox="0 0 100 100" aria-hidden="true"><path d="M31 18c10-5 28-5 38 0 8 5 12 18 12 32v18c0 14-13 22-31 22S19 82 19 68V50c0-14 4-27 12-32z" fill="currentColor"/>${u?`<path d="M80 2l18 24H62z" fill="currentColor"/>`:""}${d?`<path d="M80 98l18-24H62z" fill="currentColor"/>`:""}</svg>`;
const FOG=`<svg class="fog" viewBox="-28 -28 56 56" aria-hidden="true"><g fill="#fff"><circle cx="-9" cy="5" r="14"/><circle cx="9" cy="6" r="13"/><circle cx="1" cy="-7" r="15"/></g><path d="M-9 8q5 5 10 0M3-4q5 4 9 0" stroke="#CFDCD8" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`;
const faceFor=i=>capy(G.duo[G.A.has(i)||!G.sol.includes(i)?0:1])||CAPYS[0];
function paint(){if(G){setTimeout(recTick,0);setTimeout(lineCheck,0)}if(G&&G.les)setTimeout(lesCheck,0);if(G){const pc=G.cells.reduce((a,v)=>a+(v===1||v===2?1:0),0);if(pc>(G.pc||0))G.lastProg=G.time;G.pc=pc;G.lastAct=G.time;if(G.zz){G.zz=false;CAFE.react("wake")}}
 const blk=S.auto?blocked():new Set(),els=document.querySelectorAll(".cell"),{n,NN,F,fl}=G;let q=0;
 els.forEach(el=>{const i=+el.dataset.i,p=i%NN,v=G.cells[i],up=fl<F-1&&G.cells[(fl+1)*NN+p]===2,dn=fl>0&&G.cells[(fl-1)*NN+p]===2,want=["","x","capy","wrong"][v]+(up?"^":"")+(dn?"v":"");
  if(el.dataset.v!==want){el.dataset.v=want;
   el.innerHTML=(v===2?capyHead(faceFor(i)):v===1?XSVG:v===3?XSVG.replace('class="x"','class="x bad"'):"")+((up||dn)&&v!==2?SHADE(up,dn):"")+(G.hid[i]?FOG:"")}
  if(v===2){if(el.firstChild)el.firstChild.style.setProperty("--i",q);q++}
  el.classList.toggle("fogged",!!G.hid[i]);el.classList.toggle("dot",v===0&&blk.has(i));
  el.setAttribute("aria-label",`Row ${(vis(i)/n|0)+1}, column ${p%n+1}, ${G.hid[i]?"under steam":"color "+(viewReg()[i]%n+1)}, ${v===2?"capy":v===1?"X":v===3?"wrong spot":"empty"}${up?", capy above":""}${dn?", capy below":""}`)});
 const u=$("#undo");if(u){u.disabled=!G.hist.some(h=>h.some(([i])=>G.cells[i]<2));$("#clr").disabled=!!G.init&&G.cells.every((v,i)=>v===G.init[i]);{const rd=$("#redo");if(rd)rd.disabled=!(G.redo&&G.redo.length)}const hb2=$("#hintbadge");if(hb2){if(G.mode==="zen"||G.mode==="school"){hb2.style.display="none"}else{hb2.style.display="";hb2.textContent=S.hints;hb2.classList.toggle("none",!(S.hints>0))}}}
 const m=$("#meter");if(m&&G.mode!=="rush"){const s=stars();[...m.children].forEach((x,i)=>x.classList.toggle("on",i<s));m.setAttribute("aria-label",`${s} of 3 stars`)}
 {const g=$(".gprog>i");if(g)g.style.transform=`scaleX(${placed().length/G.sol.length})`}
 paintLift();paintSky();paintSeam();paintHearts();
}
function setCells(ch){G.hist.push(ch.map(([i])=>[i,G.cells[i]]));G.redo=[];ch.forEach(([i,v])=>G.cells[i]=v)}
const allowed=i=>G.tut===null||G.tutSteps[G.tut].t.includes(i);
let lastTap={i:-1,t:0,prev:0};
function nudge(i){const el=$(`.cell[data-i="${i}"]`);el.classList.remove("nudge");void el.offsetWidth;el.classList.add("nudge")}
function onTap(i){if(G&&G.anim)return;
 if(G.over)return;
 if(!allowed(i))return nudge(i);
 const v=G.cells[i],now=performance.now();
 if(v===3){lastTap.i=-1;setCells([[i,1]]);paint();sfx.tick();tutStep();persist();return}
 if(v>=2){lastTap.i=-1;return nudge(i)}
 if(lastTap.i===i&&now-lastTap.t<320&&G.tut!==null&&G.tutSteps[G.tut]&&G.tutSteps[G.tut].gesture==="tap"){lastTap.i=-1;return}
 if(lastTap.i===i&&now-lastTap.t<320){G.hist.pop();G.cells[i]=lastTap.prev;lastTap.i=-1;return place(i)}
 setCells([[i,v?0:1]]);lastTap={i,t:now,prev:v};
 v?sfx.erase():sfx.x();hap(8);paint();if(!v){const sc=$(`.cell[data-i="${i}"]`);if(sc){sc.classList.remove("stamp");void sc.offsetWidth;sc.classList.add("stamp");setTimeout(()=>sc.classList.remove("stamp"),450)}}$("#coach").textContent=coachText();tutStep();persist();
}
const reason=pairReason;
const TROPHY=`<svg viewBox="0 0 64 64" class="trophy" aria-hidden="true"><path d="M20 10h24v14a12 12 0 0 1-24 0z" fill="#FFD24D" stroke="#B88A00" stroke-width="3" stroke-linejoin="round"/><path d="M20 14h-8c0 9 4 13 9 14M44 14h8c0 9-4 13-9 14" fill="none" stroke="#B88A00" stroke-width="3" stroke-linecap="round"/><path d="M32 36v8M22 52h20M26 44h12v8H26z" fill="#E0B23C" stroke="#B88A00" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M28 16l2 4" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>`;
function partyAt(el){if(!el||!!S.calm)return;const r=el.getBoundingClientRect(),cols=["var(--yuzu)","var(--berry)","var(--water)","#7C5CD6","#4CAF50"];for(let k=0;k<36;k++){const f=document.createElement("i");f.className="confetti wc";f.style.cssText=`position:fixed;left:${r.left+r.width*(.15+Math.random()*.7)}px;top:${r.top+30}px;--dx:${(Math.random()-.5)*260}px;--dy:${-80-Math.random()*160}px;--rot:${Math.random()*720-360}deg;background:${cols[k%cols.length]};animation-delay:${Math.random()*250}ms`;el.appendChild(f);setTimeout(()=>f.remove(),1700)}}
function dustAt(el){if(!el||!!S.calm)return;for(let k=0;k<6;k++){const d=document.createElement("i");d.className="dust";const s=k%2?1:-1,cw=el.clientWidth;d.style.setProperty("--dx",s*(.22+Math.random()*.34)*cw+"px");d.style.setProperty("--dy",-(.02+Math.random()*.2)*cw+"px");d.style.animationDelay=(.13+Math.random()*.05)+"s";el.appendChild(d);setTimeout(()=>d.remove(),700)}}
function winParty(){const b=$("#board"),app=$("#app");if(!b||!G)return;const caps=[...b.querySelectorAll(".cell")].filter(c=>G.cells[+c.dataset.i]===2),n=caps.length,hs=Math.max(28,Math.min(70,Math.round(650/Math.max(1,n))));b.style.setProperty("--hs",hs+"ms");
 /* wie er eerst springt wisselt: van boven naar beneden, vanuit het midden, schuin, paar voor paar of een rondje */
 {const N=G.n,P=caps.map(c=>{const p=vis(+c.dataset.i);return[p%N,p/N|0]}),m=(N-1)/2,k=(G.idx+G.time)%5,kl=caps.map(c=>G.reg[+c.dataset.i]),w=P.map(([x,y],i)=>k===0?y*N+x:k===1?Math.hypot(x-m,y-m)*N:k===2?(x+y)*N+y:k===3?kl[i]*N+i/99:Math.atan2(y-m,x-m)),o=[...w.keys()].sort((a,b)=>w[a]-w[b]);o.forEach((i,q)=>{const s=caps[i].firstChild;s&&s.style.setProperty("--i",q)});caps.splice(0,n,...o.map(i=>caps[i]));b.classList.add("wd"+(G.time%3))}
 if(!!S.calm)return;const per=n<=8?6:n<=12?4:3,ar=app.getBoundingClientRect(),cols=[...new Set(G.reg.filter(r=>r>=0).map(r=>r%G.n))].map(k=>`var(--r${k})`).concat(["var(--yuzu)","var(--berry)"]);
 caps.forEach((c,q)=>setTimeout(()=>{if(!c.isConnected)return;const r=c.getBoundingClientRect();for(let k=0;k<per;k++){const f=document.createElement("i");f.className="confetti wc";f.style.cssText=`left:${r.left-ar.left+r.width/2-4}px;top:${r.top-ar.top+r.height*.3}px;--dx:${(Math.random()-.5)*150}px;--dy:${-50-Math.random()*110}px;--rot:${Math.random()*720-360}deg;background:${cols[(q*3+k)%cols.length]}`;app.appendChild(f);setTimeout(()=>f.remove(),1300)}},q*hs+170))}
function place(i){
 if(G.sol.includes(i)){
  G.cells[i]=2;G.combo++;if(pairMates(i).length)CAFE.react("yay");sfx.capy(G.combo);hap(14);paint();liftFog(pairClear(i));if(pairMates(i).length){setTimeout(sfx.hug,120);hap([14,30,14])}
  const el=$(`.cell[data-i="${i}"]`);el.classList.add("ring");setTimeout(()=>el.classList.remove("ring"),520);dustAt(el);$$(".cell.rglow").forEach(c=>c.classList.remove("rglow"));
  document.querySelectorAll(".cell").forEach(c=>{const x=+c.dataset.i;if(viewReg()[x]===viewReg()[i]&&!G.hid[x]&&!G.hid[i]){c.classList.add("pulse");setTimeout(()=>c.classList.remove("pulse"),420)}});
  $("#coach").textContent=(S.lpTip||0)<3&&G.tut===null&&G.mode!=="rush"&&!(G.mode==="level"&&G.idx<4)?(S.lpTip=9,setTimeout(()=>tipTalk("Tip: press and hold a capy to cross out every blocked cell at once. Handy, but it does make the puzzle a bit easier.",i,[i]),500),"Tip: press and hold a capy to cross out all its cells."):coachText();tutStep();persist();
  const helpOk=G.tut===null&&G.mode!=="school";
  if(helpOk&&S.autoX){const tg=[...pairBlocked()].filter(x=>G.cells[x]===0);if(tg.length){setCells(tg.map(x=>[x,1]));paint();tg.forEach((x,k)=>{const c=$(`.cell[data-i="${x}"]`);if(c){c.style.setProperty("--sd",(k%12)*14+"ms");c.classList.add("swx");setTimeout(()=>c.classList.remove("swx"),650)}})}}
  if(placed().length===G.sol.length)return win();setTimeout(swipeTip,700);
  if(G.F>1&&floorCount(G.fl)===G.n*2){sfx.ding();CAFE.react("yay");$("#coach").textContent=`Layer ${G.fl+1} is done.`}
  return;
 }
 const r=reason(i);if(r.m!==undefined)setSky(r.m);const el=$(`.cell[data-i="${i}"]`);
 G.mistakes++;G.combo=0;G.lastBad=performance.now();if(G.tut===null&&TK.b)talkEnd();CAFE.react("huh");if(G.mode==="daily")G.time+=15;if(G.mode==="rush"){SP.time-=10;rushShow();$("#timer").classList.add("hit");setTimeout(()=>{const x=$("#timer");x&&x.classList.remove("hit")},500)}
 G.cells[i]=3;sfx.bad();hap([30,40,60]);
 el.dataset.v="";el.innerHTML=capyHead(faceFor(i));el.firstChild.classList.add("nope");setTimeout(()=>{if(G&&G.cells[i]===3)runAway(i)},420);
 const b=$("#board");b.classList.remove("oops");void b.offsetWidth;b.classList.add("oops");
 r.cause.forEach(x=>{const c=$(`.cell[data-i="${x}"]`);if(!c)return;c.classList.add("cause");setTimeout(()=>c.classList.remove("cause"),1500)});
 $("#coach").textContent=r.msg+(G.mode==="zen"?"":G.mode==="rush"?" Minus 10 seconds.":G.mode==="daily"?" +15 seconds.":stars()>1||G.mistakes<3?" That costs a star.":"");
 const t=$("#timer");if(t&&G.mode!=="rush")t.textContent=fmt(G.time);
 const lost=G.mode!=="rush"&&$("#meter")&&$("#meter").children[Math.max(0,Math.min(2,stars()))];if(lost&&G.mistakes+(G.hints?1:0)<=2){lost.classList.remove("lost");void lost.offsetWidth;lost.classList.add("lost")}
 setTimeout(()=>{if(G&&G.cells[i]===3)paint()},620);
 const m=$("#meter");m&&G.mode!=="rush"&&[...m.children].forEach((x,k)=>x.classList.toggle("on",k<stars()));
 persist();
}
function bindBoard(){
 const b=$("#board"),wrap=$(".board-wrap"),P=new Map();let d=null,pinch=null,mute=false;G.z=1;
 const undoDrag=()=>{if(d&&d.ch.length){d.ch.forEach(([i,v])=>G.cells[i]=v);paint()}if(d&&d.lp)clearTimeout(d.lp);d=null;cross(-1)};
 wrap.addEventListener("wheel",e=>{if(!e.ctrlKey)return;e.preventDefault();setZoom((G.z||1)*(e.deltaY<0?1.12:.89),e.clientX,e.clientY)},{passive:false});
 b.addEventListener("pointerdown",e=>{P.set(e.pointerId,[e.clientX,e.clientY]);try{b.setPointerCapture(e.pointerId)}catch(_){};if(P.size===2){undoDrag();mute=true;const[a,c]=[...P.values()];pinch={d0:Math.hypot(a[0]-c[0],a[1]-c[1])||1,z0:G.z||1,cx:(a[0]+c[0])/2,cy:(a[1]+c[1])/2}}},true);
 b.addEventListener("pointermove",e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);if(pinch&&P.size===2){const[a,c]=[...P.values()],cx=(a[0]+c[0])/2,cy=(a[1]+c[1])/2;setZoom(pinch.z0*Math.hypot(a[0]-c[0],a[1]-c[1])/pinch.d0,cx,cy);wrap.scrollLeft-=cx-pinch.cx;wrap.scrollTop-=cy-pinch.cy;pinch.cx=cx;pinch.cy=cy;pinch.z0=G.z;pinch.d0=Math.hypot(a[0]-c[0],a[1]-c[1])||1}},true);
 const pend=e=>{P.delete(e.pointerId);if(P.size<2)pinch=null;if(!P.size)setTimeout(()=>{mute=false},0)};
 b.addEventListener("pointerup",pend,true);b.addEventListener("pointercancel",pend,true);b.addEventListener("lostpointercapture",pend,true);
 const at=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);const c=el&&el.closest&&el.closest(".cell");return c?+c.dataset.i:-1};
 const cross=i=>{const n=G.n,p=i%G.NN,r=p/n|0,c=p%n;[...b.querySelectorAll(".cell")].forEach(x=>{const k=+x.dataset.i%G.NN;x.classList.toggle("rc",i>=0&&((k/n|0)===r||k%n===c))})};
 /* met de muis: rechtsklik zet meteen een capy neer */
 b.addEventListener("contextmenu",e=>e.preventDefault());
 b.addEventListener("pointerdown",e=>{if(e.button!==2||G.over||G.anim||G.tut!==null)return;const c=e.target.closest(".cell");if(!c)return;e.preventDefault();lastTap.i=-1;const i=+c.dataset.i;G.cells[i]<2?place(i):nudge(i)});
 b.addEventListener("pointerdown",e=>{if(e.button||G.over||mute||P.size>1)return;const sm=e.target.closest("[data-roll]");if(sm)return rollBy(+sm.dataset.roll);const c=e.target.closest(".cell");if(!c)return;e.preventDefault();c.focus({preventScroll:true});b.setPointerCapture(e.pointerId);const s=+c.dataset.i;d={s,last:s,moved:false,ch:[],erase:G.cells[s]===1};regionGlow(s,true);
  if(G.cells[s]<2&&G.tut===null){const dd=d;d.pv=setTimeout(()=>{if(d===dd&&!dd.moved){dd.done=true;preview(s)}},450)}
  if(G.cells[s]===2){const dd=d;d.lp=setTimeout(()=>{if(d===dd&&!dd.moved){dd.done=true;smartCross(s)}},420)}});
 const brush=i=>{if(!allowed(i))return;const v=G.cells[i],to=d.erase?0:1;if((d.erase&&v===1)||(!d.erase&&v===0)){d.ch.push([i,v]);G.cells[i]=to;d.erase?sfx.erase():tone(880+Math.min(d.ch.length,12)*45,.03,"triangle",.03);hap(3)}};
 b.addEventListener("pointermove",e=>{if(!d||mute)return;const i=at(e);if(i<0||i===d.last)return;if(d.lp)clearTimeout(d.lp);if(d.pv)clearTimeout(d.pv);if(d.done)return;regionGlow(i,true);if(!d.moved){d.moved=true;lastTap.i=-1;brush(d.s)}brush(i);d.last=i;cross(i);paint()});
 const end=e=>{if(!d)return;const x=d;d=null;cross(-1);regionGlow(-1);if(x.lp)clearTimeout(x.lp);if(x.pv)clearTimeout(x.pv);if(x.done){unpreview();return}if(mute)return;if(x.moved){if(x.ch.length){G.hist.push(x.ch);G.redo=[];paint();tutStep();persist()}}else if(e.type==="pointerup")onTap(x.s)};
 b.addEventListener("pointerup",end);b.addEventListener("pointercancel",end);
 b.addEventListener("keydown",e=>{const c=e.target.closest(".cell");if(!c)return;let i=+c.dataset.i;const n=G.n,p=vis(i),m={ArrowUp:-n,ArrowDown:n,ArrowLeft:-1,ArrowRight:1}[e.key];
  if(e.key==="PageUp"||e.key==="PageDown"){e.preventDefault();if(G.C.round){rollBy(e.key==="PageUp"?-1:1);const o=b.querySelector(`[data-i="${i}"]`);o.tabIndex=0;return o.focus()}const f=G.fl+(e.key==="PageUp"?1:-1);if(f>=0&&f<G.F){gotoFloor(f,true);const o=b.querySelector(`[data-i="${f*G.NN+p}"]`);o.tabIndex=0;o.focus()}return}
  if(m){e.preventDefault();let t=p+m;if(G.C.round)t=(t+n*n)%(n*n);if(t<0||t>=n*n||(Math.abs(m)===1&&(t/n|0)!==(p/n|0)))return;const o=b.querySelector(`[data-i="${(i/G.NN|0)*G.NN+unvis(t)}"]`);if(!o)return;c.tabIndex=-1;o.tabIndex=0;o.focus()}
  else if(e.key==="Enter"){e.preventDefault();lastTap.i=-1;onTap(i)}
  else if(e.key===" "){e.preventDefault();if(!G.over&&allowed(i)&&G.cells[i]<2)place(i)}
  else if((e.key==="x"||e.key==="X")&&G.cells[i]===2){e.preventDefault();smartCross(i)}});
}
function regionGlow(i,on){if(S.glow===false)return;clearTimeout(regionGlow.t);const doIt=()=>{$$(".cell.rglow").forEach(c=>c.classList.remove("rglow"));if(i<0||!G||G.hid[i])return;const R=viewReg(),r=R[i];$$(".cell").forEach(c=>{if(R[+c.dataset.i]===r&&!G.hid[+c.dataset.i])c.classList.add("rglow")})};if(i<0){regionGlow.t=setTimeout(doIt,450)}else doIt()}
function regionFlash(r){$$(".cell").forEach(c=>{if(viewReg()[+c.dataset.i]===r&&!G.hid[+c.dataset.i]){c.classList.remove("rhl");void c.offsetWidth;c.classList.add("rhl")}});clearTimeout(regionFlash.t);regionFlash.t=setTimeout(()=>$$(".cell.rhl").forEach(c=>c.classList.remove("rhl")),2400);tone(700,.06,"sine",.04)}
function preview(x){const old=G.cells[x];G.cells[x]=2;const bl=pairBlocked();G.cells[x]=old;
 const clash=pairBlocked().has(x);hap(10);tone(500,.06,"sine",.04);
 $$(".cell").forEach(c=>{const i=+c.dataset.i;if(bl.has(i)&&G.cells[i]===0)c.classList.add("pvx");if(i===x){c.classList.add("pvc");c.insertAdjacentHTML("beforeend",`<span class="pvghost ${clash?"bad":""}">${capyHead(faceFor(x))}</span>`)}});
 const co=$("#coach");if(co){co.dataset.prev=co.textContent;co.textContent=clash?"A capy here would clash with one that’s already placed.":`A capy here would block ${plur([...bl].filter(i=>G.cells[i]===0).length,"empty cell")}. Let go to do nothing.`}}
function unpreview(){$$(".cell.pvx").forEach(c=>c.classList.remove("pvx"));$$(".pvghost").forEach(g=>g.remove());$$(".cell.pvc").forEach(c=>c.classList.remove("pvc"));const co=$("#coach");if(co&&co.dataset.prev!==undefined){co.textContent=co.dataset.prev;delete co.dataset.prev}}
function smartCross(x){if(G.over)return;const tg=[...pairBlocked()].filter(i=>G.cells[i]===0);
 const el=$(`.cell[data-i="${x}"]`);if(el){el.classList.remove("nudge");void el.offsetWidth;el.classList.add("nudge")}
 if(!tg.length){$("#coach").textContent="Everything around this capy is already crossed out.";hap(6);return}
 setCells(tg.map(i=>[i,1]));tg.forEach((i,k)=>{const c=$(`.cell[data-i="${i}"]`);if(c){c.style.setProperty("--sd",(k%12)*18+"ms");c.classList.add("swx");setTimeout(()=>c.classList.remove("swx"),700)}});
 S.lpTip=9;G.tutHold=true;sfx.erase();setTimeout(()=>sfx.tick(),90);hap([8,20,8]);paint();$("#coach").textContent=`Crossed out ${tg.length} ${tg.length===1?"cell":"cells"}.`;if(G.tut!==null)tutStep();persist()}
const HNAME={fix:"Oops, fixed",answer:"A sure spot",full:"Already two capys",pairdone:"A complete pair",stack:"Not above each other",othercolor:"Other colors can’t touch",buddy:"One spot for the buddy",exact:"Exactly enough spots",lone:"No room for a buddy",left:"Blocked cells",noopt:"No room for this pair",inall:"Every way uses this cell",touch:"The pair always touches",stacked:"Always above or below",lines:"Pairs fill the lines",linesR:"Lines need these pairs",whatif:"What if…?",whatif2:"What if…?"};
function hint(){if(!G||G.over||G.anim)return;const before=G.cells.slice();G.hintP=null;hintCore();if(!G||G.over||!G.hintP)return;
 const ch=[];G.cells.forEach((v,i)=>{if(v!==before[i]&&$(`.cell[data-i="${i}"]`))ch.push(i)});if(!ch.length)return;hintShow(G.hintP,ch)}
function bubbleAvoid(bub,w,cells){const gm=$("#game");if(!gm||!w||!bub)return;const gr=gm.getBoundingClientRect(),r=w.getBoundingClientRect(),W=gr.width,bw=bub.offsetWidth,bh=bub.offsetHeight,capX=r.left-gr.left+r.width*.62,capT=r.top-gr.top+r.height*.12,capB=r.top-gr.top+r.height*.95;
 const rs=cells.map(i=>{const c=$(`.cell[data-i="${i}"]`);if(!c)return null;const q=c.getBoundingClientRect();return[q.left-gr.left,q.top-gr.top,q.right-gr.left,q.bottom-gr.top]}).filter(Boolean);
 const ov=(x,y)=>rs.reduce((a,[l,t,rr,bb])=>a+Math.max(0,Math.min(x+bw,rr)-Math.max(x,l))*Math.max(0,Math.min(y+bh,bb)-Math.max(y,t)),0);
 const xs=[Math.min(Math.max(6,capX-22),W-6-bw),Math.min(Math.max(6,capX-bw+22),W-6-bw)],ys=[[capT-bh-10,false],[capB+10,true]].filter(([y])=>y>=4&&y+bh<=gr.height-4);
 let best=null;for(const[y,below]of ys)for(const x of xs){const o=ov(x,y)+(below?1:0);if(!best||o<best.o)best={x,y,below,o}}
 if(!best)return;bub.style.left=best.x+"px";bub.style.top=best.y+"px";bub.style.setProperty("--ax",Math.max(16,Math.min(bw-16,capX-best.x))+"px");bub.classList.toggle("below",best.below)}
async function hintShow(P,ch,onEnd){const b=$("#board");if(!b)return;const tok=G,el=i=>$(`.cell[data-i="${i}"]`),tg=ch.filter(el),cause=(P.cause||[]).filter(el);let stop=false,auto=0;
 const ok=()=>G===tok&&!stop&&b.isConnected;
 G.anim=true;b.classList.add("animing");tg.forEach(i=>el(i).classList.add("pending"));
 const reveal=i=>{const c=el(i);if(!c||!c.classList.contains("pending"))return;c.classList.remove("pending");c.classList.add("hpop");setTimeout(()=>c.classList.remove("hpop"),400);const v=G.cells[i];v===2?sfx.capy(3):v===1?sfx.tick():sfx.erase()};
 const end=()=>{if(stop)return;stop=true;clearTimeout(auto);tg.forEach(i=>{const c=el(i);c&&c.classList.remove("pending")});demoClear();talkEnd();if(G===tok)G.anim=false;if(onEnd)setTimeout(onEnd,0)};
 const ghost=(i,bad)=>{const c=el(i);if(!c)return;c.querySelectorAll(".pvghost.tg").forEach(g=>g.remove());c.insertAdjacentHTML("beforeend",`<span class="pvghost tg ${bad?"bad":""}">${capyHead(CAPYS[1])}</span>`);if(bad){c.classList.remove("dbad");void c.offsetWidth;c.classList.add("dbad");hap(10)}};
 const unghost=()=>{$$(".pvghost.tg").forEach(g=>g.remove());$$(".cell.dbad").forEach(c=>c.classList.remove("dbad"))};
 const walk=async cs=>{stickClear();for(const i of cs){if(!ok())return;talkMove(i);await sleep(250);if(!ok())return;reveal(i);hap(5)}};
 const wave=async cs=>{const f=cause[0]??cs[0],n=G.n,xy=i=>[i%G.NN%n,(i%G.NN)/n|0],d=i=>{const a=xy(i),c=xy(f);return Math.hypot(a[0]-c[0],a[1]-c[1])};const o=cs.slice().sort((a,c)=>d(a)-d(c));for(let k=0;k<o.length;k++){if(!ok())return;reveal(o[k]);if(k%2===1)await sleep(40)}};
 const out=cs=>cs.length<=6?walk(cs):wave(cs);
 const focus=P.place!==undefined?P.place:P.k==="whatif"&&tg.length?tg[0]:(cause[0]??tg[0]);
 talkNear([...cause,...tg],focus);talkHL(cause);await sleep(430);if(!ok())return end();
 talkBubble(`<span class="lesh">${HNAME[P.k]||"Hint"}</span>${P.msg}`,false);bubbleAvoid(TK.b,TK.w,[...cause,...tg.slice(0,14),focus]);talkWait(end);
 const place=P.place!==undefined&&el(P.place)?P.place:undefined;
 if(P.chain&&tg.length){const T=place??tg[0];await sleep(500);if(!ok())return end();if(P.k==="whatif")ghost(T,false);else el(T).classList.add("pvx");
  for(const x of P.chain.slice(0,8)){await sleep(450);if(!ok())return end();ghost(x,false);pointAt(x)}
  await sleep(550);if(!ok())return end();cause.forEach(x=>el(x).classList.add("pvx"));const bx=P.k==="whatif"?T:(P.chain.length?P.chain[P.chain.length-1]:T);ghost(bx,true);await sleep(1000);if(!ok())return end();unghost();$$(".cell.pvx").forEach(c=>c.classList.remove("pvx"));reveal(T);await out(tg.filter(i=>i!==T))}
 else if(place!==undefined){await sleep(650);if(!ok())return end();ghost(place,false);await sleep(550);if(!ok())return end();unghost();reveal(place);await out(tg.filter(i=>i!==place))}
 else{await sleep(550);if(!ok())return end();await out(tg)}
 if(!ok())return end();stickClear();auto=setTimeout(end,4200)}

function hintCore(){
 if(G.over)return;
 if(G.mode!=="zen"&&G.mode!=="school"){if(!(S.hints>0))return;S.hints--}
 const first=!G.hints&&G.mode!=="zen";G.hints++;
 const{n,cells,sol}=G,c=$("#coach"),tail=first?" This puzzle can now earn 2 stars at most.":"";
 const flash=(i,msg)=>{gotoFloor(i/G.NN|0);paint();c.textContent=msg+tail;const el=$(`.cell[data-i="${i}"]`);el.classList.add("hint");setTimeout(()=>el.classList.remove("hint"),2700);persist()};
 const wx=sol.find(i=>cells[i]===1);
 const P=wx!==undefined?{k:"fix",t:[[wx,0]],cause:[],msg:"A capy can sit here after all, so the X is gone."}:pairPlan();G.hintP=P;G.hintCause=P.cause||[];G.hintMsg=P.msg;
 if(P.m!==undefined)setSky(P.m);
 if(P.place!==undefined){const i=P.place;gotoFloor(i/G.NN|0);cells[i]=2;sfx.capy(++G.combo);paint();liftFog(pairClear(i));c.textContent=P.msg+tail;persist();if(placed().length===sol.length)win();return}
 if(P.t&&P.t.length){gotoFloor(P.t[0][0]/G.NN|0);setCells(P.t);paint();c.textContent=P.msg+tail;persist()}
}

/* ---- Opgelost ---- */
function win(){
 if(G.mode==="rush")return rushWin();
 if(G.mode==="groei"&&G.stage<GROEI[G.run].length-1)return growNext();
 if(G.mode==="school"){lesCheck();if(G.les&&G.les.done)return}
 const st=stars(),m=G.mode,M=MODES[m],i=runOf(m,G.idx),R={stars:st,prevStars:totalStars(),wait:won()};
 if(m==="zen")R.zen=true;
 else if(m==="advent"){const first=!(i in S.adone);R.adv=true;S.adone[i]=Math.max(S.adone[i]||0,st);const g=ADVG[i+1];if(first){if(g){R.gift=g;addHints(g.hints||0);if(g.deco&&!S.deco.includes(g.deco))S.deco.push(g.deco);if(g.capy){S.flurry=true;(S.guest=S.guest||[]).push(g.capy)}}else{R.gift={hints:1,label:"1 hint"};addHints(1)}}}
 else if(M){const D=S[M.d],T=S.time[m]=S.time[m]||{};R.first=!(i in D);R.had=D[i]||0;D[i]=Math.max(D[i]||0,st);if(T[i]===undefined||G.time<T[i]){R.best=T[i]!==undefined;T[i]=G.time}R.bt=T[i];
  if(R.first){S.road.push(M.c+i.toString(36)+":"+G.duo.map(n=>CAPYS.indexOf(capy(n)).toString(36)).join(""));if(S.road.length>=60&&!S.rider)S.rider=R.rider=true;S.fin=S.fin||{};if(nextOf(m)<0&&!S.fin[m]){S.fin[m]=1;addHints(10);R.fin={name:M.name,count:M.L.length,got:sumO(D),max:M.L.length*3}}}}
 else{const d=i,today=dayNo();if(!S.dailyDone[d]){if(d<today){R.late=true;S.dailyDone[d]={t:G.time,h:G.hints,s:st,late:1}}else{S.streak=S.lastDaily===d-1?S.streak+1:1;S.lastDaily=d;S.dbest=Math.max(S.dbest||0,S.streak);S.dailyDone[d]={t:G.time,h:G.hints,s:st};const b={3:1,7:2,14:3,30:5,100:10}[S.streak];if(b){R.days=[S.streak,b];addHints(b)}}}R.daily=true}
 if(!R.zen){const prev=S.pstreak||0;if(!G.mistakes&&!G.hints){S.pstreak=prev+1;if(S.pstreak>=2)R.streak=S.pstreak}else{S.pstreak=0;if(prev>=3)R.streakEnd=prev}S.pbest=Math.max(S.pbest||0,S.pstreak)}
 try{lgAdd(R)}catch(e){}
 if(MODES[m]||m==="daily"){if(new Date().getHours()>=22||new Date().getHours()<4)S.owl=1;R.wish=wishHit({m,first:R.first,had:R.had,stars:st,hints:G.hints,duo:G.duo,round:CAFE.isLast()})}
 delete S.part[G.pk];R.lvl=lvGain();R.stick=stickNew();CAFE.solved(R)}
/* het feestje op het bord; geeft terug hoe lang dat duurt */
function won(){G.over=true;clearInterval(timerId);$("#game").classList.remove("talking");{const r=[];G.hid.forEach((v,x)=>{if(v)r.push([x,(x/G.n|0)+x%G.n])});liftFog(r)}$("#board").classList.add("won");setTimeout(sfx.win,200);hap([20,40,20,40,50]);winParty();return S.calm?500:Math.min(1900,900+G.sol.length*18)}
function winTitle(R){const pick=a=>a[(G.time+G.n)%a.length],fast=G.time<=G.n*G.n*(G.F||1)*1.1;
 if(R.streak>=5)return pick(["On fire!","Unstoppable!","Streak machine!"]);
 if(R.stars===3&&fast)return pick(["Lightning paws!","Speedy and spotless!","Zoom, done, perfect!"]);
 if(R.stars===3)return pick(["Compliments to the chef!","Flawless!","Not a single slip!","Pure capy genius!"]);
 if(G.hints)return pick(["Made with a little help!","Teamwork pays off!","Got there together!"]);
 if(G.mistakes>=2)return pick(["What a comeback!","You got there!","Persistence pays!"]);
 return pick(["All gone!","Nicely done!","Everyone is happy!"])}
/* wat er op de bon staat */
const billRow=(i,b,s="")=>`<div class="brw">${i}<span><b>${b}</b>${s?`<small>${s}</small>`:""}</span></div>`;
function billHTML(R,P){const m=G.mode,M=MODES[m],nm=G.duo,two=`${nm[0]} and ${nm[1]}`,what=G.name&&/latte|koek/.test(P.d)?G.name+" "+P.r.n:cap1(P.r.n);
 if(R.zen)return`<h2>Nicely done</h2><p class="bsub">${G.n} by ${G.n}, solved in peace.</p><button class="btn" data-act="zennext">Another ${G.n} by ${G.n}</button><button class="btn quiet" data-act="zen">Different size</button><button class="linkbtn" data-act="quit">Done</button>`;
 const tot=totalStars(),up=R.lvl,s1=tot>R.prevStars||up;
 let h=`<span class="bic">${recSvg(P.d,P.v)}</span><h2>${winTitle(R)}</h2><p class="bsub">${what} for ${two}</p><div class="stars" role="img" aria-label="${R.stars} of 3 stars">${[1,2,3].map(i=>`<svg viewBox="0 0 24 24" class="${i<=R.stars?"on":""}" style="--k:${i}" aria-hidden="true">${ICON.star}</svg>`).join("")}</div><p class="bts"><span>${fmt(G.time)}</span>${R.best?`<span class="nb">New best time</span>`:R.bt!==undefined&&R.bt<G.time?`<span>Best ${fmt(R.bt)}</span>`:""}${R.streak?`<span class="hot">${FLAME}${R.streak} perfect in a row</span>`:""}</p>`;
 if(s1)h+=spBar(R.prevStars);
 if(up)h+=`<div class="blv"><b>Café level ${up.lv}!</b>${itemsHTML(up.items)}</div>`;
 if(R.fin)h+=billRow(TROPHY,`${R.fin.name.replace("&","&amp;")} complete!`,`All ${R.fin.count} solved, ${R.fin.got} of ${R.fin.max} stars. +10 hints`);
 if(R.first&&P.v){const k=cookbook();if(k[P.d][P.v]===1)h+=`<div class="brw nrc"><span class="bic2">${recSvg(P.d,P.v)}</span><span><b>New in your cookbook</b><small>${cap1(P.r.n)}, ${recCount(k)} of ${RTOT} recipes</small></span></div>`}
 h+=wishBill(R)+stickBill(R)+villageBill(R);
 if(R.rider)h+=`<div class="brw rid">${riderSVG()}<span><b>A special guest!</b><small>Someone very small rides through your village on Mochi.</small></span></div>`;
 if(R.days)h+=billRow(FLAME,`${R.days[0]} days in a row`,`+${plur(R.days[1],"hint")}`);
 if(R.lg&&R.lg.promo)h+=lgPromo(R.lg);else if(R.lg&&!up&&!R.round&&!R.fin&&!(R.first&&S.road.length%VPER===0)&&(R.lg.passed.length||R.daily))h+=lgMini(R.lg);
 if(R.round)h+=billRow(ic("hint"),"That was the last order","+1 hint for a full round");
 if(R.daily){const st=curStreak();h+=`<div class="share" id="sharetxt">🧩 Capi Café dish of the day, ${dateOfDay(G.idx).toLocaleDateString("en-US",{day:"numeric",month:"short"})}${R.late?" (catch-up)":""}\n${fmt(G.time)}, ${"★".repeat(R.stars)}${G.mistakes?`, ${plur(G.mistakes,"mistake")}`:", no mistakes"}\nStreak: ${plur(st,"day")}</div><button class="btn" data-act="share">Share your time</button><button class="btn quiet" data-act="quit">Done</button>`}
 else if(P.order)h+=R.round?`<button class="btn" data-c="round">Next round</button><button class="btn quiet" data-act="omenu">Change the menu</button>`:`<button class="btn" data-c="next">Next order</button><button class="btn quiet" data-act="omenu">Back to the menu</button>`;
 else h+=`<button class="btn" data-act="quit">${W.ret&&W.ret.tab==="dorp"?"Back to the village":"Done"}</button>`;
 return h+WSOLVE}
const WSOLVE=`<button class="linkbtn wsolve" data-act="replay">Watch your solve</button>`;
function billIn(R,host){const card=host.firstChild,w=card.querySelector(".wsolve");if(w&&!(G.rec&&G.rec.length>=3))w.remove();if(R.seen){card.querySelectorAll(".stars svg").forEach(s=>{s.style.animation="none"});return}R.seen=true;if(!R.zen)[1,2,3].forEach(i=>{if(i<=R.stars)setTimeout(()=>tone([659,784,988][i-1],.2,"triangle",.09),i*190)});
 const tot=totalStars(),fl=Math.min(6,Math.max(0,tot-R.prevStars));if($("#sp")&&fl)starFly(R.prevStars,tot,900,card);R.prevStars=tot;if(R.lvl||R.fin||R.first&&S.road.length%VPER===0)setTimeout(()=>{if(card.isConnected){partyAt(card);sfx.level();hap([20,40,20,40,50])}},fl?900+fl*170+500:500);
 if(R.lg&&R.lg.promo)setTimeout(()=>{if(card.isConnected){partyAt(card);sfx.level()}},2300);else if(R.lg)setTimeout(()=>lgMiniAnim(R.lg),fl?900+fl*170+760:1100)}
/* een blad gaat dicht met een tik ernaast of door het omlaag te vegen */
const isSheet=()=>dlg.open&&/sheet|setdlg/.test(dlg.className);
dlg.addEventListener("click",e=>{if(e.target!==dlg||!isSheet())return;const r=dlg.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)backAction()});
{let y0=null,dy=0;dlg.addEventListener("touchstart",e=>{let t=e.target;y0=null;dy=0;if(e.touches.length>1||!dlg.querySelector(".grab")||t.matches("input,textarea"))return;for(;t&&t!==dlg.parentNode;t=t.parentNode)if(t.scrollTop>0)return;y0=e.touches[0].clientY},{passive:true});
 dlg.addEventListener("touchmove",e=>{if(y0===null)return;const d=e.touches[0].clientY-y0;if(dy===0&&d<8){if(d<-8)y0=null;return}dy=Math.max(1,d);e.preventDefault();dlg.style.animation="none";dlg.style.transform=`translateY(${dy}px)`},{passive:false});
 const end=()=>{if(y0===null||!dy)return;y0=null;const go=dy>90,h=dlg.offsetHeight;dlg.style.transition="transform .2s ease-out";dlg.style.transform=go?`translateY(${h}px)`:"";setTimeout(()=>{if(go&&dlg.open)backAction();dlg.style.transition=dlg.style.transform="";setTimeout(()=>dlg.style.animation="",20)},go?180:200)};
 dlg.addEventListener("touchend",end);dlg.addEventListener("touchcancel",end)}
dlg.addEventListener("close",()=>{if(/sheet/.test(dlg.className))setTimeout(()=>{if(!dlg.open)dlg.className=""},0)});
