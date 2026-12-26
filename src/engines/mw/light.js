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
const GLASS=new Set(['glass','glassGreen','glassBlue']);
// walls with no lit windows: plain siding and metal, the plastered side wall, garages, Gary's burnt-out and boarded-up blocks
const NOWIN=new Set(['siding','ussmetal','whitewall','garage','lcgarage','burnt','garystone','garyunion','warehouse']);
function zones(kind,key){if(key==='chili')return [[.03,.2,.97,.8]];if(GLASS.has(key))return [[0,.035,1,.465],[0,.535,1,.965]];
 if(kind==='tile'){const r=[];for(let b=0;b<2;b++)for(let f=0;f<2;f++)r.push([(b+.14)/2,f*.5+.03,(b+.86)/2,f*.5+.45]);return r;}
 if(kind==='band')return [[.03,.16,.97,.93]];return [[.03,.05,.97,.95]];}
// Window masks, round 2 (Dec 26, owner: "weird light spots all over the walls"): the photo walls' frames are darker than the
// wall and the curtains lighter, so 'darker than the wall = glass' lit the frames and left the curtains as dark blobs. Now
// each window is found as a whole (pixels unlike the wall, in its zone), its frame colour is read off the edge of that
// window, and the PANE is what differs from the frame inside it (glass, curtains, blinds), one connected piece round the
// window's middle, filled row by row (arches stay arched, sills and lintels stay dark). The shader keeps the photo's
// mullions and curtains (lit by the picture's own brightness).
// d = RGBA bytes (W x H), returns a Uint8Array W*H of 0/1
function maskFromPixels(d,W,H,kind,key){const N=W*H,Z=zones(kind,key),all=GLASS.has(key),out=new Uint8Array(N);
 const inZ=new Int16Array(N).fill(-1);Z.forEach(([x0,y0,x1,y1],zi)=>{for(let y=Math.floor(y0*H);y<Math.ceil(y1*H);y++)for(let x=Math.floor(x0*W);x<Math.ceil(x1*W);x++)if(x>=0&&x<W&&y>=0&&y<H)inZ[y*W+x]=zi;});
 if(all){for(let i=0;i<N;i++)if(inZ[i]>=0)out[i]=1;return out;}
 // the wall colour = the most common colour (tiles: outside the window zones), not the median: on a busy front the median
 // landed between the wall and the windows
 const bins=new Map();for(let i=0;i<N;i+=2){if(kind==='tile'&&inZ[i]>=0)continue;const q=(d[i*4]>>4)<<8|(d[i*4+1]>>4)<<4|(d[i*4+2]>>4);const e=bins.get(q);if(e){e[0]++;e[1]+=d[i*4];e[2]+=d[i*4+1];e[3]+=d[i*4+2];}else bins.set(q,[1,d[i*4],d[i*4+1],d[i*4+2]]);}
 let top=[1,128,128,128];for(const e of bins.values())if(e[0]>top[0])top=e;
 // grow the winning bin by its neighbours (photo walls spread over a few bins)
 const near=[0,0,0,0];for(const e of bins.values()){if(Math.abs(e[1]/e[0]-top[1]/top[0])+Math.abs(e[2]/e[0]-top[2]/top[0])+Math.abs(e[3]/e[0]-top[3]/top[0])<36)for(let k=0;k<4;k++)near[k]+=e[k];}
 const med=a=>{a.sort((p,q)=>p-q);return a[a.length>>1]||0;};let wr=near[1]/near[0],wg=near[2]/near[0],wb=near[3]/near[0];
 if(kind==='tile'){const rs=[],gs=[],bs=[];for(let i=0;i<N;i+=3){if(inZ[i]>=0)continue;rs.push(d[i*4]);gs.push(d[i*4+1]);bs.push(d[i*4+2]);}wr=med(rs);wg=med(gs);wb=med(bs);}/* tiles: the wall outside the zones is all wall */
 const dist=(i,r,g,b)=>Math.abs(d[i*4]-r)+Math.abs(d[i*4+1]-g)+Math.abs(d[i*4+2]-b);
 const TH=kind==='tile'?54:62,far=new Uint8Array(N);for(let i=0;i<N;i++)if(inZ[i]>=0&&dist(i,wr,wg,wb)>TH)far[i]=1;
 // connected pieces of a mask (8-neighbours), after growing it by g pixels (bridges mullions); returns [{px:[...],x0,x1,y0,y1}]
 const pieces=(m,g,lim)=>{let mm=m;if(g){mm=new Uint8Array(N);for(let i=0;i<N;i++)if(m[i]){const x=i%W,y=(i/W)|0;for(let dy=-g;dy<=g;dy++)for(let dx=-g;dx<=g;dx++){const X=x+dx,Y=y+dy;if(X>=0&&X<W&&Y>=0&&Y<H&&(!lim||lim(Y*W+X)))mm[Y*W+X]=1;}}}
  const seen=new Uint8Array(N),res=[],st=[];for(let i=0;i<N;i++){if(!mm[i]||seen[i])continue;const px=[];let x0=W,x1=0,y0=H,y1=0;st.push(i);seen[i]=1;
   while(st.length){const j=st.pop();if(m[j])px.push(j);const x=j%W,y=(j/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X<0||X>=W||Y<0||Y>=H)continue;const q=Y*W+X;if(mm[q]&&!seen[q]){seen[q]=1;st.push(q);}}}
   res.push({px,x0,x1,y0,y1});}return res;};
 // fronts and bands: windows are darker or bluer than the wall (light stone trim round them would join a whole front into one piece)
 let src0=far;if(kind!=='tile'){const wl=.3*wr+.59*wg+.11*wb;src0=new Uint8Array(N);for(let i=0;i<N;i++)if(far[i]){const l=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];if(l<wl*.86||d[i*4+2]>d[i*4]+14)src0[i]=1;}}
 let wins=pieces(src0,1).filter(p=>p.px.length>=N*.0012&&p.x1-p.x0>=3&&p.y1-p.y0>=3);
 if(kind==='tile'){// a tile zone holds one window: its biggest piece (and any about as big: stacked panes), not shutters or stains
  const big={};for(const p of wins){const z=inZ[p.px[0]];big[z]=Math.max(big[z]||0,p.px.length);}wins=wins.filter(p=>p.px.length>=big[inZ[p.px[0]]]*.45);}
 else wins=wins.filter(p=>{const bw=p.x1-p.x0+1,bh=p.y1-p.y0+1,a=bw/bh;return p.px.length>=N*.0025&&a<4.2&&a>.12&&bw<W*.9&&p.y1<H*.97;});/* not doors (they reach the ground) */
 for(const p of wins){const {x0,x1,y0,y1}=p,bw=x1-x0+1,bh=y1-y0+1,rim=Math.max(1,Math.round(Math.min(bw,bh)*.1));
  // the frame colour: the window's own pixels along its edge
  const fr=[],fg=[],fb=[];for(const j of p.px){const x=j%W,y=(j/W)|0;if(x-x0<rim||x1-x<rim||y-y0<rim||y1-y<rim){fr.push(d[j*4]);fg.push(d[j*4+1]);fb.push(d[j*4+2]);}}
  const R=med(fr),G=med(fg),B=med(fb),inB=j=>{const x=j%W,y=(j/W)|0;return x>=x0&&x<=x1&&y>=y0&&y<=y1;};
  const inner=new Uint8Array(N);let nIn=0;for(let y=y0+rim;y<=y1-rim;y++)for(let x=x0+rim;x<=x1-rim;x++){const j=y*W+x;if(far[j]&&dist(j,R,G,B)>58){inner[j]=1;nIn++;}}
  let pane=null;if(nIn>=bw*bh*.08){const cx=(x0+x1)/2,cy=(y0+y1)/2;let best=1e9;
   for(const q of pieces(inner,1,inB)){if(q.px.length<bw*bh*.06)continue;const qx=(q.x0+q.x1)/2,qy=(q.y0+q.y1)/2,s=Math.hypot((qx-cx)/bw,(qy-cy)/bh)-q.px.length/(bw*bh);if(s<best){best=s;pane=q;}}}
  if(pane){// fill each row between the pane's outermost pixels
   // only the columns and rows the pane really fills (a stray mortar line or brick edge mustn't stretch a row sideways)
   const cc=new Int32Array(W),rc=new Int32Array(H);for(const j of pane.px){cc[j%W]++;rc[(j/W)|0]++;}
   const ph=pane.y1-pane.y0+1,pw=pane.x1-pane.x0+1;let cx0=pane.x0,cx1=pane.x1,ry0=pane.y0,ry1=pane.y1;
   while(cx0<cx1&&cc[cx0]<ph*.22)cx0++;while(cx1>cx0&&cc[cx1]<ph*.22)cx1--;while(ry0<ry1&&rc[ry0]<pw*.12)ry0++;while(ry1>ry0&&rc[ry1]<pw*.22)ry1--;
   const lo=new Int16Array(H).fill(W),hi=new Int16Array(H).fill(-1);for(const j of pane.px){const x=j%W,y=(j/W)|0;if(x<cx0||x>cx1)continue;if(x<lo[y])lo[y]=x;if(x>hi[y])hi[y]=x;}
   for(let y=ry0;y<=ry1;y++)if(hi[y]>=lo[y])for(let x=lo[y];x<=hi[y];x++)out[y*W+x]=1;}
  else for(let y=y0+rim;y<=y1-rim;y++)for(let x=x0+rim;x<=x1-rim;x++)out[y*W+x]=1;}
 return out;}
