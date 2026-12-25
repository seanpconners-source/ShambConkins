// Boss bodies of the Dec 25 round (src/data/bosses.js): the sci-fi warp's four (warlord = Darth Vader, queen = the Alien Queen, bug = the
// Klendathu tanker / Edgar in his borrowed skin) and the horror warp's slashers (one body, five wardrobes). Our own drawings, in the same
// style and with the same helpers as src/engines/bossBodies.js; a character's own picture is used as the head when there is one.
const {ell,poly,limb,lg,rg,INK,TAU}=require("src/engines/bossBodies.js");
const rr=(g,x,y,w,h,r,fill,line=4)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);if(fill){g.fillStyle=fill;g.fill();}if(line){g.lineWidth=line;g.strokeStyle=INK;g.stroke();}};
const curve=(g,pts,w,c)=>{g.lineCap='round';g.lineJoin='round';for(const [lw,col] of [[w+7,INK],[w,c]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;g.quadraticCurveTo(pts[i][0],pts[i][1],mx,my);}g.lineTo(...pts.at(-1));g.stroke();}};
const fangs=(g,x,y,w,n,h,c='#f4f0e2')=>{for(let i=0;i<n;i++){const X=x-w/2+w*(i+.5)/n;poly(g,[[X-w/n*.42,y],[X,y+h*(i%2?.75:1)],[X+w/n*.42,y]],c,1.6);}};

// ---------------------------------------------------------------- warlord: black armour, long cape, a red blade
const warlord={hit:[[0,-70,54],[0,30,92]],muz:{mouth:[0,-50],eye:[0,-80],center:[0,10],l:[-104,24],r:[122,-30]},
 draw(g,A){const [m,d,a,l]=A.pal,t=A.t,up=A.open,fl=Math.sin(t*1.6)*8;
  poly(g,[[-52,-52],[-120-fl,40],[-138-fl*1.6,128],[-60,112],[0,128],[60,112],[138+fl*1.6,128],[120+fl,40],[52,-52]],lg(g,0,-50,0,130,['#23242c','#0a0a10']),5);
  g.strokeStyle='rgba(120,130,160,.25)';g.lineWidth=3;for(const s of [-1,1])for(const k of [84,106]){g.beginPath();g.moveTo(s*56,-30);g.quadraticCurveTo(s*(k+fl*.5),40,s*(k+8+fl),118);g.stroke();}
  // the blade: hum, glow, white core
  const bx=112,by=20-up*46,an=-.28-up*.75+Math.sin(t*2)*.05;limb(g,62,-22,bx,by,26,'#16171d');g.save();g.translate(bx,by);g.rotate(an);g.globalCompositeOperation='lighter';const gl=g.createLinearGradient(-22,0,22,0);gl.addColorStop(0,'rgba(255,30,20,0)');gl.addColorStop(.5,'rgba(255,40,30,.75)');gl.addColorStop(1,'rgba(255,30,20,0)');g.fillStyle=gl;g.fillRect(-22,-172,44,166);g.globalCompositeOperation='source-over';
   rr(g,-5,-166,10,152,5,'#ff3b30',0);rr(g,-2.4,-164,4.8,150,2.4,'#fff2ee',0);rr(g,-7,-16,14,36,4,'#9aa2ae',3);g.fillStyle='#22242c';for(let i=0;i<3;i++)g.fillRect(-7,-6+i*8,14,3);g.restore();ell(g,bx,by,15,15,'#101116',4);
  limb(g,-62,-22,-104,24-up*30,26,'#16171d');ell(g,-104,24-up*30,16,15,'#101116',4);if(up>.3)for(let i=0;i<4;i++)limb(g,-110+i*7,16-up*30,-122+i*13,-2-up*34,4,'#101116');
  poly(g,[[-66,116],[-76,-20],[-46,-54],[46,-54],[76,-20],[66,116]],lg(g,0,-54,0,116,['#30323c','#12131a']),5);
  poly(g,[[-86,-26],[-50,-60],[50,-60],[86,-26],[60,-12],[0,-4],[-60,-12]],'#1b1c24',5);
  rr(g,-32,2,64,40,6,'#23252f',4);for(let i=0;i<3;i++)for(let j=0;j<2;j++){const on=Math.sin(t*3+i*2+j*4)>-.2;rr(g,-26+i*18,8+j*14,13,9,2,on?[a,'#6ad8ff','#ffd23c'][(i+j)%3]:'#333846',2);}
  g.fillStyle='#4a4e5c';g.fillRect(-68,66,136,12);rr(g,-15,62,30,20,4,'#8c929e',4);
  const x=A.look.x*4,y=-88;
  if(!A.face(g,x,y,104,{clipR:48,emoji:false,tilt:A.look.x*.05})){
   poly(g,[[x-62,y+44],[x-54,y-24],[x-28,y-52],[x+28,y-52],[x+54,y-24],[x+62,y+44],[x+34,y+34],[x-34,y+34]],lg(g,0,y-52,0,y+44,['#3a3d48','#0c0d12']),5);
   poly(g,[[x-36,y-12],[x+36,y-12],[x+34,y+24],[x,y+48],[x-34,y+24]],'#22242e',4);
   for(const s of [-1,1])ell(g,x+s*17,y+1,12,9,'#5a1010',3,s*.25);poly(g,[[x-14,y+44],[x,y+16],[x+14,y+44]],'#5c6270',3);for(let i=-1;i<2;i++){g.fillStyle='#14151b';g.fillRect(x-1.5+i*6,y+26,3,16);}ell(g,x-20,y-34,16,6,'rgba(255,255,255,.18)',0,-.4);}
  if(A.dmg>.5){g.strokeStyle='#ffd23c';g.lineWidth=3;g.beginPath();g.moveTo(-40,48);g.lineTo(-26,60);g.lineTo(-36,74);g.moveTo(38,-20);g.lineTo(50,-6);g.stroke();}}};

