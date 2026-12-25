// I Love Lucy: Speed It Up a Little! rules (pure). Chocolates ride a belt (s 0..1, the packing hatch is at 1). A tap wraps one, a flick hides it (mouth,
// hat or down the front). Nothing may go through the hatch unwrapped, and when the supervisor looks, nobody may be caught hiding or chewing.
// step(w,dt); tap(w,p,id); hide(w,p,id,'mouth'|'hat'|'blouse'); chew(w,p); w.ev = [[name,...]]
const CAP={mouth:4,hat:6,blouse:6},PATIENCE=9,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
// shifts: waves of [pieces, seconds between them, seconds from end to end]; mix = share of big (two taps), bad (somebody bit it: do NOT wrap, hide it),
// gold (worth five). twist: rev = the belt runs back now and then, dark = the lamp fails, sneeze = chocolates jump, twin = they come in pairs
const SHIFTS=[
 {name:'First Morning',say:'Wrap each one as it goes by. That is the whole job. Nobody has ever failed it.',w:[[10,1.25,9],[14,1,8],[18,.8,7]]},
 {name:'She Liked It',say:'She thinks you are keeping up. This is the worst thing that can happen.',w:[[14,.95,8],[20,.72,7],[26,.55,6.2]]},
 {name:'The Big Ones',say:'Truffles are fat. Fat ones need two goes with the paper.',mix:{big:.3},w:[[14,1,8],[18,.8,7.2],[24,.62,6.6]]},
 {name:'Somebody Bit That',say:'Do not wrap one with a bite in it. Make it disappear.',mix:{bad:.16},w:[[16,.9,8],[22,.7,7],[28,.55,6.4]]},
 {name:'Two by Two',say:'They come in pairs today. Like ark animals, but sticky.',mix:{twin:1,big:.1},w:[[16,1.25,8],[22,1,7.2],[30,.82,6.6]]},
 {name:'The Lamp Again',say:'The lamp has a loose wire and a sense of timing.',twist:'dark',mix:{big:.15,bad:.1},w:[[16,.85,8],[24,.66,7],[30,.52,6.4]]},
 {name:'Reverse Gear',say:'Somebody leaned on the lever. It goes both ways now.',twist:'rev',mix:{big:.15,bad:.1},w:[[18,.8,7.6],[24,.62,6.8],[32,.5,6.2]]},
 {name:'Hay Fever',say:'Do not sneeze on the belt. You will sneeze on the belt.',twist:'sneeze',mix:{big:.2,bad:.1,gold:.05},w:[[18,.78,7.6],[26,.6,6.8],[34,.48,6]]},
 {name:'Valentine’s Rush',say:'Every husband in town forgot until this morning.',mix:{twin:.6,gold:.08,bad:.1},w:[[22,.8,7],[30,.66,6.4],[40,.54,5.8]]},
 {name:'Surprise Inspection',say:'She keeps walking in. She has slippers on. You will not hear her.',look:1,mix:{big:.2,bad:.12},w:[[20,.72,7],[28,.58,6.4],[36,.47,5.8]]},
 {name:'The Night Shift',say:'Dark, backwards and everybody has a cold.',twist:'all',mix:{big:.2,bad:.14,gold:.06},w:[[22,.68,6.8],[30,.54,6.2],[40,.44,5.6]]},
 {name:'Speed It Up a Little!',say:'She said it again. She said it into the megaphone.',look:1,twist:'all',mix:{big:.18,bad:.14,gold:.08,twin:.25},w:[[26,.62,6.4],[36,.48,5.6],[46,.43,5.2]]}];
