// Shooter McGavin's Pro Tour courses: every hole is made from a seed (same holes every time, on both phones). Terrain is ANALYTIC
// (no grid): height(x,z) = rolling ground + the shapes laid on it (tee pad, green tilt + breaks, bunkers dug in, lakes
// flattened); lie(x,z) from the same shapes (green / fringe / fairway along the centre line / bunkers / water / rough
// bands / OB). Physics and the renderer ask the same functions, so what you see is what the ball rolls on.
// Coordinates: tee at (0,0), the hole heads roughly +z. Metres.
const YD=.9144;
function rng(seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);let x=h>>>0||1;
 return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
// smooth value noise
function noise2(seed){const r=rng('n'+seed),P=new Float32Array(512);for(let i=0;i<512;i++)P[i]=r()*2-1;
 const v=(i,j)=>P[((i*73856093)^(j*19349663))&511];const f=t=>t*t*(3-2*t);
 return (x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=f(x-i),w=f(z-j);
  return (v(i,j)*(1-u)+v(i+1,j)*u)*(1-w)+(v(i,j+1)*(1-u)+v(i+1,j+1)*u)*w;};}
// THEMES: the look + what grows there (the renderer reads look/trees; physics reads lies)
const THEMES={
 desert:{name:'Bat Country Links',sub:'Las Vegas desert, 1971',source:'Fear and Loathing in Las Vegas',amp:7,lakes:.25,trees:['cactus','cactus2','joshua','mesquite'],treeK:.55,
  rough:'waste',wind:[2,7],sky:['#7fb3e0','#f6d7a6'],far:'#b7764a',ground:'#c9a46a'},
 park:{name:'Bushwood Country Club',sub:'members only',source:'Caddyshack',amp:5,lakes:.5,trees:['oak','oak2','elm','pine'],treeK:1,
  rough:'rough',wind:[0,5],sky:['#6aa7e6','#d9ecff'],far:'#4f7d4a',ground:'#5d9a4a'},
 lake:{name:'Waterbury Pro-Am',sub:'tour stop',source:'Happy Gilmore',amp:6,lakes:.85,trees:['pine','pine2','birch','maple'],treeK:1.1,
  rough:'rough',wind:[1,6],sky:['#5f9ee0','#e8f1ff'],far:'#3e6a5c',ground:'#4f8f46'},
 // round 2 (Dec 25): four courses far from home
 links:{name:'Royal St. Marks',sub:'seaside links, big wind',source:'Goldfinger',amp:4,dunes:5.5,lakes:.12,pots:6,trees:['gorse','gorse','thornbush'],treeK:.9,fwK:1.12,seaSide:.55,
  rough:'rough',wind:[8,20],sky:['#8fa6bd','#f0dcc0'],far:'#7a8a68',ground:'#8a9660',marks:['castle','windpump','clubhouse']},
 island:{name:'The Island Open',sub:'we have to go back (to the tee)',source:'Lost',amp:8,lakes:.55,trees:['palm','palm2','jungle','banana'],treeK:1.05,sea:.85,
  rough:'beach',wind:[2,9],sky:['#3fa3e0','#d8f4ff'],far:'#2f7a4a',ground:'#3f9a4a',marks:['tailfin','hatch','statue']},
 snow:{name:'Overlook Winter Classic',sub:'all golf and no play',source:'The Shining',amp:9,lakes:.75,ice:true,trees:['snowpine','snowpine2','snowpine','barespruce'],treeK:1.15,
  rough:'snow',wind:[1,8],sky:['#86a8cc','#e8f1fa'],far:'#c8d4e2',ground:'#dfe8f2',marks:['hotel','hedge','snowcat']},
 moon:{name:'Clavius Base Open',sub:'half the weight, twice the slice',source:'2001: A Space Odyssey',amp:7,lakes:0,craters:7,len:1.62,trees:['moonrock','moonrock2'],treeK:.3,env:{id:'moon',g:6,rho:.55},rate:1.35,fwK:1.25,greenK:1.2,
  rough:'dust',wind:[0,0],sky:['#04060c','#0a0e18'],far:'#5a5c62',ground:'#8a8c92',marks:['monolith','lander','dome']},
};
THEMES.desert.marks=['redshark','motel'];THEMES.park.marks=['clubhouse','halfway'];THEMES.lake.marks=['grandstand','clubhouse'];
const COURSES=[{id:'batcountry',theme:'desert',pars:[4,4,3,5,4,4,3,4,5]},{id:'bushwood',theme:'park',pars:[4,5,4,3,4,4,5,3,4]},{id:'waterbury',theme:'lake',pars:[4,3,5,4,4,3,4,5,4]},
 {id:'stmarks',theme:'links',pars:[4,4,5,3,4,4,3,5,4]},{id:'theisland',theme:'island',pars:[4,3,4,5,4,3,4,4,5]},{id:'overlook',theme:'snow',pars:[4,5,3,4,4,4,3,4,5]},{id:'clavius',theme:'moon',pars:[4,3,5,4,3,4,4,3,5]}];
