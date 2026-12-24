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
const {faceSprite,headFacts,facesLoading,drawNeck}=require('src/headFacts.js');
const {headSprite,bodyFor}=require('src/engines/gameshow/heads.js');
const hash=v=>{let h=2166136261;for(const c of String(v))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
// strips: [slot, build, suit (dark clothes stay dark), cells by pose]
const AUD={stand:0,clap:1,point:2,gasp:3,laugh:4,cheer:5,nervous:6,ovation:7},FAM={stand:0,clap:1,gasp:2,cheer:3,think:4,wave:5,nervous:6,point:7},FF={stand:3,point:2,cheer:4,sad:5,clap:6,gasp:7};
const STRIPS=[['aud-body-1','m',0,AUD],['aud-body-2','f',0,AUD],['aud-body-3','m',1,AUD],['aud-body-4','f',0,AUD],['family-body-1','f',0,FAM],['family-body-2','m',0,FAM],['family-body-3','any',0,FAM],['ff-body-1','m',0,FF],['ff-body-2','f',0,FF],['ff-body-3','m',1,FF],['ff-body-4','f',1,FF]];
// what a studio asks people to wear: solid, bright colours (null = as photographed); suits get suit colours
const DYE=[null,[196,44,52],[46,104,196],[238,178,48],[40,140,96],[232,120,44],[214,92,150],[126,74,178],[60,170,190],[226,220,206],[150,38,70],[96,122,60]],SUIT=[null,[66,76,104],[112,88,66],[92,94,100],[72,46,58]];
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
 return ids.map((id,i)=>{const b=choose(list,id,used),h=hash(id+seed);return {id,b,size:.94+h%100/100*.13,dx:(h>>7)%100/100-.5,ph:(h>>3)%628/100,beat:.8+(h>>9)%100/100*.5,flip:own&&!!(h&1),keen:(h>>5)%100/100};});}
const slotsOf=crowd=>[...new Set(crowd.map(c=>c.b?.n?null:c.b?.slot).filter(Boolean))].flatMap(n=>[n,n+'-mask']),sheetsOf=crowd=>[...new Set(crowd.map(c=>c.b?.n?'body-'+c.b.n:null).filter(Boolean))];
function readyCrowd(crowd,ms=3000){return Promise.all([WS.ready(slotsOf(crowd),ms),DS.ready(sheetsOf(crowd),ms)]);}
const moodOf={cheer:'win',clap:'win',ovation:'win',wave:'win',laugh:'win',gasp:'sad',sad:'sad',nervous:'think',think:'think'};
// the face for this mood, or the everyday one while that picture is still loading (null = neither is in yet)
function faceOf(id,mood,fw,dir){for(const m of [mood,'normal'])if(headFacts(id,m)){const sp=faceSprite(id,m,fw,dir);if(sp)return {m,sp};}return null;}
// start loading people's faces; resolves when they are in (or after ms)
function warmFaces(ids,ms=3000){for(const m of ['normal','win'])for(const id of ids)if(headFacts(id,m))faceSprite(id,m,24,1);
 const t0=Date.now();return new Promise(res=>{const look=()=>!facesLoading()||Date.now()-t0>ms?res():setTimeout(look,80);look();});}
// one waist-up person, (x, y) = the middle of the waist, h = the height of a 512 px strip cell. Returns false while loading
function seat(g,c,x,y,h,pose,t=0){const b=c.b;if(!b||!faceOf(c.id,'normal',24,1))return false;/* an empty seat, never a body without a head */const k=h/512*c.size;x+=c.dx*h*.05;
 if(b.n){const img=DS.picture('body-'+b.n);if(!img)return false;const D=DS.bodyDef(b.n),want={gasp:'nervous',laugh:'clap',ovation:'cheer'}[pose]||pose,fi=Math.max(0,D.frames.indexOf(want)),q=img.width/(D.w*D.frames.length),top=0,cut=Math.round(D.h*.66),z=k*1.12,w=D.w*z,H=(cut-top)*z,sp=(D.spots&&D.spots[fi])||D.spot;
  const {cv}=bodyFor('deal'+b.n+'/'+fi,img,null,[fi*D.w*q,top*q,D.w*q,(cut-top)*q],w,H,{fade:.16,one:true});g.save();g.translate(x,y-H);if(c.flip)g.scale(-1,1);g.drawImage(cv,-D.spot[0]*z,0,w,H);g.restore();
  headSprite(g,c.id,moodOf[pose]||'normal',x+(sp[0]-D.spot[0])*z*(c.flip?-1:1),y-H+(sp[1]+120)*z,84*z,c.flip?-1:1);return true;}  // the neck ends 100 px under the face spot: the chin sits on it
 const img=WS.picture(b.slot);if(!img)return false;const ci=b.cells[pose]??b.cells[{ovation:'cheer',laugh:'clap',wave:'cheer',sad:'gasp',think:'nervous'}[pose]]??b.cells.stand,mk=WS.picture(b.slot+'-mask'),cw=img.width/8,e=bodyFor(b.slot+'/'+ci,img,mk,[ci*cw,0,cw,512],cw*k,512*k,{id:c.id,dye:b.dye,suit:b.suit,fade:.16});
 const nk=NECKS[b.slot][ci],nx=x+(nk[0]-128)*k,ny=y-512*k+nk[1]*k,put=q=>g.drawImage(q,x-cw/2*k,y-512*k,cw*k,512*k);drawNeck(g,c.id,nx,ny,nk[2]*k);put(e.cv);headSprite(g,c.id,moodOf[pose]||'normal',nx,ny,nk[2]*k,-1);if(e.front)put(e.front);return true;}
// what somebody in the house is doing now: everybody on their own beat, not all in the same pose
const REACT={win:['cheer','clap','ovation','cheer','clap','laugh'],good:['clap','clap','cheer','laugh','stand'],sad:['gasp','nervous','gasp','stand','nervous'],calm:['stand','clap','stand','nervous','laugh'],tense:['nervous','stand','nervous','gasp','stand']};
function poseNow(c,mood,t){const l=REACT[mood]||REACT.calm,n=Math.floor(t*c.beat*.55+c.ph);return l[hash(c.id+n)%l.length];}
// a full house in the seats of a picture (seats {x:[fractions], rows:[[seat back top, cushion]]}, bd.map = fractions -> screen), back rows first
function house(g,crowd,seats,bd,mood,t){let n=0;seats.rows.forEach((row,r)=>{const order=seats.x.map((_,i)=>i).sort((a,b)=>((a*7+r*3)%5)-((b*7+r*3)%5));for(const i of order){const c=crowd[(n+i)%crowd.length],[x,top]=bd.map(seats.x[i],row[0]),[,cush]=bd.map(seats.x[i],row[1]),sh=cush-top,p=poseNow(c,mood,t),lively=mood==='win'||mood==='good',bob=lively?Math.abs(Math.sin(t*(4.5+c.beat*2)+c.ph))*sh*.07:Math.sin(t*1.7+c.ph)*sh*.012;seat(g,c,x,cush+sh*.1-bob,sh*1.85,p,t);}n+=seats.x.length;});return n;}
Object.assign(exports,{DYE,SUIT,warmFaces,contestantBody,makeCrowd,readyCrowd,seat,house,poseNow,STRIPS});
