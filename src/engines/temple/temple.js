// LEGENDS OF THE HIDDEN TEMPLE: the Temple Run as a pure simulation (no pictures, no clock of its own; tests/temple-rules.mjs plays it in Node).
// The temple = two storeys of six rooms (like the set on TV), the two entrances one above the other at the end where Olmec sits. Every room has a job that opens its doors; some doorways are walled up tonight.
// Three rooms hide a temple guard: he takes a full pendant, or he takes the runner. Then the partner goes in, through every door that's open already.
// Whoever takes the artifact opens all the doors and sends the guards away: now get out before the three minutes are over.
//   T=makeTemple(seed,{secs,pend:[1,.5],relic:room id}) · step(T,cmds) at 60 Hz, cmds = [{x,y}] taps in room units (RW x RH) or {give:1}
//   T.ev = what happened this tick ([name,...]); T.over/T.won/T.gotRelic; botTap(T,skill,mem) = a computer runner
const {rnd}=require('src/engines/act/rollback.js');
const RW=440,RH=300,FL=258,HZ=60,DT=1/HZ,COLS=6,ROWS=2,INS=[0,6],RUN=222,AUTO_GIVE=3.2;
const SYM=['sun','moon','star','snake','hand','eye'];
// id -> [name, what to do]. The first two are always the ones behind the entrances
const ROOMS={
 ledges:['The Ledges','Climb up and ring the bell'],cave:['The Cave of Sighs','Roll the rocks out of the way'],
 gargoyles:['The Room of the Three Gargoyles','Push in a tongue'],throne:['The Throne of the Pretender','Sit on the throne'],pots:["The King's Storeroom",'Smash the pots, find the key'],
 monkey:['The Shrine of the Silver Monkey','Base, middle, head'],observatory:['The Observatory','Turn the sundial to a door'],kings:['The Tomb of the Headless Kings','Give the right king his head'],
 crypt:['The Crypt','Open the coffin with the sign over the door'],pit:['The Pit of Despair','Wade through, pull the lever'],swamp:['The Swamp','Look under the lily pads'],
 password:['The Room of the Secret Password','Touch the eye, remember the signs'],medusa:["Medusa's Lair",'Put the snakes back on her head'],forest:['The Dark Forest','Reach into the trees'],
 jester:["The Jester's Court",'Hit the lights'],wall:['The Wall Climb','Climb to the top'],mine:['The Mine Shaft','Pull the rope'],heart:['The Heart Room','Put the heart in the statue']};
const IDS=Object.keys(ROOMS),UPONLY=new Set(['wall','mine']),RELIC_OK=['throne','monkey','observatory','kings','medusa','jester','heart','gargoyles','crypt'];
const SIDES={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]},OPP={L:'R',R:'L',U:'D',D:'U'};
const EXIT={L:{x:14,y:FL-52,w:34,h:104,ax:26},R:{x:RW-14,y:FL-52,w:34,h:104,ax:RW-26},U:{x:372,y:46,w:58,h:92,ax:372},D:{x:68,y:FL+16,w:70,h:34,ax:68}};
const pickN=(st,a,n)=>{const l=a.slice(),o=[];while(o.length<n&&l.length)o.push(l.splice(Math.floor(rnd(st)*l.length),1)[0]);return o;},shuf=(st,a)=>pickN(st,a,a.length);
// column 0 is at Olmec's end, on the RIGHT of the picture (world.js). The rooms downstairs are drawn as they are and those upstairs the other way
// round, so a ladder comes up exactly through the hatch above it: upstairs a room's own left leads out, downstairs its own right
const MIR=i=>Math.floor(i/COLS)===1,OUT=i=>MIR(i)?'R':'L',CROSS={L:.5,R:.5,U:.85,D:.6};
const nb=(i,s)=>{const c=i%COLS+SIDES[s][0]*(MIR(i)?-1:1),r=Math.floor(i/COLS)+SIDES[s][1];return c<0||r<0||c>=COLS||r>=ROWS?-1:r*COLS+c;};

