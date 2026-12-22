// EVERYBODY IN THE HOUSE (owner, Dec 22: "way more characters so the crowd doesn't look so silly... more contestant body types to
// cycle through as well"): one set of people used twice, as the studio crowd and as the contestants and supporters.
//  - Deal or No Deal's own sheets body-1..30 (dealSprites.js PEOPLE; full figure, 10 poses). The crowd uses the same sheets cut at
//    the waist. As soon as 8 of them are in, the crowd is made of them.
//  - until then: the 11 waist-up people we already have (Millionaire's audience, family and Fastest Finger strips), each in several
//    colours of clothes, so a full house has ~40 different people instead of 4.
// Who wears what: castLooks.js (a woman's or a man's body, light or dark hands), then the least used one.
const DS=require('src/data/dealSprites.js');
const WS=require('src/data/wmSprites.js');
const {NECKS}=require('src/data/wmNecks.js');
const {lookOf}=require('src/data/castLooks.js');
const {faceSprite,faceHeight,headFacts,facesLoading,drawNeck}=require('src/headFacts.js');
const hash=v=>{let h=2166136261;for(const c of String(v))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
// strips: [slot, build, suit (dark clothes stay dark), cells by pose]
const AUD={stand:0,clap:1,point:2,gasp:3,laugh:4,cheer:5,nervous:6,ovation:7},FAM={stand:0,clap:1,gasp:2,cheer:3,think:4,wave:5,nervous:6,point:7},FF={stand:3,point:2,cheer:4,sad:5,clap:6,gasp:7};
const STRIPS=[['aud-body-1','m',0,AUD],['aud-body-2','f',0,AUD],['aud-body-3','m',1,AUD],['aud-body-4','f',0,AUD],['family-body-1','f',0,FAM],['family-body-2','m',0,FAM],['family-body-3','any',0,FAM],['ff-body-1','m',0,FF],['ff-body-2','f',0,FF],['ff-body-3','m',1,FF],['ff-body-4','f',1,FF]];
// what a studio asks people to wear: solid, bright colours (null = as photographed); suits get suit colours
const DYE=[null,[196,44,52],[46,104,196],[238,178,48],[40,140,96],[232,120,44],[214,92,150],[126,74,178],[60,170,190],[226,220,206],[150,38,70],[96,122,60]],SUIT=[null,[66,76,104],[112,88,66],[92,94,100],[72,46,58]];
// the skin of a photographed (light) body for tone 1 tan, 2 brown, 3 dark: what every channel is multiplied by
const SKIN=[null,[.9,.8,.7],[.68,.54,.44],[.5,.38,.31]];
// the best body in a list [{key,build,tone}] for this face: right build, closest hands, then the one used least
function choose(list,id,used){const L=lookOf(id);let best=null,bs=1e9;for(const b of list){const build=L.build==='any'||b.build==='any'||b.build===L.build?0:1000,tone=b.tone==null?0:Math.abs(b.tone-L.tone)*30,n=(used.get(b.key)||0)*14+(b.base?(used.get(b.base)||0)*5:0),sc=build+tone+n+hash(id+b.key)%1000/100;if(sc<bs){bs=sc;best=b;}}
 if(best){used.set(best.key,(used.get(best.key)||0)+1);if(best.base)used.set(best.base,(used.get(best.base)||0)+1);}return best;}
// a contestant's or supporter's body number (1..30): only painted people once any are in, else all of them (drawn)
function contestantBody(id,used){const inn=DS.PEOPLE.map((p,i)=>i+1).filter(n=>DS.has('body-'+n)),ns=inn.length>=4?inn:DS.PEOPLE.map((p,i)=>i+1);return choose(ns.map(n=>({key:n,build:DS.PEOPLE[n-1].build,tone:DS.PEOPLE[n-1].tone})),id,used).key;}
// the whole house: ids -> people. Deal's own people when 8 are in (at most 14 sheets at a time: memory)
function makeCrowd(ids,seed=0){const used=new Map(),inn=DS.PEOPLE.map((p,i)=>i+1).filter(n=>DS.has('body-'+n)).sort((a,b)=>hash(seed+':'+a)-hash(seed+':'+b)),own=inn.length>=8;
 // both builds and every skin tone stay in when only 14 are picked
 const pick=own?(()=>{const out=[],seen=new Map();for(const lim of [1,2,99])for(const n of inn){const p=DS.PEOPLE[n-1],k=p.build+p.tone;if(out.length<14&&!out.includes(n)&&(seen.get(k)||0)<lim){out.push(n);seen.set(k,(seen.get(k)||0)+1);}}return out;})():[];
 const list=own?pick.map(n=>({key:'body-'+n,n,build:DS.PEOPLE[n-1].build,tone:DS.PEOPLE[n-1].tone})):STRIPS.flatMap(([k,build,suit,cells])=>(suit?SUIT:DYE).map((dye,i)=>({key:k+'/'+i,base:k,slot:k,build,suit,dye,cells})));
 return ids.map((id,i)=>{const b=choose(list,id,used),h=hash(id+seed);return {id,b,tone:lookOf(id).tone,size:.94+h%100/100*.13,dx:(h>>7)%100/100-.5,ph:(h>>3)%628/100,beat:.8+(h>>9)%100/100*.5,flip:own&&!!(h&1),keen:(h>>5)%100/100};});}
const slotsOf=crowd=>[...new Set(crowd.map(c=>c.b?.n?null:c.b?.slot).filter(Boolean))],sheetsOf=crowd=>[...new Set(crowd.map(c=>c.b?.n?'body-'+c.b.n:null).filter(Boolean))];
function readyCrowd(crowd,ms=3000){return Promise.all([WS.ready(slotsOf(crowd),ms),DS.ready(sheetsOf(crowd),ms)]);}
// is this pixel skin on the photographed bodies? (lit warm: red over green over blue, not too grey, not cloth-dark)
function skinPx(r,g,b,lo=62){const mx=r,mn=Math.min(g,b),d=mx-mn;return r>lo&&r>=g&&g>=b*.86&&d>r*.17&&d<r*.6&&r-g>9&&g>r*.48;}
// a neighbour's raised arm can hang into a strip's cell: only what is joined to the body (flood from the middle of the waist) stays
function onePerson(g,W,H){const im=g.getImageData(0,0,W,H),d=im.data,on=new Uint8Array(W*H),st=[];for(let x=W>>2;x<W*3/4;x++){const i=(H-3)*W+x|0;if(d[i*4+3]>50&&!on[i]){on[i]=1;st.push(i);}}
  while(st.length){const i=st.pop(),x=i%W;for(const j of [i-W,i+W,x?i-1:-1,x<W-1?i+1:-1])if(j>=0&&j<W*H&&!on[j]&&d[j*4+3]>50){on[j]=1;st.push(j);}}
  let cut=false;for(let i=0;i<W*H;i++)if(!on[i]&&d[i*4+3]>50){d[i*4+3]=0;cut=true;}if(cut)g.putImageData(im,0,0);}
const cells=new Map(),PATTERN={'aud-body-1':104,'family-body-2':104,'family-body-1':120,'ff-body-2':125,'ff-body-3':135};  // brownish cloth: only bright pixels count as skin
// one person's cell at the size it shows at, clothes dyed and hands toned, melting away at the waist
function cell(key,img,sx,sy,sw,sh,w,h,{dye,suit,tone,fade=.16}){const W=Math.max(6,Math.round(w)),H=Math.max(8,Math.round(h)),k=key+'|'+W+'|'+(dye||'')+'|'+tone;let c=cells.get(k);if(c)return c;
 if(cells.size>260){let n=80;for(const q of cells.keys()){cells.delete(q);if(!--n)break;}}
 c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(img,sx,sy,sw,sh,0,0,W,H);
 onePerson(g,W,H);
 const sk=SKIN[tone];if(dye||sk){const lo=PATTERN[key.split('/')[0]]||62,im=g.getImageData(0,0,W,H),d=im.data;let sum=0,n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>120&&!skinPx(d[i],d[i+1],d[i+2],lo)){sum+=.3*d[i]+.59*d[i+1]+.11*d[i+2];n++;}const mean=Math.max(14,sum/Math.max(1,n)),mix=suit?.6:.86;
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i],G=d[i+1],b=d[i+2];if(skinPx(r,G,b,lo)){if(sk){d[i]=r*sk[0];d[i+1]=G*sk[1];d[i+2]=b*sk[2];}}
   else if(dye){const l=.3*r+.59*G+.11*b,f=Math.min(1.45,.42+.5*l/mean);if(l>mean*3.2&&l>110)continue;d[i]=r+(dye[0]*f*.82-r)*mix;d[i+1]=G+(dye[1]*f*.82-G)*mix;d[i+2]=b+(dye[2]*f*.82-b)*mix;}}g.putImageData(im,0,0);}
 if(fade){g.globalCompositeOperation='destination-out';const gr=g.createLinearGradient(0,H*(1-fade),0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=gr;g.fillRect(0,H*(1-fade),W,H*fade);}
 cells.set(k,c);return c;}
