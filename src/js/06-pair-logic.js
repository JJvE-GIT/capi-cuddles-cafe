/* ---- Paarlogica: de regels van Cuddles ----
   Elke kleur krijgt een paar (2 rakende capy's), elke rij en kolom 2 capy's, paren raken elkaar nooit.
   Werkt voor vierkante borden, vormen (reg<0 is een gat) en torens (F verdiepingen, vb = cel recht boven/onder).
   reg2: tweede kleurkaart (Day & Night), een paar moet op allebei dezelfde kleur hebben. hid: kleur nog onder de stoom (Steam Bath).
   round: de bovenste rij raakt de onderste (Sushi Roll).
   Een kleurgroep is pas full als je zeker weet dat je alle cellen ervan ziet; alleen dan mag je tellen hoeveel plek er nog is.
   Dit bestand gebruikt alleen G; tools/generate.mjs laadt precies dezelfde code om borden te maken en te wegen. */
function pairCtx(n,reg,F=1,reg2,hid,round){if(hid&&!hid.some(v=>v))hid=null;const NN=n*n,N=NN*F,units=[],nb=[],vb=[],K=[...Array(n).keys()],on=x=>reg[x]>=0;
 const add=(k,f,c,m,full=true)=>units.push({k,f,c,m,full}),fogBy=x=>{const p=x%NN,r=p/n|0,c=p%n;return r>0&&hid[x-n]||r<n-1&&hid[x+n]||c>0&&hid[x-1]||c<n-1&&hid[x+1]};
 for(let f=0;f<F;f++)for(const i of K)add("row",f,K.map(c=>f*NN+i*n+c).filter(on));
 for(let f=0;f<F;f++)for(const i of K)add("column",f,K.map(r=>f*NN+r*n+i).filter(on));
 (reg2?[reg,reg2]:[reg]).forEach((R,m)=>{for(let a=0;a<n*F;a++){const c=[];for(let x=0;x<N;x++)if(R[x]===a&&!(hid&&hid[x]))c.push(x);add("color",a/n|0,c,m,!hid||c.length>0&&!c.some(fogBy))}});
 const same=(x,y)=>!!(hid&&(hid[x]||hid[y]))||reg[x]===reg[y]&&(!reg2||reg2[x]===reg2[y]);
 for(let x=0;x<N;x++){const f=x/NN|0,p=x%NN,r=p/n|0,c=p%n,o=[],v=[];if(on(x)){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){let y=x+a*n+b;if(round&&r+a<0)y+=NN;if(round&&r+a>=n)y-=NN;if((a||b)&&(round||r+a>=0&&r+a<n)&&c+b>=0&&c+b<n&&on(y))o.push(y)}
   if(f>0)v.push(x-NN);if(f<F-1)v.push(x+NN)}nb.push(o);vb.push(v)}
 const of=Array.from({length:N},()=>[]);units.forEach(u=>u.c.forEach(x=>of[x].push(u)));
 return{n,N,NN,F,reg,reg2,hid,round,nb,vb,units,of,same}}
function pairStep(C,s){const{N,nb,vb,units,same}=C;
 for(let x=0;x<N;x++){if(s[x]!==1)continue;const m=nb[x].filter(y=>s[y]===1);
  if(m.length>1||m.some(y=>!same(x,y)))return{bad:true,cell:x,why:"touch"};
  for(const y of vb[x]){if(s[y]===1)return{bad:true,cell:x,why:"stack"};if(s[y]===0)return{i:y,v:-1,why:"stapel",from:x}}
  for(const y of nb[x])if(s[y]===0&&!same(x,y))return{i:y,v:-1,why:"raak",from:x};
  if(m.length===1){for(const y of nb[x])if(s[y]===0)return{i:y,v:-1,why:"bezet",from:x}}
  else{const o=nb[x].filter(y=>s[y]===0&&same(x,y));if(!o.length)return{bad:true,cell:x,why:"alone"};if(o.length===1)return{i:o[0],v:1,why:"maatje",from:x}}}
 for(const u of units){let k=0;const o=[];for(const x of u.c){if(s[x]===1)k++;else if(s[x]===0)o.push(x)}
  if(k>2||u.full&&k+o.length<2)return{bad:true,unit:u,why:k>2?"over":"room"};
  if(k===2&&o.length)return{i:o[0],v:-1,why:"vol",unit:u};
  if(u.full&&k+o.length===2&&o.length)return{i:o[0],v:1,why:"precies",unit:u}}
 for(let x=0;x<N;x++){if(s[x]!==0)continue;if(!nb[x].some(y=>s[y]>=0&&same(x,y)))return{i:x,v:-1,why:"geenmaatje"}}
 return null}
