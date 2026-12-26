// FAMILY SQUABBLE: the rules and the ear. Pure functions (tests/squabble-rules.mjs).
const GOAL=300,MULT=[1,1,2,3,3],STRIKES=3,FIVE_GOAL=200,FIVE_PRIZE=10000,FIVE_POINT=5,FIVE_SECS=[45,55];
const {MEANINGS,VERBS}=require('src/data/squabbleMeanings.js');
const STOP=new Set('a an the my your his her their our some to of in on at is it its it\'s and or for with i im you we they he she do does get go going be being was are that this something really probably maybe um uh like'.split(' '));
const NUM={zero:'0',one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9',ten:'10',eleven:'11',twelve:'12'};
// one shape for all forms of a word: hats = hat, making = make, stopped = stop, mice = mouse (but hat is not hate, wine is not win, a cloth is not clothes)
const undo=w=>w.replace(/([bdgmnprt])\1$/,'$1'),SHORT=/^[^aeiou]*[aeiou][^aeiouwxy]$/,ODD={clothes:'clothe',clothing:'clothe',knives:'knife',wives:'wife',leaves:'leaf',wolves:'wolf',loaves:'loaf',scarves:'scarf',shelves:'shelf',elves:'elf',calves:'calf',thieves:'thief',hooves:'hoof',mice:'mouse',geese:'goose',teeth:'tooth',feet:'foot',men:'man',women:'woman',
 ate:'eat',drank:'drink',drove:'drive',ran:'run',stole:'steal',sang:'sing',swam:'swim',slept:'sleep',bought:'buy',brought:'bring',fell:'fall',forgot:'forget',using:'use',goes:'go',does:'do',dying:'die',lying:'lie',tying:'tie'},AS_IS=new Set('clothe cloth earring stocking evening morning building ceiling something nothing anything everything hundred wicked sacred string spring naked'.split(' '));
const stem=w=>{w=NUM[w]||ODD[w]||w;if(w.length>4&&/(ch|sh|x|ss|z)es$/.test(w))w=w.slice(0,-2);else if(w.length>3&&w.endsWith('s')&&!/(ss|us|is)$/.test(w))w=w.slice(0,-1);
 if(AS_IS.has(w))return w;let cut='';if(w.length>5&&w.endsWith('ied'))w=w.slice(0,-3)+'y';else if(w.length>5&&w.endsWith('ing'))cut=w.slice(0,-3);else if(w.length>5&&/[^e]ed$/.test(w))cut=w.slice(0,-2);
 if(/[aeiouy]/.test(cut)){const u=undo(cut);w=u===cut&&SHORT.test(u)?u+'e':u;}if(w.length>3&&w.endsWith('ie'))return w.slice(0,-2)+'y';return w.length>3&&w.endsWith('e')&&!SHORT.test(w.slice(0,-1))?w.slice(0,-1):w;};
const said=new Map(),words=t=>{let r=said.get(t);if(!r){r=split(t);if(said.size>40000)said.clear();said.set(t,r);}return r;},split=t=>{const l=String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean),k=l.filter(w=>!STOP.has(w));return (k.length?k:l).map(stem);};
function dist(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=Array.from({length:b.length+1},(_,i)=>i),pp=null;
 for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(pp&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],pp[j-2]+1);}pp=p;p=c;}return p[b.length];}
// same word, a typo allowed (one letter from four letters on, two from eight on); the first letter has to be right in short ones. Two real
// words are never a typo of each other ("house" is not "horse"): KNOWN = every word of the answers and the meanings
const same=(a,b)=>a===b||!(KNOWN.has(a)&&KNOWN.has(b))&&(Math.min(a.length,b.length)>=4&&!/\d/.test(a+b)&&(a[0]===b[0]||Math.min(a.length,b.length)>=6)&&dist(a,b,Math.min(a.length,b.length)>=8?2:1)<=(Math.min(a.length,b.length)>=8?2:1));
// how well what they typed fits one phrase: 0 = no, up to 1 = exactly it
function fit(T,phrase){const K=words(phrase);if(!T.length||!K.length)return 0;const j=T.join(''),kj=K.join('');if(j===kj)return 1;if(same(j,kj)&&j.length>=5)return .95;
 const inT=K.every(k=>T.some(t=>same(t,k))),inK=T.every(t=>K.some(k=>same(t,k)));if(inT&&inK)return .97;
 // they said more than the phrase ("my car keys" for "keys"): fine, a little less sure the more they added
 if(inT)return .6+.3*kj.length/Math.max(kj.length,j.length);
 // they said part of it ("teeth" for "brush teeth"): the main word has to be there
 if(inK&&j.length>=3){const share=j.length/kj.length;return share>=.45?.5+.3*share:0;}return 0;}
