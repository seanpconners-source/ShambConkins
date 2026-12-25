// Mario Kart 3D courses. A course is a closed 3D ribbon: a centre line sampled every DS units, each sample carrying a
// frame (T forward, R right, U up), half width and flags (glue = anti-gravity, rails, gap, ramp surface). Karts live in
// track space (s along, d across, h above), so loops, corkscrews and wall rides need no special physics.
// World axes: Y up; yaw 0 faces +X and a right turn increases yaw (towards +Z).
// FORKS: between a piece with `fork` and the piece with `join` the road is two roads. Track space stays one (s, d): d < 0 is the left
// road, d > 0 the right one, with a strip of `med` on both sides of d = 0 that belongs to neither. Each road has its own lift (up)
// and shift (sideways) along the fork, so they run on different levels, spread apart, cross over each other and meet again; they are
// ribbons of their own (c.lane[0|1]: origin P, frame T R U, curvature kg kn, st = metres of road per unit of s). Always pass d to
// frame()/point()/bounds() so the right ribbon answers. An inner edge marked `open` has no rail: drop off it onto the road below.
const DS=6,D2R=Math.PI/180;
const ease=t=>t*t*(3-2*t);
const tFrom=(yaw,pitch)=>{const cp=Math.cos(pitch);return [cp*Math.cos(yaw),Math.sin(pitch),cp*Math.sin(yaw)];};
const rFrom=yaw=>[-Math.sin(yaw),0,Math.cos(yaw)];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];};

