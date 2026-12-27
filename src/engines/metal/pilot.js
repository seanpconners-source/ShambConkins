// Louder Than Hell: the autopilot (CPU partner, tests). skill 0..1: how early it sees trouble and how well it sweeps. i = which rider.
const S=require('src/engines/metal/sim.js');
function pilot(w,i=0,skill=.7){const p=w.ps[i],R=w.R||{x:12,lo:1.1,hi:14},look=.55+.75*skill;if(p.dead||p.out)return {x:0,y:0,b:0};let best=null,bv=1e9;const want=target(w,p,i),v=Math.max(10,w.v);
 for(let a=-3;a<=3;a++)for(let j=-2;j<=2;j++){const x=S.clamp(p.x+a*2.2,-R.x,R.x),y=S.clamp(p.y+j*2,R.lo,R.hi);let c=Math.hypot(x-p.x,y-p.y)*.35+Math.hypot(x-want.x,y-want.y)*want.k;
  for(const o of w.orbs){const t=-o.z/Math.max(1,o.vz);if(t<0||t>look)continue;const d=Math.hypot(o.x+o.vx*t-x,o.y+o.vy*t-(o.g||0)*t*t/2-y);if(d<o.r+1.7)c+=26*(1.9-t);}
  for(const f of w.foes){if(f.z>2||f.p==='behind'||f.p==='rival')continue;const t=-f.z/v;if(t<look&&Math.hypot(f.x-x,f.y-y)<f.r+1.8)c+=30;}
  for(const r of w.rocks){const t=-r.z/v;if(t<-.1||t>look+.8)continue;if(S.inRock(r,x,y,1.1,Math.max(0,t)))c+=60*(2.4-t);if(t<.3&&S.inRock(r,(x+p.x)/2,(y+p.y)/2,.7,Math.max(0,t)))c+=40;}
  for(const b of w.beams){if(b.t>b.warn+b.on)continue;const at=b.at+(b.move||0)*Math.max(0,.25);if(b.hz?Math.abs(y-at)<b.w+1.1:Math.abs(x-at)<b.w+1.1)c+=55;}if(w.boss?.st==='lunge'&&Math.abs(x-w.boss.x)<6.4)c+=40;
  if(w.np>1){const o=w.ps[1-i];if(!o.dead&&!o.out&&Math.hypot(o.x-x,o.y-y)<3.4)c+=3;}
  if(c<bv){bv=c;best=[x,y];}}
 const dx=best[0]-p.x,dy=best[1]-p.y,danger=w.orbs.some(o=>o.z>-9&&!o.back&&Math.hypot(o.x-p.x,o.y-p.y)<2),X=S.clamp(dx*.9,-1,1),Y=S.clamp(dy*.9,-1,1);let b=0;
 if((w.t+i*.7)%1.9<1.75)b|=S.FIRE;if(danger&&w.t%.4<.05&&skill>.4)b|=S.ROLL;if(p.hp<30&&p.bm>0&&(w.orbs.length>10||w.boss)&&w.t%1<.02)b|=S.DROP;if(w.fl&&w.fl.g<34&&p.en>.3)b|=S.BOOST;
 return {x:X,y:b&S.ROLL?Math.min(.5,Y):Y,b};}
function target(w,p,i){const fork=w.rocks.find(r=>r.k==='fork'&&r.z<-2&&r.z>-150);if(fork)return {x:w.pick==='l'&&!fork.shut?fork.lx:fork.rx,y:fork.y,k:2};const ar=w.rocks.find(r=>r.k==='arch'&&r.z<-1&&r.z>-64);if(ar)return {x:ar.x,y:Math.min(Math.max(p.y,2.2),ar.y+1.6),k:2};const it=w.items.filter(q=>q.z<-4&&q.z>-60&&q.k!=='check')[0];if(it)return {x:it.x,y:it.y,k:1.2};const gate=w.rocks.find(r=>r.z<-2&&r.z>-110&&(r.k==='arch'||r.k==='wall'||r.k==='fork'));if(gate)return {x:gate.k==='fork'?(w.pick==='l'&&!gate.shut?gate.lx:gate.rx):gate.x,y:gate.k==='arch'?Math.min(p.y,gate.y+2):gate.y,k:1.6};
 if(w.boss&&w.boss.sp.length){const s=w.boss.sp[Math.floor(w.t/2.4+i)%w.boss.sp.length];return {x:S.clamp(w.boss.x+s.dx,-9,9),y:S.clamp(w.boss.y+s.dy,1.5,11),k:.8};}let f=null,b=1e9;for(const q of w.foes){if(q.z>-12||q.z<-100||S.K[q.k].hard)continue;const d=Math.hypot(q.x-p.x,q.y-p.y)-q.z*.05+(q.p==='tail'?-12:0);if(d<b){b=d;f=q;}}return f?{x:f.x,y:f.y,k:.7}:{x:w.np>1?(i?3:-3):0,y:5,k:.2};}
Object.assign(exports,{pilot});
