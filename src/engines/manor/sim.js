// MURDER AT SHAMB MANOR: the rules (clue-whodunit; R25). Six suspects, six weapons, nine rooms; one of each lies in the envelope, the
// other 18 cards are dealt to the detectives. Everything follows from the seed and the players' decisions, so two phones agree.
// Cards are numbers: 0-5 suspects, 6-11 weapons, 12-20 rooms. Owners: 0..n-1 the detectives, n = the envelope.
const ROOMS=[['kitchen','Kitchen'],['breakfast','Dining Room'],['garden','Glasshouse'],['library','Library'],['hall','Great Hall'],['games','Games Room'],['chapel','Chapel'],['cellar','Wine Cellar'],['tower','Tower']];
const SIZE=17,PASSAGE={0:8,8:0,2:6,6:2};
// ---- the plan of the house: 3x3 rooms of 5x5 squares with corridors between; doors open on the corridors
const room0=r=>[(r%3)*6,Math.floor(r/3)*6];
const DOORS=[];// {r, x,y = corridor square in front of the door, side}
{const add=(r,side,k)=>{const [X,Y]=room0(r);DOORS.push({r,side,k,x:side==='e'?X+5:side==='w'?X-1:X+k,y:side==='s'?Y+5:side==='n'?Y-1:Y+k});};
 add(0,'e',3);add(0,'s',2);add(1,'w',1);add(1,'e',3);add(1,'s',2);add(2,'w',2);add(2,'s',3);add(3,'n',3);add(3,'e',2);add(3,'s',1);add(4,'n',1);add(4,'w',3);add(4,'e',1);add(4,'s',3);add(5,'n',1);add(5,'w',3);add(5,'s',2);add(6,'n',3);add(6,'e',2);add(7,'n',1);add(7,'w',3);add(7,'e',2);add(8,'n',1);add(8,'w',1);}
const isHall=(x,y)=>x>=0&&y>=0&&x<SIZE&&y<SIZE&&(x===5||x===11||y===5||y===11);
const START=[[5,0],[11,16],[11,0],[5,16]];
// a place = {r} in a room or {x,y} in a corridor. reach(from,n) -> {rooms:{r:path}, squares:{'x,y':path}}; a path = corridor squares walked
function reach(from,n,taken=()=>false){const out={rooms:{},squares:{}},seen=new Map(),q=[];const push=(x,y,p)=>{const k=x+','+y;if(!isHall(x,y)||seen.has(k)||p.length>n)return;seen.set(k,p);q.push([x,y,p]);};
 if(from.r!=null)for(const d of DOORS)if(d.r===from.r)push(d.x,d.y,[[d.x,d.y]]);if(from.r==null)push(from.x,from.y,[]);
 while(q.length){const [x,y,p]=q.shift();if(p.length&&!taken(x,y))out.squares[x+','+y]=p;if(p.length<n)for(const d of DOORS)if(d.x===x&&d.y===y&&d.r!==from.r&&!out.rooms[d.r])out.rooms[d.r]=p;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])push(x+a,y+b,[...p,[x+a,y+b]]);}
 return out;}