const ev=(w,...e)=>{w.ev.push(e);};
SHIFTS.forEach((S,i)=>{S.w=S.w.map(([n,g,T],k)=>{const f=(.88-.016*i)*[1,.88,.72][k];return [Math.round(n/f**.8),+(g*f).toFixed(3),+(T*(.96-.012*i)).toFixed(2)];});});
function make(n,{seed=1,workers=1,ease=1,waves=9}={}){const S=SHIFTS[n%SHIFTS.length],h=1+Math.floor(n/SHIFTS.length)*.18;return {n,S,ease:ease*h,t:0,ev:[],rand:rng(seed*977+n*31),waves:S.w.slice(0,waves),wave:-1,left:0,next:0,id:1,pieces:[],patience:PATIENCE,st:'rest',tt:0,dir:1,flip:6,dark:0,darkT:5,sneeze:7,boss:{st:'away',t:0,x:0,mad:0},look:9,who:Array.from({length:workers},()=>({mouth:0,hat:0,blouse:0,cool:0,wrapped:0,hidden:0,missed:0,caught:0,combo:0,best:0,score:0,pose:'ready',pt:0,chew:0,at:.5})),meter:.3,aid:null,over:null,all:0,out:0};}
const zone=(w,s)=>w.who.length>1?(s<.5?0:1):0;
const reach=(w,p,q)=>q.s>.02&&q.s<.985&&(w.who.length<2||zone(w,q.s)===p);
function start(w){w.wave++;const [n,,]=w.waves[w.wave];w.left=Math.round(n*(w.who.length>1?1.35:1));w.next=.4;w.st='run';w.tt=0;w.dir=1;w.flip=5+w.rand()*4;ev(w,'wave',w.wave);}
const T=w=>w.waves[Math.max(0,w.wave)][2]/w.ease,gap=w=>w.waves[Math.max(0,w.wave)][1]*(w.who.length>1?.72:1)/w.ease;
function spawn(w,off=0){const m=w.S.mix||{},r=w.rand();let k='n';if(r<(m.bad||0))k='bad';else if(r<(m.bad||0)+(m.gold||0))k='gold';else if(r<(m.bad||0)+(m.gold||0)+(m.big||0))k='big';w.pieces.push({id:w.id++,k,c:k==='big'?7:Math.floor(w.rand()*7),s:-off,lane:0,need:k==='big'?2:1,done:false,j:0,y:(w.rand()-.5),wob:w.rand()*6});w.all++;}
const pose=(u,p,t=.28)=>{u.pose=p;u.pt=t;};
function anger(w,m,p,why){if(w.over||w.god)return;w.slip=1;w.patience=Math.max(0,w.patience-m);ev(w,'angry',m,p,why);if(w.patience<=0){w.over={won:false};ev(w,'fired');}}
function tap(w,p,id){const u=w.who[p],q=w.pieces.find(e=>e.id===id);if(!q||q.done||!reach(w,p,q)||w.over||u.cool>0)return false;if(q.k==='bad'){u.combo=0;anger(w,1,p,'bite');ev(w,'oops',q.s,p);q.done=true;q.ugly=true;u.cool=.12;return true;}q.need--;q.j=.2;u.cool=.075;u.at=q.s;pose(u,'wrap',.22);if(q.need>0){ev(w,'paper',q.s,p);return true;}q.done=true;q.by=p;u.wrapped++;u.combo++;w.meter=Math.min(1,w.meter+.028);u.best=Math.max(u.best,u.combo);const m=1+Math.min(4,Math.floor(u.combo/8));u.score+=(q.k==='gold'?50:q.k==='big'?20:10)*m;ev(w,'wrap',q.s,p,m,q.k,id);return true;}
function hide(w,p,id,where){const u=w.who[p],i=w.pieces.findIndex(e=>e.id===id),q=w.pieces[i];if(!q||q.done||!reach(w,p,q)||w.over)return false;if(!where)where=u.mouth<CAP.mouth?'mouth':u.hat<=u.blouse&&u.hat<CAP.hat?'hat':u.blouse<CAP.blouse?'blouse':u.hat<CAP.hat?'hat':null;if(!where||u[where]>=CAP[where]){ev(w,'full',q.s,p);pose(u,'full',.4);return false;}const hand=[q,...w.pieces.filter(e=>e!==q&&!e.done&&reach(w,p,e)&&Math.abs(e.s-q.s)<.085)].slice(0,Math.min(3,CAP[where]-u[where]));u.at=q.s;pose(u,where==='mouth'?'stuff':where,.34);for(const e of hand){u[where]++;u.hidden++;u.score+=e.k==='bad'?12:3;w.pieces.splice(w.pieces.indexOf(e),1);ev(w,'hide',e.s,p,where,e.c,e.k);}if(w.boss.st==='look'&&w.boss.t>.35){u.caught++;u.combo=0;anger(w,2,p,'caught');w.boss.mad=1.2;ev(w,'caught',p);}return true;}
// a friend steps in: the last seven before the hatch, one after the other
function help(w){if(w.meter<1||w.over||w.st!=='run')return false;w.meter=0;w.aid={n:7,t:.35};ev(w,'help');return true;}
function chew(w,p){const u=w.who[p];if(u.mouth>0){u.chew+=.55;pose(u,'stuff',.15);ev(w,'chew',p);}}
function step(w,dt){w.ev.length=0;if(w.over)return;w.t+=dt;w.tt+=dt;for(const [p,u] of w.who.entries()){if(u.cool>0)u.cool-=dt;if(u.pt>0){u.pt-=dt;if(u.pt<=0)u.pose=u.mouth>=CAP.mouth?'full':w.pieces.filter(q=>!q.done&&q.s>.3).length>7?'panic':w.boss.st==='look'?'innocent':'ready';}else u.pose=u.mouth>=CAP.mouth?'full':w.pieces.filter(q=>!q.done&&q.s>.3).length>7?'panic':w.boss.st==='look'?'innocent':'ready';if(u.mouth>0){u.chew+=dt*.52;if(u.chew>=1){u.chew=0;u.mouth--;ev(w,'gulp',p);}}}
 const S=w.S,B=w.boss;
 // the supervisor: away, coming (a door, footsteps), looking, off again
 B.t+=dt;if(B.mad>0)B.mad-=dt;if(B.st==='coming'&&B.t>(S.look?1.1:1.6)){B.st='look';B.t=0;ev(w,'look');}else if(B.st==='look'){for(const [p,u] of w.who.entries())if(B.t>.6&&!u.seen&&u.mouth>2){u.seen=1;u.caught++;u.combo=0;B.mad=1.2;anger(w,2,p,'mouth');ev(w,'caught',p);}if(B.t>2.3){B.st='going';B.t=0;for(const u of w.who)u.seen=0;if(w.st==='end'){if(w.wave>=w.waves.length-1){w.over={won:true};ev(w,'won');return;}if(!w.slip&&w.patience<PATIENCE){w.patience++;ev(w,'pleased');}w.slip=0;for(const u of w.who){w.stash=(w.stash||0)+u.hat+u.blouse;u.hat=0;u.blouse=0;u.mouth=0;}ev(w,'faster');}}}else if(B.st==='going'&&B.t>1){B.st='away';B.t=0;if(w.st==='end'){w.st='rest';w.tt=0;}}
 if(w.st==='rest'){if(w.tt>(w.wave<0?1.2:1.3))start(w);return;}
 if(w.st==='run'){const v=dt/T(w),all=S.twist==='all';let dir=1;if(S.twist==='rev'||all){w.flip-=dt;if(w.flip<=0){if(w.dir>0){w.dir=-1;w.flip=1.1;ev(w,'rev');}else{w.dir=1;w.flip=5+w.rand()*5;ev(w,'fwd');}}dir=w.dir>0?1:-.7;}
  if(S.twist==='dark'||all){w.darkT-=dt;if(w.darkT<=0){if(w.dark){w.dark=0;w.darkT=6+w.rand()*5;ev(w,'light');}else{w.dark=1;w.darkT=1.9;ev(w,'dark');}}}if(S.twist==='sneeze'||all){w.sneeze-=dt;if(w.sneeze<=0){w.sneeze=7+w.rand()*5;for(const q of w.pieces)if(!q.done&&q.s>.05){q.s=clamp(q.s+(w.rand()-.35)*.16,.02,.93);q.j=.4;}ev(w,'sneeze');}}
  if(S.look&&B.st==='away'){w.look-=dt;if(w.look<=0){w.look=8+w.rand()*5;B.st='coming';B.t=0;ev(w,'coming');}}
  if(w.left>0&&dir>0){w.next-=dt;if(w.next<=0){w.next+=gap(w);spawn(w);w.left--;if((S.mix?.twin||0)>w.rand()&&w.left>0){spawn(w,.075);w.left--;}}}
  for(let i=w.pieces.length-1;i>=0;i--){const q=w.pieces[i];q.s+=v*dir;if(q.j>0)q.j-=dt;if(q.s<-.2)q.s=-.2;if(q.s>=1){w.pieces.splice(i,1);w.out++;if(!q.done&&q.k!=='bad'){const p=zone(w,.99),u=w.who[p];u.missed++;u.combo=0;ev(w,'miss',p,q.c);anger(w,1,p,'miss');if(w.over)return;}else if(!q.done){ev(w,'miss',zone(w,.99),q.c);anger(w,1,zone(w,.99),'bite');if(w.over)return;}else ev(w,'out',q.by);}}
  if(w.aid){w.aid.t-=dt;if(w.aid.t<=0){const q=w.pieces.filter(e=>!e.done&&e.s>.03).sort((a,b)=>b.s-a.s)[0];w.aid.t=.11;if(--w.aid.n<0)w.aid=null;else if(q){if(q.k==='bad'){w.pieces.splice(w.pieces.indexOf(q),1);ev(w,'hide',q.s,0,'friend',q.c,q.k);}else{q.done=true;w.who[0].score+=6;ev(w,'wrap',q.s,0,1,q.k,q.id,1);}}}}
  if(!w.left&&!w.pieces.length&&B.st==='away'){w.st='end';w.tt=0;B.st='coming';B.t=0;ev(w,'coming');ev(w,'clear',w.wave);}}}
