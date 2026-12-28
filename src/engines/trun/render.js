// Temple Run (Boulder Run revamp): WebGL2 renderer. Skinned characters (3x4 joint matrices in a uniform array) and
// static/dynamic meshes (pos, normal, uv, colour) share one lighting model: sky/ground hemisphere + sun + rim, sRGB
// textures lit in linear space, distance fog. Props glued to a bone (hat, face, satchel...) are skinned meshes whose
// vertices all follow one joint, defined in the character's bind pose.
// API: createRenderer(canvas) -> R | null
//   R.texture(src,{repeat,mips}) ; R.mesh(arrays,{dynamic}) ; R.update(mesh,arrays) ; R.character(skm, texLookup)
//   R.begin({w,h,view,proj,eye,sun,sky,ground,fog,fogNear,fogFar,clear}) ; R.draw(mesh,model,{tex,tint,alpha,unlit,dents})
//   City extras (all off unless given): begin({shadowK,lights:{n,pos,col,dir},stars,moon}), draw(...,{emis,glow,lit,win}) = lit windows, shadowBegin/Draw/End,
//   draw(...,{gloss,ga:1}) = the gloss scaled per vertex by its colour's alpha (cars: paint, chrome, plastic, rubber in one mesh)
//   R.drawChar(char,rig,model,{tint,texs:{mat:texture} per-draw texture swap}) ; R.drawSkinned(geo,rig,model,{tex}) ; R.lost ; R.destroy()
const {mul}=require("src/engines/trun/skel.js");

const HEAD=`#version 300 es
precision highp float;`;
const LIGHT=`
uniform vec3 uSun,uSunCol,uSky,uGround,uFogCol,uEye;uniform vec2 uFog;uniform float uHFog;uniform float uUnlit,uAlpha;uniform vec4 uTint;
uniform mediump sampler2DShadow uShadow;uniform mat4 uSVP;uniform float uShadowK;uniform vec4 uSBox;
uniform vec4 uPL[12],uPLC[12],uPLD[12];uniform int uPLN;
uniform float uTone,uExpo,uWet,uSpec,uGloss;// city extras (uGloss = a clear-coat: car paint mirrors the sky) (0 = off): filmic tone mapping + grade, wet ground, sun specular
vec3 toLin(vec3 c){return c*c;}
vec3 outCol(vec3 lin){if(uTone>0.){vec3 x=lin*uExpo;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);float l=dot(x,vec3(.2126,.7152,.0722));x=mix(vec3(l),x,1.08)*vec3(1.015,1.,.975);return sqrt(max(x,0.));}return sqrt(max(lin,0.));}
float sunShadow(vec3 wp,vec3 N){if(uShadowK<=0.)return 1.;
 vec4 q=uSVP*vec4(wp+N*.12,1.);vec3 c=q.xyz/q.w*.5+.5;if(c.x<=0.||c.x>=1.||c.y<=0.||c.y>=1.||c.z>=1.)return 1.;
 float t=uSBox.x;float s=texture(uShadow,vec3(c.xy+vec2(-t,-t),c.z-uSBox.y))+texture(uShadow,vec3(c.xy+vec2(t,-t),c.z-uSBox.y))
  +texture(uShadow,vec3(c.xy+vec2(-t,t),c.z-uSBox.y))+texture(uShadow,vec3(c.xy+vec2(t,t),c.z-uSBox.y));s*=.25;
 vec2 e=min(c.xy,1.-c.xy);float edge=clamp(min(e.x,e.y)*uSBox.z,0.,1.);return mix(1.,s,uShadowK*edge);}
float gMul=1.;// per-vertex gloss (the city's cars: vertex alpha, draw {ga:1})
vec4 shadeE(vec3 base,vec3 n,vec3 wp,vec3 emis){
 vec3 N=normalize(n),V=normalize(uEye-wp);
 vec3 lin=toLin(base)*uTint.rgb;
 float hemi=N.y*.5+.5;vec3 amb=mix(uGround,uSky,hemi);
 float d=max(dot(N,uSun),0.);float wrap=max((dot(N,uSun)+.35)/1.35,0.);
 float sh=d>0.||wrap>0.?sunShadow(wp,N):1.;
 vec3 col=lin*(amb*mix(1.,.7+.3*sh,uShadowK)+uSunCol*(d*.85*sh+wrap*.15*(.35+.65*sh)));
 for(int i=0;i<12;i++){if(i>=uPLN)break;vec3 L=uPL[i].xyz-wp;float dl=length(L);float a=clamp(1.-dl/uPL[i].w,0.,1.);if(a<=0.)continue;L/=dl;
  float cone=uPLD[i].w>0.?smoothstep(uPLD[i].w,mix(uPLD[i].w,1.,.5),dot(-L,uPLD[i].xyz)):1.;
  col+=lin*uPLC[i].rgb*(a*a)*cone*(max(dot(N,L),0.)*.8+.2);}
 float rim=pow(1.-max(dot(N,V),0.),3.);col+=lin*uSky*rim*.6;
 float gl=uGloss*gMul;if(gl>0.){vec3 Rf=reflect(-V,N);float up=clamp(Rf.y,-1.,1.);vec3 env=up>0.?mix(uSky*1.25,uSky*.55+uSunCol*.05,pow(1.-up,3.)):uGround*.45;float fr=.05+.95*pow(1.-max(dot(N,V),0.),5.);
  col=mix(col,env,clamp(fr*gl*1.2+.06*gl,0.,1.));vec3 Hs=normalize(uSun+V);col+=uSunCol*pow(max(dot(N,Hs),0.),180.)*gl*2.2*sh*step(0.,dot(N,uSun));}
 // sun glints (Fresnel) and, in the rain, ground that is darker, glossy and mirrors the sky
 float wk=uWet*smoothstep(.8,.97,N.y);if(uSpec>0.||wk>0.){vec3 H=normalize(uSun+V);float nh=max(dot(N,H),0.),fr=.04+.96*pow(1.-max(dot(N,V),0.),5.);
  col*=1.-wk*.38;col+=uSunCol*pow(nh,mix(40.,260.,wk))*(uSpec+wk*2.5)*fr*sh*step(0.,dot(N,uSun))*4.;col=mix(col,toLin(uSky)*.9,fr*wk*.6);}
 col=mix(col,lin,uUnlit);
 float dist=length(uEye-wp);float f=clamp((dist-uFog.x)/(uFog.y-uFog.x),0.,1.);
 float hf=clamp((-wp.y-1.2)*uHFog,0.,1.);f=max(f*f*(3.-2.*f),hf*hf*(3.-2.*hf));
 vec3 fc=toLin(uFogCol);if(uTone>0.){vec3 vd=normalize(wp-uEye);fc+=toLin(uSunCol)*pow(max(dot(vd,uSun),0.),6.)*.22;}// haze glows toward the sun
 col=mix(col,fc,f)+emis*(1.-f*.65);
 return vec4(outCol(col),uAlpha*uTint.a);}
vec4 shade(vec3 base,vec3 n,vec3 wp){return shadeE(base,n,wp,vec3(0.));}`;

