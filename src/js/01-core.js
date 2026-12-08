/* ---- Puzzels: zeven menukaarten die alleen oplopen, plus de losse borden ---- */
const LEVELS=DATA.levels,VORMEN=DATA.vormen,ETAGES=DATA.etages,NACHT=DATA.nacht,STOOM=DATA.stoom,GROEI=DATA.groei,ROL=DATA.rol;
let GC=null;
/* mode: naam in de engine. d: waar je sterren staan, c: letter in het badendorp */
const MODES={
 level:{L:LEVELS,d:"done",c:"c",name:"Cuddles",dish:"Waffles",ic:"wafel"},
 vorm:{L:VORMEN,d:"vdone",c:"v",name:"Shapes",dish:"Lattes and cookies",ic:"latte"},
 stoom:{L:STOOM,d:"hdone",c:"s",name:"Steam Bath",dish:"Dumplings",ic:"dump"},
 etage:{L:ETAGES,d:"edone",c:"t",name:"Towers",dish:"Cakes",ic:"taart"},
 nacht:{L:NACHT,d:"ndone",c:"n",name:"Day & Night",dish:"Pancakes",ic:"pan"},
 groei:{L:GROEI,d:"gdone",c:"g",name:"Growing Bath",dish:"Bread",ic:"brood"},
 rol:{L:ROL,d:"rdone",c:"r",name:"Sushi Roll",dish:"Sushi",ic:"sushi"}};
const MKEYS=Object.keys(MODES),modeOf=c=>MKEYS.find(m=>MODES[m].c===c);
/* eerste bord van een mode dat je nog niet hebt opgelost, na bord a */
const nextOf=(m,a=-1)=>{const{L,d}=MODES[m];for(let i=a+1;i<L.length;i++)if(!(i in S[d]))return i;return -1};
const doneOf=m=>Object.keys(S[MODES[m].d]).length;
/* het nummer dat je ziet: gemaakte borden tellen door vanaf 1 en wat nog komt sluit daarop aan, ook als je er ooit een hebt overgeslagen */
const numOf=(m,i)=>{const D=S[MODES[m].d],a=i in D;let k=a?1:doneOf(m)+1;for(let q=0;q<i;q++)if(q in D===a)k++;return k};
const num=v=>v==="x"?-1:parseInt(v,36);

