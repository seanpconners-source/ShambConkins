// Mega Mylo: what makes the nine worlds more than a row of pits (pure rules, called by sim.js stepThings). Built after the stages of Mega Man X (Dec 29, owner: "fun and
// challenging like the real mega man x stages"): every stage has one trick of its own, something big in the middle, and rewards you can see but not simply walk to.
//   mover with `route` = a RIDE (elevator, mine cart): goes when you stand on it, keeps your speed when you jump (p.carry), comes back for you if you fall off
//   'zap'   = a current that runs along the floor: jump it          'elite' = the road shuts, one big machine of the kind you just learned, it leaps too
//   'heart' = two more health for good (taken once per stage, saved by megaShamb.js)
const S=require('src/engines/mega/sim.js');const {T,ev,clamp}=S;
const pos=(q,s)=>{const R=q.route;let x=0,y=0;for(const [dx,dy] of R){const l=Math.hypot(dx,dy)*T;if(s<=l){const k=l?s/l:0;return [x+dx*T*k,y+dy*T*k];}s-=l;x+=dx*T;y+=dy*T;}return [x,y];};
const total=q=>q.sum??=q.route.reduce((a,[x,y])=>a+Math.hypot(x,y)*T,0);
function ride(w,q){const p=w.p,ox=q.x,oy=q.y,on=p.stand?.q===q&&p.ground;q.s=q.s||0;
 if(!q.go){q.vv=0;if(on&&++q.wt>14){q.go=1;q.off=0;ev(w,'ride',q.x+q.w/2,q.y);}if(!on)q.wt=0;q.wt=q.wt||0;}
 else if(q.go===1){q.vv=Math.min(q.v,(q.vv||0)+.05);q.s=Math.min(total(q),q.s+q.vv);if(w.t%26===0)ev(w,'rideOn',q.x+q.w/2,q.y);if(q.s>=total(q)){q.go=2;q.off=0;ev(w,'rideEnd',q.x+q.w/2,q.y);}
  if(!on){if(++q.off>150)q.go=3;}else q.off=0;}
 else if(q.go===2){if(!on){if(++q.off>200&&(Math.abs(p.y-q.y)>90||p.x<q.x-60))q.go=3;}else q.off=0;}
 else{q.s=Math.max(0,q.s-3.4);if(q.s===0){q.go=0;q.wt=0;}}
 const [dx,dy]=pos(q,q.s);q.x=q.x0+dx;q.y=q.y0+dy;q.dx=q.x-ox;q.dy=q.y-oy;if(on&&q.dy)p.y+=q.dy;}
function zap(w,q){const p=w.p,k=(w.t+(q.ph||0))%q.per,n=q.x1-q.x,s=k*q.v;q.on=s<n;q.warn=!q.on&&k>q.per-34;q.hx=q.dir>0?q.x+s:q.x1-s;if(k===0&&Math.abs((q.dir>0?q.x:q.x1)-p.x)<260)ev(w,'zap',q.hx,q.y);
 if(q.on&&Math.abs(p.x-q.hx)<10&&p.y>q.y-11&&p.y<q.y+5)S.hurt(w,4,q.hx,'zap');}