// ---------------------------------------------------------------- queen: a hive mother with a fan crest, two pairs of arms and a second mouth
const queen={hit:[[0,-62,62],[0,30,84]],muz:{mouth:[0,-24],eye:[0,-60],center:[0,0],l:[-120,-10],r:[120,-10]},
 draw(g,A){const [m,d,a,l]=A.pal,t=A.t,up=A.open,sw=Math.sin(t*1.8)*8,x=A.look.x*7,sh=lg(g,0,-170,0,120,[m,d]);
  curve(g,[[20,90],[120,120+sw],[176,40-sw],[150,-70+sw*2]],20,m);poly(g,[[136,-62+sw*2],[152,-112+sw*2],[166,-66+sw*2]],l,4);
  for(const s of [-1,1]){curve(g,[[s*34,60],[s*88,40],[s*70,120]],20,d);// legs
   curve(g,[[s*46,-14],[s*(120+sw*.4),-52-up*26],[s*(134+sw*.3),8-up*30]],19,m);for(let k=-1;k<2;k++)curve(g,[[s*(134+sw*.3),8-up*30],[s*(140+k*13),22-up*30],[s*(136+k*17),44-up*30]],5,l);
   curve(g,[[s*30,14],[s*74,20],[s*60,58+sw*.4]],11,m);}
  poly(g,[[-54,98],[-62,-4],[-30,-40],[30,-40],[62,-4],[54,98],[0,116]],sh,5);
  g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=5;for(let i=0;i<5;i++){g.beginPath();g.moveTo(-46+i*3,0+i*18);g.quadraticCurveTo(0,20+i*18,46-i*3,0+i*18);g.stroke();}
  // crest: a fan of long plates behind the head
  g.save();g.translate(x*.6,-70);for(let i=-3;i<=3;i++){const an=i*.27,le=132-Math.abs(i)*16;g.save();g.rotate(an+Math.sin(t*1.4+i)*.015);poly(g,[[-19,6],[-15,-le*.7],[0,-le],[15,-le*.7],[19,6]],lg(g,0,-le,0,6,[l,m,d]),4);g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=2.5;g.beginPath();g.moveTo(0,-8);g.lineTo(0,-le*.84);g.stroke();g.restore();}g.restore();
  ell(g,x,-66,46,50,sh,5);ell(g,x-14,-92,14,8,'rgba(255,255,255,.35)',0,-.5);
  const jaw=10+up*26;poly(g,[[x-32,-44],[x+32,-44],[x+24,-36+jaw],[x-24,-36+jaw]],'#1a0508',4);
  if(up>.25){const o=-30+up*30;rr(g,x-9,-40,18,22+up*26,7,'#8a93a0',4);fangs(g,x,o+up*8,14,3,6);}
  fangs(g,x,-45,58,8,13);for(let i=0;i<6;i++){const X=x-22+i*9;poly(g,[[X-3.5,-36+jaw],[X,-46+jaw],[X+3.5,-36+jaw]],'#e8f2ff',1.5);}
  g.strokeStyle='rgba(190,240,255,.6)';g.lineWidth=2.4;for(const k of [-18,4,20]){g.beginPath();g.moveTo(x+k,-32+jaw);g.lineTo(x+k,-18+jaw+Math.sin(t*5+k)*6);g.stroke();}
  if(A.dmg>.45){for(const [X,Y] of [[-28,30],[24,62],[-6,84]]){ell(g,X,Y,8,6,a,3);ell(g,X+3,Y+12,3,6,a,0);}}}};

