// The company logo before the title of Mega Mylo, done the way the 16-bit Capcom one was (owner, Dec 28: "it fades in during the sound and shimmers top to bottom on
// the final chime. look at this and match it!!", the SNES logo intro): seven letters drawn here by hand (slab feet, hooked ends) in one solid blue block, filled like
// polished gold in two halves with a hard line across the middle, each half getting lighter downwards. It comes up out of the black in 16 steps while the notes of the
// jingle run (mm-logo, 3.4 s, notes from NOTE0, last chime at CHORD); on the chime the shades roll down through both halves once, white light first, and settle again.
const NOTE0=.12,CHORD=2.1,LEN=3.5,FADE=1.75,SHINE=.95,WORD='SEANCON',BLUE='#2647ad',EDGE=23.5;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
// letters 100 high (round ones a little over): [width, path, gap to the next]; holes are cut with the even-odd rule
const C_='M96 16L78 34.5Q74.5 36.5 71.5 32Q75.5 27 73 21Q69 12 54 12C36 12 27 27 27 46C27 70 42 84.5 63 84.5Q80 84.5 86 75L92 75L92 100L58 100C25 100 0 75 0 47C0 18 25 -3 55 -3C72 -3 88 5 96 16Z';
const N_='M0 0L41 0L80 57L80 17Q80 10 73 8L73 0L112 0L112 8Q105 10 105 17L105 100L79 100L32 35L32 83Q32 90 39 92L39 100L0 100L0 92Q8 90 8 83L8 17Q8 10 0 8Z';
const SHAPES={S:[90,'M85 16L68 33.5Q64.5 35.5 61.5 31Q65 26 62.5 20.5Q58.5 12 46 12C34 12 28 16.5 28 23C28 31 38 33.5 54 37C77 42 90 51 90 69C90 89 74 100 48 100L4 100L4 70L10.5 70Q18 86 41 87C54 87.5 62 83 62 75.5C62 67 52 64.5 37 61C14 56 1 47 1 29C1 10 20 -3 46 -3C62 -3 77 5 85 16Z',11],
 E:[88,'M0 0L84 0L84 31L77 31Q73 17 58 17L33 17L33 40L49 40Q57 40 58 32L65 32L65 67L58 67Q57 58 49 58L33 58L33 83L59 83Q76 83 81 66L88 66L88 100L0 100L0 92Q8 90 8 82L8 18Q8 10 0 8Z',7],
 A:[107,'M39 0L66 0L97 80Q101 91 107 92.5L107 100L68 100L68 92.5Q74.5 90 72 83L65 66L33 66L27 81Q23.5 90 31 92.5L31 100L0 100L0 92.5Q6 90 10 79ZM48.5 21L59 50L38.5 50Z',11],
 N:[112,N_,9],C:[96,C_,9],O:[115,'M57.5 -3A57.5 53.5 0 1 0 57.5 104A57.5 53.5 0 1 0 57.5 -3ZM57.5 13.5C78 13.5 87 31 87 51C87 71 78 87 57.5 87C37 87 28 71 28 51C28 31 37 13.5 57.5 13.5Z',5]};
// what the blue block also covers: the letters' own holes and pockets [x, y, w, h]
const POCKET={S:[6,30,70,60],E:[20,8,62,84],A:[28,55,50,56.7],C:[28,14,76,72],O:[24,8,67,86]};
let paths=null;
function layout(){if(!paths){let X=0;paths=[...WORD].map(c=>{const [w,d,gap]=SHAPES[c],q={x:X,w,c,p:new Path2D(d)};X+=w+gap;return q;});const z=paths[paths.length-1];paths.wide=z.x+z.w;}return paths;}
// the shades of the upper and the lower half, dark to white [r, g, b]; at rest a half goes from its first shade to REST
const GOLD=[[[186,132,12],[232,186,10],[252,232,40],[255,248,170],[255,255,255]],[[104,56,0],[164,100,4],[214,156,34],[246,218,140],[255,250,236]]],REST=.88,MID=52;
const shade=(half,f)=>{const L=GOLD[half],p=clamp(f,0,1)*(L.length-1),i=Math.min(L.length-2,p|0),b=p-i;return `rgb(${L[i].map((v,n)=>Math.round(v+(L[i+1][n]-v)*b))})`;};
// v = 0 the top of a half .. 1 its foot, roll = 0 .. 2 how far the shades have rolled down (up to white and back to dark, round and round)
function bright(v,roll){const s=(((v*REST-roll)%2)+2)%2;return s<1?s:2-s;}
// the word's two layers once per size, sharp at any scale
let art=null;
function word(k){if(art&&art.k===k)return art;const L=layout(),pad=16,w=Math.ceil((L.wide+pad*2)*k),h=Math.ceil((100+pad*2)*k),make=f=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.scale(k,k);x.translate(pad,pad);x.lineJoin='miter';x.miterLimit=3;L.forEach(q=>{x.save();x.translate(q.x,0);f(x,q);x.restore();});return c;};
 return art={k,w,h,pad,gold:make((x,q)=>x.fill(q.p,'evenodd')),back:make((x,q)=>{x.lineWidth=EDGE;x.strokeStyle=x.fillStyle=BLUE;x.stroke(q.p);x.fill(q.p);const b=POCKET[q.c];if(b)x.fillRect(...b);})};}
function paint(A,roll){const g=A.gold.getContext('2d'),top=-3,foot=104,gr=g.createLinearGradient(0,top,0,foot),at=y=>(y-top)/(foot-top);g.globalCompositeOperation='source-in';
 for(let half=0;half<2;half++){const a=half?MID:top,b=half?foot:MID;for(let i=0;i<=16;i++)gr.addColorStop(at(a+(b-a)*i/16),shade(half,bright(i/16,roll)));}
 g.fillStyle=gr;g.fillRect(-A.pad,-A.pad,A.w/A.k,A.h/A.k);A.roll=roll;}
// t = seconds into the jingle
function drawSeancon(x,W,H,t){const L=layout(),dpr=x.getTransform().a||1,k=Math.min(W,H*4/3)*.35/(L.wide+24)/* as wide as the real one on its 4:3 screen (measured: a third) */,A=word(k*dpr),X=W/2-(L.wide/2+A.pad)*k,Y=H*.48-(50+A.pad)*k,w=A.w/dpr,h=A.h/dpr,/* a little ahead, so the white is there with the chime */u=clamp((t-CHORD+.22)/SHINE,0,1),roll=u<1?Math.pow(u,.8)*2:0;
 const up=Math.floor(clamp((t-NOTE0)/FADE,0,1)*16)/16,out=Math.ceil(clamp((LEN-t)/.4,0,1)*16)/16;
 if(A.roll!==roll)paint(A,roll);
 x.save();x.fillStyle='#000';x.fillRect(0,0,W,H);x.drawImage(A.back,X,Y,w,h);x.drawImage(A.gold,X,Y,w,h);
 const dark=1-up*out;if(dark>0){x.fillStyle=`rgba(0,0,0,${dark})`;x.fillRect(0,0,W,H);}x.restore();}
Object.assign(exports,{drawSeancon,LEN});