function makeTemple(seed,{secs=180,pend=[1,0],relic=null,guards=3,far=[5,8],solo=false}={}){
 const T={rng:(seed|0)||1,t:0,left:secs*HZ,secs,ev:[],over:false,won:false,gotRelic:false,got2nd:false,rooms:[],who:0,pend:[1,pend[1]>=1?1:0],half:pend[1]>=.5&&pend[1]<1,solo,hasRelic:false,entered:[],track:[],caught:0,given:0,relicBy:-1};
 // ---- the rooms: which, where, which doorways are open tonight. Try layouts until the artifact is a proper walk away
 for(let tries=0;;tries++){
  const st=T,mid=pickN(st,IDS.filter(i=>i!=='ledges'&&i!=='cave'&&i!=='monkey'),COLS*ROWS-3).concat('monkey'),spots=shuf(st,[...Array(COLS*ROWS).keys()].filter(i=>!INS.includes(i))),place=Array(COLS*ROWS).fill(null);place[INS[0]]='ledges';place[INS[1]]='cave';
  const ups=mid.filter(i=>UPONLY.has(i)),rest=mid.filter(i=>!UPONLY.has(i));let ok=true;for(const u of ups){const k=spots.findIndex(i=>i>=COLS);if(k<0){ok=false;break;}place[spots.splice(k,1)[0]]=u;}for(const r of rest)place[spots.shift()]=r;if(!ok)continue;
  const edges=[];for(let i=0;i<COLS*ROWS;i++)for(const s of ['R','D']){const j=nb(i,s);if(j>=0)edges.push([i,s,j]);}
  const shut=new Set(pickN(st,edges.map((_,i)=>i),4+Math.floor(rnd(st)*3)));for(const [k,e] of edges.entries())if(shut.has(k)&&(UPONLY.has(place[e[2]])&&e[1]==='D'))shut.delete(k);
  const open=Array.from({length:COLS*ROWS},()=>({}));edges.forEach(([i,s,j],k)=>{open[i][s]=open[j][OPP[s]]=!shut.has(k);});
  const D=dist(open,INS),reach=D.filter(v=>v<99).length;if(reach<9||dist(open,[INS[0]])[INS[1]]>90)continue;// both ways in lead to the artifact
  const cand=[...Array(COLS*ROWS).keys()].filter(i=>D[i]>=far[0]&&D[i]<=far[1]&&(relic?place[i]===relic:RELIC_OK.includes(place[i])));if(!cand.length&&tries<400)continue;
  const at=cand.length?cand[Math.floor(rnd(st)*cand.length)]:D.map((v,i)=>[v<99?v:-1,i]).sort((a,b)=>b[0]-a[0])[0][1];
  T.relicAt=at;const way=path(open,INS,at);
  // guards: one early on the likely way, one later on it, one anywhere; never behind the entrances
  const on=way.filter(i=>i!==at&&!INS.includes(i)),off=[...Array(COLS*ROWS).keys()].filter(i=>D[i]<99&&i!==at&&!INS.includes(i)&&!on.includes(i)),G=[];
  if(on.length)G.push(on[Math.floor(rnd(st)*Math.min(2,on.length))]);const later=on.filter(i=>!G.includes(i));if(later.length&&G.length<guards&&rnd(st)<.78)G.push(later[Math.floor(rnd(st)*later.length)]);const any=shuf(st,(rnd(st)<.36?on:off).concat(off,on).filter((v,i,a)=>!G.includes(v)&&a.indexOf(v)===i));while(G.length<guards&&any.length)G.push(any.shift());
  T.rooms=place.map((id,i)=>{const R={id,i,n:0,solved:false,seen:false,guard:G.slice(0,guards).includes(i)?{on:true,when:rnd(st)<.55?'enter':'solve',side:rnd(st)<.5?-1:1}:null,ex:{},v:{},o:[]};for(const s in SIDES)if(nb(i,s)>=0)R.ex[s]={to:nb(i,s),open:false,wall:!open[i][s]};if(INS.includes(i))R.ex[OUT(i)]={to:-1,open:true,wall:false};furnish(st,R);return R;});
  if(T.half){const h=way.filter(i=>i!==at).slice(0,4);T.halfAt=h[Math.floor(rnd(st)*h.length)];}
  T.way=way;break;}
 T.g={room:-1,who:0,x:60,y:FL,dir:1,act:'stand',at:0,goal:null,carry:null,mash:0,wait:0};T.state='gate';T.sT=0;return T;}
function dist(open,from){const D=Array(COLS*ROWS).fill(99),q=[...from];for(const f of from)D[f]=1;while(q.length){const i=q.shift();for(const s in SIDES)if(open[i][s]){const j=nb(i,s);if(D[j]>D[i]+1){D[j]=D[i]+1;q.push(j);}}}return D;}
function path(open,from,to){const P=new Map(),q=[...from];for(const f of from)P.set(f,-1);while(q.length){const i=q.shift();if(i===to)break;for(const s in SIDES)if(open[i][s]){const j=nb(i,s);if(!P.has(j)){P.set(j,i);q.push(j);}}}const out=[];for(let i=to;i>=0&&P.has(i);i=P.get(i))out.unshift(i);return out;}

