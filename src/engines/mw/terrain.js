"use strict";
// City game: the hills (Dec 24, owner: "Make sure the topography of all areas matches the real places as closely as
// possible"). Cincinnati sits in a river basin: the basin floor (downtown, Over-the-Rhine, the riverfront, the Kentucky
// river towns) is flat, the hills rise round it: Mt Adams + the bluffs along Columbia Parkway east of downtown, the
// hills behind Columbia-Tusculum and Lunken Airport, the East End's plateau above Kellogg Avenue (California / Anderson
// Township, where Sutton Rd climbs to Kentucky View Dr), Price Hill west of the Mill Creek valley, and the Kentucky
// hills behind Covington and Newport and across from the East End. Heights are condensed like the map (real ~60-110 m
// rises, here 35-90 m); every road on a hill stays under ~12%.
// terrainAt(x,z) = the ground height (city.js heightAt adds it), 0 on the basin floor. The world's meshes are draped
// over it (drape(): every triangle in a hill box is cut to a few metres and lifted), so roads, lawns, houses and trees
// follow the ground. Indianapolis, Gary and Chicago are flat, as they really are.
const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
const lerp=(a,b,k)=>a+(b-a)*k;
// the East End's hilltop: the house on the corner of Gwendolyn and Kentucky View sits a little above the street
const HOME_KNOLL={x:4436,z:-279,r:68,h:2.6};
const FIELDS=[
 // north of the river east of downtown: Mt Adams (above Sawyer Point), the bluffs over Riverside Dr, the hill behind
 // Columbia-Tusculum, then behind Lunken Airport's field (the airport and Kellogg stay on the flats)
 {id:'eastBluffs',x0:330,x1:3460,z0:-900,z1:330,res:10,
  h(x,z){const zs=x<640?lerp(210,316,sm(560,700,x)):x<1460?lerp(316,165,sm(1380,1450,x)):lerp(165,-235,sm(1860,1920,x));
   const hm=x<700?82:x<1400?lerp(82,62,sm(700,900,x)):x<1900?lerp(62,52,sm(1400,1500,x)):lerp(52,48,sm(1900,2300,x));
   const k=sm(zs,zs-150,z)*sm(330,430,x);return k*(hm+5*Math.sin(x/97)*Math.sin(z/71)+3*Math.cos(x/53+z/41));}},
 // the East End above Kellogg Avenue: the bluff climbs from the flats (Coney Island, California) to a rolling plateau
 {id:'eastEnd',x0:3530,x1:4860,z0:-760,z1:330,res:7,
  h(x,z){const rise=sm(256,-170,z)*sm(3530,3610,x);if(rise<=0)return 0;const roll=sm(-60,-160,z)*(2.6*Math.sin(x/83)*Math.cos(z/61)+1.8*Math.sin((x+z)/47));
   const d=Math.hypot(x-HOME_KNOLL.x,z-HOME_KNOLL.z),knoll=d<HOME_KNOLL.r?HOME_KNOLL.h*(.5+.5*Math.cos(Math.PI*d/HOME_KNOLL.r)):0;return rise*(34+roll)+knoll;}},
 // Kentucky across the river from the East End: wooded bluffs (Fort Thomas, Silver Grove)
 {id:'kyBluffs',x0:1300,x1:4860,z0:600,z1:1500,res:16,
  h(x,z){const bank=x<3440?604:x<3520?lerp(604,940,sm(3440,3520,x)):940;const k=sm(bank+40,bank+260,z)*sm(1300,1420,x);return k*(78+9*Math.sin(x/137)+6*Math.cos(z/89+x/211));}},
 // Kentucky hills behind Covington, Newport and Bellevue (the river towns stay flat; Riverpointe has its own lawn)
 {id:'kyHills',x0:-1400,x1:880,z0:800,z1:1600,res:14,
  h(x,z){const k=sm(812,1010,z)*(1-sm(840,880,x));return k*(52+7*Math.sin(x/101)+5*Math.cos(z/77));}},
 // Price Hill: west of the Mill Creek valley (I-74 runs up the valley floor at x -690..-510)
 {id:'priceHill',x0:-1400,x1:-700,z0:-1000,z1:340,res:14,
  h(x,z){const k=sm(-720,-960,x)*sm(340,250,z);return k*(88+8*Math.sin(z/93)+6*Math.cos(x/71));}},
 // north of Over-the-Rhine: the hillsides of Mt Auburn / Clifton (filler city drapes over them)
 {id:'northHills',x0:-640,x1:250,z0:-1100,z1:-800,res:14,
  h(x,z){const k=sm(-830,-1000,z)*(1-sm(200,250,x))*sm(-640,-560,x);return k*(46+5*Math.sin(x/67));}},
];
function terrainAt(x,z){let h=0;for(const f of FIELDS){if(x<f.x0||x>f.x1||z<f.z0||z>f.z1)continue;const v=f.h(x,z);if(v>h)h=v;}return h;}
const fieldAt=(x,z)=>FIELDS.find(f=>x>=f.x0&&x<=f.x1&&z>=f.z0&&z<=f.z1)||null;
// the ground's normal (for lighting the draped faces that face up)
function normalAt(x,z){const e=1.5,dx=(terrainAt(x+e,z)-terrainAt(x-e,z))/(2*e),dz=(terrainAt(x,z+e)-terrainAt(x,z-e))/(2*e),l=Math.hypot(dx,1,dz);return [-dx/l,1/l,-dz/l];}
// drape a mesh in progress (mw/world.js geo: P,N,U,Cl,I) over the hills: triangles touching a hill box are cut until
// their sides are under that box's `res` metres (on the ground plan), then every vertex in a box is lifted by the ground
// there; faces that point up take the ground's slope for their normal
function drape(g){if(!g||!g.I.length)return;const P=g.P,N=g.N,U=g.U,Cl=g.Cl,I=g.I;
 const inBox=(x,z)=>{for(const f of FIELDS)if(x>=f.x0-1&&x<=f.x1+1&&z>=f.z0-1&&z<=f.z1+1)return f;return null;};
 const nv=()=>P.length/3;
 const mid=(a,b)=>{const i=nv();P.push((P[a*3]+P[b*3])/2,(P[a*3+1]+P[b*3+1])/2,(P[a*3+2]+P[b*3+2])/2);N.push((N[a*3]+N[b*3])/2,(N[a*3+1]+N[b*3+1])/2,(N[a*3+2]+N[b*3+2])/2);
  U.push((U[a*2]+U[b*2])/2,(U[a*2+1]+U[b*2+1])/2);Cl.push((Cl[a*4]+Cl[b*4])/2,(Cl[a*4+1]+Cl[b*4+1])/2,(Cl[a*4+2]+Cl[b*4+2])/2,(Cl[a*4+3]+Cl[b*4+3])/2);return i;};
 const out=[],n0=nv();
 const len=(a,b)=>Math.hypot(P[a*3]-P[b*3],P[a*3+2]-P[b*3+2]);
 // adaptive: a triangle is split only while the ground under it bends more than TOL (or it is very long); walls (steep faces)
 // are split only when they are long. Flat stretches stay big, so the hills cost far fewer triangles.
 const TH=[],th=v=>TH[v]!==undefined?TH[v]:(TH[v]=terrainAt(P[v*3],P[v*3+2])),TOL=.1,steep=(a,b,c)=>{const ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vy=P[c*3+1]-P[a*3+1],vz=P[c*3+2]-P[a*3+2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;return Math.abs(ny/l)<.5;};
 const split=(a,b,c,res,depth)=>{const ab=len(a,b),bc=len(b,c),ca=len(c,a),m=Math.max(ab,bc,ca);if(m<=res||depth>14){out.push(a,b,c);return;}
  if(steep(a,b,c)&&m<=res*4){out.push(a,b,c);return;}
  if(m<=res*5){const em=(p,q)=>Math.abs(terrainAt((P[p*3]+P[q*3])/2,(P[p*3+2]+P[q*3+2])/2)-(th(p)+th(q))/2)<TOL,cx=(P[a*3]+P[b*3]+P[c*3])/3,cz=(P[a*3+2]+P[b*3+2]+P[c*3+2])/3;
   if(em(a,b)&&em(b,c)&&em(c,a)&&Math.abs(terrainAt(cx,cz)-(th(a)+th(b)+th(c))/3)<TOL){out.push(a,b,c);return;}}
  if(m===ab){const d=mid(a,b);split(a,d,c,res,depth+1);split(d,b,c,res,depth+1);}else if(m===bc){const d=mid(b,c);split(a,b,d,res,depth+1);split(a,d,c,res,depth+1);}else{const d=mid(c,a);split(a,b,d,res,depth+1);split(d,b,c,res,depth+1);}};
 for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2];let f=null;for(const v of [a,b,c]){f=inBox(P[v*3],P[v*3+2]);if(f)break;}
  if(!f){const cx=(P[a*3]+P[b*3]+P[c*3])/3,cz=(P[a*3+2]+P[b*3+2]+P[c*3+2])/3;f=inBox(cx,cz);}
  if(f)split(a,b,c,f.res,0);else out.push(a,b,c);}
 g.I=out;const n=nv();void n0;
 for(let i=0;i<n;i++){const x=P[i*3],z=P[i*3+2],h=terrainAt(x,z);if(h<=0)continue;P[i*3+1]+=h;if(N[i*3+1]>.8){const nn=normalAt(x,z);N[i*3]=nn[0];N[i*3+1]=nn[1];N[i*3+2]=nn[2];}}}
Object.assign(exports,{FIELDS,terrainAt,normalAt,fieldAt,drape,HOME_KNOLL});
