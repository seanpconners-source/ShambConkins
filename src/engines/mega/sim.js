// Mega Mylo rules (pure, runs in Node too): a side-view run and gun on a 16-unit tile grid at 60 steps a second.
// Moves like Mega Man X: DASH (button, or down + jump; low enough for tunnels; let go = stop), a jump out of a dash keeps its speed (p.dj),
// one dash in the air (p.ads, w.parts.air), holding toward a wall slides down it (p.wall), a jump there kicks off (p.kt), with DASH held far off.
//   const w=make(stage,{hp,weps,wep,tanks}); step(w,{x,y,jump,jumpP,fire,fireP,slideP}); w.ev = [[name,x,y,...]] of this step; w.over = {won}
// Tiles: '#' solid · '=' thin platform · 'H' ladder · '^' spikes · '~' deadly liquid · '<' '>' belts · 'C' crumbles · '%' breaks (charged shot, ram)
// 'X' = solid too, but a thing draws it (wrecked cars). Script: p.st 'script' = the story moves him (w.boss 'suck', end), p.force = the pose, w.hero = Loki.
// Things (stage.things): jets (burst hydrants that lift you), talk + hint (lines at a place), capsule (Loki, gives a part), foes, movers, vanishing blocks, beams, pick-ups, cage, flags. Foes: mega/foes.js, bosses: mega/bosses.js.
const T=16,clamp=(v,a,b)=>v<a?a:v>b?b:v,PH={run:1.45,acc:.32,jump:5.32,g:.262,fall:7,climb:1.35,slide:3.3,slideT:23,wall:1.15,kick:1.3,kickT:6,adT:15};
const AM=()=>require('src/engines/mega/armour.js');
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const WEPS=['buster','auto','molten','pod','blades','draw','eye','rig','ring'];
const COST={buster:0,auto:.45,molten:1.6,pod:3,blades:1.5,draw:1.2,eye:1.2,rig:3.4,ring:1.4};
function make(L,{hp=28,weps=['buster'],wep=0,en=null,hard=1,diff=null,seed=1,check=null,parts={air:1},loki=0}={}){const DF=require('src/engines/mega/levels.js').of(diff,hard);hard=DF.hit;const rows=L.map,H=rows.length,W=Math.max(...rows.map(r=>r.length));
 const w={L,W,H,parts,T:rows.map(r=>r.padEnd(W,' ').split('')),t:0,ev:[],rand:rng(seed),foes:[],shots:[],bad:[],drops:[],fire:[],things:[],over:null,hard,D:DF,diff,safe:[],hitT:-999,boss:null,bossOn:false,weps,wep,en:{},check:check||L.start,score:0,freed:0,crumb:new Map(),dead:0,shake:0};
 for(const k of WEPS)w.en[k]=en?.[k]??28;w.p={x:(w.check[0]+.5)*T,y:(w.check[1]+1)*T,vx:0,vy:0,dir:1,hp,max:hp,ground:true,lad:false,sl:0,inv:0,hurt:0,ch:0,shootT:0,coy:0,buf:0,pose:'idle',wall:0,ws:0,wc:0,kt:0,kq:0,dj:false,ads:0,ad:false,st:'in',stT:0,ram:0,on:null,cut:false,anim:0};
 for(const q of L.things)w.things.push({...q,t:0,on:q.k!=='vanish',hp:q.hp,x0:q.x,y0:q.y});w.zone=null;if(loki)require('src/engines/mega/loki.js').init(w);if(L.white)require('src/engines/mega/white.js').init(w);return w;}
// a new try from w.check: what was found stays found, what lies behind you is over. door = you died in a boss's room and stand at its door again: nobody comes after you there
// (and the weapons are full, megaShamb retry: there is no way to the door any more on which to find something)
function again(w,gone,door){w.door=door||null;for(const q of w.things){if(gone.includes(q.x0+','+q.y0))q.got=true,q.t=99;if(!(q.k==='capsule'&&q.hid)&&'flag talk capsule swarm chase ambush elite eater gloom forget hush rush moment'.split(' ').includes(q.k)&&Math.floor(q.x/T)<=w.check[0]){q.got=true;q.done=1;}if(door&&q.k==='foe'&&q.x<w.p.x+T){q.gone=1;if(q.once)q.done=true;}}}
const ev=(w,n,x,y,a,b)=>{w.ev.push([n,x,y,a,b]);};
const at=(w,c,r)=>c<0||c>=w.W?'#':r<0?w.T[0][c]:r>=w.H?' ':w.T[r][c];
const SOL='#<>C%XI'/* I = steel under frost, moments.js tanker */;const solidT=(w,c,r)=>SOL.includes(at(w,c,r));
// blocks that come and go, doors: solid boxes in units [x0,y0,x1,y1]
const boxes=w=>{if(w.bx&&w.bxT===w.t)return w.bx;w.bxT=w.t;return w.bx=w.things.filter(q=>q.k==='vanish'&&q.on||q.k==='mover'&&!q.gone||q.k==='gate'&&!q.open).map(q=>({q,x0:q.x,y0:q.y,x1:q.x+q.w,y1:q.y+q.h,thin:q.k==='mover'&&q.thin!==false}));};
const hitWall=(w,x0,y0,x1,y1)=>{for(let c=Math.floor(x0/T);c<=Math.floor((x1-.01)/T);c++)for(let r=Math.floor(y0/T);r<=Math.floor((y1-.01)/T);r++)if(solidT(w,c,r))return {c,r};for(const b of boxes(w))if(!b.thin&&x1>b.x0&&x0<b.x1&&y1>b.y0&&y0<b.y1)return b;return null;};
// moves a body (x = middle, y = feet) by vx, vy; returns {l,r,floor,ceil}. o.thin=false falls through thin platforms
function move(w,b,hw,h,vx,vy,o={}){const out={side:0,floor:null,ceil:false};let nx=b.x+vx;const e=hitWall(w,nx-hw,b.y-h+1,nx+hw,b.y-.02);if(e&&vx){out.side=Math.sign(vx);nx=vx>0?(e.q?e.x0:e.c*T)-hw:(e.q?e.x1:(e.c+1)*T)+hw;if(Math.abs(nx-b.x)>Math.abs(vx)+4)nx=b.x;}b.x=nx;
 let ny=b.y+vy;if(vy<0){const c=hitWall(w,b.x-hw+.5,ny-h,b.x+hw-.5,ny);if(c){out.ceil=true;ny=(c.q?c.y1:(c.r+1)*T)+h;if(ny>b.y)ny=b.y;}}
 else{let best=1e9,on=null;const r0=Math.floor((b.y-.01)/T),r1=Math.floor((ny+.02)/T);for(let r=r0;r<=r1;r++)for(let c=Math.floor((b.x-hw+.5)/T);c<=Math.floor((b.x+hw-.51)/T);c++){const q=at(w,c,r),top=r*T;if(top<b.y-.6||top>=best)continue;if(SOL.includes(q)||(o.thin!==false&&(q==='='||q==='H'&&at(w,c,r-1)!=='H')))if(ny>=top-.01){best=top;on={c,r,q};}}
  for(const m of boxes(w)){if(b.x+hw-.5<=m.x0||b.x-hw+.5>=m.x1)continue;if(m.thin&&o.thin===false)continue;const top=m.y0;if(b.y<=top+Math.max(1.2,(m.q.dy||0)+1.2)&&ny>=top-1.4&&top<best){best=top;on=m;}}
  if(best<1e9){ny=best;out.floor=on;}}
 b.y=ny;return out;}
