// FAMILY SQUABBLE: the rules and the ear. Pure functions (tests/squabble-rules.mjs).
const GOAL=300,MULT=[1,1,2,3,3],STRIKES=3,FIVE_GOAL=200,FIVE_PRIZE=10000,FIVE_POINT=5,FIVE_SECS=[45,55];
const STOP=new Set('a an the my your his her their our some to of in on at is it its it\'s and or for with i im you we they he she do does get go going be being was are that this something really probably maybe um uh like'.split(' '));
const NUM={zero:'0',one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9',ten:'10',eleven:'11',twelve:'12'};
const stem=w=>NUM[w]||(w.length>5&&w.endsWith('ing')?w.slice(0,-3).replace(/([bdgmnprt])\1$/,'$1'):w.length>4&&w.endsWith('ies')?w.slice(0,-3)+'y':w.length>4&&/(ch|sh|x|ss|z)es$/.test(w)?w.slice(0,-2):w.length>3&&w.endsWith('s')&&!w.endsWith('ss')?w.slice(0,-1):w).replace(/(..)e$/,'$1');
const words=t=>{const l=String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean),k=l.filter(w=>!STOP.has(w));return (k.length?k:l).map(stem);};
function dist(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=Array.from({length:b.length+1},(_,i)=>i),pp=null;
 for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(pp&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],pp[j-2]+1);}pp=p;p=c;}return p[b.length];}
// same word, a typo allowed (one letter from four letters on, two from eight on); the first letter has to be right in short ones
const same=(a,b)=>a===b||(Math.min(a.length,b.length)>=4&&!/\d/.test(a+b)&&(a[0]===b[0]||Math.min(a.length,b.length)>=6)&&dist(a,b,Math.min(a.length,b.length)>=8?2:1)<=(Math.min(a.length,b.length)>=8?2:1));
// how well what they typed fits one phrase: 0 = no, up to 1 = exactly it
function fit(T,phrase){const K=words(phrase);if(!T.length||!K.length)return 0;const j=T.join(''),kj=K.join('');if(j===kj)return 1;if(same(j,kj)&&j.length>=5)return .95;
 const inT=K.every(k=>T.some(t=>same(t,k))),inK=T.every(t=>K.some(k=>same(t,k)));if(inT&&inK)return .97;
 // they said more than the phrase ("my car keys" for "keys"): fine, a little less sure the more they added
 if(inT)return .6+.3*kj.length/Math.max(kj.length,j.length);
 // they said part of it ("teeth" for "brush teeth"): the main word has to be there
 if(inK&&j.length>=3){const share=j.length/kj.length;return share>=.45?.5+.3*share:0;}return 0;}
// which answer is it? -> index in q.a or -1. Exact beats loose; the higher answer wins a tie
function match(q,text){const T=words(text);let best=-1,top=.55;q.a.forEach((a,i)=>{const s=Math.max(...[a.say,...a.syn].map(p=>fit(T,p)));if(s>top+1e-9){top=s;best=i;}});return best;}
// open a survey question up for play: every answer with all the other words that count for it (its own, the halves of "purse/wallet", and
// the shared table SAME, squabbleWords.js). A word that would land on another answer, or take a word away from one, is left out.
function survey(raw,SAME){const q={...raw,a:raw.a.map(a=>({...a,syn:[]}))},ok=()=>q.a.every((a,i)=>match(q,a.say)===i),add=(i,w)=>{const a=q.a[i];if(!w||w===a.say||a.syn.includes(w)||match(q,w)===i&&fit(words(w),a.say)>=.9)return;
  if(q.a.some((b,j)=>j!==i&&[b.say,...b.syn].some(p=>words(p).join('')===words(w).join(''))))return;a.syn.push(w);if(match(q,w)!==i||!ok())a.syn.pop();};
 raw.a.forEach((a,i)=>a.syn.forEach(w=>add(i,w)));raw.a.forEach((a,i)=>{if(a.say.includes('/'))a.say.split('/').forEach(w=>add(i,w.trim()));});
 raw.a.forEach((a,i)=>{for(const k of [a.say.toLowerCase(),...a.say.toLowerCase().split('/')])for(const w of SAME.get(k.trim())||[])add(i,w);});return q;}
// what a computer family says: an answer still on the board (popular ones first) or a miss. known = how many are open already
function cpuAnswer(q,open,skill,rand,used=new Set()){const left=q.a.map((a,i)=>i).filter(i=>!open.has(i)),p=Math.max(.12,.5+skill*.4-open.size*.075);
 if(left.length&&rand()<p){let sum=left.reduce((s,i)=>s+q.a[i].pts+3,0),r=rand()*sum;for(const i of left){r-=q.a[i].pts+3;if(r<=0)return {i,text:q.a[i].say};}return {i:left[0],text:q.a[left[0]].say};}
 const w=(q.w||[]).filter(x=>!used.has(x));if(w.length){const t=w[Math.floor(rand()*w.length)];used.add(t);return {i:-1,text:t};}return {i:-1,text:['Uh... a sandwich?','I panicked. A lamp.','My cousin Steve.','Pass. Can I say pass?'][Math.floor(rand()*4)]};}
const roundMult=r=>MULT[Math.min(r,MULT.length-1)];
Object.assign(exports,{GOAL,MULT,STRIKES,FIVE_GOAL,FIVE_PRIZE,FIVE_POINT,FIVE_SECS,words,match,survey,cpuAnswer,roundMult});
