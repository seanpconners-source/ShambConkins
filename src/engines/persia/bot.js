// Plays The Fresh Prince of Persia by itself: a search over moves tried out in the real rules (sim.js), so a level that has a plan can be finished.
//   solve(LEVEL,{hp,sword,max}) -> {plan:[[name,...args]], won, tried}   driver(plan) -> input(w) for a live world (tests, st.auto)
// A move = a little controller: (w,m) -> {x,y,jump,act} each step, or null when it's finished.
const S=require('src/engines/persia/sim.js');
const {TW,TH,fy,cOf,rOf,tile,ledges}=S,DT=1/60,mid=c=>(c+.5)*TW,N=()=>({x:0,y:0,jump:false,act:false});
const ground=st=>['stand','ground','land','crouch'].includes(st);
function duelBot(w){const p=w.p,g=p.fight,o=N(),d=Math.abs(g.x-p.x),f=p.dir;if(g.st==='wind'&&g.t>.12&&d<1.75&&p.st!=='block'&&p.st!=='strike'){o.jump=true;return o;}if(g.st==='strike'&&p.st!=='strike'){o.jump=p.st!=='block';return o;}
 if((p.st==='guard'||p.st==='adv'||p.st==='ret'||p.st==='draw')&&d<1.55&&(p.rip>0||g.st==='hit'||g.st==='clash'||g.k==='K'||g.st!=='wind'&&w.t%1.3<.05)){o.act=true;return o;}if(d>1.5)o.x=f;return o;}
// walk or run to x on this floor, waiting for blades and stepping carefully over spikes
function goTo(w,m,X,{run=true,stop=true}={}){const p=w.p,o=N(),d=X-p.x,s=Math.sign(d);if(Math.abs(d)<.09&&stop){if(Math.abs(p.vx)<.3)return null;return o;}if(!stop&&d*(m.s0||=s)<=0)return null;const r=rOf(w,p.y+.1);let v=Math.abs(d)>.9||!stop?1:.4;if(!run)v=.4;
 for(let k=0;k<3;k++){const q=tile(w,cOf(p.x+s*(k*.55+.1)),r);if(q&&q.k==='^'&&q.f)v=.4;if(q&&q.k==='X'){const D=(mid(q.c)-p.x)*s;if(D>.28&&D<1.25){const ph=q.ph;if(!(ph<.35||ph>=.985)&&!m.go)return o;m.go=true;}else if(D<-.2)m.go=false;if(D>-.35&&D<=1.25)v=1;}}
 const n=tile(w,cOf(p.x+s*.7),r);if(!stop&&0)void n;o.x=s*v;return o;}
const MOVES={
 go:(w,m,x)=>goTo(w,m,x),
 // run-up, then jump at the edge (or at x)
 rj:(w,m,x,d)=>{const p=w.p;if(m.j){if(ground(p.st)&&m.t>m.j+.15||p.st==='hang')return null;return {...N(),x:p.st==='runJump'||p.st==='jump'?d:0};}const D=(x-p.x)*d;if(!m.b){const back=x-d*2.6;if(tile(w,cOf(p.x),rOf(w,p.y+.1))?.k==='~')m.b=true;else if((p.x-back)*d>.15&&D<2.4){const o=goTo(w,m.g||={},m.bk??=clampFloor(w,back));if(o)return o;}m.b=true;}if(D<=.12){m.j=m.t;return {...N(),x:d,jump:true};}return {...N(),x:d};},
 sj:(w,m,x,d)=>{const p=w.p;if(m.j){if(ground(p.st)&&m.t>m.j+.15||p.st==='hang')return null;return {...N(),x:p.st==='jump'?d:0};}const o=goTo(w,m.g||={},x-d*.1);if(o)return o;if(Math.abs(p.vx)>.2)return N();m.j=m.t;return {...N(),x:d*.5,jump:true};},
 up:(w,m,x)=>{const p=w.p;if(p.st==='hang')return {...N(),y:m.t%.4<.2?-1:0};if(m.u&&ground(p.st)&&p.st!=='land'||m.u&&p.st==='fall')return m.t>m.u+.6?null:N();if(!m.u){const o=goTo(w,m.g||={},x);if(o)return o;m.u=m.t;return {...N(),jump:true};}return N();},
 dn:(w,m,x)=>{const p=w.p;if(p.st==='hang'||p.st==='climbDown'){m.h=true;return {...N(),y:p.st==='hang'?1:0};}if(m.h){return ground(p.st)?null:N();}const o=goTo(w,m.g||={},x);if(o&&!m.k)return o;m.k=true;if(m.t>9)return null;return {...N(),y:1};},
 off:(w,m,d)=>{const p=w.p;if(p.st==='fall')m.f=true;if(m.f)return ground(p.st)?null:{...N(),x:0};return {...N(),x:d*(m.t<0?.4:1)};},
 take:(w,m,x)=>{const o=goTo(w,m.g||={},x);if(m.a)return ground(w.p.st)?null:N();if(o)return o;m.a=true;return {...N(),act:true};},
 hang:(w,m)=>{const p=w.p;if(ground(p.st))return m.t>.3?null:N();return {...N(),y:p.st==='hang'&&m.t%.4<.2?-1:0};},
 wait:(w,m,s)=>m.t<s?N():null,
 fight:(w,m)=>{if(!w.p.fight){if(m.f)return null;const g=near(w);if(!g||m.t>9)return null;return {...N(),x:Math.sign(g.x-w.p.x)*.9};}m.f=true;return duelBot(w);},
 exit:(w,m,x)=>{if(w.p.st==='exit')return N();const o=goTo(w,m.g||={},x);if(o)return o;return {...N(),y:m.t%.3<.15?-1:0};}};