const dmgAt=(w,x0,y0,x1,y1,s)=>{let r=null;for(let c=Math.floor(x0/T);c<=Math.floor(x1/T);c++)for(let q=Math.floor(y0/T);q<=Math.floor(y1/T);q++){const k=at(w,c,q);if(s.includes(k))r=k;}return r;};
function hurt(w,n,x,kind=''){const p=w.p;if(p.inv>0||w.over||p.st!=='play'||p.ram>0||w.god)return false;w.hitT=w.t;n=AM().soften(w,n);if(!n){p.inv=54;w.shake=5;ev(w,'shield',p.x,p.y-12);return true;}p.hp-=Math.max(1,Math.round(n*w.hard));if(w.boss?.lose||w.round)p.hp=Math.max(1,p.hp);if(w.loki&&p.hp>0){p.hp+=Math.round(n*w.hard)*.65;p.inv=44;w.shake=5;ev(w,'hurt',p.x,p.y-12,kind);return true;}p.inv=78;p.hurt=20;p.lad=false;p.sl=0;p.ch=0;p.vx=(x==null?-p.dir:Math.sign(p.x-x)||-p.dir)*1.1;p.vy=-1.8;w.shake=6;ev(w,'hurt',p.x,p.y-12,kind);if(p.hp<=0){p.hp=0;die(w,kind);}return true;}
// story and easy: a fall (or the steel) costs a little and he stands where he last stood safely. false = this one is the end
function saved(w,why){const p=w.p,D=w.D;if(!D.pit||why!=='pit'&&why!=='burnt'||w.L.white||w.loki||p.st!=='play'||p.hp<=D.pit)return false;p.hp-=D.pit;w.hitT=w.t;p.inv=120;p.hurt=p.sl=p.ads=p.kt=0;p.lad=p.ad=false;p.vx=0;
 const lv=w.things.find(q=>q.k==='lava'&&q.act&&p.x>q.x&&p.x<q.x+q.w);if(lv){/* what rises behind him sinks back and throws him up */lv.y=Math.min(lv.y0,lv.y+5*T);p.vy=-6.8;p.y=Math.min(p.y,lv.y-4);p.ground=false;ev(w,'rescued',p.x,p.y);return true;}
 const ex=w.eat?.st===1?w.eat.ex+86:-1e9,ok=(c,r)=>{const k=at(w,c,r);return (k==='#'||k==='='||k==='X')&&!solidT(w,c,r-1)&&!solidT(w,c,r-2)&&at(w,c,r-1)!=='^';};let to=null;for(let i=w.safe.length-1;i>=0&&!to;i--){const [x,y]=w.safe[i];if(x>ex&&ok(Math.floor(x/T),Math.round(y/T)))to=[x,y];}
 if(!to){const r0=Math.round((w.safe.at(-1)?.[1]??p.y)/T);for(let c=Math.floor(Math.max(ex,p.x)/T)+1;c<w.W&&!to;c++)for(const d of [0,-1,1,-2,2,-3,3,-4,4])if(ok(c,r0+d)&&ok(c+1,r0+d)){to=[(c+.5)*T,(r0+d)*T];break;}}if(!to)return false;
 [p.x,p.y]=to;p.vy=0;p.ground=true;p.coy=5;p.stand=null;p.carry=0;ev(w,'rescued',p.x,p.y);return true;}