/* ---- Capy's: van dichtbij en piepklein dezelfde tekening ---- */
const CAPYS=[
 {name:"Yuzu",fur:"#A9683A",dark:"#7B4725",snout:"#D29A68",acc:"yuzu",q:"I sit. That is my whole plan."},
 {name:"Mochi",fur:"#CB955C",dark:"#986233",snout:"#EBC393",acc:"towel",q:"The water is warm. That’s all I need to know."},
 {name:"Boba",fur:"#8B5530",dark:"#633819",snout:"#BC875B",acc:"phones",q:"Do not disturb. I’m doing nothing."},
 {name:"Latte",fur:"#DDB583",dark:"#B0804E",snout:"#F5DDB6",acc:"beret",q:"One shot of espresso, three hours of sitting."},
 {name:"Noa",fur:"#B27142",dark:"#7F4B27",snout:"#DDAE7F",acc:"flower",q:"This flower is mine. I think."},
 {name:"Pip",fur:"#C69162",dark:"#986539",snout:"#E9C69C",acc:"bow",q:"I know everyone here. Everyone is sitting."},
 {name:"Kiki",fur:"#935E3B",dark:"#693E22",snout:"#C49269",acc:"party",q:"A party? Fine, but seated."},
 {name:"Baron",fur:"#70462C",dark:"#4B2C19",snout:"#AD7E5A",acc:"tophat",q:"Good evening. My chair is in the bath."},
 {name:"Flurry",fur:"#E2C29A",dark:"#B18C62",snout:"#F8E7CF",acc:"winter",q:"Snow is just cold water. I’m staying inside."},
 {name:"Sunny",fur:"#D9A35C",dark:"#A9722F",snout:"#F3D3A0",acc:"straw",q:"I grew this shade myself."},
 {name:"Skipper",fur:"#9C6B4A",dark:"#6C452B",snout:"#CFA27E",acc:"sailor",q:"A bath is a very small sea."},
 {name:"Sage",fur:"#B9987A",dark:"#866648",snout:"#E0C8AE",acc:"specs",q:"I read about baths once. This is better."},
 {name:"Rocco",fur:"#7D4A35",dark:"#532D1E",snout:"#B7836A",acc:"pirate",q:"Arr. Is this seat taken?"},
 {name:"Luna",fur:"#8E7B74",dark:"#5F4F4A",snout:"#C3B2A8",acc:"night",q:"Good night. I mean hello."},
 {name:"Truffle",fur:"#A0603C",dark:"#6F3D21",snout:"#D29C76",acc:"deer",q:"I smell a clue. No, wait. Cake."},
 {name:"Cosmo",fur:"#C7A183",dark:"#927055",snout:"#EBD2BC",acc:"dome",q:"One small sit for a capy."},
 {name:"Ziggy",fur:"#BF7440",dark:"#8B4C22",snout:"#E7B283",acc:"prop",q:"When the wind is right, I’ll be back by lunch."},
 {name:"Pearl",fur:"#EBD3B4",dark:"#BF9D74",snout:"#FBEEDC",acc:"tiara",q:"One does not splash. One ripples."}
];
const capy=n=>CAPYS.find(c=>c.name===n);
const ACC={
 winter:`<path d="M22 22c6-20 50-22 56 0-14 6-42 6-56 0z" fill="#3D86E0"/><path d="M22 22c14 5 42 5 56 0" stroke="#fff" stroke-width="5" fill="none"/><circle cx="50" cy="-2" r="7" fill="#fff"/><path d="M18 86c18 10 46 10 64 0l-2 9c-18 8-42 8-60 0z" fill="#D8375C"/><path d="M64 92l6 16 9-3-4-15z" fill="#D8375C"/><path d="M30 90h4M44 92h4M58 91h4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
 yuzu:`<circle cx="50" cy="8" r="13" fill="#FFA41B"/><circle cx="46" cy="4" r="3" fill="#FFD27A"/><path d="M50-5c2-6 8-7 12-5-1 5-7 8-12 5z" fill="#3E9B4F"/>`,
 towel:`<path d="M26 16c10-11 38-11 48 0l-4 12c-13-6-27-6-40 0z" fill="#FDFBF4"/><path d="M28 21c13-7 31-7 44 0" stroke="#5CB8C4" stroke-width="3" fill="none"/>`,
 shades:`<rect x="16" y="30" width="29" height="17" rx="7" fill="#17231E"/><rect x="55" y="30" width="29" height="17" rx="7" fill="#17231E"/><path d="M45 36h10" stroke="#17231E" stroke-width="3"/><path d="M22 35l8 0" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
 beret:`<path d="M20 22c6-18 56-20 62-2 1 5-12 9-30 9s-34-2-32-7z" fill="#D8375C"/><circle cx="51" cy="4" r="3.5" fill="#D8375C"/>`,
 flower:`<g transform="translate(76 22)"><circle cx="0" cy="-8" r="6.5" fill="#FF8FB5"/><circle cx="8" cy="-2" r="6.5" fill="#FF8FB5"/><circle cx="5" cy="7" r="6.5" fill="#FF8FB5"/><circle cx="-5" cy="7" r="6.5" fill="#FF8FB5"/><circle cx="-8" cy="-2" r="6.5" fill="#FF8FB5"/><circle r="5" fill="#FFD84D"/></g>`,
 bow:`<path d="M50 17L33 7c-3 7-3 13 0 20zM50 17l17-10c3 7 3 13 0 20z" fill="#3D86E0"/><circle cx="50" cy="17" r="5" fill="#2C63AD"/>`,
 party:`<path d="M50-12L33 21c11 5 23 5 34 0z" fill="#8D5CE0"/><path d="M41 4l18 2M37 13l27 2" stroke="#FFD84D" stroke-width="3"/><circle cx="50" cy="-11" r="4.5" fill="#FF8FB5"/>`,
 tophat:`<rect x="31" y="-12" width="38" height="31" rx="3" fill="#20262B"/><rect x="31" y="9" width="38" height="6" fill="#D8375C"/><rect x="21" y="16" width="58" height="7" rx="3.5" fill="#20262B"/>`
};
/* hoofddeksels uit ACC op maat van het nieuwe gezicht; koptelefoon, bloemen, strik en wintermuts zijn eigen tekeningen */
const onTop=(a,s=1.3,y=-84)=>`<g transform="translate(${-50*s} ${y}) scale(${s})">${ACC[a]}</g>`;
const EX={yuzu:onTop("yuzu",1.45,-88),towel:onTop("towel",1.42),beret:onTop("beret",1.4,-92),party:onTop("party",1.2,-84),tophat:onTop("tophat",1.35,-90),
 phones:'<path d="M-49-20Q-52-76 0-76T49-20" stroke="#E4573F" stroke-width="8" fill="none"/><rect x="-60" y="-34" width="17" height="36" rx="8" fill="#B53B27"/><rect x="43" y="-34" width="17" height="36" rx="8" fill="#B53B27"/>',
 flower:[-30,-10,12,32].map((x,i)=>`<g transform="translate(${x} ${-60+Math.abs(x)*.22})">${[0,72,144,216,288].map(a=>`<circle cx="${(7*Math.cos(a/57.3)).toFixed(1)}" cy="${(7*Math.sin(a/57.3)).toFixed(1)}" r="6" fill="${["#F58FA8","#FFD65C"][i%2]}"/>`).join("")}<circle r="4.5" fill="#fff"/></g>`).join(""),
 bow:'<path d="M0 84l-26-14v28zM0 84l26-14v28z" fill="#3D86E0"/><circle cy="84" r="7" fill="#2C63AD"/>',
 winter:'<path d="M-45-34Q-44-71 0-72 44-71 45-34 0-50-45-34z" fill="#3D86E0"/><path d="M-18-70l-5 16M0-72v16M18-70l5 16" stroke="#9CC4F5" stroke-width="5"/><path d="M-48-30Q0-50 48-30l-1-14Q0-64-47-44z" fill="#fff"/><circle cy="-78" r="10" fill="#fff"/><path d="M-46 66Q0 92 46 66l2 20Q0 112-48 86z" fill="#D8375C"/><path d="M20 88l18-6 8 42-20 3z" fill="#B52A4B"/>'};
/* de gasten die later komen aanlopen */
Object.assign(EX,{
 straw:'<ellipse cy="-46" rx="70" ry="15" fill="#C9962F"/><ellipse cy="-50" rx="70" ry="14" fill="#F2CB62"/><path d="M-37-52Q-40-94 0-95 40-94 37-52 0-40-37-52z" fill="#F7D97E"/><path d="M-38-60Q0-46 38-60L37-50Q0-36-37-50z" fill="#E4573F"/><path d="M-24-84q10-7 22-7M-58-50q8 5 18 6M40-44q10-1 18-5" stroke="#C9962F" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M30-56l17 4-6 12-13-6z" fill="#C2402B"/>',
 sailor:'<path d="M-46-62Q-58-94 0-96T46-62Q0-48-46-62z" fill="#fff"/><path d="M-40-80Q-10-92 20-88-14-84-30-66z" fill="#DCE8F0"/><path d="M-45-66Q0-50 45-66L43-46Q0-32-43-46z" fill="#2E4A86"/><path d="M-43-51Q0-37 43-51" stroke="#F6C64A" stroke-width="3" fill="none"/><path d="M0-56v13M-6-46q6 6 12 0M-4-53h8" stroke="#F6C64A" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M38-50l18 6-8 8zM38-50l8 20-12-4z" fill="#E4573F"/>',
 specs:'<path d="M-6-15q6-6 12 0M-46-18l-4-4M46-18l4-4" stroke="#B8862B" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-26" cy="-15" r="19" fill="#CFEAF2" fill-opacity=".35" stroke="#D9A63C" stroke-width="4.500"/><circle cx="26" cy="-15" r="19" fill="#CFEAF2" fill-opacity=".35" stroke="#D9A63C" stroke-width="4.500"/><path d="M-36-24q4-5 9-5M16-24q4-5 9-5" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M-8-62q-4-18 10-22 2 14-5 22zM4-60q2-14 16-13-3 12-12 15z" fill="#6FAE5A"/>',
 pirate:'<path d="M-46-30Q-46-74 0-74T46-30Q0-54-46-30z" fill="#D63C48"/><path d="M-46-30Q0-54 46-30l1 6Q0-46-47-24z" fill="#A82935"/><g fill="#fff"><circle cx="-24" cy="-56" r="4.500"/><circle cy="-62" r="4.500"/><circle cx="24" cy="-55" r="4.500"/></g><path d="M43-34l24-8-6 14zM43-32l20 12-15 6z" fill="#D63C48"/><g class="pch"><path d="M-44-34L46-8" stroke="#22262E" stroke-width="4"/><path d="M12-24q15-7 30 0 1 21-15 23-15-2-15-23z" fill="#22262E"/><path d="M18-19q6-3 12-2" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/></g>',
 night:'<path d="M-45-40Q-44-74-10-82 34-92 62-58 70-46 64-30 52-56 34-50L45-38Q0-58-45-40z" fill="#3B4A9C"/><path d="M34-50Q52-56 64-30q6-16-2-28Q50-74 30-80 48-64 34-50z" fill="#2B3778"/><path d="M-48-32Q0-54 48-32l-1-13Q0-66-47-45z" fill="#E8ECFF"/><circle cx="64" cy="-24" r="10" fill="#FFE08A"/><g fill="#FFE08A"><path d="M-18-72l2 5 5 1-4 3 1 6-4-3-5 3 1-6-4-3 5-1zM12-74l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z"/></g>',
 deer:'<path d="M-46-34Q-46-80 0-80T46-34Q0-52-46-34z" fill="#9C7A4C"/><path d="M-30-71q4 14 2 28M0-80v34M30-71q-4 14-2 28M-44-50q44-18 88 0M-38-64q38-14 76 0" stroke="#6E5230" stroke-width="3" fill="none"/><path d="M-50-34Q-30-30-18-44-34-52-46-42zM50-34Q30-30 18-44 34-52 46-42z" fill="#7C5E38"/><path d="M-30-44Q0-62 30-44 20-30 0-30T-30-44z" fill="#86663C"/><path d="M0-80l-18-11q-2 10 4 14zM0-80l18-11q2 10-4 14z" fill="#E4573F"/><circle cy="-80" r="5" fill="#B53B27"/>',
 dome:'<path d="M0-82v-12" stroke="#B9C6D2" stroke-width="4"/><circle cy="-95" r="5.500" fill="#E4573F"/><ellipse cy="-4" rx="64" ry="80" fill="#BFE6F5" fill-opacity=".1" stroke="#E9F4FA" stroke-width="5"/><path d="M-48-34Q-38-66-10-72" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".85"/><circle cx="-52" cy="-18" r="4.500" fill="#fff" opacity=".85"/><path d="M-52 60Q0 92 52 60l4 16Q0 110-56 76z" fill="#DDE6EE"/><path d="M-54 70Q0 102 54 70" stroke="#E4573F" stroke-width="5" fill="none"/>',
 prop:'<path d="M0-80v-12" stroke="#6C7680" stroke-width="5"/><path d="M0-92q-16-12-34-4 14 12 34 4zM0-92q16-12 34-4-14 12-34 4z" fill="#F6C64A"/><circle cy="-92" r="4.500" fill="#E4573F"/><path d="M-45-38Q-46-80 0-80T45-38Q0-54-45-38z" fill="#3D86E0"/><path d="M-45-38Q-46-80 0-80-24-70-22-47-34-44-45-38z" fill="#E4573F"/><path d="M45-38Q46-80 0-80 24-70 22-47 34-44 45-38z" fill="#4FAE6A"/><path d="M-22-47Q-24-70 0-80 24-70 22-47 0-51-22-47z" fill="#FFD65C"/><path d="M-30-38Q0-56 30-38 22-24 0-24T-30-38z" fill="#2C63AD" opacity="0"/><path d="M-47-34Q0-54 47-34" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
 tiara:'<path d="M-36-54L-30-82-15-64 0-94 15-64 30-82 36-54Q0-66-36-54z" fill="#F6C64A"/><path d="M-36-54Q0-66 36-54l-1 7Q0-58-35-47z" fill="#D99B25"/><g fill="#fff" stroke="#E6D6E8" stroke-width="1.500"><circle cx="-30" cy="-84" r="5"/><circle cy="-96" r="6"/><circle cx="30" cy="-84" r="5"/></g><path d="M0-78l5 7-5 8-5-8z" fill="#E8607A"/><g fill="#FFFDF8" stroke="#E0CFC0" stroke-width="1.500">'+[-42,-28,-14,0,14,28,42].map(x=>`<circle cx="${x}" cy="${(86-x*x*.012).toFixed(1)}" r="6.500"/>`).join("")+'</g>'});
/* van achteren zie je geen bril of ooglapje */
const exBack=c=>c.acc==="bow"||c.acc==="specs"?"":(EX[c.acc]||"").replace(/<g class="pch">.*?<\/g>|<g fill="#FFFDF8".*$/,"");
const HEADP="M-43 60Q-52 8-44-30-37-62 0-62T44-30Q52 8 43 60 40 80 0 80T-43 60z";
/* middelpunt op 0,0; fill: andere vulling voor de grote gasten */
const face=(c,fill)=>`<circle cx="-35" cy="-56" r="12.5" fill="${c.dark}"/><circle cx="35" cy="-56" r="12.5" fill="${c.dark}"/><path d="M-41-55a6.500 6.500 0 0113-1zM28-56a6.500 6.500 0 0113 1z" fill="${c.snout}" opacity=".55"/><path d="${HEADP}" fill="${fill||c.fur}"/><path d="M-39-24Q-34-57 2-58-26-50-31-20q-4 8-8-4z" fill="#fff" opacity=".2"/><path d="M-45 40Q-40 70 0 70T45 40Q45 80 0 80T-45 40z" fill="#3A1C0A" opacity=".16"/><g class="eye-o"><g class="blk"><ellipse cx="-27" cy="-17" rx="7" ry="7.5" fill="#22150E"/><ellipse cx="27" cy="-17" rx="7" ry="7.5" fill="#22150E"/><g class="pu" fill="#fff"><circle cx="-28.5" cy="-16" r="2.5"/><circle cx="25.5" cy="-16" r="2.5"/></g><path d="M-38-18q11-7 22 0v-10h-22zM16-18q11-7 22 0v-10H16z" fill="${c.fur}"/><path d="M-37-19q10-5 20 0M17-19q10-5 20 0" stroke="${c.dark}" stroke-width="3" fill="none" stroke-linecap="round"/></g></g><g class="eye-h"><path d="M-36-15q9-9 18 0M18-15q9-9 18 0" stroke="#22150E" stroke-width="4.5" fill="none" stroke-linecap="round"/></g><g class="sn"><path d="M-33 24Q-35-4 0-7 35-4 33 24 35 62 0 62T-33 24z" fill="${c.snout}"/><path d="M-27 10Q-24-5 0-7 24-5 27 10 14 22 0 22T-27 10z" fill="${c.dark}"/><path d="M-15-1Q0-6 15-1" stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="-11" cy="8" rx="3.5" ry="5.5" transform="rotate(24 -11 8)" fill="#22150E"/><ellipse cx="11" cy="8" rx="3.5" ry="5.5" transform="rotate(-24 11 8)" fill="#22150E"/><path class="mc" d="M0 22v13M-14 34q7 8 14 1 7 7 14-1" stroke="#3B2417" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse class="mo" cy="40" rx="11" ry="9" fill="#5A2A22"/><path class="mst" d="M-25 27q12-9 25-2 13-7 25 2-6 12-25 6-19 6-25-6z" fill="#fff"/></g><g fill="#EE7A62" opacity=".4"><circle cx="-38" cy="14" r="8"/><circle cx="38" cy="14" r="8"/></g>${EX[c.acc]||""}`;
/* hetzelfde gezicht in een vak van 100 bij 100 */
const head=c=>`<g transform="translate(50 44) scale(.64)">${face(c)}</g>`;
function side(c){const hat=c.acc==="phones"?`<path d="M92 34Q86 10 108 14" fill="none" stroke="#E4573F" stroke-width="5" stroke-linecap="round"/><rect x="85" y="26" width="13" height="20" rx="6" fill="#B53B27"/>`:ACC[c.acc]?`<g transform="translate(70 12) scale(.58)">${ACC[c.acc]}</g>`:c.acc==="specs"?`<circle cx="110" cy="39" r="8.500" fill="#CFEAF2" fill-opacity=".4" stroke="#D9A63C" stroke-width="2.600"/><path d="M101 37l-9-5" stroke="#D9A63C" stroke-width="2.600"/>`:c.acc==="dome"?`<circle cx="108" cy="44" r="34" fill="#BFE6F5" fill-opacity=".25" stroke="#E9F4FA" stroke-width="3"/><path d="M84 32q6-13 18-16" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`:c.acc==="none"?"":`<g transform="translate(100 50) scale(.46)">${exBack(c)}</g>`;
 return `<rect x="24" y="78" width="15" height="20" rx="7" fill="${c.dark}"/><rect x="80" y="78" width="15" height="20" rx="7" fill="${c.dark}"/><path d="M6 60C6 36 30 26 58 26c14 0 24 2 32 8l6 40c-8 12-22 18-40 18C26 92 6 82 6 60z" fill="${c.fur}"/><rect x="50" y="80" width="15" height="17" rx="7" fill="${c.dark}"/><rect x="12" y="80" width="15" height="17" rx="7" fill="${c.dark}"/><ellipse cx="91" cy="23" rx="6.500" ry="7.500" fill="${c.dark}"/><path d="M82 32c8-13 26-14 36-4l15 15c7 7 6 21-3 25l-23 6C94 77 82 70 80 56c-1-9-1-17 2-24z" fill="${c.fur}"/><path d="M108 58l25-14c6 7 5 20-3 24l-20 5c-6-3-7-11-2-15z" fill="${c.snout}"/><ellipse cx="114" cy="56" rx="6" ry="3.6" fill="#FF8FA3" opacity=".3"/><ellipse cx="131" cy="50" rx="2.400" ry="3.200" fill="#22150D"/><path d="M133 62q-8 3-15 1" fill="none" stroke="#3B2518" stroke-width="2.200" stroke-linecap="round"/><path class="eye-c" d="M103 39q6 4 12 0" fill="none" stroke="#22150D" stroke-width="2.600" stroke-linecap="round"/><g class="eye-o"><circle cx="109" cy="38" r="3.800" fill="#22150D"/><path d="M103 35.500h12" stroke="${c.fur}" stroke-width="4"/><path d="M104 37h10" stroke="#22150D" stroke-width="1.800" stroke-linecap="round"/><circle cx="111" cy="38.500" r="1" fill="#fff" opacity=".75"/></g>${hat}`}
const capyHead=c=>`<svg class="c" viewBox="4 -20 92 118" aria-hidden="true"><path transform="translate(50 44) scale(.64)" d="${HEADP}" fill="none" stroke="#fff" stroke-width="13" stroke-linejoin="round"/>${head(c)}</svg>`;
const capyFace=(c,cls="")=>`<svg class="cf ${cls}" viewBox="4 -20 92 118" aria-hidden="true">${head(c)}</svg>`;
const ICON={
 cafe:`<path d="M4 8h13v6a6 6 0 01-6 6H10a6 6 0 01-6-6zM17 9h2a2.5 2.5 0 010 5h-2M8 2v3M12 2v3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
 meer:`<path d="M12 3l2.600 5.600 6 .7-4.500 4.100 1.200 6L12 16.400l-5.300 3 1.200-6L3.400 9.300l6-.7z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>`,
 dorp:`<path d="M3 20h18M5 20v-7l5-4 5 4v7M9 20v-4h2v4M15 20v-5h4v5M18 6c-1-1 1-2 0-3M21 7c-1-1 1-2 0-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
 gear:`<path d="M4 7h10M18 7h2M4 17h2M10 17h10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="16" cy="7" r="2.200" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="8" cy="17" r="2.200" fill="none" stroke="currentColor" stroke-width="2.2"/>`,
 back:`<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
 undo:`<path d="M9 7L4 12l5 5M5 12h10a5 5 0 010 10" transform="translate(0 -4)" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
 clear:`<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
 hint:`<path d="M12 3a6 6 0 00-3.500 10.900V16h7v-2.100A6 6 0 0012 3zM10 20h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
 star:`<path d="M12 2l3 6.500 7 .9-5.100 4.900 1.300 7L12 18l-6.200 3.300 1.300-7L2 9.400l7-.9z" fill="currentColor"/>`
};
const ic=(k)=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

/* ---- Opslag ---- */
const KEY="capi-cuddles-v1",HINTDAY=5;
const fresh=()=>({v:3,music:true,hints:HINTDAY,hintDay:0,auto:false,sound:true,haptics:true,streak:0,lastDaily:-9,dailyDone:{},time:{},part:{},tut:false,done:{},edone:{},vdone:{},gdone:{},ndone:{},hdone:{},rdone:{},adone:{},lvSeen:1,road:[],shift:null,deco:[],zen:{},rush:{}});
/* Spaarstand van voor versie 3: de borden staan op een nieuwe plek, yuzu wordt hints, het oude café vervalt. */
function migrate(o){if(!o||o.v>=3)return o;const n=fresh(),KEEP=["music","sound","haptics","vol","mvol","auto","autoX","cb","glow","calm","prof","lg","school","schoolPaid","streak","lastDaily","dbest","pstreak","pbest","tut","adone","knuffelSeen","vormSeen","etageSeen","groeiSeen","nachtSeen","steamSeen","tipsSeen","lpTip","codeAt","installDismissed","rider"];
 for(const k of KEEP)if(o[k]!==undefined)n[k]=o[k];
 const sets=o.extreme?[o.alt||{},o]:[o,o.alt||{}],LIST={level:"levels",vorm:"vormen",stoom:"stoom",etage:"etages",nacht:"nacht",groei:"groei"};
 for(const m of MKEYS){const d=MODES[m].d,map=DATA.oud[LIST[m]];if(map)sets.forEach((P,x)=>{for(const[i,v]of Object.entries(P[d]||{})){const j=map[x][i];if(!(j>=0))continue;n[d][j]=Math.max(n[d][j]||0,+v||1);const t=m==="level"?(P.best||{})[i]:x?undefined:((o.bestT||{})[m]||{})[i];if(t!==undefined){const T=n.time[m]=n.time[m]||{};T[j]=Math.min(T[j]??1e9,t)}}});
 }
 sets.forEach(P=>{for(const[d,v]of Object.entries(P.dailyDone||{}))if(!n.dailyDone[d])n.dailyDone[d]=v;});
 const c=o.cur,cm=c&&MODES[c.mode]?c.mode:null;if(cm&&c.cells){const g=cm==="groei",j=DATA.oud[LIST[cm]][o.extreme?1:0][g?c.idx/10|0:c.idx];if(j>=0)n.part[cm]={...c,idx:g?j*10+c.idx%10:j}}
 n.hints=Math.min(99,(+o.hints||0)+Math.floor((+o.yuzu||0)/15));n.deco=(o.decor||[]).filter(x=>["slinger","sneeuwpop","kerstboom"].includes(x));if((o.xcapy||[]).some(x=>x==="Flurry"||x==="Vlokje"))n.flurry=true;
 /* het dorp krijgt alsnog een bad voor elk opgelost bord, de modes eerlijk door elkaar */
 const all=[];MKEYS.forEach(m=>{const k=Object.keys(n[MODES[m].d]).map(Number).sort((a,b)=>a-b);k.forEach((i,q)=>all.push([(q+.5)/k.length,MODES[m].c+i.toString(36)]))});n.road=all.sort((a,b)=>a[0]-b[0]).map(a=>a[1]);n.roadSeen=n.road.length;
 n.lvSeen=0;return n}
let S=fresh(),saveFail=false,bakAt=0,bakRestored=false;
try{const ok=v=>{try{const o=JSON.parse(v);return o&&typeof o==="object"&&o.done?o:null}catch(e){return null}};const m=localStorage.getItem(KEY),b=localStorage.getItem(KEY+"-bak");let o=ok(m);if(!o&&b&&ok(b)){o=ok(b);bakRestored=true}
 if(o){if(!(o.v>=3))localStorage.setItem(KEY+"-v2",JSON.stringify(o));S=Object.assign(fresh(),migrate(o));for(const k of["beta","devUI","dev","winterTest","noStats","evq","evd","day0","seenVer"])delete S[k]}}catch(e){}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(p=>{if(!p)navigator.storage.persist()}).catch(()=>{})}catch(e){}
