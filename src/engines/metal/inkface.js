// Louder Than Hell: a photographed face redrawn in ink and flat paint, so it belongs in the same picture as the painted helmets and bodies (owner,
// Dec 28: "These faces look like shit"). inkHead(id,mood,dir) -> {cv,x,y,w} (a canvas; its face is w px wide, draw it at centre+x,+y) or null while
// it is being drawn (a few ms at a time, never a hitch); a face the head check knows nothing about comes out in ink as well, only less exact.
//   light evened out inside the face -> two Kuwahara passes (brush strokes) -> five tones -> warm light, purple shadows -> ink lines and solid blacks
// warm(ids, moods) puts faces in the queue; busy(ids, moods) = how many of them aren't there yet.
const HF=require('src/headFacts.js');
const FW=200,INK=[16,9,12],done=new Map(),jobs=[];let timer=0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,step=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);};
const lum=(r,g,b)=>(r*.3+g*.59+b*.11)/255;
function blur(src,W,H,s){const r=Math.ceil(s*2.4),k=[];let sum=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*s*s));k.push(v);sum+=v;}const t=new Float32Array(W*H),o=new Float32Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0;for(let i=-r;i<=r;i++)v+=k[i+r]*src[y*W+clamp(x+i,0,W-1)];t[y*W+x]=v/sum;}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0;for(let i=-r;i<=r;i++)v+=k[i+r]*t[clamp(y+i,0,H-1)*W+x];o[y*W+x]=v/sum;}return o;}
// every pixel takes the calmest of the four squares round it: flat strokes with hard edges
function* kuwahara(C,A,W,H,r){const N=(W+1)*(H+1),S=[0,1,2,3,4,5].map(()=>new Float64Array(N));for(let y=0;y<H;y++){const q=[0,0,0,0,0,0];for(let x=0;x<W;x++){const i=y*W+x,a=A[i]?1:0,R=C[0][i]*a,G=C[1][i]*a,B=C[2][i]*a,L=(R*.3+G*.59+B*.11);q[0]+=R;q[1]+=G;q[2]+=B;q[3]+=L;q[4]+=L*L;q[5]+=a;const n=(y+1)*(W+1)+x+1;for(let c=0;c<6;c++)S[c][n]=S[c][n-W-1]+q[c];}if(y%60===59)yield;}
 const O=[0,1,2].map(()=>new Float32Array(W*H)),box=(c,x0,y0,x1,y1)=>S[c][y1*(W+1)+x1]-S[c][y0*(W+1)+x1]-S[c][y1*(W+1)+x0]+S[c][y0*(W+1)+x0];
 for(let y=0;y<H;y++){for(let x=0;x<W;x++){const i=y*W+x;if(!A[i])continue;let bv=1e9,b=null;for(let q=0;q<4;q++){const x0=Math.max(0,q&1?x:x-r),x1=Math.min(W,(q&1?x+r:x)+1),y0=Math.max(0,q&2?y:y-r),y1=Math.min(H,(q&2?y+r:y)+1),n=box(5,x0,y0,x1,y1);if(n<2)continue;const m=box(3,x0,y0,x1,y1)/n,v=box(4,x0,y0,x1,y1)/n-m*m;if(v<bv){bv=v;b=[x0,y0,x1,y1,n];}}
   for(let c=0;c<3;c++)O[c][i]=b?box(c,b[0],b[1],b[2],b[3])/b[4]:C[c][i];}if(y%24===23)yield;}return O;}
