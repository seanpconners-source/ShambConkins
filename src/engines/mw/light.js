// City game lighting: time of day, sun shadows, lit windows at night, street lamps and headlights.
// - dayState(hour): sky/fog/ambient colours, sun (or moon) direction, shadow strength, how dark it is (night 0..1),
//   lit window share, stars. Keyframes by hour, eased between; one game hour = one real minute (DAY_SECS for the cycle).
// - windowMasks(R,src,slots): for every building texture (painted or a GPT picture) a small mask of where the glass is:
//   inside the window zones of the slot's kind (tile = 2 bays x 2 floors, front = the whole front, band = the shop
//   window under the sign band), pixels that differ from the wall and look like glass (darker than the wall or bluish,
//   not bright white frames). The mesh shader lights a random share of the windows (one hash per window cell).
// - shadowView(cx,cz,sun): orthographic sun view over a square round the camera (static world only; redrawn when the
//   camera moves on or the sun turns a little). Cars and people get soft blob shadows instead.
// - pickLights(...): the street lamps nearest the camera + headlights as the renderer's 12 point/spot lights.
const {mul}=require("src/engines/trun/skel.js");
const G=require("src/engines/trun/render.js");

const DAY_SECS=24*60;// a whole day in real seconds
const NIGHT={skyTop:[.02,.03,.07],skyHor:[.07,.08,.14],skyBot:[.04,.04,.06],sunCol:[.17,.2,.32],sunGlow:[.04,.05,.09],sky:[.08,.1,.17],ground:[.045,.045,.055],fog:[.055,.065,.1],night:1,stars:1,sh:.3};
const KEYS=[
 [0,NIGHT],
 [4.8,{skyTop:[.04,.06,.14],skyHor:[.2,.17,.25],skyBot:[.06,.06,.08],sunCol:[.2,.21,.32],sunGlow:[.1,.08,.12],sky:[.12,.13,.21],ground:[.06,.06,.07],fog:[.13,.12,.18],night:.92,stars:.6,sh:.25}],
 [6.2,{skyTop:[.2,.3,.5],skyHor:[.98,.62,.42],skyBot:[.4,.32,.3],sunCol:[1.25,.72,.44],sunGlow:[1,.55,.3],sky:[.38,.38,.46],ground:[.2,.16,.14],fog:[.72,.58,.5],night:.3,stars:0,sh:.55}],
 [8,{skyTop:[.3,.5,.78],skyHor:[.86,.84,.8],skyBot:[.55,.53,.5],sunCol:[1.45,1.3,1.1],sunGlow:[1,.85,.6],sky:[.55,.6,.7],ground:[.28,.26,.24],fog:[.78,.8,.82],night:0,stars:0,sh:.8}],
 [13,{skyTop:[.24,.45,.8],skyHor:[.78,.84,.9],skyBot:[.55,.55,.55],sunCol:[1.6,1.5,1.35],sunGlow:[1,.95,.8],sky:[.55,.62,.72],ground:[.3,.28,.26],fog:[.76,.8,.86],night:0,stars:0,sh:.85}],
 [16.5,{skyTop:[.26,.44,.72],skyHor:[.92,.8,.64],skyBot:[.55,.52,.5],sunCol:[1.55,1.32,1.02],sunGlow:[1,.75,.45],sky:[.55,.6,.68],ground:[.3,.27,.24],fog:[.8,.76,.7],night:0,stars:0,sh:.85}],
 [18.6,{skyTop:[.3,.4,.62],skyHor:[1,.7,.42],skyBot:[.5,.4,.32],sunCol:[1.6,1,.55],sunGlow:[1,.6,.3],sky:[.5,.48,.52],ground:[.3,.22,.17],fog:[.85,.65,.5],night:.06,stars:0,sh:.8}],
 [19.6,{skyTop:[.16,.18,.4],skyHor:[.98,.45,.28],skyBot:[.35,.25,.25],sunCol:[1.15,.52,.3],sunGlow:[1,.4,.2],sky:[.32,.29,.4],ground:[.17,.13,.12],fog:[.58,.37,.32],night:.45,stars:0,sh:.55}],
 [20.6,{skyTop:[.05,.07,.19],skyHor:[.36,.22,.3],skyBot:[.1,.09,.12],sunCol:[.28,.24,.34],sunGlow:[.3,.15,.15],sky:[.15,.15,.25],ground:[.075,.07,.085],fog:[.19,.15,.21],night:.88,stars:.45,sh:.25}],
 [21.8,NIGHT],[24,NIGHT]];
