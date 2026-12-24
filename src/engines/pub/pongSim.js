// Beer pong ball physics in metres (Node-testable, no DOM). The thrower stands at d = 0 looking down the table; x = right, y = up, d = away.
// The ball really meets the cups: the rolled rim is a ring, the wall a cone, the beer stops it. A shot = {D distance it is meant for, yaw,
// b: bounce shot}. Both phones run the same steps, so a throw replays the same way.
const L=2.1,W=.74,TY=.76,R1=.052,R0=.036,CH=.132,BR=.0205,GR=9.8,SP=.11,E=.78,F=.87,FILL=.62,H=1/480;
const START={x:0,y:TY+.4,d:-.12},LOB=2.85,DIP=-.25;
function rack(rows=4){const c=[],d0=L-.13-(rows-1)*SP*.866;for(let r=0;r<rows;r++)for(let i=0;i<=r;i++)c.push({x:(i-r/2)*SP,d:d0+r*SP*.866,id:c.length,gone:false});return c;}
// the tightest arrangement for n cups that are left (a re-rack)
const FORMS={1:[[0,1]],2:[[0,0],[0,1.25]],3:[[0,0],[-.5,1],[.5,1]],4:[[0,0],[-.5,1],[.5,1],[0,2]],5:[[-.5,0],[.5,0],[-1,1],[0,1],[1,1]],6:[[0,0],[-.5,1],[.5,1],[-1,2],[0,2],[1,2]],7:[[-.5,0],[.5,0],[-1,1],[0,1],[1,1],[-.5,2],[.5,2]],8:[[-.5,0],[.5,0],[-1,1],[0,1],[1,1],[-1.5,2],[-.5,2],[.5,2]],9:[[0,0],[-.5,1],[.5,1],[-1,2],[0,2],[1,2],[-1.5,3],[-.5,3],[.5,3]]};
function rerack(cups){const left=cups.filter(c=>!c.gone),f=FORMS[left.length];if(!f)return false;const deep=Math.max(...f.map(q=>q[1]));left.forEach((c,i)=>{c.x=f[i][0]*SP;c.d=L-.17-(deep-f[i][1])*SP*.866;});return true;}
function launch({D,yaw,b}){const R=D-START.d,y0=START.y-TY-BR;let vh;if(!b){const dy=START.y-(TY+CH),t=(LOB+Math.sqrt(LOB*LOB+2*GR*dy))/GR;vh=R/t;return {x:START.x,y:START.y,d:START.d,vx:Math.sin(yaw)*vh,vd:Math.cos(yaw)*vh,vy:LOB,n:0,age:0};}
 const t1=(DIP+Math.sqrt(DIP*DIP+2*GR*y0))/GR,vy1=E*(GR*t1-DIP),t2=(vy1+Math.sqrt(Math.max(.01,vy1*vy1-2*GR*(CH-BR))))/GR;vh=R/(t1+F*t2);return {x:START.x,y:START.y,d:START.d,vx:Math.sin(yaw)*vh,vd:Math.cos(yaw)*vh,vy:DIP,n:0,age:0,b:true};}
// one step; returns {k:'cup'|'rim'|'wall'|'table'|'miss', cup} or null
function step(q,cups,h=H){q.age+=h;q.vy-=GR*h;q.x+=q.vx*h;q.y+=q.vy*h;q.d+=q.vd*h;let ev=null;const yr=TY+CH;
 for(const c of cups){if(c.gone)continue;const px=q.x-c.x,pd=q.d-c.d;if(px*px+pd*pd>.0081||q.y>yr+BR)continue;const r=Math.hypot(px,pd)||1e-6,ux=px/r,ud=pd/r;let vr=q.vx*ux+q.vd*ud;
  const set=(nr,nv)=>{q.x=c.x+ux*nr;q.d=c.d+ud*nr;q.vx+=ux*(nv-vr);q.vd+=ud*(nv-vr);vr=nv;};
  const dr=r-R1,dy=q.y-yr,m=Math.hypot(dr,dy);
  if(m<BR&&m>0){const nr=dr/m,ny=dy/m,vn=vr*nr+q.vy*ny;set(R1+nr*BR,vr-(vn<0?1.42*vn*nr:0));q.y=yr+ny*BR;if(vn<0){q.vy-=1.42*vn*ny;q.vx*=.97;q.vd*=.97;if(vn<-.25)ev={k:'rim',cup:c,v:-vn};}continue;}
  if(q.y>=yr)continue;const rw=R0+(R1-R0)*Math.max(0,(q.y-TY)/CH);
  if(r<R1){if(r>rw-BR){set(Math.max(0,rw-BR),vr>0?-vr*.3:vr);}if(q.y<TY+CH*FILL+BR*.4)return {k:'cup',cup:c};}
  else if(r<rw+BR){set(rw+BR,vr<0?-vr*.4:vr);ev={k:'wall',cup:c};}}
 if(q.vy<0&&q.y<TY+BR&&q.y>TY-.06&&Math.abs(q.x)<W/2+.01&&q.d>-.01&&q.d<L+.01){q.y=TY+BR;q.vy*=-E;q.vx*=F;q.vd*=F;q.n++;if(q.vy<.25){q.vy=0;}ev={k:'table',n:q.n};if(q.n>5)return {k:'miss'};}
 if(q.y<.25||q.age>3.2||q.d>L+1.3)return {k:'miss'};return ev;}
function path(shot,n=40){const q=launch(shot),out=[];let i=0;while(q.age<1.6&&q.y>TY-.05&&out.length<n){if(i++%10===0)out.push([q.x,q.y,q.d]);const e=step(q,[]);if(e?.k==='table'&&(!shot.b||e.n>1)||e?.k==='miss'){out.push([q.x,q.y,q.d]);break;}if(shot.b&&q.n&&q.vy<0&&q.y<TY+CH){out.push([q.x,q.y,q.d]);break;}if(!shot.b&&q.vy<0&&q.y<TY+CH){out.push([q.x,q.y,q.d]);break;}}return out;}
// play a whole throw: {cup|null, rim:n}
function play(shot,cups){const q=launch(shot);let rim=0;for(let i=0;i<1600;i++){const e=step(q,cups);if(!e)continue;if(e.k==='rim')rim++;if(e.k==='cup')return {cup:e.cup,rim};if(e.k==='miss')break;}return {cup:null,rim};}
// the shot that drops into the middle of a cup
const at=(c,b=false)=>({D:Math.hypot(c.x,c.d-START.d)+START.d,yaw:Math.atan2(c.x,c.d-START.d),b});
function cpuShot(cups,skill,rnd=Math.random){const left=cups.filter(c=>!c.gone);if(!left.length)return {D:1.8,yaw:0,b:false};const near=c=>left.filter(o=>o!==c&&Math.hypot(o.x-c.x,o.d-c.d)<SP*1.1).length,best=[...left].sort((a,b)=>near(b)-near(a)+(rnd()-.5)*2)[0],b=skill>.35&&rnd()<.12+.12*skill,g=()=>(rnd()+rnd()+rnd()-1.5)/.87,sg=(.17-.135*skill)*(b?1.15:1),q=at(best,b);return {D:q.D+g()*sg*1.1,yaw:q.yaw+g()*sg/1.9,b};}
Object.assign(exports,{L,W,TY,R1,R0,CH,BR,H,SP,FILL,START,rack,rerack,launch,step,path,play,at,cpuShot});