const VS_SKIN=HEAD+`
in vec3 aP;in vec4 aN;in vec2 aU;in vec4 aJ;in vec4 aW;
uniform vec4 uB[195];uniform mat4 uM,uVP;
out vec3 vW,vN;out vec2 vU;
mat4 bone(int i){int k=i*3;vec4 a=uB[k],b=uB[k+1],c=uB[k+2];return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
void main(){
 mat4 S=bone(int(aJ.x))*aW.x+bone(int(aJ.y))*aW.y+bone(int(aJ.z))*aW.z+bone(int(aJ.w))*aW.w;
 vec4 w=uM*(S*vec4(aP,1.));vW=w.xyz;vN=mat3(uM)*mat3(S)*aN.xyz;vU=aU;gl_Position=uVP*w;}`;
const FS_TEX=HEAD+LIGHT+`
in vec3 vW,vN;in vec2 vU;uniform sampler2D uT;uniform float uCut;uniform vec3 uSkinRef,uSkinTo;uniform float uSkinK;out vec4 o;
// skinTo (city people, Dec 26): texels close to the body's own skin colour are recoloured to the face photo's skin, so the
// neck, ears and arms match the painted face
void main(){vec4 t=texture(uT,vU);if(t.a<uCut)discard;vec3 c=t.rgb;if(uSkinK>0.){float d=distance(c,uSkinRef);float k=uSkinK*(1.-smoothstep(.1,.24,d));c=mix(c,clamp(c*uSkinTo/max(uSkinRef,vec3(.03)),0.,1.),k);}
 o=shade(c,gl_FrontFacing?vN:-vN,vW);}`;
