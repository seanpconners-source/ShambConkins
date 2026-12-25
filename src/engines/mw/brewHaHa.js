"use strict";
// City game: BREW HA HA at Sawyer Point (owner, Dec 24: "a stand up comedy and beer festival called brew ha ha going on at
// Sawyer point. Tents and stages and beer and things to do"). Cincinnati's real comedy + craft beer festival on the
// riverfront. Always on in the game, day and night (string lights after dark).
// What's there (all inside FEST, the east half of the park, east of the old trees):
//  - the MAIN STAGE at the east end, facing west over the lawn: comics take turns on a clock (comedyAt(t): every comic
//    does a set of jokes, each a setup then a punchline, the crowd laughs on the punchline); stand near it to hear them
//  - THE LAUGH TENT (the open-mic stage) by the gate: OPEN MIC = your own five minutes (life.js 'openmic': four beats,
//    pick a line each time, the room's reaction decides the tips)
//  - six BEER TENTS of local breweries along the north fence (places.js VENDORS menu 'brew'): every pour stamps your
//    BEER PASSPORT (store.stats.brewMask); all six = a prize
//  - CORNHOLE boards on the lawn (life.js 'cornhole': four bags each against a local, $10)
//  - food trucks, picnic tables, porta-johns, a fence with the gate on the park path, the crowd (midwest.js festCrowd)
// Real place, real festival name; everything said on stage is our own writing.
const FEST={x0:600,x1:1070,z0:214,z1:328};
const STAGE={x0:1022,x1:1056,z0:244,z1:296,y:1.3,front:1022};// the deck; the audience stands west of `front`
const LAUGH={x0:634,x1:670,z0:296,z1:324,mic:[655,310]};      // the open-mic tent (stage at its east end)
const GATE={x:604,z:284};
// the beer tents: [vendor id, brewery, x, z] (their counters face south onto the lawn)
const TENTS=[['bh-rhine','Rhinegeist',690,226],['bh-madtree','MadTree',745,226],['bh-taft','Taft\'s Brewporium',800,226],
 ['bh-moerlein','Christian Moerlein',855,226],['bh-fifty','Fifty West',910,226],['bh-braxton','Braxton',965,226]];
const TRUCKS=[[760,320,'GOETTA'],[815,320,'TACOS'],[870,320,'PIZZA'],[925,320,'CHILI']];
const CORNHOLE=[{a:[720,300],b:[720,286],id:'ch1'},{a:[700,300],b:[700,286],id:'ch2'}];// toss from a toward b (about 8 m in the game's scale)
const TABLES=[];for(let x=760;x<=980;x+=22)for(const z of [262,276])TABLES.push([x,z]);
// ---- the comics (made-up people) and their sets (our own jokes)
const COMICS=[
 ['Denny Kowalski',[['I moved to Cincinnati for the chili.','Now I can\'t move at all.'],
  ['Cincinnati is seven hills.','I have walked up every one of them looking for parking.'],
  ['My doctor said cut back on cheese.','So now I only get the four-way. I\'m a changed man.'],
  ['People here say "please" when they mean "what?"','I asked a guy for directions and he said "please." I\'m still waiting.'],
  ['I bet on the Bengals once.','My accountant now sends me sympathy cards.']]],
 ['Tasha Greene',[['I tried online dating.','My first match was my cousin. Small town. Big family.'],
  ['My mom calls goetta "breakfast sausage."','Mom, it\'s a meat brick held together by optimism.'],
  ['I love Kings Island.','Where else can you pay ninety dollars to scream in public?'],
  ['I went to a gym in Over-the-Rhine.','The personal trainer was a sourdough starter.'],
  ['I\'m not saying the Ohio is dirty.','But the fish in it have opinions about recycling.']]],
 ['Mike "Big Mike" Ruiz',[['My wife says I never listen.','At least I think that\'s what she said.'],
  ['I drove to Indianapolis.','Two hours of corn and one billboard asking if I\'d been saved.'],
  ['My kid wants a pet.','I said we already have one. It\'s called your dad\'s back.'],
  ['I\'m forty-five.','My knees make the same sound as the Beast at Kings Island.'],
  ['I tried yoga.','Downward dog. Then I just stayed down. Called it a nap pose.']]],
 ['Priya Shah',[['Kentucky is right across the river.','It\'s like Ohio, but the bourbon is closer.'],
  ['My uncle asked what I do for a living.','I said comedy. He said "so, unemployed with a microphone."'],
  ['I love a Midwestern goodbye.','It\'s forty-five minutes long and ends in the driveway.'],
  ['Chicago people talk about pizza like it\'s a religion.','Deep dish is just a pie that gave up on being dessert.'],
  ['I\'ve been to Skyline so much','they have a framed photo of my cholesterol.']]],
 ['Earl Featherstone',[['Back in my day we didn\'t have phones.','We had to ignore people in person.'],
  ['I asked the bartender for something local.','He gave me a pat on the back and a parking ticket.'],
  ['My wife and I have been married forty years.','The secret? Separate televisions.'],
  ['I tried one of these hazy IPAs.','Tastes like a grapefruit lost an argument.'],
  ['They named a bridge the Purple People Bridge.','Nobody\'s purple. I\'ve checked.']]],
 ['Jess Mahoney',[['I work in an office downtown.','My job is mostly saying "per my last email" with rage.'],
  ['I went to the Brew Ha Ha last year.','I don\'t remember it, so it must have been great.'],
  ['My roommate brews his own beer.','The apartment smells like a wet bread dog.'],
  ['I tried to be a morning person.','The morning tried to be a me person. We both gave up.'],
  ['I\'m single, and I\'m fine with it.','My plants and I have a very open relationship.']]]];
