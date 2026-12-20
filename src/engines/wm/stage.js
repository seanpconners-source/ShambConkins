// WHO WANTS TO BE A MILLIONAIRE: the shots (src/engines/millionaire.js picks them, like the show's director). Every shot uses
// GPT's pictures (src/data/wmSprites.js, wm:<slot>) when they're in and draws its own stand-in when not: the dark studio in the
// round with the glowing glass floor and light rig, Regis in his monochrome suit, the chrome hot seats, our characters' faces
// on the contestants, the family, the audience, the Fastest Finger riser, the phone screen, the check.
const WS=require('src/data/wmSprites.js');
const {drawFaceById}=require('src/headFacts.js');
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const money=n=>'$'+n.toLocaleString('en-US');
function txt(g,str,x,y,size,col,{font='"SC Nunito",sans-serif',w=900,max=0,align='center'}={}){g.save();g.font=`${w} ${size}px ${font}`;g.textAlign=align;g.textBaseline='middle';
 if(max){const m=g.measureText(str).width;if(m>max)g.font=`${w} ${size*max/m}px ${font}`;}g.fillStyle=col;g.fillText(str,x,y);g.restore();}
function cover(g,im,x,y,w,h,z=1){const k=Math.max(w/im.width,h/im.height)*z,iw=im.width*k,ih=im.height*k;g.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih);}
// ---- the studio (drawn): navy dark, light rig, the floor ring glowing blue/purple, chrome arches, the audience in the dark
function studio(g,W,H,t,{hi=0,floorY=.72,zoom=1,cx=.5}={}){const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,hi?'#020214':'#05072a');bg.addColorStop(1,'#01010a');g.fillStyle=bg;g.fillRect(0,0,W,H);
 const fx=W*cx,fy=H*floorY,R=Math.max(W,H)*.55*zoom;
 // audience: rows of dim heads in an arc behind
 if(!hi){g.fillStyle='rgba(40,50,110,.55)';for(let r=0;r<4;r++)for(let i=0;i<34;i++){const a=Math.PI*(1.05+i/34*.9),x=fx+Math.cos(a)*R*(1.05+r*.12),y=fy+Math.sin(a)*R*(.36+r*.05)-r*H*.035;if(y<0||y>H)continue;g.beginPath();g.arc(x,y,R*.018,0,TAU);g.fill();}}
 // chrome arches
 g.strokeStyle=hi?'rgba(120,140,255,.18)':'rgba(170,190,255,.35)';g.lineWidth=Math.max(2,R*.012);for(let i=-2;i<=2;i++){g.beginPath();g.ellipse(fx+i*R*.42,fy-R*.05,R*.2,R*.55,0,Math.PI,TAU);g.stroke();}
 // light rig beams
 g.save();g.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const a=Math.sin(t*(.25+i*.05)+i)*.35,x=W*(i+.5)/7;const gr=g.createLinearGradient(x,0,x,fy);gr.addColorStop(0,`rgba(90,120,255,${hi?.12:.2})`);gr.addColorStop(1,'rgba(90,120,255,0)');g.fillStyle=gr;
  g.beginPath();g.moveTo(x-6,0);g.lineTo(x+6,0);g.lineTo(x+Math.sin(a)*H+R*.12,fy);g.lineTo(x+Math.sin(a)*H-R*.12,fy);g.fill();}
 // the glass floor ring
 const fl=g.createRadialGradient(fx,fy,R*.05,fx,fy,R*.7);fl.addColorStop(0,hi?'rgba(140,60,255,.55)':'rgba(70,120,255,.6)');fl.addColorStop(.6,hi?'rgba(60,20,160,.25)':'rgba(40,70,200,.28)');fl.addColorStop(1,'rgba(0,0,0,0)');
 g.fillStyle=fl;g.save();g.translate(fx,fy);g.scale(1,.28);g.beginPath();g.arc(0,0,R*.7,0,TAU);g.fill();g.restore();
 g.strokeStyle=hi?'rgba(200,120,255,.6)':'rgba(140,190,255,.7)';g.lineWidth=2;for(const k of [.32,.5,.66]){g.beginPath();g.ellipse(fx,fy,R*k,R*k*.28,0,0,TAU);g.stroke();}
 g.restore();if(hi){const sp=g.createRadialGradient(fx,fy-H*.15,10,fx,fy-H*.15,R*.5);sp.addColorStop(0,'rgba(255,255,255,.08)');sp.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=sp;g.fillRect(0,0,W,H);}}