const roomDist=(from,r)=>{if(from.r===r)return 0;const q=reach(from,40).rooms[r];return q?q.length+1:99;};
// ---- cards
const catOf=c=>c<6?0:c<12?1:2,CATS=[[0,6],[6,12],[12,21]];
function rng(seed){let a=seed|0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function create({seed,n,humans}){const st={seed,n,r:rng(seed),turn:0,round:1,out:Array(n).fill(false),pos:[],susp:[],weap:[],log:[],humans,over:null};const R=st.r;
 st.env=[Math.floor(R()*6),6+Math.floor(R()*6),12+Math.floor(R()*9)];const deck=[];for(let c=0;c<21;c++)if(!st.env.includes(c))deck.push([R(),c]);deck.sort((a,b)=>a[0]-b[0]);st.hands=Array.from({length:n},()=>[]);
 // the short hands go to the guests last, so the two players always hold the same number of cards
 deck.forEach(([,c],i)=>st.hands[i%n].push(c));st.hands.forEach(h=>h.sort((a,b)=>a-b));
 for(let i=0;i<n;i++)st.pos.push({x:START[i][0],y:START[i][1]});const rm=[...Array(9).keys()].map(r=>[R(),r]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);st.susp=rm.slice(0,6);st.weap=rm.slice(3,9);
 st.know=st.hands.map((h,i)=>makeKnow(n,st.hands.map(h=>h.length),i,h));st.auto=st.hands.map((h,i)=>makeKnow(n,st.hands.map(h=>h.length),i,h));return st;}
// ---- what somebody can work out: may[c] = a bit per possible owner; clauses = "o showed one of these"
function makeKnow(n,sizes,me,hand){const k={n,sizes,me,may:Array(21).fill((1<<(n+1))-1),clauses:[],seen:{}};for(let c=0;c<21;c++)k.may[c]=hand.includes(c)?1<<me:k.may[c]&~(1<<me);return k;}
const ONE=v=>v&&!(v&(v-1)),ownerOf=(k,c)=>ONE(k.may[c])?Math.log2(k.may[c]):-1,ENV=k=>1<<k.n;
function solve(k,deep=true){for(let g=0,ch=true;ch&&g<40;g++){ch=false;const put=(c,v)=>{if(v&&k.may[c]!==v){k.may[c]=v;ch=true;}};
  for(const [a,b] of CATS){const L=[];for(let c=a;c<b;c++){if(k.may[c]===ENV(k)){for(let d=a;d<b;d++)if(d!==c)put(d,k.may[d]&~ENV(k));}if(k.may[c]&ENV(k))L.push(c);}if(L.length===1)put(L[0],ENV(k));}
  if(!deep)continue;
  for(const q of k.clauses){if(q.c.some(c=>k.may[c]===1<<q.o))continue;const L=q.c.filter(c=>k.may[c]&(1<<q.o));if(L.length===1)put(L[0],1<<q.o);}
  for(let o=0;o<k.n;o++){const sure=[],maybe=[];for(let c=0;c<21;c++){if(k.may[c]===1<<o)sure.push(c);else if(k.may[c]&(1<<o))maybe.push(c);}if(sure.length===k.sizes[o])for(const c of maybe)put(c,k.may[c]&~(1<<o));else if(sure.length+maybe.length===k.sizes[o])for(const c of maybe)put(c,1<<o);}}
 return k;}
const solution=k=>CATS.map(([a,b])=>{for(let c=a;c<b;c++)if(k.may[c]===ENV(k))return c;return -1;}),openCount=k=>k.may.filter(v=>v&ENV(k)).length;
// ---- a suggestion goes round the table: who can't help, who shows a card (which one = a card that asker has already seen, else any)
function ask(st,i,s,w,r){const cs=[s,w,12+r],pass=[];let by=-1,card=-1;st.susp[s]=r;st.weap[w-6]=r;for(let q=1;q<st.n;q++){const o=(i+q)%st.n,have=cs.filter(c=>st.hands[o].includes(c));if(!have.length){pass.push(o);continue;}by=o;const old=have.filter(c=>st.know[i].seen[c]);card=(old.length?old:have)[Math.floor(st.r()*(old.length||have.length))];break;}
 for(const [arr,deep] of [[st.know,true],[st.auto,false]])arr.forEach((k,me)=>{for(const o of pass)for(const c of cs)if(o!==me)k.may[c]&=~(1<<o)|0;if(by>=0){if(me===i){k.may[card]=1<<by;k.seen[card]=1;}else if(me!==by)k.clauses.push({o:by,c:cs});}solve(k,deep);});
 const e={i,cs,pass,by,card,round:st.round};st.log.push(e);return e;}
// ---- the guests think: lvl 0..1 (how much of what they could work out they use)
const kOf=(st,i,lvl)=>lvl>.55?st.know[i]:st.auto[i];
function wantRoom(st,i,opts,lvl){const k=kOf(st,i,lvl);let best=null,bs=-1e9;for(const o of opts){const c=12+o.r,open=k.may[c]&ENV(k)?1:0,known=k.may[c]===ENV(k);const v=(known?.7:open?1:st.hands[i].includes(c)?.35:.1)-(o.d||0)*.02+st.r()*.3;if(v>bs){bs=v;best=o;}}return best;}
function pickAsk(st,i,r,lvl){const k=kOf(st,i,lvl),one=(a,b)=>{const L=[];for(let c=a;c<b;c++){const open=k.may[c]&ENV(k),mine=st.hands[i].includes(c);let v=st.r()*.5;if(open&&k.may[c]!==ENV(k)){let m=0;for(let o=0;o<st.n;o++)if(o!==i&&k.may[c]&(1<<o))m++;v+=1+m*.12;}else if(k.may[c]===ENV(k))v+=.7;else if(mine)v+=.45;L.push([v,c]);}L.sort((p,q)=>q[0]-p[0]);return L[0][1];};return [one(0,6),one(6,12),r];}
// sure enough to open the envelope?
function ready(st,i,lvl){const s=solution(kOf(st,i,lvl));return s.every(c=>c>=0)?s:null;}
// the best guess when the police are at the door
function guess(k,r){return CATS.map(([a,b])=>{let best=a,bs=-1;for(let c=a;c<b;c++){if(!(k.may[c]&ENV(k)))continue;let m=0;for(let o=0;o<=k.n;o++)if(k.may[c]&(1<<o))m++;const v=(k.may[c]===ENV(k)?9:3/m)+r()*.2;if(v>bs){bs=v;best=c;}}return best;});}
const right=(st,g)=>g.map((c,i)=>c===st.env[i]?1:0),accuse=(st,i,g)=>{const q=right(st,g),ok=q.every(Boolean);st.log.push({i,acc:g,ok,round:st.round});if(ok)st.over={by:i,how:'solved'};else{st.out[i]=true;}return ok;};
Object.assign(exports,{ROOMS,SIZE,PASSAGE,DOORS,START,room0,isHall,reach,roomDist,catOf,CATS,create,makeKnow,solve,solution,openCount,ownerOf,ENV,ask,wantRoom,pickAsk,ready,guess,right,accuse,rng});