// the set clock: each joke = 7 s (setup 3.2, punch 2.4, laugh 1.4); each set = intro + 5 jokes + walk-off = 41 s
const JOKE_T=7,SET_T=41;
function comedyAt(t){const n=Math.floor(t/SET_T),c=COMICS[((n%COMICS.length)+COMICS.length)%COMICS.length],u=t-n*SET_T;
 if(u<3)return {comic:c[0],line:'Give it up for '+c[0]+'!',who:'host',punch:false,laugh:u>1.6?.6:0};
 if(u>=38)return {comic:c[0],line:'Thank you, Cincinnati! Drink some water!',who:c[0],punch:false,laugh:.8};
 const j=Math.min(4,Math.floor((u-3)/JOKE_T)),v=(u-3)-j*JOKE_T,J=c[1][j];
 return {comic:c[0],line:v<3.2?J[0]:J[1],who:c[0],punch:v>=3.2,laugh:v>=5.2?1:v>=4.4?.5:0,joke:j,n};}
// the open mic: four beats, three lines each, a hidden quality each (0 bombs .. 1 kills); the room is a little random
const OPEN_MIC=[
 [['So I\'m from around here, born and raised...',.55],['Is this thing on? (tapping the mic for a full minute)',.15],['I just flew in from Dayton, and boy are my arms... fine. It\'s Dayton.',.8]],
 [['Cincinnati drivers merge like they\'re in a trust fall.',.85],['Traffic is bad. You know what I mean? Traffic. It\'s bad.',.2],['I-75 isn\'t a highway, it\'s a hostage situation with exits.',.75]],
 [['My dating profile says "loves chili." I get matches from cardiologists.',.8],['I have a cat. Cats are weird. Right?',.25],['I told my date I like long walks. She said great, the bus is late.',.6]],
 [['Anyway, I\'m out of time, unlike the chili, which is never out of cheese.',.7],['Goodnight! Tip your bartenders, they know where you live!',.85],['Uh. That\'s all I got. (walks off)',.1]]];