function elite(w,q){const p=w.p;
 if(!q.st){if(!q.got&&p.x>q.x&&p.x<q.R-20&&Math.abs(p.y-q.F)<4&&p.ground&&p.st==='play'){q.st=1;q.t=0;w.hold={L:q.L,R:q.R,F:q.F,x:q.R-60};w.foes.length=w.bad.length=0;ev(w,'elite',q.R-60,q.F-60,q.f);}return;}
 if(q.st===1){
  /* extreme: there are two of him */if(q.t===46||w.D.twin&&q.t===190){const f=require('src/engines/mega/foes.js').spawn(w,q.f,q.R-48,q.F-150,{now:1,high:1});f.K=1.75;f.w=Math.round(f.w*1.6);f.h=Math.round(f.h*1.65);f.hp=f.max=(q.hp||16)*w.D.elite;f.d=4;f.pts=1500;f.big=1;f.elite=q;f.fall=1;f.vy=0;f.et=0;if(q.t===46)q.foe=f;else{q.foe2=f;f.x=q.L+46;}w.foes.push(f);}
  const f=q.foe;if(f){const g=q.foe2;w.hold.x=f.dead&&g?g.x:f.x;for(const h of [f,g])if(h&&!h.dead)h.x=clamp(h.x,q.L+h.w/2+2,q.R-h.w/2-2);if(f.dead&&(!w.D.twin||g?.dead)){q.st=2;q.t=0;q.got=1;w.hold=null;w.bad.length=0;p.inv=Math.max(p.inv,60);S.boom(w,f.x,q.F-20,2.6);w.shake=18;for(const [k,d] of [['hp-big',-14],['en-big',14],['bolt',0]])S.drop(w,k,clamp(f.x+d,q.L+20,q.R-20),q.F-40);ev(w,'eliteDown',f.x,q.F-20);}}}
 // the machines still coming out of the wall while he lives: none (one fight, two of you)
}
// an elite between his own moves: a leap at you, and where he lands two sparks run along the floor. true = he is busy with it
function leap(w,f){const p=w.p,F=f.elite.F;f.et++;if(!f.fall&&!f.dizzy&&f.st==='walk'&&f.et>(f.hp<f.max/2?130:190)){f.fall=1;f.et=0;f.warn=22;f.fr=1;}
 if(!f.fall)return false;if(f.warn>0){f.warn--;if(f.warn===0){f.vy=-6.2;f.vx=clamp((p.x-f.x)/46,-2.7,2.7);f.dir=p.x<f.x?-1:1;ev(w,'jump',f.x,f.y);}return true;}
 f.vy+=.27;f.x+=f.vx||0;f.y+=f.vy;f.fr=2;if(f.y>=F){f.y=F;f.vx=f.vy=0;f.fall=0;f.et=0;f.tt=0;if(f.k==='shield')f.dizzy=62;/* he has to find his feet: now */w.shake=12;ev(w,'slam',f.x,F);for(const d of [-1,1])w.bad.push({k:'spark',x:f.x+d*f.w/2,y:F-6,vx:d*2.3,vy:0,g:0,r:5,d:3,t:0,life:86});}return true;}
// a room that shuts: wave after wave, the next one a breath after the last machine of this one
function rush(w,q){const p=w.p;if(!q.st){if(!q.got&&p.x>q.x+8&&p.x<q.R-30&&Math.abs(p.y-q.F)<4&&p.ground&&p.st==='play'){q.st=1;q.t=0;q.n=0;q.gap=0;q.mine=[];w.hold={L:q.L,R:q.R,F:q.F,x:(q.L+q.R)/2};w.foes.length=w.bad.length=0;ev(w,'rush',p.x,q.F-40,0,q.waves.length);}return;}
 if(q.st===1){w.hold.x=p.x;if(q.mine.every(f=>f.dead||!w.foes.includes(f))){if(++q.gap<(q.n?34:26))return;if(q.n>=q.waves.length){q.st=2;q.got=1;w.hold=null;w.bad.length=0;S.drop(w,'hp-big',(q.L+q.R)/2-12,q.F-50);S.drop(w,'en-big',(q.L+q.R)/2+12,q.F-50);ev(w,'rushDone',p.x,q.F-40);return;}
   if(q.n&&w.D.hit>1.2)S.drop(w,'hp-big',(q.L+q.R)/2,q.F-60);/* a bone between the waves where every hit costs more */
   q.gap=0;q.mine=q.waves[q.n++].map(([k,x,y])=>{const f=require('src/engines/mega/foes.js').spawn(w,k,x,y,{now:1,high:k==='glassbat'/* it comes down by itself; everything else hangs where a jump shot reaches */});f.tt=-18;w.foes.push(f);ev(w,'beamin',x,y);return f;});for(const f of [...q.mine])if(w.D.twin){const g=require('src/engines/mega/foes.js').twin(w,f);if(g)q.mine.push(g);}}else q.gap=0;for(const f of q.mine){const x=clamp(f.x,q.L+f.w/2+2,q.R-f.w/2-2);if(x!==f.x){f.x=x;f.dir=x<w.p.x?1:-1;}}}}
const step=(w,q)=>{if(q.k==='zap')zap(w,q);else if(q.k==='rush')rush(w,q);else elite(w,q);};
Object.assign(exports,{ride,step,leap,pos,total});
