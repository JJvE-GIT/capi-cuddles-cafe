/* ---- Praatjes aan het luik ----
   Wie even niets doet, hoort de twee gasten met elkaar kletsen. Regels wisselen af: eerst de een, dan de ander.
   PAIRS hoort bij een vaste gast (die begint), de rest bij het weer, het uur of het dorp. */
const PAIRS={
 Yuzu:[["Is my fruit straight?","It’s a fruit.","Yes, but is it straight?"],["I was going to say something.","And?","It passed."]],
 Mochi:[["I brought two towels.","One for me?","One for the other towel."],["Feel this towel.","Soft.","I know. I can’t stop."]],
 Boba:[["Hm?","I didn’t say anything.","Good song."],["My headphones are full.","Of what?","Quiet."]],
 Latte:[["Hold still. I’m painting you.","With what?","With my eyes."],["This light is perfect.","For painting?","For sitting."]],
 Noa:[["That hill needs a flower.","It has forty.","So it’s used to them."],["I planted something this morning.","What?","It’s a surprise. For me too."]],
 Pip:[["You have mail!","From who?","From me. Open it later."],["Did you know it’s your birthday?","It isn’t.","It’s close enough for cake."]],
 Kiki:[["Surprise!","What for?","That’s the surprise."],["I have confetti with me.","Why?","It’s Tuesday somewhere."]],
 Baron:[["Good evening.","It’s morning.","It will be a good evening."],["I once waited a whole year for tea.","Was it good?","It was cold."]],
 Flurry:[["Is it snowing?","Those are crumbs.","I’ll wait."],["My scarf is getting longer.","How?","I keep knitting when I’m happy."]],
 Sunny:[["My radish says hello.","Hello, radish.","It’s shy. But it’s beaming."],["Smell that? Fresh rain.","That’s the dishwater.","Fresh dishwater!"]],
 Skipper:[["Waffle ahoy!","Where?","Soon. I feel it in my knees."],["The sea is calm today.","That’s a puddle.","A calm one."]],
 Sage:[["It says here that capys love water.","What are you reading?","My diary."],["I’m at the best part of my book.","What happens?","They sit down."]],
 Rocco:[["I smell treasure.","That’s butter.","Exactly."],["Nobody move. I dropped my spoon.","Is it valuable?","It’s shiny."]],
 Luna:[["Is it bedtime?","You just woke up.","So almost."],["I dreamed about this counter.","What happened?","We were served first."]],
 Truffle:[["Someone was here before us.","How do you know?","The counter is warm. And there’s a queue."],["I have one question for you.","Go on.","Are you going to finish that?"]],
 Cosmo:[["This planet has good snacks.","You say that every day.","Every day it’s true."],["I can see my house from here.","Where?","It’s the third dot."]],
 Ziggy:[["I invented a faster spoon.","Does it work?","It already left."],["The wind is picking up.","Hold on to your hat.","My hat holds on to me."]],
 Pearl:[["One never queues.","You’re in a queue.","I’m standing next to it."],["I’ll have whatever is round.","Everything is round if you chew.","Charming."]]};
const CHAT=[
 ["Are we early?","The oven isn’t even sweating yet.","Then we’re early."],["What are you having?","The same as you.","But I was going to copy you."],
 ["I can stand here all day.","We’re sitting.","Even better."],["Do you think they can hear us?","Who?","The cook. Nice apron!"],
 ["My stomach said something.","What did it say?","“Soon.”"],["Shall we share?","Of course. Half for you, half for me.","And the third half?"],
 ["I had a plan for today.","And now?","This was it."],["It smells like something is about to be delicious.","That’s butter.","That’s what I said."],
 ["Race you to the bath later.","We always arrive at the same time.","I know. I love that."],["You have something on your nose.","What?","My admiration."],
 ["Don’t look now.","What is it?","Nothing. It’s just nice not looking."],["How long have we been friends?","Since the bridge.","The bridge was slow. It was lovely."],
 ["I counted the tiles.","How many?","I fell asleep at four."],["Would you rather fly or sit?","Can I sit while flying?","You’re good at this."]];
const CHATW={
 rain:[["It’s raining.","Free bath.","A very tall bath."],["You’re getting wet.","I was already planning to.","Smart."]],
 winter:[["My ears are cold.","Wear them inside out.","That’s not a thing."],["Look, a snowflake!","They’re all different.","This one looks like a waffle."]],
 autumn:[["A leaf just fell on you.","Leave it.","Very funny."]],spring:[["Everything is blooming.","Even you?","Especially my hat."]],summer:[["It’s so warm today.","Shall we move?","That would make it warmer."]],
 night:[["The lamps are on.","It’s like the stars came down for dinner.","They should’ve booked."],["Is that the moon?","It’s waiting for its order too.","It’ll have the pancake."]],
 eve:[["Look at that sky.","It’s the color of jam.","Now I’m hungry again."]]};
const CHATV=[["Have you seen the {l}?","I’ve been there twice today.","It’s noon."],["They finished the {l}!","I helped.","You sat next to it.","Someone has to."],["After this I’m going to the {l}.","Bring a snack.","The snack is why I’m here."]];
/* steeds een ander praatje: eerst wat bij deze gasten past, dan wat bij nu past */
function chatPick(a,b,nt){const c=document.documentElement.classList,k=W.chat=(W.chat??dayNo())+1,own=PAIRS[k%2?a:b]||[],now=[];["rain","winter","autumn","spring","summer"].forEach(s=>{if(c.contains(s))now.push(...CHATW[s])});if(nt>.7)now.push(...CHATW.night);else if(nt>.2)now.push(...CHATW.eve);
 const n=built(),v=n?CHATV.map(t=>t.map(x=>x.replace("{l}",LMARK[(k*3+1)%n][0]))):[],set=[own,CHAT,now,CHAT,own,v][k%6],s=set.length?set:CHAT,flip=set===own&&!(k%2)?1:0;return{t:s[(k/6*1.7+k*5|0)%s.length],f:flip}}