const PASS_PRIZE=200;// all six tents stamped
// ---- the look: called from eeWorld.js's dress with its helpers (zone 'c')
function dress(x){const {Gp,Gs,boxP,cyl,quad,sign,flat,bk,TR}=x,gray=v=>[v,v,v,255],W=[246,244,238,255],y0=.16;
 const ty=(xx,zz)=>(TR?TR.terrainAt(xx,zz):0)+y0;
 // the fence round the grounds (gaps at the gate and the river side's steps)
 const panel=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/3));for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,xa=ax+(bx-ax)*t0,za=az+(bz-az)*t0,xb=ax+(bx-ax)*t1,zb=az+(bz-az)*t1,y=ty(xa,za);
  cyl(Gp,xa,y,za,.04,.04,1.9,4,gray(150),{cap:false});boxP(Gp,Math.min(xa,xb)-.02,y+1.86,Math.min(za,zb)-.02,Math.max(xa,xb)+.02,y+1.92,Math.max(za,zb)+.02,gray(150));
  // the scrim: dark green mesh with the festival's colours
  const nx=-(zb-za)/((L/n)||1),nz=(xb-xa)/((L/n)||1);quad(Gp,[xa,y+.1,za],[xb,y+.1,zb],[xb,y+1.8,zb],[xa,y+1.8,za],[nx,0,nz],undefined,[40,70,52,255]);quad(Gp,[xb,y+.1,zb],[xa,y+.1,za],[xa,y+1.8,za],[xb,y+1.8,zb],[-nx,0,-nz],undefined,[40,70,52,255]);}};
 panel(FEST.x0,FEST.z0,FEST.x1,FEST.z0);panel(FEST.x1,FEST.z0,FEST.x1,FEST.z1);panel(FEST.x1,FEST.z1,FEST.x0,FEST.z1);panel(FEST.x0,FEST.z1,FEST.x0,GATE.z+5);panel(FEST.x0,GATE.z-5,FEST.x0,FEST.z0);
 // the gate: two towers + an arch banner
 {const y=ty(GATE.x,GATE.z);for(const dz of [-5.2,5.2])boxP(Gp,GATE.x-.5,y,GATE.z+dz-.5,GATE.x+.5,y+5,GATE.z+dz+.5,[30,30,34,255]);boxP(Gp,GATE.x-.4,y+4.4,GATE.z-5.6,GATE.x+.4,y+5.4,GATE.z+5.6,[24,24,28,255]);
  sign(Gs,'ee:bhgate',[GATE.x-.45,y+4.9,GATE.z],0,-1,10.4,.9,[-1,0,0]);}
 // the main stage: deck, truss towers + roof, backdrop with the name, speaker stacks, a barricade
 {const S=STAGE,y=ty(S.x0,(S.z0+S.z1)/2);boxP(Gp,S.x0,y-.2,S.z0,S.x1,y+S.y,S.z1,[34,34,38,255]);boxP(Gp,S.x0-.05,y+S.y-.05,S.z0+.1,S.x1,y+S.y+.04,S.z1-.1,[58,48,40,255]);
  for(const [tx,tz] of [[S.x0+.6,S.z0+.6],[S.x0+.6,S.z1-.6],[S.x1-.6,S.z0+.6],[S.x1-.6,S.z1-.6]]){boxP(Gp,tx-.35,y,tz-.35,tx+.35,y+11,tz+.35,gray(120));}
  boxP(Gp,S.x0,y+11,S.z0,S.x1,y+11.6,S.z1,gray(110));boxP(Gp,S.x0-.2,y+11.6,S.z0-.5,S.x1+.2,y+12.2,S.z1+.5,[24,24,28,255]);
  boxP(Gp,S.x1-1.2,y+S.y,S.z0+1,S.x1-.8,y+10.4,S.z1-1,[18,18,22,255]);sign(Gs,'ee:brewhaha',[S.x1-1.25,y+7.6,(S.z0+S.z1)/2],0,-1,26,5.2,[-1,0,0]);
  for(const sz of [S.z0-1.8,S.z1+1.8])boxP(Gp,S.x0+2,y,sz-1.1,S.x0+4.2,y+5.4,sz+1.1,[20,20,22,255]);
  for(let z=S.z0-4;z<S.z1+4;z+=2.2)boxP(Gp,S.x0-6.2,ty(S.x0-6,z),z,S.x0-6,ty(S.x0-6,z)+1.15,z+2,gray(170));
  // the mic stand + a stool
  cyl(Gp,S.x0+4,y+S.y,(S.z0+S.z1)/2,.03,.03,1.55,5,gray(40));cyl(Gp,S.x0+5.2,y+S.y,(S.z0+S.z1)/2+1.4,.22,.18,.8,8,[120,30,30,255]);}
 // the Laugh Tent: a big white peaked tent, open to the west, a small stage at the east end
 {const T=LAUGH,y=ty(T.x0,T.z0),cx=(T.x0+T.x1)/2,cz=(T.z0+T.z1)/2,h=4.2,peak=7.4;for(const [px,pz] of [[T.x0,T.z0],[T.x1,T.z0],[T.x0,T.z1],[T.x1,T.z1]])cyl(Gp,px,y,pz,.1,.1,h,6,gray(220),{cap:false});
  const c=[[T.x0,y+h,T.z0],[T.x1,y+h,T.z0],[T.x1,y+h,T.z1],[T.x0,y+h,T.z1]],P=[cx,y+peak,cz];for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4];quad(Gp,a,b,P,P,[0,1,0],undefined,W);quad(Gp,b,a,P,P,[0,-1,0],undefined,[226,224,216,255]);}
  boxP(Gp,T.x1-6,y,T.z0+2,T.x1-.5,y+.7,T.z1-2,[40,30,28,255]);boxP(Gp,T.x1-.6,y,T.z0+1,T.x1-.4,y+h,T.z1-1,[20,20,26,255]);sign(Gs,'ee:laughtent',[T.x1-.65,y+3.1,cz],0,-1,9,1.2,[-1,0,0]);
  for(let r=0;r<4;r++)for(let k=0;k<5;k++)cyl(Gp,T.x0+5+r*4,y,T.z0+5+k*4.4,.25,.25,.48,8,[30,30,34,255]);}
 // the beer tents: white pop-ups with a counter, kegs, a banner with the brewery's name
 TENTS.forEach(([id,name,bx,bz],i)=>{const y=ty(bx,bz),hw=4,hd=4,h=3,peak=5;for(const [px,pz] of [[bx-hw,bz-hd],[bx+hw,bz-hd],[bx-hw,bz+hd],[bx+hw,bz+hd]])cyl(Gp,px,y,pz,.06,.06,h,4,gray(200),{cap:false});
  const c=[[bx-hw,y+h,bz-hd],[bx+hw,y+h,bz-hd],[bx+hw,y+h,bz+hd],[bx-hw,y+h,bz+hd]],P=[bx,y+peak,bz];const col=[[250,250,250,255],[240,236,226,255]][i%2];for(let k=0;k<4;k++){const a=c[k],b=c[(k+1)%4];quad(Gp,a,b,P,P,[0,1,0],undefined,col);quad(Gp,b,a,P,P,[0,-1,0],undefined,[220,218,210,255]);}
  boxP(Gp,bx-3.4,y,bz+2.2,bx+3.4,y+1.05,bz+3,[90,62,40,255]);for(let k=0;k<4;k++)cyl(Gp,bx-2.6+k*1.7,y+1.05,bz+2.5,.05,.05,.35,5,gray(200));
  for(let k=0;k<5;k++)cyl(Gp,bx-3+k*1.5,y,bz-2.6,.28,.28,.6,8,gray(185));
  sign(Gs,'ee:bt'+i,[bx,y+h-.25,bz+hd+.02],1,0,7.4,.7,[0,0,1]);});
 // food trucks
 TRUCKS.forEach(([tx,tz,label],i)=>{const y=ty(tx,tz),col=[[200,60,40,255],[40,120,180,255],[230,180,40,255],[60,140,70,255]][i];boxP(Gp,tx-3.4,y+.5,tz-1.2,tx+3.4,y+3.2,tz+1.2,col);boxP(Gp,tx-2.6,y+1.4,tz-1.25,tx+1.6,y+2.5,tz-1.2,[30,34,40,255]);
  for(const wx of [tx-2.4,tx+2.4])for(const wz of [tz-1.1,tz+1.1])cyl(Gp,wx,y,wz,.45,.45,.25,8,[20,20,20,255]);sign(Gs,'ee:ft'+i,[tx-.5,y+2.85,tz-1.26],1,0,5,.55,[0,0,-1]);});
 // picnic tables, porta-johns, the cornhole boards, light poles for the string lights
 for(const [px,pz] of TABLES){const y=ty(px,pz);boxP(Gp,px-1.2,y+.72,pz-.45,px+1.2,y+.78,pz+.45,[150,110,70,255]);for(const s of [-1,1])boxP(Gp,px-1.2,y+.42,pz+s*.75-.15,px+1.2,y+.46,pz+s*.75+.15,[140,100,64,255]);boxP(Gp,px-.9,y,pz-.6,px-.8,y+.72,pz+.6,[120,86,56,255]);boxP(Gp,px+.8,y,pz-.6,px+.9,y+.72,pz+.6,[120,86,56,255]);}
 for(let k=0;k<5;k++){const px=1000+k*1.7,pz=320,y=ty(px,pz);boxP(Gp,px-.7,y,pz-.7,px+.7,y+2.3,pz+.7,[30,90,160,255]);boxP(Gp,px-.72,y+2.3,pz-.72,px+.72,y+2.4,pz+.72,[230,230,230,255]);}
 for(const C of CORNHOLE)for(const end of [C.a,C.b]){const [px,pz]=end,y=ty(px,pz);boxP(Gp,px-.3,y,pz-.6,px+.3,y+.12,pz+.6,[190,40,40,255]);boxP(Gp,px-.3,y+.12,pz+(end===C.b?-.6:.4),px+.3,y+.3,pz+(end===C.b?-.4:.6),[170,36,36,255]);}
 for(const [px,pz] of LIGHT_POLES)cyl(Gp,px,ty(px,pz),pz,.07,.06,5.2,5,gray(80),{cap:false});}