const moodOf={cheer:'win',clap:'win',ovation:'win',wave:'win',laugh:'win',gasp:'sad',sad:'sad',nervous:'think',think:'think'};
// the face for this mood, or the everyday one while that picture is still loading (null = neither is in yet)
function faceOf(id,mood,fw,dir){for(const m of [mood,'normal'])if(headFacts(id,m)){const sp=faceSprite(id,m,fw,dir);if(sp)return {m,sp};}return null;}
// start loading people's faces; resolves when they are in (or after ms)
function warmFaces(ids,ms=3000){for(const m of ['normal','win'])for(const id of ids)if(headFacts(id,m))faceSprite(id,m,24,1);
 const t0=Date.now();return new Promise(res=>{const look=()=>!facesLoading()||Date.now()-t0>ms?res():setTimeout(look,80);look();});}
function face(g,id,mood,x,chinY,fw,dir,at=.46){const f=faceOf(id,mood,fw,dir);if(!f)return;const {m,sp}=f;g.drawImage(sp.cv,x+sp.x,chinY-faceHeight(id,m,fw)*at+sp.y);}
// one waist-up person, (x, y) = the middle of the waist, h = the height of a 512 px strip cell. Returns false while loading
function seat(g,c,x,y,h,pose,t=0){const b=c.b;if(!b||!faceOf(c.id,'normal',24,1))return false;/* an empty seat, never a body without a head */const k=h/512*c.size;x+=c.dx*h*.05;
 if(b.n){const img=DS.picture('body-'+b.n);if(!img)return false;const D=DS.bodyDef(b.n),want={gasp:'nervous',laugh:'clap',ovation:'cheer'}[pose]||pose,fi=Math.max(0,D.frames.indexOf(want)),q=img.width/(D.w*D.frames.length),top=0,cut=Math.round(D.h*.66),z=k*1.12,w=D.w*z,H=(cut-top)*z,sp=(D.spots&&D.spots[fi])||D.spot;
  const cv=cell('b'+b.n+'/'+fi,img,fi*D.w*q,top*q,D.w*q,(cut-top)*q,w,H,{tone:0});g.save();g.translate(x,y-H);if(c.flip)g.scale(-1,1);g.drawImage(cv,-D.spot[0]*z,0,w,H);g.restore();
  face(g,c.id,moodOf[pose]||'normal',x+(sp[0]-D.spot[0])*z*(c.flip?-1:1),y-H+(sp[1]+112)*z,84*z,c.flip?-1:1);return true;}  // the neck ends 100 px under the face spot: the chin sits on it
 const img=WS.picture(b.slot);if(!img)return false;const ci=b.cells[pose]??b.cells[{ovation:'cheer',laugh:'clap',wave:'cheer',sad:'gasp',think:'nervous'}[pose]]??b.cells.stand,cv=cell(b.slot+'/'+ci,img,ci*256,0,256,512,256*k,512*k,{dye:b.dye,suit:b.suit,tone:c.tone});
 const nk=NECKS[b.slot][ci],nx=x+(nk[0]-128)*k,ny=y-512*k+nk[1]*k,body=()=>g.drawImage(cv,x-128*k,y-512*k,256*k,512*k);drawNeck(g,c.id,nx,ny,nk[2]*k);body();face(g,c.id,moodOf[pose]||'normal',nx,ny,nk[2]*k,-1,.5);
 if(nk[3]){const [a,b2,a1,b1]=nk[3];g.save();g.beginPath();g.rect(x+(a-128)*k,y-512*k+b2*k,(a1-a)*k,(b1-b2)*k);g.clip();body();g.restore();}return true;}