// a backdrop picture (cover) or the drawn studio; returns its spots (fractions) for placing people
function backdrop(g,W,H,t,base,opts){const b=WS.backdrop(base,W,H);if(b.im){cover(g,b.im,0,0,W,H);return b.slot?.spots||{};}studio(g,W,H,t,opts);return null;}
// ---- the hot seat (drawn): tall chrome frame, black seat, foot ring
function chair(g,x,y,h,dir=1){const pic=WS.picture('hotseat-chair');if(pic){const k=h/pic.height;g.save();g.translate(x,y);if(dir<0)g.scale(-1,1);g.drawImage(pic,-pic.width*k/2,-740*k,pic.width*k,pic.height*k);g.restore();return;}
 g.save();g.translate(x,y);g.scale(dir,1);g.strokeStyle='#c9d3ea';g.lineWidth=h*.025;g.lineCap='round';
 g.beginPath();g.moveTo(0,0);g.lineTo(0,-h*.42);g.stroke();g.beginPath();g.ellipse(0,-h*.16,h*.16,h*.035,0,0,TAU);g.stroke();
 g.beginPath();g.moveTo(-h*.18,-h*.42);g.lineTo(h*.16,-h*.42);g.moveTo(-h*.16,-h*.42);g.lineTo(-h*.2,-h*.95);g.stroke();
 g.fillStyle='#14151c';g.fillRect(-h*.17,-h*.47,h*.34,h*.06);g.fillRect(-h*.23,-h*.95,h*.07,h*.5);g.restore();}
// ---- Regis (drawn stand-in until GPT's pictures): dark suit, shirt and tie the same dark colour, white-grey hair
const SUIT=['#1d2433','#2b2533','#1f2a2a'];
function regis(g,x,y,h,{seated=true,cu=false,talk=0,mood='neutral',dir=1,t=0,suit=0}={}){
 const pic=cu?WS.picture('host-cu-'+mood)||WS.picture('host-cu-neutral'):seated?WS.picture('host-sit-'+mood)||WS.picture('host-sit-neutral'):WS.picture('host-stand-'+mood)||WS.picture('host-stand-welcome');
 if(pic){const k=h/pic.height;g.save();g.translate(x,y);if(dir<0)g.scale(-1,1);g.drawImage(pic,-pic.width*k/2,-pic.height*k,pic.width*k,pic.height*k);g.restore();return;}
 const c=SUIT[suit%3];g.save();g.translate(x,y);g.scale(dir,1);const u=h/10;
 if(cu){// chest up
  g.fillStyle=c;g.beginPath();g.moveTo(-u*4.2,0);g.quadraticCurveTo(-u*4,-u*4.4,-u*1.2,-u*5);g.lineTo(u*1.2,-u*5);g.quadraticCurveTo(u*4,-u*4.4,u*4.2,0);g.fill();
  g.fillStyle='#262c3d';g.beginPath();g.moveTo(-u*.9,-u*5);g.lineTo(0,-u*2);g.lineTo(u*.9,-u*5);g.fill();g.fillStyle='#384056';g.fillRect(-u*.25,-u*4.6,u*.5,u*2.6);
  face(g,0,-u*7.1,u*3.8,talk,mood,t);}
 else{const sy=seated?-u*3.6:-u*5;
  g.fillStyle=c;if(seated){g.fillRect(-u*.4,sy,u*2.6,u*1);g.fillRect(u*1.6,sy,u*.9,u*3.4);}else{g.fillRect(-u*.9,sy,u*.8,u*5);g.fillRect(u*.1,sy,u*.8,u*5);}
  g.fillStyle='#0b0b10';g.fillRect(seated?u*1.4:-u*1,-u*.4,u*1.3,u*.4);
  g.fillStyle=c;g.beginPath();g.roundRect(-u*1.3,sy-u*3.6,u*2.6,u*4,u*.8);g.fill();g.fillStyle='#384056';g.fillRect(-u*.18,sy-u*3.5,u*.36,u*2.4);
  g.fillStyle=c;g.beginPath();g.roundRect(u*.6,sy-u*3.3,u*.7,u*2.8,u*.3);g.fill();g.fillStyle='#e3b897';g.beginPath();g.arc(u*1.1,sy-u*.4,u*.38,0,TAU);g.fill();
  face(g,0,sy-u*4.8,u*2.3,talk,mood,t);}
 g.restore();}
