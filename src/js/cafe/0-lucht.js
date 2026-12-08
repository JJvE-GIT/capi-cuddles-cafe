/* ---- De lucht: alles wat buiten beweegt staat op één doek ----
   Sneeuw, blaadjes, regen, vuurvliegjes, wolken, rook, stoom en twinkelende sterren. Niets wordt onthouden: elke plek volgt uit de tijd.
   Het café en het dorp gebruiken hetzelfde doek, met een eigen kijk: V() geeft maat, schaal, verschuiving en hoe donker het is. */
const SKY=(()=>{const cv=document.createElement("canvas"),c=cv.getContext("2d");cv.className="air";cv.setAttribute("aria-hidden","true");
const H=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)},TAU=Math.PI*2;
const CLOUD=new Path2D("M-46 10q-16-2-13-15t18-11q6-18 25-14t20 17q18-5 24 7t-10 16z"),LEAF=new Path2D("M0-5q6 1 5 6-5 4-9-1 0-4 4-5z");
const LC={spring:["#FFC2D4","#FF9FBC","#fff"],autumn:["#E8862E","#C9482F","#F2B735"]};
let V=null,last=0,raf=0,still=false;
const has=k=>document.documentElement.classList.contains(k),dot=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
function size(w,h){const q=Math.min(devicePixelRatio||1,1.5),a=Math.round(w*q),b=Math.round(h*q);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b;cv.style.width=w+"px";cv.style.height=h+"px"}return q}
function draw(ms){const v=V();if(!v||v.h<24){cv.width&&c.clearRect(0,0,cv.width,cv.height);return}const t=ms/1e3,q=size(v.w,v.h),nt=v.nt,n=Math.min(70,Math.max(14,v.w*v.h/9500|0));
 c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,v.w,v.h);
 /* in het landschap: wolken, sterren, rook en stoom */
 if(v.k){c.save();c.scale(v.k,v.k);c.translate(-v.x,v.y);const W=v.w/v.k;
  if(nt>.25)for(let i=0;i<14;i++){const x=v.x+H(i,1)*W,y=-v.y+30+H(i,2)*(v.y*.45),a=(nt-.25)*(.35+.65*Math.abs(Math.sin(t*.8+i*2.1)));c.globalAlpha=a;c.fillStyle="#fff";dot(x,y,.8+H(i,3)*1.1)}
  c.fillStyle=nt>.5?"#5A62A2":"#fff";for(let i=0;i<4;i++){const z=[1,.7,.85,.5][i],span=W+300,x=v.x-150+(H(i,4)*span+t*(5+i*1.6))%span,y=[-214,-196,-246,-228][i];c.globalAlpha=.85-nt*.5;c.save();c.translate(x,y);c.scale(z,z);c.fill(CLOUD);c.restore()}
  c.fillStyle="#fff";for(const[x,y,r,s,i]of v.puffs||[])for(let k=0;k<(s?3:1);k++){const p=(t/(s?5:5.5)+k/3+i*.37)%1,a=p<.25?p*4:(1-p)/.75;c.globalAlpha=a*(s?.5:.55);const g=s?1+p*1.4:1;c.beginPath();c.ellipse(x+(s?p*14:Math.sin(p*5+i)*2),y-p*(s?40:28),r*g,r*(s?1:.55)*g,0,0,TAU);c.fill()}
  c.restore()}
 /* en het weer, voor alles langs */
 if(has("winter")){c.fillStyle="#fff";for(let i=0;i<n;i++){const z=.5+H(i,5),y=((H(i,6)+t*(.035+.03*z)*(420/v.h+.4))%1)*(v.h+20)-10,x=(H(i,7)*v.w+Math.sin(t*.5+i)*14+t*5*z)%v.w;c.globalAlpha=.55+.4*z/1.5;dot(x,y,1+z*1.7)}}
 else if(has("rain")){c.strokeStyle="#EAF6FF";c.lineWidth=1.5;c.lineCap="round";c.globalAlpha=.5;c.beginPath();for(let i=0;i<n*1.6;i++){const z=.7+H(i,5)*.6,y=((H(i,6)+t*z*620/v.h)%1)*(v.h+40)-20,x=((H(i,7)*(v.w+120)-y*.22)%(v.w+60)+v.w+60)%(v.w+60)-10;c.moveTo(x,y);c.lineTo(x-4*z,y+17*z)}c.stroke()}
 else{const s=has("spring")?"spring":has("autumn")?"autumn":"";if(s)for(let i=0;i<n*.5;i++){const z=.7+H(i,5)*.7,p=(H(i,6)+t*.045*z*(500/v.h+.3))%1,y=p*(v.h+30)-15,x=((H(i,7)*v.w-t*12*z+Math.sin(t*.9+i)*22)%v.w+v.w)%v.w;c.save();c.translate(x,y);c.rotate(t*z+i);c.scale(z,z*(.5+.5*Math.abs(Math.cos(t*1.3+i))));c.globalAlpha=.95;c.fillStyle=LC[s][i%3];c.fill(LEAF);c.restore()}
  if(has("summer")&&nt>.3)for(let i=0;i<n*.4;i++){const a=Math.max(0,Math.sin(t*1.1+i*2.3))*nt,x=H(i,7)*v.w+Math.sin(t*.4+i)*20,y=v.h*(.3+H(i,6)*.65)+Math.cos(t*.5+i*2)*14;c.fillStyle="#F9F3A0";c.globalAlpha=a*.22;dot(x,y,8);c.globalAlpha=a;dot(x,y,2.2)}}
 c.globalAlpha=1}
/* dertig beelden per seconde is genoeg, en niets als niemand kijkt */
function loop(ms){raf=0;if(!V||!cv.isConnected)return;const st=!!S.calm||matchMedia("(prefers-reduced-motion:reduce)").matches;if(st){if(!still||ms-last>1500){still=true;last=ms;draw(2e4)}}else{still=false;if(ms-last>30&&!document.hidden&&!dlg.open){last=ms;draw(ms)}}raf=requestAnimationFrame(loop)}
return{to(host,view,before=null){host.insertBefore(cv,before);V=view;last=0;still=false;if(!raf)raf=requestAnimationFrame(loop)},cv}})();