// what somebody in the house is doing now: everybody on their own beat, not all in the same pose
const REACT={win:['cheer','clap','ovation','cheer','clap','laugh'],good:['clap','clap','cheer','laugh','stand'],sad:['gasp','nervous','gasp','stand','nervous'],calm:['stand','clap','stand','nervous','laugh'],tense:['nervous','stand','nervous','gasp','stand']};
function poseNow(c,mood,t){const l=REACT[mood]||REACT.calm,n=Math.floor(t*c.beat*.55+c.ph);return l[hash(c.id+n)%l.length];}
// a full house in the seats of a picture (seats {x:[fractions], rows:[[seat back top, cushion]]}, bd.map = fractions -> screen), back rows first
function house(g,crowd,seats,bd,mood,t){let n=0;seats.rows.forEach((row,r)=>{const order=seats.x.map((_,i)=>i).sort((a,b)=>((a*7+r*3)%5)-((b*7+r*3)%5));for(const i of order){const c=crowd[(n+i)%crowd.length],[x,top]=bd.map(seats.x[i],row[0]),[,cush]=bd.map(seats.x[i],row[1]),sh=cush-top,p=poseNow(c,mood,t),lively=mood==='win'||mood==='good',bob=lively?Math.abs(Math.sin(t*(4.5+c.beat*2)+c.ph))*sh*.07:Math.sin(t*1.7+c.ph)*sh*.012;seat(g,c,x,cush+sh*.1-bob,sh*1.85,p,t);}n+=seats.x.length;});return n;}
Object.assign(exports,{cell,DYE,SUIT,onePerson,warmFaces,contestantBody,makeCrowd,readyCrowd,seat,house,poseNow,STRIPS});
