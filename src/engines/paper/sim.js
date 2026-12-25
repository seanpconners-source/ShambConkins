// Paper Route (id paper-route): the rules of a morning. Metres: z = up the street, x = to the rider's right. Road |x|<4, sidewalks to 6.6,
// lawns to 12, house fronts at 12.2. Both sides have houses; the bright ones have a subscription.
//   w=make(n,{seed,ids,short}) · steer(w,x) speed(w,k 0..1) hop(w) toss(w,target | {x,y,z}) · step(w,dt) · w.ev · targets(w)
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;
const LOT=17,FRONT=12.2,EDGE=6.3,REACH=21,BAG=14;
// houses: which kinds stand in the street; sky: light and weather; foes: what gets in the way; ride: speed range; need: share of papers
const DAYS=[
 {name:'Monday, Maple Lane',say:'A quiet street. Eleven subscribers, one dog, no excuses.',sky:'morning',houses:['colonial','ranch','cottage'],foes:['can','cone','dog','car'],dense:.5,lots:11,need:.5,ride:[5,8.4]},
 {name:'Tuesday, Bin Day',say:'Everybody put the bins out. All of them. Everywhere.',sky:'noon',houses:['ranch','colonial','brick'],foes:['can','can','hydrant','skater','car'],dense:.62,lots:12,need:.55,ride:[5,8.8]},
 {name:'Wednesday, Suds Road',say:'Rain. Wet brakes, wet papers, one very wet dog.',sky:'rain',houses:['cottage','brick','colonial'],foes:['puddle','dog','van','car','hydrant'],dense:.64,lots:12,need:.55,ride:[5.2,9.2]},
 {name:'Thursday, Leaf Street',say:'Autumn. Under every heap of leaves there is a hedgehog or a pothole.',sky:'autumn',houses:['colonial','manor','cottage'],foes:['leaves','mower','dog','skater','car'],dense:.68,lots:13,need:.6,ride:[5.4,9.6]},
 {name:'Friday, Film Star Drive',say:'You have seen these houses before. Do not ask what is in the basement.',sky:'sunset',houses:['manor','balloon','pinkhouse','brick'],foes:['van','tire','cone','dog','car'],dense:.7,lots:13,need:.6,ride:[5.6,10]},
 {name:'Saturday, Cartoon Crescent',say:'The whole town is outside doing something stupid.',sky:'noon',houses:['pinkhouse','balloon','ranch','colonial'],foes:['skater','mower','tire','can','dog','car'],dense:.78,lots:13,need:.62,ride:[5.8,10.4]},
 {name:'Fog on Elm',say:'Nobody sleeps on this street. They still want the crossword.',sky:'fog',houses:['manor','colonial','cottage'],foes:['reaper','dog','cone','car','leaves'],dense:.74,lots:14,need:.64,ride:[5.8,10.4]},
 {name:'Snow Day',say:'School is closed. The news is not.',sky:'snow',houses:['cottage','brick','manor'],foes:['ice','snowman','dog','van','car'],dense:.78,lots:14,need:.66,ride:[5.8,10.6]},
 {name:'Halloween Night',say:'It is dark, everybody is awake, and one of them is not wearing a costume.',sky:'night',houses:['manor','manor','cottage','balloon'],foes:['pumpkin','reaper','dog','car','tire'],dense:.84,lots:15,need:.68,ride:[6,11]},
 {name:'Sunday Edition',say:'Four times the paper. A storm warning. Every dog in town.',sky:'storm',houses:['colonial','manor','brick','pinkhouse','balloon'],foes:['twister','dog','van','tire','can','car','mower'],dense:.95,lots:16,need:.7,ride:[6.2,11.4]}];