function pairFixWhy(C,s,cap){let n=0;const ch=[];for(;;){const t=pairStep(C,s);if(!t)return null;if(t.bad)return{n,fail:t,ch};if(++n>cap)return null;s[t.i]=t.v;if(t.v===1)ch.push(t.i)}}
function pairWhatIfBest(C,s){let best=null;for(let x=0;x<C.N;x++){if(s[x]!==0)continue;for(const v of[1,-1]){const a=s.slice();a[x]=v;const r=pairFixWhy(C,a,best?best.n:60);if(r&&(!best||r.n<best.n))best={i:x,v:-v,n:r.n,fail:r.fail,ch:r.ch}}}return best}
function pairFix(C,s){for(;;){const t=pairStep(C,s);if(!t)return true;if(t.bad)return false;s[t.i]=t.v}}
function pairWhatIf(C,s){for(let x=0;x<C.N;x++){if(s[x]!==0)continue;const a=s.slice();a[x]=1;if(!pairFix(C,a))return{i:x,v:-1,why:"alsdan"};const b=s.slice();b[x]=-1;if(!pairFix(C,b))return{i:x,v:1,why:"alsdan"}}return null}
const pairState=()=>{const s=new Int8Array(G.N);G.cells.forEach((v,i)=>{s[i]=v===2?1:v?-1:0});return s};
const pairMates=x=>G.C.nb[x].filter(y=>G.cells[y]===2);
function pairBlocked(){const{C,cells,reg}=G,b=new Set();cells.forEach((v,x)=>{if(v===2||reg[x]<0)return;for(const u of C.of[x])if(u.c.filter(y=>cells[y]===2).length>=2)b.add(x);if(C.vb[x].some(y=>cells[y]===2))b.add(x);for(const y of pairMates(x))if(!C.same(x,y)||pairMates(y).length)b.add(x)});return b}
function pairReason(i){const{C,cells,reg}=G;
 for(const u of C.of[i]){const k=u.c.filter(y=>cells[y]===2);if(k.length>=2)return{m:u.m,msg:`This ${u.k}${C.reg2&&u.m!==undefined?[" by day"," at night"][u.m]:""} already has two capys.`,cause:k}}
 const st=C.vb[i].find(y=>cells[y]===2);if(st!==undefined)return{msg:`A capy already sits directly ${st>i?"above":"below"} this cell.`,cause:[i]};
 const m=pairMates(i).find(y=>!C.same(i,y));if(m!==undefined)return{msg:C.reg2?"Buddies need the same color by day and at night.":"Capys of different colors can’t touch.",cause:[m]};
 if(!C.nb[i].some(y=>C.same(i,y)&&cells[y]!==3))return{msg:"No buddy of the same color can sit next to this cell.",cause:[]};
 const o=pairMates(i).find(y=>reg[y]===reg[i]);if(!(C.hid&&C.hid[i])&&o===undefined&&G.cells.some((v,y)=>v===2&&reg[y]===reg[i]))return{msg:"The buddy must touch the capy of this color.",cause:G.sol.filter(y=>cells[y]===2&&reg[y]===reg[i])};
 return{msg:"No capy fits here: the pair or a row would get stuck.",cause:[]}}