function die(w,why){const p=w.p;if(p.st==='dead'||saved(w,why))return;p.hp=0;p.st='dead';p.stT=0;p.mode=0;w.wind=0;w.cine=null;w.shake=10;ev(w,'dead',p.x,p.y-12,why);}
const floorAt=(w,x,y)=>{for(let r=Math.floor(y/T);r<w.H;r++)if(solidT(w,Math.floor(x/T),r)||at(w,Math.floor(x/T),r)==='=')return r*T;return w.H*T;};
// ---------------------------------------------------------------- shots of ours
// where the barrel ends in every pose [in front of him, over his feet]: measured on the painted sheet (kit hero-p1, .195 units a pixel). Things that can be shot
// have to reach up there: a machine on the ground is at least 18 high (tests/mega-fair.mjs)
const muzzle=p=>p.sl||p.ads?[13,8]:p.lad?[12,19]:p.wall?[10,19.5]:!p.ground?[13,22.5]:Math.abs(p.vx)>.4?[13,17.8]:[11,18.3];
function shoot(w,lv){const p=w.p,k=w.weps[w.wep],mine=w.shots.filter(s=>s.k===k).length,[gx,gy]=muzzle(p),y=p.y-gy,x=p.x+p.dir*gx;if(k!=='buster'&&w.en[k]<COST[k]){ev(w,'empty',x,y);return;}
 const add=o=>w.shots.push({k,x:hitWall(w,x-1,y-1,x+1,y+1)?p.x:x,y,vx:p.dir*5.4,vy:0,w:8,h:7,d:1,t:0,life:70,dir:p.dir,...o});
 if(k==='buster'){if(lv===3){/* Loki's arms: goes through whatever is in the way, two small ones wind round it */add({lv:3,d:8,w:26,h:26,vx:p.dir*6.6,pierce:9,life:90});for(const s of [-1,1])add({lv:1,side:s,d:1.4,w:9,h:9,vx:p.dir*6.6,y0:y,life:80,pierce:3});}else if(lv>=2)add({lv:2,d:5,w:15,h:17,vx:p.dir*6,pierce:1});else if(lv===1)add({lv:1,d:2,w:10,h:11});else{if(mine>=(w.parts.arm?4:3))return;add({lv:0});}}
 else if(k==='auto'){if(mine>=8)return;add({y:y+(w.t%8<4?-3:3),vx:p.dir*7.4,d:.8,w:5,h:2});}
 else if(k==='molten'){if(mine>=2)return;add({vx:p.dir*2.6,vy:-3.4,g:.2,d:2,w:6,h:6,life:140});}
 else if(k==='pod'){const o=w.shots.filter(s=>s.k==='pod'&&s.orb);if(o.length){for(const s of o){s.orb=false;s.vx=p.dir*4.2;s.vy=0;s.life=s.t+90;}ev(w,'shot',x,y,k,1);return;}for(let i=0;i<4;i++)add({orb:true,a:i*Math.PI/2,d:2,w:6,h:8,life:420,pierce:3});}
 else if(k==='blades'){if(mine>=2)return;for(const s of [-1,1])add({vx:p.dir*4.6,vy:s*1.5,by:s,d:1.6,w:8,h:8,life:120,pierce:9,back:26});}
 else if(k==='draw'){if(mine>=2)return;add({vx:p.dir*13,d:3,w:12,h:2,life:30,pierce:2});}
 else if(k==='eye'){if(mine>=2)return;add({vx:p.dir*4.6,vy:4.6,d:2,w:5,h:5,life:130,bounce:5});}
 else if(k==='rig'){p.ram=26;p.vy=0;p.inv=Math.max(p.inv,34);}
 else if(k==='ring'){if(mine>=2)return;add({vx:p.dir*5,d:2,w:8,h:4,life:110,home:1,pierce:3});}
 if(k!=='buster')w.en[k]=Math.max(0,w.en[k]-COST[k]);p.shootT=18;p.kick=6;p.klv=lv;ev(w,'shot',x,y,k,lv);}
function boom(w,x,y,s=1){ev(w,'boom',x,y,s);}
function stepShots(w){const p=w.p,B=require('src/engines/mega/bosses.js');for(let i=w.shots.length-1;i>=0;i--){const s=w.shots[i];s.t++;if(s.orb){s.a+=.11;s.x=p.x+Math.cos(s.a)*24;s.y=p.y-11+Math.sin(s.a)*20;if(p.st!=='play')s.t=1e9;}
  else{if(s.g)s.vy+=s.g;if(s.back){if(s.t===12)s.vy*=-1;if(s.t>s.back){const dx=p.x-s.x,dy=p.y-12-s.y,d=Math.hypot(dx,dy)||1;s.vx+=(dx/d*5.4-s.vx)*.14;s.vy+=(dy/d*5.4-s.vy)*.14;if(d<12){w.shots.splice(i,1);continue;}}}
   if(s.home){let best=null,bd=130;for(const f of w.foes.concat(w.boss&&w.bossOn?[w.boss]:[])){if(f.dead||f.hidden)continue;const d=Math.hypot(f.x-s.x,f.y-(f.h||20)/2-s.y);if(d<bd){bd=d;best=f;}}if(best){const dx=best.x-s.x,dy=best.y-(best.h||20)/2-s.y,d=Math.hypot(dx,dy)||1;s.vx+=(dx/d*5-s.vx)*.13;s.vy+=(dy/d*5-s.vy)*.13;}}
   if(s.side)s.y=s.y0+Math.sin(s.t*.3)*15*s.side;else AM().steer(w,s);
   s.x+=s.vx;s.y+=s.vy;const wall=hitWall(w,s.x-s.w/2,s.y-s.h/2,s.x+s.w/2,s.y+s.h/2);
   if(wall&&!s.back){if(wall.c!=null&&at(w,wall.c,wall.r)==='%'&&(s.lv>=1||s.d>=2)){w.T[wall.r][wall.c]=' ';ev(w,'break',(wall.c+.5)*T,(wall.r+.5)*T);}
    if(s.k==='molten'){w.fire.push({x:s.x,y:Math.min(floorAt(w,s.x-Math.sign(s.vx)*4,s.y-8),s.y+24),t:0,life:110});ev(w,'splash',s.x,s.y);w.shots.splice(i,1);continue;}
    if(s.bounce>0){s.bounce--;const bx=hitWall(w,s.x-s.w/2,s.y-s.vy-2,s.x+s.w/2,s.y-s.vy+2);if(bx)s.vx*=-1;else s.vy*=-1;s.x+=s.vx;s.y+=s.vy;ev(w,'tink',s.x,s.y);}
    else if(!s.home||s.t>10){ev(w,'tink',s.x,s.y);w.shots.splice(i,1);continue;}}}
  if(s.t>s.life){w.shots.splice(i,1);continue;}let gone=false;
  for(const f of w.foes){if(f.dead||f.hidden||Math.abs(f.x-s.x)>(f.w+s.w)/2||s.y+s.h/2+3<f.y-f.h||s.y-s.h/2-3>f.y||s.seen?.has(f))continue;if(f.block&&f.block(w,f,s)){ev(w,'tink',s.x,s.y,1);if(!s.orb&&!s.back){s.vx*=-.8;s.vy=-3;s.life=s.t+14;s.seen=new Set(w.foes);}continue;}
   strike(w,f,s.d,s.dir);if(s.pierce){(s.seen=s.seen||new Set()).add(f);if(--s.pierce<=0&&!(s.lv>=2&&f.dead))gone=true;}else gone=true;if(gone)break;}
  if(!gone&&w.boss&&w.bossOn&&!w.boss.dead&&B.touch(w,w.boss,s))gone=true;if(gone&&!s.back)w.shots.splice(i,1);else if(gone)s.t=Math.max(s.t,s.back+1);}
 for(let i=w.fire.length-1;i>=0;i--){const f=w.fire[i];f.t++;if(f.t>f.life){w.fire.splice(i,1);continue;}if(f.t%14===1){for(const q of w.foes)if(!q.dead&&Math.abs(q.x-f.x)<q.w/2+10&&Math.abs(q.y-f.y)<18)strike(w,q,1.2,1);if(w.boss&&w.bossOn&&Math.abs(w.boss.x-f.x)<w.boss.w/2+8&&w.boss.y>f.y-14)B.wound(w,w.boss,1,'molten');}}}