const SOLID={can:.5,cone:.35,hydrant:.4,snowman:.6,pumpkin:.5,car:1.15,van:1.3,mower:.7,skater:.5,tire:.5,dog:.5,reaper:.6,leaves:.8,puddle:.9,ice:1,hole:.6};
const LOW=new Set(['can','cone','hydrant','pumpkin','tire','dog','leaves','puddle','ice','hole','mower']);// a bunny hop clears these
const LOWH=new Set(['ranch','cottage','pinkhouse']);// one floor: two windows
function make(n,{seed=1,ids=[],short=0}={}){const D=DAYS[n%DAYS.length],r=rng(seed*7331+n*103+9),lots=short||D.lots,H=[],O=[],B=[];let q=0;
 for(let i=0;i<lots;i++)for(const s of [-1,1]){const z=26+i*LOT+(r()-.5)*1.6,k=D.houses[Math.floor(r()*D.houses.length)];H.push({i:H.length,s,z,k,sub:false,hue:Math.floor(r()*8),flip:r()<.5,done:0,broke:LOWH.has(k)?[0,0]:[0,0,0,0],who:null,mood:0,gar:r()<.5?1:-1});}
 // a good half of them read the paper, never too many empty ones in a row
 let gap=0;for(const h of H){h.sub=r()<.48||gap>=3;gap=h.sub?0:gap+1;}for(const h of H)if(h.sub)h.who=ids[q++%Math.max(1,ids.length)]||null;
 const len=26+lots*LOT,add=(k,x,z,o={})=>O.push({k,x,z,x0:x,z0:z,t:0,...o});
 for(let z=30;z<len-6;z+=(9.5-5.2*D.dense)*(.7+r()*.7)){const k=D.foes[Math.floor(r()*D.foes.length)],s=r()<.5?-1:1;
  if(k==='car')add(k,r()<.55?-2:2,z+26,{v:0,hue:Math.floor(r()*6)});else if(k==='van')add(k,s*13,z,{s,v:0,wait:1});else if(k==='dog')add(k,s*(8+r()*3),z,{s,home:s*9,chase:0});else if(k==='skater')add(k,s*5.3,z+14,{s,v:-3.2,ph:r()*6});else if(k==='mower')add(k,s*8,z,{s,ph:r()*6});else if(k==='tire')add(k,s*11,z,{s,wait:1});else if(k==='reaper')add(k,s*7,z+4,{s,ph:r()*6});else if(k==='twister')add(k,(r()-.5)*8,z+10,{ph:r()*6});
  else add(k,r()<.6?s*(4.7+r()*1.5):(r()-.5)*6.4,z);}
 for(let i=0,z=48;z<len-10;z+=30+r()*12,i++)B.push({x:(r()<.5?-1:1)*(4.8+r()*1.1),z,got:false});
 // the training course after the last house: ramps, ditches, targets on stands
 const C={z0:len+6,ramps:[],ditch:[],marks:[],walls:[]};let z=C.z0+16;for(let i=0;i<(short?2:4);i++){const x=(r()-.5)*5;C.ramps.push({x,z});C.ditch.push({z:z+4.6,w:3.4});for(const s of [-1,1])C.marks.push({x:s*(8+r()*2.5),y:1.7,z:z+11+r()*3,hit:0});z+=23;}C.end=z+4;
 for(let i=O.length-1;i>=0;i--)if(O[i].z>len-4)O.splice(i,1);// nothing parks on the training course
 const w={n,D,r,H,O,B,C,len,t:0,z:0,x:0,y:0,vy:0,v:D.ride[0],k:.45,want:0,vx:0,air:0,papers:BAG,fly:[],score:0,made:0,box:0,smash:0,lives:5,stun:0,safe:1.5,hop:0,combo:0,best:0,trick:0,bark:0,ev:[],over:null,subs:H.filter(h=>h.sub).length,bonus:0,marks:0,course:false};
 return w;}
const mult=w=>1+Math.min(4,Math.floor(w.combo/3))*.25;
function steer(w,x){w.want=clamp(x,-EDGE,EDGE);}function speed(w,k){w.k=clamp(k,0,1);}
function hop(w){if(w.over||w.stun>0||w.y>0)return false;w.vy=5.4;w.y=.01;w.ev.push(['hop']);return true;}
// everything a paper can aim at from here: {k,x,y,z,ref}
function targets(w,ahead=REACH){const L=[];for(const h of w.H){if(h.z<w.z-7||h.z>w.z+ahead+6)continue;L.push({k:'box',x:h.s*6.95,y:1.15,z:h.z-5.4,h},{k:'porch',x:h.s*11,y:.4,z:h.z,h});h.broke.forEach((b,i)=>{if(!b)L.push({k:'win',x:h.s*FRONT,y:i>1?4.3:1.75,z:h.z+(i%2?1:-1)*3.6,h,i});});}
 for(const m of w.C.marks)if(!m.hit&&m.z>w.z-4&&m.z<w.z+ahead+4)L.push({k:'mark',x:m.x,y:m.y,z:m.z,m});for(const o of w.O)if((o.k==='dog'||o.k==='reaper'||o.k==='snowman')&&!o.gone&&o.z>w.z-4&&o.z<w.z+ahead)L.push({k:'foe',x:o.x,y:.6,z:o.z,o});return L.filter(q=>Math.abs(q.x-w.x)<REACH);}