const near=w=>{const p=w.p;let b=null,bd=12;for(const g of w.guards)if(!['dead','gone','bones'].includes(g.st)&&Math.abs(g.y-p.y)<.6){const d=Math.abs(g.x-p.x);if(d<bd){bd=d;b=g;}}return b;};
const clampFloor=(w,X)=>{const p=w.p,r=rOf(w,p.y+.1),s=Math.sign(X-p.x);let x=p.x;while((X-x)*s>0){const q=tile(w,cOf(x+s*.4),r);if(!q||!q.f||q.s||q.k==='^'||w.gates.some(g=>g.r===r&&g.open<.7&&g.c===cOf(x+s*.4)))break;x+=s*.1;}return x;};
function runMove(w,mv,{limit=11}={}){const m={t:0},[n,...a]=mv;let last=0;for(;;){const f=w.p.fight&&n!=='fight'&&n!=='exit';let o=f?duelBot(w):MOVES[n](w,m,...a);if(!o)return true;S.step(w,o,DT);if(!f)m.t+=DT;last+=DT;if(w.over)return w.over.won;if(m.t>limit||last>45)return false;}}
const copy=o=>{if(o===null||typeof o!=='object')return o;if(Array.isArray(o))return o.map(copy);const r={};for(const k in o)r[k]=copy(o[k]);return r;};
function clone(w){const L=w.L,f=w.p.fight,fi=f?w.guards.indexOf(f):-1,o={...w,L:null,T:w.T.map(R=>R.map(q=>({...q,fall:q.fall?{...q.fall}:null}))),guards:w.guards.map(g=>({...g})),p:{...w.p,ledge:w.p.ledge?{...w.p.ledge}:null,target:null,near:null},ev:[],_l:null,start:w.start};o.L=L;for(const k of ['plates','gates','doors'])o[k]=w[k].map(q=>o.T[q.r][q.c]);o.p.fight=fi>=0?o.guards[fi]:null;let sd=(w.sd=(w.sd||7)*16807%2147483647);o.sd=sd;o.rand=()=>{sd=sd*16807%2147483647;o.sd=sd;return sd/2147483647;};return o;}
const key=w=>{const p=w.p,r=rOf(w,p.y+.1);let it='',fl=0;for(const R of w.T)for(const q of R){if(q.item)it+=q.c+','+q.r+';';if(q.k==='~'&&!q.f)fl+=q.c*31+q.r*977;}return [Math.round(p.x/.7),r,p.hp,p.sword?1:0,w.gates.map(g=>g.open>.8?2:g.open>.62?1:0).join(''),w.doors.map(d=>d.want||0).join(''),it,fl,w.guards.map(g=>g.st==='dead'||g.st==='gone'?0:1).join(''),p.float>0?1:0].join('|');};
function options(w){const p=w.p,r=rOf(w,p.y+.1),O=[];if(p.st==='hang')return [['hang'],['dn',p.x]];const c=cOf(p.x);let a=c,b=c;if(!tile(w,c,r))return O;const ok=k=>{const q=tile(w,k,r);return q&&q.f&&!q.s;},gate=k=>w.gates.some(g=>g.r===r&&g.c===k&&g.open<.75);while(ok(a-1)&&!gate(a-1))a--;while(ok(b+1)&&!gate(b+1))b++;
 const foe=near(w);if(foe&&p.sword&&foe.x>(a-1)*TW&&foe.x<(b+2)*TW)O.push(['fight']);
 for(let k=a;k<=b;k++){const q=tile(w,k,r);if('hHfS'.includes(q.item||'?')&&q.item)O.push([q.item==='h'&&p.hp>=p.max?'go':'take',mid(k)]);if('oe~'.includes(q.k))O.push(['go',mid(k)]);if(q.k==='d'&&q.open>0)O.push(['exit',mid(k)]);if(q.item==='*')O.push(['go',mid(k)]);}
 for(const [d,k] of [[1,b],[-1,a]]){const e=d>0?(k+1)*TW:k*TW,n=tile(w,k+d,r);if(n&&!n.f&&!n.s){O.push(['rj',e,d],['sj',e,d],['dn',e-d*.12]);}O.push(['go',e-d*.35]);}
 for(const e of ledges(w))if(e.r===r-1){for(const X of [e.x-e.dir*.25,e.x+e.dir*.3]){const k=cOf(X);if(k>=a&&k<=b){O.push(['up',X]);break;}}}
 for(let k=a+1;k<b;k++)if('^c'.includes(tile(w,k,r).k)){O.push(['rj',k*TW-.1,1],['rj',(k+1)*TW+.1,-1]);}
 if(w.gates.some(g=>g.want===1||g.open>0&&g.open<1)||tile(w,c,r).k==='~')O.push(['wait',.8]);return O;}