// WHAT IT MEANS (owner, Dec 26: "pull shades" is "close shades"): a phrase = its words, or its words with known phrases joined ("throw up" = one
// thing); two of them mean the same when every word of one has a partner in the other: the same word, or one from the same pool of
// squabbleMeanings.js. Always worth less than the very words, so the closest answer on the board still wins.
const KNOWN=new Set(),POOL=new Map(),KIND=new Map(),LONG=new Map(),ART=new Set('a an the my your his her their our some to of it its and or for with i im you we they he she that this these those um uh like is are was were am really probably maybe just something'.split(' ')),SMALL=new Set('on in at get go do does be being been got getting going doing'.split(' ').concat(MEANINGS.light)),NOT=new Set(MEANINGS.not),VERB=new Set(VERBS.map(stem)),PLAIN=new Set('old new big little small large huge nice good bad great favorite expensive cheap fancy dirty hot cold red blue black white green pink real loud long short young beautiful pretty ugly stupid best cool plain regular fresh first'.split(' ').map(stem));
const raw=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2019']/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(w=>w&&!ART.has(w)),toks=t=>raw(t).map(w=>SMALL.has(w)||NOT.has(w)?w:stem(w)),bare=l=>{const k=l.filter(w=>!SMALL.has(w));return k.length?k:l;};
// "throw up": found in a phrase as it stands, or without its small words
const join=(l,by)=>{const o=[];for(let i=0;i<l.length;){let n=Math.min(6,l.length-i);while(n>1&&!by.has(l.slice(i,i+n).join(' ')))n--;o.push(n>1?by.get(l.slice(i,i+n).join(' ')):l[i]);i+=n;}return o;};
const FULL=new Map(),BARE=new Map();
function key(t){const l=toks(t),k=l.join(' ');if(l.length>1){FULL.set(k,k);const b=bare(l);if(b.length>1&&!BARE.has(b.join(' ')))BARE.set(b.join(' '),k);if(l.length===2)LONG.set(l.join(''),k);}else if(k)KNOWN.add(k);return k;}
MEANINGS.alike.forEach((l,n)=>{for(const w of l){const k=key(w);if(k)(POOL.get(k)||POOL.set(k,new Set()).get(k)).add(n);}});
MEANINGS.kinds.forEach(([g,l])=>{const k=key(g);for(const w of l){const q=key(w);(KIND.get(q)||KIND.set(q,new Set()).get(q)).add(k);}});
const learn=t=>{for(const w of toks(t))KNOWN.add(w);};
const seen=new Map();
// the ways to read a phrase: [words as they are, known phrases joined], and whether all of it is one known phrase
function read(t){let r=seen.get(t);if(r)return r;const l=toks(t).map(w=>LONG.has(w)&&!POOL.has(w)?LONG.get(w):w),a=bare(l),b=join(bare(join(l,FULL)),BARE);r={ways:a.join('|')===b.join('|')?[a]:[a,b],one:b.length===1&&(b[0].includes(' ')||a.length===1)};if(seen.size>60000)seen.clear();seen.set(t,r);return r;}
const share=(a,b)=>{const x=POOL.get(a),y=POOL.get(b);if(!x||!y)return false;for(const n of x)if(y.has(n))return true;return false;};
// a word nobody knows may be a typo of one in the other's pools
const near=(t,k)=>{if(KNOWN.has(t)||t.length<4||t.includes(' ')||!POOL.has(k))return false;for(const n of POOL.get(k))for(const w of MEANINGS.alike[n]){const q=toks(w);if(q.length===1&&same(t,q[0]))return true;}return false;};
// 1 = means it, .9 = is one of them (a rose is a flower), 0 = no. t = what they said, k = the survey's word
const alike=(t,k)=>same(t,k)||NOT.has(t)&&NOT.has(k)||share(t,k)||near(t,k)?1:KIND.get(t)?.has(k)||[...KIND.get(t)||[]].some(g=>share(g,k)&&!KIND.get(k)?.has(g))?.9:0;
function means(text,phrase){const A=read(text),B=read(phrase);let best=0;for(const T of A.ways)for(const K of B.ways){if(!T.length||!K.length)continue;const t=T.map(x=>Math.max(...K.map(k=>alike(x,k)))),k=K.map(y=>Math.max(...T.map(x=>alike(x,y)))),lt=T.filter((x,i)=>!t[i]),lk=K.filter((x,i)=>!k[i]);
  if(!lt.length&&!lk.length){best=Math.max(best,.9*Math.min(...t,...k));continue;}if(lt.some(x=>NOT.has(x))||lk.some(x=>NOT.has(x))||Math.min(...t.filter(Boolean),...k.filter(Boolean),1)<1)continue;
  // more than the answer ("an old automobile" for "car"): its last word has to be the one that fits, the rest what you do with
  // it or a plain adjective, and not a known phrase of its own ("hot dog")
  if(!lk.length&&t[t.length-1]&&lt.every(x=>VERB.has(x)||!A.one&&PLAIN.has(x)))best=Math.max(best,.72-.06*lt.length);
  // less than the answer ("blinds" for "close shades"): only what you do with it may be missing
  if(k[k.length-1]&&lk.length&&lk.every(x=>VERB.has(x))&&(!lt.length||t[t.length-1]&&!A.one&&lt.every(x=>PLAIN.has(x))))best=Math.max(best,lt.length?.58:.62);}return best;}