// ---------- what stands in a room. o = {id,x,y,w,h,ax (where the runner stands),secs}
const O=(id,x,y,w,h,o={})=>({id,x,y,w,h,ax:x,n:0,...o,secs:(o.secs??.45)*1.2});
function furnish(st,R){const v=R.v,ex=Object.keys(R.ex).filter(s=>!R.ex[s].wall&&!R.ex[s].open),L=[];
 switch(R.id){
  case 'ledges':L.push(O('l0',150,206,96,30,{px:150,py:200,secs:.42}),O('l1',258,154,92,30,{px:258,py:148,secs:.42}),O('l2',166,102,84,30,{px:166,py:96,secs:.42}),O('bell',122,62,46,50,{ax:140,up:2,secs:.4}));break;
  case 'cave':for(let i=0;i<3;i++)L.push(O('rock'+i,128+i*78,FL-24,58,56,{ax:104+i*78,secs:.75}));break;
  case 'gargoyles':{const m=shuf(st,ex.concat('x','x','x').slice(0,Math.max(3,ex.length)));for(let i=0;i<3;i++)L.push(O('g'+i,124+i*94,166,78,130,{to:m[i],secs:.5}));v.want=ex.length;break;}
  case 'throne':L.push(O('throne',220,FL-62,96,130,{secs:1.35}));v.next=shuf(st,ex);break;
  case 'pots':{const k=Math.floor(rnd(st)*6);for(let i=0;i<6;i++)L.push(O('pot'+i,104+(i%3)*78+(i>2?34:0),i>2?168:FL-22,46,54,{key:i===k,secs:.36}));L.push(O('lock',340,150,48,56,{secs:.5}));break;}
  case 'monkey':{const s=shuf(st,[[104,FL-18],[340,FL-18],[318,146],[126,146]]);['base','mid','head'].forEach((p,i)=>L.push(O(p,s[i][0],s[i][1],58,52,{piece:i,secs:.34})));L.push(O('plinth',222,FL-52,92,130,{secs:.36}));v.up=0;v.back=[false,rnd(st)<.6,rnd(st)<.5];v.turned=false;break;}
  case 'observatory':{const f=ex.slice(0,4),slots=shuf(st,[1,2,3,4,5,6,7]);L.push(O('dial',220,176,142,142,{secs:.2}));v.at=0;v.marks=f.map((s,i)=>[slots[i],s]);break;}
  case 'kings':{const e=shuf(st,['sun','moon','star']);for(let i=0;i<3;i++)L.push(O('k'+i,150+i*88,FL-58,70,124,{sym:e[i],secs:.55}));const w=Math.floor(rnd(st)*3);v.sym=e[w];L.push(O('skull',[82,350][Math.floor(rnd(st)*2)],FL-14,46,42,{secs:.34}));break;}
  case 'crypt':{const e=shuf(st,SYM).slice(0,5);v.sym=e[Math.floor(rnd(st)*5)];for(let i=0;i<5;i++)L.push(O('c'+i,92+i*64,FL-60,54,124,{sym:e[i],secs:.55}));break;}
  case 'pit':L.push(O('lever',0,FL-44,42,84,{secs:.4}));break;
  case 'swamp':{const k=Math.floor(rnd(st)*4);for(let i=0;i<4;i++)L.push(O('p'+i,96+i*80,FL-8,66,44,{key:i===k,secs:.55}));break;}
  case 'password':{L.push(O('eye',220,96,64,60,{secs:.3}));for(let i=0;i<4;i++)L.push(O('b'+i,118+i*68,186,56,62,{secs:.26}));v.seq=Array.from({length:3},()=>Math.floor(rnd(st)*4));v.step=0;v.show=0;break;}
  case 'medusa':{const s=shuf(st,[[88,FL-10],[150,FL-10],[300,FL-10],[352,FL-10],[96,150],[344,150]]);for(let i=0;i<3;i++)L.push(O('s'+i,s[i][0],s[i][1],50,42,{snake:1,secs:.3}));L.push(O('medusa',220,152,120,150,{secs:.32}));v.on=0;break;}
  case 'forest':{const k=Math.floor(rnd(st)*4);for(let i=0;i<4;i++)L.push(O('t'+i,92+i*78,164,64,150,{key:i===k,secs:.6}));break;}
  case 'jester':L.push(O('j0',118,120,56,56),O('j1',176,206,56,56),O('j2',220,104,56,56),O('j3',272,206,56,56),O('j4',326,122,56,56));for(const o of L)o.secs=.16;v.lit=Math.floor(rnd(st)*5);v.litT=0;v.hits=0;break;
  case 'wall':v.path=Array.from({length:7},()=>rnd(st)<.5?-1:1);v.k=0;L.push(O('hl',190,150,70,200,{hold:-1,ax:220,secs:.24}),O('hr',256,150,70,200,{hold:1,ax:220,secs:.24}));break;
  case 'mine':v.k=0;L.push(O('rope',220,150,90,220,{secs:.2}));break;
  case 'heart':L.push(O('step',122,186,84,30,{px:122,py:180,secs:.42}),O('heart',112,142,50,52,{ax:122,up:0,upId:'step',secs:.36}),O('statue',262,FL-66,104,140,{secs:.6}));break;}
 R.o=L;}
