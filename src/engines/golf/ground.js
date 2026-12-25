// Pro Tour golf: the GROUND (own WebGL2 program next to bowl/gl.js). Every pixel asks "what am I standing on?" from distance maps
// (metres to the nearest fairway / green / bunker / rough edge, 1 m grid, so edges stay razor sharp up close), then lays the real
// textures (assets/golf/turf-*.webp, tools/golf/make-turf.py) at three sizes so they neither repeat nor turn to mush far away.
// Mown stripes, tree shadows, pine litter, bunker lips, wet shores; grass that stands up near the ball and round the bunkers;
// lakes that mirror the sky. API: createGround(G,hole,theme,{sky}) -> {draw(cam,opts),drawWater(cam,t),tufts(cam),shadeAt,dispose}
const GLm=require("src/engines/bowl/gl.js");
const GS=require("src/data/golfSprites.js");
const {polyDist,THEMES,bunkE}=require("src/engines/golf/courses.js");
const LAYERS=['fairway','green','rough','fescue','desert','sand','litter'],TILE=[1.7,1.0,2.4,3.0,3.4,2.3,2.2];
const LOOK={ // colour multipliers per layer and theme
 park:{t:[[.80,.93,.98],[.84,.98,1.0],[.80,.92,.95],[.74,.92,.82],[1,1,1],[1.04,1.06,1.12],[1,1,1]],deep:3,sun:[1.0,.93,.78],amb:[.36,.43,.52],bot:[.2,.2,.15]},
 lake:{t:[[.72,.90,.98],[.76,.95,1.02],[.72,.88,.94],[.68,.88,.84],[1,1,1],[1.03,1.06,1.14],[.95,1,1]],deep:3,sun:[.98,.93,.82],amb:[.36,.44,.56],bot:[.18,.2,.17]},
 desert:{t:[[.94,.96,.96],[.92,.98,.98],[1.25,1.1,.95],[1.2,1.05,.9],[1.06,1,.94],[1.02,1,.96],[1.2,1.05,.9]],deep:4,sun:[1.12,.98,.78],amb:[.42,.45,.52],bot:[.3,.23,.16]}};
Object.assign(LOOK,{
 links:{t:[[.86,.94,.86],[.88,.98,.92],[1.06,1.02,.78],[1.12,1.02,.72],[1,1,1],[1.05,1.03,.98],[1.05,1,.8]],deep:3,sun:[1.12,.92,.68],amb:[.38,.42,.52],bot:[.24,.21,.16],water:[.03,.06,.075]},
 island:{t:[[.78,1.0,.86],[.8,1.04,.92],[.78,1.02,.78],[.72,1,.7],[1,1,1],[1.06,1.05,1],[.95,1,.85]],deep:4,sun:[1.08,1.0,.86],amb:[.4,.48,.56],bot:[.26,.26,.2],water:[.0,.115,.15],layers:{desert:'beach',sand:'beach'},tile:{4:3,5:2.6}},
 snow:{t:[[.8,.94,1.02],[.84,1,1.06],[1.0,1.05,1.12],[1,1,1],[1,1,1],[.98,1,1.04],[1,1,1]],deep:4,sun:[.86,.86,.84],amb:[.5,.56,.66],bot:[.4,.43,.5],water:[.36,.5,.62],ice:1,layers:{desert:'snow',litter:'snow',sand:'snow'},tile:{4:3.6,5:2.8,6:3.2},wet:0},
 moon:{t:[[.82,.96,.9],[.86,1.02,.96],[1.0,1.0,1.0],[1,1,1],[1,1,1],[.82,.82,.84],[1,1,1]],deep:4,sun:[1.36,1.32,1.24],amb:[.16,.17,.2],bot:[.08,.08,.09],layers:{desert:'dust',rough:'dust',litter:'dust',sand:'dust'},tile:{2:5,4:6,5:4,6:5},fog:.35}});