function pairLogic(bl){const{C,cells,n}=G,{nb,vb,NN,F,same,reg2,hid}=C,N=G.N,ROW=x=>x/n|0,COL=x=>(x/NN|0)*n+x%n,emp=x=>cells[x]===0,free=x=>cells[x]===0&&!bl.has(x),cn=(x,m)=>pairCol(x,m),caps=[...Array(N).keys()].filter(x=>cells[x]===2);
 const rowC=new Array(n*F).fill(0),colC=new Array(n*F).fill(0);caps.forEach(x=>{rowC[ROW(x)]++;colC[COL(x)]++});
 const A=[];for(const u of C.units.slice(2*n*F)){if(!u.full)continue;const a=u.f*n+(C.units.indexOf(u)%n),cells_=u.c,ac=cells_.filter(x=>cells[x]===2);if(ac.length>=2)continue;const fr=cells_.filter(free),ops=[];
  const okc=(xs)=>{const rr={},cc={};for(const x of xs){const r=ROW(x),c=COL(x);rr[r]=(rr[r]||0)+1;cc[c]=(cc[c]||0)+1}return Object.keys(rr).every(r=>rowC[r]+rr[r]<=2)&&Object.keys(cc).every(c=>colC[c]+cc[c]<=2)};
  if(ac.length===1){for(const y of nb[ac[0]])if(fr.includes(y)&&same(ac[0],y)&&okc([y]))ops.push([y])}
  else for(const p of fr)for(const q of nb[p])if(q>p&&fr.includes(q)&&same(p,q)&&okc([p,q]))ops.push([p,q]);
  if(!ops.length)continue;A.push({a,m:u.m,has:new Set(cells_),ac,fr,ops,need:2-ac.length,col:cn(cells_[0],u.m)})}
 const U=xs=>[...new Set(xs)];
 for(const z of A){const used=new Set(z.ops.flat()),no=z.fr.filter(x=>emp(x)&&!used.has(x));if(no.length)return{k:"noopt",m:z.m,t:no.map(y=>[y,1]),cause:U(z.ops.flat()),msg:`The ${z.col} pair can’t use ${no.length>1?"these cells":"this cell"}: there’s no spot next to ${no.length>1?"them":"it"} for a ${reg2?"matching ":""}buddy without breaking a row or column.`}}
 for(const z of A){const all=[...Array(N).keys()].filter(x=>emp(x)&&z.ops.every(o=>o.includes(x)));if(all.length)return{k:"inall",m:z.m,place:all[0],cause:U(z.ops.flat()),msg:`The ${z.col} pair has only ${z.ops.length===1?"one way":z.ops.length+" ways"} left to fit, and ${z.ops.length===1?"it uses":"every one of them uses"} this cell. So a capy goes here.`}}
 for(const z of A){const t=[...Array(N).keys()].filter(x=>emp(x)&&!z.has.has(x)&&z.ops.every(o=>!o.includes(x)&&o.some(y=>nb[y].includes(x))));if(t.length)return{k:"touch",m:z.m,opts:z.ops,area:z.a,t:t.map(y=>[y,1]),cause:U(z.ops.flat()),msg:`Wherever the ${z.col} pair ends up, it touches ${t.length>1?"these cells":"this cell"}. Other colors can’t touch a pair, so ${t.length>1?"they get":"it gets"} an X.`}}
 if(F>1)for(const z of A){const t=[...Array(N).keys()].filter(x=>emp(x)&&z.ops.every(o=>o.some(y=>vb[y].includes(x))));if(t.length){const f=t[0]/NN|0,tt=t.filter(x=>(x/NN|0)===f);return{k:"stacked",t:tt.map(y=>[y,1]),cause:tt,msg:`On layer ${(z.a/n|0)+1}, every way to seat the ${z.col} pair puts a capy directly ${f<(z.a/n|0)?"above":"below"} ${tt.length>1?"these cells":"this cell"}. So ${tt.length>1?"they get":"it gets"} an X.`}}}
 const sets=[];for(const q of[1,2,3])for(let f=0;f<F;f++){const e=(f+1)*n,rec=(i,p)=>{if(p.length===q)return sets.push(p);for(;i<e;i++)rec(i+1,[...p,i])};rec(f*n,[])}
 const nm=(kind,R)=>R.length===1?`this ${kind}`:`these ${R.length} ${kind}s`,list=zs=>zs.length===1?zs[0].col:zs.slice(0,-1).map(z=>z.col).join(", ")+" and "+zs[zs.length-1].col;
 for(const mp of reg2?[0,1]:[0])for(const kind of["row","column"]){const ln=kind==="row"?ROW:COL,cnt=kind==="row"?rowC:colC;
  for(const R of sets){const inR=x=>R.includes(ln(x)),have=R.reduce((a,r)=>a+cnt[r],0),D=2*R.length-have;if(D<=0)continue;
   const conf=A.filter(z=>z.m===mp&&z.ops.every(o=>o.every(inR)));if(conf.length&&conf.length<=R.length&&conf.reduce((a,z)=>a+z.need,0)===D){const t=[...Array(N).keys()].filter(x=>emp(x)&&inR(x)&&!conf.some(z=>z.has.has(x)));if(t.length)return{k:"lines",m:mp,kind,R,conf:conf.map(z=>({a:z.a,ops:z.ops})),t:t.map(y=>[y,1]),cause:U(conf.flatMap(z=>z.ops.flat())),msg:`The ${list(conf)} ${conf.length>1?"pairs have":"pair has"} to sit in ${nm(kind,R)}. That fills ${R.length>1?"them":"it"} up, so the other cells there get an X.`}}
   if(hid)continue;const reach=A.filter(z=>z.m===mp&&z.ops.some(o=>o.some(inR)));if(reach.length&&reach.length<=R.length&&reach.reduce((a,z)=>a+z.need,0)===D){const t=[...Array(N).keys()].filter(x=>emp(x)&&!inR(x)&&reach.some(z=>z.has.has(x)));if(t.length)return{k:"linesR",m:mp,t:t.map(y=>[y,1]),cause:[...Array(N).keys()].filter(x=>inR(x)&&free(x)),msg:`${nm(kind,R).replace(/^t/,"T")} still ${R.length>1?"need":"needs"} ${D} capys, and only the ${list(reach)} ${reach.length>1?"pairs":"pair"} can reach ${R.length>1?"them":"it"}. So ${reach.length>1?"those pairs sit":"that pair sits"} fully inside, and ${t.length>1?"their cells outside get":"the cell outside gets"} an X.`}}}}
 return null}