const heur=w=>{const p=w.p;let h=0;for(const d of w.doors)h+=d.want?0:40;const D=w.doors[0],T=D&&D.want?D:w.plates.find(q=>q.k==='e')||D;if(T)h+=Math.abs(p.x/TW-T.c)*.6+Math.abs((w.H-1-p.y/TH)-T.r)*4;return h-(p.sword?25:0)-p.hp*3-(p.max)*2;};
function solve(L,o={}){let q;for(const k of [1,0]){q=search(L,{...o,k});if(q.won)break;}return q;}
function search(L,{hp=3,sword=false,max=2500,want=null,k:HK=1}={}){const w0=S.make(L,{hp,sword,seed:5});for(let i=0;i<20;i++)S.step(w0,N(),DT);const Q=[{w:w0,plan:[],g:0,f:0}],seen=new Set([key(w0)]);let tried=0,best=null;const been=new Map(),place=w=>{const r=rOf(w,w.p.y+.1);let a=cOf(w.p.x);while(tile(w,a-1,r)?.f)a--;return r+':'+a+':'+w.doors.map(d=>d.want||0)+(w.p.sword?'s':'');};
 while(Q.length&&tried<max){let bi=0;// k 0: go where it has been least
  const val=q=>HK?q.f:(been.get(q.at??=place(q.w))||0)*2+q.g*.35;for(let i=1,b=val(Q[0]);i<Q.length;i++){const v=val(Q[i]);if(v<b){b=v;bi=i;}}const n=Q.splice(bi,1)[0];been.set(n.at??=place(n.w),(been.get(n.at)||0)+1);for(const mv of options(n.w)){tried++;const w=clone(n.w);const ok=runMove(w,mv);if(w.over){if(w.over.won&&(!want||want(w)))return {won:true,plan:[...n.plan,mv],tried,hp:w.p.hp,max:w.p.max,t:w.t,sword:w.p.sword};continue;}if(!ok)continue;const k=key(w);if(seen.has(k))continue;seen.add(k);const g=n.g+1,o={w,plan:[...n.plan,mv],g,f:g*.9+heur(w)*HK};if(!best||o.f<best.f)best=o;Q.push(o);}}
 return {won:false,tried,plan:best?.plan,at:best&&[cOf(best.w.p.x),rOf(best.w,best.w.p.y+.1),best.w.p.st,best.w.p.hp],seen:seen.size};}
// the same moves on a live world
function driver(plan){let i=0,m={t:0};return w=>{for(let n=0;n<4&&i<plan.length;n++){const [k,...a]=plan[i],f=w.p.fight&&k!=='fight'&&k!=='exit';const o=f?duelBot(w):MOVES[k](w,m,...a);if(o){if(!f)m.t+=DT;return o;}i++;m={t:0};}return w.p.fight?duelBot(w):N();};}
Object.assign(exports,{solve,driver,runMove,clone,MOVES,options,duelBot});