function windowMask(src,kind,key){const H=Math.max(16,Math.round(MW*src.height/src.width)),c=document.createElement('canvas');c.width=MW;c.height=H;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0,MW,H);const im=g.getImageData(0,0,MW,H),d=im.data,m=maskFromPixels(d,MW,H,kind,key);
 let on=0;for(let i=0;i<MW*H;i++){const v=m[i]?255:0;d[i*4]=d[i*4+1]=d[i*4+2]=v;d[i*4+3]=255;if(v)on++;}
 g.putImageData(im,0,0);const o=document.createElement('canvas');o.width=MW;o.height=H;const og=o.getContext('2d');og.filter='blur(1px)';og.drawImage(c,0,0);
 return {canvas:o,share:on/(MW*H)};}
function windowMasks(R,src,slots){const out={};
 for(const [k,s] of Object.entries(src)){const d=slots[k],kind=k==='chili'?'front':d?d.kind:/^(otr\d|mhbrick|findlay)$/.test(k)?'tile':null;/* Skyline's band of windows: one picture, not a 2x2 tile, for the mask */if(!kind||!['tile','front','band'].includes(kind)||NOWIN.has(k))continue;
  let m;try{m=windowMask(s,kind,k);}catch{continue;}if(m.share<.004)continue;
  const win=GLASS.has(k)?[4.001,3]:kind==='tile'||k==='chili'?[2,2]:kind==='band'?[2,1]:[Math.max(1,Math.round(d.m[0]/3.2)),Math.max(1,Math.round(d.m[1]/3.4))];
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

Object.assign(exports,{DAY_SECS,dayState,sunAt,clock,windowMasks,windowMask,maskFromPixels,shadowView,SH_SIZE,SH_HALF,pickLights,MOON});