function save(){let j;try{j=JSON.stringify(S);localStorage.setItem(KEY,j);if(saveFail){saveFail=false}}catch(e){if(!saveFail){saveFail=true;setTimeout(()=>{try{toast("Your progress couldn’t be saved. Make a recovery code in Settings to keep it safe.")}catch(x){}},300)}return}
 const now=Date.now();if(now-bakAt>20000&&j&&(S.tut||doneCount())){bakAt=now;try{localStorage.setItem(KEY+"-bak",j)}catch(e){}}}

const $=(s,r=document)=>r.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const view=$("#view"),nav=$("#nav"),dlg=$("#dlg");
/* W: dingen die alleen nu gelden en niet worden bewaard */
const W={};
let tab="cafe",sub=null,G=null,timerId=0,SP=null;
const doneCount=()=>MKEYS.reduce((a,m)=>a+doneOf(m),0);
const FLAME=`<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 22c-4.400 0-7-2.800-7-6.500 0-3.300 2.200-5.300 3.600-7.200.300 1.800 1.200 3 2.400 3.600C11 7.500 12.500 4.300 15.500 2c-.500 3.300.900 5.300 2.300 7.100C19.200 10.900 20 12.900 20 15.400 20 19.300 16.700 22 12 22z" fill="currentColor"/><path d="M12 20c-1.900 0-3-1.200-3-2.800 0-1.700 1.400-2.700 2.200-4 .600 1.300 1.800 1.700 2.400 3 .300.500.400 1 .400 1.500 0 1.400-.900 2.300-2 2.300z" fill="#FFD24D"/></svg>`;
const dayNo=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const curStreak=()=>S.lastDaily>=dayNo()-1?S.streak:0;
const fmt=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");

