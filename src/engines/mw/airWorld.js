"use strict";
// City game: the airports' look (mw/airports.js has the layouts). world.js calls dress(x, zone) for each map part; every
// airport in that part gets: the grass field, runways (asphalt, the white edge lines, the threshold "piano keys", the
// numbers a pilot reads landing, the dashed centre line, the touchdown aiming bars, edge lights white, threshold lights
// green, end lights red, the approach light bars out past the busy ends, PAPI lights), taxiways (yellow centre line,
// blue edge lights), the concrete ramps, the terminal + concourses (curtain glass, jet bridges out to each gate), the
// control tower (glass cab, a rotating beacon), cargo hubs, hangars, the fire station, fuel tanks, a windsock, the
// parking garage, parking lots with cars, the perimeter fence, IND's solar farm.
const AP=require("src/engines/mw/airports.js");
const LABELS=(()=>{const L=[],seen=new Set();for(const ap of AP.LIST){for(const r of ap.runways)for(const n of r.id.split('/'))if(!seen.has(n)){seen.add(n);L.push(['rw:'+n,n,'#3e4044','#f2f2ee']);}
  for(const b of ap.blds)if(b[6])L.push(['air:'+ap.id+':'+b[6],b[6],b[5]==='cargo'&&b[6]==='DHL'?'#ffcc00':b[5]==='cargo'&&b[6]==='UPS'?'#5a3a1e':'#1a2a3a',b[6]==='DHL'?'#d40511':b[6]==='UPS'?'#ffb500':'#ffffff']);
  for(const o of ap.obl||[])if(o.label)L.push(['air:'+ap.id+':'+o.label,o.label,o.label==='FEDEX'?'#ffffff':'#1a2a3a',o.label==='FEDEX'?'#4d148c':'#ffffff']);
  L.push(['air:'+ap.id+':gate',ap.name.toUpperCase(),'#0e1e34','#ffffff']);}
 L.push(['air:dep','DEPARTURES ↑','#10284a','#ffffff'],['air:arr','ARRIVALS ↓','#10284a','#ffd23a'],['air:cvgtower','CVG','#ffffff','#10284a']);return L;})();