// distance from p to a polyline: [dist, t along (m), side (+ = right of travel)]
function polyDist(pts,x,z){let best=1e9,along=0,acc=0,side=0;
 for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)||1;
  let t=((x-a.x)*dx+(z-a.z)*dz)/(L*L);t=Math.max(0,Math.min(1,t));const px=a.x+dx*t,pz=a.z+dz*t,d=Math.hypot(x-px,z-pz);
  if(d<best){best=d;along=acc+t*L;side=Math.sign((x-a.x)*dz-(z-a.z)*dx)*-1;}acc+=L;}
 return [best,along,side];}
const inEll=(e,x,z,grow=0)=>{const c=Math.cos(e.rot||0),s=Math.sin(e.rot||0),dx=x-e.x,dz=z-e.z,u=(dx*c+dz*s)/(e.a+grow),v=(-dx*s+dz*c)/(e.b+grow);return u*u+v*v;};
const ellE=(e,x,z)=>inEll(e,x,z);
// a bunker's edge wobbles (three-lobed, never a plain ellipse): 1 on the edge, < 1 inside
const bunkE=(b,x,z)=>{const c=Math.cos(b.rot||0),s=Math.sin(b.rot||0),dx=x-b.x,dz=z-b.z,u=(dx*c+dz*s)/b.a,v=(-dx*s+dz*c)/b.b,th=Math.atan2(v,u),R=1+.15*Math.sin(3*th+b.x*1.7)+.1*Math.sin(2*th+b.z*2.3)+.05*Math.sin(5*th+b.x);return (u*u+v*v)/(R*R);};
function buildHole(courseId,n,par,theme,opt={}){const T=THEMES[theme],KL=T.len||1,rx=rng(courseId+n+'extra'),range=!!opt.range,r=rng(courseId+':'+n+':'+par),N=noise2(courseId+n),N2=noise2(courseId+n+'b');
 // length and shape
 const L=range?opt.range:(par===3?(140+r()*55):par===4?(305+r()*95):(455+r()*60))*KL;
 const pts=[{x:0,z:0}];let dir=(r()-.5)*.25,x=0,z=0;
 const bends=par===3||range?[]:par===4?[.52+r()*.12]:[.36+r()*.08,.66+r()*.08];
 if(range)dir=0;let last=0;for(const b of [...bends,1]){const seg=(b-last)*L;x+=Math.sin(dir)*seg;z+=Math.cos(dir)*seg;pts.push({x,z});last=b;dir+=(r()-.5)*(par===5?.9:.8);}
 const cup0=pts[pts.length-1];
 // green: an ellipse round the end, the cup somewhere on it
 const endDir=Math.atan2(cup0.x-pts[pts.length-2].x,cup0.z-pts[pts.length-2].z);
 const green={x:cup0.x,z:cup0.z,a:(11+r()*5)*(T.greenK||1),b:(13+r()*6)*(T.greenK||1),rot:-endDir+(r()-.5)*.6};
 const cup={x:green.x+(r()-.5)*green.a*.9,z:green.z+(r()-.5)*green.b*.9};
 const tilt={x:(r()-.5)*.045,z:-.02-r()*.035,ox:green.x,oz:green.z};// greens tilt back to front (toward the tee) plus a side lean
 const breaks=[];for(let i=0;i<2;i++)breaks.push({x:green.x+(r()-.5)*green.a,z:green.z+(r()-.5)*green.b,h:(r()-.5)*.6,s:4+r()*4});
 // never steeper than a ball can stop on (the green's roll is .065): a putt past the hole must come to rest, so a steep green is flattened as a whole
 {let m=0;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const x=green.x+i/4*green.a,z=green.z+j/4*green.b;if(Math.hypot(i,j)>4.2)continue;let gx=tilt.x,gz=tilt.z;for(const b of breaks){const e=b.h*Math.exp(-((x-b.x)**2+(z-b.z)**2)/(b.s*b.s))*-2/(b.s*b.s);gx+=e*(x-b.x);gz+=e*(z-b.z);}m=Math.max(m,Math.hypot(gx,gz));}const k=Math.min(1,.05/m);tilt.x*=k;tilt.z*=k;for(const b of breaks)b.h*=k;}
 // fairway width along the hole, where it starts
 const fwStart=par===3?L+1:55+r()*35,fwW=range?()=>opt.wide||24:t=>(14+5*Math.sin(t/37+n)+4*Math.sin(t/13))*(T.fwK||1);
 // bunkers: by the landing zone and round the green
 const bunkers=[];const at=(t,off)=>{let acc=0;for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],dl=Math.hypot(b.x-a.x,b.z-a.z);if(acc+dl>=t||i===pts.length-2){const f=Math.min(1,(t-acc)/dl),d=Math.atan2(b.x-a.x,b.z-a.z);return {x:a.x+(b.x-a.x)*f-Math.cos(d)*off,z:a.z+(b.z-a.z)*f+Math.sin(d)*off,d};}acc+=dl;}return {x:0,z:0,d:0};};
 if(par>3){const land=Math.min(L-90,215+r()*40);for(let i=0;i<1+(r()<.6);i++){const side=r()<.5?-1:1,p=at(land+(r()-.5)*40,side*(fwW(land)+4+r()*6));bunkers.push({x:p.x,z:p.z,a:5+r()*5,b:9+r()*7,rot:-p.d+(r()-.5)*.5});}}
 const gb=2+(r()<.5);for(let i=0;i<gb;i++){const ang=r()*Math.PI*2,rad=Math.max(green.a,green.b)+4+r()*3;bunkers.push({x:green.x+Math.cos(ang)*rad,z:green.z+Math.sin(ang)*rad,a:3.5+r()*3,b:6+r()*4,rot:ang});}
 if(range)bunkers.length=0;
 // water: a lake in play on some holes (in front of par-3 greens, beside the fairway, or across it on par 5s)
 const lakes=[];if(r()<T.lakes){const kind=par===3?'front':par===5&&r()<.5?'cross':'side';
  if(kind==='front'){const p=at(L-green.b-16,0);lakes.push({x:p.x,z:p.z,a:22+r()*8,b:9+r()*5,rot:-p.d+Math.PI/2*0});}
  else if(kind==='cross'){const p=at(L*.62,0);lakes.push({x:p.x,z:p.z,a:30,b:12+r()*6,rot:-p.d+Math.PI/2});}
  else{const t=L*(.45+r()*.3),side=r()<.5?-1:1,p=at(t,side*(fwW(t)+16));lakes.push({x:p.x,z:p.z,a:13+r()*8,b:30+r()*20,rot:-p.d});}}
 if(range)lakes.length=0;
 // pot bunkers: small, round and deep, dotted down both sides of a links fairway
 if(T.pots&&!range)for(let i=0;i<T.pots-(par===3?3:0);i++){const q=par===3?L*(.7+rx()*.2):Math.max(150,L*(.3+rx()*.62)),p=at(q,(rx()<.5?-1:1)*(fwW(q)*(.55+rx()*.75))),a=1.9+rx()*1.2;if(Math.hypot(p.x-green.x,p.z-green.z)<Math.max(green.a,green.b)+5||bunkers.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<b.a+b.b))continue;bunkers.push({x:p.x,z:p.z,a,b:a*(1+rx()*.3),rot:rx()*3,pot:1.15});}
 // craters: wide bowls with a raised rim, on and off the fairway
 if(T.craters&&!range)for(let i=0;i<T.craters-(par===3?3:0);i++){const q=L*(.18+rx()*.74),p=at(q,(rx()<.5?-1:1)*(rx()<.35?rx()*10:fwW(q)+2+rx()*26)),a=4+rx()*rx()*11;if(Math.hypot(p.x-green.x,p.z-green.z)<Math.max(green.a,green.b)+a+4||Math.hypot(p.x,p.z)<30+a||bunkers.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<b.a+b.b))continue;bunkers.push({x:p.x,z:p.z,a,b:a*(.9+rx()*.25),rot:rx()*3,pot:.55+a*.09,crater:true});}
 // the sea down one side: a huge oval whose edge runs along the hole, so the shore is the lake shore
 if((T.sea||T.seaSide)&&!range&&rx()<(T.sea||T.seaSide)){const mid=at(L*.5,0),side=rx()<.5?-1:1,off=par===3?34:40,e0=pts[0],e1=cup0,d=Math.atan2(e1.x-e0.x,e1.z-e0.z),A0=240;let far0=0;for(let q=0;q<=10;q++){const p=at(L*q/10,0),v=(-(p.x-mid.x)*Math.cos(d)+(p.z-mid.z)*Math.sin(d))*side;far0=Math.max(far0,v);}const o=side*(off+far0+A0);lakes.push({x:mid.x-Math.cos(d)*o,z:mid.z+Math.sin(d)*o,a:A0,b:Math.max(420,L*1.5),rot:-d,sea:true});}
 // terrain
 const amp=range?1.6:T.amp;const fall=(r()-.5)*(range?0:.03);
 const dn=T.dunes&&!range?(x,z)=>{const [d,t]=polyDist(pts,x,z),k=Math.max(0,Math.min(1,(d-fwW(t)-3)/16))*Math.max(0,Math.min(1,(Math.hypot(x-green.x,z-green.z)-green.b-4)/14))*Math.max(0,Math.min(1,(Math.hypot(x,z)-12)/16));if(k<=0)return 0;const q=1-Math.abs(N2(x/26,z/26));return T.dunes*k*k*(3-2*k)*(q*q*.8+.2*(N(x/11,z/11)+1));}:null;
 function baseH(x,z){return amp*(N(x/90,z/90)*.75+N2(x/35,z/35)*.25)+fall*z+(dn?dn(x,z):0);}
 const teeH=baseH(0,0)+.6;
 const greenH=baseH(green.x,green.z)+.3;
 function height(x,z){let h=baseH(x,z);
  // tee pad
  const td=Math.max(Math.abs(x)-5,Math.abs(z)-7);if(td<6){const k=td<=0?1:1-td/6,kk=k*k*(3-2*k);h=h*(1-kk)+teeH*kk;}
  // green: replace with a tilted plane + breaks, blended out over 8 m
  const ge=inEll(green,x,z,0);if(ge<2.2){const gp=greenH+tilt.x*(x-green.x)+tilt.z*(z-green.z)+breaks.reduce((s,b)=>s+b.h*Math.exp(-((x-b.x)**2+(z-b.z)**2)/(b.s*b.s)),0);
   const k=ge<=1?1:Math.max(0,1-(Math.sqrt(ge)-1)/(Math.sqrt(2.2)-1));const kk=k*k*(3-2*k);h=h*(1-kk)+gp*kk;}
  for(const b of bunkers){if(Math.abs(x-b.x)+Math.abs(z-b.z)>(b.a+b.b)*2.2)continue;const e=bunkE(b,x,z);if(e<1){const k=Math.min(1,(1-e)/(b.pot&&!b.crater?.3:b.crater?.8:.42));h-=(b.pot||.72)*k*k*(3-2*k);}else if(e<2){const k=1-Math.abs(e-1.3)/.7;if(k>0)h+=(b.crater?.12+b.a*.045:.16)*k*k*(3-2*k)*Math.min(1,(e-1)/.12);}}
  // lakes: a bed below the water line, and a bank that eases back up to the land over 10 m
  for(const l of lakes){const d=Math.hypot(x-l.x,z-l.z);if(d>Math.max(l.a,l.b)+12)continue;const e=inEll(l,x,z),sd=e<.001?Math.min(l.a,l.b):d*(1/Math.sqrt(e)-1),wl=lakeLevel(l);
   let k=sd>=0?1:sd<=-10?0:1+sd/10;k=k*k*(3-2*k);if(ge<1.7)k*=Math.max(0,Math.min(1,(ge-1.02)/.68));if(k>0)h=h*(1-k)+(sd>=0?T.ice?wl+.02:wl+.04-Math.min(1.5,sd*.4):wl+.04-sd*.05)*k;}
  return h;}
 const lvl=new Map();function lakeLevel(l){if(!lvl.has(l))lvl.set(l,l.sea?Math.min(teeH,greenH,...pts.map(p=>baseH(p.x,p.z)))-(T.sea?3.2:2.2):baseH(l.x,l.z)-1.2);return lvl.get(l);}
 function normal(x,z){const e=.35,hx=(height(x+e,z)-height(x-e,z))/(2*e),hz=(height(x,z+e)-height(x,z-e))/(2*e),n=Math.hypot(hx,1,hz);return [-hx/n,1/n,-hz/n];}
 const half=range?60:95,wild=T.rough!=='rough';
 function lie(x,z){const ge=inEll(green,x,z);if(ge<=1)return 'green';if(inEll(green,x,z,2.2)<=1)return 'fringe';
  for(const l of lakes)if(inEll(l,x,z)<=1)return T.ice?'ice':'water';
  for(const b of bunkers)if(bunkE(b,x,z)<=1)return 'sand';
  if(Math.abs(x)<=5.5&&z>=-7.5&&z<=7.5)return 'tee';
  const [d,t]=polyDist(pts,x,z);if(d>half||z<-30)return 'ob';
  if(t>=fwStart&&d<=fwW(t))return 'fair';
  if(d<=fwW(t)+(t>=fwStart?7:12)&&t>fwStart-25)return wild&&d>fwW(t)+3?T.rough:'rough';
  if(wild)return T.rough;
  return d<fwW(t)+26?'rough':'deep';}
 // trees: groups in the rough, kept off the fairway, greens, tee, water and the line from tee to green
 const trees=[];const kinds=T.trees;const tries=range?0:Math.round((par*30)*T.treeK);
 for(let i=0;i<tries;i++){const t=r()*L,side=r()<.5?-1:1,off=fwW(t)+16+r()*60,p=at(t,side*off);const ln=lie(p.x,p.z);
  if(ln==='water'||ln==='ice'||ln==='green'||ln==='fringe'||ln==='sand'||ln==='tee'||ln==='fair'||ln==='ob')continue;if(Math.hypot(p.x-green.x,p.z-green.z)<Math.max(green.a,green.b)+8)continue;
  const kind=kinds[Math.floor(r()*kinds.length)],big=.75+r()*.6,cac=kind.startsWith('cactus');
  const low=LOW[kind];if(low){const h=low[0]*(.7+r()*.7);trees.push({x:p.x,z:p.z,kind,r:h*low[1],h:h*low[2],cr:h*low[3],ch:h*.5,sh:h,y:height(p.x,p.z)});continue;}
  const h=cac?(3+r()*3)*big:kind==='joshua'?6*big:(9+r()*8)*big;
  trees.push({x:p.x,z:p.z,kind,r:cac?.35:.45*big,h:cac?h:h*.45,cr:cac?.9*big:kind==='pine'||kind==='pine2'?2.4*big:3.6*big,ch:cac?h*.6:h*.68,sh:h,y:height(p.x,p.z)});}
 // a few trees guarding the dogleg corner (in play)
 if(par>3&&bends.length&&!range){for(let i=0;i<3;i++){const p=at(bends[0]*L+(r()-.5)*20,(r()<.5?-1:1)*(fwW(bends[0]*L)+5+r()*4));const ln=lie(p.x,p.z);if(ln!=='rough'&&ln!==T.rough&&ln!=='waste'&&ln!=='deep')continue;const kind=kinds[Math.floor(r()*kinds.length)];const h=10+r()*5;if(LOW[kind])continue;trees.push({x:p.x,z:p.z,kind,r:.5,h:h*.45,cr:3.4,ch:h*.68,sh:h,y:height(p.x,p.z)});}}
 // a landmark behind the green or beside the fairway (looks only)
 const marks=[];if(T.marks&&!opt.range){const k=T.marks[(n-1)%T.marks.length],q=n%2?L+58+rx()*18:L*(.5+rx()*.2),sd=rx()<.5?-1:1,p=at(q,0),dv=at(L*.98,0).d,o=n%2?sd*(rx()*18):sd*(66+rx()*10);let mx=n%2?cup0.x+Math.sin(dv)*(q-L)-Math.cos(dv)*o:p.x-Math.cos(p.d)*o,mz=n%2?cup0.z+Math.cos(dv)*(q-L)+Math.sin(dv)*o:p.z+Math.sin(p.d)*o;if(lie(mx,mz)==='water'){mx+=Math.cos(dv)*o*2;mz-=Math.sin(dv)*o*2;}if(lie(mx,mz)!=='water'){marks.push({k,x:mx,z:mz,y:height(mx,mz)});for(let i=trees.length-1;i>=0;i--)if(Math.hypot(trees[i].x-mx,trees[i].z-mz)<14)trees.splice(i,1);}}
 const len=Math.round(polyLen(pts)/YD);
 const bx=pts.map(p=>p.x),bz=pts.map(p=>p.z);
 return {course:courseId,n,par,theme,range,env:T.env||null,marks,yards:len,pts,green,cup,tee:{x:0,z:0},bunkers,lakes,trees,height,normal,lie,
  waterY:l=>lakeLevel(l),out:(x,z)=>lie(x,z)==='ob',bounds:{x0:Math.min(...bx)-half-10,x1:Math.max(...bx)+half+10,z0:-40,z1:Math.max(...bz)+40},fwStart,fwW,tilt};}