function toss(w,g){if(w.over||w.stun>0)return false;if(w.papers<=0&&!w.course){w.ev.push(['empty']);return false;}const d=hyp(g.x-w.x,(g.z-w.z));if(d>REACH+7)return false;if(!w.course)w.papers--;w.fly.push({x0:w.x,y0:1.4+w.y,z0:w.z,x1:g.x,y1:g.y,z1:g.z,t:0,d:.24+d*.021,g:g.k?g:null});w.ev.push(['toss',g.x<w.x?-1:1]);return true;}
function gain(w,p,s,o){const v=Math.round(p*mult(w));w.score+=v;w.ev.push(['gain',v,s,o.x1,o.y1,o.z1]);}
function land(w,p){const g=p.g,h=g?.h;if(!g){// thrown at a bare spot: porch and box still count when it comes down on them
  for(const q of targets(w))if(q.k!=='win'&&hyp(q.x-p.x1,q.z-p.z1)<1.5)return land(w,{...p,g:q});w.combo=0;w.ev.push(['miss',p.x1,p.z1]);return;}
 if(g.k==='box'||g.k==='porch'){if(!h.sub){w.ev.push(['wrong',h,p.x1,p.y1,p.z1]);return;}if(h.done){w.ev.push(['again',h]);return;}h.done=g.k==='box'?2:1;h.mood=1;w.made++;w.combo++;w.best=Math.max(w.best,w.combo);if(g.k==='box')w.box++;gain(w,g.k==='box'?250:100,g.k==='box'?'MAILBOX':'DOORSTEP',p);w.ev.push(['made',h,g.k]);return;}
 if(g.k==='win'){if(h.broke[g.i])return;h.broke[g.i]=1;if(h.sub){h.mood=-1;w.combo=0;w.score=Math.max(0,w.score-150);w.ev.push(['oops',h,p.x1,p.y1,p.z1]);}else{w.smash++;h.mood=-1;gain(w,50,'SMASH',p);w.ev.push(['smash',h,p.x1,p.y1,p.z1]);}return;}
 if(g.k==='mark'){if(!g.m.hit){g.m.hit=1;w.marks++;gain(w,150,'BULLSEYE',p);w.ev.push(['mark',p.x1,p.y1,p.z1]);}return;}
 if(g.k==='foe'){const o=g.o;if(!o.gone&&hyp(o.x-p.x1,o.z-p.z1)<4){o.gone=.001;gain(w,40,o.k==='dog'?'SCRAM':o.k==='reaper'?'NOT TODAY':'TIMBER',p);w.ev.push(['shoo',o]);}else w.ev.push(['miss',p.x1,p.z1]);}}
