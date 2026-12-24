// Flip cup physics (Node-testable, no DOM): an empty cup standing over the edge of the table gets flicked from underneath, turns in the
// air and really lands: a rigid body in the plane "away from you / up", four corners, bounce and friction, so it can teeter on the rim.
// u = away from you (0 = the table edge), y = up from the table top, a = turn (0 upright, PI = standing on its rim: that's the one).
const CH=.132,R1=.052,R0=.036,GB=.46*CH,GR=9.8,K2=.05*.05,EDGE=-.004,H=1/480,PI=Math.PI;
const SWEET=.36;// the flick (0..1.4) that lands clean; a very hard one goes round one and a half times
const corners=q=>{const s=Math.sin(q.a),c=Math.cos(q.a),o=[];for(const [t,r] of [[-GB,-R0],[-GB,R0],[CH-GB,-R1],[CH-GB,R1]])o.push([q.u+s*t+c*r,q.y+c*t-s*r]);return o;};
const stand=()=>({u:.012,y:GB,a:0,vu:0,vy:0,w:0,x:0,vx:0,roll:0,t:0,rest:0,hits:0,power:0});
// p = power, side = -1..1 how crooked the flick was
function launch(p,side=0){const q=stand();q.power=p;q.vy=1.5+.9*p;q.w=5+10*p;q.vu=.2+.05*p;q.vx=side*.42;q.roll=side;return q;}
function step(q,h=H){q.t+=h;q.vy-=GR*h;q.u+=q.vu*h;q.y+=q.vy*h;q.a+=q.w*h;q.x+=q.vx*h;let ev=null,low=0,touch=0;
 for(const [cu,cy] of corners(q)){if(cy>=0||cu<EDGE||cu>.86)continue;const ru=cu-q.u,ry=cy-q.y,vu=q.vu+q.w*ry,vy=q.vy-q.w*ru;touch++;low=Math.min(low,cy);
  if(vy<0){const e=vy<-.5?.3:0,jn=-(1+e)*vy/(1+ru*ru/K2);q.vy+=jn;q.w-=ru*jn/K2;const v2=q.vu+q.w*ry,m=1+ry*ry/K2,jt=Math.max(-.55*jn,Math.min(.55*jn,-v2/m));q.vu+=jt;q.w+=ry*jt/K2;if(vy<-.35)ev={k:'hit',v:-vy};}}
 if(low<0)q.y-=low*.9;if(touch){q.hits++;q.vx*=.985;q.w*=.9985;q.vu*=.998;}
 if(q.y<-.25||q.u<-.09)return {k:'off',ok:false};
 const calm=touch&&Math.abs(q.w)<.35&&Math.hypot(q.vu,q.vy)<.06;q.rest=calm?q.rest+h:0;
 if(q.rest>.07||q.t>2.6){const ok=Math.cos(q.a)<-.97&&Math.abs(q.roll)<.62;return {k:'rest',ok,turns:q.a/PI};}
 return ev;}
function play(p,side=0){const q=launch(p,side);for(let i=0;i<1500;i++){const e=step(q);if(e&&(e.k==='rest'||e.k==='off'))return {ok:e.ok,t:q.t,turns:q.a/PI,off:e.k==='off'};}return {ok:false,t:q.t,turns:q.a/PI};}
const cpuPower=(skill,rnd=Math.random)=>{const g=(rnd()+rnd()+rnd()-1.5)/.87;return Math.max(.02,SWEET+g*(.39-.23*skill));};
Object.assign(exports,{CH,R1,R0,GB,SWEET,H,stand,launch,step,play,corners,cpuPower});
