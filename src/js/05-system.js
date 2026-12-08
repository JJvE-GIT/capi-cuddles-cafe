/* ---- Herstelcode ---- */
const b64u={enc:u=>{let s="";for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")},dec:s=>{s=s.replace(/-/g,"+").replace(/_/g,"/");const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}};
async function zip(str,inv){const cs=inv?new DecompressionStream("deflate-raw"):new CompressionStream("deflate-raw");const w=cs.writable.getWriter();w.write(inv?str:new TextEncoder().encode(str));w.close();const buf=await new Response(cs.readable).arrayBuffer();return new Uint8Array(buf)}
async function makeCode(){const o=JSON.parse(JSON.stringify(S));const js=JSON.stringify(o);if(window.CompressionStream){try{return "CAPI1."+b64u.enc(await zip(js))}catch(e){}}return "CAPI0."+b64u.enc(new TextEncoder().encode(js))}
async function readCode(code){code=(code||"").trim().replace(/\s+/g,"").replace(/^.*#(?:herstel|restore)=/,"");const m=code.match(/^CAPI([01])\.(.+)$/);if(!m)throw new Error("geen code");const bytes=b64u.dec(m[2]);const js=m[1]==="1"?new TextDecoder().decode(await zip(bytes,true)):new TextDecoder().decode(bytes);const o=JSON.parse(js);if(typeof o!=="object"||!o.done)throw new Error("ongeldig");return o}
async function saveSheet(){dlg.className="sheet";dlg.innerHTML=`<div class="grab"></div><h2>Your progress</h2><p class="intro">A recovery code moves your café, capys and puzzles to another phone or browser.</p><button class="btn" data-act="codecopy">Create a recovery code</button><button class="btn quiet" data-act="codeload">I have a recovery code</button><p class="tip">Keep your code somewhere safe, like your notes or an email to yourself.</p>`;if(!dlg.open)dlg.showModal()}
async function codeCopy(){S.codeAt=Date.now();save();const code=await makeCode(),url=/^https?:/.test(location.protocol)&&!onArtifactHost()?location.origin+location.pathname+"#restore="+code:"";
 dlg.className="sheet";dlg.innerHTML=`<div class="grab"></div><h2>Your recovery code</h2><p class="intro">Copy this code and keep it safe. Anyone with this code can load your progress.</p><textarea class="codebox" readonly aria-label="Recovery code">${code}</textarea><button class="btn" data-act="codeshare">${navigator.share?"Share or save":"Copy"}</button>${url?`<p class="tip">Open the link on another device and the game will ask to load your progress.</p>`:""}<button class="btn quiet" data-act="close">Done</button>`;W.code=code;W.codeUrl=url;
 const ta=$(".codebox");ta.addEventListener("focus",()=>ta.select())}
async function codeShare(){const text=W.codeUrl||W.code,b=$("[data-act=codeshare]");try{if(navigator.share){await navigator.share({title:"Capi Café recovery code",text});return}await navigator.clipboard.writeText(text);b.textContent="Copied!"}catch(e){if(e&&e.name==="AbortError")return;const ta=$(".codebox");ta.focus();ta.select();b.textContent="Select and copy the code"}}
function codeLoad(pre){dlg.className="sheet";dlg.innerHTML=`<div class="grab"></div><h2>Restore progress</h2><p class="intro">Paste your recovery code below. Careful: this replaces the progress on this device.</p><textarea class="codebox" id="codein" placeholder="CAPI1.…" aria-label="Paste recovery code">${pre||""}</textarea><button class="btn" data-act="codeapply">Load progress</button><button class="btn quiet" data-act="close">Cancel</button>`;if(!dlg.open)dlg.showModal()}
async function codeApply(){const v=$("#codein").value;try{const o=await readCode(v);S=Object.assign(fresh(),migrate(o));S.lvSeen=S.lvSeen||cafeLv();save();dlg.close();dlg.className="";G=null;tab="cafe";sub=null;render();toast(`Welcome back! Your progress is loaded: café level ${cafeLv()}.`);if(/^#(herstel|restore)=/.test(location.hash))history.replaceState(null,"",location.pathname+location.search)}catch(e){toast("That code doesn’t work. Check that you copied all of it.")}}
if(/^#(herstel|restore)=/.test(location.hash))setTimeout(()=>codeLoad(decodeURIComponent(location.hash.replace(/^#\w+=/,""))),900);
/* ---- About ---- */
const VERSION="1.0.1",BUILD="December 2026";
function aboutSheet(){const st=totalStars(),pz=doneCount();
 dlg.className="sheet";dlg.innerHTML=`<div class="grab"></div><div class="about">${capyFace(CAPYS[0],"ablogo")}<h2>Capi Café</h2><p class="abv">Version ${VERSION} · ${BUILD}</p><p>A cozy logic puzzle about buddies: every capybara gets someone to cuddle. Every board has exactly one solution, and you never have to guess.</p><p class="abs">${plur(pz,"puzzle")} solved · ${plur(st,"star")} · ${plur(owned().length,"guest")}</p><p class="abt">Thank you for playing. Your guests are already waiting.</p></div><button class="btn" data-act="close">Back to the café</button>`;if(!dlg.open)dlg.showModal()}
/* ---- Volume ---- */
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.vol;if(!k)return;const v=+e.target.value/100;e.target.style.setProperty("--v",v*100+"%");
 if(k==="sound"){S.sound=v>0;if(v>0)S.vol=v;clearTimeout(W.volT);W.volT=setTimeout(()=>sfx.capy(2),80)}
 else{S.music=v>0;if(v>0){S.mvol=v;if(!MUS.on)musicStart();else try{MUS.g.gain.cancelScheduledValues(ac.currentTime);MUS.g.gain.setTargetAtTime(1.35*v,ac.currentTime,.05)}catch(_){}}else musicStop()}
 save()});
/* ---- Back button ---- */
let HB=0,HSKIP=false;
const navDeep=()=>dlg.open||!!G||tab!=="cafe";
function syncHist(){if(onArtifactHost())return;const d=navDeep();if(d&&!HB){history.pushState({capi:1},"");HB=1}else if(!d&&HB){HB=0;HSKIP=true;history.back()}}
function backAction(){if(dlg.open){const b=dlg.querySelector("[data-act=tutgo],[data-act=quit]");if(b)return b.click();dlg.close();dlg.className="";return}
 if(G)return goBack();
 if(sub){sub=null;return render()}
 if(tab!=="cafe")goTab("cafe")}
addEventListener("popstate",()=>{if(HSKIP){HSKIP=false;return}HB=0;backAction();setTimeout(syncHist,0)});
document.addEventListener("click",()=>setTimeout(syncHist,60));
new MutationObserver(()=>{setTimeout(syncHist,0);if(dlg.open){const h=dlg.querySelector("h2");dlg.setAttribute("aria-label",h?h.textContent.trim():"Dialog")}}).observe(document.getElementById("dlg"),{attributes:true,attributeFilter:["open"],childList:true});
/* ---- App ---- */
let DIP=null;
const isStandalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const onArtifactHost=()=>/claude\.ai|claudeusercontent|claude\.site/.test(location.host)||!/^https?:/.test(location.protocol);
const showInstall=()=>!onArtifactHost()&&!isStandalone()&&!S.installDismissed&&(DIP||isIOS())&&cafeLv()>=2;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();DIP=e;if(tab==="meer"&&!G&&!dlg.open)render()});
addEventListener("appinstalled",()=>{S.installDismissed=true;save();toast("Capi Café is on your home screen!")});
function installApp(){if(DIP){DIP.prompt();DIP.userChoice.then(r=>{if(r.outcome==="accepted"){S.installDismissed=true;save()}DIP=null;if(!G)render()});return}
 const ios=isIOS();dlg.className="sheet";dlg.innerHTML=`<div class="grab"></div><h2>Capi Café as an app</h2><p class="intro">It sits with your other apps, opens without the browser bar and works offline.</p><ol class="steps">${ios?`<li>Tap <b>Share</b> at the bottom, the square with an arrow pointing up.</li><li>Scroll down and choose <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b> in the top right.</li>`:`<li>Open your browser menu, usually the three dots.</li><li>Choose <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Confirm, and Capi Café joins your apps.</li>`}</ol><button class="btn" data-act="close">Got it</button>`;dlg.showModal()}
if("serviceWorker" in navigator&&!onArtifactHost())addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
/* ---- Muziek ----
   Elektrische piano, bas en zachte bezems. Elke acht maten komt er een nieuw wijsje, dat binnen die acht maten terugkeert.
   Elke zestien maten begint een ander liedje: andere akkoorden, een ander instrument en soms een andere toonsoort. De geluidjes van het spel schuiven mee.
   Op een bord komt er steeds een laagje bij naarmate er meer paren zitten. */
const MUS={on:false,g:null,f:null,next:0,step:0,timer:0,theme:"cafe",seed:1,mel:null,tr:0,ch:null,ld:"ep",fill:1};
const MTH={
 cafe:{bpm:84,ch:[[[53,57,60,64],[52,55,59,62],[50,53,57,60],[55,59,62,65],[57,60,64,67],[50,53,57,60],[55,58,62,65],[48,52,55,59]],[[48,55,59,64],[57,60,64,67],[50,57,60,65],[55,59,62,65],[52,55,59,62],[57,60,64,67],[53,57,60,64],[55,60,62,65]],[[45,55,60,64],[50,54,57,60],[55,59,62,66],[48,55,59,64],[53,57,60,64],[47,53,57,62],[52,56,59,62],[45,52,55,60]]],sc:[72,74,76,79,81,84],p:.5,drum:1,sw:.16,ld:["ep","vibe","fluit"],tr:[0,-2,3]},
 avond:{bpm:68,ch:[[[53,57,60,64],[52,56,59,62],[57,60,64,67],[50,57,60,64],[55,58,62,65],[48,52,55,58],[53,57,60,64],[48,55,58,64]],[[45,55,60,64],[50,57,60,65],[55,59,62,65],[48,55,59,64],[53,57,60,64],[47,53,57,62],[52,56,59,62],[45,52,55,60]]],sc:[67,69,72,74,76,79],p:.36,drum:.6,sw:.18,ld:["vibe","ep"],tr:[0,-3],amb:"krekel"},
 rush:{bpm:116,ch:[[[48,55,60,64],[45,55,60,64],[50,57,60,65],[55,59,62,65]],[[53,57,60,65],[55,59,62,67],[52,55,59,64],[57,60,64,69],[50,57,60,65],[55,59,62,65],[48,55,60,64],[48,55,60,64]]],sc:[72,74,76,79,81,84,86],p:.6,drum:1,sw:.06,ld:["marimba","ep"],tr:[0,2],snel:1},
 tuin:{bpm:92,ch:[[[48,55,59,64],[45,55,60,64],[53,57,60,64],[55,59,62,64],[52,55,59,62],[45,52,55,60],[50,53,57,60],[55,57,60,65]],[[53,57,60,64],[55,59,62,67],[52,55,59,64],[57,60,64,69],[50,57,60,65],[55,59,62,65],[48,55,60,64],[48,52,55,60]]],sc:[72,74,76,79,81,84,86],p:.52,drum:1,sw:.1,ld:["fluit","kalimba","ep"],tr:[0,2,-3],amb:"bird"},
 bad:{bpm:58,ch:[[[53,57,60,64],[50,57,60,65],[48,55,59,62],[45,52,55,59]],[[48,55,62,64],[53,57,60,67],[45,55,60,64],[55,57,62,65]]],sc:[69,72,74,76,79],p:.24,drum:0,sw:0,ld:["kalimba","fluit"],tr:[0,-2],amb:"drip"},
 puzzle:{bpm:70,ch:[[[50,57,60,64],[46,53,57,62],[53,57,60,67],[48,55,58,62],[50,57,60,64],[43,53,58,62],[45,55,60,64],[45,55,59,64]],[[53,57,60,64],[50,57,60,65],[55,58,62,65],[48,55,58,64],[53,57,60,64],[46,53,58,62],[55,58,62,65],[48,55,60,64]],[[45,52,55,60],[53,57,60,64],[48,55,59,64],[55,59,62,64],[45,52,55,60],[53,57,60,64],[50,57,60,65],[52,55,59,64]]],sc:[69,72,74,76,79,81],p:.26,drum:.5,sw:.12,ld:["ep","kalimba","vibe"],tr:[0,2,-2],lagen:1},
 winter:{bpm:80,ch:[[[48,55,59,64],[45,52,55,60],[53,57,60,64],[55,59,62,65],[52,55,59,62],[45,52,55,60],[50,53,57,60],[55,59,62,65]],[[53,57,60,64],[55,59,62,67],[52,55,59,62],[45,52,55,60],[50,57,60,65],[55,59,62,65],[48,55,60,64],[55,58,60,64]]],sc:[72,74,76,79,81,84],p:.46,drum:.6,sw:.14,ld:["vibe","ep","kalimba"],tr:[0,-2],amb:"bell"}};
const mf=n=>440*Math.pow(2,(n-69)/12),mrnd=()=>{MUS.seed=(MUS.seed*9301+49297)%233280;return MUS.seed/233280};
function mEnv(v,t,dur,att){const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(MUS.f);return g}
/* piano: een toon die door een tweede zachtjes wordt aangeslagen */
function mEp(f,t,dur,v){const o=ac.createOscillator(),m=ac.createOscillator(),mg=ac.createGain();o.frequency.value=f;m.frequency.value=f*2;mg.gain.setValueAtTime(f*1.3,t);mg.gain.exponentialRampToValueAtTime(f*.06,t+Math.min(.5,dur*.6));m.connect(mg).connect(o.frequency);o.connect(mEnv(v,t,dur,.008));o.start(t);m.start(t);o.stop(t+dur+.05);m.stop(t+dur+.05)}
function mOsc(type,f,t,dur,v,att=.01,to){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur*.6);o.connect(mEnv(v,t,dur,att));o.start(t);o.stop(t+dur+.05)}
function mBrush(t,d,v){if(!MUS.nz||MUS.nz.sampleRate!==ac.sampleRate){const b=MUS.nz=ac.createBuffer(1,ac.sampleRate*.3|0,ac.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=MUS.nz;f.type="highpass";f.frequency.value=5200;s.connect(f).connect(mEnv(v,t,d,.006));s.start(t,0,d+.02)}
/* het instrument van het wijsje */
function mLead(k,n,t,d,v){const f=mf(n);if(k==="vibe"){mOsc("sine",f,t,d*1.5+.5,v*1.1,.006);mOsc("sine",f*4,t,.35,v*.16,.003)}else if(k==="kalimba"){mOsc("sine",f,t,.7,v*1.25,.003);mOsc("triangle",f*2.98,t,.09,v*.22,.002)}else if(k==="marimba"){mOsc("sine",f,t,.36,v*1.3,.003);mOsc("sine",f*3.93,t,.07,v*.3,.002)}
 else if(k==="fluit"){const o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain(),L=d+.18;o.type="triangle";o.frequency.value=f;l.frequency.value=5;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.006,t+Math.min(.4,L*.7));l.connect(lg).connect(o.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.8,t+.05);g.gain.setValueAtTime(v*.8,t+L*.6);g.gain.linearRampToValueAtTime(0,t+L);o.connect(g).connect(MUS.f);o.start(t);l.start(t);o.stop(t+L+.02);l.stop(t+L+.02);mBrush(t,.05,v*.08)}
 else mEp(f,t,d,v)}
/* hoe vol het bord is, 0 tot 1 */
const mFill=()=>{try{return G&&G.sol&&G.cells&&!G.over?placed().length/G.sol.length:1}catch(e){return 1}};
function mSong(th,q){MUS.ch=th.ch[q%th.ch.length];MUS.ld=th.ld[q%th.ld.length];MUS.tr=th.tr[(q+(q/th.tr.length|0))%th.tr.length]}
/* een wijsje van twee maten: [stap, plek op de ladder, lengte] */
function mTune(th){const a=[];let p=1+mrnd()*(th.sc.length-2)|0;for(let s=0;s<16;s++){if(mrnd()<th.p*(s%4===0?1.3:s%2?.6:1)*(s>11?.5:1)){a.push([s,p,1+(mrnd()*3|0)]);p=Math.max(0,Math.min(th.sc.length-1,p+[-2,-1,-1,1,1,2][mrnd()*6|0]))}}return a}
function mTick(){if(!MUS.on||!ac)return;
 if(MUS.next<ac.currentTime-.5)MUS.next=ac.currentTime+.05;
 while(MUS.next<ac.currentTime+.3){let th=MTH[MUS.theme];const b8=MUS.step%8;if(b8===0){const n=mTheme();if(n!==MUS.theme||!MUS.mel){MUS.theme=n;th=MTH[n];MUS.mel=null;MUS.step=0;mSong(th,MUS.q=(MUS.q??(MUS.seed|0))+1)}else if(MUS.step%128===0)mSong(th,++MUS.q);if(!MUS.mel||MUS.step%64===0)MUS.mel=mTune(th);MUS.fill=th.lagen?mFill():1}
  const s=MUS.step,e8=60/th.bpm/2,t=MUS.next+(s%2?th.sw*e8:0),ch=MUS.ch[(s/8|0)%MUS.ch.length],ph=s%64,h=.9+mrnd()*.2,K=MUS.tr,vol=MUS.fill,dr=th.drum*(vol>=.2?1:0);
  /* akkoorden en bas */
  if(b8===0)ch.forEach((n,k)=>k&&mEp(mf(n+K),t+k*.014,e8*6.5,.034*h));
  if(b8===5&&dr||th.snel&&b8===3)ch.slice(1).forEach((n,k)=>mEp(mf(n+K),t+k*.008,e8*2.2,.018*h));
  const bs=ch[0]-12+K;if(b8===0)mOsc("triangle",mf(bs),t,e8*3.6,.085);
  if(b8===4)mOsc("triangle",mf(bs+(s%16<8?7:0)),t,e8*(dr?2.8:3.6),.06);if(b8===7&&dr===1&&mrnd()<.5)mOsc("triangle",mf(bs+12),t,e8*.8,.04);if(th.snel&&(b8===2||b8===6))mOsc("triangle",mf(bs+12),t,e8*.9,.045);
  /* bezems */
  if(dr){if(b8===0||th.snel&&b8===4)mOsc("sine",105,t,.17,.09*dr,.004,46);if(b8===2||b8===6)mBrush(t,.16,.02*dr);else if(s%2)mBrush(t,.045,.009*dr)}
  /* bijna klaar: zachte gebroken akkoorden erdoorheen */
  if(th.lagen&&vol>=.5&&vol<1&&s%(vol>=.75?1:2)===0)mLead("kalimba",ch[1+(s>>(vol>=.75?0:1))%3]+12+K,t,e8,.013*h);
  /* het wijsje: maat 1-2 en 5-6, de laatste keer met een ander slot */
  if(ph<16||ph>=32&&ph<(th.drum?56:48))for(const[q,p,l]of MUS.mel)if(q===ph%16){let n=th.sc[ph>=48?Math.max(0,p-1):p];const pc=ch.map(x=>x%12);if(q%4===0&&!pc.includes(n%12)){const near=th.sc.filter(x=>pc.includes(x%12)).sort((a,b)=>Math.abs(a-n)-Math.abs(b-n))[0];if(near)n=near}mLead(MUS.ld,n+K,t,e8*(l+1.6),.04*h)}
  if(th.amb==="bell"&&b8===0)mOsc("sine",mf(ch[2]+36+K),t+.02,2.2,.011,.004);
  if(th.amb==="bell"&&s%2===0)mBrush(t,.03,.006);
  if(th.amb==="bird"&&b8===3&&mrnd()>.8)[0,.13].forEach(d=>mOsc("sine",2600,t+d,.12,.011,.02,3500));
  if(th.amb==="krekel"&&b8===2&&mrnd()>.45)[0,.07,.14].forEach(d=>mOsc("sine",3900,t+d,.05,.006,.008));
  if(th.amb==="drip"&&b8===6&&mrnd()>.6)mOsc("sine",1500,t,.14,.022,.003,600);
  MUS.next+=e8;MUS.step++}}
/* 's avonds speelt het café en het dorp iets rustigers */
const mLate=()=>{const h=new Date().getHours();return h>=20||h<6||+CAFE.light()[0]>.7};
function mTheme(){if(G&&G.mode==="zen")return"bad";if(G&&G.mode==="rush")return"rush";if(G&&CAFE.phase()==="puzzel")return winterOn()&&G.mode==="advent"?"winter":"puzzle";if(winterOn()&&!G)return"winter";return mLate()?"avond":tab==="dorp"&&!G?"tuin":"cafe"}
function musicStart(){if(!S.music||MUS.on)return;try{audio();if(ac.state==="suspended")ac.resume();
 MUS.g=ac.createGain();MUS.g.gain.value=.0001;MUS.f=ac.createBiquadFilter();MUS.f.type="lowpass";MUS.f.frequency.value=4200;MUS.f.connect(MUS.g).connect(BUS);MUS.g.gain.exponentialRampToValueAtTime(Math.max(.001,1.35*(S.mvol??1)),ac.currentTime+2.5);
 MUS.on=true;MUS.theme=mTheme();MUS.seed=Date.now()%233280;MUS.next=ac.currentTime+.1;MUS.step=0;MUS.mel=null;MUS.timer=setInterval(mTick,90)}catch(e){}}
function musicStop(){if(!MUS.on)return;MUS.on=false;clearInterval(MUS.timer);const g=MUS.g;try{g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.6);setTimeout(()=>g.disconnect(),800)}catch(e){}}
document.addEventListener("pointerdown",()=>{if(S.music&&!MUS.on)musicStart();else if(ac&&ac.state==="suspended")ac.resume()},{passive:true});
document.addEventListener("visibilitychange",()=>{if(!ac)return;if(document.hidden)ac.suspend();else ac.resume()});