// Piece fields: len | turn+r | loop+r; pitch/roll (deg, eased to by the end), half, shift (lateral, loops),
// glue, rail (1 left, 2 right, 3 both), gap, surf ('ramp'|'glide'), lip {kick,glide}, flex ('A'|'B': solved lengths),
// boxes [f,[offsets]], coins [f0,f1,offset], pads [[f,offset]], ring f.
function pieceLen(p){if(p.loop)return 2*Math.PI*p.r;if(p.turn&&p.r)return Math.abs(p.turn)*D2R*p.r;return p.len;}
function trace(pieces,opt,lens){
 let yaw=opt.yaw0||0,pitch=0,roll=0,half=opt.half,P=[0,0,0];
 const S=[{P,yaw,pitch,roll,half,piece:-1}],marks=[];
 pieces.forEach((pc,pi)=>{
  const len=lens[pi],n=Math.max(1,Math.round(len/DS)),y0=yaw,p0=pitch,r0=roll,h0=half;
  const y1=y0+(pc.turn||0)*D2R,p1=pc.pitch!=null?pc.pitch*D2R:p0,r1=pc.roll!=null?pc.roll*D2R:r0,hw1=pc.half??h0,start=S.length-1;
  let ePrev=0;
  for(let k=1;k<=n;k++){const t=k/n,e=ease(t),tm=(k-.5)/n;
   const ym=y0+(y1-y0)*tm,pm=pc.loop?p0+2*Math.PI*tm:p0+(p1-p0)*ease(tm);
   const T=tFrom(ym,pm),R0=rFrom(ym),sh=(pc.shift||0)*(e-ePrev);ePrev=e;
   P=[P[0]+T[0]*DS+R0[0]*sh,P[1]+T[1]*DS,P[2]+T[2]*DS+R0[2]*sh];
   yaw=y0+(y1-y0)*t;pitch=pc.loop?p0+2*Math.PI*t:p0+(p1-p0)*e;roll=r0+(r1-r0)*e;half=h0+(hw1-h0)*e;
   S.push({P,yaw,pitch,roll,half,piece:pi});}
  if(pc.loop)pitch=p0;
  roll=Math.atan2(Math.sin(roll),Math.cos(roll));
  marks.push({pi,start,end:S.length-1});
 });
 return {S,marks};
}
const sm01=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// keys [[t,v],..] with an eased 0 at both ends of the fork
function curve(keys,t){const K=[[0,0],...(keys||[]),[1,0]];let i=0;while(i<K.length-2&&K[i+1][0]<t)i++;const [a,va]=K[i],[b,vb]=K[i+1];return va+(vb-va)*sm01((t-a)/((b-a)||1));}
function buildCourse(def){
 const wd=def.wide||1,mul=a=>a.map(v=>v*wd);
 const pieces=def.pieces.flat(3).map(p=>{const q={...p};if(wd!==1){if(q.shift)q.shift*=wd;if(q.half)q.half*=wd;if(q.off)q.off*=wd;if(q.boxes)q.boxes=q.boxes.map(([f,o])=>[f,mul(o)]);if(q.coins)q.coins=q.coins.map(([a,b,o])=>[a,b,o*wd]);if(q.pads)q.pads=q.pads.map(([f,o])=>[f,o*wd]);if(q.haz)q.haz=q.haz.map(([f,k,o])=>[f,k,o&&o.d?{...o,d:o.d*wd}:o]);}return q;});
 if(wd!==1)def={...def,half:def.half*wd,offroad:(def.offroad||0)*wd};
 // 'rest' turn closes the yaw to a full circle
 const sumTurn=pieces.reduce((a,p)=>a+(typeof p.turn==='number'?p.turn:0),0);for(const p of pieces)if(p.turn==='rest')p.turn=360*(def.turns||1)-sumTurn;
 const lens=pieces.map(pieceLen);
 // solve the two flex straights so the loop closes horizontally
 for(let it=0;it<5;it++){const {S}=trace(pieces,def,lens),e=S[S.length-1].P;const fa=pieces.findIndex(p=>p.flex==='A'),fb=pieces.findIndex(p=>p.flex==='B');if(fa<0||fb<0)break;
  const ya=yawAt(pieces,fa)+(def.yaw0||0),yb=yawAt(pieces,fb)+(def.yaw0||0),ax=Math.cos(ya),az=Math.sin(ya),bx=Math.cos(yb),bz=Math.sin(yb),det=ax*bz-az*bx;if(Math.abs(det)<.2)throw new Error('kart course: flex straights are parallel');
  const da=(-e[0]*bz+e[2]*bx)/det,db=(-ax*e[2]+az*e[0])/det;lens[fa]+=da;lens[fb]+=db;
  if((lens[fa]<DS*4||lens[fb]<DS*4)&&it===4)throw new Error(`kart course ${def.id}: flex lengths ${lens[fa].toFixed(0)} ${lens[fb].toFixed(0)}`);}
 const {S,marks}=trace(pieces,def,lens);
 const N=S.length-1,err=S[N].P;
 const c={id:def.id,N,DS,L:N*DS,lens,closeErr:Math.hypot(err[0],err[2]),
  px:new Float32Array(N),py:new Float32Array(N),pz:new Float32Array(N),T:new Float32Array(N*3),R:new Float32Array(N*3),U:new Float32Array(N*3),
  half:new Float32Array(N),roadHalf:new Float32Array(N),kg:new Float32Array(N),kn:new Float32Array(N),glue:new Uint8Array(N),rail:new Uint8Array(N),gap:new Uint8Array(N),surf:new Uint8Array(N),
  ramps:[],boxes:[],coins:[],pads:[],rings:[],hazards:[],decor:def.decor||{},startS:def.startS??60,arena:!!def.arena,theme:def.theme||'rainbow',name:def.name||def.id};
 for(let i=0;i<N;i++){const f=i/N,P=S[i].P;c.px[i]=P[0]-err[0]*f;c.py[i]=P[1]-err[1]*f;c.pz[i]=P[2]-err[2]*f;c.roadHalf[i]=S[i].half;}
 // hills: heights wanted at the corners (hy), an even curve through them
 {const K=marks.filter(m=>pieces[m.pi].hy!=null).map(m=>[(m.start+m.end)/2,pieces[m.pi].hy]),n=K.length;if(n>2){const m=K.map((k,i)=>{const a=K[(i+n-1)%n],b=K[(i+1)%n],d0=k[0]-a[0]+(i?0:N),d1=b[0]-k[0]+(i===n-1?N:0),s0=(k[1]-a[1])/d0,s1=(b[1]-k[1])/d1;return s0*s1<=0?0:2*s0*s1/(s0+s1);});
   for(let i=0;i<N;i++){let q=K.findIndex(k=>k[0]>i);q=q<0?n-1:(q+n-1)%n;const a=K[q],b=K[(q+1)%n],w=b[0]-a[0]+(q===n-1?N:0),u=((i-a[0]+N)%N)/w,u2=u*u,u3=u2*u;c.py[i]+=(2*u3-3*u2+1)*a[1]+(u3-2*u2+u)*w*m[q]+(-2*u3+3*u2)*b[1]+(u3-u2)*w*m[(q+1)%n];}}}
 // flags: a sample belongs to the piece that produced it (sample 0 to the last piece)
 for(let i=0;i<N;i++){const pc=pieces[S[i].piece<0?pieces.length-1:S[i].piece];c.glue[i]=pc.glue?1:0;c.rail[i]=pc.rail??(pc.glue?3:def.rail??3);c.gap[i]=pc.gap?1:0;c.surf[i]=pc.surf==='ramp'?1:pc.surf==='glide'?2:0;if(pc.gap)c.rail[i]=0;
  // an off-road band (grass, sand) beside the road widens the drivable ribbon
  c.half[i]=pc.gap||pc.surf||pc.glue?0:(pc.off??def.offroad??0);}
 // ---- forks: where they are, how wide, and the strip between the two roads
 c.sp=new Uint8Array(N);c.med=new Float32Array(N);c.railIn=new Uint8Array(N);c.gapS=new Uint8Array(N);c.forks=[];
 {let a=-1;for(const m of marks){const pc=pieces[m.pi];if(pc.fork){a=m.start;c.forks.push({f:pc.fork,i0:a,i1:0});}if(pc.join){c.forks[c.forks.length-1].i1=m.end;}}
  c.forks.forEach((k,q)=>{const n=k.i1-k.i0,med=k.f.med||16,hw=k.f.half||100;k.s0=k.i0*DS;k.s1=k.i1*DS;k.mid=(med+hw)/2;k.id=q;
   for(let e=0;e<=n;e++){const i=(k.i0+e)%N,s=e*DS,z=Math.min(s,(n-e)*DS),w=sm01(z/190);c.sp[i]=q+1;c.roadHalf[i]+=(hw-c.roadHalf[i])*w;c.half[i]=0;c.med[i]=med*sm01((z-40)/170);c.railIn[i]=3;
    [k.f.L,k.f.R].forEach((L,b)=>{if(!L)return;const t=e/n;for(const [a,bb] of L.open||[])if(t>=a&&t<=bb)c.railIn[i]&=~(1<<b);for(const [a,bb] of L.gap||[])if(t>=a&&t<=bb)c.gapS[i]|=1<<b;});}});}
 // the off-road band comes and goes gently
 for(let w=0;w<2;w++){for(let i=1;i<N*2;i++)c.half[i%N]=Math.min(c.half[i%N],c.half[(i-1)%N]+2.6);for(let i=N*2-1;i>0;i--)c.half[i%N]=Math.min(c.half[i%N],c.half[(i+1)%N]+2.6);}
 // no kart is squeezed off the edge where the band ends: a rail stands there
 for(let i=0;i<N;i++)if(!c.gap[i]&&c.half[i]>2&&c.half[(i+1)%N]<c.half[i]-1&&!c.gap[(i+9)%N])for(let q=0;q<10;q++)if(!c.surf[(i+q)%N])c.rail[(i+q)%N]=3;
 for(let i=0;i<N;i++)c.half[i]+=c.roadHalf[i];
 // frames from the closed centre line
 for(let i=0;i<N;i++){const a=(i-1+N)%N,b=(i+1)%N;const T=norm([c.px[b]-c.px[a],c.py[b]-c.py[a],c.pz[b]-c.pz[a]]);
  let R=rFrom(S[i].yaw),U=norm(cross(R,T));R=norm(cross(T,U));const ro=S[i].roll,cr=Math.cos(ro),sr=Math.sin(ro);
  const R2=[R[0]*cr-U[0]*sr,R[1]*cr-U[1]*sr,R[2]*cr-U[2]*sr],U2=[U[0]*cr+R[0]*sr,U[1]*cr+R[1]*sr,U[2]*cr+R[2]*sr];
  c.T.set(T,i*3);c.R.set(R2,i*3);c.U.set(U2,i*3);}
 for(let i=0;i<N;i++){const a=((i-1+N)%N)*3,b=((i+1)%N)*3,dT=[(c.T[b]-c.T[a])/(2*DS),(c.T[b+1]-c.T[a+1])/(2*DS),(c.T[b+2]-c.T[a+2])/(2*DS)];
  c.kg[i]=dT[0]*c.R[i*3]+dT[1]*c.R[i*3+1]+dT[2]*c.R[i*3+2];c.kn[i]=dT[0]*c.U[i*3]+dT[1]*c.U[i*3+1]+dT[2]*c.U[i*3+2];}
 // ---- the two ribbons of every fork (outside the forks they are the road itself)
 if(c.forks.length){c.lane=[0,1].map(()=>({P:new Float32Array(N*3),T:c.T.slice(),R:c.R.slice(),U:c.U.slice(),kg:c.kg.slice(),kn:c.kn.slice(),st:new Float32Array(N).fill(1)}));
  c.lane.forEach((L,b)=>{for(let i=0;i<N;i++){L.P[i*3]=c.px[i];L.P[i*3+1]=c.py[i];L.P[i*3+2]=c.pz[i];}
   for(const k of c.forks){const q=k.f[b?'R':'L']||{},n=k.i1-k.i0,at=e=>((k.i0+e)%N+N)%N;
    for(let e=1;e<n;e++){const i=at(e),t=e/n,up=curve(q.lift,t),sd=curve(q.shift,t);for(let z=0;z<3;z++)L.P[i*3+z]+=c.U[i*3+z]*up+c.R[i*3+z]*sd;}
    for(let e=0;e<=n;e++){const i=at(e),a=at(e-1),d=at(e+1),v=[0,1,2].map(z=>L.P[d*3+z]-L.P[a*3+z]),l=Math.hypot(...v);const T=v.map(z=>z/(l||1));L.st[i]=l/(2*DS);
     let R=[c.R[i*3],c.R[i*3+1],c.R[i*3+2]];const g=dot(R,T);R=norm(R.map((z,y)=>z-T[y]*g));let U=norm(cross(R,T));const ro=curve(q.roll,e/n)*D2R;if(ro){const cr=Math.cos(ro),sr=Math.sin(ro),R2=R.map((z,y)=>z*cr-U[y]*sr);U=U.map((z,y)=>z*cr+R[y]*sr);R=R2;}
     L.T.set(T,i*3);L.R.set(R,i*3);L.U.set(U,i*3);}
    for(let e=0;e<=n;e++){const i=at(e),a=at(e-1)*3,d=at(e+1)*3,g=2*DS*L.st[i],dT=[0,1,2].map(z=>(L.T[d+z]-L.T[a+z])/g);L.kg[i]=dT[0]*L.R[i*3]+dT[1]*L.R[i*3+1]+dT[2]*L.R[i*3+2];L.kn[i]=dT[0]*L.U[i*3]+dT[1]*L.U[i*3+1]+dT[2]*L.U[i*3+2];}}});
  // what stands on each road
  for(const k of c.forks)for(const b of [0,1]){const q=k.f[b?'R':'L']||{},sg=b?1:-1,at=f=>k.s0+(k.s1-k.s0)*f,mid=sg*k.mid;
   if(q.ramp)c.ramps.push({s:at(q.ramp[0]),kick:q.ramp[1]||60,glide:!!q.ramp[2],lane:sg});
   for(const [f,offs] of q.boxes||[])for(const o of offs)c.boxes.push({s:at(f),d:mid+o,t:0});
   for(const [f0,f1,o] of q.coins||[]){const m=Math.max(2,Math.round((f1-f0)*(k.s1-k.s0)/40));for(let e=0;e<m;e++)c.coins.push({s:at(f0+(f1-f0)*e/(m-1)),d:mid+o,t:0});}
   for(const [f,o] of q.pads||[])c.pads.push({s:at(f),d:mid+o,len:44,w:30});
   for(const [f,kind,o] of q.haz||[])c.hazards.push({kind,s:at(f),ph:0,span:26,...o,mid,d:mid+(o?.d||0)});}}
 // objects
 for(const m of marks){const pc=pieces[m.pi],s0=m.start*DS,s1=m.end*DS,at=f=>s0+(s1-s0)*f;
  if(pc.lip)c.ramps.push({s:s1,kick:pc.lip.kick||80,glide:!!pc.lip.glide,lane:0});
  if(pc.boxes)for(const [f,offs] of pc.boxes)for(const o of offs)c.boxes.push({s:at(f),d:o,t:0});
  if(pc.coins)for(const [f0,f1,o] of pc.coins){const n=Math.max(2,Math.round((f1-f0)*(s1-s0)/34));for(let k=0;k<n;k++)c.coins.push({s:at(f0+(f1-f0)*k/(n-1)),d:o,t:0});}
  if(pc.pads)for(const [f,o] of pc.pads)c.pads.push({s:at(f),d:o,len:44,w:30});
  if(pc.ring!=null)c.rings.push({s:at(pc.ring),h:pc.ringH||0});
  if(pc.haz)for(const [f,kind,o] of pc.haz)c.hazards.push({kind,s:at(f),d:0,ph:0,mid:0,...o});}
 let minY=Infinity,maxY=-Infinity;for(let i=0;i<N;i++){minY=Math.min(minY,c.py[i]);maxY=Math.max(maxY,c.py[i]);}c.minY=minY;c.maxY=maxY;
 // starting grid, two by two behind the line: CPU racers in front, the two players on the back row (like Mario Kart)
 const slot=(r,side)=>({s:c.startS-26-r*44-(side>0?16:0),d:side*c.roadHalf[0]*.42,psi:0});
 c.spawn=def.spawn||[slot(3,-1),slot(3,1),slot(0,-1),slot(0,1),slot(1,-1),slot(1,1),slot(2,-1),slot(2,1)];
 return c;
}
// A course drawn on a map: plan = corners [x,z,radius,{corner options}], e = what stands on the way from corner i to corner i+1 (pieces; a
// piece with `fill` takes what is left of the straight). Corner options go on the turn (roll, coins, boxes, haz, wall = anti-gravity).
function planPieces(plan,e,k=1,y=[]){
 const n=plan.length,P=plan.map(p=>[p[0]*k,p[1]*k]),dir=i=>{const a=P[i],b=P[(i+1)%n];return Math.atan2(b[1]-a[1],b[0]-a[0]);},len=i=>{const a=P[i],b=P[(i+1)%n];return Math.hypot(b[0]-a[0],b[1]-a[1]);};
 const turn=i=>{let a=dir(i)-dir((i-1+n)%n);while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;},rad=i=>plan[i][2]||280,tan=i=>rad(i)*Math.tan(Math.abs(turn(i))/2),out=[],give=[];
 for(let i=0;i<n;i++){
  const list=(e[i]||[]).flat(3).map(p=>({...p})),room=len(i)-tan(i)-tan((i+1)%n),used=list.reduce((a,p)=>a+(p.loop||p.fill?0:p.len),0),left=room-used;let fills=list.filter(p=>p.fill);
  if(left<24)throw new Error(`edge ${i}: ${Math.round(24-left)} short (room ${Math.round(room)})`);
  if(!fills.length){const p={len:0};list.push(p);fills=[p];}
  fills.forEach(p=>{p.len=left/fills.length;});give[i]=fills[0];out.push(...list);
  const c=(i+1)%n,a=turn(c)/D2R,{roll=8,wall,join,...o}=plan[c][3]||{},r=rad(c),s=Math.sign(a);
  if(wall)out.push({turn:a/3,r,roll:s*72,glue:true,coins:[[.3,1,0]]},{turn:a/3,r,glue:true,coins:[[0,1,0]],hy:y[c]||0},{turn:a/3,r,roll:0,glue:true});
  else out.push({turn:a*.3,r,roll:s*roll},{turn:a*.4,r,...o,hy:y[c]||0},{turn:a*.3,r,roll:0,...(join?{join}:{})});}
 // two straights the solver may stretch to close the loop: the first one and the longest that heads well off it
 let best=1,bl=0;const d0=dir(0);for(let i=1;i<n;i++){const x=Math.abs(Math.sin(dir(i)-d0));if(x>.55&&give[i].len*x>bl){bl=give[i].len*x;best=i;}}
 give[0].flex='A';give[best].flex='B';
 return {pieces:out,yaw0:d0};
}
function yawAt(pieces,k){let y=0;for(let i=0;i<k;i++)y+=(typeof pieces[i].turn==='number'?pieces[i].turn:0)*D2R;return y;}

