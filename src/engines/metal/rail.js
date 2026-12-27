// Louder Than Hell: the rail. A stage is one or more segments (main, then the side you pick at a fork); a segment has
//   rail: [[metres, turn°, pitch°, roll°], ...]   turn + = right, pitch = how steep it is at the END of the piece, roll = a corkscrew over the piece
//   env:  [[from metre, kind, {...}], ...]        what stands round it (ENV below); numbers glide into the next one over `mix` metres
// The rules (sim.js) live in rail space: x right, y up, z = -(metres ahead). at(rail,s) turns that into the bent world for drawing.
const PI=Math.PI,DS=4,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k;
// what a place can look like. gw = half the flat floor, wh = wall height, sl = how far the wall leans back, cl = ceiling height (0 = sky),
// rough = how wild the rock is, pit = the floor drops away, out = height of the land behind the walls, town = towers instead of rock
const ENV={
 canyon:{gw:19,wh:26,sl:9,cl:0,rough:1,pit:0,out:1.1},gorge:{gw:13,wh:34,sl:4,cl:0,rough:1,pit:0,out:1},open:{gw:44,wh:7,sl:16,cl:0,rough:.7,pit:0,out:.8},plain:{gw:70,wh:2,sl:20,cl:0,rough:.4,pit:0,out:.5},
 cave:{gw:12.5,wh:17,sl:3,cl:18,rough:.9,pit:0,out:1},tunnel:{gw:9.6,wh:13,sl:.6,cl:14,rough:.2,pit:0,out:1},hall:{gw:17,wh:25,sl:.2,cl:30,rough:0,pit:0,out:1,hall:1},chasm:{gw:20,wh:30,sl:6,cl:0,rough:1,pit:26,out:1},
 street:{gw:46,wh:.5,sl:4,cl:0,rough:0,pit:0,out:.2,town:1},avenue:{gw:46,wh:.5,sl:4,cl:0,rough:0,pit:0,out:.2,town:2},trench:{gw:13,wh:19,sl:.4,cl:0,rough:.05,pit:0,out:.1,town:3},sky:{gw:90,wh:.2,sl:10,cl:0,rough:.3,pit:24,out:.1,air:1},space:{gw:90,wh:0,sl:1,cl:0,rough:0,pit:0,out:0,space:1},tube:{gw:11,wh:15,sl:1.2,cl:16,rough:.35,pit:0,out:1,tube:1}};
