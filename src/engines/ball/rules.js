// Baseball, the rules side (ROADMAP R103): pitches, the swing, the count, ratings and the CPU's brains. Pure: Node tests it (tests/ball-sim.mjs).
// Units are feet and seconds: home plate (0,0), x toward first base, y out to centre field, z up. A pitch crosses the plate in ZONE units: u -1..1 across
// (left..right seen from behind the plate), v -1..1 (knees..letters). The flight of a hit ball and the bases come from baseballRules.js.
const B=require('src/engines/baseballRules.js');
const {clamp,BASES,POSITIONS,ratings:base,hash,flight,ballAt,intercept,tally,walk,newCount}=B,D2R=Math.PI/180;
// bu/bv = how far it moves late (zone units; + = to the right / up). A right-hander: curves and sliders run right, away from the batter.
const PITCHES={
 fast:{name:'FASTBALL',short:'FAST',mph:94,bu:0,bv:.12,col:'#ff5a4a'},
 sinker:{name:'SINKER',short:'SINK',mph:90,bu:-.4,bv:-.55,col:'#ff9a3a'},
 cutter:{name:'CUTTER',short:'CUT',mph:89,bu:.42,bv:-.05,col:'#ffcf3a'},
 slider:{name:'SLIDER',short:'SLIDE',mph:85,bu:1.05,bv:-.35,col:'#6ae04a'},
 curve:{name:'CURVE',short:'CURVE',mph:77,bu:.4,bv:-1.5,col:'#4ac8ff'},
 change:{name:'CHANGE-UP',short:'CHANGE',mph:80,bu:-.2,bv:-.45,col:'#c07aff'},
 split:{name:'SPLITTER',short:'SPLIT',mph:86,bu:0,bv:-1.1,col:'#ff7ac8'},
 knuckle:{name:'KNUCKLEBALL',short:'KNUCK',mph:66,bu:0,bv:-.5,col:'#e8e8e8',wobble:.42},
 heat:{name:'WILD THING',short:'WILD!',mph:102,bu:0,bv:.3,col:'#ff2a10',wild:.35},
 eephus:{name:'EEPHUS',short:'EEPHUS',mph:52,bu:0,bv:-1.9,col:'#8affd0'}};
const PITCH_SLOW=2.3,REL={x:-1.7,y:54.5,z:5.9},PLATE={hw:1.12,z0:1.35,z1:3.95};   // the game's zone is a little bigger than the rule book's: thumbs
const zoneXYZ=(u,v,y=0)=>({x:u*PLATE.hw,y,z:(PLATE.z0+PLATE.z1)/2+v*(PLATE.z1-PLATE.z0)/2});
const pitchTime=(mph,slow=PITCH_SLOW)=>54.5/(mph*1.4667)*slow;
// what a pitcher throws: always the fastball, three more by who he is; Wild Thing and friends have their own
const SIGNATURE={'ml-vaughn':['heat','fast','slider','change'],'ml-eddie-harris':['fast','knuckle','curve','split'],bugs:['eephus','change','curve','fast'],homer:['fast','eephus','sinker','change']};
function arsenal(id){if(SIGNATURE[id])return SIGNATURE[id];const P=['sinker','cutter','slider','curve','change','split','slider','curve','change','knuckle'],out=['fast'];let h=hash(id+':arm');while(out.length<4){const k=P[h%P.length];if(!out.includes(k))out.push(k);h=Math.imul(h^h>>>13,1540483477)>>>0;}return out;}
// a pitch from a choice: aim (u,v), how well the release was timed (0 perfect .. 1 awful) and the arm; {kind,u,v,mph,T,bu,bv,w}
function makePitch(kind,u,v,miss,r,tired,rand,slow=PITCH_SLOW){const P=PITCHES[kind]||PITCHES.fast,wild=P.wild||0,sp=(.05+(1.05-r.control)*.22+miss*.55+tired*.16+wild*(.3+rand()*.5))*(rand()<.5?.6:1),a=rand()*7;
 // a badly missed release also drifts back over the middle: a meatball
 const fat=miss>.55&&rand()<.5,mph=P.mph+(r.velo-.62)*13-tired*5-miss*2.5+(rand()-.5)*2,k=1-miss*.35-tired*.15;
 return {kind,u:clamp((fat?u*.4:u)+Math.cos(a)*sp,-2.6,2.6),v:clamp((fat?v*.4:v)+Math.sin(a)*sp,-2.8,2.4),mph:Math.round(mph),T:pitchTime(mph,slow),bu:P.bu*k,bv:P.bv*k,w:P.wobble||0,ph:rand()*6};}
// the ball in feet on its way in: k 0 at the hand, 1 over the plate (it goes on to the mitt). It leaves the hand on the line it would keep without its break.
function pitchPos(p,k,su=0,sv=0){const E=zoneXYZ(p.u+su,p.v+sv),h=(PLATE.z1-PLATE.z0)/2,bx=p.bu*PLATE.hw,bz=p.bv*h,c=k*k*k,wob=p.w?Math.sin(k*13+p.ph)*p.w*(1-k)*k*2.6:0,arc=p.kind==='eephus'?Math.sin(Math.min(1,k)*Math.PI)*9:Math.sin(Math.min(1,k)*Math.PI)*(1.1+(95-p.mph)*.03);
 return {x:REL.x+(E.x-bx-REL.x)*k+bx*c+wob,y:REL.y*(1-k),z:REL.z+(E.z-bz-REL.z)*k+bz*c+arc*(k<1?1:0)+wob*.6};}