const ex1=(T,R,s)=>{const e=R.ex[s];if(!e||e.open||e.wall)return false;e.open=true;const o=T.rooms[e.to];if(o)o.ex[OPP[s]].open=true;T.ev.push(['door',s]);return true;};
const solve=(T,R)=>{let n=0;for(const s in R.ex)if(ex1(T,R,s))n++;if(!R.solved){R.solved=true;T.ev.push(['solved',R.id]);}guardUp(T,R,'solve');return n;};
function guardUp(T,R,when){const G=R.guard;if(!G||!G.on||T.hasRelic||G.when!==when&&when!=='force'||T.state!=='run')return;if(G.when==='solve'&&when==='solve'||when==='force'||when==='enter'){G.on=false;T.state='guard';T.sT=0;T.caught++;T.g.goal=null;T.g.act='held';T.g.at=0;G.x=T.g.x;T.ev.push(['guard',R.i,T.pend[T.who]>=1]);}}
const cur=T=>T.rooms[T.g.room];
// leaving a room (or being dragged out of it) with something in your hands: it stays behind
function putDown(T){const g=T.g,R=cur(T),c=g.carry;if(!c||!R)return;g.carry=null;if(c==='key')R.o.push(O('pot9',Math.max(60,Math.min(RW-60,g.x)),FL-12,40,34,{key:true,loose:1,secs:.3}));else{const o=R.o.find(o=>c.piece!==undefined?o.piece===c.piece:c.id?o.id===c.id:o.id===c);if(o)o.gone=false;}}
// what can be tapped here, the nearest first
function under(T,x,y){const R=cur(T);if(!R)return null;let best=null,bd=1e9;const add=(o,m=10,bias=0)=>{const dx=Math.max(0,Math.abs(x-o.x)-o.w/2),dy=Math.max(0,Math.abs(y-o.y)-o.h/2);if(dx<=m&&dy<=m){const d=Math.hypot(x-o.x,y-o.y)*.25+Math.hypot(dx,dy)*3+bias;if(d<bd){bd=d;best=o;}}};
 if(R.i===T.relicAt&&!T.hasRelic)add(relicBox(R),16,-30);if(T.half&&T.halfAt===R.i&&T.who===1)add(halfBox(R),14,-10);for(const o of R.o)if(!o.gone)add(o);for(const s in R.ex)add({...EXIT[s],id:'ex'+s,side:s},12);return best;}
const RB={throne:[320,FL-70],monkey:[220,62],heart:[196,60],kings:[220,60],crypt:[220,62],medusa:[112,84],jester:[82,186],observatory:[84,186],gargoyles:[220,48]};
const relicBox=R=>{const [x,y]=RB[R.id]||[220,78];return {id:'relic',x,y,w:70,h:70,ax:x,secs:.55};};
const halfBox=R=>({id:'half',x:R.i%2?96:344,y:92,w:46,h:46,ax:R.i%2?96:344,secs:.4});
const slow=(T,R)=>R.id==='swamp'?.62:1;
const inPit=x=>x>128&&x<312;
function enter(T,i,from){const g=T.g;g.room=i;const R=T.rooms[i];R.seen=true;if(!T.entered.includes(i))T.entered.push(i);T.track.push([T.who,i]);g.x=from?EXIT[from].ax+(from==='L'?18:from==='R'?-18:0):44;g.y=FL;g.dir=g.x<RW/2?1:-1;g.act='stand';g.at=0;g.goal=null;g.mash=0;T.state='run';T.sT=0;
 if(R.id==='pit'){const o=R.o[0];if(!o.x){o.x=g.x<RW/2?338:102;o.ax=o.x+(o.x>220?-22:22);}}
 T.ev.push(['enter',i,R.id]);}

