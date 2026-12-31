// Mega Mylo: LOKI'S ARMOUR, piece by piece like in the real Mega Man X (owner, Dec 30: "Suit portals are hidden throughout the stages until you get all of them... If you miss them you can go back to
// get them but they are able to be missed"). The boots stand on the way in the first level; four more pods are hidden in four of the nine worlds (build.js `pod`). Whichever pod is found, the NEXT
// piece comes, so there are only five looks: hero-p1-a1 .. a5 (tools/mega/armour.py). sv.v.arm = how many, sv.v.pod = {world:1}. White plates, gold edges: they were his.
//   1 boots   once more in the air (w.parts.air, sim.js)
//   2 arms    loads half as fast again, a third step: a huge shot that goes through everything, two small ones beside it; four quick shots instead of three
//   3 chest   the first hit is stopped whole (p.sh = 1), 12 seconds later it is ready again; all others hurt a quarter less
//   4 helmet  a nose: charged shots find their target (w.aim), and what is hidden near by is smelled (w.nose)
//   5 back    a second heart: a quarter more health, and when he is nearly out it comes back by itself, up to a quarter
// Not in Loki's level, not for the white one; a race and the board game have the boots and nothing else (everybody the same).
const PIECES=[
 {id:'air',name:'LOKI’S BOOTS',what:'DASH once more in the air',talk:'air'},
 {id:'arm',name:'LOKI’S ARMS',what:'loads faster, and one step further: hold FIRE until it roars',talk:'arm'},
 {id:'body',name:'LOKI’S CHEST PLATE',what:'stops one hit completely, then it has to load again',talk:'body'},
 {id:'head',name:'LOKI’S HELMET',what:'charged shots find their target, and you smell what is hidden',talk:'head'},
 {id:'back',name:'THE SECOND HEART',what:'more health, and it beats for you when yours is nearly out',talk:'back'}];
const SHIELD=720,partsOf=n=>Object.fromEntries(PIECES.slice(0,n).map(q=>[q.id,1])),count=parts=>PIECES.filter(q=>parts?.[q.id]).length;
const {T}=require('src/engines/mega/sim.js');const ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
// ---- every step while he wears it
function wear(w){const p=w.p,P=w.parts;if(w.loki||w.L.white)return;
 if(P.body){if(p.sh==null)p.sh=1;if(!p.sh&&p.st==='play'){p.shT=(p.shT||0)-1;if(p.shT<=0){p.sh=1;require('src/engines/mega/sim.js').ev(w,'shieldup',p.x,p.y-12);}}}
 if(P.back&&p.st==='play'&&p.hp>0&&p.hp<p.max*.25){p.reg=(p.reg||0)+1;if(p.reg>=150){p.reg=0;p.hp=Math.min(p.max*.25|0,p.hp+1);require('src/engines/mega/sim.js').ev(w,'beat',p.x,p.y-14);}}else p.reg=0;
 if(P.head){// who is in front of him, near and in sight
  let best=null,bd=1e9;for(const f of w.foes.concat(w.boss&&w.bossOn&&!w.boss.ghost?[w.boss]:[])){if(f.dead||f.hidden)continue;const dx=(f.x-p.x)*p.dir,dy=f.y-(f.h||20)*.5-(p.y-13),d=Math.hypot(dx,dy*1.4);if(dx<6||d>Math.min(210,(w.seeW||999)+20)||Math.abs(dy)>74)continue;const s=d-(f===w.aim?26:0);if(s<bd){bd=s;best=f;}}w.aim=best;
  if(w.nose&&++w.nose.t>170)w.nose=null;if(w.t%24===0&&!w.nose&&!w.bossOn&&p.st==='play'){w.smelt??=new Set();for(const q of w.things){const hid=q.k==='capsule'&&q.hid&&!q.got||q.k==='item'&&(q.i==='heart'||q.i==='tank')&&!q.got;if(!hid||w.smelt.has(q)||Math.hypot(q.x-p.x,q.y-p.y)>230)continue;w.smelt.add(q);w.nose={q,t:0};require('src/engines/mega/sim.js').ev(w,'scent',q.x,q.y);break;}}}}