const LIGHT_POLES=[];for(let x=640;x<=1000;x+=40)for(const z of [244,300])LIGHT_POLES.push([x,z]);
// the string lights between the poles (bulbs drawn by the game at night: lit points)
function bulbs(){const out=[];for(const z of [244,300])for(let x=640;x<1000;x+=40){for(let k=1;k<10;k++){const t=k/10,sag=Math.sin(t*Math.PI)*.9;out.push([x+40*t,5.1-sag,z]);}}
 for(let x=640;x<=1000;x+=80)for(let k=1;k<10;k++){const t=k/10,sag=Math.sin(t*Math.PI)*.8;out.push([x,5.1-sag,244+56*t]);}return out;}
const BULBS=bulbs();
const inFest=(x,z)=>x>FEST.x0&&x<FEST.x1&&z>FEST.z0&&z<FEST.z1;
const LABELS=[['ee:brewhaha','BREW HA HA','#141414','#ffcf3a'],['ee:bhgate','BREW HA HA · COMEDY + CRAFT BEER','#141414','#ffcf3a'],['ee:laughtent','THE LAUGH TENT · OPEN MIC','#5a1a6a','#ffffff'],
 ...TENTS.map(([,name],i)=>['ee:bt'+i,name.toUpperCase(),['#1e3a5a','#2a4a22','#5a1e1e','#3a2a1a','#1a1a1a','#4a3a10'][i],'#ffffff']),
 ...TRUCKS.map(([,,label],i)=>['ee:ft'+i,label,'#ffffff','#1a1a1a'])];
// solid things (for walking into them): [x0,z0,x1,z1]
function solids(){const out=[[STAGE.x0,STAGE.z0,STAGE.x1,STAGE.z1]];for(const [, ,bx,bz] of TENTS)out.push([bx-3.4,bz+2.2,bx+3.4,bz+3]);for(const [tx,tz] of TRUCKS)out.push([tx-3.4,tz-1.2,tx+3.4,tz+1.2]);
 for(let k=0;k<5;k++)out.push([1000+k*1.7-.7,319.3,1000+k*1.7+.7,320.7]);return out;}
Object.assign(exports,{FEST,STAGE,LAUGH,GATE,TENTS,TRUCKS,CORNHOLE,TABLES,COMICS,OPEN_MIC,PASS_PRIZE,JOKE_T,SET_T,comedyAt,dress,BULBS,LIGHT_POLES,inFest,LABELS,solids});