function step(T,cmds=[]){T.ev=[];if(T.over)return;T.t++;if(T.hold>0){T.hold--;return;}/* the artifact is off its stand: every door flies open, and the clock waits for that shot */T.sT+=DT;const g=T.g;g.at+=DT;
 if(T.state!=='gate'||T.t>1){if(T.state!=='gate')T.left--;if(T.left<=0){T.left=0;T.over=true;T.ev.push(['time']);return;}}
 // ---- outside: which way in?
 if(T.state==='gate'){for(const c of cmds)if(c.in!==undefined&&g.to==null){g.to=INS[c.in?1:0];g.inT=0;T.ev.push(['in',c.in]);}if(g.to!=null){g.inT+=DT;if(g.inT>1.25){const i=g.to;g.to=null;enter(T,i,OUT(i));}}return;}
 const R=cur(T);
 if(T.state==='cross'){if(T.sT>CROSS[T.cross.side]){const {to,side}=T.cross;if(to<0){T.over=true;T.won=T.hasRelic;T.ev.push(['out']);return;}enter(T,to,OPP[side]);}return;}
 // ---- a temple guard has you
 if(T.state==='guard'){const has=T.pend[T.who]>=1||T.gaveT;if(has){const give=cmds.some(c=>c.give||c.x!==undefined)&&T.sT>.55||T.sT>AUTO_GIVE;if(!T.gaveT&&give){T.gaveT=T.sT;T.pend[T.who]=0;T.given++;T.ev.push(['give']);}if(T.gaveT&&T.sT>T.gaveT+.85){T.gaveT=0;T.state='run';T.sT=0;g.act='stand';T.ev.push(['free']);}}
  else if(T.sT>2.3){putDown(T);T.ev.push(['taken',T.who]);if(T.who===0&&!T.solo){T.who=1;T.got2nd=true;T.state='gate';T.g={room:-1,who:1,x:60,y:FL,dir:1,act:'stand',at:0,goal:null,carry:null,mash:0,wait:0};T.sT=0;}else{T.over=true;T.ev.push(['lost']);}}return;}
 // ---- running
 for(const c of cmds)if(c.x!==undefined)tap(T,R,c.x,c.y);
 if(R.guard?.on&&R.guard.when==='enter'&&T.sT>.95&&!T.hasRelic){guardUp(T,R,'enter');return;}
 if(R.id==='password'&&R.v.show>0){R.v.show-=DT;}
 if(R.id==='jester'&&!R.solved){R.v.litT+=DT;if(R.v.litT>1.7){R.v.litT=0;const o=R.v.lit;while(R.v.lit===o)R.v.lit=Math.floor(rnd(T)*5);T.ev.push(['lit']);}}
 if(R.id==='wall'&&R.v.k>0&&!R.solved&&g.act==='climb')g.y=FL-R.v.k*26;
 if(g.wait>0){g.wait-=DT;return;}
 const G=g.goal;if(G){G.o=own(R,G.o);if(G.then)G.then=own(R,G.then);}if(!G){if(g.act==='run')g.act='stand';if(g.act==='wade')g.act='stand';return;}
 // get there
 if(!G.doing){const o=G.o;
  if(o.px!==undefined&&!o.gone){// a ledge: hop onto it from beside or below it
   if(near(g,o)){G.doing=true;G.t=0;G.fx=g.x;G.fy=g.y;g.act='jump';g.at=0;g.dir=o.px<g.x?-1:1;}else if(g.y<FL-4){drop(g);}else walk(T,R,g,o.id==='l0'||o.id==='step'?o.px+(g.x<o.px?-34:34):o.px);return;}
  if(o.upId||o.up!==undefined){const led=R.o.find(q=>q.id===(o.upId||'l'+o.up));if(Math.abs(g.y-led.py)>3||Math.abs(g.x-led.px)>30){g.goal={o:R.id==='heart'?led:nextLedge(R,g),then:o};return;}}
  else if(g.y<FL-4&&R.id!=='wall'){drop(g);return;}
  const ax=o.up!==undefined?g.x:o.ax;if(Math.abs(g.x-ax)>5){walk(T,R,g,ax);return;}
  G.doing=true;G.t=0;g.act=o.side?'reach':actOf(R,o);g.at=0;g.dir=o.x<g.x-2?-1:o.x>g.x+2?1:g.dir;}
 G.t+=DT;const o=G.o;if(o.px!==undefined){const k=Math.min(1,G.t/o.secs);g.x=G.fx+(o.px-G.fx)*k;g.y=G.fy+(o.py-G.fy)*k-Math.sin(k*Math.PI)*26;}
 if(G.t>=(o.side?.12:o.secs)){g.goal=null;g.act='stand';g.at=0;done(T,R,own(R,o),g);if(G.then&&T.state==='run'&&!g.goal)g.goal={o:G.then};}}
// the thing itself in this room (a rewound copy of the state has its own objects)
const own=(R,o)=>o.side||!o.id?o:R.o.find(q=>q.id===o.id)||o;
const near=(g,o)=>{const n=o.id;if(n==='l0'||n==='step')return g.y>FL-4&&Math.abs(g.x-o.px)<70;if(n==='l1')return g.y<206&&g.y>190;if(n==='l2')return g.y<156&&g.y>140;return true;};
const nextLedge=(R,g)=>R.o[g.y>FL-4?0:g.y>190?1:g.y>140?2:2];
const drop=g=>{g.y=Math.min(FL,g.y+DT*620);g.act='fall';};
function walk(T,R,g,ax){let sp=RUN*slow(T,R)*(g.carry?.92:1);if(R.id==='pit'&&inPit(g.x)){sp=34;g.act='wade';if(g.mash>0){sp=330;g.mash-=DT;}g.y=FL+30;}else{if(R.id==='pit')g.y=FL;g.act='run';}const d=ax-g.x;g.dir=d<0?-1:1;g.x+=Math.sign(d)*Math.min(Math.abs(d),sp*DT);}
const actOf=(R,o)=>o.id==='throne'?'sit':/^pot/.test(o.id)?'smash':/^rock/.test(o.id)?'push':o.id==='rope'?'pull':o.hold?'climb':/^(p\d|skull|base|mid|head|s\d)$/.test(o.id)?'bend':'reach';

