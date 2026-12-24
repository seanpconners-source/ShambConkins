// Egyptian Rat Screw's rules (ROADMAP H24) as a pure function of time: simulate(spec, slaps, T) replays the whole game up to T
// seconds. The cards flip themselves on a beat that keeps getting faster; the only thing people do is slap, so a game is fully
// described by the shuffled deck and the list of slaps {p,t}. Online each phone stamps its own slaps and both replay the same
// list: whoever was really first wins the pile, whatever the network did (engines/ratScrewGame.js).
// Cards are 0..51 (suit = c/13|0, rank = c%13+1). A pile's last element is the top card; burned cards go underneath.
const rank=c=>c%13+1,TRIES={11:1,12:2,13:3,1:4},FACE={11:'JACK',12:'QUEEN',13:'KING',1:'ACE'};
const MODES={classic:['double','sandwich'],tomb:['double','sandwich','bookends','marriage','run','tens']};
const START=.9,PAUSE=1.7,GRACE=.9,SEEN=.16,AGAIN=.3,TAKE=1.05;
// why the pile may be slapped right now, or null
function why(pile,mode='classic'){const n=pile.length;if(n<2)return null;const on=MODES[mode]||MODES.classic,a=rank(pile[n-1]),b=rank(pile[n-2]);if(a===b)return 'double';if(n>=3&&a===rank(pile[n-3]))return 'sandwich';
 if(on.includes('bookends')&&n>=4&&a===rank(pile[0]))return 'bookends';if(on.includes('marriage')&&a+b===25&&a!==b&&Math.min(a,b)===12)return 'marriage';
 if(on.includes('run')&&n>=4){const v=pile.slice(-4).map(rank),d=v[1]-v[0];if(Math.abs(d)===1&&v[2]-v[1]===d&&v[3]-v[2]===d)return 'run';}
 if(on.includes('tens')&&a+b===10)return 'tens';return null;}
function shuffled(rand){const d=Array.from({length:52},(_,i)=>i);for(let i=51;i>0;i--){const j=Math.floor(rand()*(i+1));[d[i],d[j]]=[d[j],d[i]];}return d;}
const newGame=(rand,{mode='classic',limit=180}={})=>{const d=shuffled(rand);return {deck:d,first:Math.floor(rand()*2),mode,limit};};
// seconds between two cards: a stroll at first, a panic at the end
const gap=(t,limit)=>1.08-.52*Math.min(1,t/limit);
function simulate(spec,slaps,T){
 const S={hands:[spec.deck.slice(0,26),spec.deck.slice(26)],pile:[],turn:spec.first,chal:null,step:'flip',next:START,tf:-9,why:null,was:null,won:null,over:null,log:[],flips:0},last=[-9,-9],Q=[...slaps].sort((a,b)=>a.t-b.t||a.p-b.p);let i=0;
 const give=(p,t)=>{S.hands[p].push(...S.pile);S.pile=[];S.chal=null;S.why=S.was=null;S.won={p,t};S.turn=p;S.step='flip';S.next=t+PAUSE;if(!S.hands[1-p].length)S.over={winner:p,t,ko:true};};
 for(let guard=0;guard<6000&&!S.over;guard++){const ts=i<Q.length?Q[i].t:Infinity,t=Math.min(ts,S.next,spec.limit);if(t>T)break;
  if(t===spec.limit&&ts>=t&&S.next>=t){const [a,b]=S.hands.map(h=>h.length);S.over={winner:a===b?-1:a>b?0:1,t,ko:false};break;}
  if(ts<=S.next){const {p}=Q[i++];if(ts-last[p]<AGAIN)continue;last[p]=ts;
   if(S.won&&ts-S.won.t<GRACE){if(p!==S.won.p&&S.won.slap)S.log.push({k:'late',t:ts,p,by:ts-S.won.t});continue;}
   if(!S.pile.length)continue;const w=S.why||(ts-S.tf<SEEN?S.was:null);
   if(w){const seen=S.why?S.tf:S.tfWas;S.log.push({k:'slap',t:ts,p,why:w,ms:Math.round((ts-seen)*1000),cards:[...S.pile]});give(p,ts);S.won.slap=true;}
   else{const c=S.hands[p].shift();if(c!==undefined)S.pile.unshift(c);S.log.push({k:'bad',t:ts,p,c:c??null});}
   continue;}
  if(S.step==='take'){const p=S.chal?.by??S.lastBy;S.log.push({k:'take',t,p,cards:[...S.pile]});give(p,t);continue;}
  // a card flips
  let p=S.turn;if(!S.hands[p].length){if(S.chal){S.step='take';S.next=t+TAKE*.6;continue;}p=S.turn=1-p;if(!S.hands[p].length){S.step='take';S.next=t+TAKE;continue;}}
  const c=S.hands[p].shift(),r=rank(c);S.pile.push(c);S.lastBy=p;S.flips++;S.was=S.why;S.tfWas=S.tf;S.tf=t;S.why=why(S.pile,spec.mode);S.log.push({k:'flip',t,p,c});
  if(TRIES[r]){S.chal={by:p,left:TRIES[r],of:TRIES[r],r};S.turn=1-p;}else if(S.chal){S.chal.left--;if(S.chal.left<=0){S.step='take';S.next=t+TAKE;continue;}}else S.turn=1-p;
  S.next=t+Math.max(gap(t,spec.limit),S.why?.85:0);}
 S.left=Math.max(0,spec.limit-T);return S;}
// a CPU hand's answer to a card that just flipped: seconds until it slaps, or null
function cpuPlan(w,skill,rnd=Math.random){if(w){if(rnd()<.24*(1-skill))return null;const hard=w==='double'?0:w==='sandwich'?.05:.13;return Math.max(.22,1.02-.58*skill+hard+(rnd()-.4)*.3);}return rnd()<.012+.02*(1-skill)?.35+rnd()*.3:null;}
Object.assign(exports,{rank,TRIES,FACE,MODES,why,newGame,simulate,gap,cpuPlan,START,PAUSE,GRACE,TAKE});
