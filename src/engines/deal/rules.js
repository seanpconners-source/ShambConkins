// DEAL OR NO DEAL (deal-or-no-deal): the rules and the maths, no screen (tests/deal-rules.mjs). The NBC primetime game: 26 cases,
// $.01 to $1,000,000, one kept by the contestant; open 6, 5, 4, 3, 2, 1, 1, 1, 1 with the Banker's call after each round; after
// the ninth NO DEAL two cases are left and the contestant may swap. The show never published how the Banker works out his offers:
// BANKER is ours, shaped like what people measured on air (a small part of the average early, close to all of it at the end).
const VALUES=[.01,1,5,10,25,50,75,100,200,300,400,500,750,1000,5000,10000,25000,50000,75000,100000,200000,300000,400000,500000,750000,1000000];
const ROUNDS=[6,5,4,3,2,1,1,1,1],CASES=26;
const BANKER=[.12,.2,.32,.45,.57,.68,.79,.9,.98];
const money=v=>v>0&&v<1?'$.01':'$'+Math.round(v).toLocaleString('en-US');
const mean=l=>l.reduce((a,b)=>a+b,0)/Math.max(1,l.length);
// a shuffled set of cases: at[n] = the money in case n (1..26; at[0] unused)
function dealCases(rand){const v=VALUES.slice();for(let i=v.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[v[i],v[j]]=[v[j],v[i]];}return [null,...v];}
function roundTo(v){const s=v>=250000?5000:v>=20000?1000:v>=2000?500:v>=200?50:v>=20?5:1;return Math.max(1,Math.round(v/s)*s);}
// the Banker's offer after round r (0-based), left = every amount still in play (the contestant's own case included)
function offerFor(left,r,rand){const top=Math.max(...left),low=Math.min(...left),pct=BANKER[Math.min(r,BANKER.length-1)]*(.9+.2*rand());
 return Math.min(Math.max(roundTo(mean(left)*pct),Math.max(1,Math.ceil(low))),Math.max(1,Math.floor(top)));}
// what a gamble is worth to a careful person (power utility on top of what they have): the sure amount they'd swap it for
function certain(left,g=.6,wealth=40000){const u=x=>Math.pow(x+wealth,1-g),m=mean(left.map(u));return Math.max(0,Math.pow(m,1/(1-g))-wealth);}
// would this contestant take it? nerve 0 (cautious) .. 1 (goes for the million)
function wouldDeal(left,offer,r,nerve=.5){if(r<2)return false;const ce=certain(left,1.35-nerve*1.1+1e-6),later=r<5?1.12:1;return offer>=ce*later;}
// what somebody on the supporters' bench shouts
const advice=(left,offer,r,nerve)=>wouldDeal(left,offer,r,nerve)?'DEAL':'NO DEAL';
// how a round went for the contestant: the average before and after it
function swing(before,after){const k=mean(after)/Math.max(.01,mean(before));return k>1.12?'good':k<.8?'bad':'even';}
const casesToOpen=r=>ROUNDS[r]??0;
Object.assign(exports,{VALUES,ROUNDS,CASES,BANKER,money,mean,dealCases,offerFor,roundTo,certain,wouldDeal,advice,swing,casesToOpen});