const lerp=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*k):a+(b-a)*k;
const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(a=>a/l);};
const MOON=nrm([-.35,.72,-.4]);
// where the sun is: rises in the east (+x) ~6:20, south (+z) at noon, sets in the west (-x) ~19:50
function sunAt(h){const a=(h-6.3)/13.5*Math.PI;return nrm([Math.cos(a)*.92,Math.sin(a),.42]);}
function dayState(hour){const h=((hour%24)+24)%24;let i=0;while(i<KEYS.length-2&&KEYS[i+1][0]<=h)i++;
 const [h0,a]=KEYS[i],[h1,b]=KEYS[i+1],k0=(h-h0)/(h1-h0),k=k0*k0*(3-2*k0),o={};for(const key of Object.keys(a))o[key]=lerp(a[key],b[key],k);
 const sun=sunAt(h);o.sunSky=sun;// the glow in the sky follows the real sun
 // the light (and shadows) come from the sun while it is up, from the moon at night; low suns are lifted so shadows stay sane
 const up=Math.max(0,Math.min(1,(sun[1]+.02)/.14));
 const sl=nrm([sun[0],Math.max(.16,sun[1]),sun[2]]);o.sun=up>.5?sl:MOON;o.shadowK=o.sh*(up>.5?Math.min(1,(up-.5)*4):Math.min(1,(.5-up)*4)*.6);
 o.moon=MOON;o.lit=.16+.42*o.night;o.glow=Math.pow(o.night,.8)*1.05;o.lamps=Math.max(0,Math.min(1,(o.night-.22)/.3));o.hour=h;return o;}
function clock(h){h=((h%24)+24)%24;const hh=Math.floor(h),mm=Math.floor((h-hh)*60);return `${(hh+11)%12+1}:${String(mm).padStart(2,'0')} ${hh<12?'AM':'PM'}`;}

// ---------------------------------------------------------------- window masks
const MW=256;
// curtain-wall towers: every floor is glass, lit as whole office floors (the reflections painted on them aren't windows)
const GLASS=new Set(['glass','glassGreen']);
function zones(kind,key){if(GLASS.has(key))return [[0,.035,1,.465],[0,.535,1,.965]];
 if(kind==='tile'){const r=[];for(let b=0;b<2;b++)for(let f=0;f<2;f++)r.push([(b+.14)/2,f*.5+.06,(b+.86)/2,f*.5+.43]);return r;}
 if(kind==='band')return [[.03,.16,.97,.93]];return [[.03,.05,.97,.95]];}
function windowMask(src,kind,key){const H=Math.max(16,Math.round(MW*src.height/src.width)),c=document.createElement('canvas');c.width=MW;c.height=H;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0,MW,H);const im=g.getImageData(0,0,MW,H),d=im.data,Z=zones(kind,key),all=GLASS.has(key);
 const inZ=new Uint8Array(MW*H);for(const [x0,y0,x1,y1] of Z)for(let y=Math.floor(y0*H);y<Math.ceil(y1*H);y++)for(let x=Math.floor(x0*MW);x<Math.ceil(x1*MW);x++)inZ[y*MW+x]=1;
 // the wall colour = median of the pixels outside the window zones (fronts and bands: of the whole picture)
 const rs=[],gs=[],bs=[];for(let i=0;i<MW*H;i+=3){if(kind==='tile'&&inZ[i])continue;rs.push(d[i*4]);gs.push(d[i*4+1]);bs.push(d[i*4+2]);}
 const med=a=>{a.sort((p,q)=>p-q);return a[a.length>>1]||0;},wr=med(rs),wg=med(gs),wb=med(bs),wl=.3*wr+.59*wg+.11*wb;
 for(let i=0;i<MW*H;i++){let v=0;if(inZ[i]){const r=d[i*4],gg=d[i*4+1],b=d[i*4+2],l=.3*r+.59*gg+.11*b,mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);
   const far=Math.abs(r-wr)+Math.abs(gg-wg)+Math.abs(b-wb)>70,frame=l>185&&mx-mn<28,leafy=gg>r+12&&gg>b+8;
   // glass: darker than the wall, or bluish (sky in it), or a warm pane (curtains, a lamp inside); not white frames, not green shutters
   const glassy=l<wl*(kind==='tile'?.92:.8)||b>r+14||(kind==='tile'&&r>=gg&&gg>=b&&l>wl&&mx-mn>30);/* photo fronts: no 'warm pane' rule (peach brick lit up at night, Dec 24) */if(all||(far&&glassy&&!frame&&!leafy))v=1;}
  d[i*4+3]=v;}
 // drop specks (stains, mortar): keep only blobs bigger than a small window
 const seen=new Uint8Array(MW*H),minA=MW*H*.0025,st=[];
 for(let i=0;i<MW*H;i++){if(!d[i*4+3]||seen[i])continue;const blobI=[];st.push(i);seen[i]=1;
  while(st.length){const j=st.pop();blobI.push(j);const x=j%MW,y=(j/MW)|0;for(const q of [x>0?j-1:-1,x<MW-1?j+1:-1,y>0?j-MW:-1,y<H-1?j+MW:-1])if(q>=0&&d[q*4+3]&&!seen[q]){seen[q]=1;st.push(q);}}
  let bx0=MW,bx1=0,by0=H,by1=0;for(const j of blobI){const x=j%MW,y=(j/MW)|0;if(x<bx0)bx0=x;if(x>bx1)bx1=x;if(y<by0)by0=y;if(y>by1)by1=y;}
  const fill=blobI.length/((bx1-bx0+1)*(by1-by0+1)),asp=(bx1-bx0+1)/(by1-by0+1);
  // a window is a filled rectangle; stains, shadows and brick patterns aren't
  if(blobI.length<minA||(!all&&kind!=='tile'&&(fill<.55||asp>4||asp<.18)))for(const j of blobI)d[j*4+3]=0;}
 let on=0;for(let i=0;i<MW*H;i++){const v=d[i*4+3]?255:0;d[i*4]=d[i*4+1]=d[i*4+2]=v;d[i*4+3]=255;if(v)on++;}
 g.putImageData(im,0,0);const o=document.createElement('canvas');o.width=MW;o.height=H;const og=o.getContext('2d');og.filter='blur(1px)';og.drawImage(c,0,0);
 return {canvas:o,share:on/(MW*H)};}
