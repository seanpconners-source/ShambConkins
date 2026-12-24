// Darts rules (Node-testable, no DOM): the board, five games, what to aim at next and the CPU's aim. Board units: 1 = the outside of the
// double ring, x right, y down, (0,0) = the bull.
const ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const R={bull:.037,outer:.094,trebIn:.582,trebOut:.629,dblIn:.953,dbl:1};
const CRICKET=[20,19,18,17,16,15,25];
const MODES={x01:{name:'301',start:301,cap:12,sub:'Count down to exactly zero. Go under and the visit is a bust.'},x501:{name:'501 DOUBLE OUT',start:501,cap:25,out:true,sub:'The real thing. The last dart has to be a double.'},cricket:{name:'CRICKET',cap:15,sub:'Close 20 to 15 and the bull. Extra marks score until the other side closes.'},clock:{name:'ROUND THE CLOCK',cap:20,sub:'1 to 20 in order, then the bull. A double jumps two, a treble three.'},high:{name:'HIGH SCORE',cap:3,sub:'Three visits. Biggest total wins.'}};
function hitAt(dx,dy){const r=Math.hypot(dx,dy);if(r<=R.bull)return {n:25,m:2,v:50,label:'BULLSEYE!'};if(r<=R.outer)return {n:25,m:1,v:25,label:'OUTER BULL'};if(r>R.dbl)return {n:0,m:0,v:0,label:'MISS'};
 let a=Math.atan2(dx,-dy)*180/Math.PI;a=(a+360+9)%360;const n=ORDER[Math.floor(a/18)];if(r>=R.dblIn)return {n,m:2,v:n*2,label:`DOUBLE ${n}`};if(r>=R.trebIn&&r<=R.trebOut)return {n,m:3,v:n*3,label:`TREBLE ${n}`};return {n,m:1,v:n,label:String(n)};}
// where to aim for a number and ring
const spot=(n,m=1)=>{if(n===25)return m===1?[0,-.065]:[0,0];const i=ORDER.indexOf(n),a=i*18*Math.PI/180,r=m===3?.605:m===2?.976:.78;return [Math.sin(a)*r,-Math.cos(a)*r];};
const newGame=mode=>({mode,remain:[MODES[mode].start||0,MODES[mode].start||0],pts:[0,0],marks:[{},{}],next:[1,1],darts:[0,0],total:[0,0],best:[0,0],start:0});
// the fewest darts that finish `left` (straight out or on a double): [[n,m],...] or null
const ALL=[];for(const m of [3,2,1])for(let n=20;n>0;n--)ALL.push([n,m,n*m]);ALL.push([25,2,50],[25,1,25]);const memo=new Map();
const ease1=([n,m])=>(m===1?0:m===2?(n===25?3:n%4===0?1.1:1.4):1.6)+(n===20||n===19||n===16||n===18?0:.2);
function finish(left,darts=3,dbl=false){if(left<=0||left>180||dbl&&left<2)return null;const k=left+'|'+darts+'|'+dbl;if(memo.has(k))return memo.get(k);let best=null,bs=99;
 for(const q of ALL){if(q[2]===left&&(!dbl||q[1]===2)){const s=ease1(q);if(s<bs){bs=s;best=[q];}}}
 if(!best&&darts>1)for(const q of ALL){if(q[2]>=left)continue;const r=finish(left-q[2],darts-1,dbl);if(!r)continue;const s=ease1(q)+r.reduce((a,b)=>a+ease1(b),0)+r.length*2.2;if(s<bs){bs=s;best=[q,...r];}}
 memo.set(k,best);return best;}
const say=q=>q[0]===25?q[1]===2?'BULL':'25':(q[1]===3?'T':q[1]===2?'D':'')+q[0];
// one dart scores for player p. -> null | 'bust' | 'won'
function score(g,p,h){g.darts[p]++;const M=MODES[g.mode];
 if(M.start){const left=g.remain[p]-h.v;if(left<0||M.out&&(left===1||left===0&&h.m!==2)){g.remain[p]=g.start;return 'bust';}g.remain[p]=left;g.pts[p]=M.start-left;return left===0?'won':null;}
 if(g.mode==='high'){g.pts[p]+=h.v;return null;}
 if(g.mode==='clock'){const t=g.next[p];if(h.n!==(t>20?25:t))return null;g.next[p]=t>20?22:Math.min(21,t+h.m);g.pts[p]=g.next[p]-1;return g.next[p]>21?'won':null;}
 if(!CRICKET.includes(h.n))return null;const o=1-p,have=g.marks[p][h.n]||0,add=Math.min(h.m,3-have),more=h.m-add;g.marks[p][h.n]=have+add;if(more>0&&(g.marks[o][h.n]||0)<3)g.pts[p]+=h.n*more;
 return CRICKET.every(n=>(g.marks[p][n]||0)>=3)&&g.pts[p]>=g.pts[o]?'won':null;}
// what a good player goes for: [n,m]
function target(g,p,left=3){const M=MODES[g.mode],o=1-p;if(M.start){const r=g.remain[p],f=finish(r,left,!!M.out);if(f)return f[0];if(M.out&&r<62&&r>1){for(let n=20;n>0;n--)if((r-n)%2===0&&r-n<=40&&r-n>=2)return [n,1];}return r<=60&&!M.out?[Math.min(20,r),1]:[20,3];}
 if(g.mode==='high')return [20,3];if(g.mode==='clock')return g.next[p]>20?[25,1]:[g.next[p],1];
 const open=CRICKET.find(n=>(g.marks[p][n]||0)<3),lead=g.pts[p]-g.pts[o],bank=CRICKET.find(n=>(g.marks[p][n]||0)>=3&&(g.marks[o][n]||0)<3);if(open&&(lead>=0||!bank))return [open,open===25?1:3];return bank?[bank,bank===25?1:3]:[open||20,3];}
// the CPU's sight: skill 0..1 -> where the dart ends up
const gauss=rnd=>(rnd()+rnd()+rnd()-1.5)/.87;
function cpuDart(g,p,left,skill,rnd=Math.random){let t=target(g,p,left);if(t[1]===3&&skill<.45&&rnd()<.6)t=[t[0],1];return cpuAt(t,skill,rnd);}
function cpuAt(t,skill,rnd=Math.random){const [x,y]=spot(t[0],t[1]),s=.42-.34*skill;return [x+gauss(rnd)*s,y+gauss(rnd)*s];}
function winner(g){const M=MODES[g.mode];if(M.start)return g.remain[0]===g.remain[1]?-1:g.remain[0]<g.remain[1]?0:1;return g.pts[0]===g.pts[1]?-1:g.pts[0]>g.pts[1]?0:1;}
Object.assign(exports,{ORDER,R,CRICKET,MODES,hitAt,spot,newGame,finish,say,score,target,cpuDart,cpuAt,winner});
