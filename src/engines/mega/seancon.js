// The company logo before the title of Mega Mylo (owner, Dec 28: "the Capcom logo at the beginning but it says seancon", then "more of a parody of the Capcom logo.
// Needs to look closer"): fat flat yellow letters with slab feet and hooked ends in one solid blue block, all seven drawn here by hand in that style.
// The jingle (mm-logo, 3.4 s) is a run of notes 0.08 s apart from NOTE0, then one last chord at CHORD: every third note a letter lands in the colours of the run,
// on the chord the word flashes and stays yellow on blue, and a gleam goes over it.
const NOTE0=.12,BEAT=.08,CHORD=2.1,LEN=3.5,WORD='SEANCON',YELLOW='#ffcb08',BLUE='#0d4fa8',EDGE=23.5;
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
// t = seconds into the jingle
function drawSeancon(x,W,H,t){const L=layout(),k=Math.min(W*.88/(L.wide+24),H*.36/100),X0=W/2-L.wide*k/2,Y0=H*.47-50*k,note=(t-NOTE0)/BEAT,lit=t>=CHORD,u=t-CHORD,out=clamp((LEN-t)/.4,0,1);
 x.save();x.fillStyle='#000';x.fillRect(0,0,W,H);x.lineJoin='miter';x.miterLimit=3;
 const each=f=>L.forEach((q,i)=>{const a=note-i*3;if(a<0)return;const e=1-Math.pow(1-clamp(a/3,0,1),3);x.save();x.translate(X0+(q.x+q.w/2)*k,Y0+50*k);x.scale(k*(1+(1-e)*1.8),k*(1-(1-e)*.4));x.translate(-q.w/2,-50);f(q,i,a,e);x.restore();});
 // the blue block first, for the whole word, so no letter's edge ever lies on its neighbour
 each(q=>{x.lineWidth=EDGE;x.strokeStyle=BLUE;x.stroke(q.p);x.fillStyle=BLUE;x.fill(q.p);const b=POCKET[q.c];if(b)x.fillRect(...b);});
 each((q,i,a,e)=>{x.globalAlpha=clamp(e*1.3,0,1);if(lit)x.fillStyle=YELLOW;else{/* the run: one colour step a note, a wave from left to right */const h=Math.floor(note)*26-i*30,g=x.createLinearGradient(0,0,0,100);g.addColorStop(0,`hsl(${h},95%,80%)`);g.addColorStop(.55,`hsl(${h+15},95%,58%)`);g.addColorStop(1,`hsl(${h+35},92%,46%)`);x.fillStyle=g;}
  x.fill(q.p,'evenodd');const w=lit?Math.exp(-u*6):clamp(1-a/3,0,1);if(w>.02){x.fillStyle=`rgba(255,255,255,${w})`;x.fill(q.p,'evenodd');}
  // the gleam
  if(lit&&u>.18&&u<1){x.clip(q.p,'evenodd');const gx=(u-.18)/.62*(L.wide+160)-80-q.x;x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.moveTo(gx,-5);x.lineTo(gx+34,-5);x.lineTo(gx+4,105);x.lineTo(gx-30,105);x.fill();x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.moveTo(gx+46,-5);x.lineTo(gx+56,-5);x.lineTo(gx+26,105);x.lineTo(gx+16,105);x.fill();}});
 // the little mark in its circle, an S for Sean
 if(lit){x.save();x.globalAlpha=clamp(u*3,0,1);x.translate(X0+(L.wide+33)*k,Y0+4*k);x.scale(k,k);x.strokeStyle=x.fillStyle=BLUE;x.lineWidth=2.6;x.beginPath();x.arc(0,0,14,0,7);x.stroke();x.scale(.185,.185);x.translate(-45,-50);x.fill(L[0].p,'evenodd');x.restore();}
 // a star where the gleam leaves
 const s=u>.66?Math.max(0,Math.sin(clamp((u-.66)/.5,0,1)*Math.PI)):0;if(s>0){x.translate(X0+(L.wide-4)*k,Y0+4*k);x.rotate(u*1.2);x.fillStyle='#fff';const R=62*k*s;x.beginPath();for(let i=0;i<8;i++){const r=i%2?R*.1:R,a=i*Math.PI/4;x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.fill();}
 x.restore();if(out<1){x.fillStyle=`rgba(0,0,0,${1-out})`;x.fillRect(0,0,W,H);}}
Object.assign(exports,{drawSeancon,LEN});