function crash(w,o){if(w.safe>0||w.stun>0||w.over)return;w.stun=1.5;w.safe=3.2;w.lives--;w.combo=0;w.v=0;w.papers=Math.max(0,w.papers-1);w.ev.push(['crash',o?.k||'ditch',o]);if(w.lives<=0){w.over={won:false,why:'bike'};w.ev.push(['over']);}}
function step(w,dt){w.ev.length=0;if(w.over)return;w.t+=dt;const D=w.D;w.safe=Math.max(0,w.safe-dt);
 if(w.stun>0){w.stun-=dt;if(w.stun<=0)w.ev.push(['up']);}else{const top=D.ride[0]+(D.ride[1]-D.ride[0])*w.k+(w.course?1.5:0);w.v+=clamp(top-w.v,-9*dt,5*dt);w.z+=w.v*dt;const slip=D.sky==='rain'||D.sky==='snow'?.55:1;w.vx+=clamp((w.want-w.x)*6.5-w.vx,-46*slip*dt,46*slip*dt);w.vx=clamp(w.vx,-7.5,7.5);const x0=w.x;w.x=clamp(w.x+w.vx*dt,-EDGE,EDGE);if(Math.abs(x0)<4!==Math.abs(w.x)<4&&w.y<=0)w.ev.push(['curb']);}
 if(w.y>0||w.vy>0){w.vy-=(w.big?11:15)*dt;w.y+=w.vy*dt;w.air+=dt;if(w.y<=0){w.y=0;w.vy=0;if(w.big&&w.air>.7){w.trick++;const p=Math.round(w.air*200);w.score+=p;w.ev.push(['landed',p]);}w.big=false;w.air=0;w.ev.push(['down']);}}
 for(const p of w.fly){p.t+=dt;if(p.t>=p.d&&!p.done){p.done=true;land(w,p);}}w.fly=w.fly.filter(p=>!p.done);
 for(const b of w.B)if(!b.got&&Math.abs(b.z-w.z)<1.2&&Math.abs(b.x-w.x)<1.3){b.got=true;w.papers=Math.min(24,w.papers+10);w.ev.push(['bundle']);}
 for(const o of w.O){if(o.z<w.z-14||o.z0>w.z+62)continue;o.t+=dt;const near=o.z-w.z;if(o.gone){o.gone+=dt;if(o.k==='dog')o.x+=(o.s||1)*8*dt;continue;}
  if(o.k==='car'){if(near<46||o.v){o.v=o.x<0?-8.5:4.2;o.z+=o.v*dt;}if(o.z>w.len+1){o.gone=.001;}}
  else if(o.k==='van'){if(o.wait&&near<24&&near>4){o.wait=0;w.ev.push(['beep',o]);}if(!o.wait&&Math.abs(o.x)>4.2)o.x-=o.s*5.2*dt;}
  else if(o.k==='dog'){if(near<13&&near>-6&&o.chase<2.6){if(!o.chase)w.ev.push(['bark',o]);o.chase+=dt;const d=hyp(w.x-o.x,w.z+1-o.z)||1;o.x+=(w.x-o.x)/d*6.4*dt;o.z+=(w.z+1-o.z)/d*6.4*dt;}else if(o.chase>=2.6)o.gone=.001;}
  else if(o.k==='skater'){o.z+=o.v*dt;o.x=o.x0+Math.sin(o.t*1.7+o.ph)*1.1;}else if(o.k==='mower')o.x=o.s*(7.2+Math.sin(o.t*.9+o.ph)*2.9);
  else if(o.k==='tire'){if(o.wait&&near<20){o.wait=0;w.ev.push(['roll',o]);}if(!o.wait){o.x-=o.s*6*dt;if(Math.abs(o.x)>13)o.gone=.001;}}
  else if(o.k==='reaper'){o.x=o.s*6+Math.sin(o.t*.9+o.ph)*4.6;}else if(o.k==='twister'){o.x=Math.sin(o.t*.8+o.ph)*6;o.z-=1.4*dt;const d=hyp(o.x-w.x,o.z-w.z);if(d<5.5&&w.stun<=0){w.x=clamp(w.x+(o.x-w.x)/d*3.4*dt,-EDGE,EDGE);}if(d<1.3)crash(w,o);continue;}
  const R=(SOLID[o.k]||.5)+.42,L=o.k==='car'||o.k==='van'?2.4:R;if(!o.hit&&Math.abs(o.x-w.x)<R&&Math.abs(o.z-w.z)<L){if(w.y>.5&&LOW.has(o.k)){if(!o.over){o.over=true;w.score+=25;w.ev.push(['over-it',o]);}continue;}if(w.safe>0)continue;if(o.k==='puddle'||o.k==='leaves'||o.k==='ice'){if(!o.used){o.used=true;if(o.k==='leaves'&&(Math.round(o.z*7)%3))w.ev.push(['rustle',o]);else if(o.k==='puddle'){w.v*=.6;w.ev.push(['splash',o]);}else{w.vx+=(w.r()<.5?-1:1)*7;w.ev.push(['slip',o]);if(o.k==='leaves')crash(w,o);}}continue;}o.hit=true;crash(w,o);}}
 const C=w.C;if(!w.course&&w.z>C.z0){w.course=true;w.ev.push(['course']);}
 if(w.course){for(const q of C.ramps)if(!q.used&&w.z>q.z&&w.z<q.z+1.2&&Math.abs(w.x-q.x)<1.7&&w.y<=.3){q.used=true;w.vy=6.6;w.y=.05;w.big=true;w.air=0;w.ev.push(['ramp']);}for(const d of C.ditch)if(!d.done&&w.z>d.z){if(w.z>d.z+d.w)d.done=true;else if(w.y<=.05){d.done=true;w.safe=0;crash(w,null);w.z=d.z+d.w+.5;}}}
 if(w.z>=C.end){const need=Math.ceil(w.subs*D.need),won=w.made>=need;if(w.made>=w.subs)w.bonus=Math.round(w.score*.5);w.score+=w.bonus+w.lives*100;w.over={won,why:won?'done':'few',need};w.ev.push(['over']);}}