// slots: SLOTS of src/data/cityTextures.js ; src: {key: canvas|image} (what each building texture was made from)
function windowMasks(R,src,slots){const out={};
 for(const [k,s] of Object.entries(src)){const d=slots[k],kind=d?d.kind:k==='chili'||/^(otr\d|mhbrick|findlay)$/.test(k)?'tile':null;if(!kind||!['tile','front','band'].includes(kind)||k==='garage')continue;
  let m;try{m=windowMask(s,kind,k);}catch{continue;}if(m.share<.004)continue;
  const win=GLASS.has(k)?[3,2]:kind==='tile'?[2,2]:kind==='band'?[2,1]:[Math.max(1,Math.round(d.m[0]/3.2)),Math.max(1,Math.round(d.m[1]/3.4))];
  out[k]={tex:R.texture(m.canvas,{repeat:true,mips:true}),win,share:m.share,canvas:m.canvas};}
 return out;}

// ---------------------------------------------------------------- sun shadow view
const SH_HALF=210,SH_SIZE=2048;
function shadowView(cx,cz,sun){const up=Math.abs(sun[1])>.97?[0,0,1]:[0,1,0];const e=[cx+sun[0]*700,sun[1]*700,cz+sun[2]*700];
 const view=G.lookAt(e,[cx,0,cz],up),proj=G.ortho(-SH_HALF,SH_HALF,-SH_HALF,SH_HALF,50,1500),vp=new Float32Array(16);mul(proj,view,vp);return vp;}

// ---------------------------------------------------------------- lights
// lamps: [[x,y,z],...]; extra: [{p:[x,y,z],c:[r,g,b],r,dir:[x,y,z]|null,cos}] ; returns {n,pos,col,dir} for begin()
function pickLights(lamps,cx,cz,on,extra=[],max=12){const pos=new Float32Array(48),col=new Float32Array(48),dir=new Float32Array(48);let n=0;
 const put=(p,c,r,d,cs)=>{if(n>=max)return;pos.set([p[0],p[1],p[2],r],n*4);col.set([c[0],c[1],c[2],1],n*4);dir.set(d?[d[0],d[1],d[2],cs]:[0,0,0,0],n*4);n++;};
 for(const e of extra)put(e.p,e.c,e.r,e.dir,e.cos||0);
 if(on>0){const near=[];for(const l of lamps){const d=(l[0]-cx)**2+(l[2]-cz)**2;if(d<110*110)near.push([d,l]);}near.sort((a,b)=>a[0]-b[0]);
  for(const [,l] of near){if(n>=max)break;put(l,[1.9*on,1.45*on,.9*on],17,null,0);}}
 return {n,pos,col,dir};}

Object.assign(exports,{DAY_SECS,dayState,sunAt,clock,windowMasks,windowMask,shadowView,SH_SIZE,SH_HALF,pickLights,MOON});
