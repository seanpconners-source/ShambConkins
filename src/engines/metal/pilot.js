// Louder Than Hell: the autopilot (CPU, tests). skill 0..1: how early it sees trouble and how well it sweeps.
const S=require('src/engines/metal/sim.js');
function pilot(w,skill=.7){const p=w.p,look=.55+.75*skill;let best=null,bv=1e9;const want=target(w);
 for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){const x=S.clamp(p.x+i*2.1,-S.LX,S.LX),y=S.clamp(p.y+j*1.9,S.LO,S.HI);let c=Math.hypot(x-p.x,y-p.y)*.35+Math.hypot(x-want.x,y-want.y)*want.k;
  for(const o of w.orbs){const t=-o.z/Math.max(1,o.vz);if(t<0||t>look)continue;const d=Math.hypot(o.x+o.vx*t-x,o.y+o.vy*t-(o.g||0)*t*t/2-y);if(d<o.r+1.7)c+=26*(1.9-t);}
  for(const f of w.foes){if(f.z>2||f.path==='behind')continue;const t=-f.z/w.v;if(t<look&&Math.hypot(f.x-x,f.y-y)<f.r+1.8)c+=30;}
  for(const r of w.rocks){const t=-r.z/w.v;if(t<-.1||t>look+.8)continue;if(S.inRock(r,x,y,1.1))c+=60*(2.4-t);if(S.inRock(r,(x+p.x)/2,(y+p.y)/2,.7)&&t<.3)c+=40;}
  for(const b of w.beams){if(b.t>b.warn+b.on)continue;const at=b.at+(b.move||0)*Math.max(0,.25);if(b.hz?Math.abs(y-at)<b.w+1.1:Math.abs(x-at)<b.w+1.1)c+=55;}if(w.boss?.st==='lunge'&&Math.abs(x-w.boss.x)<6.4)c+=40;
  if(c<bv){bv=c;best=[x,y];}}
 const dx=best[0]-p.x,dy=best[1]-p.y,danger=w.orbs.some(o=>o.z>-9&&Math.hypot(o.x-p.x,o.y-p.y)<2);
 return {x:S.clamp(dx*.9,-1,1),y:S.clamp(dy*.9,-1,1),fire:(w.t%1.9)<1.75,rollP:danger&&w.t%.4<.05&&skill>.4,bombP:p.hp<30&&p.bombs>0&&(w.orbs.length>10||!!w.boss)&&w.t%1<.02};}
function target(w){const it=w.items.filter(q=>q.z<-4&&q.z>-60)[0];if(it)return {x:it.x,y:it.y,k:1.2};if(w.boss){const s=w.boss.q.spots[Math.floor(w.t/2.4)%w.boss.q.spots.length];return {x:S.clamp(w.boss.x+s[0],-9,9),y:S.clamp(w.boss.y+s[1],1.5,11),k:.8};}let f=null,b=1e9;for(const q of w.foes){if(q.z>-12||q.z<-100)continue;const d=Math.hypot(q.x-w.p.x,q.y-w.p.y)-q.z*.05;if(d<b){b=d;f=q;}}return f?{x:f.x,y:f.y,k:.7}:{x:0,y:5,k:.2};}
Object.assign(exports,{pilot});
