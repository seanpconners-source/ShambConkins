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

// GOOSE 'EM UP: the muscle suits are "goose suits" (it's an old circus term). Tap to goose (pump) yours up (level 0..1), it leaks when you stop; swipe UP to flex and bank it.
// Past the set's hidden pop point the suit POPS (that set scores 0). Seams creak from CREAK below the pop point.
const PUMP={sets:3,secs:6,perTap:.055,fade:.6,leak:.07,creak:.11,pts:400,flexBonus:60};
function popPoint(seed,set){const R=seededRandom(seed+':pop:'+set);return +(.62+R()*.34).toFixed(3);}
// one tap's pump: smaller as the suit gets tight
function pumpTap(level){return PUMP.perTap*(1-level*PUMP.fade)+.012;}
function pumpPoints(level,banked){return Math.round(level*level*PUMP.pts)+(banked?PUMP.flexBonus:0);}

// STOP THE MUSIC. HARD!: the band plays and the boys flex: HOLD to flex (points every second you hold while the music
// plays). Out of nowhere the host yells STOP THE MUSIC, HARD! and the band cuts: let go AT ONCE. Still flexing after the
// cut costs you. Some runs he starts to yell and doesn't ("STOP THE... no, keep it going!"): letting go then only loses
// hold time.
const STOP={cuts:5,holdPts:45,lead:1.2,still:1.2,grades:[[.25,'FROZE!',150],[.5,'GOOD',80],[.9,'LATE',20]],late:-60,fakeP:.4};
// one cut each: run = seconds of music before the cut, fake = seconds into the run of a false "STOP THE..." (or null)
function stopChart(seed,n=STOP.cuts){const R=seededRandom(seed+':stop'),out=[];
 for(let i=0;i<n;i++){const run=+(2+R()*3.6).toFixed(3);const fake=run>3&&R()<STOP.fakeP?+(1+R()*(run-2)).toFixed(3):null;out.push({run,fake});}return out;}
// dt = seconds from the cut to letting go (null = never let go, -1 = wasn't flexing at the cut)
function judgeFreeze(dt){if(dt===-1)return {grade:'STILL',pts:0};if(dt==null||dt>STOP.still)return {grade:'STILL FLEXING!',pts:STOP.late};
 for(const [w,g,p] of STOP.grades)if(dt<=w)return {grade:g,pts:p};return {grade:'SLOW',pts:0};}

// HYDRATION BREAK: the host yells WATER! after a delay; first tap after it wins, a tap before it is a false start.
function waterDelay(seed,k){const R=seededRandom(seed+':water:'+k);return +(1.4+R()*2.4).toFixed(3);}
const WATER={win:100,early:-30};
// decide two reaction times in ms (-1 = false start, null = no tap): index of the winner or -1
function waterWinner(a,b){const ok=v=>v!=null&&v>=0;if(ok(a)&&ok(b))return a<=b?0:1;if(ok(a))return 0;if(ok(b))return 1;return -1;}

// EVERYBODY CLAP: the boss won't come up, so the host makes everybody clap: tap as fast as you can for CLAP s; every
// clap is worth perClap and the louder boy gets bonus.
const CLAP={secs:6,bonus:150,perClap:2};
function clapWinner(a,b){return a===b?-1:a>b?0:1;}

// WHO'S THE BEST LITTLE BODY: the boss can't pick. His eyes wander over the line-up (both boys, Little Goliath, Troll
// Boy): flex (tap) while he's looking at YOUR boy. A flex while he looks at someone else costs a little. Whoever caught
// his eye more is the one he finally points at (after Troll Boy, which it can't be).
const EYE={secs:9,lit:15,wrong:-10,gap:.15,crown:250,who:['p1','p2','goliath','troll']};
function gazePath(seed,secs=EYE.secs){const R=seededRandom(seed+':eye'),out=[];let t=.4,last=-1;
 while(t<secs){let w;do{const r=R();w=r<.33?0:r<.66?1:r<.8?2:3;}while(w===last);const d=+(.55+R()*1.1).toFixed(3);out.push({t0:+t.toFixed(3),t1:+Math.min(secs,t+d).toFixed(3),who:w});last=w;t+=d+.18;}
 return out;}
function gazeAt(path,t){for(const g of path)if(t>=g.t0&&t<g.t1)return g.who;return -1;}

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
// stop the music: how long after the cut it lets go, and whether a fake gets it
function cpuFreeze(R,k){return {react:.16+(1-k)*.45+R()*.25,fooled:R()<.45-.35*k};}
function cpuEyeTap(R,k){return R()<.55+.4*k;}
Object.assign(exports,{POSES,DIRS,FLEX,flexChart,judgeFlex,flexPoints,PUMP,popPoint,pumpTap,pumpPoints,STOP,stopChart,judgeFreeze,
 waterDelay,WATER,waterWinner,CLAP,clapWinner,EYE,gazePath,gazeAt,card,cpuFlex,cpuPumpStop,cpuReaction,cpuClapRate,cpuFreeze,cpuEyeTap});
