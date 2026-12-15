// LITTLE BUFF BOYS rules (pure, Node-testable). Times in seconds, all schedules from a seed string so both phones and
// both players get the same show. See src/engines/buffBoys.js for the flow.
const {seededRandom}=require("src/utils.js");

// The poses the host calls in FLEX CALL, each is a swipe direction.
const POSES={up:'DOUBLE BICEPS',left:'SIDE CHEST',right:'SIDE CHEST',down:'MOST MUSCULAR'};
const DIRS=['up','left','right','down'];
const FLEX={perfect:.09,good:.2,pts:{perfect:100,good:50,miss:0},combo:10};
// flexChart: the calls in time order {t, dir}. bpm rises over the round; a call lands every 1 or 2 beats.
function flexChart(seed,n=22,lead=2.2){
 const R=seededRandom(seed+':flex'),out=[];let t=lead,bpm=96,last='';
 for(let i=0;i<n;i++){let d;do d=DIRS[Math.floor(R()*4)];while(d===last&&R()<.6);last=d;out.push({t:+t.toFixed(3),dir:d});
  const beat=60/bpm;t+=i>n*.55&&R()<.45?beat:beat*2;bpm=Math.min(132,bpm+1.6);}
 return out;
}
// judge one swipe dt seconds off the call (|dt|), with the swipe's direction against the call's
function judgeFlex(dt,dir,want){if(dir!==want)return 'miss';const a=Math.abs(dt);return a<=FLEX.perfect?'perfect':a<=FLEX.good?'good':'miss';}
function flexPoints(grade,combo){return FLEX.pts[grade]+(grade==='miss'?0:Math.min(10,combo)*FLEX.combo);}

// PUMP ROOM: tap to pump the muscle suit up (level 0..1), it leaks when you stop; swipe UP to flex and bank it.
// Past the set's hidden pop point the suit POPS (that set scores 0). Seams creak from CREAK below the pop point.
const PUMP={sets:3,secs:6,perTap:.055,fade:.6,leak:.07,creak:.11,pts:400,flexBonus:60};
function popPoint(seed,set){const R=seededRandom(seed+':pop:'+set);return +(.62+R()*.34).toFixed(3);}
// one tap's pump: smaller as the suit gets tight
function pumpTap(level){return PUMP.perTap*(1-level*PUMP.fade)+.012;}
function pumpPoints(level,banked){return Math.round(level*level*PUMP.pts)+(banked?PUMP.flexBonus:0);}

// GOOSE WALK: a metronome; tap on the beat to waddle one step, swipe UP on the HONK beats (every 4th) for a bonus.
// An off-beat tap trips you (frozen TRIP s). First across the stage wins.
const GOOSE={steps:22,window:.17,perfect:.07,trip:.6,secs:26,lead:2,finish:[300,150],stepPts:10,honk:40};
function gooseBeats(seed,secs=GOOSE.secs,lead=GOOSE.lead){
 const R=seededRandom(seed+':goose'),out=[];let t=lead,bpm=100+Math.floor(R()*8);
 for(let i=0;t<lead+secs;i++){out.push({t:+t.toFixed(3),honk:i%4===3});t+=60/bpm;bpm=Math.min(150,bpm+1.4);}
 return out;
}
// the beat a tap at time t belongs to: {i, dt} of the nearest beat
function nearestBeat(beats,t){let best=-1,bd=Infinity;for(let i=0;i<beats.length;i++){const d=t-beats[i].t;if(Math.abs(d)<Math.abs(bd)){bd=d;best=i;}if(beats[i].t>t+1)break;}return {i:best,dt:bd};}

// HYDRATION BREAK: the host yells WATER! after a delay; first tap after it wins, a tap before it is a false start.
function waterDelay(seed,k){const R=seededRandom(seed+':water:'+k);return +(1.4+R()*2.4).toFixed(3);}
const WATER={win:100,early:-30};
// decide two reaction times in ms (-1 = false start, null = no tap): index of the winner or -1
function waterWinner(a,b){const ok=v=>v!=null&&v>=0;if(ok(a)&&ok(b))return a<=b?0:1;if(ok(a))return 0;if(ok(b))return 1;return -1;}

// EVERYBODY CLAPPED: a clap-off, taps as fast as you can for CLAP s; the crowd claps for whoever made more noise and
// the boss has to come up and crown that boy.
const CLAP={secs:8,crown:300,perClap:2};
function clapWinner(a,b){return a===b?-1:a>b?0:1;}

// The judge's scorecards after a round: 1..10 in halves from the round's share of a good score.
function card(pts,good){const v=1+9*Math.min(1,Math.max(0,pts/(good||1)));return Math.round(v*2)/2;}

// CPU boy: how it plays each segment at skill k (0..1), all from its own seeded stream R.
function cpuFlex(R,k){const r=R();const pPerf=.15+.55*k,pGood=.35+.2*k;const grade=r<pPerf?'perfect':r<pPerf+pGood?'good':'miss';
 const dt=grade==='perfect'?(R()-.5)*FLEX.perfect*1.6:grade==='good'?(R()<.5?-1:1)*(FLEX.perfect+R()*(FLEX.good-FLEX.perfect)*.9):(R()<.5?-1:1)*(FLEX.good+.05+R()*.2);
 return {dt,wrong:grade==='miss'&&R()<.5};}
// where the CPU banks its pump (a level; it keeps pumping until there or it pops)
function cpuPumpStop(R,k,pop){const greed=.5+.35*k+(R()-.5)*.25;return Math.min(.99,greed*(1-(R()<.25-.15*k?-.1:0)));}
function cpuReaction(R,k){return R()<.06-.04*k?-1:.24+(1-k)*.3+R()*.22;}
function cpuClapRate(R,k){return 6+5*k+R()*1.5;}
function cpuGooseHit(R,k){return R()<.62+.32*k;}
Object.assign(exports,{POSES,DIRS,FLEX,flexChart,judgeFlex,flexPoints,PUMP,popPoint,pumpTap,pumpPoints,GOOSE,gooseBeats,nearestBeat,
 waterDelay,WATER,waterWinner,CLAP,clapWinner,card,cpuFlex,cpuPumpStop,cpuReaction,cpuClapRate,cpuGooseHit});
