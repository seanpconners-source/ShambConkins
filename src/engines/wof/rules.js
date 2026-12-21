// WHEEL OF FORTUNE rules (the early 2000s show, Pat & Vanna): the puzzle board, the wheel by round, letters, the computer
// contestant's play. No DOM: tests/wof-rules.mjs runs it in Node.
// Board = four rows of trilons, 12 / 14 / 14 / 12 (rows 0 and 3 start one space in), so a 14-wide grid with the corners out.
const ROWS=[[1,12],[0,14],[0,14],[1,12]];// [first column, length]
const LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ',VOWELS='AEIOU',CONSONANTS=[...LETTERS].filter(c=>!VOWELS.includes(c)).join('');
const isLetter=c=>c>='A'&&c<='Z';
// lay a puzzle out on the board: words never split, each line centred in its row, one-line puzzles on row 1 or 2, two lines on
// rows 1-2, three lines on rows 0-2 (or 1-3 if the first one is too long for row 0), four on all. Returns {cells:[{r,c,ch}], lines}
function layout(text){const words=text.split(' ');
 for(const rows of [[1],[2],[1,2],[0,1,2],[1,2,3],[0,1,2,3]]){const lines=[];let w=0;
  for(const r of rows){const max=ROWS[r][1];let line='';while(w<words.length&&(line?line.length+1:0)+words[w].length<=max){line+=(line?' ':'')+words[w];w++;}if(!line)break;lines.push([r,line]);}
  if(w===words.length&&lines.length===rows.length){// balance two-line puzzles a little (the show splits evenly when it can)
   const cells=[];for(const [r,line] of lines){const [c0,n]=ROWS[r],start=c0+Math.floor((n-line.length)/2);[...line].forEach((ch,i)=>{if(ch!==' ')cells.push({r,c:start+i,ch});});}
   return {cells,lines:lines.map(l=>l[1])};}}
 return null;}
// what's showing: letters called (and punctuation, which is always up)
const shown=(ch,called)=>!isLetter(ch)||called.has(ch);
const solved=(cells,called)=>cells.every(c=>shown(c.ch,called));
const countOf=(text,ch)=>[...text].filter(c=>c===ch).length;
const blanksLeft=(cells,called)=>cells.filter(c=>!shown(c.ch,called)).length;
// THE WHEEL, 24 wedges a round (early 2000s: top dollar $2,500 in round 1, $3,500 in rounds 2-3, $5,000 in round 4; two
// BANKRUPTs and a LOSE A TURN; FREE SPIN in round 1; the PRIZE wedge (a trip) and the WILD CARD in rounds 1-2)
const W=(...a)=>a.map(v=>typeof v==='number'?{v,label:'$'+v}:{k:v,label:v});
const WHEELS=[
 W(2500,600,700,600,650,500,700,'BANKRUPT',600,550,500,600,300,650,'FREE SPIN',700,'LOSE A TURN',800,500,650,'WILD CARD',900,'BANKRUPT','PRIZE'),
 W(3500,600,700,600,650,500,700,'BANKRUPT',600,550,500,600,400,650,'PRIZE',700,'LOSE A TURN',800,500,650,'WILD CARD',900,'BANKRUPT',300),
 W(3500,600,700,600,650,500,700,'BANKRUPT',600,550,500,600,450,650,850,700,'LOSE A TURN',800,500,650,500,900,'BANKRUPT',300),
 W(5000,600,700,600,650,500,700,'BANKRUPT',600,550,500,600,450,650,850,700,'LOSE A TURN',800,500,650,500,900,'BANKRUPT',300)];