const need=w=>Math.ceil(w.subs*w.D.need);
const stars=w=>!w.over?.won?0:1+(w.made>=Math.ceil(w.subs*.85)?1:0)+(w.made>=w.subs&&!w.H.some(h=>h.sub&&h.broke.some(Boolean))?1:0);
function bot(w,s,m,dt){if(w.over||w.stun>0)return;const R=m.r||(m.r=rng(Math.round(w.r()*1e6)));m.t=(m.t||0)-dt;speed(w,.35+.3*s);
 // where is it clear? every thing is judged where it will be when the bike gets there
 const see=14+8*s,when=o=>{const v=o.k==='car'?w.v-(o.v||(o.x<0?-8.5:4.2)):o.k==='skater'?w.v+3.2:w.v;return v>.3?(o.z-w.z)/v:9;},at=(o,t)=>{if(o.k==='van')return o.wait&&o.z-w.z>24?o.s*13:Math.abs(o.x)>4.2?o.s*Math.max(4.2,Math.abs(o.x)-5.2*t):o.x;if(o.k==='tire')return o.wait?o.x-o.s*6*Math.max(0,t-Math.max(0,(o.z-w.z-20)/w.v)):o.x-o.s*6*t;if(o.k==='mower')return o.s*(7.2+Math.sin((o.t+t)*.9+o.ph)*2.9);if(o.k==='reaper')return o.s*6+Math.sin((o.t+t)*.9+o.ph)*4.6;if(o.k==='twister')return Math.sin((o.t+t)*.8+o.ph)*6;if(o.k==='skater')return o.x0+Math.sin((o.t+t)*1.7+o.ph)*1.1;return o.x;};
 const bad=x=>{let c=Math.abs(x-w.x)*.12+(Math.abs(x)>4?0:.35);for(const o of w.O){if(o.gone||o.hit)continue;const dz=o.z-w.z,t=when(o);if(o.k==='car'?t<-.4||t>1.7:dz<-1.6||dz>see)continue;const px=at(o,Math.max(0,t)),r=(SOLID[o.k]||.6)+(o.k==='car'||o.k==='van'?1.1:.8)+(o.k==='twister'?1.6:0);if(Math.abs(px-x)<r)c+=(o.k==='twister'?9:6)*(1-Math.max(0,dz)/see*.5);if(dz<w.v*.55&&(px-w.x)*(px-x)<0&&Math.abs(px-w.x)>.2)c+=3;}for(const b of w.B)if(!b.got&&b.z>w.z&&b.z-w.z<16&&w.papers<13&&Math.abs(b.x-x)<.8)c-=3;return c;};
 if(m.t<=0){m.t=.12+.25*(1-s);let best=0,bc=1e9;for(let x=-6;x<=6;x+=1){const c=bad(x)+R()*(1-s)*2.6;if(c<bc){bc=c;best=x;}}if(w.course){const q=w.C.ramps.find(q=>q.z+1>w.z);if(q)best=q.x;}steer(w,best);}
 if(w.y<=0)for(const o of w.O)if(!o.gone&&!o.hit&&LOW.has(o.k)&&o.z-w.z>.6&&o.z-w.z<w.v*.26+.7&&Math.abs(o.x-w.x)<1&&R()<.2+.7*s&&!o.b){o.b=1;hop(w);}
 m.f=(m.f||0)-dt;if(m.f<=0){const T=targets(w,15).filter(q=>q.k==='mark'||(q.k==='box'||q.k==='porch'&&s<.8)&&q.h.sub&&!q.h.done&&!w.fly.some(f=>f.g?.h===q.h)||q.k==='foe'&&q.o.k==='dog'&&q.o.chase>0&&s>.5);const g=T.filter(q=>q.z>w.z+.5).sort((a,b)=>a.z-b.z)[0];if(g&&(w.papers>0||w.course)&&g.z-w.z<4+10*s){m.f=.28+.6*(1-s);if(R()<.35+.62*s)toss(w,g);else toss(w,{x:g.x+(R()-.5)*7,y:.1,z:g.z+(R()-.5)*7});}}}
Object.assign(exports,{DAYS,LOT,FRONT,EDGE,REACH,BAG,make,steer,speed,hop,toss,targets,step,stars,need,mult,bot});