const VS_MESH=HEAD+`
in vec3 aP;in vec3 aN;in vec2 aU;in vec4 aC;uniform mat4 uM,uVP;out vec3 vW,vN;out vec2 vU;out vec4 vC;
uniform vec4 uDent[6];uniform vec4 uDentP[6];uniform float uDentN;
void main(){vec3 p=aP;for(int i=0;i<6;i++){if(float(i)>=uDentN)break;float k=1.-length(p-uDent[i].xyz)/uDent[i].w;if(k>0.)p+=uDentP[i].xyz*k*k;}vec4 w=uM*vec4(p,1.);vW=w.xyz;vN=mat3(uM)*aN;vU=aU;vC=aC;gl_Position=uVP*w;}`;
const FS_MESH=HEAD+LIGHT+`
in vec3 vW,vN;in vec2 vU;in vec4 vC;uniform sampler2D uT,uE;uniform float uCut,uGlow,uLit,uGA;uniform vec2 uWin;out vec4 o;
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
void main(){vec4 t=texture(uT,vU)*vC;if(uGA>0.){gMul=vC.a;t.a=texture(uT,vU).a;}if(t.a<uCut)discard;vec3 N=gl_FrontFacing?vN:-vN;vec3 em=vec3(0.);
 if(uGlow>0.){float m=texture(uE,vU).r;if(m>.01){vec3 nn=normalize(N);vec2 cell=floor(vU*uWin);float pl=floor(dot(vW,nn)*.5+.5)+floor(nn.x*3.+nn.z*7.)*97.;
  float h=h13(vec3(cell,pl));float on=step(h,uLit);float h2=fract(h*91.7);
  vec3 c=h2<.6?vec3(1.,.62,.3):h2<.86?vec3(1.,.82,.58):vec3(.5,.64,1.);vec2 f=fract(vU*uWin);
  float blind=fract(h*5.7)<.3?smoothstep(.02,.06,f.y-(.25+.35*fract(h*3.3))):1.;// some have the blinds half down (v runs down)
  float fall=.55+.45*smoothstep(.0,.9,f.y);// a room lamp lights the lower part of the window more
  float pic=.3+.9*smoothstep(.04,.5,dot(t.rgb,vec3(.3,.59,.11)));/* the picture's own frames and mullions stay dark, curtains glow */
  // glass curtain walls (win x with a fraction: mw/light.js) have no painted frames: a dark edge round each lit office so a
  // lit floor reads as rooms, not one big glowing block
  float fr=fract(uWin.x)>0.?smoothstep(.0,.09,f.x)*smoothstep(1.,.91,f.x)*smoothstep(.0,.14,f.y)*smoothstep(1.,.86,f.y):1.;
  em=c*m*on*blind*fall*uGlow*pic*fr*(.6+.55*fract(h*13.1));}}
 vec4 c=shadeE(t.rgb,N,vW,em);c.a*=t.a;o=c;}`;
// depth only (sun shadow map)
const FS_DEPTH=HEAD+`out vec4 o;void main(){o=vec4(1.);}`;
// sky dome: gradient + sun glow, drawn first without depth
const VS_SKY=HEAD+`in vec2 aP;out vec2 vP;void main(){vP=aP;gl_Position=vec4(aP,.9999,1.);}`;
const FS_SKY=HEAD+`in vec2 vP;uniform mat4 uInvVP;uniform vec3 uTop,uHor,uBot,uSun,uSunCol,uMoon;uniform float uStars,uTone,uExpo,uCloud,uCT;out vec4 o;
// clouds (city only, uCloud = cover 0..1): value-noise fbm on a layer high over the ground, drifting, lit by the sun
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vn(p);p=p*2.03+vec2(17.,9.);a*=.5;}return v;}
void main(){vec4 a=uInvVP*vec4(vP,-1.,1.),b=uInvVP*vec4(vP,1.,1.);vec3 d=normalize(b.xyz/b.w-a.xyz/a.w);
 float y=d.y;vec3 c=y>0.?mix(uHor,uTop,pow(clamp(y,0.,1.),.6)):mix(uHor,uBot,clamp(-y*3.,0.,1.));
 float s=max(dot(d,uSun),0.);c+=uSunCol*(pow(s,200.)*1.2+pow(s,12.)*.18);
 if(uStars>0.&&y>0.){vec3 g=floor(d*180.);float h=fract(sin(dot(g,vec3(12.9898,78.233,37.719)))*43758.5453);float tw=step(.9965,h)*smoothstep(0.,.25,y);c+=vec3(.9,.92,1.)*tw*uStars*(.4+.6*fract(h*77.));
  float m=max(dot(d,uMoon),0.);c+=vec3(.85,.88,1.)*uStars*(smoothstep(.9994,.9997,m)*1.4+pow(m,60.)*.12);}
 if(uCloud>0.&&y>.0){vec2 p=d.xz/(y+.08)*1.6+vec2(uCT*.012,uCT*.005);float n=fbm(p),cov=smoothstep(.95-uCloud*.7,1.15-uCloud*.6,n+.2*uCloud);
  float lit=clamp(.55+.45*dot(normalize(vec3(d.x,.0,d.z)+.0001),normalize(vec3(uSun.x,0.,uSun.z)+.0001))*max(uSun.y+.3,0.),0.,1.),dn=1.-smoothstep(.0,.12,fbm(p*1.7+3.)-.45);
  vec3 day=mix(uHor*.85+vec3(.12),vec3(1.)*(.82+.25*lit),.75)*mix(1.,.7,uCloud*dn),glow=uSunCol*pow(max(dot(d,uSun),0.),6.)*.5;vec3 cc=day*clamp(uSun.y*2.5+.25,.08,1.)+glow+uSunCol*.12*(1.-clamp(uSun.y*4.,0.,1.));
  c=mix(c,cc,cov*smoothstep(0.,.1,y)*.95);}
 if(uTone>0.){vec3 x=c*c*uExpo;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);float l=dot(x,vec3(.2126,.7152,.0722));x=mix(vec3(l),x,1.08)*vec3(1.015,1.,.975);c=sqrt(x);}
 o=vec4(c,1.);}`;