const KEY=[-.42,.82,.38],HEAD='#version 300 es\nprecision highp float;precision highp sampler2DArray;';
const VS=HEAD+`in vec3 aP;in vec3 aN;uniform mat4 uVP;out vec3 vW,vN;void main(){vW=aP;vN=aN;gl_Position=uVP*vec4(aP,1.);}`;
const FS=HEAD+`in vec3 vW,vN;uniform sampler2DArray uA;uniform sampler2D uM,uM2,uSh;uniform vec4 uBox;uniform vec3 uEye,uKey,uSun,uAmb,uBot,uFogC,uTint[7];uniform vec2 uFog,uDir;uniform float uWet,uQ,uDeep,uTile[7],uAvg[7];out vec4 o;
vec2 DX,DY;
// tex = the grain you see up close (angle filtering: up to 8 reads each); wide = the big soft patterns, one plain read at the right
// sharpness: same look, a fraction of the cost (Dec 24: every pixel used to do ~20 of the expensive kind)
float LD;vec3 tex(int l,vec2 p,float s){float k=1./s;return textureGrad(uA,vec3(p*k,float(l)),DX*k,DY*k).rgb;}
vec3 wide(int l,vec2 p,float s){return textureLod(uA,vec3(p/s,float(l)),max(0.,LD-log2(s))).rgb;}
vec3 lay(int l,vec2 p,float dist,float n){float s=uTile[l];if(uQ<.5){vec3 c=tex(l,p,s);c*=1.+(wide(l,p.yx,s*13.).g/uAvg[l]-1.)*mix(.4,1.1,smoothstep(12.,120.,dist));return c*uTint[l];}vec2 q=mat2(.79,.61,-.61,.79)*p,r=mat2(.35,.94,-.94,.35)*p;
 vec3 a=tex(l,p,s),b=wide(l,q+.4,s*2.9);vec3 c=mix(a,b,.28+.34*n);
 float g=wide(l,r,s*8.7).g/uAvg[l]-1.,h=wide(l,q,s*31.).g/uAvg[l]-1.;
 c*=1.+g*mix(.35,.95,smoothstep(8.,60.,dist))+h*mix(.2,1.05,smoothstep(40.,190.,dist));return c*uTint[l];}
float sd(float v){return (v*255.-128.)/8.;}
void main(){vec2 p=vW.xz;DX=dFdx(p);DY=dFdy(p);LD=log2(max(sqrt(length(DX)*length(DY)),1e-5)*float(textureSize(uA,0).x));vec2 uv=(p-uBox.xy)*uBox.zw;
 vec4 m=texture(uM,uv),m2=texture(uM2,uv),sh=texture(uSh,uv);float dist=length(uEye-vW),px=length(DX)+length(DY);
 float n1=wide(2,p,6.3).g,n2=wide(3,p.yx,23.).g,n=clamp((n1+n2)*1.25-.35,0.,1.);
 float sf=sd(m.r),sg=sd(m.g),ss=sd(m.b),sr=sd(m.a),sw=sd(m2.g);
 float aa=.07+px*.7;
 // rough and what lies beyond it
 float wr=smoothstep(-1.6,1.6,sr+(n-.5)*7.);int dp=int(uDeep+.5);
 vec3 col=vec3(0.);if(wr<.995)col+=lay(dp,p,dist,n)*(1.-wr);if(wr>.005)col+=lay(2,p,dist,n)*wr;
 float lit=clamp((1.-sh.g)*1.5-(n1-.3)*1.2,0.,.85);if(lit>.02)col=mix(col,lay(6,p,dist,n),lit);
 // fairway + tees (first cut round it), mown in a checkerboard
 float e=(n1-.36)*.5,wf=smoothstep(-aa,aa,sf+e);float cut=smoothstep(-1.7,-1.4,sf+e);
 if(cut>.01){vec3 f=lay(0,p,dist,n);vec2 d=vec2(dot(p,uDir),dot(p,vec2(-uDir.y,uDir.x)))/6.4;vec2 w=smoothstep(vec2(-.04)-px*.1,vec2(.04)+px*.1,abs(fract(d*.5)-.5)-.25);
  float st=w.x*w.y+(1.-w.x)*(1.-w.y);vec3 fw=f*mix(.84,1.15,st);
  col=mix(col,mix(f*.74+col*.16,fw,wf),cut);col*=1.-.26*exp(-abs(sf+e)*7.)*(1.-wf*.5);}
 // collar + green, mown in narrow stripes
 float wc=smoothstep(-aa,aa,sg+2.2+e*.4),wg=smoothstep(-aa*.6,aa*.6,sg);
 if(wc>.01){vec3 f=lay(0,p,dist,n)*1.03;col=mix(col,f,wc);
  if(wg>.01){vec3 g=lay(1,p,dist,n);vec2 d=vec2(dot(p,uDir),dot(p,vec2(-uDir.y,uDir.x)))/1.5;vec2 w=smoothstep(vec2(-.05)-px*.4,vec2(.05)+px*.4,abs(fract(d*.5)-.5)-.25);float st=mix(w.x*w.y+(1.-w.x)*(1.-w.y),.5,smoothstep(.2,.8,px));col=mix(col,g*mix(.945,1.055,st),wg);}
  col*=1.-.18*exp(-abs(sg)*9.);}
 // bunkers: a ragged grass lip that throws a shadow on raked sand
 float se=ss+(n1-.36)*.42,ws=smoothstep(-aa*.7,aa*.7,se);
 if(se>-1.){float lip=exp(-max(-se,0.)*3.2)*(1.-ws);col*=1.-.38*lip;
  if(ws>.01){vec3 s=lay(5,p,dist,n);s*=1.-.52*exp(-max(se,0.)*3.4);s*=.93+.14*n;col=mix(col,s,ws);}}
 // the shore: wet mud, then dark water weed
 float wet=smoothstep(-2.6+n*1.6,-.2,sw);col=mix(col,col*vec3(.52,.47,.38),wet*.8*uWet);
 vec3 N=normalize(vN),V=normalize(uEye-vW);float shade=mix(.0,1.,sh.r),kd=max(dot(N,uKey),0.)*shade;
 vec3 b=col*col,amb=mix(uBot,uAmb,N.y*.5+.5);vec3 c=b*(amb*mix(.8,1.,shade)+uSun*kd*1.12);
 // sun through the blades when you look toward it
 float th=pow(max(dot(-V,normalize(vec3(uKey.x,.12,uKey.z))),0.),3.)*(1.-ws)*shade;c+=b*uSun*vec3(.55,.6,.15)*th*.55;
 float f=clamp((dist-uFog.x)/(uFog.y-uFog.x),0.,1.);c=mix(c,uFogC*uFogC,f*f*.92);o=vec4(sqrt(max(c,0.)),1.);}`;
