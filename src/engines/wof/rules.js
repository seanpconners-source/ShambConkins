// WHEEL OF FORTUNE rules (the 2010s show with our early-2000s Pat & Vanna): the puzzle board, the wheel by round, letters, the computer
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
// THE WHEEL (Dec 21, owner: exactly like the real show; the 2010s template, Season 33, docs/WOF-REAL-SHOW.md). 24 wedges clockwise
// from wedge 0 = the top value. Every round uses the same template: the top value is $2,500 / $3,500 / $3,500 / $5,000, the yellow
// $600 is $900 in round 3, and each round lays its own pieces over cash wedges ("cardboard": Wild Card, Gift Tag, the Prize, the
// Million-Dollar Wedge, two Mystery Wedges, Express, the 1/2 CAR tags). Colours: the wheel's flat paints.
const COLS={red:'#e0262b',orange:'#f47b20',yellow:'#ffe33b',green:'#34a85f',blue:'#6cc3ee',purple:'#a68ad8',pink:'#f59cbf',black:'#0b0b0c',cream:'#f4f1d6',gold:'#d6a72e',silver:'#c9ced6',lime:'#9be23c'};
const TEMPLATE=[['top','top'],[500,'green'],[600,'yellow'],[700,'red'],[600,'blue'],[650,'orange'],[500,'purple'],[700,'yellow'],[500,'pink'],[900,'red'],[550,'blue'],['BANKRUPT','black'],
 [650,'green'],[600,'pink'],[500,'purple'],['FREE PLAY','yellow'],[800,'red'],['LOSE A TURN','cream'],[700,'blue'],[500,'orange'],[800,'green'],[500,'pink'],[650,'purple'],['BANKRUPT','black']];
const TOPS=[2500,3500,3500,5000];
// the round's pieces: [wedge index, piece]; rounds 1-3 keep the Wild Card and the Million wedge until somebody keeps them
const PIECES=[[[1,'WILD CARD'],[14,'GIFT TAG'],[6,'PRIZE'],[8,'MILLION']],
 [[1,'WILD CARD'],[8,'MILLION'],[4,'MYSTERY'],[18,'MYSTERY'],[19,'1/2 CAR'],[13,'1/2 CAR']],
 [[1,'WILD CARD'],[8,'MILLION'],[3,'EXPRESS'],[19,'1/2 CAR'],[13,'1/2 CAR']],[]];
const KINDS=['BANKRUPT','LOSE A TURN','FREE PLAY'];
function makeWheel(round){const r=Math.min(3,round);return TEMPLATE.map(([v,col],i)=>{const w=v==='top'?{v:TOPS[r],col:r===3?'silver':'gold',top:true}:KINDS.includes(v)?{k:v,col}:{v:i===2&&r===2?900:v,col};
  const pc=PIECES[r].find(p=>p[0]===i);if(pc)w.piece=pc[1];w.label=w.k||('$'+w.v);return w;});}
const WHEELS=[0,1,2,3].map(makeWheel);
const wheelFor=round=>WHEELS[Math.min(WHEELS.length-1,round)];
// the three flippers (red, yellow, blue) sit over the wheel in front of each contestant: the yellow one at the top, the others
// 2.5 wedges either side; a spin is read at the spinner's own flipper
const SEAT_OFF=[-2.5*Math.PI*2/24,0,2.5*Math.PI*2/24];
// the Million-Dollar Wedge is a one-peg-wide ONE MILLION between two one-peg-wide BANKRUPTs: where in the wedge did it stop
function millionPart(f){return f<1/3?'BANKRUPT':f<2/3?'MILLION':'BANKRUPT';}
// which wedge is under the pointer when the wheel is at angle a (radians, clockwise; wedge 0 centred at the top at a=0)
function wedgeAt(wheel,a){const n=wheel.length,s=Math.PI*2/n;let x=(-a)%(Math.PI*2);if(x<0)x+=Math.PI*2;return Math.floor((x+s/2)/s)%n;}
function spotAt(wheel,a,seat=1){const n=wheel.length,sz=Math.PI*2/n;let x=(SEAT_OFF[seat]-a)%(Math.PI*2);if(x<0)x+=Math.PI*2;const u=(x+sz/2)/sz;const i=Math.floor(u)%n;return {i,f:u-Math.floor(u)};}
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
// the Bonus Wheel (Season 33): 24 envelopes, mostly the season's minimum $33,000, more cash, two cars and one $100,000 (the
// $1,000,000 envelope takes its place when the winner kept the Million-Dollar Wedge)
const BONUS_WHEEL=['33,000','40,000','CAR','33,000','45,000','33,000','50,000','33,000','CAR','40,000','33,000','100,000','33,000','45,000','33,000','40,000','CAR','33,000','50,000','33,000','40,000','33,000','45,000','33,000'];
const BONUS_PRIZES=[{v:33000,label:'$33,000'},{v:40000,label:'$40,000'},{v:45000,label:'$45,000'},{v:50000,label:'$50,000'},{v:15000,label:'A FORD FIESTA',car:true},{v:100000,label:'$100,000'}];
const bonusPrize=(label,million)=>label==='CAR'?BONUS_PRIZES[4]:label==='100,000'&&million?{v:1000000,label:'$1,000,000',million:true}:{v:+label.replace(/,/g,''),label:'$'+label};
// a typed solve: same letters, spaces and punctuation don't matter
const norm=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'');
const isAnswer=(guess,text)=>norm(guess)===norm(text);
Object.assign(exports,{COLS,TEMPLATE,TOPS,PIECES,makeWheel,SEAT_OFF,millionPart,spotAt,BONUS_WHEEL,bonusPrize,ROWS,LETTERS,VOWELS,CONSONANTS,isLetter,layout,shown,solved,countOf,blanksLeft,WHEELS,wheelFor,wedgeAt,spinEnd,angleAt,cpuMove,pickConsonant,pickVowel,cpuBuzzAt,BONUS_PRIZES,isAnswer,norm,CON_ORDER});