function createRenderer(canvas,{antialias=true}={}){
 let gl=null;
 try{gl=canvas.getContext('webgl2',{antialias,alpha:false,depth:true,powerPreference:'high-performance',preserveDrawingBuffer:false});}catch{gl=null;}
 if(!gl)return null;
 const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error('trun shader: '+gl.getShaderInfoLog(s));return s;};
 const prog=(vs,fs,attrs)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));attrs.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error('trun link: '+gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const nm=gl.getActiveUniform(p,i).name.replace(/\[0\]$/,'');u[nm]=gl.getUniformLocation(p,nm);}return {p,u};};
 const P={skin:prog(VS_SKIN,FS_TEX,['aP','aN','aU','aJ','aW']),mesh:prog(VS_MESH,FS_MESH,['aP','aN','aU','aC']),sky:prog(VS_SKY,FS_SKY,['aP']),depth:prog(VS_MESH,FS_DEPTH,['aP','aN','aU','aC'])};
 const white=tex1([255,255,255,255]);
 const depthTex=(n)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT16,n,n);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;};
 const noShadow=depthTex(1);let SH=null;
 function tex1(c){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(c));return t;}
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
 const skyBuf=gl.createBuffer(),skyVao=gl.createVertexArray();gl.bindVertexArray(skyVao);gl.bindBuffer(gl.ARRAY_BUFFER,skyBuf);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
 let F=null,VP=new Float32Array(16),lost=false,frame=0;
 const open=new Map(),pool={all:0,bytes:0,up:new Set()},POOL_MAX=160e6;
 function seal(pg){if(pg.vb)return;const v=new Uint8Array(pg.v*28);let o=0;for(const p of pg.vs){v.set(p,o);o+=p.length;}const x=pg.big?new Uint32Array(pg.i):new Uint16Array(pg.i);o=0;for(const p of pg.is){x.set(p,o);o+=p.length;}pg.vb=v;pg.ib=x;pg.vs=pg.is=null;}
 function bind(m){const pg=m.page;if(!pg){gl.bindVertexArray(m.vao);return;}pg.used=frame;if(pg.vao){gl.bindVertexArray(pg.vao);return;}
  seal(pg);for(const [k,p] of open)if(p===pg)open.delete(k);
  pg.vao=gl.createVertexArray();gl.bindVertexArray(pg.vao);const vb=gl.createBuffer(),ib=gl.createBuffer();pg.bufs=[vb,ib];
  gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,pg.vb,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.INT_2_10_10_10_REV,true,28,12);
  gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,28,16);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,28,24);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,pg.ib,gl.STATIC_DRAW);pool.up.add(pg);pool.bytes+=pg.vb.byteLength+pg.ib.byteLength;}
 function trimPool(){if(pool.bytes<POOL_MAX)return;for(const pg of [...pool.up].sort((a,b)=>a.used-b.used)){if(pool.bytes<POOL_MAX*.75||frame-pg.used<300)break;gl.deleteVertexArray(pg.vao);for(const b of pg.bufs)gl.deleteBuffer(b);pg.vao=pg.bufs=null;pool.up.delete(pg);pool.bytes-=pg.vb.byteLength+pg.ib.byteLength;}}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;R.lost=true;if(R.onLost&&!R.dead)R.onLost();});
 const R={gl,lost:false,
  texture(src,{repeat=false,mips=true,flipY=false}={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flipY);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
   const w=repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
   if(mips){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));}
   else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t;},
  // a texture painted already but sent to the graphics chip only when it's first drawn; src = its picture (not a function: a closure would keep all of its maker's memory)
  lazyTexture(src,opts){return {lazy(){const tx=R.texture(src,opts);src=null;return tx;},t:null};},
  retexture(t,src){gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);},
  freeTexture(t){if(t&&t!==white)gl.deleteTexture(t);},
  // arrays: {pos:Float32Array(n*3), nrm(n*3), uv(n*2)?, col:Uint8Array(n*4)?, idx:Uint16Array|Uint32Array?}
  mesh(a,{dynamic=false}={}){const m={vao:gl.createVertexArray(),bufs:[],n:0,dynamic};R.update(m,a);return m;},
  update(m,a){const usage=m.dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW,n=a.pos.length/3;gl.bindVertexArray(m.vao);
   const put=(i,data,size,type,norm)=>{let b=m.bufs[i];if(!b){b=m.bufs[i]=gl.createBuffer();}gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,usage);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,type,norm,0,0);};
   put(0,a.pos,3,gl.FLOAT,false);put(1,a.nrm,3,gl.FLOAT,false);
   if(a.uv)put(2,a.uv,2,gl.FLOAT,false);else{gl.disableVertexAttribArray(2);gl.vertexAttrib2f(2,0,0);}
   if(a.col)put(3,a.col,4,gl.UNSIGNED_BYTE,true);else{gl.disableVertexAttribArray(3);gl.vertexAttrib4f(3,1,1,1,1);}
   if(a.idx){let b=m.bufs[9];if(!b)b=m.bufs[9]=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,a.idx,usage);m.n=a.idx.length;m.it=a.idx instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT;}else{m.n=n;m.it=0;}
   gl.bindVertexArray(null);m.col=!!a.col;},
  // pooled static meshes (the city game, Dec 28): thousands of small pieces share big pages (one vertex + one index buffer per
  // ~65k corners, 28 bytes a corner) instead of 5 buffers each: 75,000 buffers at the start made phones drop the 3D context
  // (black screen). A page is kept in plain memory and goes to the graphics chip when something in it is first drawn; pages not
  // seen for a while leave again (trimPool). region = any key: pieces with the same key share pages (things near each other).
  // a.vs = which corners of the big lists this piece uses (idx counts within vs); without it all of them
  pooled(a,region=''){const vs=a.vs,n=vs?vs.length:a.pos.length/3,big=n>65535;let pg=big?null:open.get(region);if(!pg||pg.v+n>65535){if(pg)seal(pg);pg={v:0,i:0,vs:[],is:[],big,vb:null,ib:null,vao:null,bufs:null,used:0};if(!big)open.set(region,pg);pool.all++;}
   const buf=new ArrayBuffer(n*28),F32=new Float32Array(buf),I32=new Int32Array(buf),U8=new Uint8Array(buf),q=v=>Math.max(-511,Math.min(511,Math.round(v*511)))&1023,P=a.pos,N=a.nrm,U=a.uv,C=a.col;
   for(let j=0;j<n;j++){const o=j*7,i=vs?vs[j]:j;F32[o]=P[i*3];F32[o+1]=P[i*3+1];F32[o+2]=P[i*3+2];I32[o+3]=q(N[i*3])|q(N[i*3+1])<<10|q(N[i*3+2])<<20;if(U){F32[o+4]=U[i*2];F32[o+5]=U[i*2+1];}
    if(C){U8[o*4+24]=C[i*4];U8[o*4+25]=C[i*4+1];U8[o*4+26]=C[i*4+2];U8[o*4+27]=C[i*4+3];}else I32[o+6]=-1;}
   const L=a.idx.length,ix=big?new Uint32Array(L):new Uint16Array(L);for(let i=0;i<L;i++)ix[i]=a.idx[i]+pg.v;
   const m={page:pg,vao:null,n:L,it:big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,first:pg.i*ix.BYTES_PER_ELEMENT,col:!!C};pg.vs.push(U8);pg.is.push(ix);pg.v+=n;pg.i+=L;if(big)seal(pg);return m;},
  sealPool(){for(const pg of open.values())seal(pg);open.clear();},
  poolStats(){return {...pool,pages:pool.up.size,frame};},
  freeMesh(m){if(m.page)return;for(const b of m.bufs)if(b)gl.deleteBuffer(b);gl.deleteVertexArray(m.vao);},
  // skm = parsed character; texLookup(name) -> image/canvas or null (white until it arrives)
  character(skm,texLookup){const c={skm,groups:[],vao:gl.createVertexArray()};gl.bindVertexArray(c.vao);
   const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(skm.blob,skm.vb,skm.verts*28),gl.STATIC_DRAW);
   gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);
   gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,28,12);
   gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,28,16);
   gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,false,28,20);
   gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,28,24);
   const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(skm.blob,skm.ib,skm.indices),gl.STATIC_DRAW);
   gl.bindVertexArray(null);c.bufs=[vb,ib];
   for(const g of skm.groups){const src=texLookup&&texLookup(g.tex);c.groups.push({...g,t:src?R.texture(src):white,hide:false});}
   c.setTexture=(mat,src)=>{for(const g of c.groups)if(g.mat===mat){if(g.t!==white)gl.deleteTexture(g.t);g.t=src?R.texture(src):white;}};
   c.hide=(mat,on=true)=>{for(const g of c.groups)if(g.mat===mat)g.hide=on;};
   return c;},
  // a prop glued to bones: arrays {pos,nrm,uv,joint:Uint8Array(n) (joint index of the rig), idx}, all in bind space
  skinnedProp(a){const n=a.pos.length/3,buf=new ArrayBuffer(n*28),f=new Float32Array(buf),b=new Int8Array(buf),u=new Uint16Array(buf),c=new Uint8Array(buf);
   for(let i=0;i<n;i++){const o=i*7;f[o]=a.pos[i*3];f[o+1]=a.pos[i*3+1];f[o+2]=a.pos[i*3+2];
    b[o*4+12]=Math.round(a.nrm[i*3]*127);b[o*4+13]=Math.round(a.nrm[i*3+1]*127);b[o*4+14]=Math.round(a.nrm[i*3+2]*127);
    u[o*2+8]=Math.round((a.uv?a.uv[i*2]:0)*65535);u[o*2+9]=Math.round((a.uv?a.uv[i*2+1]:0)*65535);
    c[o*4+20]=a.joint[i];c[o*4+24]=255;}
   const skm={blob:buf,vb:0,verts:n,groups:[],indices:a.idx.length};
   const p={vao:gl.createVertexArray(),n:a.idx.length};gl.bindVertexArray(p.vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);
   gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,28,12);
   gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,28,16);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,false,28,20);
   gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,28,24);
   const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,a.idx instanceof Uint32Array?a.idx:new Uint32Array(a.idx),gl.STATIC_DRAW);
   gl.bindVertexArray(null);p.bufs=[vb,ib];p.t=a.tex||white;void skm;return p;},
  // vp = [x,y,w,h] in pixels from the top left: one of several views on the canvas (split screen); without it the whole canvas
  begin(f){if(lost)return false;F=f;if(!(++frame%60))trimPool();const w=f.w,h=f.h;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   if(f.vp){const [a,b,c,d]=f.vp;gl.viewport(a,h-b-d,c,d);gl.enable(gl.SCISSOR_TEST);gl.scissor(a,h-b-d,c,d);}else{gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,w,h);}mul(f.proj,f.view,VP);
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);
   gl.clearColor(...(f.clear||[0,0,0]),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   if(f.skyTop){const s=P.sky;gl.useProgram(s.p);gl.depthMask(false);gl.uniformMatrix4fv(s.u.uInvVP,false,invert(VP));
    gl.uniform3fv(s.u.uTop,f.skyTop);gl.uniform3fv(s.u.uHor,f.skyHor);gl.uniform3fv(s.u.uBot,f.skyBot||f.skyHor);gl.uniform3fv(s.u.uSun,f.sunSky||f.sun);gl.uniform3fv(s.u.uSunCol,f.sunGlow||[1,.9,.7]);gl.uniform1f(s.u.uStars,f.stars||0);if(s.u.uTone){gl.uniform1f(s.u.uTone,f.tone||0);gl.uniform1f(s.u.uExpo,f.expo||.72);}gl.uniform3fv(s.u.uMoon,f.moon||[0,1,0]);if(s.u.uCloud){gl.uniform1f(s.u.uCloud,f.cloud||0);gl.uniform1f(s.u.uCT,f.cloudT||0);}
    gl.bindVertexArray(skyVao);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.depthMask(true);}
   return true;},
  _common(p,o){const u=p.u;gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform3fv(u.uSun,F.sun);gl.uniform3fv(u.uSunCol,F.sunCol||[1,.95,.85]);gl.uniform3fv(u.uSky,F.sky||[.5,.6,.7]);gl.uniform3fv(u.uGround,F.ground||[.25,.22,.18]);
   gl.uniform3fv(u.uFogCol,F.fog||[.6,.65,.7]);gl.uniform2f(u.uFog,o.nofog?1e6:F.fogNear??30,o.nofog?2e6:F.fogFar??90);gl.uniform1f(u.uHFog,F.hfog??0);gl.uniform3fv(u.uEye,F.eye);gl.uniform1f(u.uUnlit,o.unlit||0);
   if(u.uSkinK){gl.uniform1f(u.uSkinK,o.skinTo?1:0);if(o.skinTo){gl.uniform3fv(u.uSkinRef,o.skinRef);gl.uniform3fv(u.uSkinTo,o.skinTo);}}gl.uniform1f(u.uAlpha,o.alpha??1);gl.uniform4fv(u.uTint,o.tint||[1,1,1,1]);gl.uniform1f(u.uCut,o.cut??.02);if(u.uTone){gl.uniform1f(u.uTone,F.tone||0);gl.uniform1f(u.uExpo,F.expo||.72);gl.uniform1f(u.uWet,F.wet||0);gl.uniform1f(u.uSpec,F.spec||0);if(u.uGloss)gl.uniform1f(u.uGloss,o.gloss||0);}
   const shOn=F.shadowK>0&&SH&&SH.vp;gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,shOn?SH.tex:noShadow);gl.uniform1i(u.uShadow,2);gl.uniform1f(u.uShadowK,shOn?F.shadowK*(o.shadow??1):0);
   if(shOn){gl.uniformMatrix4fv(u.uSVP,false,SH.vp);gl.uniform4f(u.uSBox,.75/SH.size,F.shadowBias??.0004,F.shadowEdge??14,0);}
   const Lt=F.lights;gl.uniform1i(u.uPLN,Lt&&!o.unlit?Lt.n:0);if(Lt&&Lt.n&&!o.unlit){gl.uniform4fv(u.uPL,Lt.pos);gl.uniform4fv(u.uPLC,Lt.col);gl.uniform4fv(u.uPLD,Lt.dir);}
   gl.activeTexture(gl.TEXTURE0);
   if(o.add){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);}// additive glow (halos)
   else if(o.alpha!=null&&o.alpha<1||o.blend){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(!o.noDepthWrite);}else{gl.disable(gl.BLEND);gl.depthMask(true);}
   if(o.cull){gl.enable(gl.CULL_FACE);}else gl.disable(gl.CULL_FACE);},
  draw(m,model,o={}){if(!m)return;const p=P.mesh;gl.useProgram(p.p);R._common(p,o);gl.uniformMatrix4fv(p.u.uM,false,model);
   if(p.u.uDentN){if(o.dents&&o.dents.n){gl.uniform4fv(p.u.uDent,o.dents.c);gl.uniform4fv(p.u.uDentP,o.dents.p);gl.uniform1f(p.u.uDentN,o.dents.n);}else gl.uniform1f(p.u.uDentN,0);}// dents (the city game's crashed cars): up to 6 spheres in model space pushing the surface in
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,o.emis||white);gl.uniform1i(p.u.uE,1);gl.uniform1f(p.u.uGlow,o.emis?o.glow||0:0);if(p.u.uGA)gl.uniform1f(p.u.uGA,o.ga||0);gl.uniform1f(p.u.uLit,o.lit??.5);gl.uniform2fv(p.u.uWin,o.win||[2,2]);
   let tx=o.tex||white;if(tx.lazy)tx=tx.t||(gl.activeTexture(gl.TEXTURE0),tx.t=tx.lazy());gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx);gl.uniform1i(p.u.uT,0);
   // o.back = 1..3: drawn pushed back in depth (the city game's countryside ground loses to any other ground on the same spot, at any distance);
   // negative = pulled forward (its town streets win over the grass they lie on)
   if(o.back){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(o.back*.8,o.back*2.5);}
   bind(m);if(m.it)gl.drawElements(gl.TRIANGLES,o.n??m.n,m.it,o.first??m.first??0);/* n, first (bytes) = only a part of the mesh (engines/metal/batch.js) */else gl.drawArrays(gl.TRIANGLES,0,m.n);gl.bindVertexArray(null);if(o.back)gl.disable(gl.POLYGON_OFFSET_FILL);},
  drawChar(c,rig,model,o={}){const p=P.skin;gl.useProgram(p.p);R._common(p,o);gl.uniformMatrix4fv(p.u.uM,false,model);gl.uniform4fv(p.u.uB,rig.skin);
   gl.activeTexture(gl.TEXTURE0);gl.uniform1i(p.u.uT,0);gl.bindVertexArray(c.vao);
   // per-group extras (city people): gtint = a tint for one group (the hair, to the face photo's hair colour); the skin
   // recolour (skinTo) only on the skin group
   const gt=o.gtint,sk=o.skinTo&&p.u.uSkinK;
   for(const g of c.groups){if(g.hide)continue;if(sk)gl.uniform1f(p.u.uSkinK,g.mat==='skin'?1:0);if(gt)gl.uniform4fv(p.u.uTint,gt[g.mat]||o.tint||[1,1,1,1]);gl.bindTexture(gl.TEXTURE_2D,(o.texs&&o.texs[g.mat])||g.t);gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_INT,g.first*4);}
   gl.bindVertexArray(null);},
  drawProp(pr,rig,model,o={}){const p=P.skin;gl.useProgram(p.p);R._common(p,o);gl.uniformMatrix4fv(p.u.uM,false,model);gl.uniform4fv(p.u.uB,rig.skin);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,o.tex||pr.t);gl.uniform1i(p.u.uT,0);
   gl.bindVertexArray(pr.vao);gl.drawElements(gl.TRIANGLES,pr.n,gl.UNSIGNED_INT,0);gl.bindVertexArray(null);},
  // sun shadow map (static world): R.shadowBegin(lightViewProj,size) ; R.shadowDraw(mesh,model) ; R.shadowEnd() ; then begin({...,shadowK})
  shadowBegin(vp,size=2048){if(lost)return false;gl.disable(gl.SCISSOR_TEST);if(!SH||SH.size!==size){if(SH){gl.deleteTexture(SH.tex);gl.deleteFramebuffer(SH.fb);}
    const tex=depthTex(size),fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    SH={tex,fb,size,vp:null};}
   SH.vp=vp;gl.bindFramebuffer(gl.FRAMEBUFFER,SH.fb);gl.viewport(0,0,size,size);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
   gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);gl.useProgram(P.depth.p);gl.uniformMatrix4fv(P.depth.u.uVP,false,vp);return true;},
  shadowDraw(m,model){gl.uniformMatrix4fv(P.depth.u.uM,false,model);bind(m);if(m.it)gl.drawElements(gl.TRIANGLES,m.n,m.it,m.first||0);else gl.drawArrays(gl.TRIANGLES,0,m.n);gl.bindVertexArray(null);},
  shadowEnd(){gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);},
  white,
  destroy(){R.dead=true;try{gl.getExtension('WEBGL_lose_context')?.loseContext();}catch{}}};
 return R;}

