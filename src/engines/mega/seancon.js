// The company logo before the title of Mega Mylo (owner, Dec 28: "the Capcom logo at the beginning but it says seancon", with the jingle from his own covers):
// fat round yellow letters with a blue edge on black, our own shapes. The jingle (mm-logo, 3.4 s) is a run of notes 0.08 s apart from NOTE0, then one last chord at CHORD:
// every third note a letter lands, all of them run through the colours, and on the chord they turn yellow and a gleam goes over them.
const NOTE0=.12,BEAT=.08,CHORD=2.1,LEN=3.5,WORD='SEANCON';
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
// letters in a box 100 high: [width, path]; holes are cut with the even-odd rule
const C_=r=>{const p=(a,R,cx=50)=>`${(cx+Math.cos(a)*R).toFixed(1)} ${(50+Math.sin(a)*R).toFixed(1)}`,a=.6,b=.95;return `M${p(a,50)}A50 50 0 1 1 ${p(-a,50)}L${p(-b,r,53)}A${r} ${r} 0 1 0 ${p(b,r,53)}Z`;};
const SHAPES={S:[98,'M94 31C91 9 73 0 50 0C21 0 1 10 1 32C1 54 23 58 46 61C58 63 62 65 62 70C62 75 56 77 49 77C40 77 36 73 35 67L0 67C1 90 21 100 50 100C79 100 98 90 98 67C98 46 76 41 54 38C42 36 38 34 38 30C38 25 43 23 49 23C56 23 60 26 61 31Z'],
 E:[90,'M34 0L90 0L90 26L42 26Q37 26 37 31L37 38L82 38L82 62L37 62L37 69Q37 74 42 74L90 74L90 100L34 100Q0 100 0 66L0 34Q0 0 34 0Z'],
 A:[112,'M40 0L72 0Q77 0 79 5L112 100L74 100L69 83L43 83L38 100L0 100L33 5Q35 0 40 0ZM56 32L64 60L48 60Z'],
 N:[104,'M0 0L38 0L69 50L69 0L104 0L104 100L66 100L35 50L35 100L0 100Z'],C:[96,C_(17)],O:[104,'M52 0A52 50 0 1 0 52 100A52 50 0 1 0 52 0ZM52 30A15 20 0 1 1 52 70A15 20 0 1 1 52 30Z']};
let paths=null;const GAP=13;
function layout(){if(!paths){let X=0;paths=[...WORD].map(c=>{const [w,d]=SHAPES[c],q={x:X,w,p:new Path2D(d)};X+=w+GAP;return q;});paths.wide=X-GAP;}return paths;}
// t = seconds into the jingle
function drawSeancon(x,W,H,t){const L=layout(),k=Math.min(W*.84/L.wide,H*.3/100),X0=W/2-L.wide*k/2,Y0=H*.47-50*k,note=(t-NOTE0)/BEAT,lit=t>=CHORD,u=t-CHORD,out=clamp((LEN-t)/.4,0,1);
 x.save();x.fillStyle='#000';x.fillRect(0,0,W,H);x.globalAlpha=out;x.lineJoin='round';
 if(lit){const g=x.createRadialGradient(W/2,Y0+50*k,1,W/2,Y0+50*k,L.wide*k*.75);g.addColorStop(0,`rgba(40,90,255,${.5*Math.exp(-u*1.6)+.12})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);}
 const each=f=>L.forEach((q,i)=>{const a=note-i*3;if(a<0)return;const e=1-Math.pow(1-clamp(a/3.2,0,1),3);x.save();x.translate(X0+(q.x+q.w/2)*k,Y0+50*k);x.scale(k*(1+(1-e)*2.4),k*(1-(1-e)*.55));x.translate(-q.w/2,-50);x.globalAlpha=out*clamp(e*1.3,0,1);f(q,i,a);x.restore();});
 each((q,i)=>{x.lineWidth=17;x.strokeStyle=lit?'#0b2fae':`hsl(${225-((note+i*2)%24)*4},80%,${22+8*Math.sin(note*.8-i)}%)`;x.stroke(q.p);});
 each((q,i,a)=>{x.lineWidth=9;x.strokeStyle=lit?'#2f6bff':'#1a3fd0';x.stroke(q.p);let g;
  if(lit){g=x.createLinearGradient(0,0,0,100);g.addColorStop(0,'#fff69a');g.addColorStop(.42,'#ffe11c');g.addColorStop(.58,'#ffc400');g.addColorStop(1,'#ff9a00');}
  else{/* the run: one colour step a note, a wave from left to right */const h=Math.floor(note)*26-i*30;g=x.createLinearGradient(0,0,0,100);g.addColorStop(0,`hsl(${h},95%,82%)`);g.addColorStop(.5,`hsl(${h+20},95%,58%)`);g.addColorStop(1,`hsl(${h+45},90%,42%)`);}
  x.fillStyle=g;x.fill(q.p,'evenodd');const w=lit?Math.exp(-u*5):clamp(1-a/3,0,1);if(w>.02){x.fillStyle=`rgba(255,255,255,${w})`;x.fill(q.p,'evenodd');}
  // the gleam
  if(lit&&u>.18&&u<1){x.clip(q.p,'evenodd');const gx=(u-.18)/.62*(L.wide+160)-80-q.x;x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.moveTo(gx,-2);x.lineTo(gx+34,-2);x.lineTo(gx+4,102);x.lineTo(gx-30,102);x.fill();x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.moveTo(gx+46,-2);x.lineTo(gx+56,-2);x.lineTo(gx+26,102);x.lineTo(gx+16,102);x.fill();}});
 // a star where the gleam leaves
 const s=u>.66?Math.max(0,Math.sin(clamp((u-.66)/.5,0,1)*Math.PI)):0;if(s>0){x.translate(X0+(L.wide-4)*k,Y0+6*k);x.rotate(u*1.2);x.fillStyle='#fff';const R=62*k*s;x.beginPath();for(let i=0;i<8;i++){const r=i%2?R*.1:R,a=i*Math.PI/4;x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.fill();}
 x.restore();}
Object.assign(exports,{drawSeancon,LEN});