function strike(w,f,d,dir=1){if(f.st==='fall')return;f.hp-=d;f.flash=f.elite?11:6;if(f.k==='hornet'&&f.hp<=0){f.st='fall';f.tt=0;f.vy=-1.6;f.soft=1;f.fly=1;w.bad.length=0;w.score+=f.pts;boom(w,f.x,f.y-16,1.8);ev(w,'shotdown',f.x,f.y);return;}if(f.hp<=0){f.dead=true;w.score+=f.pts||100;boom(w,f.x,f.y-f.h/2,f.big?1.5:1);const r=w.rand()/(w.loki?1:w.D.drops);if(w.loki)require('src/engines/mega/loki.js').killed(w);else if(f.drop)drop(w,f.drop,f.x,f.y-8);else if(r<.34)drop(w,r<.05?'hp-big':r<.17?'hp-small':r<.2?'en-big':r<.27?'en-small':'bolt',f.x,f.y-8);}else ev(w,'hit',f.x,f.y-f.h/2);void dir;}
const drop=(w,k,x,y)=>w.drops.push({k,x,y,vy:-2.4,t:0});
function take(w,k,x,y){const p=w.p;ev(w,'take',x,y,k);if(k==='hp-big')p.hp=Math.min(p.max,p.hp+10);if(k==='hp-small')p.hp=Math.min(p.max,p.hp+3);const e=k==='en-big'?12:k==='en-small'?4:0;if(e){let q=w.weps[w.wep];if(q==='buster'||w.en[q]>=28)q=w.weps.slice(1).sort((a,b)=>w.en[a]-w.en[b])[0];if(q)w.en[q]=Math.min(28,w.en[q]+e);}if(k==='bolt')w.score+=50,w.bolts=(w.bolts||0)+1;if(k==='life')w.lives=(w.lives||0)+1;if(k==='tank')w.tanks=(w.tanks||0)+1;if(k==='heart'){p.max+=2;p.hp=p.max;w.heart=1;w.score+=1000;}if(k==='shard')w.score+=300,w.shards=(w.shards||0)+1;}
// ---------------------------------------------------------------- our hero
function stepHero(w,q){const p=w.p;p.stT++;if(p.inv>0)p.inv--;if(p.shootT>0)p.shootT--;if(p.kick>0)p.kick--;p.on=null;if(p.st==='in'){if(p.stT>34){p.st='play';}return;}if(p.st==='out'||p.st==='script'){return;}if(p.st==='dead'){if(p.stT>80&&!w.over)w.over={won:false};return;}
 const z=zoneAt(w,p.x,p.y),lock=w.lock>0;if(lock){w.lock--;q={x:w.walk||0,y:0};}
 if(q.jumpP)p.buf=8;else if(p.buf>0)p.buf--;
 // charge: hold fire with the buster
 const wk=w.weps[w.wep];if(w.loki){if(!lock)require('src/engines/mega/loki.js').attack(w,q);if(p.st!=='play')return;}else if(p.hurt>0){p.hurt--;p.ch=0;}else if(!lock){if(wk==='buster'){const c0=p.ch,A2=w.parts.arm;if(q.fireP)shoot(w,0);if(q.fire)p.ch=Math.min(A2?150:999,p.ch+(A2&&w.t%2?2:1));else{if(A2&&p.ch>132)shoot(w,3);else if(p.ch>66)shoot(w,2);else if(p.ch>26)shoot(w,1);p.ch=0;}for(const [at,n] of [[26,1],[66,2],[132,3]])if(c0<=at&&p.ch>at&&(n<3||A2))ev(w,'charge',p.x,p.y,n);}else{p.ch=0;if(q.fireP)shoot(w,0);else if(wk==='auto'&&q.fire&&w.t%5===0)shoot(w,0);}}
 const g=PH.g*(z?.g??1)*(w.gk??1);if(p.mode&&require('src/engines/mega/moments.js').hero(w,q,g)){if(p.y>w.H*T+30)die(w,'pit');return;}/* a bike, the air outside, a duel */
 if(p.ram>0){p.ram--;const m=move(w,p,7,22,p.dir*5.4,0,{});if(m.side){const c=Math.floor((p.x+p.dir*9)/T);let br=false;for(const r of [Math.floor((p.y-4)/T),Math.floor((p.y-18)/T)])if(at(w,c,r)==='%'){w.T[r][c]=' ';br=true;ev(w,'break',(c+.5)*T,(r+.5)*T);}if(!br)p.ram=0;}for(const f of w.foes)if(!f.dead&&Math.abs(f.x-p.x)<f.w/2+16&&f.y>p.y-24&&f.y-f.h<p.y&&w.t%4===0)strike(w,f,2.5,p.dir);if(w.boss&&w.bossOn&&Math.abs(w.boss.x-p.x)<w.boss.w/2+14&&w.boss.y>p.y-24&&w.boss.y-w.boss.h<p.y)require('src/engines/mega/bosses.js').wound(w,w.boss,3,'rig');p.ground=!!m.floor;p.vy=0;p.vx=p.dir*2;return tail(w);}
 // ladders
 const c0=Math.floor(p.x/T),body=()=>{for(const dy of [4,14])if(at(w,c0,Math.floor((p.y-dy)/T))==='H')return true;return false;};
 if(!p.lad&&p.hurt<=0&&!lock){if(q.y<-.5&&body()&&!p.sl){p.lad=true;p.x=(c0+.5)*T;p.vx=p.vy=0;}else if(q.y>.5&&p.ground&&at(w,c0,Math.floor((p.y+2)/T))==='H'){p.lad=true;p.x=(c0+.5)*T;p.y+=6;p.vx=p.vy=0;}}
 if(p.lad){p.sl=p.ads=p.wall=p.kt=0;p.dj=p.ad=false;if(q.x&&p.shootT>0)p.dir=q.x>0?1:-1;const v=p.shootT>0?0:q.y*PH.climb*(Math.abs(q.y)>.4?1:0);p.y+=v;p.anim+=Math.abs(v);p.pose=p.shootT>0?'climbs':'climb'+(1+Math.floor(p.anim/8)%2)/* hand over hand (owner, Dec 30: "looks weird that he's just standing there"): there is no pose 'climb', the sheet has climb1 and climb2 */;p.ground=false;const up=at(w,c0,Math.floor((p.y-1)/T));
  if(v<0&&up!=='H'&&at(w,c0,Math.floor((p.y+3)/T))==='H'){p.y=Math.floor((p.y+3)/T)*T;p.lad=false;p.ground=true;p.vy=0;}else if(v>0&&solidT(w,c0,Math.floor((p.y)/T))){p.lad=false;p.y=Math.floor(p.y/T)*T;p.ground=true;}else if(!body()&&at(w,c0,Math.floor((p.y-1)/T))!=='H')p.lad=false;
  if(q.jumpP){p.lad=false;p.buf=0;p.vy=q.y>.3?0:-PH.jump*.62;if(q.x)p.vx=Math.sign(q.x)*PH.run;ev(w,'jump',p.x,p.y);}return tail(w);}
 // dash: the button, or down + jump
 const head=()=>!!hitWall(w,p.x-6,p.y-22,p.x+6,p.y-13),dirIn=Math.abs(q.x)>.25?Math.sign(q.x):0;if(p.hurt>0){p.ads=p.wall=p.kt=0;p.dj=false;}
 if((q.slideP||p.buf>0&&q.y>.5)&&p.ground&&!p.sl&&p.hurt<=0){if(dirIn)p.dir=dirIn;p.sl=PH.slideT;p.free=!q.slideP;p.buf=0;ev(w,'slide',p.x,p.y);}
 else if(q.slideP&&!p.ground&&!p.ad&&!p.ads&&!p.wall&&p.hurt<=0&&w.parts.air){if(dirIn)p.dir=dirIn;p.ads=PH.adT;p.ad=true;p.dj=true;p.cut=false;p.kt=0;ev(w,'airdash',p.x,p.y);}
 // walls: which side is one within reach
 const side=d=>!!hitWall(w,p.x+d*9-1,p.y-17,p.x+d*9+1,p.y-5);p.wall=0;if(p.wc>0)p.wc--;if(p.kt>0)p.kt--;if(p.kq>0)p.kq--;
 if(!p.ground&&!p.sl&&!p.ads&&p.hurt<=0&&!lock){if(dirIn&&p.vy>0&&!p.kt&&side(dirIn)){p.wall=p.ws=dirIn;p.wc=7;p.ad=false;p.dj=false;}
  if(p.buf>0&&p.coy<=0){const d=p.wc>0&&side(p.ws)?p.ws:dirIn&&side(dirIn)?dirIn:side(1)?1:side(-1)?-1:p.wc>0?p.ws:0;if(d){const far=!!q.dash;p.wall=0;p.wc=0;p.buf=0;p.vy=-PH.jump*.95;p.vx=-d*(far?PH.slide*.95:PH.kick);p.kt=far?10:PH.kickT;p.kq=26;p.dj=far;p.ad=false;p.dir=d;p.cut=true;ev(w,'kick',p.x+d*7,p.y-4,d);}}}
 if(p.sl>0){p.sl--;if(dirIn&&dirIn!==p.dir&&!head()){p.dir=dirIn;p.sl=0;}p.vx=p.dir*PH.slide;if(q.dash===false&&!p.free&&p.sl<PH.slideT-7)p.sl=0;if(p.sl===0&&head())p.sl=1;if(p.buf>0&&!head()&&q.y<=.5){p.sl=0;p.dj=true;}}
 else if(p.ads>0){p.ads--;p.vx=p.dir*PH.slide;p.vy=-g;if(dirIn&&dirIn!==p.dir||q.dash===false&&p.ads<PH.adT-6)p.ads=0;}
 else if(p.hurt>0||p.kt>0){}else{const v=p.dj&&!p.ground?PH.slide*.92:PH.run*(w.loki?1.4:1),want=dirIn*v;if(p.ground)p.dj=false;if(want)p.dir=dirIn;const ac=p.ground?PH.acc*(z?.ice?.18:p.stand?.c!=null&&at(w,p.stand.c,p.stand.r)==='I'?.3:1):PH.acc*(p.kq>0?1.35:.8);p.vx+=clamp(want-p.vx,-ac,ac);}
 if(p.buf>0&&(p.ground||p.coy>0)&&!p.sl&&p.hurt<=0&&!(q.y>.5)){p.vy=-PH.jump*(z?.g?.9:1);p.ground=false;p.coy=0;p.buf=0;p.cut=true;ev(w,'jump',p.x,p.y);}
 if(p.cut&&!q.jump&&p.vy<0){if(p.vy<-1.4)p.vy=-1.4;p.cut=false;}
 if(p.wall)p.vy=Math.min(p.vy,PH.wall-g);
 p.vy=Math.min(PH.fall,p.vy+g);const h=p.sl?12:22,was=p.ground,m0=p.stand;let push=(z?.wind||0)+(w.wind||0);if(p.ground||p.wall)p.carry=0;if(m0?.q){push+=m0.q.dx||0;if(m0.q.route||m0.q.own)p.carry=m0.q.dx||0;}else if(!p.ground&&p.carry){push+=p.carry;}else if(m0&&m0.q===undefined&&(at(w,m0.c,m0.r)==='<'||at(w,m0.c,m0.r)==='>'))push+=at(w,m0.c,m0.r)==='<'?-.85:.85;
 const m=move(w,p,7,h,p.vx+push,p.vy,{});if(w.hold){const x1=clamp(p.x,w.hold.L+10,w.hold.R-10);if(x1!==p.x){p.x=x1;p.vx=0;}}if(m.side){if(p.sl&&!head())p.sl=0;p.ads=0;}if(m.ceil)p.vy=Math.max(0,p.vy);
 if(m.floor){if(!was&&p.vy>2)ev(w,'land',p.x,p.y);p.ground=true;p.vy=0;p.coy=5;p.ads=p.wall=p.wc=p.kt=0;p.ad=false;p.cut=false;p.stand=m.floor;const f=m.floor;if(f.q==='C'||f.c!=null&&at(w,f.c,f.r)==='C'){const k=f.c+','+f.r;if(!w.crumb.has(k)){w.crumb.set(k,0);ev(w,'crack',(f.c+.5)*T,f.r*T);}}if(f.q&&f.q.k==='mover')f.q.rode=true;}
 else{p.ground=false;p.stand=null;if(p.coy>0)p.coy--;if(p.sl&&!was){p.sl=0;p.dj=true;}if(p.wall&&w.t%7===0)ev(w,'scrape',p.x+p.wall*7,p.y-2,p.wall);}
 if(p.wall)p.dir=-p.wall;
 return tail(w);}