function tap(T,R,x,y){const g=T.g;if(R.id==='pit'&&inPit(g.x)&&g.goal&&!g.goal.doing){g.mash=.085;T.ev.push(['wade']);}
 let o=under(T,x,y);if(!o&&R.id==='ledges'&&y<FL-40)o=null;
 // fast work: more taps on the same thing while it's being done count double (rope, wall)
 if(g.goal?.doing){if(o&&o.id!==g.goal.o.id||(o&&(o.id==='rope'||o.hold||o.id==='dial'||/^[bj]\d/.test(o.id))))g.next={o};else if(!o)g.next=null;return;}
 g.next=null;if(!o){if(y>60)g.goal={o:{id:'spot',x,y,ax:Math.max(24,Math.min(RW-24,x)),secs:0}};return;}g.goal={o};if(o.id!=='spot')T.ev.push(['go',o.id]);}
const say=(T,m)=>T.ev.push(['msg',m]);
function done(T,R,o,g){const v=R.v,q=()=>{if(g.next){g.goal=g.next;g.next=null;}};
 if(o.id==='spot'){q();return;}
 if(o.side){const e=R.ex[o.side];if(e.open||T.hasRelic){putDown(T);T.state='cross';T.sT=0;T.cross={to:e.to,side:o.side,from:R.i};g.act='run';T.ev.push(['cross',o.side]);}else{T.ev.push(['locked',e.wall]);say(T,e.wall?'WALLED UP!':'LOCKED!');g.wait=.18;}q();return;}
 if(o.id==='relic'){T.hasRelic=T.gotRelic=true;T.relicBy=T.who;T.hold=100;T.ev.push(['relic']);for(const r of T.rooms){r.guard=null;for(const s in r.ex){r.ex[s].open=true;r.ex[s].wall=false;}}return;}
 if(o.id==='half'){T.half=false;T.pend[1]=1;T.ev.push(['half']);return;}
 if(o.px!==undefined){g.x=o.px;g.y=o.py;T.ev.push(['hop']);q();return;}
 if(R.solved&&R.id!=='throne'&&R.id!=='gargoyles'&&R.id!=='observatory'){q();return;}
 switch(R.id){
  case 'ledges':if(o.id==='bell'){T.ev.push(['bell']);solve(T,R);}break;
  case 'cave':o.gone=true;T.ev.push(['rock']);if(R.o.every(r=>r.gone))solve(T,R);break;
  case 'gargoyles':o.n++;if(o.to!=='x'&&ex1(T,R,o.to)){T.ev.push(['tongue',true]);v.want--;if(!R.solved){R.solved=true;T.ev.push(['solved',R.id]);guardUp(T,R,'solve');}}else{T.ev.push(['tongue',false]);if(o.to==='x'){say(T,'NOTHING!');g.wait=.35;}}break;
  case 'throne':if(v.next.length){while(v.next.length&&!ex1(T,R,v.next.shift()));if(!R.solved){R.solved=true;T.ev.push(['solved',R.id]);guardUp(T,R,'solve');}}else T.ev.push(['tongue',false]);break;
  case 'pots':if(o.id==='lock'){if(g.carry==='key'){g.carry=null;T.ev.push(['key']);solve(T,R);}else{T.ev.push(['locked']);say(T,'FIND THE KEY!');g.wait=.18;}}else{o.gone=true;T.ev.push(['pot',o.x,o.y]);if(o.key){g.carry='key';T.ev.push(['found']);say(T,'THE KEY!');}}break;
  case 'forest':case 'swamp':T.ev.push([R.id==='swamp'?'pad':'tree']);o.n=1;if(o.key){T.ev.push(['found']);solve(T,R);}else say(T,R.id==='swamp'?'ONLY A FROG!':'NOTHING IN THERE!');break;
  case 'monkey':if(o.piece!==undefined){if(g.carry){const w=R.o.find(p=>p.piece===g.carry.piece);w.gone=false;}g.carry={piece:o.piece};o.gone=true;T.ev.push(['pick']);}
   else if(g.carry){const p=g.carry.piece;if(p===v.up){g.carry=null;v.up++;v.turned=!v.back[p];T.ev.push(['stone']);if(v.back[p])say(T,'IT\'S BACKWARDS!');else if(v.up===3)solve(T,R);}else{R.o.find(q2=>q2.piece===p).gone=false;g.carry=null;T.ev.push(['wrong']);say(T,p===0?'?':v.up===0?'BASE FIRST!':'MIDDLE FIRST!');g.wait=.25;}}
   else if(v.up>0&&!v.turned){v.turned=true;T.ev.push(['turn']);if(v.up===3)solve(T,R);}
   break;
  case 'observatory':v.at=(v.at+1)%8;T.ev.push(['turn']);{const m=v.marks.find(q2=>q2[0]===v.at);if(m&&ex1(T,R,m[1])&&!R.solved){R.solved=true;T.ev.push(['solved',R.id]);guardUp(T,R,'solve');}}break;
  case 'kings':if(o.id==='skull'){g.carry='skull';o.gone=true;T.ev.push(['pick']);}else if(g.carry==='skull'){if(o.sym===v.sym){g.carry=null;o.n=1;T.ev.push(['stone']);solve(T,R);}else{T.ev.push(['wrong']);say(T,'WRONG KING!');g.wait=.5;}}else say(T,'HE NEEDS A HEAD!');break;
  case 'crypt':if(o.sym===v.sym){o.n=1;T.ev.push(['coffin']);solve(T,R);}else{o.n=2;T.ev.push(['wrong']);say(T,'BATS!');g.wait=.7;}break;
  case 'pit':T.ev.push(['lever']);o.n=1;solve(T,R);break;
  case 'password':if(o.id==='eye'){v.show=1.9;v.step=0;T.ev.push(['eye']);}else{const i=+o.id[1];if(!v.shown&&v.show<=0&&v.step===0&&!v.once){say(T,'TOUCH THE EYE FIRST!');break;}T.ev.push(['glyph',i]);if(i===v.seq[v.step]){v.step++;if(v.step===3)solve(T,R);}else{v.step=0;T.ev.push(['wrong']);say(T,'WRONG SIGN!');v.show=1.9;g.wait=.3;}}if(o.id==='eye')v.once=true;break;
  case 'medusa':if(o.snake){if(g.carry){const w=R.o.find(p=>p.id===g.carry.id);w.gone=false;}g.carry={id:o.id};o.gone=true;T.ev.push(['snake']);}else if(g.carry){g.carry=null;v.on++;T.ev.push(['hiss']);if(v.on===3)solve(T,R);}else say(T,'FIND HER SNAKES!');break;
  case 'jester':if(+o.id[1]===v.lit){v.hits++;v.litT=0;const w=v.lit;while(v.lit===w)v.lit=Math.floor(rnd(T)*5);T.ev.push(['light',v.hits]);if(v.hits>=5)solve(T,R);}else T.ev.push(['dud']);break;
  case 'wall':if(o.hold===v.path[v.k]){v.k++;g.act='climb';T.ev.push(['hold']);if(v.k===7){g.y=FL;solve(T,R);}}else{v.k=Math.max(0,v.k-1);T.ev.push(['slip']);g.wait=.2;}g.y=R.solved?FL:FL-v.k*26;break;
  case 'mine':v.k++;T.ev.push(['rope']);if(v.k>=9)solve(T,R);break;
  case 'heart':if(o.id==='heart'){g.carry='heart';o.gone=true;T.ev.push(['pick']);}else if(o.id==='statue'){if(g.carry==='heart'){g.carry=null;o.n=1;T.ev.push(['heart']);solve(T,R);}else say(T,'HE HAS NO HEART!');}break;}
 q();}