function* draw(sp0,e){/* only what a helmet can ever show: a metre of hair costs time and is never seen */const x0=Math.max(0,Math.floor(-sp0.x-FW*.82)),y0=Math.max(0,Math.floor(-sp0.y-FW*.86)),W=Math.min(sp0.cv.width-x0,Math.ceil(FW*1.64)),H=Math.min(sp0.cv.height-y0,Math.ceil(FW*1.66)),sp={x:sp0.x+x0,y:sp0.y+y0},im=sp0.cv.getContext('2d').getImageData(x0,y0,W,H),d=im.data,N=W*H,A=new Uint8Array(N),L=new Float32Array(N),fx=-sp.x,fy=-sp.y,oval=[];let C=[0,1,2].map(()=>new Float32Array(N));
 for(let i=0;i<N;i++){A[i]=d[i*4+3]>24?1:0;for(let c=0;c<3;c++)C[c][i]=d[i*4+c];const u=(i%W-fx)/(FW*.4),v=((i/W|0)-fy-FW*.04)/(FW*.5);if(A[i]&&u*u+v*v<1)oval.push(lum(d[i*4],d[i*4+1],d[i*4+2]));}
 oval.sort((a,b)=>a-b);const at=k=>oval[Math.floor((oval.length-1)*k)]??k,p0=at(.04),p5=at(.55),p9=at(.96);
 // light: a face from a dark cinema scene and one from a holiday snapshot end up under the same sun; dark skin stays dark skin
 const lo=.07,hi=clamp(p9*1.1+.08,.52,.92),sc=(hi-lo)/Math.max(.16,p9-p0),m=clamp((p5-p0)/Math.max(.16,p9-p0),.1,.9),want=clamp(.36+p5*.42,.42,.62),gm=clamp(Math.log(want)/Math.log(m),.55,1.5);
 // colour: a green film still and a pink flash photo both move toward the tan the painter uses
 const mean=[0,0,0];let mn=1;for(let i=0;i<N;i+=3){const u=(i%W-fx)/(FW*.34),v=((i/W|0)-fy-FW*.08)/(FW*.36);if(A[i]&&u*u+v*v<1){const l=lum(C[0][i],C[1][i],C[2][i]);if(l>p5*.8){mn++;for(let c=0;c<3;c++)mean[c]+=C[c][i]/Math.max(.05,l)/255;}}}
 const tan=[1.27,.95,.66],cg=mean.map((v,c)=>Math.pow(tan[c]/clamp(v/mn,.3,2),.55));for(let i=0;i<N;i++)for(let c=0;c<3;c++)C[c][i]*=cg[c];
 yield;for(let i=0;i<N;i++){if(!A[i])continue;const l=lum(C[0][i],C[1][i],C[2][i]),n=lo+sc*Math.max(.16,p9-p0)*Math.pow(clamp((l-p0)/Math.max(.16,p9-p0),0,1.15),gm),q=n/Math.max(.02,l);for(let c=0;c<3;c++)C[c][i]=clamp(C[c][i]*Math.min(q,3.2),0,255);L[i]=lum(C[0][i],C[1][i],C[2][i]);}
 // outside the head: its nearest neighbour's light, or the edge of the cut-out would be inked as well
 for(let y=0;y<H;y++){let v=.5;for(let x=0;x<W;x++){const i=y*W+x;if(A[i])v=L[i];else L[i]=v;}for(let x=W-1;x>=0;x--){const i=y*W+x;if(A[i])v=L[i];else L[i]=(L[i]+v)/2;}}
 yield;const g0=blur(L,W,H,1.35);yield;const g1=blur(L,W,H,3);yield;const g3=blur(L,W,H,FW*.05);yield;C=yield* kuwahara(C,A,W,H,5);C=yield* kuwahara(C,A,W,H,3);
 let z=(W*7919+H)|1;const rnd=()=>{z^=z<<13;z^=z>>>17;z^=z<<5;return (z>>>0)/4294967296;};
 const T=[.1,.27,.46,.66,.85],cut=[.17,.35,.56,.78];
 for(let i=0;i<N;i++){if(!A[i]){d[i*4+3]=0;continue;}let r=C[0][i],g=C[1][i],b=C[2][i];const l=lum(r,g,b);let t=T[0];for(let k=0;k<4;k++)t+=(T[k+1]-T[k])*step(cut[k]-.022,cut[k]+.022,l);t=t*.82+l*.18;const q=t/Math.max(.03,l),avg=(r+g+b)/3,sat=1.22;
  r=(avg+(r-avg)*sat)*q;g=(avg+(g-avg)*sat)*q;b=(avg+(b-avg)*sat)*q;const sh=1-step(.2,.55,t),li=step(.6,.88,t);r=r*(1-.2*sh)+70*.2*sh;g=g*(1-.28*sh)+26*.28*sh;b=b*(1-.24*sh)+48*.24*sh;r+=(255-r)*.1*li;g+=(232-g)*.1*li;b+=(186-b)*.16*li;
  // ink: where the light falls off quickly, and in what is really black against its surroundings
  const dg=g0[i]-g1[i],ln=step(.016,.05,-dg),bl=1-step(.1,.2,g0[i]-Math.max(0,g3[i]-.5)*.2),k=clamp(ln*.92+bl*.85,0,.96),gr=(rnd()-.5)*9;
  d[i*4]=clamp(r+(INK[0]-r)*k+gr,0,255);d[i*4+1]=clamp(g+(INK[1]-g)*k+gr,0,255);d[i*4+2]=clamp(b+(INK[2]-b)*k+gr,0,255);}
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.getContext('2d').putImageData(im,0,0);e.cv=cv;e.x=sp.x;e.y=sp.y;e.w=FW;}
let hurry=0;// somebody is looking at an empty helmet: longer slices
const pump=()=>{timer=0;const t0=performance.now(),slice=t0<hurry?14:6;while(jobs.length&&performance.now()-t0<slice){const j=jobs[0];try{if(!j.it){const sp=HF.faceSprite(j.id,j.mood,FW,j.dir);if(!sp){if(++j.n>400){jobs.shift();j.e.none=true;}else{jobs.shift();jobs.push(j);}break;}j.it=draw(sp,j.e);}if(j.it.next().done)jobs.shift();}catch(err){jobs.shift();j.e.none=true;void err;}}if(jobs.length)timer=setTimeout(pump,jobs[0].it||jobs.some(j=>!j.n)?1:40);};
// now = it is on the screen this moment: to the front of the queue
function inkHead(id,mood='normal',dir=1,now=true){if(!id)return null;const k=id+'|'+mood+'|'+dir;let e=done.get(k);if(!e){if(done.size>90)for(const q of [...done.keys()].slice(0,30))done.delete(q);done.set(k,e={cv:null});jobs.push({id,mood,dir,e,n:0});if(!timer)timer=setTimeout(pump,0);}if(now&&!e.cv&&!e.none){hurry=performance.now()+300;const i=jobs.findIndex(j=>j.e===e);if(i>1||i===1&&!jobs[0].it)jobs.splice(jobs[0].it?1:0,0,jobs.splice(i,1)[0]);}return e.cv?e:null;}
const warm=(ids,moods=['normal'],dir=1)=>{for(const m of moods)for(const id of ids)if(id)inkHead(id,m,dir,false);};
const busy=(ids,moods=['normal'],dir=1)=>{let n=0;for(const m of moods)for(const id of ids)if(id){inkHead(id,m,dir);const e=done.get(id+'|'+m+'|'+dir);if(!e.cv&&!e.none)n++;}return n;};
Object.assign(exports,{inkHead,warm,busy,FW});
