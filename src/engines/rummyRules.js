// Straight rummy for two (ROADMAP H23): ten cards each, draw one (deck or the top of the pile), lay sets and runs face up on the
// table, add cards to anything already there (either player's), throw one away. First hand empty wins the points left in the
// other. Pure rules and the CPU's judgement, no drawing. A card is its number 0..51 (suit = c/13|0, rank = c%13+1).
const SUITS=['s','h','d','c'],rank=c=>c%13+1,suit=c=>SUITS[c/13|0],points=c=>Math.min(10,rank(c)),worth=l=>l.reduce((a,c)=>a+points(c),0);
const RANK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'],MARK={s:'♠',h:'♥',d:'♦',c:'♣'},label=c=>RANK[rank(c)]+MARK[suit(c)];
const HAND=10,RECYCLES=2;
// 'set' (3 or 4 of a rank), 'run' (3+ in a row of one suit, the ace low or high but never round the corner), or null
function kind(cards){if(cards.length<3)return null;const r=cards.map(rank),su=new Set(cards.map(suit));if(new Set(r).size===1)return cards.length<=4&&su.size===cards.length?'set':null;if(su.size!==1)return null;
 for(const hi of [1,14]){const v=r.map(q=>q===1?hi:q).sort((a,b)=>a-b);if(v.every((q,i)=>!i||q===v[i-1]+1))return 'run';}return null;}
// a meld in the order it should lie on the table
function ordered(cards){if(kind(cards)!=='run')return [...cards].sort((a,b)=>a-b);const hi=cards.some(c=>rank(c)===13)&&cards.some(c=>rank(c)===1)&&!cards.some(c=>rank(c)===2)?14:1,v=c=>rank(c)===1?hi:rank(c);return [...cards].sort((a,b)=>v(a)-v(b));}
const fits=(meld,c)=>!!kind([...meld,c]);
function newHand(rand,first=0){const d=Array.from({length:52},(_,i)=>i);for(let i=51;i>0;i--){const j=Math.floor(rand()*(i+1));[d[i],d[j]]=[d[j],d[i]];}
 const hands=[[],[]];for(let i=0;i<HAND;i++)for(const p of [first,1-first])hands[p].push(d.pop());return {hands,pile:[d.pop()],stock:d,melds:[],turn:first,phase:'draw',took:null,laid:[false,false],start:null,recycles:0,over:null};}
function draw(h,from){if(h.over||h.phase!=='draw')return null;const p=h.turn;if(from==='p'){if(!h.pile.length)return null;const c=h.pile.pop();h.hands[p].push(c);h.took=c;h.start=h.laid[p];h.phase='play';return c;}
 if(!h.stock.length){h.recycles++;const top=h.pile.pop();h.stock=h.pile.reverse();h.pile=[top];if(h.recycles>=RECYCLES||!h.stock.length){block(h);return null;}}
 const c=h.stock.pop();h.hands[p].push(c);h.took=null;h.start=h.laid[p];h.phase='play';return c;}