// dogs are dogs: stand still for a moment and he sniffs; next to something KC has marked (every third prop, q.kc) he pees over it, so that it's his: event 'mine', a little health
function dogs(w){const p=w.p;if(p.pose!=='idle'||w.busy>w.t-30||p.hurt>0||p.ch>0||w.loki||w.bossOn||w.hold||w.eat||w.lock>0||p.st!=='play'&&p.st){p.sit=p.wee=p.dog=p.shk=0;return;}if(p.shk>0){p.shk--;p.dog=p.shk?'shake':0;return;}p.sit=(p.sit||0)+1;if(p.sit<70){p.dog=0;return;}
 const q=w.things.find(q=>q.k==='prop'&&!q.car&&q.i!=='0'&&!q.mine&&isMarked(q)&&Math.abs(q.x-p.x)<30&&Math.abs(q.y-p.y)<14);
 if(!q){p.wee=0;p.dog=p.sit<220?'sniff':p.sit>520?'sit':0;return;}p.wee=(p.wee||0)+1;if(p.wee<60){p.dog='sniff';return;}p.dog='pee';p.dir=q.x>=p.x?-1:1;/* the painted leg goes up behind him */if(p.wee>=145){q.mine=1;p.sit=p.wee=p.dog=0;p.shk=42;p.hp=Math.min(p.max,p.hp+2);ev(w,'mine',q.x,q.y);}}