function invert(m){const o=new Float32Array(16),a=m;
 const a00=a[0],a01=a[1],a02=a[2],a03=a[3],a10=a[4],a11=a[5],a12=a[6],a13=a[7],a20=a[8],a21=a[9],a22=a[10],a23=a[11],a30=a[12],a31=a[13],a32=a[14],a33=a[15];
 const b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11,b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,b06=a20*a31-a21*a30,b07=a20*a32-a22*a30,b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;
 let det=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;if(!det)return o;det=1/det;
 o[0]=(a11*b11-a12*b10+a13*b09)*det;o[1]=(a02*b10-a01*b11-a03*b09)*det;o[2]=(a31*b05-a32*b04+a33*b03)*det;o[3]=(a22*b04-a21*b05-a23*b03)*det;
 o[4]=(a12*b08-a10*b11-a13*b07)*det;o[5]=(a00*b11-a02*b08+a03*b07)*det;o[6]=(a32*b02-a30*b05-a33*b01)*det;o[7]=(a20*b05-a22*b02+a23*b01)*det;
 o[8]=(a10*b10-a11*b08+a13*b06)*det;o[9]=(a01*b08-a00*b10-a03*b06)*det;o[10]=(a30*b04-a31*b02+a33*b00)*det;o[11]=(a21*b02-a20*b04-a23*b00)*det;
 o[12]=(a11*b07-a10*b09-a12*b06)*det;o[13]=(a00*b09-a01*b07+a02*b06)*det;o[14]=(a31*b01-a30*b03-a32*b00)*det;o[15]=(a20*b03-a21*b01+a22*b00)*det;return o;}