// ---------- a computer runner: knows the map (Olmec told it), does each room's job, is as quick and as clumsy as `skill`
function botTap(T,skill=.6,m={}){m.w=(m.w||0)-DT;if(m.w>0)return [];const rs=lo=>{m.w=lo*(1.5-skill*.75)*(.8+rnd2(m)*.5);},g=T.g;
 if(T.state==='gate'){if(g.to!=null)return [];rs(.6);const open=T.rooms.map(r=>Object.fromEntries(Object.keys(SIDES).map(s=>[s,!!r.ex[s]&&!r.ex[s].wall&&r.ex[s].to>=0])));const w=path(open,INS,T.relicAt);return [{in:w[0]===INS[1]?1:0}];}
 if(T.state==='guard'){if(T.sT<.6)return [];rs(.5);return [{give:1}];}if(T.state!=='run')return [];const R=T.rooms[g.room];
 const at=o=>{const j=(1-skill)*8;return [{x:o.x+(rnd2(m)-.5)*j,y:o.y+(rnd2(m)-.5)*j}];},find=id=>R.o.find(o=>o.id===id);
 if(g.goal&&!(R.id==='pit'&&inPit(g.x))&&!(g.goal.doing&&g.goal.o.id==='rope'))return [];
 if(R.id==='pit'&&inPit(g.x)&&g.goal){rs(.13);return [{x:g.goal.o.x,y:FL}];}
 if(T.half&&T.halfAt===R.i&&T.who===1){rs(.4);return at(halfBox(R));}if(R.i===T.relicAt&&!T.hasRelic){rs(.4);return at(relicBox(R));}
 // where next?
 const open=T.rooms.map(r=>Object.fromEntries(Object.keys(SIDES).map(s=>[s,!!r.ex[s]&&!r.ex[s].wall&&r.ex[s].to>=0])));let side;
 if(T.hasRelic){if(R.ex[OUT(R.i)]?.to===-1)side=OUT(R.i);else{const w=path(open,[R.i],[...INS].sort((a,b)=>path(open,[R.i],a).length-path(open,[R.i],b).length)[0]);side=Object.keys(SIDES).find(s=>nb(R.i,s)===w[1]);}}
 else{const w=path(open,[R.i],T.relicAt);side=Object.keys(SIDES).find(s=>nb(R.i,s)===w[1]);}
 if(R.ex[side].open||T.hasRelic){rs(.3);return at({...EXIT[side]});}
 rs(/wall|mine|jester/.test(R.id)?.2:/observatory|password/.test(R.id)?.26:.42);
 const wrong=rnd2(m)>.62+skill*.36;
 switch(R.id){case 'ledges':return at(g.y>FL-4?find('l0'):g.y>190?find('l1'):g.y>140?find('l2'):find('bell'));case 'cave':return at(R.o.find(o=>!o.gone));
  case 'gargoyles':{const L=R.o.filter(o=>!o.n);return at(L[Math.floor(rnd2(m)*L.length)]||R.o[0]);}case 'throne':return at(find('throne'));
  case 'pots':return at(g.carry==='key'?find('lock'):R.o.find(o=>/^pot/.test(o.id)&&!o.gone));case 'swamp':case 'forest':return at(R.o.find(o=>!o.n)||R.o[0]);
  case 'monkey':return at(g.carry||R.v.up>0&&!R.v.turned?find('plinth'):R.o.find(o=>o.piece===(wrong&&R.v.up<2?R.v.up+1:R.v.up)&&!o.gone)||find('plinth'));case 'observatory':return at(find('dial'));
  case 'kings':return at(g.carry?R.o.find(o=>o.sym&&(wrong?o.sym!==R.v.sym:o.sym===R.v.sym)):find('skull'));case 'crypt':return at(R.o.find(o=>wrong?o.sym!==R.v.sym&&o.n!==2:o.sym===R.v.sym)||R.o[0]);
  case 'pit':return at(find('lever'));case 'password':if(!R.v.once)return at(find('eye'));if(R.v.show>.1)return [];return at(find('b'+(wrong?(R.v.seq[R.v.step]+1)%4:R.v.seq[R.v.step])));
  case 'medusa':return at(g.carry?find('medusa'):R.o.find(o=>o.snake&&!o.gone));case 'jester':return at(find('j'+R.v.lit));case 'wall':return at(find(R.v.path[R.v.k]<0===!wrong?'hl':'hr'));case 'mine':return at(find('rope'));
  case 'heart':return at(g.carry==='heart'?find('statue'):find('heart'));}
 return [];}