// a.own = the pool of acceptable answers written for this very answer (squabbleQuestions.js): what those mean counts too.
// which answer is it? -> index in q.a or -1. Exact beats loose; the higher answer wins a tie
function match(q,text){const T=words(text);let best=-1,top=.55;q.a.forEach((a,i)=>{let s=0;for(const p of [a.say,...a.syn])s=Math.max(s,fit(T,p));if(s<.9){for(const p of a.say.includes('/')?[a.say,...a.say.split('/')]:[a.say])s=Math.max(s,means(text,p));if(s<.85)for(const p of a.own||[])s=Math.max(s,.94*means(text,p));}if(s>top+1e-9){top=s;best=i;}});return best;}
// open a survey question up for play: every answer with all the other words that count for it (its own, the halves of "purse/wallet", and
// the shared table SAME, squabbleWords.js). A word that would land on another answer, or take a word away from one, is left out.
function survey(raw,SAME){const q={...raw,a:raw.a.map(a=>({...a,syn:[]}))},add=(i,w)=>{const a=q.a[i];if(!w||w===a.say||a.syn.includes(w)||fit(words(w),a.say)>=.9&&match(q,w)===i)return;
  const k=words(w).join('');if(!q.a.some((b,j)=>j!==i&&[b.say,...b.syn].some(p=>words(p).join('')===k)))a.syn.push(w);};
 raw.a.forEach((a,i)=>a.syn.forEach(w=>add(i,w)));q.a.forEach(a=>a.own=[...a.syn]);raw.a.forEach((a,i)=>{if(a.say.includes('/'))a.say.split('/').forEach(w=>add(i,w.trim()));});
 raw.a.forEach((a,i)=>{for(const k of [a.say.toLowerCase(),...a.say.toLowerCase().split('/')])for(const w of SAME.get(k.trim())||[])add(i,w);});return q;}
// what a computer family says: an answer still on the board (popular ones first) or a miss. known = how many are open already
function cpuAnswer(q,open,skill,rand,used=new Set()){const left=q.a.map((a,i)=>i).filter(i=>!open.has(i)),p=Math.max(.12,.5+skill*.4-open.size*.075);
 if(left.length&&rand()<p){let sum=left.reduce((s,i)=>s+q.a[i].pts+3,0),r=rand()*sum;for(const i of left){r-=q.a[i].pts+3;if(r<=0)return {i,text:q.a[i].say};}return {i:left[0],text:q.a[left[0]].say};}
 const w=(q.w||[]).filter(x=>!used.has(x));if(w.length){const t=w[Math.floor(rand()*w.length)];used.add(t);return {i:-1,text:t};}return {i:-1,text:['Uh... a sandwich?','I panicked. A lamp.','My cousin Steve.','Pass. Can I say pass?'][Math.floor(rand()*4)]};}
const roundMult=r=>MULT[Math.min(r,MULT.length-1)];
Object.assign(exports,{GOAL,MULT,STRIKES,FIVE_GOAL,FIVE_PRIZE,FIVE_POINT,FIVE_SECS,words,fit,match,means,learn,survey,cpuAnswer,roundMult});