const isMarked=q=>q.i!=='0'&&Math.floor(q.x/8)%3===0;
function tail(w){const p=w.p;p.anim+=Math.abs(p.vx)*(p.lad?0:1);p.pose=p.hurt>0?'hurt':p.lad?p.pose:p.sl||p.ads?(p.shootT>0?'dashs':'dash'):p.wall?(p.shootT>0?'walls':'wall'):!p.ground&&p.kq>14?'kick':!p.ground?(p.shootT>0?'jumps':'jump'):Math.abs(p.vx)>.4?'run'+(1+Math.floor(p.anim/11)%4)+(p.shootT>0?'s':''):p.shootT>0?'shoot':'idle';dogs(w);
 const b=dmgAt(w,p.x-5,p.y-(p.sl?10:20),p.x+5,p.y-1,'^~');if(b==='~'){die(w,'burnt');return;}if(b==='^'){if(hurt(w,9,null,'spikes'))p.vy=-4;}if(p.y>w.H*T+30)die(w,'pit');
 if(w.D.pit&&p.ground&&w.t%12===0&&(p.stand?.q==='#'||p.stand?.q==='='||p.stand?.q==='X')){const c=Math.floor(p.x/T),r=Math.round(p.y/T),q=w.safe.at(-1),f=c2=>'#=X'.includes(at(w,c2,r));if(f(c)&&f(c-1)&&f(c+1)&&(!q||Math.abs(q[0]-p.x)>20||q[1]!==p.y)){w.safe.push([(c+.5)*T,r*T]);if(w.safe.length>14)w.safe.shift();}}
 if(w.D.heal&&p.st==='play'&&p.hp<p.max&&w.t-w.hitT>150&&w.t%w.D.heal===0)p.hp++;}