// ---------------------------------------------------------------- bug: a bus-sized beetle that breathes fire; look.kind 'roach' = Edgar half out of his suit
const bug={hit:[[0,-20,92],[0,50,74]],muz:{mouth:[0,-6],eye:[0,-50],center:[0,10],l:[-112,0],r:[112,0]},
 draw(g,A){const [m,d,a,l]=A.pal,v=A.v,t=A.t,up=A.open,roach=v.kind==='roach',shell=lg(g,0,-120,0,100,[l,m,d]);
  for(const s of [-1,1])for(let i=0;i<3;i++){const y=-22+i*38,w=Math.sin(t*4+i*1.7+s)*9;curve(g,[[s*66,y],[s*(118+i*4),y-46+w],[s*(152-i*4),y+34+w]],15,d);poly(g,[[s*(152-i*4)-7,y+30+w],[s*(156-i*4),y+58+w],[s*(152-i*4)+7,y+30+w]],INK,2);}
  ell(g,0,18,96,104,shell,6);g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=5;g.beginPath();g.moveTo(0,-80);g.lineTo(0,118);g.stroke();for(let i=0;i<4;i++){g.beginPath();g.moveTo(-90+i*5,16+i*24);g.quadraticCurveTo(0,38+i*24,90-i*5,16+i*24);g.stroke();}
  if(!roach){for(const [X,Y,R] of [[-48,-16,13],[44,-22,11],[-30,52,10],[52,40,14],[-62,34,9]])ell(g,X,Y,R,R*.8,a,3);const gl=.4+A.glow*.6;g.save();g.globalAlpha=gl;ell(g,0,24,70,80,rg(g,0,24,6,80,['rgba(255,190,60,.55)','rgba(255,120,20,0)']),0);g.restore();}
  else{// the borrowed farmer: a torn shirt and braces hang off the shell
   poly(g,[[-80,-8],[-50,-46],[-14,-34],[-30,16],[-22,70],[-74,58]],'#c9b98a',4);poly(g,[[80,-8],[50,-46],[14,-34],[34,12],[20,58],[72,64]],'#c9b98a',4);g.strokeStyle='#4a5a8a';g.lineWidth=11;g.beginPath();g.moveTo(-46,-40);g.lineTo(-40,58);g.moveTo(46,-40);g.lineTo(42,56);g.stroke();}
  // mandibles
  for(const s of [-1,1]){g.save();g.translate(s*28,-20);g.rotate(s*(.18+up*.55));poly(g,[[-8,0],[s*26,10],[s*30,44],[s*6,66],[s*12,34],[-4,16]],roach?'#7a5a2a':'#e8d8a0',4);g.restore();}
  const hx=A.look.x*6,hy=-58;
  if(roach){for(const s of [-1,1])curve(g,[[hx+s*14,hy-44],[hx+s*40,hy-92],[hx+s*(78+Math.sin(t*3+s)*8),hy-104]],5,d);ell(g,hx,hy+6,54,52,'#6a4a22',5);if(!A.face(g,hx,hy,98,{clipR:46,emoji:false,tilt:Math.sin(t*2.2)*.12})){ell(g,hx,hy,42,48,'#e6c2a0',4,Math.sin(t*2.2)*.12);for(const s of [-1,1]){ell(g,hx+s*15,hy-6,8,7,'#fff',3);ell(g,hx+s*15+A.look.x*3,hy-5,3,3,'#111',0);}g.lineWidth=4;g.strokeStyle=INK;g.beginPath();g.moveTo(hx-18,hy+20);g.quadraticCurveTo(hx,hy+12+up*18,hx+20,hy+24);g.stroke();poly(g,[[hx+18,hy+16],[hx+44,hy+30],[hx+30,hy+44]],'#d0a580',3);}}
  else{poly(g,[[hx-56,hy+34],[hx-62,hy-14],[hx-26,hy-46],[hx+26,hy-46],[hx+62,hy-14],[hx+56,hy+34],[hx,hy+46]],lg(g,0,hy-46,0,hy+46,[l,m]),5);for(const [X,Y,R] of [[-38,-8,9],[38,-8,9],[-22,-24,7],[22,-24,7]]){ell(g,hx+X,hy+Y,R,R,'#1a0a04',3);ell(g,hx+X-2,hy+Y-2,R*.35,R*.35,'#ffb04a',0);}
   ell(g,hx,hy+30,24+up*8,10+up*20,'#2a0a04',4);if(up>.2)ell(g,hx,hy+30,16+up*6,6+up*12,rg(g,hx,hy+30,2,24,['#fff3b0','#ff8a1c','#c8280f']),0);fangs(g,hx,hy+20,44,6,9);}
  if(A.dmg>.5)for(const [X,Y] of [[-40,70],[30,-6]]){ell(g,X,Y,12,8,roach?'#9ad03a':'#7ad84a',3);ell(g,X,Y+14,4,8,'#7ad84a',0);}}};

