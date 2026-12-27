// Louder Than Hell: hundreds of pictures in the air in a handful of draw calls. Everything see-through (foes, shots, fire, smoke, riders' wings)
// goes in as four-cornered pieces, far to near; end() sends them to the chip once and draws them in runs of the same picture.
//   const B=makeBatch(R); B.start(); B.use(tex,{add,flash,fog,unlit}); B.quad(...12 numbers, u0,v0,u1,v1, r,g,b,a); B.end();
// cam = {eye,right,up} for B.board (faces the camera, w x h metres, middle at x,y,z) and B.streak (a line of light from a to b).
function makeBatch(R,N=5200){const pos=new Float32Array(N*12),nrm=new Float32Array(N*12),uv=new Float32Array(N*8),col=new Uint8Array(N*16),idx=new Uint16Array(N*6);for(let i=0;i<N;i++){idx.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);for(let j=0;j<4;j++)nrm[i*12+j*3+1]=1;}
 const mesh=R.mesh({pos:pos.subarray(0,12),nrm:nrm.subarray(0,12),uv:uv.subarray(0,8),col:col.subarray(0,16),idx:idx.subarray(0,6)},{dynamic:true}),ID=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);let n=0,G=[],cur=null,cam=null;
 const B={get n(){return n;},start(c){n=0;G=[];cur=null;cam=c;},
  use(tex,o){const {add=false,flash=0,fog=true,unlit=1}=o||{};if(cur&&cur.tex===tex&&cur.add===add&&cur.flash===flash&&cur.fog===fog&&cur.unlit===unlit)return B;cur={tex,add,flash,fog,unlit,a:n,b:n};G.push(cur);return B;},
  quad(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,u0,v0,u1,v1,r=1,g=1,b=1,a=1){B.free4(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,u0,v1,u1,v1,u1,v0,u0,v0,r,g,b,a);},
  // the same with a texture spot of its own for every corner
  free4(ax,ay,az,bx,by,bz,cx,cy,cz,dx,dy,dz,ua,va,ub,vb,uc,vc,ud,vd,r,g,b,a){if(n>=N||!cur)return;const p=n*12,t=n*8,c=n*16;pos[p]=ax;pos[p+1]=ay;pos[p+2]=az;pos[p+3]=bx;pos[p+4]=by;pos[p+5]=bz;pos[p+6]=cx;pos[p+7]=cy;pos[p+8]=cz;pos[p+9]=dx;pos[p+10]=dy;pos[p+11]=dz;uv[t]=ua;uv[t+1]=va;uv[t+2]=ub;uv[t+3]=vb;uv[t+4]=uc;uv[t+5]=vc;uv[t+6]=ud;uv[t+7]=vd;
   const R1=r>1?255:r*255,G1=g>1?255:g*255,B1=b>1?255:b*255,A1=a>1?255:a<0?0:a*255;for(let i=0;i<16;i+=4){col[c+i]=R1;col[c+i+1]=G1;col[c+i+2]=B1;col[c+i+3]=A1;}n++;cur.b=n;},
  // t = [u0,v0,u1,v1] of the picture; o: roll, r g b a, flat (stands upright along `up`), ax (0 bottom .. .5 middle)
  board(x,y,z,w,h,t,o){const O=o||{},r0=O.right||cam.right,u0=O.up||cam.up,q=O.roll||0,c=q?Math.cos(q):1,s=q?Math.sin(q):0,an=O.anchor??.5;const rx=(r0[0]*c+u0[0]*s)*w*.5,ry=(r0[1]*c+u0[1]*s)*w*.5,rz=(r0[2]*c+u0[2]*s)*w*.5,ux=(u0[0]*c-r0[0]*s)*h,uy=(u0[1]*c-r0[1]*s)*h,uz=(u0[2]*c-r0[2]*s)*h,X=x-ux*an,Y=y-uy*an,Z=z-uz*an;
   B.quad(X-rx,Y-ry,Z-rz,X+rx,Y+ry,Z+rz,X+rx+ux,Y+ry+uy,Z+rz+uz,X-rx+ux,Y-ry+uy,Z-rz+uz,t[0],t[1],t[2],t[3],O.r??1,O.g??1,O.b??1,O.a??1);},
  // a ribbon from a (tail) to b (tip), w wide, always turned toward the eye
  streak(a,b,w,t,o){const O=o||{},dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],ex=cam.eye[0]-b[0],ey=cam.eye[1]-b[1],ez=cam.eye[2]-b[2];let sx=dy*ez-dz*ey,sy=dz*ex-dx*ez,sz=dx*ey-dy*ex;const l=Math.hypot(sx,sy,sz)||1,k=w*.5/l;sx*=k;sy*=k;sz*=k;B.quad(a[0]-sx,a[1]-sy,a[2]-sz,a[0]+sx,a[1]+sy,a[2]+sz,b[0]+sx,b[1]+sy,b[2]+sz,b[0]-sx,b[1]-sy,b[2]-sz,t[0],t[1],t[2],t[3],O.r??1,O.g??1,O.b??1,O.a??1);},
  end(){if(!n)return 0;R.update(mesh,{pos:pos.subarray(0,n*12),nrm:nrm.subarray(0,n*12),uv:uv.subarray(0,n*8),col:col.subarray(0,n*16),idx:idx.subarray(0,n*6)});let calls=0;for(const g of G){if(g.b<=g.a||!g.tex)continue;calls++;const f=1+g.flash*1.7;R.draw(mesh,ID,{tex:g.tex,blend:1,add:g.add,cut:.004,alpha:.999,unlit:g.unlit,nofog:!g.fog,noDepthWrite:true,n:(g.b-g.a)*6,first:g.a*12,...(g.flash?{tint:[f,f,f,1]}:{})});}return calls;},
  free(){R.freeMesh(mesh);}};return B;}
// several pictures on one sheet: cells {name:[w,h,draw(g,w,h)]} packed in rows -> {tex, t:{name:[u0,v0,u1,v1]}, redraw(name)}
function makeAtlas(R,cells,size=2048,pad=4){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d'),t={},at={};let x=pad,y=pad,rh=0;for(const [k,[w,h]] of Object.entries(cells)){if(x+w+pad>size){x=pad;y+=rh+pad*2;rh=0;}at[k]=[x,y,w,h];t[k]=[x/size,y/size,(x+w)/size,(y+h)/size];x+=w+pad*2;rh=Math.max(rh,h);}if(y+rh>size)console.warn('atlas full',y+rh);
 const one=k=>{const [X,Y,w,h]=at[k];g.save();g.clearRect(X-pad+1,Y-pad+1,w+pad*2-2,h+pad*2-2);g.beginPath();g.rect(X,Y,w,h);g.clip();g.translate(X,Y);cells[k][2](g,w,h);g.restore();};for(const k in cells)one(k);const tex=R.texture(c,{mips:true});let dirty=false;return {tex,t,redraw(k){one(k);dirty=true;},flush(){if(dirty){dirty=false;R.retexture(tex,c);}},free(){R.freeTexture(tex);}};}
Object.assign(exports,{makeBatch,makeAtlas});