// a charged shot bends toward him who is marked
function steer(w,s){const f=w.aim;if(!w.parts.head||!f||f.dead||s.k!=='buster'||!s.lv||s.side)return;const dy=f.y-(f.h||20)*.5-s.y;if(Math.sign(f.x-s.x)!==Math.sign(s.vx))return;s.vy+=Math.max(-.34,Math.min(.34,dy*.03-s.vy*.12));s.vy=Math.max(-3.4,Math.min(3.4,s.vy));}
// what a hit costs: 0 = the plate has stopped it
function soften(w,n){const p=w.p;if(!w.parts.body||w.loki||w.L.white)return n;if(p.sh){p.sh=0;p.shT=SHIELD;return 0;}return n*.75;}
// ---- the pod. w.cap = {t, q, n = which piece comes}: he goes in, the old voice speaks (talk stops the clock), it lifts him, the piece comes in from both sides and snaps on, he comes down in it.
// The world stands still meanwhile. FIRE or JUMP go on at once (never before the piece is his). Seconds: 60 steps
const AT={talk:44,shut:58,up:66,fly:132,snap:184,down:262,land:280,name:286,end:402};
function enter(w,q){const p=w.p,n=count(w.parts)+1;q.got=true;q.t=0;if(n>PIECES.length)return;const ev=require('src/engines/mega/sim.js').ev;w.cap={t:0,q,n,x0:p.x,old:n-1};p.st='script';p.vx=p.vy=0;p.sl=p.ads=p.hurt=p.ch=0;p.lad=false;p.dog=0;p.dir=1;p.force='idle';p.hp=p.max;w.bad.length=0;ev(w,'pod',q.x,q.y,n);}
function scene(w,i){const c=w.cap,p=w.p,q=c.q,F=q.y,ev=require('src/engines/mega/sim.js').ev,t=++c.t,pc=PIECES[c.n-1];q.t++;if(w.shake>0)w.shake--;
 if((i.jumpP||i.fireP)&&t>AT.talk+4&&t<AT.name){if(t<AT.snap)give(w,c);c.t=AT.name-1;p.y=F;p.force='win';}
 p.x+=(q.x-p.x)*.16;if(t<18&&Math.abs(p.x-q.x)>2){p.force='run'+(1+(t>>2)%4);p.dir=q.x>c.x0?1:-1;}else if(t<AT.up){p.force='idle';p.dir=1;}
 if(t===AT.talk)ev(w,'talk',q.x,F,pc.talk);if(t===AT.shut)ev(w,'podshut',q.x,F);
 if(t>=AT.up&&t<AT.down){const u=ease((t-AT.up)/62);p.y=F-27*u+Math.sin(t*.09)*1.6*u;p.force='rise'+(1+(t>>4)%2);if(t===AT.up)ev(w,'podup',q.x,F);if(t%26===0)ev(w,'podhum',q.x,F);}
 c.fly=t<AT.fly?0:Math.min(1,(t-AT.fly)/(AT.snap-AT.fly));if(t===AT.fly)ev(w,'podfly',q.x,F-30);
 if(t===AT.snap)give(w,c);c.glow=t>=AT.snap?Math.max(0,1-(t-AT.snap)/26):0;
 if(t>=AT.down&&t<AT.land){const u=(t-AT.down)/(AT.land-AT.down);p.y=F-27*(1-u*u);p.force='fall';}if(t===AT.land){p.y=F;p.force='win';w.shake=9;ev(w,'podland',q.x,F);}
 if(t===AT.name)ev(w,'podname',q.x,F,c.n);const g=ease((t-6)/50)*(1-ease((t-AT.end+34)/34));w.cine={x:q.x,y:F-30,k:1+.95*g,span:130,bars:g};
 if(t>=AT.end){p.st='play';p.y=F;p.ground=true;p.force=null;p.inv=60;w.cap=null;w.cine=null;q.done=1;q.t=0;ev(w,'podend',q.x,F,c.n);}}
function give(w,c){if(c.given)return;c.given=1;w.parts={...w.parts,[PIECES[c.n-1].id]:1};const p=w.p;if(PIECES[c.n-1].id==='back')p.max=Math.round(p.max*1.25);p.hp=p.max;w.shake=12;require('src/engines/mega/sim.js').ev(w,'part',c.q.x,p.y-12,PIECES[c.n-1].id,c.n);}
// ---- THE LAST FIGHT TAKES IT AWAY (owner, Dec 31: "maybe like in getting beat up mylo loses all his suit upgrades": white Mylo stands in the plain blue suit in every picture). Suckulon gets up again and slams down on
// him: the armour stops that one blow ("it will always stop the first one", TALK body) and breaks; every piece he has found flies off, falls and goes dark. bosses.js fake() plays it; sv.v.arm stays: the worlds can be played again in it
const BITS=[['boots',4.6,-4],['arms',7,-12.5],['chest',3.4,-14.5],['helmet',3.6,-22],['back',4.5,-15]];
function shatter(w){const p=w.p,n=count(w.parts);if(!n)return 0;const bits=[];BITS.slice(0,n).forEach(([nm,ax,ay],i)=>{for(const d of [-1,1])bits.push({pose:nm+(d<0?1:2),x:p.x+d*ax,y:p.y+ay,vx:d*(.7+.42*i+w.rand()*1.2),vy:-(2.1+.36*i+w.rand()*1.4),r:0,vr:d*(.1+w.rand()*.17),n:0});});
 w.parts={};p.sh=0;w.aim=w.nose=null;p.hp=Math.min(p.hp,Math.max(2,Math.round(p.max*.12)));w.brk={t:0,n,F:p.y,bits};require('src/engines/mega/sim.js').ev(w,'armour',p.x,p.y-14,n);return n;}
function fallBits(w,L,R){const q=w.brk;if(!q)return;q.t++;for(const b of q.bits){if(b.lies)continue;b.vy+=.15;b.x+=b.vx;b.y+=b.vy;b.r+=b.vr;if(b.x<L+8||b.x>R-8){b.x=Math.max(L+8,Math.min(R-8,b.x));b.vx*=-.5;}
  if(b.y>q.F-4&&b.vy>0){b.y=q.F-4;if(b.n++<2)require('src/engines/mega/sim.js').ev(w,'bit',b.x,b.y,b.n);b.vy*=-.42;b.vx*=.62;b.vr*=.55;if(Math.abs(b.vy)<.55)b.lies=1;}}}
Object.assign(exports,{shatter,fallBits,PIECES,AT,SHIELD,partsOf,count,wear,steer,soften,enter,scene});void T;