const WS=HEAD+`in vec3 vW,vN;uniform sampler2D uM2,uSky,uR;uniform vec4 uBox;uniform vec3 uEye,uKey,uSun,uFogC,uDeepC;uniform vec2 uFog;uniform float uT,uIce;out vec4 o;
void main(){vec2 p=vW.xz,uv=(p-uBox.xy)*uBox.zw;float sw=(texture(uM2,uv).g*255.-128.)/8.;float a=smoothstep(-.15,.7,sw);if(a<.02)discard;
 float dist=length(uEye-vW);vec2 r1=texture(uR,p/7.+vec2(uT*.02,uT*.013)).rg,r2=texture(uR,p.yx/3.1-vec2(uT*.03,-uT*.017)).rg,r3=texture(uR,p/23.+vec2(-uT*.006,uT*.009)).gb;
 vec2 w=(r1+r2+r3*1.4-1.7*vec2(r1.r*.0+1.))*.5;float cal=mix(.2,.045,smoothstep(10.,140.,dist));vec3 N=normalize(vec3(w.x*cal,1.,w.y*cal)),V=normalize(uEye-vW);
 vec3 R=reflect(-V,N);R.y=abs(R.y);float el=R.y/max(length(R.xz),.001);vec2 su=vec2(atan(R.x,R.z)/6.2831853*2.,.78125*(1.-min(el/.9,.98)));
 vec3 sky=texture(uSky,su).rgb;sky*=sky;float fr=.06+.94*pow(1.-max(dot(N,V),0.),4.2);
 if(uIce>.5){float cr=texture(uR,p/19.).r,c2=texture(uR,p.yx/6.3+.3).r,ln=smoothstep(.012,.0,abs(cr-.55))+.6*smoothstep(.010,.0,abs(c2-.62));vec3 base=mix(uDeepC,vec3(.74,.84,.92),.30+.4*smoothstep(.2,.9,texture(uR,p/41.).g));base=mix(base,vec3(.92,.96,1.),clamp(ln,0.,1.)*.55);base=mix(base,vec3(.86,.92,.98),smoothstep(1.6,.0,sw)*.75);vec3 Ni=vec3(0.,1.,0.),Ri=reflect(-V,Ni);vec2 si=vec2(atan(Ri.x,Ri.z)/6.2831853*2.,.78125*(1.-min(Ri.y/max(length(Ri.xz),.001)/.9,.98)));vec3 sk=texture(uSky,si).rgb;sk*=sk;float fi=.08+.6*pow(1.-max(V.y,0.),3.);vec3 ci=mix(base*base*(.75+uSun*.35),sk,fi)+uSun*pow(max(dot(Ni,normalize(uKey+V)),0.),90.)*.5;float ff=clamp((dist-uFog.x)/(uFog.y-uFog.x),0.,1.);ci=mix(ci,uFogC*uFogC,ff*ff*.9);o=vec4(sqrt(max(ci,0.)),smoothstep(-.1,.5,sw));return;}
 vec3 deep=mix(uDeepC*1.7,uDeepC,smoothstep(.2,5.,sw));vec3 c=mix(deep,sky,clamp(fr,0.,1.)*.92);
 vec3 H=normalize(uKey+V);c+=uSun*pow(max(dot(N,H),0.),240.)*1.6;c+=vec3(.5)*smoothstep(.55,.0,abs(sw-.28-.12*sin(uT*1.3+p.x)))*.10;
 float f=clamp((dist-uFog.x)/(uFog.y-uFog.x),0.,1.);c=mix(c,uFogC*uFogC,f*f*.9);o=vec4(sqrt(max(c,0.)),a);}`;
