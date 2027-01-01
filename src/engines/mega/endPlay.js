// Mega Mylo: the two rounds of the ending you PLAY with the cannon, in the same arena as its moving shots (endLive.js has the third part: holding on). Pure rules; looks and sounds: endLook.js, megaShamb.js.
//   jam   Bowlzo's glass and resin are stuck in Suckulon's throat: he can't breathe in. He chokes, coughs the glass at you, staggers; his bar runs down, for a moment you're winning. Then he coughs it all out, breathes, and the bar is full again
//   rage  "GIVE THEM BACK!": twenty seconds of everything Mylo has. FIRE held or hammered = one great shot after the other, they throw the machine back. At the end the cannon runs dry, and it isn't enough
// Nobody can lose them (his health stops at 1): the story goes on, whatever you do. w.round {id, t, st, tt, hits}; bosses.js stepBoss / wound and sim.js hurt ask for it.
const S=require('src/engines/mega/sim.js'),{ev,clamp}=S;
const JAM={min:660,max:1380,low:.07},RAGE={full:1080,dry:1200,end:1330,low:.3,cool:9};
const ORDER=['choke','cough','stagger','choke','cough','cough','stagger'];
const LV=()=>require('src/engines/mega/endLive.js');
function begin(w,id){LV().begin(w,id);const b=w.boss,p=w.p,m=w.live.m,F=w.live.F;
 w.round={id,t:0,st:id==='jam'?'choke':'press',tt:0,n:0,hits:0,cool:0,m,F};w.god=false;w.lock=0;w.bossOn=true;w.cine=null;w.ember={a:0};w.dark=.3;
 Object.assign(b,{max:40,hp:40,st:'round',tt:0,t:0,inv:0,flash:0,kx:0,x:m+62,y:F,pose:'hurt',mad:1});Object.assign(p,{st:'play',force:null,x:id==='jam'?m-58:m-14,y:F,dir:1,inv:50,hurt:0,ch:0,hp:Math.max(6,Math.round(p.max*(id==='jam'?.5:.42)))});
 if(id==='rage'){w.dark=.45;Object.assign(w.pals[0],{a:1,x:m-96,grey:1});w.rage=1;}else w.pals.length=0;return w;}