function dress(x,zone){const {bk,Gp,Gs,quad,walls,boxP,obox,cyl,sign,lampHead,fill}=x;
 const ga=bk('asphalt'),gk=bk('walk'),gg=bk('grass'),gl=bk('glass'),gc=bk('concrete');const W=[255,255,255,255],Y=[236,190,40,255],grey=v=>[v,v,v,255];
 const LIT=lampHead||Gp,at=x.atlasAt;
 // a rectangle along a direction: centre c, unit u (length axis), half length hl, half width hw, height y
 const rect=(g,c,u,hl,hw,y,col,uvs)=>{const r=[-u[1],u[0]],P=(a,b)=>[c[0]+u[0]*a+r[0]*b,y,c[1]+u[1]*a+r[1]*b];const p=[P(-hl,-hw),P(hl,-hw),P(hl,hw),P(-hl,hw)];
  quad(g,p[0],p[1],p[2],p[3],[0,1,0],uvs?p.map(q=>[q[0]/uvs,q[2]/uvs]):undefined,col);};
 const light=(px,pz,col,s=.35,h=.4)=>boxP(LIT,px-s/2,.02,pz-s/2,px+s/2,h,pz+s/2,col);
 for(const ap of AP.LIST){if(ap.zone!==zone)continue;const B=ap.box;
  // the field: mown grass over the box (an airfield in the hills or the farm country)
  {const nx=Math.ceil((B.x1-B.x0)/240),nz=Math.ceil((B.z1-B.z0)/240);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x0=B.x0+i*(B.x1-B.x0)/nx,x1=B.x0+(i+1)*(B.x1-B.x0)/nx,z0=B.z0+j*(B.z1-B.z0)/nz,z1=B.z0+(j+1)*(B.z1-B.z0)/nz;
   quad(gg,[x0,.005,z0],[x1,.005,z0],[x1,.005,z1],[x0,.005,z1],[0,1,0],[[x0/12,z0/12],[x1/12,z0/12],[x1/12,z1/12],[x0/12,z1/12]],[150,182,118,255]);}}
  // ramps (concrete)
  for(const a of ap.aprons||[])quad(gk,[a[0],.02,a[1]],[a[2],.02,a[1]],[a[2],.02,a[3]],[a[0],.02,a[3]],[0,1,0],[[a[0]/6,a[1]/6],[a[2]/6,a[1]/6],[a[2]/6,a[3]/6],[a[0]/6,a[3]/6]],grey(214));
  for(const o of ap.oaprons||[]){const u=[Math.sin(o.yaw),Math.cos(o.yaw)];rect(gk,[o.x,o.z],u,o.len/2,o.dep/2,.02,grey(214),6);}
  // runways
  const busy=ap.id==='cvg'||ap.id==='ind';
  for(const r of ap.runways){const L=r.len,u=[(r.b[0]-r.a[0])/L,(r.b[1]-r.a[1])/L],rt=[-u[1],u[0]],c=[(r.a[0]+r.b[0])/2,(r.a[1]+r.b[1])/2],hw=r.w/2,P=(al,of)=>[r.a[0]+u[0]*al+rt[0]*of,r.a[1]+u[1]*al+rt[1]*of];
   // the paved shoulders, the runway, its edge lines
   rect(ga,c,u,L/2+8,hw+5,.03,grey(150),8);rect(ga,c,u,L/2,hw,.045,[255,255,255,255],8);
   for(const s of [-1,1]){const e=P(L/2,s*(hw-1.2));rect(Gp,e,u,L/2-2,.45,.06,W);}
   // each end: piano keys, the number, the aiming point + touchdown bars, lights; ends[k] = [threshold along, dir]
   const ids=r.id.split('/');for(const [k,al0,dir] of [[0,0,1],[1,L,-1]]){const A=(al,of)=>P(al0+dir*al,dir*of),ud=[u[0]*dir,u[1]*dir],rd=[rt[0]*dir,rt[1]*dir];
    const keys=Math.max(4,Math.floor(r.w/5.6));for(let i=0;i<keys;i++){const of=-hw+3+(i+.5)*(r.w-6)/keys;if(Math.abs(of)<3)continue;rect(Gp,A(4+15,of),ud,15,Math.min(.9,(r.w-6)/keys*.3),.06,W);}
    // the number (read from the approach: its foot toward the threshold)
    const nm=ids[k],q=at&&at('rw:'+nm);if(q){const [u0,v0,u1,v1]=q,cx=A(52,0),w=Math.min(r.w*.5,4.5*nm.length+4),h=w*.55*(1.9/Math.max(1,nm.length*.6)),hl=Math.min(16,Math.max(9,h));
     const p0=[cx[0]-rd[0]*w/2-ud[0]*hl/2,.065,cx[1]-rd[1]*w/2-ud[1]*hl/2],p1=[cx[0]+rd[0]*w/2-ud[0]*hl/2,.065,cx[1]+rd[1]*w/2-ud[1]*hl/2],p2=[cx[0]+rd[0]*w/2+ud[0]*hl/2,.065,cx[1]+rd[1]*w/2+ud[1]*hl/2],p3=[cx[0]-rd[0]*w/2+ud[0]*hl/2,.065,cx[1]-rd[1]*w/2+ud[1]*hl/2];
     quad(Gs,p0,p1,p2,p3,[0,1,0],[[u0,v1],[u1,v1],[u1,v0],[u0,v0]]);}
    if(r.w>=40){for(const s of [-1,1])rect(Gp,A(L*.18,s*(hw*.42)),ud,Math.min(22,L*.05),2.4,.06,W);for(const d of [L*.1,L*.26])for(const s of [-1,1])for(const o of [hw*.26,hw*.4])rect(Gp,A(d,s*o),ud,5,.55,.06,W);}
    // threshold lights (green, facing in) + end lights (red), the PAPI beside the touchdown zone
    for(let of=-hw;of<=hw+.1;of+=3){const p=A(-1.5,of);light(p[0],p[1],[60,230,90,255]);const e=A(-3.5,of);light(e[0],e[1],[230,40,30,255],.25,.3);}
    {const lt=A(L*.12,-(hw+12));for(let i=0;i<4;i++){const p=[lt[0]-rd[0]*i*3,lt[1]-rd[1]*i*3];boxP(Gp,p[0]-.6,0,p[1]-.4,p[0]+.6,.9,p[1]+.4,grey(200));light(p[0]+ud[0]*.45,p[1]+ud[1]*.45,i<2?[255,250,240,255]:[230,40,30,255],.5,1.0);}}
    // approach lights: bars on posts out past the busy ends
    if(busy&&r.w>=40){for(let d=30;d<=270;d+=30){const p=A(-d,0),bar=d%60===0?14:6;for(let o=-bar/2;o<=bar/2+.01;o+=2){const q=[p[0]+rd[0]*o,p[1]+rd[1]*o];light(q[0],q[1],[255,248,230,255],.4,.9);}if(d>60)boxP(Gp,p[0]-.15,0,p[1]-.15,p[0]+.15,.8,p[1]+.15,grey(120));}}}
   // the centre line: 30 m dashes with 20 m gaps between the numbers
   for(let al=80;al<L-80;al+=50){const p=P(al+15,0);rect(Gp,p,u,15,.45,.06,W);}
   // edge lights every 30 m
   for(let al=0;al<=L;al+=30)for(const s of [-1,1]){const p=P(al,s*(hw+1.4));light(p[0],p[1],[255,250,236,255]);}}
  // taxiways: a parallel one on the ramp side of each runway (where it fits), stubs to the ends
  const blocked=(c,u,hl,hw)=>ap.blds.some(b=>{const cx=(b[0]+b[2])/2,cz=(b[1]+b[3])/2,dx=cx-c[0],dz=cz-c[1],al=Math.abs(dx*u[0]+dz*u[1]),of=Math.abs(-dx*u[1]+dz*u[0]),bx=(b[2]-b[0])/2,bz=(b[3]-b[1])/2,br=Math.hypot(bx,bz);return al<hl+br&&of<hw+br*.7;});
  const bx=ap.blds.length?ap.blds.reduce((s,b)=>s+(b[0]+b[2])/2,0)/ap.blds.length:ap.obl.reduce((s,b)=>s+b.x,0)/ap.obl.length,bz=ap.blds.length?ap.blds.reduce((s,b)=>s+(b[1]+b[3])/2,0)/ap.blds.length:ap.obl.reduce((s,b)=>s+b.z,0)/ap.obl.length;
  for(const r of ap.runways){const L=r.len,u=[(r.b[0]-r.a[0])/L,(r.b[1]-r.a[1])/L],rt=[-u[1],u[0]],c=[(r.a[0]+r.b[0])/2,(r.a[1]+r.b[1])/2],side=((bx-c[0])*rt[0]+(bz-c[1])*rt[1])>0?1:-1,off=r.w/2+(r.w>=40?55:30),tw=r.w>=40?11.5:7.5;
   const tc=[c[0]+rt[0]*off*side,c[1]+rt[1]*off*side];if(blocked(tc,u,L/2,tw+8))continue;
   rect(ga,tc,u,L/2-10,tw,.04,grey(190),8);for(let al=-L/2+12;al<L/2-12;al+=6){const p=[tc[0]+u[0]*al,tc[1]+u[1]*al];rect(Gp,p,u,2,.18,.06,Y);}
   for(let al=-L/2+10;al<=L/2-10;al+=30)for(const s of [-1,1]){const p=[tc[0]+u[0]*al+rt[0]*s*(tw+1),tc[1]+u[1]*al+rt[1]*s*(tw+1)];light(p[0],p[1],[40,90,255,255],.3,.35);}
   for(const al of [-L/2+14,0,L/2-14]){const m=[c[0]+u[0]*al+rt[0]*side*off/2,c[1]+u[1]*al+rt[1]*side*off/2];rect(ga,m,rt,off/2-r.w/2+2,tw,.042,grey(190),8);for(let o=-off/2+r.w/2+2;o<off/2;o+=6){const p=[m[0]+rt[0]*o,m[1]+rt[1]*o];rect(Gp,p,rt,2,.18,.062,Y);}}}
  // buildings
  const building=(b0)=>{const [x0,z0,x1,z1,h,kind,label]=b0,cx=(x0+x1)/2,cz=(z0+z1)/2;
   if(kind==='terminal'){walls(gl,x0,z0,x1,z1,0,h,8,4,W,{top:true,topG:gc});boxP(Gp,x0-3,h,z0-3,x1+3,h+1.2,z1+3,grey(220));const sd=ap.door[1]>cz?1:-1,zf=sd>0?z1:z0;/* the curb + canopy on the road's side */boxP(Gp,x0-2,0,Math.min(zf,zf+sd*9),x1+2,.3,Math.max(zf,zf+sd*9),grey(190));boxP(Gp,x0-1,6.5,Math.min(zf,zf+sd*10),x1+1,7,Math.max(zf,zf+sd*10),grey(235));for(let xx=x0+4;xx<x1;xx+=12)boxP(Gp,xx-.2,0,zf+sd*9.1-.2,xx+.2,6.5,zf+sd*9.1+.2,grey(160));
    sign(Gs,'air:dep',[cx-(x1-x0)*.25,4.8,zf+sd*10.05],0,0,14,1.6,[0,0,sd]);sign(Gs,'air:arr',[cx+(x1-x0)*.25,4.8,zf+sd*10.05],0,0,14,1.6,[0,0,sd]);}
   else if(kind==='concourse'){walls(gl,x0,z0,x1,z1,0,h,8,4,W,{top:true,topG:gc});boxP(Gp,x0-1,h,z0-1,x1+1,h+.8,z1+1,grey(225));}
   else if(kind==='garage'){for(let f=0;f<4;f++){boxP(gc,x0,f*3.5,z0,x1,f*3.5+.5,z1,grey(200));for(let xx=x0;xx<=x1;xx+=8)boxP(Gp,xx-.3,f*3.5+.5,z0,xx+.3,f*3.5+3.5,z0+.6,grey(170));if(f>0)for(let k=0;k<6;k++)fill.car(x0+8+k*((x1-x0-16)/5),z0+8+((k*7)%3)*12,false);}
    boxP(gc,x0,14,z0,x1,14.5,z1,grey(200));}
   else if(kind==='cargo'){walls(gc,x0,z0,x1,z1,0,h,10,6,grey(236),{top:true,topG:gc});for(let xx=x0+6;xx<x1-6;xx+=14)boxP(Gp,xx,0,z1-.2,xx+8,6,z1+.3,grey(120));}
   else if(kind==='hangar'){boxP(Gp,x0,0,z0,x1,h*.75,z1,grey(206));const n=6;for(let i=0;i<n;i++){const a0=i/n*Math.PI,a1=(i+1)/n*Math.PI,r=(z1-z0)/2,y0=h*.75;quad(Gp,[x0,y0+Math.sin(a0)*h*.35,cz-Math.cos(a0)*r],[x1,y0+Math.sin(a0)*h*.35,cz-Math.cos(a0)*r],[x1,y0+Math.sin(a1)*h*.35,cz-Math.cos(a1)*r],[x0,y0+Math.sin(a1)*h*.35,cz-Math.cos(a1)*r],[0,Math.sin((a0+a1)/2),-Math.cos((a0+a1)/2)],undefined,grey(180));}
    boxP(Gp,x0+3,0,z1-.1,x1-3,h*.68,z1+.25,grey(150));}
   else if(kind==='fire'){boxP(Gp,x0,0,z0,x1,h,z1,[200,190,170,255]);for(let xx=x0+3;xx<x1-5;xx+=9)boxP(Gp,xx,0,z1-.1,xx+6,5,z1+.2,[190,30,30,255]);}
   else walls(gc,x0,z0,x1,z1,0,h,8,4,grey(230),{top:true,topG:gc});
   if(label&&at&&at('air:'+ap.id+':'+label)){const w=Math.min(x1-x0-4,label.length*2.2+6);sign(Gs,'air:'+ap.id+':'+label,[cx,h-2.6,z0-.12],0,0,w,2.2,[0,0,-1]);sign(Gs,'air:'+ap.id+':'+label,[cx,h-2.6,z1+.12],0,0,w,2.2,[0,0,1]);}};
  for(const b of ap.blds)building(b);
  for(const o of ap.obl||[]){const c=AP.obCorners(o),g=o.kind==='terminal'?gl:gc;// a turned building: four walls between its corners, a roof
   for(let i=0;i<4;i++){const p=c[i],q=c[(i+1)%4],n=[(q[1]-p[1]),-(q[0]-p[0])],nl=Math.hypot(n[0],n[1]);const d=Math.hypot(q[0]-p[0],q[1]-p[1]);quad(g,[p[0],0,p[1]],[q[0],0,q[1]],[q[0],o.h,q[1]],[p[0],o.h,p[1]],[n[0]/nl,0,n[1]/nl],[[0,o.h/4],[d/8,o.h/4],[d/8,0],[0,0]],W);}
   quad(Gp,[c[0][0],o.h,c[0][1]],[c[1][0],o.h,c[1][1]],[c[2][0],o.h,c[2][1]],[c[3][0],o.h,c[3][1]],[0,1,0],undefined,grey(o.kind==='terminal'?235:205));
   if(o.label&&at&&at('air:'+ap.id+':'+o.label)){const n=[Math.cos(o.yaw),-Math.sin(o.yaw)];for(const s of [-1,1]){sign(Gs,'air:'+ap.id+':'+o.label,[o.x+n[0]*s*(o.dep/2+.15),o.h-3,o.z+n[1]*s*(o.dep/2+.15)],0,0,Math.min(o.len*.6,o.label.length*2.2),2.4,[n[0]*s,0,n[1]*s]);}}}
  // jet bridges: a covered walkway from the building out to each gate's front door (left side of the nose)
  for(const g of ap.gates){const [gx,gz,yaw,kind]=g;if(kind==='cessna')continue;const S={jet:[39.5,1.88,3.25],cargo:[54.9,2.5,4.25],bizjet:[30.4,1.3,2.05]}[kind];if(!S)continue;
   const f=[Math.sin(yaw),Math.cos(yaw)],lf=[f[1],-f[0]],door=[gx+f[0]*(S[0]/2-6)+lf[0]*(S[1]+.4),gz+f[1]*(S[0]/2-6)+lf[1]*(S[1]+.4)];
   const face=[gx+f[0]*(S[0]/2+2.5),gz+f[1]*(S[0]/2+2.5)];// the building's face just ahead of the nose
   const hasB=ap.blds.some(b=>face[0]>b[0]-4&&face[0]<b[2]+4&&face[1]>b[1]-4&&face[1]<b[3]+4)||(ap.obl||[]).some(o=>Math.hypot(face[0]-o.x,face[1]-o.z)<o.len/2+6);if(!hasB||kind==='cargo')continue;
   const y=S[2]+.2,len=Math.hypot(door[0]-face[0],door[1]-face[1]),d=[(door[0]-face[0])/len,(door[1]-face[1])/len],m=[(door[0]+face[0])/2,(door[1]+face[1])/2],yw=Math.atan2(d[0],d[1]);
   obox(Gp,m[0],y,m[1],1.5,1.4,len/2,yw,grey(190));obox(gl,m[0],y+.3,m[1],1.52,.5,len/2-.4,yw,W);obox(Gp,door[0]-d[0]*1.5,0,door[1]-d[1]*1.5,.25,y-1.4,.25,0,grey(90));obox(Gp,door[0]-d[0]*1.5,.3,door[1]-d[1]*1.5,1.2,.3,.6,yw,grey(60));
   // a baggage tug and two carts by the plane
   const tg=[gx+lf[0]*-(S[1]+6)+f[0]*2,gz+lf[1]*-(S[1]+6)+f[1]*2];obox(Gp,tg[0],.5,tg[1],.9,.5,1.4,yaw,[240,200,40,255]);for(let k=1;k<=2;k++){const cp=[tg[0]-f[0]*k*3.4,tg[1]-f[1]*k*3.4];obox(Gp,cp[0],.7,cp[1],.8,.55,1.3,yaw,grey(120));}}
  // the control tower
  if(ap.tower){const t=ap.tower,ch=Math.max(5,t.h*.09);cyl(Gp,t.x,0,t.z,3.2,2.4,t.h-ch,10,grey(206));cyl(gl,t.x,t.h-ch,t.z,4.6,5.4,ch,10,W);cyl(Gp,t.x,t.h,t.z,5.8,5.8,.8,10,grey(235));cyl(Gp,t.x,t.h+.8,t.z,.12,.12,6,4,grey(90));
   boxP(LIT,t.x-.4,t.h+6.6,t.z-.4,t.x+.4,t.h+7.4,t.z+.4,[60,230,120,255]);cyl(Gp,t.x,0,t.z,9,9,5,8,grey(190));}
  for(const [tx,tz] of ap.tanks||[])cyl(Gp,tx,0,tz,6.5,6.5,8,12,grey(240));
  // a windsock near the first runway's start
  {const r=ap.runways[0],p=[r.a[0]+(r.b[0]-r.a[0])*.18,r.a[1]+(r.b[1]-r.a[1])*.18],rt=[-(r.b[1]-r.a[1])/r.len,(r.b[0]-r.a[0])/r.len],q=[p[0]+rt[0]*(r.w/2+30),p[1]+rt[1]*(r.w/2+30)];cyl(Gp,q[0],0,q[1],.1,.1,6,6,grey(200));obox(Gp,q[0]+1.2,5.6,q[1],1.3,.35,.35,0,[245,120,30,255]);}
  // parking lots by the front door
  {const d=ap.door;for(let i=0;i<3;i++)for(let k=0;k<12;k++){const px=d[0]-60+k*5+(ap.id==='luk'?60:0),pz=d[1]+(ap.id==='luk'?18:-40)-(ap.id==='ind'?-90:0)-i*9;if(ap.blds.some(b=>px>b[0]-3&&px<b[2]+3&&pz>b[1]-3&&pz<b[3]+3))continue;if((i*7+k*3)%5===0)continue;fill.car(px,pz,false);}}
  // the perimeter fence (chain link: posts + a rail), gaps where the roads come in
  {const fence=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/8);for(let i=0;i<=n;i++){const px=ax+(bx-ax)*i/n,pz=az+(bz-az)*i/n;if(AP.runwayAt(px,pz,30))continue;cyl(Gp,px,0,pz,.05,.05,2.4,4,grey(150));}};
   if(ap.id!=='luk'){const m=6;fence(B.x0+m,B.z0+m,B.x1-m,B.z0+m);fence(B.x0+m,B.z1-m,B.x1-m,B.z1-m);fence(B.x0+m,B.z0+m,B.x0+m,B.z1-m);fence(B.x1-m,B.z0+m,B.x1-m,B.z1-m);}}
  // IND's solar farm at the approach end of 5R: rows of tilted panels
  if(ap.solar){const S=ap.solar;for(let z=S.z0+2;z<S.z1-2;z+=5)for(let xx=S.x0+2;xx<S.x1-4;xx+=6)quad(Gp,[xx,.6,z],[xx+5.2,.6,z],[xx+5.2,1.6,z+2.4],[xx,1.6,z+2.4],[0,.92,-.38],undefined,[30,52,96,255]);}
  // the big sign at the front gate
  if(at&&at('air:'+ap.id+':gate')){const d=ap.door;const n=ap.id==='cvg'?[0,0,-1]:ap.id==='ind'?[.7,0,-.7]:[0,0,1];boxP(Gp,d[0]+14,0,d[1]-30,d[0]+15,4,d[1]-29,grey(80));sign(Gs,'air:'+ap.id+':gate',[d[0]+14.5,4,d[1]-30.6],0,0,Math.min(40,ap.name.length*.9),2.2,n);}}}
Object.assign(exports,{LABELS,dress});