// the same shape as the other rounds (moat.js...) for act/rollback.js: a finger's place x 511 = room units; outside, x 0 | 1 = which way in
const {hands,robot}=require('src/engines/temple/input.js');
const sim={init(seed,o){const T=makeTemple(seed,o);T.n=[0,0];return T;},step(T,ins){const c=hands(T,ins)[T.who]||{};step(T,c.tap?[T.state==='gate'?{in:c.x>.5?1:0}:{x:c.x*511,y:c.y*511}]:[]);},
 bot(T,i,sk,m){if(T.who!==i&&!T.solo)return robot({},m);const c=botTap(T,sk,m)[0];if(!c)return robot({},m);if(c.in!==undefined)return robot({tap:true,x:c.in,y:.5},m);return robot({tap:true,x:(c.x??100)/511,y:(c.y??100)/511},m);}};
const rnd2=m=>{m.s=((m.s??77)*1103515245+12345)&0x7fffffff;return m.s/0x7fffffff;};
Object.assign(exports,{sim,INS,MIR,OUT,CROSS,OPP,RW,RH,FL,COLS,ROWS,ROOMS,IDS,RELIC_OK,EXIT,SIDES,OPP,makeTemple,step,botTap,cur,under,relicBox,halfBox,nb,path,SYM,HZ});