function pairPlan(){const{C,cells,reg,sol,n}=G,{nb,vb,NN,same,reg2}=C,bl=pairBlocked(),emp=x=>cells[x]===0,free=x=>cells[x]===0&&!bl.has(x),cn=(x,m)=>pairCol(x,m);
 const un=u=>u.k==="color"?`The ${cn(u.c[0],u.m)} area`:`This ${u.k}`,caps=[...Array(G.N).keys()].filter(x=>cells[x]===2),mate=x=>nb[x].find(y=>cells[y]===2&&same(x,y));
 for(const u of C.units){const k=u.c.filter(x=>cells[x]===2),o=u.c.filter(emp);if(k.length>=2&&o.length)return{k:"full",m:u.m,t:o.map(y=>[y,1]),cause:k,msg:`${un(u)} already has two capys. You can cross out the rest ${u.k==="color"?"of that area":"of the "+u.k}.`}}
 for(const x of caps){const m=mate(x);if(m===undefined)continue;const ar=[...new Set([...nb[x],...nb[m]])].filter(emp);if(ar.length)return{k:"pairdone",t:ar.map(y=>[y,1]),cause:[x,m],msg:"This cuddle pair is complete. No capy can stand around a complete pair, so you can cross out those cells."}}
 if(C.F>1)for(let f=0;f<C.F;f++){const t=[...new Set(caps.flatMap(x=>vb[x]))].filter(y=>emp(y)&&(y/NN|0)===f);if(t.length)return{k:"stack",t:t.map(y=>[y,1]),cause:t,msg:`A capy can’t sit directly above or below another capy. The shadows on layer ${f+1} show where that happens, so those cells get an X.`}}
 for(const x of caps){if(mate(x)!==undefined)continue;const bad=nb[x].filter(y=>emp(y)&&!same(x,y));if(bad.length)return{k:"othercolor",t:bad.map(y=>[y,1]),cause:[x],msg:reg2?"Buddies have the same color by day and at night. These cells don’t match this capy on both, so you can cross them out.":`This capy’s buddy must be ${CPRED[reg[x]%n]} too, and capys of different colors never touch. So you can cross out the surrounding cells of other colors.`}}
 for(const x of caps){if(mate(x)!==undefined)continue;const o=nb[x].filter(y=>free(y)&&same(x,y));if(o.length===1)return{k:"buddy",place:o[0],cause:[x],msg:"This capy has only one spot left for its buddy. So the buddy goes there."}}
 for(const u of C.units){if(!u.full)continue;const k=u.c.filter(x=>cells[x]===2).length,o=u.c.filter(free),need=2-k;if(need>0&&o.length===need)return{k:"exact",m:u.m,place:o[0],cause:o,msg:need===1?`In ${un(u).toLowerCase()}, exactly one spot is left and one more capy is needed. So that spot is a sure thing.`:`In ${un(u).toLowerCase()}, exactly two spots are left for two capys. So both spots are a sure thing.`}}
 const lone=[...Array(G.N).keys()].filter(x=>free(x)&&!nb[x].some(y=>same(x,y)&&(free(y)||cells[y]===2)));if(lone.length)return{k:"lone",t:lone.map(y=>[y,1]),cause:[],msg:reg2?"No capy can go on these cells: no cell next to them has the same color both by day and at night.":"No capy can go on these cells: there’s no room next to them for a buddy of the same color."};
 const unc=[...bl].filter(emp);if(unc.length)return{k:"left",t:unc.map(y=>[y,1]),cause:caps,msg:"These cells are already blocked by the capys on the board. You can cross them out."};
 const pl=pairLogic(bl);if(pl)return pl;
 const w=pairWhatIfBest(C,pairState());if(w&&cells[w.i]===0){const f=w.fail,un2=u=>u.k==="color"?`the ${cn(u.c[0],u.m)} area`:`this ${u.k}`,res=f.unit?(f.why==="over"?`${un2(f.unit)} gets too many capys`:`${un2(f.unit)} runs out of room`):f.why==="alone"?"a capy has no spot left for its buddy":f.why==="stack"?"two capys sit on top of each other":"two pairs touch",cz=(f.unit?f.unit.c:[f.cell]).filter(x=>cells[x]!==1),fw=w.ch.length?" The ghosts show what’s then forced.":"";
  if(w.v===-1)return{k:"whatif",t:[[w.i,1]],cause:cz,chain:w.ch,msg:`Imagine a capy here.${fw} Result: ${res}. So this cell gets an X.`};
  return{k:"whatif2",place:w.i,cause:cz,chain:w.ch,msg:`Imagine an X here.${fw} Result: ${res}. So a capy goes here.`}}
 return{k:"answer",place:sol.find(i=>cells[i]!==2),cause:[],msg:"This one takes a longer chain of thought, so here’s a sure spot: a capy goes here."}}