// ---------------------------------------------------------------- queries
const wrapS=(c,s)=>((s%c.L)+c.L)%c.L;
const sdiff=(c,a,b)=>{let d=wrapS(c,b-a);if(d>c.L/2)d-=c.L;return d;};// shortest signed distance a→b along the loop
const idx=(c,s)=>Math.round(wrapS(c,s)/DS)%c.N;
function frame(c,s,o={P:[0,0,0],T:[0,0,0],R:[0,0,0],U:[0,0,0]},d=0){
 const u=wrapS(c,s)/DS,i=Math.floor(u)%c.N,j=(i+1)%c.N,t=u-Math.floor(u),L=c.lane&&(c.sp[i]||c.sp[j])?c.lane[d<0?0:1]:null,A0=L||c;
 if(L)for(let q=0;q<3;q++)o.P[q]=L.P[i*3+q]+(L.P[j*3+q]-L.P[i*3+q])*t;
 else{o.P[0]=c.px[i]+(c.px[j]-c.px[i])*t;o.P[1]=c.py[i]+(c.py[j]-c.py[i])*t;o.P[2]=c.pz[i]+(c.pz[j]-c.pz[i])*t;}
 for(const k of ['T','R','U']){const A=A0[k],v=o[k];let l=0;for(let q=0;q<3;q++){v[q]=A[i*3+q]+(A[j*3+q]-A[i*3+q])*t;l+=v[q]*v[q];}l=Math.sqrt(l)||1;v[0]/=l;v[1]/=l;v[2]/=l;}
 o.half=c.half[i]+(c.half[j]-c.half[i])*t;o.roadHalf=c.roadHalf[i]+(c.roadHalf[j]-c.roadHalf[i])*t;o.kg=A0.kg[i]+(A0.kg[j]-A0.kg[i])*t;o.kn=A0.kn[i]+(A0.kn[j]-A0.kn[i])*t;o.i=t<.5?i:j;
 o.st=L?L.st[i]+(L.st[j]-L.st[i])*t:1;o.med=c.med[i]+(c.med[j]-c.med[i])*t;
 return o;
}
function point(c,s,d,h=0,out=[0,0,0]){const f=frame(c,s,scratch,d);for(let q=0;q<3;q++)out[q]=f.P[q]+f.R[q]*d+f.U[q]*h;return out;}
const scratch={P:[0,0,0],T:[0,0,0],R:[0,0,0],U:[0,0,0]};
// the road a kart at d drives on at sample i: [left edge, right edge]
const bounds=(c,i,d)=>c.med[i]>.5?(d<0?[-c.half[i],-c.med[i]]:[c.med[i],c.half[i]]):[-c.half[i],c.half[i]];
// the middle of that road
const midOf=(c,i,d)=>{const m=c.med[i];return m>.5?(d<0?-1:1)*(m+c.half[i])/2:0;};
// is there a rail on that side (side -1 = left edge, 1 = right edge) of the road at d?
const railAt=(c,i,d,side)=>c.med[i]>.5&&(d<0)===(side>0)?!!(c.railIn[i]&(d<0?1:2)):!!(c.rail[i]&(side>0?2:1));
const gapAt=(c,i,d)=>!!c.gap[i]||c.sp[i]>0&&!!(c.gapS[i]&(d<0?1:2));
// the fork that starts within `look` ahead (or the one we are in)
const forkAhead=(c,s,look)=>{for(const k of c.forks){const a=sdiff(c,s,k.s0);if(a>0&&a<look)return k;const e=wrapS(c,s-k.s0);if(e<k.s1-k.s0)return k;}return null;};
// Nearest track coordinates of a world point, searching around a hint (track-space s). on = above drivable road.
function project(c,Q,hintS,span=48){
 const hi=idx(c,hintS),B=[-1,-1,-1],D=[Infinity,Infinity,Infinity];
 for(let k=-span;k<=span;k++){const i=(hi+k+c.N*4)%c.N;
  if(c.sp[i]&&c.med[i]>.5)for(let b=0;b<2;b++){const L=c.lane[b],m=(b?1:-1)*(c.med[i]+c.half[i])/2,dx=Q[0]-L.P[i*3]-L.R[i*3]*m,dy=Q[1]-L.P[i*3+1]-L.R[i*3+1]*m,dz=Q[2]-L.P[i*3+2]-L.R[i*3+2]*m,d2=dx*dx+dy*dy+dz*dz;if(d2<D[b+1]){D[b+1]=d2;B[b+1]=i;}}
  else{const dx=Q[0]-c.px[i],dy=Q[1]-c.py[i],dz=Q[2]-c.pz[i],d2=dx*dx+dy*dy+dz*dz;if(d2<D[0]){D[0]=d2;B[0]=i;}}}
 let best=null,bs=Infinity;
 for(let q=0;q<3;q++){const i=B[q];if(i<0)continue;const sg=q===1?-1:q===2?1:0,A=q?c.lane[q-1]:c,dx=Q[0]-(q?A.P[i*3]:c.px[i]),dy=Q[1]-(q?A.P[i*3+1]:c.py[i]),dz=Q[2]-(q?A.P[i*3+2]:c.pz[i]);
  const s=wrapS(c,i*DS+(dx*A.T[i*3]+dy*A.T[i*3+1]+dz*A.T[i*3+2])/(q?A.st[i]:1)),f=frame(c,s,scratch,sg),v=[Q[0]-f.P[0],Q[1]-f.P[1],Q[2]-f.P[2]];let d=dot(v,f.R);const h=dot(v,f.U),n=f.i,wrong=sg&&c.med[n]>.5&&d*sg<=0;if(wrong)d=sg*.01;
  const [lo,hi2]=bounds(c,n,sg||d),on=!wrong&&!gapAt(c,n,sg||d)&&d>=lo-2&&d<=hi2+2;
  // the road right under us wins; else whatever is nearest
  const score=on&&h>-12?Math.max(0,h)*.5-2000:Math.sqrt(D[q]);if(score<bs){bs=score;best={s,d,h,half:f.half,i:n,on};}}
 return best;
}
const surfaceAt=(c,s,d)=>{const i=idx(c,s);if(gapAt(c,i,d))return false;const [lo,hi]=bounds(c,i,d);return d>=lo-2&&d<=hi+2;};