function face(g,x,y,s,talk,mood,t){g.save();g.translate(x,y);g.fillStyle='#e8bf9e';g.beginPath();g.ellipse(0,0,s*.36,s*.46,0,0,TAU);g.fill();
 g.fillStyle='#e9e7ef';g.beginPath();g.ellipse(0,-s*.3,s*.4,s*.22,0,Math.PI,TAU);g.fill();g.fillRect(-s*.4,-s*.32,s*.08,s*.3);g.fillRect(s*.32,-s*.32,s*.08,s*.3);
 g.fillStyle='#2b2230';const ey=-s*.06;for(const sx of [-1,1]){g.beginPath();g.ellipse(sx*s*.14,ey,s*.035,s*.045,0,0,TAU);g.fill();g.fillRect(sx*s*.14-s*.08,ey-s*.11-(mood==='final'||mood==='stare'?s*.03:0),s*.16,s*.025);}
 const open=talk?(.25+.75*Math.abs(Math.sin(t*13)))*s*.07:0;g.fillStyle='#7a2c30';g.beginPath();
 if(mood==='sad'){g.ellipse(0,s*.22,s*.1,s*.03,0,Math.PI,TAU);}else g.ellipse(0,s*.2,s*.12,s*.025+open,0,0,TAU);g.fill();g.restore();}
// ---- a contestant / family / audience person: a drawn body (or GPT's headless body) with the character's face
const SHIRTS=['#2f6bd8','#c23b4e','#3a9a5b','#8a5ad8','#d88a2f','#2fa3b3','#6b6b78','#b3477d'];
function person(g,id,x,y,h,{seated=true,cu=false,mood='normal',dir=-1,shirt=0,arms='down',body=null,t=0}={}){
 const kind=cu?'cu':seated?'sit':'stand',pic=body?WS.picture(`con-${body}-${kind}-${arms}`)||WS.picture(`con-${body}-${kind}-neutral`):null;
 if(pic){const slot=WS.SLOTS[`con-${body}-${kind}-${arms}`]||WS.SLOTS[`con-${body}-${kind}-neutral`],k=h/pic.height,f=slot.face;g.save();g.translate(x,y);g.scale(dir<0?1:-1,1);
  g.drawImage(pic,-pic.width*k/2,-pic.height*k,pic.width*k,pic.height*k);g.restore();if(f)drawFaceById(g,id,mood,x+(dir<0?1:-1)*(f[0]-pic.width/2)*k,y-(pic.height-f[1])*k,f[2]*k*.92,dir);return;}
 const u=h/10,c=SHIRTS[shirt%SHIRTS.length];g.save();g.translate(x,y);
 if(cu){g.fillStyle=c;g.beginPath();g.moveTo(-u*4,0);g.quadraticCurveTo(-u*3.8,-u*4.2,-u*1,-u*4.8);g.lineTo(u*1,-u*4.8);g.quadraticCurveTo(u*3.8,-u*4.2,u*4,0);g.fill();g.restore();
  drawFaceById(g,id,mood,x,y-u*7,u*4.4,dir);return;}
 const sy=seated?-u*3.6:-u*5;g.fillStyle='#2a2d3a';
 if(seated){g.fillRect(-u*2.2,sy,u*2.6,u*1);g.fillRect(-u*2.4,sy,u*.9,u*3.4);}else{const sw=Math.sin(t*6)*u*.4;g.fillRect(-u*.9+sw,sy,u*.8,u*5);g.fillRect(u*.1-sw,sy,u*.8,u*5);}
 g.fillStyle=c;g.beginPath();g.roundRect(-u*1.3,sy-u*3.6,u*2.6,u*4,u*.8);g.fill();
 const up=arms==='cheer'||arms==='jump';g.fillStyle=c;for(const sx of [-1,1]){g.save();g.translate(sx*u*1.1,sy-u*3.2);g.rotate(up?sx*-2.6:arms==='think'&&sx<0?-.4:sx*.12);g.beginPath();g.roundRect(-u*.32,0,u*.64,u*2.8,u*.3);g.fill();g.fillStyle='#d9a885';g.beginPath();g.arc(0,u*2.9,u*.36,0,TAU);g.fill();g.fillStyle=c;g.restore();}
 g.restore();drawFaceById(g,id,mood,x,y+sy-u*4.75,u*2.7,dir);}