const zoneAt=(w,x,y)=>(w.L.zones||[]).find(z=>x>=z.x0*T&&x<z.x1*T&&(z.y0==null||y>=z.y0*T&&y<z.y1*T))||null;
// ---------------------------------------------------------------- the stage's own machinery
function stepThings(w){const p=w.p;for(const q of w.things){q.t++;const tt=w.t;
  if(q.k==='moment'){require('src/engines/mega/moments.js').step(w,q);continue;}if(q.own)continue;
  if(q.k==='mover'&&q.route)require('src/engines/mega/worlds.js').ride(w,q);
  else if(q.k==='zap'||q.k==='elite'||q.k==='rush')require('src/engines/mega/worlds.js').step(w,q);
  else if(q.k==='mover'){const ox=q.x,oy=q.y;if(q.loop){const L=q.loop,k=((tt*q.v+q.ph)%L+L)%L;q.x=q.x0+(q.v<0?-1:1)*0+k-(q.off||0);if(Math.abs(q.x-ox)>40){q.dx=0;q.dy=0;continue;}}else{const a=(tt/60*q.sp+(q.ph||0))*Math.PI*2,k=(1-Math.cos(a))/2;q.x=q.x0+(q.rx||0)*k;q.y=q.y0+(q.ry||0)*k;}q.dx=q.x-ox;q.dy=q.y-oy;if(p.stand?.q===q&&p.ground&&q.dy)p.y+=q.dy;}
  else if(q.k==='vanish'){const k=(tt+q.ph)%q.per,on=k<q.len;if(on&&!q.on&&Math.abs(q.x+8-p.x)<200)ev(w,'appear',q.x+8,q.y+8);q.on=on;q.warn=on&&k>q.len-30;q.soon=on?0:clamp(1-(q.per-k)/50,0,1);}
  else if(q.k==='beam'){const k=(tt+(q.ph||0))%q.per;q.on=k<q.len;q.warn=!q.on&&k>q.per-34;if(k===0&&Math.abs(q.x-p.x)<220)ev(w,'zap',q.x,q.y);if(q.on&&(q.hz?p.y>q.y-3&&p.y-(p.sl?12:21)<q.y+3&&p.x>q.x-5&&p.x<q.x+q.len2+5:Math.abs(p.x-q.x)<9&&p.y>q.y&&p.y-21<q.y+q.h))hurt(w,6,q.hz?null:q.x,'laser');}
  else if(q.k==='press'){const k=(tt+(q.ph||0))%q.per;const d=k<q.per*.55?0:k<q.per*.62?(k-q.per*.55)/(q.per*.07):k<q.per*.75?1:1-(k-q.per*.75)/(q.per*.25);q.d=d;if(k===Math.floor(q.per*.62)&&Math.abs(q.x-p.x)<240)ev(w,'slam',q.x+q.w/2,q.y+q.h);const y1=q.y+8+(q.h-8)*d;if(d>.05&&p.x+6>q.x&&p.x-6<q.x+q.w&&p.y-(p.sl?12:21)<y1&&p.y>q.y)hurt(w,9,null,'press');}
  else if(q.k==='lava'){if(q.act){q.y=Math.max(q.y1,q.y-q.v*w.D.chase);if(p.y>q.y+4&&p.x>q.x&&p.x<q.x+q.w&&p.st==='play')die(w,'burnt');}else if(p.x>q.x+(q.trig??20)&&p.x<q.x+q.w&&p.y>q.top){q.act=true;ev(w,'rise',p.x,p.y);}}
  else if(q.k==='item'){if(!q.got&&Math.abs(q.x-p.x)<13&&Math.abs(q.y-8-(p.y-11))<18){q.got=true;take(w,q.i,q.x,q.y);}}
  else if(q.k==='jet'){const k=(tt+(q.ph||0))%q.per;q.on=k<q.len;q.warn=!q.on&&k>q.per-30;if(k===0&&Math.abs(q.x-p.x)<230)ev(w,'jet',q.x,q.y);if(q.on&&p.st==='play'&&Math.abs(p.x-q.x)<13&&p.y<=q.y+3&&p.y>q.y-q.h){p.lad=false;p.sl=p.ads=0;p.ad=false;p.cut=false;p.coy=0;p.ground=false;p.vy=Math.max(-4.3,Math.min(p.vy,1)-.62);if(tt%6===0)ev(w,'wet',p.x,p.y);}}
  else if(q.k==='talk'){if(!q.got&&p.x>q.x&&p.st==='play'&&(p.ground||q.air)){q.got=true;ev(w,'talk',p.x,p.y,q.id);}}
  else if(q.k==='vault'){if(!q.open&&w.T[Math.round(q.y/T)+4][q.wx]!=='%'||!q.open&&w.T[Math.round(q.y/T)+5][q.wx]!=='%'){q.open=1;const r0=Math.round(q.y/T),c0=Math.round(q.x/T);for(let r=0;r<q.h;r++)for(let c=0;c<q.w;c++)w.T[r0+r][c0+c]=' ';ev(w,'vault',q.x,q.y,q.w,q.h);}}
  else if(q.k==='capsule'){if(!q.got&&Math.abs(q.x-p.x)<9&&Math.abs(q.y-p.y)<20&&p.ground&&p.st==='play')AM().enter(w,q);else if(q.done)q.t++;}
  // the road shuts and THE HORNET comes down; shot down, it falls through the road, and so do you: wall kicks bring you out
  else if(q.k==='ambush'){if(!q.st){if(!q.got&&p.x>q.x&&p.x<q.R&&p.ground&&p.st==='play'){q.st=1;q.t=0;w.hold={L:q.L,R:q.R,F:q.F,x:q.R-60};w.foes.length=w.bad.length=0;ev(w,'ambush',q.R-60,q.F-90);}}
   else if(q.st===1){if(q.t===50){const f=require('src/engines/mega/foes.js').spawn(w,'hornet',q.R-54,q.F-250,{now:1,high:1});f.A=q;f.y=f.y0=q.F-250;q.f=f;w.foes.push(f);}if(q.f){w.hold.x=q.f.x;if(q.f.st==='fall'){q.st=2;q.t=0;}}}
   else if(q.st===2){if(q.f.y>=q.F-3||q.t>240){q.f.dead=true;q.st=3;q.t=0;q.got=1;q.wx=clamp(q.f.x,q.c0*T+40,q.c1*T-40);q.wy=q.F;q.wv=1;w.hold=null;const r=Math.round(q.F/T);for(let c=q.c0;c<q.c1;c++)for(let i=0;i<2;i++)w.T[r+i][c]=' ';w.bx=null;p.inv=Math.max(p.inv,70);if(p.x>q.c0*T&&p.x<q.c1*T){p.ground=false;p.coy=0;p.sl=0;p.vy=-2.2;}boom(w,q.wx,q.F-10,3);w.shake=24;ev(w,'collapse',q.wx,q.F,q.c0,q.c1);}}
   else if(q.st===3){const y1=q.F+q.D;if(q.wy<y1){q.wv=Math.min(PH.fall,q.wv+.22);q.wy=Math.min(y1,q.wy+q.wv);if(q.wy>=y1){boom(w,q.wx-20,y1-10,1.8);boom(w,q.wx+24,y1-6,1.6);w.shake=14;for(const d of [-26,0,26])drop(w,d?'bolt':'hp-big',q.wx+d,y1-26);ev(w,'wreck',q.wx,y1);}}}}
  // Suckulon's hose comes over the roofs and eats the street behind you. Run. It chokes on a car
  else if(q.k==='eater'){/* q.look: 'truck' | 'light' | 'doors' in the worlds; q.keep = the floor stays */if(!q.st){if(!q.got&&p.x>q.x&&p.x<q.x1&&p.ground&&p.st==='play'){q.st=1;q.t=0;q.ex=p.x-230;q.ec=Math.floor(q.ex/T);w.eat=q;w.foes.length=0;ev(w,'eater',q.ex,q.F-60,q.look);}}
   else if(q.st===1){const d=p.x-q.ex;q.ex+=w.D.chase*(q.t<40?1.9:d>150?2.1:d>104?1.6:d<72?.98:1.26);for(const c=Math.floor(q.ex/T);q.ec<c;q.ec++){if(q.ec<0)continue;if(!q.keep){for(let r=0;r<w.H;r++)if(w.T[r][q.ec]!==' ')w.T[r][q.ec]=' ';w.bx=null;}ev(w,'eat',(q.ec+.5)*T,q.F);}for(const f of w.foes)if(f.x<q.ex+12&&!f.dead){f.dead=true;ev(w,'gulp',f.x,f.y);}if(q.t%5===0)w.shake=Math.max(w.shake,2);
    if(d<20&&p.st==='play'){if(hurt(w,5,q.ex,'hose')||p.inv>0){p.vx=3.4;p.vy=-4.6;p.ground=false;p.x=Math.max(p.x,q.ex+20);}}if(q.ex>q.x1-10||p.x>q.x1+150){q.st=2;q.t=0;q.got=1;ev(w,'choke',q.ex,q.F-40,q.look);}}
   else if(q.st===2){if(q.t%8===0&&q.t<70){w.shake=6;boom(w,q.ex+(w.rand()-.5)*50,q.F-20-w.rand()*60,.9);}if(q.t===74){boom(w,q.ex,q.F-46,3);w.shake=22;ev(w,'burst',q.ex,q.F-46);w.eat=null;q.st=3;}}}
  // inside the bag: what he loses on the way (never the cannon), where it goes quiet, where the walk ends
  else if(q.k==='forget'){if(!q.got&&p.x>q.x&&p.st==='play'&&p.ground){q.got=true;const cur=w.weps[w.wep],old=w.weps.slice(1),keep=q.keep?old.slice(-q.keep):[];if(keep.length<old.length){w.weps=['buster',...keep];w.wep=Math.max(0,w.weps.indexOf(cur));}ev(w,'forget',p.x,p.y,q.id,old.filter(k=>!keep.includes(k)));}}
  else if(q.k==='hush'){if(!q.got&&p.x>q.x){q.got=true;ev(w,'hush',p.x,p.y,q.song);}}
  else if(q.k==='finish'){if(!q.got&&p.x>q.x&&p.ground&&p.st==='play'){q.got=true;q.t=0;p.st='script';p.force='idle';p.vx=0;ev(w,'finish',p.x,p.y);}else if(q.got&&q.t>80&&!w.over)w.over={won:true,quiet:true};}
  else if(q.k==='gloom'){if(p.x>q.x&&!w.boss)w.dark=Math.min(q.d,(w.dark||0)+.004);}
  else if(q.k==='flag'){if(!q.got&&Math.abs(q.x-p.x)<14&&Math.abs(q.y-p.y)<40){q.got=true;w.check=[Math.floor(q.x/T),Math.round(q.y/T)-1];w.checked=true;p.hp=Math.min(p.max,p.hp+6);ev(w,'flag',q.x,q.y);}}
  else if(q.k==='cage'){if(!q.got){for(const s of w.shots)if(Math.abs(s.x-q.x)<16&&s.y>q.y-34&&s.y<q.y+2){q.hp=(q.hp??5)-s.d;s.life=0;q.flash=6;ev(w,'tink',s.x,s.y);if(q.hp<=0){q.got=true;q.t=0;w.freed=1;w.score+=1000;ev(w,'free',q.x,q.y);boom(w,q.x,q.y-16,1);break;}}if(q.flash>0)q.flash--;}}
  else if(w.loki&&(q.k==='swarm'||q.k==='chase'||q.k==='outro'))require('src/engines/mega/loki.js').thing(w,q);
  else if(q.k==='gate'){if(!q.open&&!q.shut&&(!q.exit||w.mid)&&p.x>q.x-12&&p.x<q.x+q.w&&p.y>q.y&&p.y<=q.y+q.h+2&&p.ground){q.open=true;q.t=0;w.lock=70;w.walk=.8;ev(w,'gate',q.x,q.y);}else if(q.open&&q.t>74){q.open=false;q.shut=true;ev(w,'gateShut',q.x,q.y);if(q.boss){require('src/engines/mega/bosses.js').begin(w,q);}}}
  else if(q.k==='foe'){if(!q.live&&(q.once?!q.done:true)){const d=Math.abs(q.x-p.x);if(d<(w.seeW||230)&&d>(q.near||60)&&Math.abs(q.y-p.y)<(w.seeH||170)&&(!q.gone||w.t-q.gone>400&&d>200)){q.live=true;q.done=true;const F=require('src/engines/mega/foes.js');const f=F.spawn(w,q.f,q.x,q.y,q);f.src=q;w.foes.push(f);if(w.D.twin&&!w.loki)F.twin(w,f);}}}}
 for(const [k,t] of w.crumb){const n=t+1;w.crumb.set(k,n);const [c,r]=k.split(',').map(Number);if(n===44){w.T[r][c]=' ';ev(w,'break',(c+.5)*T,(r+.5)*T);}else if(n>240){if(Math.abs(p.x-(c+.5)*T)>14||Math.abs(p.y-(r+.5)*T)>26){w.T[r][c]='C';w.crumb.delete(k);}}}
 for(let i=w.drops.length-1;i>=0;i--){const d=w.drops[i];d.t++;d.vy=Math.min(4,d.vy+.2);const ny=d.y+d.vy,f=hitWall(w,d.x-4,ny,d.x+4,ny+7);if(f&&d.vy>0)d.vy=0;else d.y=ny;if(Math.abs(d.x-p.x)<14&&Math.abs(d.y-(p.y-10))<18&&p.st==='play'){take(w,d.k,d.x,d.y);w.drops.splice(i,1);}else if(d.t>420||d.y>w.H*T+40)w.drops.splice(i,1);}}
function step(w,q){w.ev.length=0;w.t++;if(w.shake>0)w.shake--;if(w.over)return;if(w.cap){AM().scene(w,q);return;}if(w.L.white){require('src/engines/mega/white.js').step(w,q);return;}const F=require('src/engines/mega/foes.js'),B=require('src/engines/mega/bosses.js');if(w.frz>0){/* a finisher of Loki's: only he moves */w.frz--;stepHero(w,{x:0,y:0});return;}stepThings(w);if(w.cap)return;if(w.round)q=require('src/engines/mega/endPlay.js').input(w,q);stepHero(w,q);AM().wear(w);if(w.loki)require('src/engines/mega/loki.js').step(w);if(w.p.st!=='in'){F.stepFoes(w);stepShots(w);F.stepBad(w);if(w.boss)B.stepBoss(w);}}
Object.assign(exports,{shoot,die,isMarked,muzzle,T,PH,WEPS,COST,make,again,saved,step,move,hitWall,hurt,strike,boom,ev,at,solidT,floorAt,zoneAt,drop,rng,clamp});