const set=(q,st)=>{q.st=st;q.tt=0;},mouth=b=>[b.x+b.dir*30*b.big,b.y-26*b.big],face=(w,b)=>{b.dir=w.p.x<b.x?-1:1;};
const meets=(w,b,n)=>{const p=w.p;if(Math.abs(p.x-b.x)<b.w/2+3&&p.y>b.F-b.h)S.hurt(w,n,b.x,'boss');};
function spit(w,b,i,n,harmless){const [X,Y]=mouth(b),D=b.dir,dx=Math.abs(w.p.x-X),v=harmless?1.5+w.rand()*4.5:clamp(dx/52*(.75+i*.13),.9,4.4);require('src/engines/mega/foes.js').bad(w,'glass',X,Y,D*v,-2.2-w.rand()*1.3-(harmless?1:0),{g:.11,r:harmless?0:5,d:2,life:150,piece:'g'+(1+(i+n)%5),spin:(w.rand()-.5)*.5,ghost:true,fn:(w2,q)=>{q.rot=(q.rot||0)+q.spin;if(q.y>b.F-3&&q.vy>0){if(!q.down){q.down=1;ev(w2,'chink',q.x,b.F,.5);q.vy*=-.4;q.vx*=.5;}else{q.y=b.F-3;q.vy=0;q.g=0;q.vx=0;q.spin=0;q.r=0;q.life=Math.min(q.life,q.t+34);}}}});}
function jam(w,q,b){const F=q.F,n=q.t,p=w.p;
 if(q.st!=='clear'&&(b.hp<=b.max*JAM.low+.01&&q.t>=JAM.min||q.t>JAM.max)){set(q,'clear');b.pull=0;b.rot=0;w.bad.length=0;}
 if(q.t===1)ev(w,'round',b.x,F,'jam');if(n%7===0&&q.st!=='clear')ev(w,'smoke',mouth(b)[0],mouth(b)[1]-6);
 const next=()=>set(q,ORDER[++q.n%ORDER.length]);b.stuck=1;
 if(q.st==='choke'){if(q.tt===1)face(w,b);b.rot=.05*Math.sin(n*.5);b.x+=(n%4<2?.6:-.6);b.pose=n%20<10?'inhale':'hurt';/* he tries: the wind starts and dies */if(q.tt===20||q.tt===58){ev(w,'gag',b.x,F);w.shake=6;}b.pull=q.tt>20&&q.tt<32||q.tt>58&&q.tt<68?b.dir:0;if(q.tt>86)next();}
 else if(q.st==='cough'){b.pull=0;b.rot=0;if(q.tt===1)face(w,b);const u=clamp(q.tt/30,0,1);if(q.tt<30){b.pose='inhale';b.big=1+.14*u;b.x-=b.dir*.35;if(q.tt===6)ev(w,'heave',b.x,F);}else{b.big=1;b.pose='hose';if(q.tt>=30&&q.tt<52&&q.tt%5===0){spit(w,b,(q.tt-30)/5,q.n);ev(w,'cough',...mouth(b));b.x-=b.dir*1.5;w.shake=Math.max(w.shake,4);}}if(q.tt>82)next();}
 else if(q.st==='stagger'){if(q.tt===1){face(w,b);ev(w,'rev',b.x,F);}b.rot=.13*Math.sin(q.tt*.16);b.pose=q.tt%14<7?'move1':'move2';if(q.tt===1)q.x0=b.x;if(q.tt>24&&!q.stop){b.x+=b.dir*(1.9+.9*Math.sin(q.tt*.21));if(Math.abs(b.x-q.x0)>170){q.stop=q.tt;ev(w,'thump',b.x,F);ev(w,'gag',b.x,F);}else if(b.dir<0?b.x<b.L+36:b.x>b.R-36){b.x=clamp(b.x,b.L+36,b.R-36);q.stop=q.tt;ev(w,'crash',b.x+b.dir*28,F-20);ev(w,'chink',b.x,F,1);w.shake=10;}}if(q.stop)b.pose='hurt';if(q.stop&&q.tt>q.stop+34||q.tt>150){q.stop=0;b.rot=0;next();}}
 // all of it comes out at once, and he breathes
 else{const t=q.tt,m=q.m;b.x+=(clamp(b.x,m+20,m+80)-b.x)*.05;if(t===1){ev(w,'heave',b.x,F);face(w,b);}if(t<54){b.pose=t%8<4?'hurt':'inhale';b.big=1+.3*(t/54);b.x+=t%4<2?1:-1;w.shake=Math.max(w.shake,2+t/10);if(t%12===0)ev(w,'gag',b.x,F);}
  if(t===54){for(let i=0;i<12;i++)spit(w,b,i,q.n,true);ev(w,'spew',...mouth(b));w.shake=26;b.stuck=0;}if(t>=54)b.stuck=0;if(t>=54&&t<82){b.pose='hose';b.big=1.3-.3*clamp((t-54)/12,0,1);}
  if(t===82)ev(w,'inhale',b.x,F);if(t>=82&&t<150){b.pose='inhale';b.pull=b.dir;b.big=1+.2*clamp((t-82)/30,0,1);if(Math.sign(w.p.x-b.x)===b.dir&&Math.abs(w.p.x-b.x)>60)w.p.x-=b.dir*.7;if(t>92){b.hp=Math.min(b.max,b.hp+b.max/46);if(t%3===0&&b.hp<b.max)ev(w,'fill',b.x,F);}}
  if(t===150){b.pull=0;b.pose='laugh';ev(w,'swell',b.x,F);w.shake=12;}if(t>150)b.pose=t%24<12?'laugh':'idle';if(t>196)w.over={won:true,warp:true};}
 if(q.st!=='clear')meets(w,b,2);}