// low things that grow (or lie) about: [height m, trunk r, trunk h, canopy r] as fractions of the height
var LOW={gorse:[2.4,.3,.6,.75],thornbush:[4.2,.08,.4,.55],banana:[4.6,.06,.5,.5],moonrock:[3.2,.55,.85,.62],moonrock2:[5,.45,.85,.55]};
function polyLen(p){let s=0;for(let i=0;i+1<p.length;i++)s+=Math.hypot(p[i+1].x-p[i].x,p[i+1].z-p[i].z);return s;}
const cache=new Map();
function getCourse(id){if(cache.has(id))return cache.get(id);const c=COURSES.find(q=>q.id===id)||COURSES[0],T=THEMES[c.theme];
 const holes=c.pars.map((par,i)=>buildHole(c.id,i+1,par,c.theme));const out={id:c.id,theme:c.theme,...T,holes,par:c.pars.reduce((a,b)=>a+b,0)};cache.set(id,out);return out;}
// the driving range / long drive field: dead straight, `len` metres, fairway `wide` metres each side
function rangeHole(courseId,len=430,wide=24,seed=0){const c=COURSES.find(q=>q.id===courseId)||COURSES[0],T=THEMES[c.theme];const h=buildHole(c.id,90+seed,4,c.theme,{range:len*(T.len||1),wide});return h;}
// wind for a hole on a given seed (both phones agree)
function windFor(theme,seed,n){const T=THEMES[theme],r=rng(seed+':wind:'+n),mph=T.wind[0]+r()*(T.wind[1]-T.wind[0]),a=r()*Math.PI*2,ms=mph*.447;return {x:Math.sin(a)*ms,z:Math.cos(a)*ms,mph:Math.round(mph),a};}
Object.assign(exports,{YD,THEMES,COURSES,getCourse,buildHole,rangeHole,LOW,windFor,polyDist,inEll,ellE,bunkE,rng});
