// TRAITORS' KEEP: the people in the castle, as plain data (Node-testable, the same on both phones: every bit of luck comes from
// st.rng, and private talks only READ the state: what a player does in private comes back as a list of acts that both phones apply).
// Roles: L (loyal) / T (traitor). S[i][j] = how much i suspects j (0..1). What makes it move: how people voted when the truth
// comes out, who the murdered had been pointing at, alibis that don't fit, clues (true or planted), missions that went wrong and talk.
const rnd=st=>{let t=st.rng=(st.rng+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
const hash=(...a)=>{let h=2166136261;for(const c of a.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ROOMS=['library','kitchen','games','chapel','garden','cellar'];
const MODES={full:{n:14,t:3,eps:6,talks:3,end:5,mission:1},quick:{n:8,t:2,eps:3,talks:2,end:3,mission:1}};
// humans = [{id,name}] in seat order (1 or 2 of them), cast = [{id,name}] for the rest
function create({seed=1,mode='full',humans,cast,want=null}){const M=MODES[mode],st={rng:seed|0,seed:seed|0,mode,ep:1,pot:0,P:[],S:[],log:[],votes:[],heat:[],places:null,phase:'start',clues:[],planted:[],accused:[],out:[],twist:{},over:null};
 const list=[...humans.map((h,k)=>({...h,human:k})),...cast.slice(0,M.n-humans.length).map(c=>({...c,human:-1}))];
 st.P=list.map((c,i)=>({i,id:c.id,name:c.name,human:c.human,role:'L',alive:true,out:'',ep:0,shield:false,grudge:-1,ally:-1,seen:{},t:{bold:rnd(st),sharp:rnd(st),warm:rnd(st),calm:rnd(st)}}));
 st.S=st.P.map((p,i)=>st.P.map((q,j)=>i===j?0:cl(.26+rnd(st)*.14)));
 // three (two) hands on shoulders. want: 'T'/'L' for player 1's wish in a game for one
 const T=[];const hs=st.P.filter(p=>p.human>=0);if(want==='T')T.push(0);const pool=st.P.map(p=>p.i).filter(i=>!(want&&i===0));
 // a player on this phone is a traitor about two times in five
 for(const h of hs)if(!T.includes(h.i)&&!(want&&h.i===0)&&T.length<M.t-(mode==='quick'?0:0)&&rnd(st)<.42)T.push(h.i);
 while(T.length<M.t){const p=pool[Math.floor(rnd(st)*pool.length)];if(!T.includes(p)&&st.P[p].human<0)T.push(p);}
 for(const i of T)st.P[i].role='T';st.first=T.slice();return st;}
const alive=st=>st.P.filter(p=>p.alive),loyals=st=>alive(st).filter(p=>p.role==='L'),traitors=st=>alive(st).filter(p=>p.role==='T');
const bump=(st,i,j,d)=>{if(i===j||!st.P[i])return;const p=st.P[i];if(p.ally===j)d*=d>0?.55:1.2;st.S[i][j]=cl(st.S[i][j]+d*(.7+.6*p.t.sharp),.02,.98);};
const bumpAll=(st,j,d,ok=()=>true)=>{for(const p of alive(st))if(p.i!==j&&ok(p))bump(st,p.i,j,d*(.6+.8*rnd(st)));};
// public opinion of j among the living
const heat=(st,j)=>{const L=alive(st).filter(p=>p.i!==j&&!(p.role==='T'&&st.P[j].role==='T'));return L.length?L.reduce((a,p)=>a+st.S[p.i][j],0)/L.length:0;};
// ---- the evening before: where everybody really was; the traitors slip off to the tower and must make something up
// nobody wants to go home on the first evening: guests are slower to blame a player early on
const grace=(st,j)=>st.P[j].human<0?0:st.ep<=1?.15:st.ep===2?.06:0;
function settleNight(st){const L=alive(st),pl={},g={};const Ts=L.filter(p=>p.role==='T').map(p=>p.i),rooms=ROOMS.map(r=>[rnd(st),r]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),nR=Math.max(2,Math.min(5,Math.round(L.length/3)));
 for(const p of L)if(p.role==='L'){const r=rooms[Math.floor(rnd(st)*nR)];pl[p.i]={room:r,lie:false};}
 const free=rooms.slice(nR);const pact=Ts.length>1&&rnd(st)<.45,pr=free[0]||rooms[0];
 for(const i of Ts){if(pact)pl[i]={room:pr,lie:true,with:Ts.filter(k=>k!==i)};else{const r=rooms[Math.floor(rnd(st)*nR)];const there=L.filter(p=>p.role==='L'&&pl[p.i].room===r).map(p=>p.i);pl[i]={room:r,lie:true,with:there.length?there.slice(0,2):[]};}}
 for(const p of L)if(p.role==='L'){pl[p.i].with=L.filter(q=>q.i!==p.i&&q.role==='L'&&pl[q.i].room===pl[p.i].room).map(q=>q.i);
  // honest people get it wrong too: now and then one forgets somebody
  if(pl[p.i].with.length>1&&rnd(st)<.12)pl[p.i].with=pl[p.i].with.slice(1);}
 st.places=pl;return pl;}
// ---- what somebody says when asked (pure: depends on the state, not on st.rng)
const H=(st,...a)=>hash(st.seed,st.ep,...a);
function suspectOf(st,i,asker=-1){const me=st.P[i],L=alive(st).filter(p=>p.i!==i&&p.i!==asker);if(!L.length)return -1;
 if(me.role==='T'){const c=L.filter(p=>p.role==='L').map(p=>[heat(st,p.i)+H(st,'sus',i,p.i)*.12+(p.human>=0?-.03:0),p.i]).sort((a,b)=>b[0]-a[0]);return c.length?c[0][1]:-1;}
 return L.map(p=>[st.S[i][p.i]-grace(st,p.i),p.i]).sort((a,b)=>b[0]-a[0])[0][1];}
function trustOf(st,i,asker=-1){const me=st.P[i],L=alive(st).filter(p=>p.i!==i&&p.i!==asker);if(!L.length)return -1;if(me.role==='T'){const T=L.filter(p=>p.role==='T');if(T.length&&H(st,'tr',i)<.4)return T[0].i;}
 return L.map(p=>[st.S[i][p.i],p.i]).sort((a,b)=>a[0]-b[0])[0][1];}
// a face gives something away: traitors flinch 6 times in 10 when asked straight out, nervous innocents 1 in 7
const flinch=(st,i,n=0)=>H(st,'fl',i,n)<(st.P[i].role==='T'?.72-.3*st.P[i].t.calm:.2-.12*st.P[i].t.calm);
// what turns up when somebody searches a room: {about, true/false (never shown), text key}
function search(st,room,k){const pl=st.planted.find(c=>c.room===room&&!c.found);if(pl)return {about:pl.about,key:'plant',kind:pl.kind||0};
 const h=H(st,'se',room,k),Ts=traitors(st),L=loyals(st);if(h<.24)return null;const real=H(st,'sr',room,k)<.6&&Ts.length;const c=real?Ts:L;return {about:c[Math.floor(H(st,'sw',room,k)*c.length)].i,key:'clue',kind:Math.floor(H(st,'sk',room,k)*6)};}
// ---- the acts of a player's free time, applied in order on both phones: ['talk',to] ['point',to,about] ['ally',to] ['clue',about] ['share',about] ['plant',room,about] ['late'] ['threat',to]
function applyActs(st,me,acts){const P=st.P[me];for(const a of acts||[]){const [k,x,y]=a;
  if(k==='talk')bump(st,x,me,-.03);
  else if(k==='point'){const w=1-st.S[x][me];if(st.P[x].role==='T'&&st.P[y].role==='T')bump(st,x,me,.12);else bump(st,x,y,.2*w*w+.04);P.pointed=y;}
  else if(k==='ally'){st.P[x].ally=me;bump(st,x,me,-.13*(.5+st.P[x].t.warm));}
  else if(k==='share'){bumpAll(st,x,.1);}
  else if(k==='plant')st.planted.push({room:x,about:y,kind:Math.floor(rnd(st)*6)});
  else if(k==='late'){if(rnd(st)<.4)bumpAll(st,me,.07);}}}
// what the others got up to meanwhile: they talk, and planted things get found
function gossip(st){for(const c of st.planted)if(!c.found){c.found=true;bumpAll(st,c.about,.15);}
 const L=alive(st);for(const p of L){if(p.human>=0)continue;const q=L[Math.floor(rnd(st)*L.length)];if(q.i===p.i||q.human>=0)continue;const about=suspectOf(st,p.i,q.i);if(about<0||about===q.i)continue;bump(st,q.i,about,.07*(1-st.S[q.i][p.i]));bump(st,q.i,p.i,-.015);
  // comparing alibis: a liar who names a room full of honest people gets caught by the sharp ones
  const pl=st.places;if(pl&&q.role==='L'&&p.role==='T'&&pl[p.i]&&pl[q.i]&&pl[p.i].room===pl[q.i].room&&rnd(st)<.3+.4*q.t.sharp){bump(st,q.i,p.i,.26);}}}
// ---- the mission: how well the others did (0..1), and who looked clumsy
function mission(st,you,sab=[]){const L=alive(st).filter(p=>p.human<0);let sum=0,worst=null,w=2;for(const p of L){let v=.45+.4*p.t.sharp+.25*(rnd(st)-.5);if(p.role==='T'&&rnd(st)<.35)v-=.35;v=cl(v,.05,1);sum+=v;if(v<w){w=v;worst=p;}}
 const team=L.length?sum/L.length:.5,yv=you.filter(v=>v!=null),y=yv.length?yv.reduce((a,b)=>a+b,0)/yv.length:team,q=cl(.35*team+.65*y);
 if(worst&&w<.42)bumpAll(st,worst.i,.08);you.forEach((v,k)=>{if(v!=null&&v<.25){const p=st.P.find(p=>p.human===k);if(p)bumpAll(st,p.i,.09);}});void sab;return {team,q,worst:w<.42&&worst?worst.i:-1};}
// ---- round table: who speaks up, against whom, why
function reasonFor(st,i,j){const V=st.votes,L=[];const q=st.P[j];
 for(const v of V.slice(-3)){const t=v.by[j];if(t!=null&&st.P[t]&&!st.P[t].alive&&v.out===t)L.push([st.P[t].role==='L'?.8:0,st.P[t].role==='L'?'votedLoyal':'',t]);else if(t!=null&&v.out>=0&&st.P[v.out].role==='T'&&t!==v.out)L.push([.75,'savedTraitor',v.out]);}
 const lm=st.log.filter(e=>e.k==='murder').slice(-1)[0];if(lm&&st.P[lm.i].pointed===j)L.push([.85,'victimKnew',lm.i]);if(q.quiet)L.push([.4,'quiet',j]);
 if(st.places&&st.places[i]&&st.places[j]&&st.places[i].room===st.places[j].room&&st.places[j].lie&&st.P[i].role==='L')L.push([1,'alibi',j]);
 L.push([.3,['gut','smile','nervous','helpful'][Math.floor(H(st,'re',i,j)*4)],j]);L.sort((a,b)=>b[0]-a[0]);return L.find(q=>q[1])||L[0];}
function speeches(st,n=3){const L=alive(st).filter(p=>p.human<0).map(p=>[p.t.bold+rnd(st)*.7,p.i]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(q=>q[1]),out=[];const said={};
 for(const i of L){let j=suspectOf(st,i);if(j<0)continue;// the loud ones pile on whoever was named already, if they half believe it
  for(const k of Object.keys(said))if(st.S[i][k]>st.S[i][j]-.1&&+k!==i&&!(st.P[i].role==='T'&&st.P[k].role==='T')){j=+k;break;}
  said[j]=1;const [,why,x]=reasonFor(st,i,j);out.push({i,j,why,x});}
 return out;}
function applySpeech(st,{i,j},power=.07){for(const p of alive(st))if(p.i!==i&&p.i!==j)bump(st,p.i,j,power*(1.1-st.S[p.i][i])*(st.P[p.i].role==='T'&&st.P[j].role==='T'?.2:1));st.accused.push(j);bump(st,j,i,.12);}
// a player's own speech: strength of the evidence 0..1
const humanSpeech=(st,i,j,ev)=>applySpeech(st,{i,j},.05+.2*ev);
// answering back: how = 'facts'|'heart'|'attack'|'joke', cool = 0..1 from the composure game
function defend(st,i,how,cool,target=-1){for(const p of alive(st)){if(p.i===i)continue;const fit=how==='facts'?p.t.sharp:how==='heart'?p.t.warm:how==='joke'?1-p.t.sharp:p.t.bold;bump(st,p.i,i,-(.03+.16*cool*(.35+fit)));if(cool<.25)bump(st,p.i,i,.06);if(how==='attack'&&target>=0)bump(st,p.i,target,.07*cool);}}
// votes: humans' votes given as {i:j}; returns {by:{i:j},order:[...],count,out|-1,tie:[...]}
function vote(st,human={},among=null){const L=alive(st),by={},cnt={};const ok=j=>st.P[j].alive&&(!among||among.includes(j));const ord=L.map(p=>[p.human>=0?2:p.t.bold*.6+rnd(st)*.8,p.i]).sort((a,b)=>b[0]-a[0]).map(q=>q[1]);
 const T=L.filter(p=>p.role==='T').map(p=>p.i),hot=L.filter(p=>ok(p.i)).map(p=>[heat(st,p.i),p.i]).sort((a,b)=>b[0]-a[0]);
 for(const i of ord){if(human[i]!=null&&ok(human[i])&&human[i]!==i){by[i]=human[i];continue;}const c=L.filter(p=>p.i!==i&&ok(p.i));if(!c.length)continue;let best=-1,bs=-1;
  for(const p of c){let v=st.S[i][p.i]+rnd(st)*.1+.035*(cnt[p.i]||0);if(st.accused.includes(p.i))v+=.04;if(st.P[i].role==='T'){v=heat(st,p.i)+rnd(st)*.08+.03*(cnt[p.i]||0);if(p.role==='T')v-=hot[0]&&hot[0][1]===p.i&&hot[0][0]-(hot[1]?hot[1][0]:0)>.09?-.02:.6;}v-=grace(st,p.i);if(v>bs){bs=v;best=p.i;}}
  by[i]=best;cnt[best]=(cnt[best]||0)+1;}
 const count={};for(const i of ord)if(by[i]!=null)count[by[i]]=(count[by[i]]||0)+1;const top=Math.max(0,...Object.values(count)),tie=Object.keys(count).filter(k=>count[k]===top).map(Number);
 return {by,order:ord,count,out:tie.length===1?tie[0]:-1,tie};}
// the truth comes out: everybody looks at who voted how. reveal=false in the endgame (nobody is told)
function banish(st,i,v,{reveal=true}={}){const X=st.P[i];X.alive=false;X.out='banished';X.ep=st.ep;st.out.push(i);st.log.push({k:'banish',i,ep:st.ep,role:X.role});if(v)st.votes.push({ep:st.ep,by:{...v.by},out:i});st.accused=[];if(!reveal)return;
 for(const p of alive(st)){const t=v&&v.by[p.i],lead=v&&v.order.slice(0,3).includes(p.i);if(X.role==='T'){if(t===i)bumpAll(st,p.i,lead?-.1:-.06);else bumpAll(st,p.i,.11);}else if(t===i)bumpAll(st,p.i,lead?.11:.04);else bumpAll(st,p.i,-.03);}}
// ---- night: who dies. humans among the traitors pick, the others go along or argue
function murderPick(st,choice=null){const L=loyals(st);if(!L.length)return -1;if(choice!=null&&choice>=0&&st.P[choice].alive&&st.P[choice].role==='L')return choice;
 const early=st.ep<=Math.ceil(MODES[st.mode].eps*.4);let best=-1,bs=-9;for(const p of L){const Ts=traitors(st),sus=Ts.reduce((a,t)=>a+st.S[p.i][t.i],0)/Math.max(1,Ts.length);let v=sus*1.1+p.t.sharp*.45-heat(st,p.i)*.9+rnd(st)*.35;if(p.human>=0)v-=early?9:.28;if(p.seen.murderSafe)v-=.2;if(v>bs){bs=v;best=p.i;}}return best;}
function murder(st,i){const X=st.P[i];if(X.shield){X.shield=false;st.log.push({k:'saved',i,ep:st.ep});return false;}X.alive=false;X.out='murdered';X.ep=st.ep;st.out.push(i);st.log.push({k:'murder',i,ep:st.ep});
 // who had the victim been pointing at?
 let j=X.pointed;if(j==null||!st.P[j].alive)j=X.human<0?suspectOf(st,i):-1;X.pointed=j;if(j>=0&&st.P[j]?.alive)bumpAll(st,j,.09);return true;}
// ---- one traitor left: a letter under a door. AI: most people take it
const canRecruit=st=>traitors(st).length===1&&alive(st).length>=(st.mode==='quick'?5:7)&&!st.twist.recruited;
function recruitPick(st,choice=null){if(choice!=null&&choice>=0)return choice;const L=loyals(st).map(p=>[(1-heat(st,p.i))+p.t.calm*.4+rnd(st)*.3+(p.human>=0?.12:0),p.i]).sort((a,b)=>b[0]-a[0]);return L.length?L[0][1]:-1;}
function recruit(st,i,yes){st.twist.recruited=true;st.log.push({k:yes?'recruit':'refuse',i,ep:st.ep});if(yes){st.P[i].role='T';st.P[i].turned=st.ep;}return yes;}
const recruitYes=(st,i)=>rnd(st)<.74;
// a new day: shields are spent after the night they were won for
function nextDay(st){st.ep++;for(const p of st.P)p.shield=false;st.planted=st.planted.filter(c=>!c.found);st.accused=[];}
// ---- the end: does an AI want to stop here?
function wantsEnd(st,i){const p=st.P[i];if(p.role==='T')return true;const w=Math.max(...alive(st).filter(q=>q.i!==i).map(q=>st.S[i][q.i]));return w<.5+.08*rnd(st);}
const isEnd=st=>alive(st).length<=MODES[st.mode].end||st.ep>=MODES[st.mode].eps;
function result(st){const L=alive(st),T=L.filter(p=>p.role==='T'),win=T.length?T:L.filter(p=>p.role==='L');st.over={side:T.length?'T':'L',win:win.map(p=>p.i),share:win.length?Math.round(st.pot/win.length):0};return st.over;}
// a whole season played by the computer (tests: balance)
function auto(st){const M=MODES[st.mode];settleNight(st);if(st.mode==='full'){murder(st,murderPick(st));nextDay(st);}let g=0;while(g++<20){gossip(st);const m=mission(st,[]);st.pot+=Math.round(m.q*12000);if(!loyals(st).length||!traitors(st).length&&0)break;
  for(const q of speeches(st))applySpeech(st,q);let v=vote(st);if(v.out<0)v=vote(st,{},v.tie);const o=v.out>=0?v.out:v.tie[Math.floor(rnd(st)*v.tie.length)];banish(st,o,v);
  if(isEnd(st))break;if(canRecruit(st)&&rnd(st)<.7){const r=recruitPick(st);if(!recruit(st,r,recruitYes(st,r)))murder(st,r);}else if(traitors(st).length)murder(st,murderPick(st));settleNight(st);nextDay(st);if(alive(st).length<=2)break;}
 while(alive(st).length>2){if(alive(st).every(p=>wantsEnd(st,p.i)))break;let v=vote(st);if(v.out<0)v=vote(st,{},v.tie);const o=v.out>=0?v.out:v.tie[0];banish(st,o,v,{reveal:false});}
 void M;return result(st);}
Object.assign(exports,{MODES,ROOMS,rnd,hash,H,create,alive,loyals,traitors,heat,settleNight,suspectOf,trustOf,flinch,search,applyActs,gossip,mission,reasonFor,speeches,applySpeech,humanSpeech,defend,vote,banish,murderPick,murder,canRecruit,recruitPick,recruit,recruitYes,nextDay,wantsEnd,isEnd,result,auto,bumpAll,bump});