const NUM=['gw','wh','sl','cl','rough','pit','out'];
// env entries -> what it is at metre s (a new object). A roof comes down from the sky, so a cave has a mouth
function envAt(seg,s){const L=seg.env;let i=0;while(i<L.length-1&&L[i+1][0]<=s)i++;const E=e=>e.q||(e.q={kind:e[1],...ENV[e[1]],...(e[2]||{})}),a=E(L[i]),o={...a},n=L[i+1];if(n){const b=E(n),m=b.mix??30,k=clamp((s-(n[0]-m))/m,0,1),q=k*k*(3-2*k);if(q>0)for(const f of NUM){const va=f==='cl'&&!a.cl?52:a[f],vb=f==='cl'&&!b.cl?52:b[f];o[f]=lerp(va,vb,q);}if(q>0&&(a.cl||b.cl)){o.cl=Math.max(4,o.cl);o.mouth=1;}}return o;}
// how far a rider may go here
const LX=12,LO=1.1,HI=14;
function room(seg,s,boss){if(boss)return {x:9.5,lo:LO,hi:11.5};const e=envAt(seg,s);return {x:clamp(e.gw-2.6,6.6,LX),lo:LO,hi:Math.min(HI,e.cl?e.cl-2.6:HI)};}
const railLen=p=>p.reduce((a,q)=>a+q[0],0);
function buildRail(pieces,start={p:[0,0,0],yaw:0,pitch:0},tail=0){/* tail = metres of easy bends after the end, for the fight there */const len=railLen(pieces),n=Math.ceil((len+420+tail)/DS)+2;let turn=new Float64Array(n),pit=new Float64Array(n),rl=new Float64Array(n);let s0=0,p0=start.pitch*180/PI;
 for(const [l,t=0,p=0,r=0] of pieces){for(let i=Math.ceil(s0/DS);i*DS<s0+l&&i<n;i++){const u=(i*DS-s0)/l;turn[i]=t/l;pit[i]=p0+(p-p0)*(u*u*(3-2*u));rl[i]=r/l;}s0+=l;p0=p;}for(let i=Math.floor(s0/DS)+1;i<n;i++){const u=i*DS-s0;pit[i]=p0*Math.exp(-u/60);if(tail)turn[i]=Math.sin(u/170)*.3*clamp(u/120,0,1);}
 const soft=(a,w,times)=>{for(let q=0;q<times;q++){const b=new Float64Array(n);let sum=0,c=0;for(let i=-w;i<n;i++){if(i+w<n&&i+w>=0){sum+=a[i+w];c++;}if(i-w-1>=0){sum-=a[i-w-1];c--;}if(i>=0)b[i]=sum/Math.max(1,c);}a=b;}return a;};
 turn=soft(turn,6,2);pit=soft(pit,4,1);rl=soft(rl,3,1);const S={len,n,P:new Float32Array(n*3),Y:new Float32Array(n),Q:new Float32Array(n),B:new Float32Array(n),R:new Float32Array(n)};let x=start.p[0],y=start.p[1],z=start.p[2],yaw=start.yaw,roll=0;
 for(let i=0;i<n;i++){const pr=pit[i]*PI/180;S.P[i*3]=x;S.P[i*3+1]=y;S.P[i*3+2]=z;S.Y[i]=yaw;S.Q[i]=pr;S.B[i]=clamp(turn[i]*.42,-.5,.5);S.R[i]=roll;x+=Math.sin(yaw)*Math.cos(pr)*DS;y+=Math.sin(pr)*DS;z-=Math.cos(yaw)*Math.cos(pr)*DS;yaw+=turn[i]*DS*PI/180;roll+=rl[i]*DS*PI/180;}
 return S;}
// the frame at metre s: o = {p, r (right), u (up), f (forward), bank, yaw, pitch}
function frame(S,s,o={p:[0,0,0],r:[0,0,0],u:[0,0,0],f:[0,0,0]}){let q=s/DS,i=Math.floor(q);i=clamp(i,0,S.n-2);const k=q-i,P=S.P,a=i*3,b=a+3,yaw=lerp(S.Y[i],S.Y[i+1],clamp(k,0,1)),pr=lerp(S.Q[i],S.Q[i+1],clamp(k,0,1)),rl=lerp(S.R[i],S.R[i+1],clamp(k,0,1)),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pr),sp=Math.sin(pr);
 for(let d=0;d<3;d++)o.p[d]=P[a+d]+(P[b+d]-P[a+d])*k;o.f[0]=sy*cp;o.f[1]=sp;o.f[2]=-cy*cp;let r0=cy,r1=0,r2=sy;let u0=r1*o.f[2]-r2*o.f[1],u1=r2*o.f[0]-r0*o.f[2],u2=r0*o.f[1]-r1*o.f[0];if(rl){const c=Math.cos(rl),n=Math.sin(rl),R=[r0*c-u0*n,r1*c-u1*n,r2*c-u2*n],U=[u0*c+r0*n,u1*c+r1*n,u2*c+r2*n];[r0,r1,r2]=R;[u0,u1,u2]=U;}
 o.r[0]=r0;o.r[1]=r1;o.r[2]=r2;o.u[0]=u0;o.u[1]=u1;o.u[2]=u2;o.bank=lerp(S.B[i],S.B[i+1],clamp(k,0,1));o.yaw=yaw;o.pitch=pr;o.roll=rl;return o;}
const T0={p:[0,0,0],r:[0,0,0],u:[0,0,0],f:[0,0,0]};
// rail space -> world
function put(S,s,x,y,out=[0,0,0]){const f=frame(S,s,T0);for(let d=0;d<3;d++)out[d]=f.p[d]+f.r[d]*x+f.u[d]*y;return out;}
Object.assign(exports,{ENV,DS,LX,LO,HI,envAt,room,buildRail,frame,put,railLen});