// ---------------------------------------------------------------- the courses
// Prism Skyway: rolling hills with no rails, a jump over the void, an anti-gravity wall ride, a loop-the-loop,
// a barrel-roll corkscrew you drive upside down, dash panels and a glider ramp.
function rainbowRoad(){
 return buildCourse({id:'rainbow-road',name:'Prism Skyway',theme:'rainbow',wide:1.28,half:64,rail:3,startS:60,pieces:[
  // side 1: start straight and rolling hills with no rails
  {len:200,flex:'A',boxes:[[.9,[-36,-12,12,36]]]},
  {len:140,pitch:11,rail:0},{len:150,pitch:-11,rail:0,coins:[[.1,.9,0]]},{len:150,pitch:11,rail:0},{len:140,pitch:0,rail:0},
  {turn:-42,r:230,roll:-12},{turn:42,r:230,roll:12,coins:[[.3,.7,-22]]},{len:50,roll:0},
  // turn 1
  {turn:90,r:300,roll:14,coins:[[.2,.8,24]],ring:.5},
  {len:90,roll:0,pads:[[.7,0]]},
  // side 2: jump over the void, item boxes, glider ramp
  {len:110,pitch:13,surf:'ramp',rail:0,lip:{kick:30}},
  {len:210,pitch:-6,gap:true},
  {len:110,pitch:0,rail:0},
  {len:200,boxes:[[.45,[-40,-14,14,40]]],pads:[[.9,0]]},
  {len:130,pitch:16,surf:'glide',rail:0,lip:{kick:40,glide:true}},
  {len:640,pitch:-11,gap:true},
  {len:220,pitch:0,rail:0,boxes:[[.6,[-36,-12,12,36]]]},
  // turn 2: anti-gravity wall ride
  {len:60,glue:true,pads:[[.4,-20]]},
  {turn:30,r:250,roll:72,glue:true,coins:[[.3,1,0]]},{turn:30,r:250,glue:true,coins:[[0,1,0]],ring:.5},{turn:30,r:250,roll:0,glue:true},
  // side 3: loop-the-loop and a dash-panel drop
  {len:140,glue:true,pads:[[.55,0]]},
  {loop:true,r:150,shift:-150,glue:true,coins:[[.15,.85,0]]},
  {len:110,glue:true},
  {len:450,rail:2,coins:[[.1,.5,-30],[.5,.9,30]]},
  {len:240,pitch:-12,pads:[[.35,-24],[.35,24]]},
  {len:180,pitch:0,boxes:[[.6,[-36,-12,12,36]]]},
  {turn:-50,r:210,roll:-14},{turn:50,r:210,roll:14},{len:40,roll:0},
  // turn 3
  {turn:90,r:280,roll:18},
  {len:60,roll:0},
  // side 4: climb, then the barrel-roll corkscrew
  {len:200,flex:'B',pitch:6,coins:[[.2,.8,-20]]},{len:150,pitch:0},
  {len:70,glue:true,pads:[[.5,0]]},
  {len:840,roll:360,glue:true,coins:[[.15,.85,-26]],ring:.5},
  {len:70,glue:true},
  // turn 4 back to the line
  {turn:'rest',r:300,roll:14},
  {len:100,roll:0}
 ]});
}
// Milkshake Meadows: rolling farmland, wide asphalt with red-white kerbs and grass you can cut across (slow). Moo Moos
// wander over the road, Monty Moles pop out of the field, a barn wall ride, a glider jump over the river canyon and a
// hay-bale loop-the-loop.
function mooMooMeadows(){
 const B=[-40,-14,14,40];
 return buildCourse({id:'moo-moo-meadows',name:'Milkshake Meadows',theme:'meadow',wide:1.28,half:66,offroad:52,rail:3,startS:60,pieces:[
  {len:200,flex:'A',coins:[[.35,.6,0]],boxes:[[.85,B]]},
  {len:160,pitch:7},{len:180,pitch:-7,coins:[[.1,.9,12]]},{len:160,pitch:0,haz:[[.55,'cow',{ph:0}]]},
  // cow pasture
  {len:320,pitch:5,haz:[[.3,'cow',{ph:1.5}],[.75,'cow',{ph:4}]]},{len:120,pitch:0,pads:[[.5,-24],[.5,24]]},
  {turn:90,r:380,roll:6,coins:[[.2,.8,-20]]},{len:60,roll:0},
  {len:240,flex:'B',pads:[[.8,0]],haz:[[.25,'mole',{d:-28,ph:0}],[.5,'mole',{d:24,ph:1.3}],[.72,'mole',{d:-6,ph:2.4}]]},
  // hill jump
  {len:90,pitch:10,surf:'ramp',lip:{kick:45}},{len:150,pitch:0,boxes:[[.7,B]]},
  // anti-gravity ride round the barn wall
  {len:60,glue:true,pads:[[.4,0]]},{turn:30,r:260,roll:70,glue:true,coins:[[.3,1,0]]},{turn:30,r:260,glue:true,coins:[[0,1,0]]},{turn:30,r:260,roll:0,glue:true},{len:60,glue:true},
  // glider ramp over the river canyon
  {len:120,pitch:15,surf:'glide',rail:0,lip:{kick:40,glide:true}},{len:520,pitch:-9,gap:true},{len:180,pitch:0,boxes:[[.6,B]]},
  {turn:-60,r:280,roll:-8},{turn:60,r:280,roll:8},{len:40,roll:0},
  // hay-bale loop-the-loop
  {len:110,glue:true,pads:[[.5,0]]},{loop:true,r:140,shift:150,glue:true,coins:[[.15,.85,0]]},{len:100,glue:true},
  {turn:90,r:340,roll:6},{len:60,roll:0,haz:[[.5,'mole',{d:20,ph:.6}]]},
  {turn:-45,r:260,roll:-8},{turn:45,r:260,roll:8,coins:[[.3,.7,-14]]},{len:40,roll:0},{len:220,pitch:4,coins:[[.2,.8,0]],haz:[[.5,'cow',{ph:3}]]},{len:120,pitch:0},
  {turn:'rest',r:340,roll:6},{len:100,roll:0}
 ]});
}
// Flying Fish Beach: sandy road over the sea with soft sand either side. Sidestepper crabs scuttle across, Cheep Cheeps
// leap over the shore road, a jump across the water, a cliff glider, a wall ride round the lighthouse rock and an
// anti-gravity corkscrew through the reef.
function cheepCheepBeach(){
 const B=[-38,-13,13,38];
 return buildCourse({id:'cheep-cheep-beach',name:'Flying Fish Beach',theme:'beach',wide:1.3,half:62,offroad:44,rail:0,startS:60,pieces:[
  {len:240,flex:'A',boxes:[[.85,B]]},
  {len:120,pitch:6},{len:140,pitch:-6,coins:[[.1,.9,0]]},{len:160,pitch:0,haz:[[.35,'crab',{ph:0}],[.75,'crab',{ph:2.2}]]},
  {len:90,pitch:10,surf:'ramp',lip:{kick:42}},{len:170,pitch:0,pads:[[.6,0]],coins:[[.2,.8,-16]]},
  {turn:90,r:340,roll:6,coins:[[.2,.8,20]],rail:3},{len:40,roll:0},
  {len:240,flex:'B',rail:3,off:0,pads:[[.85,0]],haz:[[.3,'flyfish',{ph:0}],[.6,'flyfish',{ph:1.7}]]},
  {len:100,pitch:12,surf:'ramp',lip:{kick:40}},{len:220,pitch:-4,gap:true},{len:100,pitch:0},
  {len:180,boxes:[[.5,B]],haz:[[.85,'flyfish',{ph:.8}]]},
  {turn:90,r:300,roll:6,rail:3},{len:60,roll:0},
  // up the cliff and glide down to the bay
  {len:140,pitch:8},{len:120,pitch:16,surf:'glide',rail:0,lip:{kick:40,glide:true}},{len:420,pitch:-11,gap:true},{len:170,pitch:0,boxes:[[.6,B]]},
  {turn:-60,r:260,roll:-8,rail:3},{turn:60,r:260,roll:8,coins:[[.3,.7,-18]],rail:3},{len:40,roll:0},
  // wall ride round the lighthouse rock
  {len:60,glue:true},{turn:30,r:240,roll:70,glue:true,coins:[[.3,1,0]]},{turn:30,r:240,glue:true,coins:[[0,1,0]]},{turn:30,r:240,roll:0,glue:true},{len:60,glue:true,pads:[[.5,0]]},
  // anti-gravity corkscrew through the reef
  {len:70,glue:true,pads:[[.5,0]]},{len:760,roll:360,glue:true,coins:[[.15,.85,-24]],ring:.5},{len:70,glue:true},
  {len:300,coins:[[.3,.7,0]],haz:[[.4,'crab',{ph:1}],[.8,'crab',{ph:3.1}]]},
  {turn:'rest',r:320,roll:6,rail:3},{len:120,roll:0}
 ]});
}
// Cinder Keep: stone road and walls. Thwomps slam down in the halls, fire bars spin across the road, an open
// bridge jump and a glider over the lava, an anti-gravity wall ride, a loop over the lava and a corkscrew.
function bowsersCastle(){
 const B=[-36,-12,12,36];
 return buildCourse({id:'bowsers-castle',name:"Cinder Keep",theme:'castle',wide:1.3,half:60,rail:3,startS:60,pieces:[
  {len:300,flex:'A',boxes:[[.85,B]]},
  {len:240,pads:[[.15,0]],haz:[[.45,'weight',{d:-24,ph:0}],[.75,'weight',{d:24,ph:1.9}]]},
  {turn:90,r:200,roll:10},{len:40,roll:0},
  {len:200,flex:'B',boxes:[[.3,B]],haz:[[.75,'firebar',{d:0,ph:0}]]},
  {len:160,rail:0,coins:[[.1,.9,0]]},
  {len:100,pitch:12,surf:'ramp',rail:0,lip:{kick:45}},{len:200,pitch:-5,gap:true},{len:100,pitch:0,rail:0},
  // corkscrew
  {len:70,glue:true,pads:[[.5,0]]},{len:700,roll:-360,glue:true,coins:[[.15,.85,24]]},{len:70,glue:true},
  {len:60,glue:true},{turn:30,r:240,roll:70,glue:true},{turn:30,r:240,glue:true,coins:[[0,1,0]]},{turn:30,r:240,roll:0,glue:true},{len:60,glue:true,pads:[[.5,0]]},
  // loop-the-loop over the lava
  {len:100,glue:true},{loop:true,r:140,shift:-150,glue:true,coins:[[.15,.85,0]]},{len:100,glue:true},
  {len:200,pitch:-6},{len:60,pitch:0},
  {turn:-60,r:200,roll:-10},{turn:60,r:200,roll:10},{len:40,roll:0},
  {len:260,boxes:[[.15,B]],haz:[[.4,'weight',{d:-22,ph:.4}],[.62,'weight',{d:22,ph:1.6}],[.85,'weight',{d:0,ph:2.8}]]},
  {turn:90,r:220,roll:10},{len:40,roll:0},
  // climb, then glide over the lava hall
  {len:400,pitch:7},{len:100,pitch:0},{len:120,pitch:15,surf:'glide',rail:0,lip:{kick:40,glide:true}},{len:480,pitch:-10,gap:true},{len:150,pitch:0,boxes:[[.6,B]]},
  {turn:-45,r:200,roll:-10},{turn:45,r:200,roll:10,coins:[[.3,.7,0]]},{len:40,roll:0},
  {len:400,haz:[[.35,'firebar',{d:0,ph:1.5,len:46}],[.75,'weight',{d:0,ph:.9}]]},
  {turn:'rest',r:220,roll:10},{len:100,roll:0}
 ]});
}
const CLASSIC=[{id:'rainbow-road',name:'Prism Skyway',build:rainbowRoad},{id:'moo-moo-meadows',name:'Milkshake Meadows',build:mooMooMeadows},{id:'cheep-cheep-beach',name:'Flying Fish Beach',build:cheepCheepBeach},{id:'bowsers-castle',name:"Cinder Keep",build:bowsersCastle}];
// Balloon Battle arena: a wide floating rainbow ring with rolling hills, a rail round the outside and the void in the middle.
function battleRing(){
 const R=500,q=[];for(let k=0;k<8;k++)q.push({turn:45,r:R,pitch:[6,0,-6,0][k%4],rail:1});
 const c=buildCourse({id:'battle-ring',name:'Rainbow Battle Ring',theme:'rainbow',half:210,rail:1,arena:true,startS:0,pieces:q});
 c.spawn=[{s:0,d:0,psi:0},{s:c.L/2,d:0,psi:Math.PI}];
 c.boxes=[];for(let k=0;k<12;k++)c.boxes.push({s:(k+.25)*c.L/12,d:k%2?-110:90,t:0});for(let k=0;k<6;k++)c.boxes.push({s:(k+.75)*c.L/6,d:0,t:0});
 return c;
}

Object.assign(exports,{DS,planPieces,bounds,midOf,railAt,gapAt,forkAhead,buildCourse,rainbowRoad,mooMooMeadows,cheepCheepBeach,bowsersCastle,CLASSIC,battleRing,frame,point,project,surfaceAt,wrapS,sdiff,idx,cross,dot,norm});