// a seated crowd row: people from the waist up behind a rail (family / audience / Fastest Finger)
function crowd(g,ids,x0,x1,y,h,{mood=()=> 'normal',arms=()=> 'down',t=0,rail='#0d1030',desk=false}={}){const n=ids.length,step=(x1-x0)/Math.max(1,n);
 ids.forEach((id,i)=>{const x=x0+step*(i+.5),bob=Math.sin(t*2+i)*h*.01;person(g,id,x,y+bob,h,{seated:false,mood:mood(i),arms:arms(i),shirt:i*3+1,t:0});});
 if(desk){ids.forEach((_,i)=>{const x=x0+step*(i+.5),w=step*.8;const d=WS.picture('ff-desk');if(d){const k=w/d.width;g.drawImage(d,x-w/2,y-h*.42,w,d.height*k);}
   else{g.fillStyle='#0c1546';g.beginPath();g.roundRect(x-w/2,y-h*.42,w,h*.5,h*.06);g.fill();g.strokeStyle='#6f8dff';g.lineWidth=2;g.stroke();g.fillStyle='#173bcf';g.fillRect(x-w*.25,y-h*.38,w*.5,h*.12);}});}
 else{g.fillStyle=rail;g.fillRect(x0,y-h*.38,x1-x0,h*.5);g.fillStyle='rgba(160,180,255,.5)';g.fillRect(x0,y-h*.38,x1-x0,2);}}
// ---- the logo (drawn badge until wm:logo)
function logo(g,cx,cy,r,t=0){const pic=WS.picture('logo')||null;if(pic){const k=r*2/pic.width;g.drawImage(pic,cx-r,cy-pic.height*k/2,r*2,pic.height*k);return;}
 g.save();g.translate(cx,cy);const sw=g.createRadialGradient(0,0,r*.1,0,0,r);sw.addColorStop(0,'#3a2ac9');sw.addColorStop(.7,'#120a62');sw.addColorStop(1,'#05031f');g.fillStyle=sw;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
 g.strokeStyle='#d9b45a';g.lineWidth=r*.05;g.stroke();g.rotate(t*.3);g.strokeStyle='rgba(140,120,255,.5)';g.lineWidth=r*.02;for(let i=0;i<6;i++){g.rotate(TAU/6);g.beginPath();g.arc(r*.3,0,r*.5,-.6,.6);g.stroke();}g.rotate(-t*.3-TAU);
 g.fillStyle='#f3d27a';txt(g,'WHO WANTS TO BE A',0,-r*.28,r*.15,'#f3d27a',{font:'Georgia,serif',w:700,max:r*1.6});txt(g,'MILLIONAIRE',0,r*.05,r*.3,'#ffe39a',{font:'Georgia,serif',w:700,max:r*1.7});g.restore();}
// ---- lower third: name + where they're from / what they do
function lowerThird(g,W,H,name,sub,k=1){const w=Math.min(W*.7,520),h=Math.min(H*.12,70),x=W*.06,y=H*.72;g.save();g.globalAlpha=clamp(k,0,1);
 const gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#1b2fb3');gr.addColorStop(1,'rgba(10,16,80,.0)');g.fillStyle=gr;g.fillRect(x,y,w,h);g.fillStyle='#d9b45a';g.fillRect(x,y,4,h);
 txt(g,name,x+16,y+h*.36,h*.42,'#fff',{align:'left',max:w*.9});if(sub)txt(g,sub,x+16,y+h*.74,h*.24,'#cbd5ff',{align:'left',w:700,max:w*.9});g.restore();}