// ---------------------------------------------------------------- slasher: one hulking shape, five wardrobes (look.who)
const WHO={
 dream:{coat:'#7a2a22',stripe:'#2f5a34',skin:'#b5613f',weapon:'claw',hat:true},
 camp:{coat:'#4a4632',under:'#6a6a5a',skin:'#8a9080',weapon:'machete',mask:'hockey'},
 shape:{coat:'#232c3e',skin:'#e8e6e0',weapon:'knife',mask:'white'},
 farm:{coat:'#c9b98a',apron:'#e6dcc0',skin:'#c9a080',weapon:'saw',mask:'hide'},
 ghost:{coat:'#121218',skin:'#e6e2d8',weapon:'knife',robe:true,mask:'ghost'},
 pins:{coat:'#0f0f16',skin:'#cfd4d8',weapon:'chains',robe:true,mask:'pins'}};
const slasher={hit:[[0,-76,52],[0,24,90]],muz:{mouth:[0,-58],eye:[0,-84],center:[0,0],l:[-110,20],r:[118,6]},
 draw(g,A){const [m,d,a,l]=A.pal,t=A.t,up=A.open,c=WHO[A.v.who]||WHO.shape,sw=Math.sin(t*1.5)*3,x=A.look.x*5+Math.sin(t*1.5)*2,y=-90;
  if(c.weapon==='chains')for(const s of [-1,1])for(let k=0;k<2;k++){const ex=s*(120+k*44),ey=-120+k*60+Math.sin(t*2+k)*10;g.strokeStyle='#8a909c';g.lineWidth=5;g.setLineDash([9,6]);g.beginPath();g.moveTo(s*40,20);g.quadraticCurveTo(s*(90+k*20),70+Math.sin(t*3+k)*16,ex,ey);g.stroke();g.setLineDash([]);g.lineWidth=5;g.beginPath();g.arc(ex,ey-8,9,.4,4.4);g.stroke();}
  if(c.robe)poly(g,[[-56,-50],[-104,30],[-112-sw*2,126],[-60,112],[0,126],[60,112],[112+sw*2,126],[104,30],[56,-50]],lg(g,0,-50,0,126,[c.coat,'#050508']),5);
  // off arm
  limb(g,-70,-20,-112,26-up*20,30,c.robe?c.coat:c.coat);ell(g,-112,30-up*20,17,16,c.skin,4);
  if(!c.robe){poly(g,[[-80,120],[-94,-16],[-54,-56],[54,-56],[94,-16],[80,120]],lg(g,0,-56,0,120,[c.coat,'#14100c']),5);
   if(c.stripe){g.save();g.beginPath();g.moveTo(-80,120);g.lineTo(-94,-16);g.lineTo(-54,-56);g.lineTo(54,-56);g.lineTo(94,-16);g.lineTo(80,120);g.closePath();g.clip();g.fillStyle=c.stripe;for(let i=0;i<5;i++)g.fillRect(-100,-44+i*36,200,16);g.fillStyle='rgba(0,0,0,.35)';for(const [X,Y] of [[-50,20],[36,64],[14,-10]])poly(g,[[X,Y],[X+22,Y+6],[X+10,Y+18]],'#2a0f0a',0);g.restore();}
   if(c.under){poly(g,[[-20,-56],[20,-56],[14,120],[-14,120]],c.under,3);g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=4;g.beginPath();g.moveTo(-60,0);g.lineTo(-40,30);g.moveTo(56,40);g.lineTo(66,70);g.stroke();}
   if(c.apron){poly(g,[[-44,-20],[44,-20],[60,120],[-60,120]],c.apron,4);g.fillStyle='rgba(140,20,16,.75)';for(const [X,Y,R] of [[-20,40,15],[18,70,20],[26,20,9],[-34,86,11]]){g.beginPath();g.ellipse(X,Y,R,R*.7,.4,0,TAU);g.fill();}poly(g,[[-9,-56],[9,-56],[5,-14],[0,-6],[-5,-14]],'#5a4a3a',3);}
   if(c.mask==='white')for(let i=0;i<4;i++)ell(g,0,-24+i*30,3.5,3.5,'#0b0f18',2);}
  else if(c.mask==='pins'){g.fillStyle='#23232e';for(let i=0;i<3;i++)g.fillRect(-34,-10+i*34,68,6);for(const s of [-1,1])ell(g,s*22,10,7,7,'#8a1a1a',3);}
  // weapon arm
  const hx=112+Math.sin(t*2)*4,hy=16-up*56,rot=-.5-up*.5;limb(g,70,-20,hx,hy,30,c.coat);
  g.save();g.translate(hx,hy);g.rotate(rot);
  if(c.weapon==='claw'){ell(g,0,0,18,16,'#5a3a22',4);for(let i=0;i<4;i++){const q=-13+i*8.6;rr(g,q-3,-26,6,18,2,'#8a909c',2.5);poly(g,[[q-4,-24],[q-1,-84-i%2*8],[q+5,-24]],lg(g,0,-90,0,-20,['#ffffff','#8f99a8']),2.5);}}
  else if(c.weapon==='saw'){rr(g,-26,-16,56,34,8,'#d8b02a',4);rr(g,-20,-28,34,12,4,'#2a2a30',3);const j=Math.sin(t*60)*1.6;rr(g,-11+j,-118,22,104,9,'#aab2be',4);g.fillStyle=INK;for(let i=0;i<9;i++){const q=((i*12+t*160)%104);g.fillRect(-14+j,-118+q,4,6);g.fillRect(10+j,-14-q,4,6);}ell(g,-20,-2,11,11,'#c8a020',3);ell(g,0,18,15,13,c.skin,4);}
  else if(c.weapon==='machete'){rr(g,-6,-10,12,36,4,'#4a3020',3);poly(g,[[-8,-10],[-14,-104],[4,-118],[12,-104],[9,-10]],lg(g,-14,0,12,0,['#7f8a98','#f0f5fb']),4);poly(g,[[-13,-84],[-4,-70],[-11,-50]],'#a01812',0);ell(g,0,8,16,14,c.skin,4);}
  else if(c.weapon==='knife'){rr(g,-6,-8,12,30,4,'#2a1a14',3);poly(g,[[-8,-8],[-7,-66],[5,-88],[8,-8]],lg(g,-8,0,8,0,['#8f9aa8','#ffffff']),3.5);ell(g,0,8,16,14,c.robe?'#0a0a0e':c.skin,4);}
  else ell(g,0,0,16,15,c.skin,4);
  g.restore();
  // head: the character's own picture, else the drawn mask
  limb(g,x*.5,-50,x,y+34,28,c.skin);
  const own=A.face(g,x,y,104,{clipR:48,emoji:false,tilt:A.look.x*.06+Math.sin(t*1.5)*.03});
  if(!own){const M=c.mask;ell(g,x,y,42,50,c.skin,5);
   if(M==='hockey'){ell(g,x,y+2,40,48,'#efe9d8',4);for(const s of [-1,1])ell(g,x+s*15,y-8,9,8,'#0a0a0a',3);for(const [X,Y] of [[0,10],[-10,20],[10,20],[0,28],[-18,30],[18,30],[-8,-30],[8,-30]])ell(g,x+X,y+Y,2.6,2.6,'#0a0a0a',0);poly(g,[[x,y-46],[x-8,y-24],[x+8,y-24]],'#b0201a',2);for(const s of [-1,1])poly(g,[[x+s*36,y+8],[x+s*22,y+16],[x+s*30,y+26]],'#b0201a',2);}
   else if(M==='white'){ell(g,x,y+2,40,48,'#f2f0ea',4);for(const s of [-1,1])ell(g,x+s*15,y-6,9,7,'#050505',3);g.lineWidth=4;g.strokeStyle='#8a867c';g.beginPath();g.moveTo(x-10,y+24);g.lineTo(x+10,y+24);g.stroke();poly(g,[[x-40,y-12],[x-34,y-46],[x,y-58],[x+34,y-46],[x+40,y-12],[x+22,y-32],[x-22,y-32]],'#3a2616',4);}
   else if(M==='ghost'){poly(g,[[x-50,y+44],[x-54,y-20],[x,y-66],[x+54,y-20],[x+50,y+44]],'#0c0c12',5);poly(g,[[x-28,y-34],[x+28,y-34],[x+30,y+6],[x+14,y+54],[x-14,y+54],[x-30,y+6]],'#f4f2ea',4);for(const s of [-1,1]){poly(g,[[x+s*6,y-10],[x+s*24,y-24],[x+s*22,y+8]],'#050505',2);}ell(g,x,y+32,7,14+up*5,'#050505',2);}
   else if(M==='hide'){ell(g,x,y+2,42,50,'#b88a62',4);g.strokeStyle='#4a2a18';g.lineWidth=3;for(const [X1,Y1,X2,Y2] of [[-30,-20,-6,-24],[6,-24,30,-18],[-20,20,20,20]]){g.beginPath();g.moveTo(x+X1,y+Y1);g.lineTo(x+X2,y+Y2);g.stroke();for(let i=0;i<4;i++){const q=i/3,X=x+X1+(X2-X1)*q,Y=y+Y1+(Y2-Y1)*q;g.beginPath();g.moveTo(X,Y-5);g.lineTo(X,Y+5);g.stroke();}}for(const s of [-1,1])ell(g,x+s*15,y-6,8,7,'#0a0505',3);ell(g,x,y+24,14,6+up*8,'#1a0808',3);poly(g,[[x-44,y-10],[x-36,y-48],[x+36,y-48],[x+44,y-10],[x+20,y-36],[x-20,y-36]],'#2a1a10',4);}
   else if(M==='pins'){for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const X=x+i*15,Y=y+j*17;if((X-x)**2/1600+(Y-y)**2/2300>1)continue;g.strokeStyle='#7a8490';g.lineWidth=2;g.beginPath();g.moveTo(X,Y);g.lineTo(X+i*3,Y-9+j*2);g.stroke();ell(g,X+i*3,Y-9+j*2,2,2,'#eef2f6',0);}for(const s of [-1,1])ell(g,x+s*14,y-4,7,6,'#050505',3);g.lineWidth=3;g.strokeStyle='#3a2a2a';g.beginPath();g.moveTo(x-10,y+26);g.lineTo(x+10,y+26);g.stroke();}
   else{for(const s of [-1,1]){ell(g,x+s*15,y-4,8,7,'#f6f0c8',3);ell(g,x+s*15+A.look.x*3,y-3,3,3,'#111',0);}g.fillStyle='rgba(90,20,10,.4)';for(const [X,Y,R] of [[-22,14,10],[20,20,12],[6,-26,9]]){g.beginPath();g.arc(x+X,y+Y,R,0,TAU);g.fill();}ell(g,x,y+26,16,5+up*9,'#2a0606',3);fangs(g,x,y+22,26,5,6);}}
  if(c.hat){ell(g,x,y-38,62,13,'#4a3222',4);poly(g,[[x-36,y-40],[x-30,y-78],[x-8,y-70],[x+14,y-80],[x+32,y-74],[x+36,y-40]],lg(g,0,y-80,0,y-40,['#6a4a34','#3a2618']),4);g.fillStyle='#1a100a';g.fillRect(x-36,y-50,72,9);}
  if(A.dmg>.5){g.fillStyle='#a01812';for(const [X,Y] of [[-40,46],[30,10]]){g.beginPath();g.ellipse(X,Y,14,7,.5,0,TAU);g.fill();}}}};
// these stand a little lower than the other bosses, so the health bar never covers the face
for(const[b,dy]of[[warlord,22],[queen,20],[slasher,28]]){const draw=b.draw;b.hit=b.hit.map(([x,y,r])=>[x,y+dy,r]);for(const k in b.muz)b.muz[k]=[b.muz[k][0],b.muz[k][1]+dy];b.draw=(g,A)=>{g.save();g.translate(0,dy);draw(g,A);g.restore();};}
Object.assign(exports,{warlord,queen,bug,slasher});