const hex=h=>{const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255];};
const cl=(v,a,b)=>v<a?a:v>b?b:v;
let shared=null; // programs + the texture array live as long as the GL context
function kit(G,theme){const lay=(LOOK[theme]||{}).layers||{},setKey=JSON.stringify(lay);if(shared&&shared.G===G&&shared.setKey===setKey)return shared;const old=shared&&shared.G===G?shared:null,gl=G.gl;if(old)gl.deleteTexture(old.arr);
 const prog=(vs,fs)=>{const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error('golf shader: '+gl.getShaderInfoLog(o));return o;};
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,vs));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(p,0,'aP');gl.bindAttribLocation(p,1,'aN');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error('golf link: '+gl.getProgramInfoLog(p));
  const U={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const nm=gl.getActiveUniform(p,i).name.replace(/\[0\]$/,'');U[nm]=gl.getUniformLocation(p,nm);}return {p,U};};
 const lowMem=(navigator.deviceMemory||8)<=3||/iP(hone|ad|od)/.test(navigator.userAgent),Q=lowMem?512:1024;
 const arr=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,arr);const lv=Math.log2(Q)+1;gl.texStorage3D(gl.TEXTURE_2D_ARRAY,lv,gl.RGBA8,Q,Q,LAYERS.length);
 const avg=[],c=document.createElement('canvas');c.width=c.height=Q;const g=c.getContext('2d',{willReadFrequently:true});
 const FB=[[108,151,59],[108,155,66],[74,112,38],[118,122,58],[188,150,104],[226,208,164],[112,80,46]];
 LAYERS.forEach((n,i)=>{const pic=GS.picture('turf-'+(lay[n]||n));if(pic)g.drawImage(pic,0,0,Q,Q);else{const im=g.createImageData(Q,Q);let a=i*977+3;for(let k=0;k<Q*Q;k++){a=(a*1103515245+12345)&0x7fffffff;const v=.75+.5*(a%997)/997;for(let j=0;j<3;j++)im.data[k*4+j]=FB[i][j]*v;im.data[k*4+3]=255;}g.putImageData(im,0,0);}
  const t=document.createElement('canvas');t.width=t.height=8;const tg=t.getContext('2d');tg.imageSmoothingQuality='high';tg.drawImage(c,0,0,8,8);const d=tg.getImageData(0,0,8,8).data;let s=0;for(let k=1;k<256;k+=4)s+=d[k];avg.push(s/64/255);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,Q,Q,1,gl.RGBA,gl.UNSIGNED_BYTE,c);});
 gl.generateMipmap(gl.TEXTURE_2D_ARRAY);const T2=gl.TEXTURE_2D_ARRAY;gl.texParameteri(T2,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(T2,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(T2,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(T2,gl.TEXTURE_WRAP_T,gl.REPEAT);
 const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(T2,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(lowMem?4:8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 c.width=c.height=0;return shared={G,setKey,arr,avg,ground:old?old.ground:prog(VS,FS),water:old?old.water:prog(VS,WS)};}
// signed distance to an ellipse-like shape from its "e" (1 on the edge): positive inside
const radial=(b,x,z,e)=>{const d=Math.hypot(x-b.x,z-b.z),r=Math.sqrt(e);return r<.02?Math.min(b.a,b.b):d*(1/r-1);};
function createGround(G,hole,theme,{sky,ripple}={}){const gl=G.gl,K=kit(G,theme),T=THEMES[theme]||THEMES.park,LK=LOOK[theme]||LOOK.park,desert=T.rough!=='rough',bald=T.rough==='snow'||T.rough==='dust',TL=TILE.map((v,i)=>LK.tile&&LK.tile[i]||v);
 const xs=hole.pts.map(p=>p.x),zs=hole.pts.map(p=>p.z),x0=Math.min(...xs)-126,x1=Math.max(...xs)+126,z0=-63,z1=Math.max(...zs)+75,W=Math.ceil(x1-x0)+1,H=Math.ceil(z1-z0)+1;
 const {ellE}=require("src/engines/golf/courses.js");
 // ---- distance maps
 const enc=d=>cl(Math.round(128+d*8),0,255),A=new Uint8Array(W*H*4),B=new Uint8Array(W*H*4);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=x0+i,z=z0+j,k=(j*W+i)*4,[d,t]=polyDist(hole.pts,x,z),fw=hole.fwW(t);
  const fair=Math.min(fw-d,t-hole.fwStart),tee=Math.min(5.5-Math.abs(x),7.5-Math.abs(z)),sg=radial(hole.green,x,z,ellE(hole.green,x,z));
  let ss=-16,sw=-16;for(const b of hole.bunkers){const v=radial(b,x,z,bunkE(b,x,z));if(v>ss)ss=v;}for(const l of hole.lakes){const v=radial(l,x,z,ellE(l,x,z));if(v>sw)sw=v;}
  A[k]=enc(Math.max(fair,tee));A[k+1]=enc(sg);A[k+2]=enc(ss);A[k+3]=enc((desert?fw+4:fw+26)-d);B[k]=0;B[k+1]=enc(sw);B[k+2]=0;B[k+3]=255;}
 const raw=(data,w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t;};
 const texM=raw(A,W,H),texM2=raw(B,W,H);
 // ---- tree shadows (red) and the litter under trees (green), 2 px a metre
 const sc=document.createElement('canvas'),SK=2;sc.width=W*SK;sc.height=H*SK;const sg=sc.getContext('2d',{willReadFrequently:true});sg.fillStyle='#fff';sg.fillRect(0,0,sc.width,sc.height);sg.globalCompositeOperation='multiply';
 const blob=(x,z,r,rgb,sq=1,rot=0)=>{const q=(x-x0)*SK,w=(z-z0)*SK,R=r*SK;if(q<-R*3||w<-R*3||q>sc.width+R*3||w>sc.height+R*3)return;sg.save();sg.translate(q,w);sg.rotate(rot);sg.scale(sq,1);const g=sg.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,`rgb(${rgb})`);g.addColorStop(.55,`rgb(${rgb})`);g.addColorStop(1,'#fff');sg.fillStyle=g;sg.beginPath();sg.arc(0,0,R,0,7);sg.fill();sg.restore();};
 const sx=-KEY[0]/KEY[1],sz=-KEY[2]/KEY[1],sa=Math.atan2(sz,sx);
 for(const t of hole.trees){const thin=t.kind.startsWith('cactus')||t.kind==='joshua',h=t.ch;let a=(t.x*13.7+t.z*7.1)%6.28;
  for(let i=0;i<4;i++)blob(t.x+sx*h*i/4,t.z+sz*h*i/4,.8,'150,255,255',1.8,sa);
  for(let i=0;i<(thin?3:9);i++){const rr=t.cr*(i?.62:0),u=a+i*2.4;blob(t.x+sx*h+Math.cos(u)*rr,t.z+sz*h+Math.sin(u)*rr,t.cr*(thin?.6:.5+(i*37%10)/28),thin?'150,255,255':'138,255,255');}
  blob(t.x,t.z,1.5,'150,255,255');if(!thin&&!desert)for(let i=0;i<3;i++)blob(t.x+Math.cos(a+i*2)*1.5,t.z+Math.sin(a+i*2)*1.5,t.cr*.8,'255,130,255');}
 const sd=sg.getImageData(0,0,sc.width,sc.height).data,shadeAt=(x,z)=>{const i=cl(Math.round((x-x0)*SK),0,sc.width-1),j=cl(Math.round((z-z0)*SK),0,sc.height-1);return sd[(j*sc.width+i)*4]/255;};
 const texS=G.texture(sc,{mips:false});
 // ---- the mesh: 3 m squares, cut into .5 m ones round the green, bunkers, tee and shore; 14 m squares out to the tree line
 const mesh=(()=>{const P=[],N=[],I=[],ST=3,F=6,nx=Math.ceil((x1-x0)/ST),nz=Math.ceil((z1-z0)/ST),hc=new Float32Array((nx+1)*(nz+1));
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)hc[j*(nx+1)+i]=hole.height(x0+i*ST,z0+j*ST);const hC=(i,j)=>hc[j*(nx+1)+i];
  const v=(x,y,z,n)=>{P.push(x,y,z);N.push(n[0],n[1],n[2]);return P.length/3-1;};
  const fine=new Uint8Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+(i+.5)*ST,z=z0+(j+.5)*ST,k=(cl(Math.round(z-z0),0,H-1)*W+cl(Math.round(x-x0),0,W-1))*4;
   if(A[k+1]>128-4.5*8||A[k+2]>128-4*8||(Math.abs(x)<9&&Math.abs(z)<11)||Math.abs(B[k+1]-128)<3*8)fine[j*nx+i]=1;}
  const idx=new Int32Array((nx+1)*(nz+1)).fill(-1),at=(i,j)=>{const k=j*(nx+1)+i;if(idx[k]<0){const x=x0+i*ST,z=z0+j*ST;idx[k]=v(x,hc[k],z,hole.normal(x,z));}return idx[k];};
  const isF=(i,j)=>i>=0&&j>=0&&i<nx&&j<nz&&fine[j*nx+i];
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){if(!fine[j*nx+i]){const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);I.push(a,c,b,a,d,c);continue;}
   const row=[];for(let q=0;q<=F;q++)for(let p=0;p<=F;p++){const x=x0+(i+p/F)*ST,z=z0+(j+q/F)*ST;let y=hole.height(x,z);const u=p/F,w=q/F;
     if(p===0&&!isF(i-1,j))y=hC(i,j)*(1-w)+hC(i,j+1)*w;else if(p===F&&!isF(i+1,j))y=hC(i+1,j)*(1-w)+hC(i+1,j+1)*w;else if(q===0&&!isF(i,j-1))y=hC(i,j)*(1-u)+hC(i+1,j)*u;else if(q===F&&!isF(i,j+1))y=hC(i,j+1)*(1-u)+hC(i+1,j+1)*u;
     row.push(v(x,y,z,hole.normal(x,z)));}
   for(let q=0;q<F;q++)for(let p=0;p<F;p++){const a=row[q*(F+1)+p],b=row[q*(F+1)+p+1],c=row[(q+1)*(F+1)+p+1],d=row[(q+1)*(F+1)+p];I.push(a,c,b,a,d,c);}}
  // outer ground
  const X1=x0+nx*ST,Z1=z0+nz*ST,R=460,S2=14,gx=[],gz=[];for(let x=x0-R;x<x0-.1;x+=S2)gx.push(x);for(let x=x0;x<X1-.1;x+=S2)gx.push(x);for(let x=X1;x<=X1+R;x+=S2)gx.push(x);for(let z=z0-R;z<z0-.1;z+=S2)gz.push(z);for(let z=z0;z<Z1-.1;z+=S2)gz.push(z);for(let z=Z1;z<=Z1+R;z+=S2)gz.push(z);
  const id=new Map(),av=(a,b)=>{const k=a*9999+b;if(!id.has(k)){const x=gx[a],z=gz[b],edge=x>=x0-.1&&x<=X1+.1&&z>=z0-.1&&z<=Z1+.1;id.set(k,v(x,hole.height(x,z)-(edge?.5:0),z,hole.normal(x,z)));}return id.get(k);};
  for(let a=0;a+1<gx.length;a++)for(let b=0;b+1<gz.length;b++){if(gx[a]>=x0-.1&&gx[a+1]<=X1+.1&&gz[b]>=z0-.1&&gz[b+1]<=Z1+.1)continue;const p=av(a,b),q=av(a+1,b),r=av(a+1,b+1),s=av(a,b+1);I.push(p,r,q,p,s,r);}
  return G.mesh({pos:new Float32Array(P),nrm:new Float32Array(N),idx:new Uint32Array(I)});})();
 // ---- lakes
 const lake=hole.lakes.length?(()=>{const P=[],N=[],I=[];for(const l of hole.lakes){const y=hole.waterY(l),c=Math.cos(l.rot||0),s=Math.sin(l.rot||0),M=l.sea?160:48,st=P.length/3;P.push(l.x,y,l.z);N.push(0,1,0);for(let i=0;i<=M;i++){const t=i/M*6.2832,u=Math.cos(t)*(l.a+3),w=Math.sin(t)*(l.b+3);P.push(l.x+u*c-w*s,y,l.z+u*s+w*c);N.push(0,1,0);}for(let i=0;i<M;i++)I.push(st,st+i+2,st+i+1);}
  return G.mesh({pos:new Float32Array(P),nrm:new Float32Array(N),idx:new Uint32Array(I)});})():null;
 // ---- standing grass: clumps on every bunker lip and lake shore (fixed), and a carpet of them round the camera
 const pics={grass:G.texture(tuftPic('grass')),fescue:G.texture(tuftPic('fescue')),dry:G.texture(tuftPic('dry'))},kinds=Object.keys(pics);
 const h2=(a,b,c=0)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,1274126177);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
 const tuft=(Bs,kind,x,z,h,seed,far=1)=>{const y=hole.height(x,z),s=.72+.28*shadeAt(x,z),w=h*1.15,f=Math.floor(h2(seed,3)*4)/4,mir=h2(seed,5)<.5,u0=mir?f+.248:f+.002,u1=mir?f+.002:f+.248,br=(205+50*h2(seed,9))*s,c=[br,br,br,255];
  for(let k=0;k<2;k++){const a=h2(seed,7)*3.14+k*1.57,dx=Math.cos(a)*w/2,dz=Math.sin(a)*w/2;Bs[kind].quad([x-dx,y-.03,z-dz],[x+dx,y-.03,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],[0,1,0],[u0,.995,u1,.01],c);}};
 const newB=()=>Object.fromEntries(kinds.map(k=>[k,GLm.builder()])),fixed={},near={};
 {const Bs=newB();let sd0=1;const lipK=desert?'dry':'grass';
  if(!bald)for(const b of hole.bunkers){const per=Math.round((b.a+b.b)*3.14/.2);for(let i=0;i<per;i++){const t=i/per*6.2832,c=Math.cos(b.rot||0),s=Math.sin(b.rot||0);// walk out along the ray to the edge
    let lo=0,hi=1.7;for(let k=0;k<12;k++){const m=(lo+hi)/2,u=Math.cos(t)*b.a*m,w=Math.sin(t)*b.b*m;if(bunkE(b,b.x+u*c-w*s,b.z+u*s+w*c)<1)lo=m;else hi=m;}
    const m=lo+(.12+h2(sd0,1)*.5)/Math.max(b.a,b.b),u=Math.cos(t)*b.a*m,w=Math.sin(t)*b.b*m,x=b.x+u*c-w*s,z=b.z+u*s+w*c;sd0++;const l=hole.lie(x,z);if(l==='green'||l==='sand'||l==='fringe'||l==='fair'&&h2(sd0,2)<.6)continue;tuft(Bs,h2(sd0,4)<.25?'fescue':lipK,x,z,.12+h2(sd0,6)*.2,sd0);}}
  if(!bald)for(const l of hole.lakes){const n=l.sea?0:Math.round((l.a+l.b)*3.14/.55);for(let i=0;i<n;i++){const t=i/n*6.2832,m=1.0+(h2(i,l.x)*1.6)/Math.min(l.a,l.b),c=Math.cos(l.rot||0),s=Math.sin(l.rot||0),u=Math.cos(t)*l.a*m,w=Math.sin(t)*l.b*m,x=l.x+u*c-w*s,z=l.z+u*s+w*c;if(h2(i,9)<.35)continue;const q=hole.lie(x,z);if(q==='fair'||q==='green'||q==='fringe')continue;tuft(Bs,desert?'dry':'fescue',x,z,.45+h2(i,7)*.6,i*3+7);}}
  // clumps of tall grass dotted about the deep rough
  if(theme!=='moon')for(let i=0;i<(bald?260:900);i++){const x=x0+h2(i,21)*(x1-x0),z=z0+h2(i,22)*(z1-z0),q=hole.lie(x,z);if(q!=='deep'&&q!=='waste'&&q!=='snow'&&q!=='beach')continue;for(let k=0;k<3;k++)tuft(Bs,desert?'dry':h2(i,24)<.7?'fescue':'grass',x+h2(i,k)*1.6,z+h2(i,k+5)*1.6,(desert?.35:.45)+h2(i,k+9)*.5,i*7+k);}
  for(const k of kinds){fixed[k]=G.mesh(Bs[k].done());near[k]=G.mesh(GLm.builder().done());}}
 let nx=1e9,nz=1e9;
 function carpet(cx,cz){if(theme==='moon'||Math.hypot(cx-nx,cz-nz)<4)return;nx=cx;nz=cz;const Bs=newB(),R=17,CS=.42,i0=Math.floor((cx-R)/CS),i1=Math.ceil((cx+R)/CS),j0=Math.floor((cz-R)/CS),j1=Math.ceil((cz+R)/CS);let n=0;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=(i+h2(i,j,1))*CS,z=(j+h2(i,j,2))*CS,d=Math.hypot(x-cx,z-cz);if(d>R||h2(i,j,3)<d/R*.75)continue;const q=hole.lie(x,z),fade=1-Math.pow(d/R,3);
   if(q==='rough'){if(desert&&h2(i,j,8)<.4)continue;tuft(Bs,desert?'dry':'grass',x,z,(.1+h2(i,j,4)*.14)*fade,i*131+j);n++;}else if(q==='deep'||q==='ob'&&!desert){tuft(Bs,h2(i,j,5)<.45?'fescue':'grass',x,z,(.2+h2(i,j,4)*.32)*fade,i*131+j);n++;}else if((q==='waste'||q==='beach')&&h2(i,j,6)<(q==='beach'?.03:.09)){tuft(Bs,'dry',x,z,(.12+h2(i,j,4)*.25)*fade,i*131+j);n++;}}
  for(const k of kinds)G.update(near[k],Bs[k].done());}
 // ---- drawing
 const dir=(()=>{const p=hole.pts[1]||{x:0,z:1},l=Math.hypot(p.x,p.z)||1,a=Math.atan2(p.x/l,p.z/l)+.62;return [Math.sin(a),Math.cos(a)];})(),fogC=haze(require("src/engines/golf/art.js").skyCanvas(theme),T).map(v=>v/255),deepC=LK.water?LK.water:desert?[.02,.09,.1]:theme==='lake'?[.012,.06,.09]:[.015,.06,.05];
 const box=[x0-.5,z0-.5,1/W,1/H];
 const common=(U,vp,eye,fog)=>{gl.uniformMatrix4fv(U.uVP,false,vp);gl.uniform4fv(U.uBox,box);gl.uniform3fv(U.uEye,eye);gl.uniform3fv(U.uKey,KEYN);gl.uniform3fv(U.uSun,LK.sun);gl.uniform3fv(U.uFogC,fogC);gl.uniform2fv(U.uFog,fog);};
 const bind=(u,loc,t,type=gl.TEXTURE_2D)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(type,t);gl.uniform1i(loc,u);};
 function draw(vp,eye,fog,q=1){const {p,U}=K.ground;gl.useProgram(p);common(U,vp,eye,fog);bind(1,U.uA,K.arr,gl.TEXTURE_2D_ARRAY);bind(2,U.uM,texM);bind(3,U.uM2,texM2);bind(4,U.uSh,texS);
  gl.uniform3fv(U.uAmb,LK.amb);gl.uniform3fv(U.uBot,LK.bot);gl.uniform3fv(U.uTint,LK.t.flat());gl.uniform2fv(U.uDir,dir);gl.uniform1f(U.uDeep,LK.deep);gl.uniform1f(U.uQ,q);gl.uniform1fv(U.uTile,TL);gl.uniform1f(U.uWet,LK.wet??(bald?0:1));gl.uniform1fv(U.uAvg,K.avg);
  gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.bindVertexArray(mesh.vao);gl.drawElements(gl.TRIANGLES,mesh.n,mesh.it,0);gl.bindVertexArray(null);G.resume();}
 function drawWater(vp,eye,fog,t){if(!lake)return;const {p,U}=K.water;gl.useProgram(p);common(U,vp,eye,fog);bind(1,U.uM2,texM2);bind(2,U.uSky,sky);bind(3,U.uR,ripple);gl.uniform1f(U.uT,t);gl.uniform1f(U.uIce,LK.ice?1:0);gl.uniform3fv(U.uDeepC,deepC);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);gl.bindVertexArray(lake.vao);gl.drawElements(gl.TRIANGLES,lake.n,lake.it,0);gl.bindVertexArray(null);G.resume();}
 function drawTufts(focus){if(focus)carpet(focus[0],focus[1]);for(const k of kinds){const o={tex:pics[k],up:1,emis:.12,tint:k==='grass'?[1.0,1.3,1.15,1]:[1.25,1.25,1.15,1]};G.draw(fixed[k],null,{...o,cut:.42});G.draw(near[k],null,{...o,cut:.34});}}
 function dispose(){for(const t of [texM,texM2])gl.deleteTexture(t);G.freeTexture(texS);for(const k of kinds){G.freeTexture(pics[k]);G.freeMesh(fixed[k]);G.freeMesh(near[k]);}G.freeMesh(mesh);if(lake)G.freeMesh(lake);sc.width=sc.height=0;}
 return {draw,drawWater,drawTufts,shadeAt,dispose,look:LK,fogC,edge:{x0,x1,z0,z1}};}