// ---- the phone a friend screen: their face in the window, the 30-second clock ring sweeping
function phoneScreen(g,W,H,id,name,left,t){const pic=WS.picture('phone-screen'),s=Math.min(W*.9,H*.75*1.33),w=s,h=s*.75,x=(W-w)/2,y=(H-h)/2-H*.04;
 g.fillStyle='rgba(2,3,20,.85)';g.fillRect(0,0,W,H);
 if(pic){g.drawImage(pic,x,y,w,h);}else{g.fillStyle='#071146';g.beginPath();g.roundRect(x,y,w,h,h*.06);g.fill();g.strokeStyle='#7f9bff';g.lineWidth=3;g.stroke();txt(g,'PHONE A FRIEND',W/2,y+h*.1,h*.07,'#ffd76a',{font:'Georgia,serif',w:700});}
 const cx=x+w*.5,cy=y+h*.44,r=h*.25;g.strokeStyle='rgba(255,255,255,.15)';g.lineWidth=h*.035;g.beginPath();g.arc(cx,cy,r*1.12,0,TAU);g.stroke();
 g.strokeStyle=left<=5?'#ff5a4a':'#ffb43a';g.beginPath();g.arc(cx,cy,r*1.12,-Math.PI/2,-Math.PI/2+TAU*clamp(left/30,0,1));g.stroke();
 g.save();g.beginPath();g.arc(cx,cy,r,0,TAU);g.clip();g.fillStyle='#1c2a78';g.fillRect(cx-r,cy-r,r*2,r*2);drawFaceById(g,id,'think',cx,cy+r*.1,r*1.2,1);g.restore();
 txt(g,String(Math.max(0,Math.ceil(left))),cx+r*1.55,cy-r*.8,h*.12,left<=5?'#ff5a4a':'#fff',{font:'"SC Bangers",Impact,sans-serif',w:400});
 g.fillStyle='#0d1b6e';g.fillRect(x+w*.25,y+h*.78,w*.5,h*.1);txt(g,name,W/2,y+h*.83,h*.06,'#fff',{max:w*.48});}
// ---- the audience vote chart
function audChart(g,W,H,pcts,k,labels='ABCD'){const pic=WS.picture('aud-chart'),s=Math.min(W*.86,H*.7*1.33),w=s,h=s*.75,x=(W-w)/2,y=(H-h)/2-H*.05;
 if(pic)g.drawImage(pic,x,y,w,h);else{g.fillStyle='rgba(4,8,50,.92)';g.beginPath();g.roundRect(x,y,w,h,h*.05);g.fill();g.strokeStyle='#7f9bff';g.lineWidth=3;g.stroke();txt(g,'ASK THE AUDIENCE',W/2,y+h*.09,h*.07,'#ffd76a',{font:'Georgia,serif',w:700});}
 const bx=x+w*.12,bw=w*.76,by=y+h*.82,bh=h*.6;pcts.forEach((p,i)=>{const cx=bx+bw*(i+.5)/4,v=p*k;const gr=g.createLinearGradient(0,by-bh*v/100,0,by);gr.addColorStop(0,'#ffd76a');gr.addColorStop(1,'#e8780f');g.fillStyle=gr;g.fillRect(cx-bw*.07,by-bh*v/100,bw*.14,bh*v/100);
  txt(g,Math.round(v)+'%',cx,by-bh*v/100-h*.04,h*.05,'#fff');txt(g,labels[i],cx,by+h*.06,h*.06,'#ff9a1f');});}
// ---- the giant check
function check(g,cx,cy,w,name,amount){const pic=WS.picture('check'),h=w*.42;if(pic){g.drawImage(pic,cx-w/2,cy-h/2,w,h);}
 else{g.fillStyle='#f4f1e4';g.beginPath();g.roundRect(cx-w/2,cy-h/2,w,h,w*.02);g.fill();g.strokeStyle='#2a3c8f';g.lineWidth=w*.008;g.strokeRect(cx-w/2+w*.02,cy-h/2+w*.02,w*.96,h-w*.04);
  txt(g,'PAY TO THE ORDER OF',cx-w*.42,cy-h*.18,w*.024,'#2a3c8f',{align:'left',w:800});logo(g,cx+w*.38,cy-h*.25,w*.07);}
 txt(g,name,cx-w*.1,cy-h*.18,w*.045,'#14153a',{font:'"Brush Script MT","Segoe Script",cursive',w:700,max:w*.5});
 g.fillStyle='#fff';g.strokeStyle='#2a3c8f';g.lineWidth=2;g.fillRect(cx-w*.2,cy+h*.04,w*.5,h*.26);g.strokeRect(cx-w*.2,cy+h*.04,w*.5,h*.26);txt(g,money(amount),cx+w*.05,cy+h*.17,w*.07,'#14153a',{font:'Georgia,serif',w:700,max:w*.46});
 txt(g,'Regis Philbin',cx+w*.28,cy+h*.4,w*.035,'#14153a',{font:'"Brush Script MT","Segoe Script",cursive',w:700});}
Object.assign(exports,{studio,backdrop,chair,regis,person,crowd,logo,lowerThird,phoneScreen,audChart,check,txt,cover,money,SHIRTS});