function block(h){const a=worth(h.hands[0]),b=worth(h.hands[1]);h.over={winner:a===b?-1:a<b?0:1,points:Math.abs(a-b),blocked:true,rummy:false};h.phase='over';}
function out(h){const p=h.turn;if(h.hands[p].length)return false;const rummy=!h.start,pts=worth(h.hands[1-p]);h.over={winner:p,points:pts*(rummy?2:1),rummy,blocked:false};h.phase='over';return true;}
function lay(h,cards){const p=h.turn,own=h.hands[p];if(h.over||h.phase!=='play'||!cards.every(c=>own.includes(c))||new Set(cards).size!==cards.length||!kind(cards))return false;h.hands[p]=own.filter(c=>!cards.includes(c));h.melds.push({by:p,cards:ordered(cards),kind:kind(cards)});h.laid[p]=true;out(h);return true;}
function add(h,c,i){const p=h.turn,m=h.melds[i];if(h.over||h.phase!=='play'||!m||!h.hands[p].includes(c)||!fits(m.cards,c))return false;h.hands[p]=h.hands[p].filter(q=>q!==c);m.cards=ordered([...m.cards,c]);h.laid[p]=true;out(h);return true;}
// the card just taken from the pile can't go straight back on it
const canDiscard=(h,c)=>h.phase==='play'&&!h.over&&h.hands[h.turn].includes(c)&&(c!==h.took||h.hands[h.turn].length===1);
function discard(h,c){if(!canDiscard(h,c))return false;const p=h.turn;h.hands[p]=h.hands[p].filter(q=>q!==c);h.pile.push(c);h.took=null;if(!out(h)){h.turn=1-p;h.phase='draw';}return true;}
// every set and run in a hand
function allMelds(hand){const res=[];for(let r=1;r<=13;r++){const l=hand.filter(c=>rank(c)===r);if(l.length>=3){res.push(l);if(l.length===4)for(let i=0;i<4;i++)res.push(l.filter((_,j)=>j!==i));}}
 for(const su of SUITS){const by={};for(const c of hand)if(suit(c)===su){by[rank(c)]=c;if(rank(c)===1)by[14]=c;}for(let a=1;a<=12;a++)for(let b=a;b<=14&&by[b]!==undefined;b++)if(b-a>=2&&!(a===1&&b===14))res.push(Array.from({length:b-a+1},(_,i)=>by[a+i]));}return res;}
// the split of a hand into melds that leaves the fewest points over
function best(hand){let top={melds:[],dead:[...hand],value:worth(hand)};const go=(left,ms)=>{const v=worth(left);if(v<top.value||v===top.value&&ms.length>top.melds.length)top={melds:ms,dead:left,value:v};for(const m of allMelds(left)){if(ms.length&&m[0]<ms[ms.length-1][0]&&ms.length>2)continue;go(left.filter(c=>!m.includes(c)),[...ms,m]);}};go([...hand],[]);return top;}
const addable=(h,c)=>h.melds.findIndex(m=>fits(m.cards,c));
// how much a loose card is worth keeping: neighbours that could still make it a meld
function promise(h,hand,c){const seen=new Set([...h.pile,...h.melds.flatMap(m=>m.cards)]);let v=0;for(const o of hand)if(o!==c){if(rank(o)===rank(c))v+=2.2;if(suit(o)===suit(c)){const d=Math.abs(rank(o)-rank(c));if(d===1)v+=2;else if(d===2)v+=1.1;}}for(let k=0;k<4;k++){const o=k*13+rank(c)-1;if(o!==c&&seen.has(o))v-=.4;}return v;}
function cpuDraw(h,skill,rnd=Math.random){const top=h.pile[h.pile.length-1],hand=h.hands[h.turn];if(top===undefined)return 's';if(rnd()>skill+.35)return rnd()<.25?'p':'s';const now=best(hand),with1=best([...hand,top]),used=with1.melds.some(m=>m.includes(top));if(used&&with1.value<=now.value)return 'p';if(addable(h,top)>=0&&hand.length<=3)return 'p';return 's';}
function cpuPlay(h,skill,rnd=Math.random){const hand=h.hands[h.turn],b=best(hand);if(b.melds.length)return {m:b.melds[0]};for(const c of [...hand].sort((x,y)=>points(y)-points(x))){const i=addable(h,c);if(i>=0)return {l:[c,i]};}
 const ok=hand.filter(c=>canDiscard(h,c));if(rnd()>skill+.3)return {x:ok[Math.floor(rnd()*ok.length)]};const score=c=>points(c)*.42-promise(h,hand,c)-(skill>.6&&addable(h,c)>=0?6:0);return {x:ok.sort((x,y)=>score(y)-score(x))[0]};}
Object.assign(exports,{SUITS,rank,suit,points,worth,label,RANK,MARK,HAND,kind,ordered,fits,newHand,draw,lay,add,canDiscard,discard,allMelds,best,addable,cpuDraw,cpuPlay});
