// Liar's Dice (Perudo for two), rebuilt for ROADMAP G14: "it should look like the other tables and state the turns and rules
// much more clearly". The table is the one below decks on the Flying Dutchman (Dead Man's Chest): Davy Jones keeps the
// table, real 3D dice (engines/table/dice3d.js) sit under leather cups, the bid lies on a parchment in the middle, and the front of
// house (engines/table/tableGame.js) says whose turn it is and what to do.
// RULES UNCHANGED: 5 dice each, ones are wild, a raise = more dice, or the same number of a higher face; LIAR! turns every
// cup over; the loser of the showdown loses a die and opens the next round; no dice left = you walk the plank.
// Online both phones roll the same hidden dice from the seed, each shows only its own; moves {type:'bid',q,f} / {type:'liar'}.
const {createTable}=require("src/engines/table/tableGame.js");
const D=require("src/engines/table/dice3d.js");
const {audioContext,vibrate}=require("src/audio.js");
const {store}=require("src/state.js");

const START=5;
const choose=(n,k)=>{let c=1;for(let i=0;i<k;i++)c=c*(n-i)/(i+1);return c;};
// chance that n unseen dice hold at least k of a face (that face or a wild one: 1/3 each)
const atLeast=(n,k)=>{if(k<=0)return 1;let p=0;for(let i=k;i<=n;i++)p+=choose(n,i)*(1/3)**i*(2/3)**(n-i);return p;};
const higher=(q,f,bid)=>!bid||q>bid.q||(q===bid.q&&f>bid.f);
// vs CPU: count your own dice, rate each bid by the odds the hidden ones cover the rest, call unlikely bids, else the safest raise
function cpuBid({hand,opp,total,bid,skill,rnd=Math.random}){const own=f=>hand.filter(v=>v===f||v===1).length,odds=(q,f)=>atLeast(opp,q-own(f)),noise=()=>(rnd()-.5)*(1-skill)*.6;
 if(bid&&odds(bid.q,bid.f)<.42+noise())return {type:'liar'};
 const opts=[2,3,4,5,6].map(f=>({f,q:bid?(f>bid.f?bid.q:bid.q+1):Math.max(1,own(f)+Math.floor(opp/3))})).filter(o=>o.q<=total&&higher(o.q,o.f,bid));
 if(!opts.length)return {type:'liar'};opts.forEach(o=>o.p=odds(o.q,o.f)+noise());opts.sort((a,b)=>b.p-a.p);
 if(bid&&opts[0].p<.35&&odds(bid.q,bid.f)<.65)return {type:'liar'};return {type:'bid',q:opts[0].q,f:opts[0].f};}

const LINES={hello:['Do ye fear death? Then sit down.','Five dice. One eternity.'],bid:['Bold.','The sea is listening.','Hmm. Go on.','I have heard better lies from a barnacle.'],liar:['A LIAR? Show the bones!','Lift the cups!'],truth:['The bid stands. Pay the sea.','He spoke true. A pity.'],bluff:['A lie! The Locker is full of them.','Caught in yer own net!'],last:['One die left. I can smell the salt on ye.'],end:['The plank. Now.','One hundred years before the mast!']};

