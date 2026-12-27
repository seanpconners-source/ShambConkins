// LEGENDS OF THE HIDDEN TEMPLE: the Steps of Knowledge as a pure simulation (60 Hz, no pictures). Four teams on the top step; Olmec reads a question
// and its three answers; whoever STOMPS first answers. Right = one step down, wrong = the others may try. The first two teams on the bottom step go on.
// sim = {init(seed,{qs,us,skill}),step(st,[in0,in1]),bot} for act/rollback.js. qs = [{right: which of the three as read out, a: seconds until the first
// answer is read, all: seconds until everything is read}]. A tap while he reads or waits = stomp; with your foot down, a tap with x 0 | .5 | 1 picks.
const {rnd}=require('src/engines/act/rollback.js');
const {hands,robot}=require('src/engines/temple/input.js');
const DT=1/60,WAIT=5,CHOOSE=5.5,NEED=3;
function init(seed,{qs=[],us=0,skill=.5,teams=4,need=NEED,adv=2}={}){const st={need,adv,rng:(seed|0)||1,n:[0,0],t:0,ev:[],over:false,qs,q:-1,us,ph:'next',pt:0,sk:Array.from({length:teams},()=>0),at:Array(teams).fill(0),since:Array(teams).fill(0),out:[],who:-1,shut:[],buzz:[],pick:-1,ok:false,by:0};st.sk=st.sk.map(()=>Math.max(.12,Math.min(.92,skill+(rnd(st)-.5)*.3)));return st;}
const go=(st,ph,...e)=>{st.ph=ph;st.pt=0;if(e.length)st.ev.push(e);};
const inn=(st,k)=>!st.out.includes(k)&&!st.shut.includes(k);
// when each of the others will stomp on this question (never before the answers have been read; 99 = doesn't know)
function plan(st,from){st.buzz=st.at.map((_,k)=>k===st.us||!inn(st,k)?999:rnd(st)<.36+st.sk[k]*.5+(st.out.includes(st.us)?.35:0)?from+.7+rnd(st)*(3.9-1.6*st.sk[k]):999);}
function ask(st){st.q++;st.shut=[];if(st.q>=st.qs.length){finish(st);return;}go(st,'read','ask',st.q);plan(st,st.qs[st.q].all);}
function finish(st){const r=st.at.map((v,k)=>k).filter(k=>!st.out.includes(k)).sort((a,b)=>st.at[b]-st.at[a]||st.since[a]-st.since[b]);while(st.out.length<st.adv&&r.length)st.out.push(r.shift());go(st,'end','end');}
function answer(st,k,a){const q=st.qs[st.q];st.pick=a;st.ok=a===q.right;st.who=k;if(st.ok){st.at[k]++;st.since[k]=st.t;}go(st,'say',st.ok?'right':a<0?'late':'wrong',k,a,st.at[k]);}
function step(st,ins){st.ev=[];const H=hands(st,ins);if(st.over)return;st.t+=DT;st.pt+=DT;const tap=H[0].tap||H[1].tap,x=H[0].tap?H[0].x:H[1].x,q=st.qs[st.q];
 if(st.ph==='next'){if(st.pt>.35)ask(st);return;}
 if(st.ph==='read'||st.ph==='again'){const lim=st.ph==='read'?q.all+WAIT:4.4;
  if(tap&&inn(st,st.us)&&st.pt>.5){st.who=st.us;st.by=H[0].tap?0:1;go(st,'choose','stomp',st.us);return;}
  const k=st.buzz.findIndex((b,i)=>st.pt>=b&&inn(st,i));if(k>=0){st.who=k;go(st,'they','stomp',k);return;}
  if(st.pt>lim||!st.at.some((_,k)=>inn(st,k))){go(st,'say','nobody');st.who=-1;st.ok=false;}return;}
 if(st.ph==='choose'){if(tap)answer(st,st.us,Math.round(x*2));else if(st.pt>CHOOSE)answer(st,st.us,-1);return;}
 if(st.ph==='they'){if(st.pt>1.5){const ok=rnd(st)<.5+st.sk[st.who]*.42,o=[0,1,2].filter(a=>a!==q.right);answer(st,st.who,ok?q.right:o[Math.floor(rnd(st)*2)]);}return;}
 if(st.ph==='say'){if(st.pt<2.3)return;const k=st.who;if(k>=0&&st.ok&&st.at[k]>=st.need){st.out.push(k);go(st,'bottom','bottom',k,st.out.length);return;}
  if(k>=0&&!st.ok){st.shut.push(k);if(st.at.some((_,i)=>inn(st,i))&&st.shut.length<st.at.length-1){go(st,'again','again');plan(st,0);return;}}go(st,'next');return;}
 if(st.ph==='bottom'){if(st.pt>3.6){if(st.out.length>=st.adv)go(st,'end','end');else go(st,'next');}return;}
 if(st.ph==='end'&&st.pt>.6)st.over=true;}
const R=m=>{m.s=(Math.imul(m.s||77,1103515245)+12345)&0x7fffffff;return m.s/0x7fffffff;};
// the test player: listens to the end, knows `skill` of the answers
function bot(st,i,sk,m){const c={tap:false,x:.5};if(i)return robot({},m);if(st.ph==='read'||st.ph==='again'){if(m.q!==st.q||m.p!==st.ph){m.q=st.q;m.p=st.ph;m.at=(st.ph==='read'?st.qs[st.q].all:0)+.4+R(m)*1.4;m.ok=R(m)<.35+sk*.65;}if(m.ok&&st.pt>m.at&&inn(st,st.us)){c.tap=true;m.at=1e9;}}
 if(st.ph==='choose'){const c0=Math.round((st.t-st.pt)*4);if(m.c!==c0){m.c=c0;m.w=st.pt+.7+R(m);}if(st.pt>m.w){c.tap=true;c.x=(R(m)<.55+sk*.45?st.qs[st.q].right:(st.qs[st.q].right+1)%3)/2;m.w=1e9;}}return robot(c,m);}
Object.assign(exports,{init,step,bot,NEED,WAIT,CHOOSE});