const CNIGHT=["blue","purple","teal","pink","green","gold","grey","rust","navy","brown"];
/* kleurnaam van cel x op kaart m; met twee kaarten staat erbij of het dag of nacht is */
const pairCol=(x,m)=>{const{reg,reg2,n}=G;return reg2?m?"night "+CNIGHT[reg2[x]%n]:"day "+CADJ[reg[x]%n]:CADJ[reg[x]%n]};
/* Steam Bath: cellen die vrijkomen door het paar waar capy i bij hoort, met hun afstand */
function pairClear(i){const{n,hid,cells}=G,m=G.C.nb[i].find(y=>cells[y]===2);if(!hid||cells[i]!==2||m===undefined)return[];const D=(x,y)=>Math.max(Math.abs((x/n|0)-(y/n|0)),Math.abs(x%n-y%n)),o=[];for(let x=0;x<n*n;x++)if(hid[x]){const d=Math.min(D(x,i),D(x,m));if(d<=2)o.push([x,d])}return o}
function pairLift(list){list.forEach(([x])=>{G.hid[x]=0});if(list.length)G.C=pairCtx(G.n,G.reg,G.F,G.reg2,G.hid,G.C.round)}
/* namen van de kleuren --r0.. en JAM */
const CADJ=["red","yellow","green","blue","cream","purple","orange","mint","pink","brown","teal","lime"],CPRED=CADJ;
/* Paren die al zitten als het bord begint: hun geblokkeerde cellen krijgen meteen een X. */
/* de blijvende paren zitten al; vakjes die daardoor dicht zijn krijgen een kruis, behalve in de nieuwe rij en kolom van een groeiend bad: die vul je zelf */
function pairSeat(gc,ir=-1,ic=-1){gc.forEach(x=>{G.cells[x]=2});pairBlocked().forEach(x=>{const p=x%G.NN;if(G.cells[x]===0&&(p/G.n|0)!==ir&&p%G.n!==ic)G.cells[x]=1})}