async function liarsDice(s){
 const theme={title:'Dead Man’s Chest',source:'Pirates of the Caribbean',felt:'#1c3d3a',trim:'#d9a441',back:'#12302e',name:'THE FLYING DUTCHMAN'};
 const dice=[START,START];let roundNo=0,starter=0,hands=[[],[]],bid=null,pick={q:1,f:2};
 const T={cup:[1,1],shake:0,lift:[0,0],peek:false,reveal:null,sea:0,plank:null,seats:0};
 const total=()=>dice[0]+dice[1];
 const G=createTable(s,{theme,tune:'shanty',lines:LINES,bg:'#061413',spec:{key:'liars-dice',title:'LIAR’S DICE',sub:'Dead Man’s Chest · 5 dice each · ones are wild',
  people:()=>[{id:'davy',name:'Davy Jones',role:'KEEPS THE TABLE',src:'',big:true,draw:(x,X,Y,h,t)=>jones(x,X,Y+h*.06,h*.92,t,'normal')},...[0,1].map(p=>({id:s.players[p].character,name:G.names[p]+(G.cpu&&p?' (CPU)':''),role:G.local(p)?(G.cpu||G.net?'YOU':'PLAYER '+(p+1)):G.cpu?'CPU':'ONLINE',player:p}))],
  peopleTitle:'WHO’S ABOARD',goal:'Be the last one with dice. Lose them all and you walk the plank.',
  steps:[['PEEK','You each have five dice under a cup. Only you see yours.'],['BID','Say how many of one number are on the whole table, both cups together. Ones are wild: they count as any number.'],['RAISE OR CALL','Each bid must be higher: more dice, or the same amount of a bigger number. Don’t believe it? Call LIAR!']],
  rules:[['A BID',['“4 fives” means: under both cups together there are at least four dice showing 5 or 1.']],['ONES ARE WILD',['Every 1 counts as whatever number was bid.']],['RAISING',[['4 fives  →  4 sixes','same amount, bigger number'],['4 fives  →  5 twos','more dice, any number']]],['LIAR!',['Both cups come up and the dice are counted.',['Enough dice there?','the caller loses a die'],['Too few?','the bidder loses a die']]],['NEXT ROUND',['Whoever lost a die opens the bidding. No dice left: walk the plank.']]],
  rulesLabel:'RULES',seatLabel:'SHAKE THE CUPS',endTitle:()=>'DEAD MAN’S CHEST',endPhase:'THE SEA IS PAID',lead:()=>dice[0]>dice[1]?0:1,
  endRow:p=>({line:dice[p]?`${dice[p]} ${dice[p]===1?'die':'dice'} left`:'Walked the plank',right:dice[p]?'ABOARD':'OVERBOARD',good:!!dice[p],note:`${stats[p].calls} good ${stats[p].calls===1?'call':'calls'} · ${stats[p].bluffs} ${stats[p].bluffs===1?'bluff':'bluffs'} caught`,tag:'★ RULES THE SEAS'}),endNote:()=>`${roundNo} ${roundNo===1?'round':'rounds'} on the Flying Dutchman.`,
  scene:(x,w,h)=>{x.fillStyle='#071a1a';x.fillRect(0,0,w,h);sea(x,w,h*.2,h,G.T,.55);},
  coach:[{title:'YOUR CUP',text:'Tap your cup to look at your dice. Nobody else sees them.',rect:()=>cupRect(),done:()=>T.peek||!!bid,when:()=>st.ui?.mode==='turn'},
   {title:'HOW MANY?',text:'Set how many of one number you think are on the whole table, both cups together.',rect:()=>L.qtyRect,done:()=>T.touched||!!bid,when:()=>st.ui?.mode==='turn'&&!!L.qtyRect},
   {title:'BID IT',text:'BID sends it across the table. Then it’s raise or call LIAR, back and forth.',rect:()=>L.bidRect,done:()=>!!bid,when:()=>st.ui?.mode==='turn'&&!!L.bidRect}]}});
 const {x,st}=G,stats=[{calls:0,bluffs:0},{calls:0,bluffs:0}];let L={};
 st.leaveBots=0;
 // ---- sounds of their own: dice in a leather cup, the cup on wood, a splash
 const noise=(()=>{let b=null;return a=>b||=(()=>{const q=a.createBuffer(1,a.sampleRate,a.sampleRate),d=q.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return q;})();})();
 const grain=(dt,dur,v,f,q=2,type='bandpass',f2=0)=>{if(!store.profile?.settings.sound)return;const a=audioContext();if(!a)return;const t=a.currentTime+dt,n=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();n.buffer=noise(a);fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(fl).connect(g).connect(a.destination);n.start(t,Math.random()*.5);n.stop(t+dur+.02);};
 const sfx={rattle(secs=1){for(let i=0;i<secs*22;i++)grain(i/22+Math.random()*.03,.03,.22+Math.random()*.16,1500+Math.random()*1900,5);vibrate([12,40,12,40,12]);},thud(){grain(0,.14,.7,170,1,'lowpass');grain(0,.05,.3,900,2);vibrate(18);},lift(){grain(0,.16,.18,700,1,'bandpass',1900);},tick(n){grain(0,.03,.35,2200+n*160,6);},splash(){grain(0,.5,.5,900,.6,'lowpass',260);grain(.05,.8,.25,3600,.7,'bandpass',900);vibrate(40);},growl(){grain(0,.7,.4,110,2,'lowpass');}};

 // ---- drawing: the sea and the ship's planks behind, the table in front
 function sea(x,w,y0,h,t,a=1){for(let i=0;i<7;i++){const y=y0+(h-y0)*i/7;x.fillStyle=`rgba(${18+i*3},${66+i*6},${66+i*5},${.35*a})`;x.beginPath();x.moveTo(0,h);for(let X=0;X<=w;X+=18)x.lineTo(X,y+Math.sin(X*.02+t*(1.1-i*.09)+i*1.7)*6+Math.sin(X*.047-t*.7+i)*4);x.lineTo(w,h);x.fill();}}
 let layer=null;
 function room(W,H,TW,ty){if(layer&&layer.key===W+'x'+H)return layer;const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');c.key=W+'x'+H;
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  // the hull: dark curved planks with barnacles, two gun ports with moonlit sea (left open)
  const g=x.createLinearGradient(0,0,0,ty);g.addColorStop(0,'#0d1a18');g.addColorStop(1,'#24352d');x.fillStyle=g;x.fillRect(0,0,W,H);
  const ph=Math.max(16,ty/9);for(let y=0;y<ty+ph;y+=ph){x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=2;x.beginPath();x.moveTo(0,y);x.quadraticCurveTo(TW/2,y+ph*.35,TW,y);x.stroke();x.strokeStyle='rgba(150,190,160,.08)';x.lineWidth=1;x.beginPath();x.moveTo(0,y+3);x.quadraticCurveTo(TW/2,y+3+ph*.35,TW,y+3);x.stroke();for(let k=0;k<TW/70;k++){const X=rnd()*TW;x.fillStyle='rgba(0,0,0,.45)';x.fillRect(X,y,1.5,ph);}}
  for(let i=0;i<TW*ty/2600;i++){const X=rnd()*TW,Y=rnd()*ty,r=1.5+rnd()*4;x.fillStyle=['#5f7a68','#7d8f7c','#46604f'][i%3];x.globalAlpha=.55;x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.fillStyle='#16241e';x.beginPath();x.arc(X,Y,r*.4,0,7);x.fill();}x.globalAlpha=1;
  for(const X of [TW*.12,TW*.88]){const r=Math.min(ty*.2,TW*.09);x.save();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(X,ty*.46,r,0,7);x.fill();x.restore();x.strokeStyle='#8a6a34';x.lineWidth=r*.22;x.beginPath();x.arc(X,ty*.46,r*1.06,0,7);x.stroke();x.strokeStyle='rgba(255,226,150,.35)';x.lineWidth=2;x.beginPath();x.arc(X,ty*.46,r*1.14,3.4,5.4);x.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;x.fillStyle='#c79a4c';x.beginPath();x.arc(X+Math.cos(a)*r*1.06,ty*.46+Math.sin(a)*r*1.06,r*.06,0,7);x.fill();}}
  // the table top: thick old boards in perspective, lit from above by the lantern
  const by=H,tl=TW*.04,tr=TW*.96;x.save();x.beginPath();x.moveTo(tl,ty);x.lineTo(tr,ty);x.lineTo(TW*1.3,by);x.lineTo(-TW*.3,by);x.closePath();x.shadowColor='#000';x.shadowBlur=26;x.fillStyle='#4c2f1a';x.fill();x.shadowBlur=0;x.clip();
  const n=9;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,X=(k,y)=>{const f=(y-ty)/(by-ty);return (tl+(tr-tl)*k)*(1-f)+(-TW*.3+TW*1.6*k)*f;};x.beginPath();x.moveTo(X(a,ty),ty);x.lineTo(X(b,ty),ty);x.lineTo(X(b,by),by);x.lineTo(X(a,by),by);x.fillStyle=['#6b4425','#5c3a1f','#734a29','#64401f'][i%4];x.fill();x.strokeStyle='rgba(20,8,2,.75)';x.lineWidth=2;x.stroke();
   for(let k=0;k<6;k++){const f=a+(b-a)*(k+.5)/6;x.strokeStyle='rgba(30,14,4,.28)';x.lineWidth=1;x.beginPath();x.moveTo(X(f,ty),ty);x.bezierCurveTo(X(f+.01*Math.sin(k*3+i),ty+(by-ty)*.3),ty+(by-ty)*.3,X(f-.012,ty+(by-ty)*.6),ty+(by-ty)*.6,X(f,by),by);x.stroke();}}
  const lg=x.createRadialGradient(TW/2,ty+(by-ty)*.34,10,TW/2,ty+(by-ty)*.4,Math.max(TW*.75,(by-ty)*.8));lg.addColorStop(0,'rgba(255,206,120,.4)');lg.addColorStop(.45,'rgba(255,170,80,.08)');lg.addColorStop(1,'rgba(4,8,8,.72)');x.fillStyle=lg;x.fillRect(0,ty,TW,by-ty);x.restore();
  x.fillStyle='#2a180c';x.fillRect(tl-4,ty-5,tr-tl+8,8);x.fillStyle='rgba(255,220,150,.3)';x.fillRect(tl-4,ty-5,tr-tl+8,1.5);layer=c;return c;}
 // Davy Jones, our own drawing: barnacled tricorn, pale slick skin, a beard of tentacles that never stops moving
 function jones(x,X,Y,h,t,mood){x.save();x.translate(X,Y);const u=h/100;x.scale(u,u);
  const skin='#8fa79a',dark='#4d655c';
  x.fillStyle='#1d2422';x.beginPath();x.moveTo(-60,66);x.quadraticCurveTo(-52,14,0,14);x.quadraticCurveTo(52,14,60,66);x.closePath();x.fill();x.strokeStyle='#5f6b4c';x.lineWidth=3;x.beginPath();x.moveTo(-42,64);x.quadraticCurveTo(-34,26,-12,20);x.moveTo(42,64);x.quadraticCurveTo(34,26,12,20);x.stroke();
  for(let i=0;i<9;i++){x.fillStyle=i%2?'#7d8a6c':'#99a486';x.beginPath();x.arc(-50+i*12.5,56-Math.abs(i-4)*-1.5,2.6,0,7);x.fill();}
  x.fillStyle=skin;x.beginPath();x.ellipse(0,-12,23,28,0,0,7);x.fill();x.fillStyle='rgba(20,50,44,.35)';x.beginPath();x.ellipse(11,-6,11,24,0,0,7);x.fill();
  // tentacles, back to front
  for(let i=0;i<13;i++){const k=(i-6)/6,ph=i*1.3,a=1+(mood==='angry'?1.3:mood==='win'?.6:0),x0=k*19,y0=4+Math.abs(k)*-3,len=30+((i*37)%17),sw=Math.sin(t*1.8*a+ph)*6*a;x.strokeStyle=i%3?skin:'#7b9488';x.lineCap='round';let px=x0,py=y0;for(let j=1;j<=7;j++){const f=j/7,nx=x0+k*10*f+Math.sin(t*2.2*a+ph+f*3.2)*7*f+sw*f*f,ny=y0+len*f;x.lineWidth=7.5*(1-f*.8);x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny;}x.fillStyle=dark;for(let j=2;j<6;j++){const f=j/7;x.globalAlpha=.4;x.beginPath();x.arc(x0+k*10*f+Math.sin(t*2.2*a+ph+f*3.2)*7*f+sw*f*f+1.4,y0+len*f,1.1,0,7);x.fill();x.globalAlpha=1;}}
  // face: heavy brow, pale eyes, a slit of a nose
  x.fillStyle=dark;x.beginPath();x.moveTo(-19,-20);x.quadraticCurveTo(-9,mood==='angry'?-13:-20,-2,mood==='angry'?-12:-17);x.lineTo(-2,-14);x.quadraticCurveTo(-10,-14,-18,-15);x.fill();x.beginPath();x.moveTo(19,-20);x.quadraticCurveTo(9,mood==='angry'?-13:-20,2,mood==='angry'?-12:-17);x.lineTo(2,-14);x.quadraticCurveTo(10,-14,18,-15);x.fill();
  const bl=(t%4.3)<.12?.12:1;for(const e of [-9,9]){x.fillStyle='#e9f0dc';x.beginPath();x.ellipse(e,-9.5,4.6,3*bl,0,0,7);x.fill();x.fillStyle=mood==='angry'?'#d8421e':'#2f6f8f';x.beginPath();x.arc(e+Math.sin(t*.6)*1.3,-9.5,2*bl,0,7);x.fill();x.fillStyle='#000';x.beginPath();x.arc(e+Math.sin(t*.6)*1.3,-9.5,.9*bl,0,7);x.fill();}
  x.strokeStyle=dark;x.lineWidth=1.6;x.beginPath();x.moveTo(-2,-3);x.lineTo(-1,1);x.moveTo(2,-3);x.lineTo(1,1);x.stroke();if(mood==='win'||mood==='angry'){x.fillStyle='#1b2a26';x.beginPath();x.ellipse(0,6,7,mood==='angry'?4:2.4,0,0,7);x.fill();x.fillStyle='#d9d2a8';for(let i=-2;i<=2;i++)x.fillRect(i*2.5-.8,3.4,1.6,2);}
  // the hat: a crab-shell tricorn
  x.fillStyle='#262b22';x.beginPath();x.moveTo(-44,-26);x.quadraticCurveTo(-26,-44,-20,-58);x.quadraticCurveTo(0,-70,20,-58);x.quadraticCurveTo(26,-44,44,-26);x.quadraticCurveTo(20,-38,0,-28);x.quadraticCurveTo(-20,-38,-44,-26);x.fill();x.strokeStyle='#7c7a4e';x.lineWidth=2.4;x.stroke();
  for(const [a,b,r] of [[-26,-40,4],[-15,-50,3],[4,-56,4.4],[18,-47,3],[29,-37,3.6],[-4,-42,3]]){x.fillStyle='#8c977c';x.beginPath();x.arc(a,b,r,0,7);x.fill();x.fillStyle='#39423a';x.beginPath();x.arc(a,b,r*.42,0,7);x.fill();}
  x.restore();}
 // a leather dice cup, upside down over the dice: (X,Y) = middle of its mouth on the table, w = mouth width
 function cup(x,X,Y,w,{lift=0,tilt=0,col=0,label=''}={}){const h=w*.86;x.save();x.globalAlpha=.4*(1-lift*.6);x.fillStyle='#000';x.beginPath();x.ellipse(X+w*.05,Y+w*.03,w*(.56-lift*.1),w*.2,0,0,7);x.fill();x.restore();
  x.save();x.translate(X,Y-lift*w*.95);x.rotate(tilt);const g=x.createLinearGradient(-w/2,0,w/2,0),A=col?['#2e2a4d','#59508c','#221d3c']:['#4c2510','#9a5a2c','#371a0a'];g.addColorStop(0,A[0]);g.addColorStop(.38,A[1]);g.addColorStop(1,A[2]);
  if(lift>.05||Math.abs(tilt)>.05){x.fillStyle='#160a05';x.beginPath();x.ellipse(0,0,w*.5,w*.15,0,0,7);x.fill();}
  x.fillStyle=g;x.beginPath();x.moveTo(-w*.5,0);x.lineTo(-w*.385,-h*.94);x.quadraticCurveTo(0,-h*1.09,w*.385,-h*.94);x.lineTo(w*.5,0);if(lift>.05)x.ellipse(0,0,w*.5,w*.15,0,0,Math.PI);else x.quadraticCurveTo(0,w*.27,-w*.5,0);x.closePath();x.fill();
  x.fillStyle='rgba(255,220,170,.14)';x.beginPath();x.ellipse(0,-h*.95,w*.385,w*.085,0,0,7);x.fill();
  for(const [f,s1] of [[.09,.49],[.84,.4]]){x.strokeStyle='rgba(20,8,2,.55)';x.lineWidth=w*.055;x.beginPath();x.ellipse(0,-h*f,w*s1,w*.14,0,.05,Math.PI-.05);x.stroke();x.setLineDash([w*.035,w*.03]);x.strokeStyle='rgba(255,220,160,.6)';x.lineWidth=Math.max(1,w*.012);x.beginPath();x.ellipse(0,-h*f,w*s1,w*.14,0,.05,Math.PI-.05);x.stroke();x.setLineDash([]);}
  // the mark burned into the leather: a skull over crossed bones
  x.translate(0,-h*.42);x.scale(w/100,w/100);x.fillStyle=x.strokeStyle='#d9a441';x.lineWidth=3.4;x.lineCap='round';x.beginPath();x.moveTo(-17,16);x.lineTo(17,2);x.moveTo(17,16);x.lineTo(-17,2);x.stroke();x.beginPath();x.arc(0,-3,11,Math.PI*.86,Math.PI*2.14);x.lineTo(6,9);x.lineTo(-6,9);x.closePath();x.fill();x.fillStyle=A[0];for(const e of [-4.4,4.4]){x.beginPath();x.arc(e,-3,2.7,0,7);x.fill();}x.fillRect(-1,2,2,3);
  x.restore();if(label&&lift<.3)G.pill(label,X,Y-h*.2,'#2a1800','#ffd98a',Math.max(10,w*.105));}
 const flatDie=(v,X,Y,size,o={})=>{const cam=D.camera({cx:X,cy:Y,unit:size,pitch:1.18,dist:14}),q=D.still(v,o.yaw||0,o.k||0);D.drawDice(x,cam,[{x:0,y:.5,z:0,...q,alpha:o.alpha,noShadow:o.noShadow}],{skin:o.skin||'bone',glow:o.glow,dim:o.dim});};

 G.layout=(W,H)=>{const A=G.split(W,H,{panelH:Math.max(238,Math.min(300,H*.34)),panelW:330}),{TW,B,wide,top}=A,ty=wide?Math.max(top*.6,B*.33):Math.max(top+70,B*.36),jh=Math.min(ty*.92,TW*.42),cupW=Math.min(TW*.3,(B-ty)*(wide?.4:.4),150);
  return L={...A,ty,jh,cupW,near:{x:TW*(wide?.62:.5),y:B-Math.max(26,(B-ty)*.12)},far:{x:TW*(wide?.23:.24),y:ty+(B-ty)*.24},bid:{x:TW*(wide?.66:.67),y:ty+(B-ty)*.3}};};
 const handXY=(p,k,n)=>{const near=p===G.near(),P=near?L.near:L.far,u=near?Math.min(L.cupW*.36,(L.TW-30)/(START*1.26)):L.cupW*.2;return {X:P.x+(k-(n-1)/2)*u*1.24,Y:P.y-u*.35,u};};
 const cupRect=()=>({x:L.near.x-L.cupW*.6,y:L.near.y-L.cupW*.95,w:L.cupW*1.2,h:L.cupW*1.1});
 function drawHand(p){const near=p===G.near(),P=near?L.near:L.far,n=dice[p],hand=hands[p],w=near?L.cupW:L.cupW*.66,shake=T.shake>0?Math.sin(G.T*42+p)*w*.07*Math.min(1,T.shake*3):0;
  const open=T.lift[p];if(hand.length&&open>.02){for(let k=0;k<n;k++){const a=handXY(p,k,n),R=T.reveal,hit=R&&R.hit[p][k],hop=hit&&R.at[p][k]?Math.max(0,1-(G.T-R.at[p][k])*2.4):0;if(R&&R.gone&&R.gone.p===p&&k===n-1&&R.gone.k>0)continue;
    flatDie(hand[k],a.X,a.Y-Math.sin(hop*Math.PI)*a.u*.7,a.u,{yaw:((k*53+p*31+roundNo*17)%40-20)/90,k:k+roundNo,skin:p?'ghost':'bone',glow:hit?'#ffd23f':null,dim:R&&R.count!=null&&R.seen[p][k]&&!hit?.75:0});}}
  const cl=T.cup[p];if(cl>.01){const side=near?1:-1;x.save();x.globalAlpha=Math.min(1,cl*1.6);cup(x,P.x+shake+(1-cl)*side*w*.9,P.y+(T.shake>0?-Math.abs(Math.cos(G.T*21+p))*w*.12:0),w*(near?1:1),{lift:(1-cl)*1.15+(T.shake>0?.12:0),tilt:shake/w*1.6+(1-cl)*side*.75,col:p,label:near&&st.ui?.mode==='turn'&&!T.peek?'TAP TO PEEK':''});x.restore();}}
 function drawBid(){const {x:X,y:Y}=L.bid,w=Math.min(L.TW*.46,L.wide?230:200),h=w*.52;x.save();x.translate(X,Y);x.rotate(.04);x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=12;x.shadowOffsetY=5;const g=x.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#f2e0b0');g.addColorStop(1,'#cfae6d');x.fillStyle=g;x.beginPath();x.moveTo(-w/2,-h/2+4);for(let i=0;i<=8;i++)x.lineTo(-w/2+w*i/8,-h/2+(i%2?3:-1));x.lineTo(w/2+2,0);for(let i=8;i>=0;i--)x.lineTo(-w/2+w*i/8,h/2+(i%2?-3:1));x.lineTo(-w/2-2,0);x.closePath();x.fill();x.shadowColor='transparent';x.strokeStyle='rgba(110,66,20,.55)';x.lineWidth=1.5;x.stroke();
  const R=T.reveal;if(R?.count!=null){G.text('COUNT',0,-h*.31,h*.17,'#6b3c12');G.text(`${R.count} / ${bid.q}`,0,h*.1,h*.5,R.count>=bid.q?'#1c7a35':'#8a1c12');}
  else if(!bid){G.text(roundNo?'NO BID YET':'',0,-h*.12,h*.24,'#6b3c12');G.fit(roundNo?`${total()} dice on the table`:'',0,h*.2,h*.17,w*.9,'#6b3c12','center',G.BODY,900);}
  else{const pop=Math.max(0,1-(G.T-bid.t)*3);G.fit(`${G.NAMES[bid.by]} BIDS`,0,-h*.31,h*.17,w*.88,G.near()===bid.by&&G.shared()?'#6b3c12':'#6b3c12');G.text(String(bid.q),-w*.21,h*.12,h*.58*(1+pop*.4),'#3a1c06');G.text('×',0,h*.13,h*.3,'#6b3c12');}
  x.restore();if(bid&&T.reveal?.count==null)flatDie(bid.f,X+w*.2,Y+h*.2,h*.42,{yaw:.06});}
 function tentacle(t0,X,Y,k){// a tentacle from the dark takes the lost die
  x.save();const reach=Math.sin(Math.min(1,k*1.25)*Math.PI),bx=L.TW+30,by=L.B*.5;x.strokeStyle='#5d7a6e';x.lineCap='round';let px=bx,py=by;for(let j=1;j<=16;j++){const f=j/16*Math.min(1,reach*1.05),nx=bx+(X-bx)*f,ny=by+(Y-by)*f+Math.sin(f*7+G.T*6)*18*(1-f*.7);x.lineWidth=26*(1-j/16*.72);x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny;}x.restore();return [px,py];}
 function drawPlank(){const P=T.plank;if(!P)return;const {W,H}=L,t=P.k*4.4,w=W,h=H,hz=h*.42;x.save();const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0a1424');g.addColorStop(.42,'#24485a');g.addColorStop(.43,'#0e3a3e');g.addColorStop(1,'#031316');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#f4eccb';x.shadowColor='#f4eccb';x.shadowBlur=40;x.beginPath();x.arc(w*.24,h*.16,Math.min(w,h)*.06,0,7);x.fill();x.shadowBlur=0;sea(x,w,hz,h,G.T,1.1);
  const py=h*.44,x0=w*1.02,x1=w*.42,th=Math.max(10,h*.018),sag=t<2.5?Math.sin(t*9)*2+Math.min(1,t/2)*8:Math.sin((t-2.5)*22)*14*Math.exp(-(t-2.5)*2.4);x.fillStyle='#3a2210';x.fillRect(w*.86,py-h*.13,w*.2,h*.5);x.fillStyle='#57361b';for(let i=0;i<4;i++)x.fillRect(w*.86,py-h*.13+i*h*.05,w*.2,h*.042);
  x.strokeStyle='#8a5a2e';x.lineWidth=th;x.lineCap='butt';x.beginPath();x.moveTo(x0,py);x.quadraticCurveTo(w*.66,py,x1,py+sag);x.stroke();
  const size=Math.min(w,h)*.2,wx=t<2.2?x0-w*.1+(x1+size*.1-x0+w*.1)*Math.min(1,t/2.2):x1-(t-2.2)*size*.5,fall=t>2.4?t-2.4:0,wy=py-size*.36+(t<2.4?-Math.abs(Math.sin(t*7))*size*.07+sag*.6:0)-fall*size*1.5+fall*fall*size*4.2,wet=wy>h*.7;
  if(!wet){x.save();x.translate(wx,wy);x.rotate(-fall*3.4);const hc=G.V.head(s.players[P.p].character,'sad');x.strokeStyle='#caa26a';x.lineWidth=size*.05;if(hc)x.drawImage(hc,-size/2,-size/2,size,size);x.restore();if(t<2.3)G.stroke('WALK THE PLANK!',w/2,h*.28,Math.min(w*.1,46),'#ffd98a');}
  else{if(!P.splash){P.splash=G.T;sfx.splash();}const a=G.T-P.splash;for(let i=0;i<26;i++){const an=-Math.PI*(i+.5)/26,v=(1+((i*37)%10)/12)*size*2.6;x.fillStyle='rgba(210,240,240,'+Math.max(0,.9-a)+')';x.beginPath();x.arc(wx+Math.cos(an)*v*a*.6,h*.72+Math.sin(an)*v*a+a*a*size*4,size*.045,0,7);x.fill();}x.strokeStyle='rgba(220,250,250,'+Math.max(0,.8-a*.7)+')';for(let r=1;r<4;r++){x.lineWidth=2;x.beginPath();x.ellipse(wx,h*.72,size*r*.4*(1+a),size*r*.1*(1+a),0,0,7);x.stroke();}}
  const jh=Math.min(h*.24,w*.34);jones(x,w*.9-jh*.1,py-h*.13-jh*.42,jh,G.T,'win');x.restore();}

 G.render=()=>{const {W,H,TW,B,ty,wide,panel:P,jh,top}=L;T.shake=Math.max(0,T.shake-1/60);x.fillStyle='#04100f';x.fillRect(0,0,W,H);
  // sea through the gun ports, hull, Davy Jones behind the table, lantern, table
  sea(x,TW,ty*.3,ty*.8,G.T,1.2);const rm=room(W,H,TW,ty);x.drawImage(rm,0,0);
  jones(x,TW*.5,ty-jh*.44,jh,G.T,st.hmoodT>G.T?st.hmood:'normal');
  // the lantern swings with the ship
  {const a=Math.sin(G.T*.9)*.13,lx=TW*.5+Math.sin(a)*ty*.1+jh*.72,ly=ty*.2;x.save();x.translate(lx,0);x.rotate(a);x.strokeStyle='#2a2016';x.lineWidth=2;x.beginPath();x.moveTo(0,0);x.lineTo(0,ly);x.stroke();const s0=Math.max(9,ty*.07),fl=.85+Math.sin(G.T*11)*.05+Math.sin(G.T*7.3)*.06,g=x.createRadialGradient(0,ly+s0,2,0,ly+s0,s0*7);g.addColorStop(0,`rgba(255,206,110,${.5*fl})`);g.addColorStop(1,'rgba(255,180,80,0)');x.fillStyle=g;x.fillRect(-s0*7,ly-s0*6,s0*14,s0*14);x.fillStyle='#ffd98a';x.fillRect(-s0*.5,ly+s0*.3,s0,s0*1.3);x.strokeStyle='#4b3a22';x.lineWidth=2.5;x.strokeRect(-s0*.5,ly+s0*.3,s0,s0*1.3);x.fillStyle='#4b3a22';x.fillRect(-s0*.7,ly+s0*1.55,s0*1.4,s0*.25);x.beginPath();x.moveTo(-s0*.7,ly+s0*.3);x.lineTo(0,ly-s0*.25);x.lineTo(s0*.7,ly+s0*.3);x.fill();x.restore();}
  // the table hides Davy's lower half
  x.save();x.beginPath();x.rect(0,ty-6,TW,H-ty+6);x.clip();x.drawImage(rm,0,0);x.restore();
  const n=G.near(),f=1-n;drawBid();drawHand(f);
  const pw=Math.min(TW*.44,190),ph=wide?38:40;G.plate(f,10,ty+8-ph*.4,pw,ph,`${dice[f]} ${dice[f]===1?'die':'dice'} left`);
  drawHand(n);const R=T.reveal;
  if(R?.gone){const g=R.gone,a=handXY(g.p,dice[g.p]-1,dice[g.p]);if(g.k>0){const [tx,tyy]=tentacle(0,a.X,a.Y,g.k);if(g.k<.5)flatDie(hands[g.p][dice[g.p]-1],a.X,a.Y,a.u,{skin:g.p?'ghost':'bone'});else flatDie(hands[g.p][dice[g.p]-1],tx,tyy,a.u,{skin:g.p?'ghost':'bone',yaw:g.k*6,noShadow:true});}}
  if(!wide)G.plate(n,10,L.near.y-L.cupW*1.0-ph,pw,ph,`${dice[n]} ${dice[n]===1?'die':'dice'} left`);else G.plate(n,10,B-ph-10,Math.min(pw,TW*.34),ph,`${dice[n]} ${dice[n]===1?'die':'dice'} left`);
  G.drawFx();G.speech(TW*.5+jh*.3,ty-jh*.62,Math.max(12,Math.min(15,TW*.036)),Math.min(190,TW*.42),1);
  drawPanel();G.bannerDraw(TW/2,ty+(B-ty)*.45,TW);G.front.topBar('LIAR’S DICE',roundNo?`ROUND ${roundNo} · ${total()} DICE IN PLAY`:'');drawPlank();};
 function drawPanel(){const A=G.panel(),u=st.ui;L.qtyRect=L.bidRect=null;if(u?.mode==='go'){G.btn({id:'go',X:A.cx-Math.min(A.w,300)/2,Y:A.y+Math.max(0,(A.h-60)/2),w:Math.min(A.w,300),h:58,label:u.opts.label,tone:'gold'});return;}
  if(u?.mode!=='turn'){const R=T.reveal;if(st.active!=null&&!R)waitMsg(A);else if(R&&bid){const Y=A.y+A.h*.36,z=Math.min(A.h*.34,64);G.fit(`${bid.q} × ${bid.f}s`,A.cx,Y,z,A.w,'#ffe9a8');G.fit(R.count==null?`${G.names[bid.by]}’s bid. Cups up!`:`${R.count} so far. Ones count as ${bid.f}s.`,A.cx,Y+z*.85,15,A.w,'rgba(255,255,255,.85)','center',G.BODY,900);}return;}
  // how many (− number +), of which face, then BID and LIAR!
  const gap=8,bh=Math.min(58,A.h*.27),fy=A.y+A.h-bh,fh=Math.min(54,A.h*.27),faces=[2,3,4,5,6],stepH=Math.min(62,A.h-bh-fh-gap*3-(A.wide?14:4)),y0=A.wide?Math.max(A.y,A.y+(A.h-bh-fh-stepH-gap*3)*.4):A.y+2;
  G.small('HOW MANY ON THE WHOLE TABLE?',A.cx,y0+4,11,'rgba(255,233,168,.85)');const sy=y0+14,sw=Math.min(74,A.w*.24);G.btn({id:'q-',X:A.cx-sw*1.75,Y:sy,w:sw,h:stepH-10,label:'',tone:'dark',on:canStep(-1)});sign(A.cx-sw*1.25,sy+(stepH-10)/2,canStep(-1),false);G.btn({id:'q+',X:A.cx+sw*.75,Y:sy,w:sw,h:stepH-10,label:'',tone:'dark',on:canStep(1)});sign(A.cx+sw*1.25,sy+(stepH-10)/2,canStep(1),true);G.stroke(String(pick.q),A.cx,sy+(stepH-10)/2+2,Math.min(56,stepH*.95),'#ffe9a8');
  L.qtyRect={x:A.cx-sw*1.75,y:sy,w:sw*3.5,h:stepH-10};const y1=sy+stepH,cw=(A.w-gap*4)/5;
  faces.forEach((v,i)=>{const X=A.x+i*(cw+gap),on=v===pick.f,ok=faceOK(v);x.save();x.globalAlpha=ok?1:.35;G.V.rr(x,X,y1,cw,fh,10);x.fillStyle=on?'#d9a441':'rgba(255,255,255,.1)';x.fill();if(on){x.strokeStyle='#fff';x.lineWidth=2.5;x.stroke();}x.restore();flatDie(v,X+cw/2,y1+fh/2+2,Math.min(fh*.6,cw*.6),{alpha:ok?1:.4});G.hit('f'+v,X,y1,cw,fh,ok);});
  const bw=bid?(A.w-gap)*.56:A.w,okb=higher(pick.q,pick.f,bid)&&pick.q<=total();G.btn({id:'bid',X:A.x,Y:fy,w:bw,h:bh,label:`BID ${pick.q} × ${pick.f}s`,tone:'green',on:okb});L.bidRect={x:A.x,y:fy,w:bw,h:bh};if(bid)G.btn({id:'liar',X:A.x+bw+gap,Y:fy,w:A.w-bw-gap,h:bh,label:'LIAR!',tone:'red'});}
 const sign=(X,Y,on,plus)=>{x.save();x.globalAlpha=on?1:.3;x.fillStyle='#ffe9a8';x.fillRect(X-11,Y-2.5,22,5);if(plus)x.fillRect(X-2.5,Y-11,5,22);x.restore();};
 function waitMsg(A){const p=st.active;if(!G.local(p)){const t=G.net?`${G.NAMES[p]} IS BIDDING ON THEIR PHONE`:`${G.NAMES[p]} IS THINKING`;G.fit(t+'.'.repeat(1+Math.floor(G.T*2)%3),A.cx,A.y+A.h*.4,20,A.w,'#ffe9a8');}}
 const canStep=d=>d>0?pick.q<total():pick.q>1&&[2,3,4,5,6].some(f=>higher(pick.q-1,f,bid));
 const faceOK=f=>higher(pick.q,f,bid)||pick.q<total();
 function first(){pick=bid?(bid.f<6?{q:bid.q,f:bid.f+1}:{q:Math.min(total(),bid.q+1),f:bid.q<total()?6:6}):{q:Math.max(1,Math.round(total()/3)),f:hands[st.active]&&(!G.shared()||T.peek)?bestFace(hands[st.active]):3};if(bid&&!higher(pick.q,pick.f,bid)&&bid.q<total())pick={q:bid.q+1,f:pick.f};}
 const bestFace=h=>[6,5,4,3,2].sort((a,b)=>h.filter(v=>v===b).length-h.filter(v=>v===a).length)[0];
 G.act=id=>{const u=st.ui;if(id==='peek'){T.peek=!T.peek;sfx.lift();return;}if(!u)return;if(u.mode==='go'&&id==='go')return u.res({go:1});if(u.mode!=='turn')return;T.touched=true;
  if(id==='q-'&&canStep(-1)){pick.q--;if(!higher(pick.q,pick.f,bid))pick.f=[6,5,4,3,2].find(f=>higher(pick.q,f,bid));}else if(id==='q+'&&canStep(1))pick.q++;
  else if(/^f\d$/.test(id)){pick.f=+id[1];if(!higher(pick.q,pick.f,bid))pick.q=Math.min(total(),bid.q+1);}
  else if(id==='bid'&&higher(pick.q,pick.f,bid)&&pick.q<=total())u.res({type:'bid',q:pick.q,f:pick.f});else if(id==='liar'&&bid)u.res({type:'liar'});};
 G.key=(k,u)=>u?.mode==='go'?(k==='enter'||k===' '?'go':null):u?.mode==='turn'?({arrowup:'q+',arrowdown:'q-','+':'q+','-':'q-',enter:'bid',l:'liar',' ':'peek',2:'f2',3:'f3',4:'f4',5:'f5',6:'f6'})[k]||null:null;
 G.onTap=d=>{const r=cupRect();if(st.ui?.mode==='turn'&&d.x>=r.x-20&&d.x<=r.x+r.w+20&&d.y>=r.y&&d.y<=r.y+r.h+14)G.act('peek');};
 G.bot=u=>{if(u.mode==='go')return {go:1};if(u.mode==='turn')return cpuBid({hand:hands[u.p],opp:dice[1-u.p],total:total(),bid,skill:.65});return null;};
 // the near cup opens for the person who may look: always on your own phone, on a shared phone only while they peek
 s.frame(dt=>{const n=G.near(),R=T.reveal;for(const p of [0,1]){const want=T.shake>0?1:R?.up?.[p]?0:(p===n&&hands[p].length&&!R&&(T.peek||(!G.shared()&&T.dealt)))?0:1;T.cup[p]+=(want-T.cup[p])*Math.min(1,dt*9);T.lift[p]=1-T.cup[p];if(T.shake>0)T.lift[p]=0;}});
 G.debug({dice,T,get bid(){return bid;},get hands(){return hands;},get pick(){return pick;}});
 s.setScores([...dice]);s.howTo='Bid how many dice of one number are under both cups together (ones are wild). Raise the bid or call LIAR!';

 await G.run(async()=>{G.sayD('hello',3);
  while(dice[0]&&dice[1]){roundNo++;bid=null;T.reveal=null;T.peek=false;T.dealt=false;T.touched=false;const roll=n=>Array.from({length:n},()=>1+Math.floor(s.random()*6));hands=[roll(dice[0]),roll(dice[1])];st.active=starter;
   G.front.phase(`ROUND ${roundNo}`,'The cups are shaken.');T.shake=1.1;sfx.rattle(1);await G.W8(1100);T.shake=0;sfx.thud();await G.W8(260);T.dealt=true;
   let turn=starter,out=null;
   for(;;){st.active=turn;st.nearP=turn;T.peek=false;T.touched=false;const me=G.local(turn),who=G.NAMES[turn],odds=bid?`${G.names[bid.by]} says there are ${bid.q} ${bid.f}s. Raise it or call LIAR!`:'You open. Peek, then bid how many of one number are out there.';
    G.front.phase(me&&!G.shared()?'YOUR TURN':`${who}’S TURN`,me?odds:G.net?'Their phone, their lies.':'Counting its dice…',{p:turn});if(me)first();
    const a=await G.ask(turn,'turn',{think:1000+Math.random()*900,cpu:()=>cpuBid({hand:hands[1],opp:dice[0],total:total(),bid,skill:G.cpuSkill()})},{type:'none'});
    if(a.type==='none')return;T.peek=false;
    if(a.type==='bid'&&Number.isInteger(a.q)&&Number.isInteger(a.f)&&a.f>=2&&a.f<=6&&higher(a.q,a.f,bid)&&a.q<=total()){bid={q:a.q,f:a.f,by:turn,t:G.T};sfx.thud();G.banner(`${a.q} × ${a.f}s`,G.PCOL[turn],1.1,`${who} BIDS`);if(Math.random()<.45)G.sayD('bid');G.mood(turn,'win',1.2);if(!me)await G.W8(700);turn=1-turn;}
    else if(bid){out=await showdown(turn);break;}}
   if(!out)return;starter=out.loser;}
  const lose=dice[0]?1:0,win=1-lose;G.hmood('win',9);G.sayD('end',3);G.mood(win,'win',9);G.mood(lose,'sad',9);T.reveal=null;sfx.growl();T.plank={p:lose,k:0};G.front.phase('');G.front.phaseInfo=null;await G.play(4.4,k=>{T.plank.k=k;},{skip:true});T.plank=null;
  await G.end([...dice],`${G.names[win]} won Liar’s Dice with ${dice[win]} ${dice[win]===1?'die':'dice'} left after ${roundNo} ${roundNo===1?'round':'rounds'}.`);});

 async function showdown(caller){const by=bid.by,R=T.reveal={up:[false,false],hit:[[],[]],at:[[],[]],seen:[[],[]],count:null,gone:null};st.active=null;
  G.front.phase(`${G.NAMES[caller]} CALLS LIAR!`,`Are there ${bid.q} dice showing ${bid.f} or 1?`,{p:caller});G.banner('LIAR!','#ff6a4a',1.3);G.sayD('liar',2);G.hmood('angry',1.6);sfx.growl();vibrate([40,40,80]);G.mood(caller,'angry',2);await G.W8(1000);
  for(const p of [by,caller]){R.up[p]=true;sfx.lift();await G.W8(520);}
  R.count=0;for(const p of [by,caller])for(let k=0;k<hands[p].length;k++){const v=hands[p][k];R.seen[p][k]=true;if(v===bid.f||v===1){R.hit[p][k]=true;R.at[p][k]=G.T;R.count++;sfx.tick(R.count);vibrate(10);await G.W8(400);}else await G.W8(130);}
  const truth=R.count>=bid.q,loser=truth?caller:by,win=1-loser;if(!truth){stats[caller].calls++;stats[by].bluffs++;}
  await G.W8(350);G.front.phase(truth?'THE BID WAS TRUE':'IT WAS A BLUFF!',`${R.count} on the table, ${bid.q} bid. ${G.names[loser]} loses a die.`,{p:win});G.banner(truth?'TRUE!':'BLUFF!',truth?'#7dff9a':'#ff8a6a',1.5);G.sayD(truth?'truth':'bluff',2.6);G.mood(win,'win',3);G.mood(loser,'sad',3);G.snd[win===G.near()&&!G.shared()||G.shared()?'win':'lose']();await G.W8(900);
  R.gone={p:loser,k:0};sfx.growl();await G.play(1.5,k=>{R.gone.k=k;});dice[loser]--;hands[loser]=hands[loser].slice(0,-1);R.gone=null;s.setScores([...dice]);s.react?.(loser,'sad');sfx.splash();
  if(dice[loser]===1)G.sayD('last',2.6);const over=!dice[loser];await G.ask(G.net?G.net.me:0,'go',{label:over?'WALK THE PLANK':'NEXT ROUND',quiet:true});
  return {loser,truth,count:R.count};}
}
Object.assign(exports,{liarsDice,atLeast,cpuBid,higher});