/* Alle geluid loopt via een uitgang met een zachte galm en een begrenzer. */
let ac=null,BUS=null;
function audio(){ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(BUS&&BUS.context===ac)return ac;BUS=ac.createGain();const c=ac.createDynamicsCompressor(),r=ac.createConvolver(),w=ac.createGain();c.threshold.value=-14;c.ratio.value=5;c.attack.value=.004;c.release.value=.18;
 const n=ac.sampleRate*1.5|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<n;i++){y+=(Math.random()*2-1-y)*.32;d[i]=y*Math.pow(1-i/n,3.4)}}r.buffer=b;w.gain.value=.34;BUS.connect(c);BUS.connect(r).connect(w).connect(c);c.connect(ac.destination);return ac}
/* een toon als een houten klankstaaf: zachte aanzet, korte boventoon, natuurlijk uitklinken */
function tone(f,d=.1,t="sine",v=.12,at=0){if(!S.sound)return;v*=S.vol??1;if(MUS.on&&MUS.tr)f*=Math.pow(2,MUS.tr/12);try{audio();const n=ac.currentTime+at,L=Math.max(.07,d*1.7),p=(type,q,vol,len)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(q,n);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(vol,n+.004);g.gain.exponentialRampToValueAtTime(.0001,n+len);o.connect(g).connect(BUS);o.start(n);o.stop(n+len+.02)};p(t==="square"?"triangle":t,f,v,L);if(f<2400)p("sine",f*3.93,v*.16,Math.min(.06,L*.4))}catch(e){}}
/* een tikje ruis: papier, kruimels, stoom */
function puff(f0,f1,d,v,at=0,q=.8){if(!S.sound)return;try{audio();const t=ac.currentTime+at,len=ac.sampleRate*d|0,b=ac.createBuffer(1,len,ac.sampleRate),x=b.getChannelData(0);for(let i=0;i<len;i++)x[i]=Math.random()*2-1;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type="bandpass";f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d*.9);v*=S.vol??1;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+d*.2);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(g).connect(BUS);s.start(t)}catch(e){}}
const SCALE=[523,587,659,784,880,1047,1175,1319,1568,1760];
function hap(p){if(S.haptics&&navigator.vibrate){try{navigator.vibrate(p)}catch(e){}}}
const sfx={pet(){tone(660,.08,"sine",.07);tone(880,.12,"sine",.06,.07)},munch(){[0,.2,.4,.6,.8].forEach(t=>{puff(900+Math.random()*500,420,.09,.13,t,1.4);tone(150+Math.random()*50,.05,"sine",.05,t)})},gift(){[784,988,1319].forEach((f,i)=>tone(f,.15,"triangle",.07,i*.07))},harvest(){tone(523,.1,"triangle",.08);tone(784,.16,"triangle",.08,.08)},level(){[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.22,"triangle",.08,i*.09))},ui(){tone(820,.028,"sine",.035)},plop(){tone(300,.08);tone(480,.08,"sine",.08,.05)},tick(){tone(1100,.035,"triangle",.045)},erase(){puff(1500,3000,.07,.05);tone(520,.03,"sine",.035)},capy(k){const f=SCALE[Math.min(k-1,SCALE.length-1)];tone(f*.5,.09,"sine",.13);tone(f,.16,"triangle",.1,.05)},bad(){tone(196,.16,"triangle",.14);tone(147,.24,"triangle",.14,.13)},steam(){puff(700,3400,.42,.09)},x(){tone(392,.05,"triangle",.07);puff(2600,1500,.05,.05,0,1.2)},hug(){tone(740,.14,"sine",.09);tone(988,.22,"sine",.09,.1)},ding(){tone(880,.09,"sine",.08);tone(1175,.16,"sine",.08,.07)},win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.34,"triangle",.1,i*.095));[523,659,784,988].forEach(f=>tone(f,.9,"sine",.05,.5))},buy(){tone(660,.12,"triangle");tone(990,.18,"triangle",.1,.1)}};

function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("on"),2200)}

