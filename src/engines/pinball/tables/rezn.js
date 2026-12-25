// REZN (Chicago). Table 4 of the band-table series, a machine of its own again.
// Layout: a big open MOON POOL up top. The MOON itself drifts from side to side over three pop bumpers; every hit turns it one phase
// further, and the FULL MOON goes soft and swallows the ball (a magnet) and pulls the sea up: HIGH TIDE, the whole table under water, the
// ball light and slow (physics w.gk / w.drag). In the middle THE DESCENT: R-E-Z-N, four drop targets one BEHIND the other in a deep lane,
// and at the bottom of it the MONOLITH that keeps the balls for BURDEN MULTIBALL. Left the CYCLE ramp: a wireform that winds once round
// itself before it brings the ball home to the left inlane. Right the bell of THE SAX: the ball goes up through the horn and is blown
// out of the mouthpiece into the pool. Left orbit with the UNDERTOW spinner, a one-way return lane on the right, the TEMPLE saucer
// (six album modes), four BAND targets, left outlane kickback. Rules: tables/reznRules.js.
const {tableBuilder,arc,spline}=require("src/engines/pinball/build.js");
const MOON={x:236,y:196,swing:80,r:23};

function buildTable(){
 const T=tableBuilder({id:'rezn',name:'REZN',W:514,H:1067,gravity:1300,slope:6.5,drainY:1040,timeScale:.85});
 const m=p=>[472-p[0],p[1]];
 // Cabinet + shooter lane.
 T.wall([[12,880],[12,256],...arc(256,256,244,180,360,36).slice(1),[500,1062]],{look:'wood',r:3});
 T.wall([[460,1062],[460,342]],{look:'rail',r:3});
 T.wall([[460,1062],[500,1062]],{look:'none',r:3});
 T.gate('shooterGate',[460,338],[499,302],[0,-1]);
 T.plunger(463,497,1010,{travel:36,vmin:950,vmax:3600,auto:2900});
 // Left orbit: up the wall and over the arch. The inner guide stops at eleven o'clock, so a soft plunge drops into the pool.
 T.wall([[66,540],[66,256],...arc(256,256,190,180,234,12).slice(1)],{look:'rail',r:4});
 T.post(66,540,6);T.post(...arc(256,256,190,234,234,1)[0],5);
 T.trigger('orbit',[16,330],[62,330]);T.spinner('undertow',[16,462],[62,462],{label:'UNDERTOW'});
 // Right: the return lane (down only) and its divider.
 T.wall([[412,268],[412,540]],{look:'rail',r:4});T.post(412,268,6);
 T.trigger('lane',[416,420],[457,420]);T.gate('laneGate',[416,552],[457,552],[0,1]);
 // ---- MOON POOL: the drifting moon and three pops.
 T.toy('moon',MOON.x,MOON.y,{w:62,h:62,speed:46,label:'MOON',segs:[[MOON.x,MOON.y,MOON.x,MOON.y,MOON.r]]});
 T.magnet('moonPull',MOON.x,MOON.y,{r:92,force:15000,holdT:2,fling:[120,520]});
 T.flag('water');T.flag('phase');
 T.bumper('pop1',172,322,{r:24}).bumper('pop2',254,350,{r:24}).bumper('pop3',336,314,{r:24});
 // ---- THE DESCENT: a deep lane, four drops one behind the other, the MONOLITH at the end (peaked roof, nothing can rest on it).
 T.wall([[234,602],[234,436],[260,412],[286,436],[286,602]],{look:'rail',r:4});T.post(234,602,5).post(286,602,5);
 T.drops('rezn',[582,552,522,492].map(y=>[[241,y],[279,y]]),{labels:['R','E','Z','N']});
 T.hole('monolith',260,452,{r:15,hold:1.1,eject:[0,900],label:'MONOLITH'});
 // ---- the CYCLE ramp (left) and its winding wire down to the left inlane.
 T.wall([[98,598],[98,530]],{look:'plastic',r:4}).wall([[150,598],[150,530]],{look:'plastic',r:4});T.post(98,598,5).post(150,598,5);
 T.wall([[70,506],[98,530]],{look:'plastic',r:4});
 T.rail('cycle',spline([[124,522,0],[122,452,26],[128,392,52],[146,342,72]],8),{look:'plastic',width:46,color:'#7a5cff',label:'THE CYCLE',exit:{next:'helix'}});
 T.rail('helix',spline([[146,342,72],[142,314,82],[110,296,90],[76,318,94],[76,356,92],[110,376,88],[142,352,84],[136,312,80],[100,292,76],[60,316,70],[42,392,58],[36,480,46],[36,580,33],[46,680,19],[62,744,8],[72,790,0]],8),{look:'wire',width:30,color:'#34e0d8',noEntry:true,exit:{minOut:380}});
 // ---- THE SAX (right): the bell is a peaked pocket; the ball rides up inside the horn and is blown out into the pool.
 T.wall([[360,592],[360,540],[386,524],[412,540],[412,592]],{look:'plastic',r:4});T.post(360,592,5).post(412,592,5);
 T.hole('bell',386,562,{r:16,hold:.8,toRail:'horn',railSpeed:520});
 T.rail('horn',spline([[386,562,0],[388,500,16],[390,430,28],[391,360,36],[388,306,40],[374,268,38],[352,250,28],[338,248,10],[330,250,0]],10),{look:'horn',width:30,noEntry:true,carry:520,hidden:true,exit:{minOut:900}});
 // ---- the BAND: one target each. Sides under the orbit and the lane, and beside the mouth of the Descent.
 [['bGtr',[17,610],[40,652],62,626],['bBass',[207,606],[228,606],218,628],['bDrum',[292,606],[313,606],302,628],['bSax',[455,610],[432,652],410,626]].forEach(([id,a,b,lx,ly])=>{T.standup(id,a,b,{label:{bGtr:'GTR',bBass:'BASS',bDrum:'DRUM',bSax:'SAX'}[id],color:'#ff8a4a'});T.lamp(id,lx,ly,{r:6,color:'#ff8a4a'});});
 // lamps for the big shots
 T.lamp('cycleArrow',124,624,{shape:'arrow',r:13,color:'#8f74ff',label:'CYCLE'});T.lamp('cycleJ',124,656,{r:8,color:'#ff3d8a',label:'JACKPOT'});
 T.lamp('monoArrow',260,628,{shape:'arrow',r:13,color:'#f4eccf',label:'DESCEND'});[0,1,2].forEach(i=>T.lamp('lock'+i,242+i*18,654,{r:6,color:'#ff8a4a'}));
 T.lamp('bellArrow',372,624,{shape:'arrow',r:13,color:'#ffc24a',label:'BLOW'});T.lamp('bellJ',372,656,{r:8,color:'#ff3d8a',label:'JACKPOT'});
 T.lamp('tideArrow',39,520,{shape:'arrow',r:11,color:'#34e0d8',label:'ORBIT'});T.lamp('undertow',39,492,{r:6,color:'#34e0d8'});
 // the moon's eight phases in a ring round THE INFINITE DREAM
 for(let i=0;i<8;i++){const a=(-90+i*45)*Math.PI/180;T.lamp('ph'+i,236+Math.cos(a)*30,716+Math.sin(a)*30,{r:6.5,color:'#f4eccf'});}
 T.lamp('dream',236,716,{r:15,shape:'star',color:'#d85cff',label:'DREAM'});
 // the TEMPLE saucer (album modes), right above the inlane
 T.hole('temple',372,712,{r:16,maxSpeed:1500,hold:1,eject:[-420,520],label:'TEMPLE'});
 T.lamp('tmAlbum',322,684,{r:8,color:'#ffc24a',label:'ALBUM'});T.lamp('tmEB',322,714,{r:8,color:'#ff8a4a',label:'EXTRA BALL'});
 // Lower playfield (mirrored), slings, flippers, left outlane kickback.
 const lower=(f)=>{T.wall([f([12,880]),f([110,976])],{look:'wood',r:3});T.wall([f([50,722]),f([50,850]),f([134,930])],{look:'rail',r:3});T.post(...f([50,722]),6);};
 lower(p=>p);lower(m);
 T.sling('slingL',[94,762],[94,830],[132,868]);T.sling('slingR',m([94,762]),m([94,830]),m([132,868]));
 T.post(94,762,6).post(...m([94,762]),6);
 T.flipper('flipL',148,946,{len:74,rest:30,up:-28,input:0});
 T.flipper('flipR',324,946,{len:74,rest:150,up:208,input:1});
 T.rollover('inL',72,812,{r:10});T.rollover('inR',400,812,{r:10});
 T.kickback('kickback',31,858,[0,-2500]);T.rollover('outR',441,858,{r:10});
 T.lamp('kickback',31,812,{r:8,color:'#ff5a3c',label:'KICK'});T.lamp('outR',441,812,{r:7,color:'#ff5a3c'});
 T.lamp('inL',72,780,{r:7,color:'#34e0d8'});T.lamp('inR',400,780,{r:7,color:'#34e0d8'});
 // the six records, bonus X, shoot again
 ['#ff5a2c','#2f8cff','#d85cff','#f4eccf','#ff8a4a','#34e0d8'].forEach((c,i)=>T.lamp('al'+i,161+i*30,774+Math.abs(i-2.5)*-3,{r:8,color:c}));
 ['2','3','4','5','6'].forEach((t,i)=>T.lamp('bx'+t,[162,196,236,276,310][i],[812,804,800,804,812][i],{r:9,color:'#7a5cff',label:t+'X'}));
 T.lamp('shootAgain',236,895,{r:12,color:'#ff5a3c',label:'SHOOT AGAIN'});
 T.gi([[70,740],[402,740],[110,900],[362,900],[40,620],[432,620],[190,560],[330,500],[236,250],[120,200],[360,200],[236,110],[440,430],[236,690],[300,50],[180,50]],{color:'#d8d0ff'});
 T.flasher('fMoon',236,60,{color:'#f4eccf',r:8}).flasher('fSax',430,250,{color:'#ffc24a'}).flasher('fCycle',88,230,{color:'#8f74ff'}).flasher('fMono',260,392,{color:'#ff8a4a',r:7}).flasher('fTide',330,80,{color:'#34e0d8'});
 return T.def;
}
const {rules}=require("src/engines/pinball/tables/reznRules.js");
const {art}=require("src/engines/pinball/tables/reznArt.js");
const {dmdScenes}=require("src/engines/pinball/tables/reznDmd.js");
const {songs}=require("src/engines/pinball/tables/reznMusic.js");
const {audio}=require("src/engines/pinball/tables/reznAudio.js");
const POOL={x:236,y:230},LANE={x:260,y:520},CENTRE={x:236,y:716},SAX={x:388,y:420};
const cues={
 jackpot:m=>{m.show('radial',1.4,CENTRE);m.giOff(.9);m.flash('all',5);},
 moon:m=>{m.flash('fMoon',2);m.show('radial',.7,POOL);},
 full:m=>{m.flash('all',7);m.show('implode',2,POOL);m.giOff(2);},
 tide:m=>{m.show('sweepUp',2.4,{loop:.8});m.flash('fTide',6);m.giOff(1.4);},
 descend:m=>{m.show('sweepUp',.7);m.flash('fMono',2);},
 lock:m=>{m.flash('fMono',6);m.show('implode',1.2,LANE);m.giOff(.6);},
 burden:m=>{m.show('strobe',1);m.show('sweepDown',2.6,{loop:.6});m.giOff(1.8);m.flash('all',8);},
 cycle:m=>{m.show('chase',1,{arms:2,speed:12});m.flash('fCycle',4);},
 sax:m=>{m.show('sweepUp',.9);m.flash('fSax',5);},
 wave:m=>{m.show('sweepRight',.9);m.flash('fTide',3);},
 band:m=>{m.show('sparkle',1.2);m.flash('all',2);},
 fire:m=>{m.show('strobe',.8);m.flash('fSax',4);m.flash('fMono',4);},
 eye:m=>{m.show('radial',1,CENTRE);m.flash('fCycle',3);},
 temple:m=>{m.show('sweepUp',1.2);m.flash('all',4);},
 dream:m=>{m.show('chase',3,{arms:4,speed:9});m.flash('all',10);m.giOff(1);},
 extra:m=>{m.show('blink',1.6);m.flash('all',8);},
 skill:m=>{m.show('sweepUp',.8);m.flash('fMoon',2);},
 save:m=>{m.show('sweepUp',.7);},
};
// shots the test bot must be able to make (tests/pinball-sim.mjs)
const simChecks=['bumper','sling','spin','drop','junction:cycle','rail:helix','hole:bell','rail:horn','hole:temple','standup','trigger:orbit','toy:moon'];
Object.assign(exports,{buildTable,rules,art,dmdScenes,songs,audio,cues,simChecks,MOON,id:'rezn',title:'REZN'});