// camera helpers (column-major)
function perspective(fovy,aspect,near,far){const f=1/Math.tan(fovy/2),nf=1/(near-far),o=new Float32Array(16);o[0]=f/aspect;o[5]=f;o[10]=(far+near)*nf;o[11]=-1;o[14]=2*far*near*nf;return o;}
function lookAt(e,t,up=[0,1,0]){let zx=e[0]-t[0],zy=e[1]-t[1],zz=e[2]-t[2],l=Math.hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;
 let xx=up[1]*zz-up[2]*zy,xy=up[2]*zx-up[0]*zz,xz=up[0]*zy-up[1]*zx;l=Math.hypot(xx,xy,xz)||1;xx/=l;xy/=l;xz/=l;
 const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx,o=new Float32Array(16);
 o[0]=xx;o[1]=yx;o[2]=zx;o[4]=xy;o[5]=yy;o[6]=zy;o[8]=xz;o[9]=yz;o[10]=zz;
 o[12]=-(xx*e[0]+xy*e[1]+xz*e[2]);o[13]=-(yx*e[0]+yy*e[1]+yz*e[2]);o[14]=-(zx*e[0]+zy*e[1]+zz*e[2]);o[15]=1;return o;}
// model matrix: translate (x,y,z), yaw about Y, optional uniform scale
function placeY(x,y,z,yaw=0,s=1){const c=Math.cos(yaw)*s,n=Math.sin(yaw)*s,o=new Float32Array(16);o[0]=c;o[2]=-n;o[5]=s;o[8]=n;o[10]=c;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o;}

function ortho(l,r,b,t,n,f){const o=new Float32Array(16);o[0]=2/(r-l);o[5]=2/(t-b);o[10]=-2/(f-n);o[12]=-(r+l)/(r-l);o[13]=-(t+b)/(t-b);o[14]=-(f+n)/(f-n);o[15]=1;return o;}
Object.assign(exports,{createRenderer,perspective,lookAt,placeY,invert,ortho});