// somebody else's hands: sk 0..1. mem = {t}
function bot(w,p,sk,mem,dt){const u=w.who[p];mem.t=(mem.t??0)-dt;if(mem.t>0||w.st!=='run'||w.dark&&sk<.9)return;const mine=w.pieces.filter(q=>!q.done&&reach(w,p,q)&&q.s>.06).sort((a,b)=>b.s-a.s),q=mine[0];if(w.boss.st!=='away'&&u.mouth>1){chew(w,p);mem.t=.14;return;}if(!q)return;mem.t=(.34-.2*sk)*(1+(w.rand()-.5)*.5)/Math.max(.8,w.ease**.4);const press=mine.filter(e=>e.s>q.s-.2).length;if(q.k==='bad'){if(w.boss.st==='look'&&q.s<.9)return;hide(w,p,q.id);return;}if(w.rand()>.55+.45*sk){mem.t+=.12;return;}if(press>5&&w.meter>=1&&help(w))return;if(press>5&&w.boss.st!=='look'&&w.rand()<.5&&hide(w,p,q.id))return;tap(w,p,q.id);}
const total=w=>w.who.reduce((a,u)=>a+u.score,0),stars=w=>!w.over?.won?0:1+(w.patience>=5?1:0)+(w.patience>=8?1:0);
Object.assign(exports,{CAP,PATIENCE,SHIFTS,make,step,tap,hide,chew,help,bot,total,stars,reach,zone});