// his own moves (bosses.js king, second half of the fight), only the ones that stay on him
const SWAP={inhale:'hose',dust:'fists',roll:'hose',swell:'idle'};
function rage(w,q,b){const t=q.t,F=q.F,p=w.p;if(t===1){ev(w,'round',b.x,F,'rage');b.st='idle';b.tt=20;}
 w.rage=t<RAGE.full?1:t<RAGE.dry?1-(t-RAGE.full)/(RAGE.dry-RAGE.full):0;w.p.inv=Math.max(w.p.inv,0);if(t%42===0&&t<RAGE.dry)ev(w,'beat',p.x,F);if(t%150===70&&t<RAGE.full)ev(w,'ring',p.x,F,.2);
 if(t<RAGE.dry){b.tt++;if(SWAP[b.st]){b.st=SWAP[b.st];b.tt=0;}const x0=b.x;require('src/engines/mega/bosses.js').B.king.step(w,b);if(SWAP[b.st]){b.st=SWAP[b.st];b.tt=0;}/* it keeps coming, whatever you throw at it */if(b.st==='idle'||b.st==='hose'||b.st==='fists')b.x+=Math.sign(p.x-x0)*(Math.abs(p.x-x0)>62?.5+.95*Math.min(1,t/RAGE.full):0);}
 else{/* the cannon is empty. It has not even felt it */if(t===RAGE.dry){b.pull=0;b.y=F;b.vy=0;b.rot=0;b.big=1;b.st='round';w.bad.length=0;ev(w,'swell',b.x,F);ev(w,'spent',b.x,F);}b.y=Math.min(F,b.y+6);b.dir=p.x<b.x?-1:1;b.pose=t%30<15?'laugh':'idle';if(b.hp<b.max){b.hp=Math.min(b.max,b.hp+b.max/44);if(t%3===0)ev(w,'fill',b.x,F);}if(t>=RAGE.end)w.over={won:true,warp:true};}
 b.x+=b.kx;b.kx*=.8;/* he never rolls over KC, she stands at the left */const k=w.pals[0];b.x=clamp(b.x,Math.max(b.L+58,k?k.x+66:0),b.R-58);if(t<RAGE.dry)meets(w,b,2);}
function step(w){const q=w.round,b=w.boss;q.t++;q.tt++;b.t++;if(b.flash>0)b.flash--;if(b.inv>0)b.inv--;if(q.cool>0)q.cool--;if(q.fire!=null){if(q.fire>=0)S.shoot(w,q.fire);else{const [mx,my]=S.muzzle(w.p);ev(w,'dry',w.p.x+w.p.dir*mx,w.p.y-my);}q.fire=null;}if(w.over)return;(q.id==='jam'?jam:rage)(w,q,b);}
// what the finger does: in his rage every press, and every moment FIRE is held, is a great shot; at the end they get smaller, then there is only a click
function input(w,i){const q=w.round;if(q.id!=='rage'||w.p.st!=='play')return i;const t=q.t,want=i.fire||i.fireP;w.p.ch=0;if(want&&q.cool<=0){q.cool=RAGE.cool;const lv=t<RAGE.full?2:t<RAGE.full+50?1:t<RAGE.dry?0:-1;if(lv<0)q.cool=14;q.fire=lv;}return {...i,fire:false,fireP:false,dash:true};}
// one of his shots arrives
function hit(w,b,d,k){const q=w.round;if(b.inv>0||q.st==='clear'||q.id==='rage'&&q.t>=RAGE.dry)return;q.hits++;if(q.id==='jam')b.flash=9;ev(w,'hit',b.x,b.y-b.h/2,k);
 if(q.id==='jam'){b.inv=8;/* the bar never runs faster than the story: after eleven seconds it may be empty */const floor=b.max*Math.max(JAM.low,1-q.t/JAM.min*(1-JAM.low));b.hp=Math.max(floor,b.hp-Math.min(d,3)*.95);b.x=clamp(b.x-b.dir*1.4,b.L+34,b.R-34);if(q.hits%3===0)ev(w,'chink',...mouth(b),.6);}
 else{b.inv=3;if(q.hits%2)b.flash=3;const u=q.t/RAGE.full;b.hp=Math.max(b.max*Math.max(RAGE.low,1-u*.85),b.hp-.72);b.kx=Math.sign(b.x-w.p.x)*(d>=5?.9:.35);w.shake=Math.max(w.shake,5);}}
// somebody who plays it in a test, or the attract mode
function bot(w){const q=w.round,b=w.boss,p=w.p,d=b.x-p.x,near=Math.abs(d)<74,i={x:near?-Math.sign(d):Math.abs(d)>120?Math.sign(d):0,y:0,fire:q.t%9<5,fireP:q.t%9===0};if(!i.x&&Math.sign(d)!==p.dir)i.x=Math.sign(d)*.3;if(near&&(p.x<b.L+24||p.x>b.R-24)){i.x=Math.sign(d);i.jump=true;i.jumpP=q.t%30===0;}if(p.y<b.F-30&&p.vy===0)i.x=Math.sign(d)||1;/* on a ledge he would shoot over him */if(w.bad.some(s=>s.r>0&&Math.abs(s.x-p.x)<34&&Math.abs(s.y-p.y)<40)){i.jump=true;i.jumpP=q.t%24===0;}return i;}
Object.assign(exports,{begin,step,input,hit,bot,JAM,RAGE});