const inZone=(u,v)=>Math.abs(u)<=1.04&&Math.abs(v)<=1.04;
// ---- the swing. dt = when the bat was there minus when the ball was (s, + late). aim (u,v) = the middle of the barrel. kind: 'swing' | 'power' | 'bunt'
const WIN=.125,BARREL={u:.98,v:.86};
function barrel(r,kind){const k=(.78+.36*r.contact)*(kind==='power'?.76:1);return {u:BARREL.u*k,v:BARREL.v*k};}
function contact(p,dt,aim,kind,r,rand,help=0){const g=()=>(rand()+rand()+rand()-1.5)*.95,b=barrel(r,kind),W=WIN*(kind==='power'?.86:1)*(1+help*.35)*(.9+.2*r.contact),du=p.u-aim.u,dv=p.v-aim.v;
 if(kind==='bunt'){if(Math.abs(du)>1.25||Math.abs(dv)>1.1)return {kind:'miss'};const good=1-Math.min(1,Math.abs(dv)/1.1),th=(aim.u*30+g()*34)*D2R;if(rand()>.62+good*.35)return {kind:'foul',theta:(rand()<.5?-1:1)*(60+rand()*25)*D2R,phi:30+rand()*30,mph:35,q:0};
  return {kind:Math.abs(th)>45*D2R?'foul':'fair',theta:th,phi:-6+(1-good)*30*(rand()<.5?0:1),mph:24+rand()*14,q:good*.3,bunt:true};}
 const d=Math.hypot(du/b.u,dv/b.v),lt=Math.abs(dt)/W;if(lt>1||d>1)return {kind:'miss',dt,d,early:dt<0};
 const qt=1-Math.pow(lt,1.7),qd=1-Math.pow(d,1.9),q=clamp(qt*qd,0,1),theta=(clamp(dt/W,-1,1)*66+du*-6+g()*(15-9*q))*D2R,lift=dv/b.v;
 // under the middle of the ball lifts it, over it beats it into the ground
 const phi=clamp(12+lift*36+g()*(13-6*q)+(kind==='power'?6:0),-35,72);
 if(q<.2)return {kind:'foul',theta:(dt<0?-1:1)*(58+rand()*28)*D2R,phi:clamp(phi+18,8,75),mph:48+rand()*18,q,tip:rand()<.35,d,dt};
 const mph=clamp(56+47*Math.pow(q,.8)+27*(r.power-.55)+(kind==='power'?11:0)+(rand()-.5)*6,38,121);
 return {kind:Math.abs(theta)>45*D2R?'foul':'fair',theta,phi,mph,q,d,dt,barrel:q>.78};}
// ---- people
const ratings=(id,over)=>{const r=base(id,over);return {...r,glove:over?.glove??(.35+((hash(id+':glove')>>>3)&255)/255*.6)};};
const lineOf=(id,r)=>{const h=hash(id+':line');return {avg:Math.round(212+r.contact*108+(h%17)),hr:Math.round(3+r.power*r.power*46+(h>>>5)%5),rbi:Math.round(24+r.power*70+(h>>>9)%14),sb:Math.round(r.speed*r.speed*44),num:h%68+1,era:(5.6-r.control*3.1+((h>>>11)%60)/100).toFixed(2)};};
// ---- the CPU
function cpuPitch(kinds,count,skill,rand){const ahead=count.s===2&&count.b<3,behind=count.b>=3,off=kinds.filter(k=>k!=='fast'),kind=behind&&rand()<.7?'fast':ahead&&rand()<.7?off[Math.floor(rand()*off.length)]:kinds[Math.floor(rand()*kinds.length)];
 const e=behind?1.12:ahead?1.45:1.3,a=rand();let u=(rand()<.5?-1:1)*e*(.35+.65*rand()),v=(rand()*2-1)*e;if(ahead&&PITCHES[kind].bv<-.4){v=-1.1-rand()*.4;u*=.6;}if(a<.12*(1.2-skill)){u*=.2;v*=.2;}return {kind,u,v,miss:clamp((rand()+rand()-.55)*(1.05-skill)*1.1,0,1)};}
// it sees where the pitch seems to be going at 60% of the way, guesses the break and decides; null = let it go. {at: seconds after the ball is over the plate, u, v, kind}
function cpuSwing(p,count,skill,r,rand,{power=true}={}){const g=()=>(rand()+rand()+rand()-1.5)*.9,late=.4,read=.25+.75*skill,eu=p.u-p.bu*late*(1-read*rand())+g()*.55*(1.15-skill),ev=p.v-p.bv*late*(1-read*rand())+g()*.55*(1.15-skill),looks=inZone(eu*.94,ev*.94);
 const go=looks?(count.s===2?.93:count.b===3&&count.s<2?.42:.6):(count.s===2?.4:.15)*(1.35-skill*.8);if(rand()>go)return null;
 const fooled=p.mph<84&&rand()<.42-skill*.3?-.055-.04*rand():0;return {at:fooled+g()*(.3-.13*skill),u:eu*.6+p.u*.4+g()*.7*(1.2-skill),v:ev*.6+p.v*.4+g()*.75*(1.2-skill),kind:power&&r.power>.62&&count.s<2&&rand()<.42?'power':'swing'};}
Object.assign(exports,{...B,PITCHES,PITCH_SLOW,REL,PLATE,zoneXYZ,pitchTime,arsenal,makePitch,pitchPos,inZone,WIN,barrel,contact,ratings,lineOf,cpuPitch,cpuSwing,clamp,BASES,POSITIONS,D2R,flight,ballAt,intercept,tally,walk,newCount,hash});