const wheelFor=round=>WHEELS[Math.min(WHEELS.length-1,round)];
// which wedge is under the pointer when the wheel is at angle a (radians, clockwise; wedge 0 centred at the top at a=0)
function wedgeAt(wheel,a){const n=wheel.length,s=Math.PI*2/n;let x=(-a)%(Math.PI*2);if(x<0)x+=Math.PI*2;return Math.floor((x+s/2)/s)%n;}
// the spin: start speed w0 (rad/s), friction like the real wheel (it coasts, then clicks to a stop). Returns {end, dur}
const FRICTION=.55,DRAG=.06;
function spinEnd(a0,w0){let a=a0,w=w0,t=0;const dt=1/120;while(w>.02&&t<20){w-=(FRICTION+DRAG*w)*dt;a+=w*dt;t+=dt;}return {end:a,dur:t};}
function angleAt(a0,w0,t){let a=a0,w=w0,tt=0;const dt=1/120;while(w>.02&&tt<t){w-=(FRICTION+DRAG*w)*dt;a+=w*dt;tt+=dt;}return a;}
// the letters people call, most likely first (frequency in puzzle answers), for the computer contestant
const CON_ORDER='TNSRHLDCMGPBFYWKVJXZQ',VOW_ORDER='EAOIU';
// computer contestant (skill 0..1): what it does on its turn. Knows the answer as the board fills; solves when sure enough
function cpuMove(text,cells,called,money,skill,rand){const left=blanksLeft(cells,called),total=cells.filter(c=>isLetter(c.ch)).length,frac=left/Math.max(1,total);
 const unknown=new Set(cells.filter(c=>!shown(c.ch,called)).map(c=>c.ch));
 if(!unknown.size)return {solve:true};
 // solve once enough is up (a better player sees it sooner); also if only vowels are left and it can't buy them
 const sure=frac<=.28+.3*skill||unknown.size<=1&&rand()<.6+skill*.4;if(sure)return {solve:true};
 const conLeft=[...unknown].some(c=>!VOWELS.includes(c));
 if(!conLeft)return money>=250?{vowel:pickVowel(called,text,skill,rand)}:{solve:true};
 // buy a vowel now and then when there's money and the board needs one
 if(money>=250&&rand()<.25+.2*skill&&[...VOWELS].some(v=>!called.has(v)))return {vowel:pickVowel(called,text,skill,rand)};
 return {spin:true};}
function pickVowel(called,text,skill,rand){const open=[...VOW_ORDER].filter(v=>!called.has(v));const smart=open.filter(v=>text.includes(v));return (rand()<.45+.5*skill&&smart.length?smart:open)[0]||open[0];}
function pickConsonant(called,text,skill,rand){const open=[...CON_ORDER].filter(c=>!called.has(c));const smart=open.filter(c=>text.includes(c));
 // a good player calls letters that are there; everybody calls the common ones first
 if(smart.length&&rand()<.4+.5*skill)return smart[Math.floor(rand()*Math.min(3,smart.length))];return open[Math.floor(rand()*Math.min(4,open.length))];}
// toss-up: the computer buzzes in once this much of the puzzle is up
const cpuBuzzAt=(skill,rand)=>.42+.4*(1-skill)+rand()*.18;
// the Bonus Round prize envelopes (the early 2000s bonus wheel: cash, a car, and the big one)
const BONUS_PRIZES=[{v:25000,label:'$25,000'},{v:30000,label:'$30,000'},{v:35000,label:'$35,000'},{v:40000,label:'$40,000'},{v:45000,label:'$45,000'},{v:30000,label:'A NEW CAR',car:true},{v:100000,label:'$100,000'}];
// a typed solve: same letters, spaces and punctuation don't matter
const norm=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'');
const isAnswer=(guess,text)=>norm(guess)===norm(text);
Object.assign(exports,{ROWS,LETTERS,VOWELS,CONSONANTS,isLetter,layout,shown,solved,countOf,blanksLeft,WHEELS,wheelFor,wedgeAt,spinEnd,angleAt,cpuMove,pickConsonant,pickVowel,cpuBuzzAt,BONUS_PRIZES,isAnswer,norm,CON_ORDER});