const KL=Math.hypot(...KEY),KEYN=KEY.map(v=>v/KL);
// the colour things fade to far away: the sky picture just above its horizon, a little greyed
const hazeC=new Map();function haze(pic,T){const k=T.name;if(hazeC.has(k)&&hazeC.get(k)[1]===pic)return hazeC.get(k)[0];let c=hex(T.sky[1]);if(T.env)c=[16,17,22];else try{const q=document.createElement('canvas');q.width=64;q.height=64;const g=q.getContext('2d');g.drawImage(pic,0,0,64,64);const d=g.getImageData(0,40,64,5).data,s=[0,0,0];for(let i=0;i<d.length;i+=4)for(let j=0;j<3;j++)s[j]+=d[i+j];const a=s.map(v=>v/(d.length/4));c=a.map((v,j)=>v*.62+[158,180,196][j]*.38);}catch{}hazeC.set(k,[c,pic]);return c;}
const tCache=new Map();
function tuftPic(k){const p=GS.picture('tuft-'+k);if(p)return p;if(tCache.has(k))return tCache.get(k);const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d'),C={grass:'#5f9a34',fescue:'#b0a25e',dry:'#c0a870'}[k];for(let i=0;i<240;i++){const cx=(i%4+.5)*128,x=cx+(((i*53)%90)-45),l=50+((i*37)%70);g.strokeStyle=C;g.globalAlpha=.6+.4*((i*7)%10)/10;g.lineWidth=2.2;g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x,128-l*.6,x+(x-cx)*.5,128-l);g.stroke();}tCache.set(k,c);return c;}
Object.assign(exports,{createGround,LAYERS,LOOK,KEY});
