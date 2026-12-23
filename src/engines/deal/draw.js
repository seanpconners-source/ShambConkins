// DEAL OR NO DEAL: everything that's drawn. Each piece uses GPT's picture (src/data/dealSprites.js) when it's in and a drawn
// stand-in when not. A shot is drawn into a box 0,0..W,H (the engine moves and clips it), t = seconds.
const DS=require('src/data/dealSprites.js');
const {lookOf}=require('src/data/castLooks.js');
const PEOPLE=require('src/engines/tpir/people.js');
const {money}=require('src/engines/deal/rules.js');
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),UI='"SC Nunito",sans-serif',LED='"Helvetica Neue",Arial,sans-serif';
function txt(g,str,x,y,size,col,{w=900,align='center',max=0,font=UI,stroke=null}={}){g.save();g.textAlign=align;g.textBaseline='middle';g.font=`${w} ${size}px ${font}`;
 if(max){const m=g.measureText(str).width;if(m>max){size*=max/m;g.font=`${w} ${size}px ${font}`;}}if(stroke){g.lineWidth=size*.18;g.strokeStyle=stroke;g.lineJoin='round';g.strokeText(str,x,y);}g.fillStyle=col;g.fillText(str,x,y);g.restore();}
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,Math.max(0,r));};
const vgrad=(g,y0,y1,...c)=>{const l=g.createLinearGradient(0,y0,0,y1);c.forEach((k,i)=>l.addColorStop(i/(c.length-1),k));return l;};
// ---- the studio. Returns map(fraction of the picture's height) -> y
function backdrop(g,W,H,t,base,{call=false,fit=null}={}){let b=call?DS.backdrop('set-podium-call',W,H):{im:null};const own=!!b.im;if(!own)b=DS.backdrop(base,W,H);
 if(b.im){const k=Math.max(W/b.im.width,H/b.im.height),w=b.im.width*k,h0=base==='set-stairs'?Math.min(b.im.height*k,H*1.04):b.im.height*k,h=h0*(fit?fit(b.shape,f=>H-h0+f*h0):1),oy=base==='set-stairs'?H-h:(H-h)/2;// the steps: every row stays on screen (a short, wide screen squeezes them a little)
g.drawImage(b.im,(W-w)/2,oy,w,h);/* the dark wall goes on above it */if(oy>0){g.drawImage(b.im,0,0,b.im.width,b.im.height*.012,(W-w)/2,0,w,oy+1);g.fillStyle=vgrad(g,0,oy,'rgba(4,4,14,.9)','rgba(4,4,14,0)');g.fillRect(0,0,W,oy);}if(call&&!own){g.fillStyle='rgba(4,8,50,.55)';g.fillRect(0,0,W,H);}
  return {shape:b.shape,pic:true,y:f=>oy+f*h};}
 const u=Math.max(W,H);g.fillStyle=call?vgrad(g,0,H,'#02020c','#070a2c','#1a0412'):vgrad(g,0,H,'#060618','#14133f','#07071a');g.fillRect(0,0,W,H);
 // the wall: light columns, then the audience in the dark
 for(let i=0;i<13;i++){const x=W*(i+.5)/13,a=(call?.1:.22)+.08*Math.sin(t*1.3+i*1.7);g.fillStyle=`rgba(${call?'70,90,255':i%2?'255,190,90':'120,130,255'},${a})`;g.fillRect(x-u*.004,0,u*.008,H*.62);}
 if(base!=='set-stairs'){for(let r=0;r<4;r++)for(let i=0;i<26;i++){const x=W*((i+(r%2)*.5)/25),y=H*(.34+r*.07);g.fillStyle=`rgba(${call?'14,16,50':'34,32,78'},${.75+.06*r})`;g.beginPath();g.arc(x,y,u*.013,0,TAU);g.fill();g.fillRect(x-u*.017,y+u*.011,u*.034,u*.05);}}
 g.save();g.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=W*(i+.5)/6,a=Math.sin(t*(.3+i*.06)+i*2)*.4,l=g.createLinearGradient(0,0,0,H*.9);l.addColorStop(0,call?'rgba(60,80,255,.16)':'rgba(190,190,255,.2)');l.addColorStop(1,'rgba(60,60,255,0)');g.fillStyle=l;
  g.beginPath();g.moveTo(x-4,0);g.lineTo(x+4,0);g.lineTo(x+a*H*.5+u*.06,H*.9);g.lineTo(x+a*H*.5-u*.06,H*.9);g.fill();}g.restore();
 if(base!=='set-stairs'){const fy=H*.72;g.fillStyle=vgrad(g,fy,H,call?'#0b0f3a':'#26235c','#05050f');g.fillRect(0,fy,W,H-fy);g.strokeStyle=call?'rgba(255,60,60,.5)':'rgba(255,205,110,.75)';g.lineWidth=Math.max(2,u*.004);g.beginPath();g.ellipse(W/2,H*.95,W*.62,H*.16,0,Math.PI,TAU);g.stroke();
  const sp=g.createRadialGradient(W/2,H*.9,4,W/2,H*.9,W*.5);sp.addColorStop(0,call?'rgba(150,170,255,.35)':'rgba(255,235,190,.32)');sp.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sp;g.fillRect(0,H*.6,W,H*.4);}
 return {shape:b.shape,pic:false,y:f=>f*H};}
// ---- a case: closed with its number, or open with the money inside the lid (k = how far open 0..1)
const caseCol=()=>['#fff','#ff5a4a'];
function caseClosed(g,cx,cy,w,n){const p=DS.picture('case-closed');if(p){const k=w/p.width,S=DS.SLOTS['case-closed'].win,q=p.width/800;g.drawImage(p,cx-w/2,cy-p.height*k/2,w,p.height*k);if(n)txt(g,String(n),cx-w/2+(S[0]+S[2]/2)*q*k,cy-p.height*k/2+(S[1]+S[3]/2)*q*k,S[3]*q*k*.9,'#10131c',{font:LED});return;}
 const h=w*.68,x=cx-w/2,y=cy-h/2;g.save();g.strokeStyle='#8d95a5';g.lineWidth=w*.045;rr(g,cx-w*.15,y-h*.13,w*.3,h*.22,w*.04);g.stroke();
 g.fillStyle=vgrad(g,y,y+h,'#f4f7fb','#a9b1c0','#6d7484');rr(g,x,y,w,h,w*.05);g.fill();g.strokeStyle='#4c5362';g.lineWidth=Math.max(1,w*.012);g.stroke();
 g.strokeStyle='rgba(60,66,80,.55)';g.beginPath();g.moveTo(x,y+h*.24);g.lineTo(x+w,y+h*.24);g.stroke();for(const s of [.24,.76]){g.fillStyle='#e8c56a';g.fillRect(x+w*s-w*.04,y+h*.17,w*.08,h*.13);}
 g.fillStyle='#fdfdfd';rr(g,cx-w*.23,y+h*.34,w*.46,h*.5,w*.03);g.fill();g.restore();if(n)txt(g,String(n),cx,y+h*.6,h*.48,'#10131c',{font:LED});}
function caseOpen(g,cx,cy,w,v,k=1){const p=DS.picture('case-open'),c=caseCol(v);if(p){const q=w/p.width,s=p.width/800,S=DS.SLOTS['case-open'].win,y=cy-p.height*q/2;g.drawImage(p,cx-w/2,y,w,p.height*q);if(k>.6)txt(g,money(v),cx-w/2+(S[0]+S[2]/2)*s*q,y+(S[1]+S[3]/2)*s*q,S[3]*s*q*.62,c[0],{max:S[2]*s*q*.94,font:LED});return;}
 const h=w*.62,lh=h*clamp(k,.05,1),y=cy;g.save();g.fillStyle='#8d95a5';rr(g,cx-w/2,y-lh,w,lh,w*.04);g.fill();g.fillStyle=vgrad(g,y-lh,y,'#7d0b12','#b8141d');rr(g,cx-w*.46,y-lh*.93,w*.92,lh*.86,w*.03);g.fill();
 g.fillStyle=vgrad(g,y,y+h*.42,'#c9d0dc','#6d7484');rr(g,cx-w/2,y,w,h*.42,w*.04);g.fill();g.fillStyle='#e8c56a';g.fillRect(cx-w*.28,y+h*.04,w*.09,h*.1);g.fillRect(cx+w*.19,y+h*.04,w*.09,h*.1);
 if(k>.6){g.shadowColor=c[1];g.shadowBlur=w*.08;txt(g,money(v),cx,y-lh*.5,h*.4,c[0],{max:w*.84,font:LED});}g.restore();}
// ---- a case model standing with her feet at (x,fy), h tall
const SKIN=['#f1c7a3','#f3d2b5','#8a5a3a','#d9a274','#f5d6bd','#b57b4e','#6d4429','#efc6a0'],HAIR=['#15110f','#e8c878','#1c1310','#4a2c18','#a5401c','#120e0c','#17100c','#a07848'];
function model(g,x,fy,h,i,{pose='stand',n=0,v=null,open=0,t=0,alpha=1,hot=false}={}){const m=i%DS.NM,p=DS.picture('model-'+(1+m)),M=DS.MODEL;g.save();g.globalAlpha*=alpha;
 if(p){const fi=Math.max(0,M.frames.indexOf(pose)),cw=p.width/M.frames.length,q=p.height/M.h,k=h/M.unit,X=x-M.feet[0]*k,Y=fy-M.feet[1]*k;if(hot){g.shadowColor='#ffd76a';g.shadowBlur=h*(hot===2?.12:.06);}for(let n=hot===2?3:1;n>0;n--)g.drawImage(p,fi*cw,0,cw,M.h*q,X,Y,M.w*k,M.h*k);g.shadowBlur=0;
  const own=M.plate[pose]||M.lid[pose]?DS.modelWin(m,pose):null,pl=M.plate[pose]&&own,ld=M.lid[pose]&&own;if(pl&&n)txt(g,String(n),X+(pl[0]+pl[2]/2)*k,Y+(pl[1]+pl[3]/2)*k,pl[3]*k*.95,'#10131c',{font:LED});if(ld&&v!=null)txt(g,money(v),X+(ld[0]+ld[2]/2)*k,Y+(ld[1]+ld[3]/2)*k,ld[3]*k*.5,caseCol(v)[0],{font:LED,max:ld[2]*k*.92});g.restore();return;}
 const u=h/100,sw=pose.startsWith('walk')?Math.sin(t*7+i)*u*2:Math.sin(t*1.4+i)*u*.4;g.translate(x,fy);
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,0,u*13,u*2.4,0,0,TAU);g.fill();
 g.fillStyle=HAIR[m];g.beginPath();g.ellipse(0,-u*88,u*8,u*9.5,0,0,TAU);g.fill();if(m!==6){rr(g,-u*8,-u*89,u*16,u*(m===5?12:19),u*5);g.fill();}
 g.fillStyle=vgrad(g,-u*75,0,'#3a6bff','#1b2fa8','#0d1660');g.beginPath();g.moveTo(-u*8,-u*74);g.quadraticCurveTo(-u*5,-u*58,-u*8.5,-u*44);g.quadraticCurveTo(-u*11+sw,-u*20,-u*12+sw,0);g.lineTo(u*12+sw,0);g.quadraticCurveTo(u*11+sw,-u*20,u*8.5,-u*44);g.quadraticCurveTo(u*5,-u*58,u*8,-u*74);g.fill();
 g.fillStyle=SKIN[m];g.fillRect(-u*2.4,-u*82,u*4.8,u*9);rr(g,-u*10,-u*76,u*20,u*4,u*2);g.fill();
 g.beginPath();g.ellipse(0,-u*88,u*5.6,u*7.2,0,0,TAU);g.fill();
 g.fillStyle='#1c1418';for(const s of [-1,1]){g.beginPath();g.ellipse(s*u*2.2,-u*89,u*.75,u*.95,0,0,TAU);g.fill();}g.strokeStyle='#b0203a';g.lineWidth=u*.95;g.lineCap='round';g.beginPath();if(pose==='sorry')g.arc(0,-u*82.4,u*1.8,Math.PI*1.15,Math.PI*1.85);else g.arc(0,-u*86,u*2.3,.35,Math.PI-.35);g.stroke();
 g.strokeStyle=SKIN[m];g.lineWidth=u*3.2;for(const s of [-1,1]){g.beginPath();g.moveTo(s*u*9.5,-u*73);g.quadraticCurveTo(s*u*14,-u*60,s*u*(pose==='wave'&&s>0?17:9),pose==='wave'&&s>0?-u*(94+3*Math.sin(t*9)):-u*50);g.stroke();}
 if(hot){g.shadowColor='#ffd76a';g.shadowBlur=u*12;}
 if(v!=null||open>0)caseOpen(g,0,-u*46,u*34,v??0,open||1);else caseClosed(g,0,-u*46,u*33,n);g.restore();}
// ---- the host (drawn: shaved head, soul patch, dark suit)
function host(g,x,fy,h,pose='talk',t=0,talk=false){const p=DS.picture('host-'+pose)||DS.picture('host-talk');if(p){const k=h/1220*(1280/p.height);g.drawImage(p,x-p.width*k/2,fy-1250*(p.height/1280)*k,p.width*k,p.height*k);return;}
 const u=h/100,step=pose.startsWith('walk')?Math.sin(t*7)*u*4:0;g.save();g.translate(x,fy);g.lineCap='round';g.lineJoin='round';g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(0,0,u*15,u*2.6,0,0,TAU);g.fill();
 g.fillStyle='#14151d';g.beginPath();g.moveTo(-u*7.5,-u*46);g.lineTo(-u*7+step,0);g.lineTo(-u*1+step,0);g.lineTo(0,-u*40);g.lineTo(u*1-step,0);g.lineTo(u*7-step,0);g.lineTo(u*7.5,-u*46);g.fill();
 g.fillStyle=vgrad(g,-u*82,-u*40,'#2c2f40','#191b27');rr(g,-u*11,-u*81,u*22,u*41,u*5);g.fill();g.fillStyle='#07080d';g.beginPath();g.moveTo(-u*3.6,-u*81);g.lineTo(u*3.6,-u*81);g.lineTo(0,-u*58);g.fill();
 const arm=(s,ex,ey,hx,hy,fist)=>{g.strokeStyle='#232636';g.lineWidth=u*5;g.beginPath();g.moveTo(s*u*9,-u*77);g.lineTo(ex*u,ey*u);g.lineTo(hx*u,hy*u);g.stroke();g.fillStyle='#e6b48e';g.beginPath();g.arc(hx*u,hy*u,u*(fist?3:2.6),0,TAU);g.fill();};
 const b=Math.sin(t*3)*1;if(pose==='arms'){arm(-1,-17,-66,-25,-70+b);arm(1,17,-66,25,-70+b);}else if(pose==='point'){arm(-1,-14,-62,-12,-46);arm(1,18,-80,29,-92);}else if(pose==='phone'){arm(-1,-14,-62,-10,-48);arm(1,17,-70,8.5,-87);g.fillStyle='#050507';rr(g,u*6.6,-u*95,u*3,u*13,u*1);g.fill();}
 else if(pose==='hangup'){arm(-1,-14,-62,-10,-48);arm(1,15,-62,12,-52);g.fillStyle='#050507';rr(g,u*11,-u*60,u*3,u*12,u*1);g.fill();}else if(pose==='wince'){arm(-1,-14,-62,-10,-48);arm(1,17,-80,5,-97);}else if(pose==='clap'){const q=Math.abs(Math.sin(t*11))*4;arm(-1,-13,-62,-2-q,-64);arm(1,13,-62,2+q,-64);}
 else if(pose==='fist'){arm(-1,-14,-62,-10,-48);arm(1,17,-68,28,-70,true);}else{arm(-1,-14,-62,-10,-48);arm(1,15,-63,19,-66+b*2);}
 g.fillStyle='#e6b48e';g.fillRect(-u*3,-u*86,u*6,u*7);g.beginPath();g.ellipse(0,-u*91,u*6.4,u*8.4,0,0,TAU);g.fill();for(const s of [-1,1]){g.beginPath();g.ellipse(s*u*6.4,-u*90.5,u*1.2,u*2,0,0,TAU);g.fill();}
 g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.ellipse(-u*2,-u*96.4,u*2.4,u*1.3,-.4,0,TAU);g.fill();g.fillStyle='#231712';for(const s of [-1,1]){g.beginPath();g.ellipse(s*u*2.5,-u*92,u*.8,pose==='laugh'?u*.35:u,0,0,TAU);g.fill();g.fillRect(s*u*2.5-u*1.6,-u*(pose==='wince'?94.4:94.8),u*3.2,u*.6);}
 g.fillStyle='#6b1e22';g.beginPath();const op=pose==='laugh'?1.9:talk?.4+1.1*Math.abs(Math.sin(t*12)):.35;g.ellipse(0,-u*86.8,u*2.4,u*op,0,0,TAU);g.fill();g.fillStyle='#231712';rr(g,-u*.9,-u*85.1,u*1.8,u*1.7,u*.4);g.fill();g.restore();}
// ---- a contestant or supporter: the show's own headless sheets (body-1..30), else our own drawn Deal contestants in the same
// outfits (never another show's people: owner, Dec 21), with our characters' faces and hands to match
const shade=(c,k)=>'#'+[1,3,5].map(i=>Math.round(Math.min(255,parseInt(c.slice(i,i+2),16)*k)).toString(16).padStart(2,'0')).join('');
const OUTFIT=DS.PEOPLE.map((p,i)=>({...p,top2:shade(p.top,.55),shoe:['#f2f2f4','#1a1a20','#5a3a22','#0e0e14','#e8e8ec'][i%5]})),TONE=['#e2ab84','#cf9468','#a06a42','#6b4329'];
// arms per pose: [left elbow, left hand, right elbow, right hand] in hundredths of the height from the feet's middle
const ARMS={stand:[-15,-60,-13,-44,15,-60,13,-44],wave:[-15,-60,-13,-44,19,-76,23,-94],clap:[-15,-61,-2,-64,15,-61,2,-64],think:[-14,-60,2,-56,15,-60,5,-76],point:[-15,-60,-13,-44,19,-77,31,-86],cheer:[-19,-78,-17,-97,19,-78,17,-97],
 sad:[-15,-59,-9,-41,15,-59,9,-41],nervous:[-14,-60,-1.5,-67,14,-60,1.5,-67],nodeal:[-18,-66,-27,-56,18,-66,27,-56],press:[-15,-60,-13,-44,16,-58,20,-42]};
function body(g,i,x,fy,h,pose,t,tone=0){const O=OUTFIT[(i-1+30)%30],u=h/100,w=O.wide||1,skin=TONE[tone],a=(ARMS[pose]||ARMS.stand).slice(),bob=pose==='cheer'?Math.abs(Math.sin(t*7+i))*2.2:0;
 if(pose==='wave')a[6]+=Math.sin(t*9)*4;if(pose==='clap'){const q=Math.abs(Math.sin(t*10+i))*4;a[2]-=q;a[6]+=q;}if(pose==='nodeal'){const q=Math.sin(t*8+i)*9;a[2]+=q+8;a[6]-=q+8;}
 g.save();g.translate(x,fy);g.fillStyle='rgba(0,0,0,.38)';g.beginPath();g.ellipse(0,0,u*15*w,u*2.4,0,0,TAU);g.fill();g.translate(0,-bob*u);g.lineCap='round';g.lineJoin='round';
 for(const s of [-1,1]){g.fillStyle=O.shoe;rr(g,s*u*5.4*w-u*3.6+s*u*.8,-u*3,u*7.2,u*3.2,u*1.4);g.fill();
  const l=g.createLinearGradient(s*u*1,0,s*u*10*w,0);l.addColorStop(0,O.leg);l.addColorStop(.5,O.leg);l.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=O.leg;g.beginPath();g.moveTo(0,-u*48);g.lineTo(s*u*9.2*w,-u*48);g.lineTo(s*u*8.4*w,-u*2);g.lineTo(s*u*2.2,-u*2);g.lineTo(s*u*.7,-u*40);g.fill();g.fillStyle=l;g.globalAlpha=.45;g.fill();g.globalAlpha=1;}
 // neck and shirt
 g.fillStyle=skin;g.fillRect(-u*2.7,-u*83,u*5.4,u*8);g.fillStyle='rgba(60,20,10,.25)';g.fillRect(-u*2.7,-u*80.5,u*5.4,u*2);
 const hem=O.kind==='bowling'||O.kind==='jersey'?-42:-45,waist=O.kind==='blouse'?7.4:9.2*w;g.fillStyle=vgrad(g,-u*79,hem*u,O.top,O.top,O.top2);g.beginPath();g.moveTo(-u*3.4,-u*79.4);g.quadraticCurveTo(-u*9*w,-u*79,-u*11.6*w,-u*74);g.quadraticCurveTo(-u*waist,-u*62,-u*(waist+1.6),hem*u);g.lineTo(u*(waist+1.6),hem*u);g.quadraticCurveTo(u*waist,-u*62,u*11.6*w,-u*74);g.quadraticCurveTo(u*9*w,-u*79,u*3.4,-u*79.4);g.closePath();g.fill();
 g.save();g.clip();g.lineWidth=u*1.6;
 if(O.kind==='jersey'){g.fillStyle='#fff';g.fillRect(-u*14,-u*58,u*28,u*2);g.fillRect(-u*14,-u*54.6,u*28,u*1);g.fillStyle='rgba(255,255,255,.9)';g.fillRect(-u*14,-u*76,u*4,u*9);g.fillRect(u*10,-u*76,u*4,u*9);}
 else if(O.kind==='bowling'){g.fillStyle='#f4e7c4';g.fillRect(-u*9,-u*82,u*4,u*42);g.fillRect(u*5,-u*82,u*4,u*42);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-u*.4,-u*78,u*.8,u*40);}
 else if(O.kind==='cardigan'){g.fillStyle='#f1ecf6';g.beginPath();g.moveTo(-u*3.4,-u*80);g.lineTo(u*3.4,-u*80);g.lineTo(u*2.6,-u*40);g.lineTo(-u*2.6,-u*40);g.fill();for(let k=0;k<34;k++){g.fillStyle=`rgba(255,240,255,${.25+.6*Math.abs(Math.sin(t*2.4+k*1.9))})`;g.beginPath();g.arc(((k*47)%23-11.5)*u,-u*(43+(k*31)%35),u*.35,0,TAU);g.fill();}}
 else if(O.kind==='polo'){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(-u*.9,-u*80,u*1.8,u*10);}
 else if(O.kind==='tee'){g.strokeStyle=O.top2;g.beginPath();g.arc(0,-u*81.5,u*4.4,.25,Math.PI-.25);g.stroke();}
 else{g.fillStyle=skin;g.beginPath();g.moveTo(-u*4,-u*80);g.lineTo(u*4,-u*80);g.lineTo(0,-u*70.5);g.fill();}
 const sh=g.createLinearGradient(-u*12*w,0,u*12*w,0);sh.addColorStop(0,'rgba(0,0,0,.28)');sh.addColorStop(.3,'rgba(255,255,255,.12)');sh.addColorStop(1,'rgba(0,0,0,.34)');g.fillStyle=sh;g.fillRect(-u*16,-u*82,u*32,u*44);g.restore();
 if(O.kind==='polo'||O.kind==='bowling'){g.fillStyle=O.top2;for(const s of [-1,1]){g.beginPath();g.moveTo(0,-u*76.5);g.lineTo(s*u*4.6,-u*80.4);g.lineTo(s*u*5.4,-u*76.8);g.closePath();g.fill();}}
 // arms: sleeve to the elbow (long for the cardigan and blouses), then skin, then the hand
 const long=O.kind==='cardigan'||O.kind==='blouse';[[-1,a[0],a[1],a[2],a[3]],[1,a[4],a[5],a[6],a[7]]].forEach(([s,ex,ey,hx,hy])=>{const X=ex*w*u,Y=ey*u,HX=hx*u*(Math.abs(hx)>8?w:1),HY=hy*u,sx=s*u*10*w,sy=-u*75;
  g.strokeStyle=long?O.top:skin;g.lineWidth=u*(long?4.6:4);g.beginPath();g.moveTo(X,Y);g.lineTo(HX,HY);g.stroke();g.strokeStyle=O.top;g.lineWidth=u*5.6*(w>1?1.12:1);g.beginPath();g.moveTo(sx,sy);g.lineTo(long?X:sx+(X-sx)*.72,long?Y:sy+(Y-sy)*.72);g.stroke();if(!long){g.strokeStyle=skin;g.lineWidth=u*4;g.beginPath();g.moveTo(sx+(X-sx)*.78,sy+(Y-sy)*.78);g.lineTo(X,Y);g.stroke();}
  g.fillStyle=skin;g.beginPath();g.arc(HX,HY,u*2.7,0,TAU);g.fill();});g.restore();return bob*u;}
function person(g,s,c,x,fy,h,o={}){const n=c.body,img=DS.picture('body-'+n),pose=o.pose||c.pose||'stand',mood=o.mood||c.mood||'normal',dir=o.dir||1,t=o.t||0;
 if(img){PEOPLE.contestant(g,s,c.who,x,fy,h*1.07,{body:c.body,pose,mood,dir,t,art:{img,D:DS.bodyDef(n)}});return;}
 const up=body(g,c.body,x,fy,h,pose,t,lookOf(c.id).tone);PEOPLE.face(g,s,c.who,x,fy-h*.885-up,h*.145,mood,dir);}
function podium(g,x,fy,w,n){const p=DS.picture('podium'),h=w*.72;if(p){const ph=w*p.height/p.width;g.drawImage(p,x-w/2,fy-ph,w,ph);if(n)caseClosed(g,x,fy-ph*.835-w*.36*.75*.4,w*.36,n);/* its bottom edge on the middle of the glass top */return;}
 g.save();g.fillStyle=vgrad(g,fy-h,fy,'#2a2c44','#0b0c18');g.beginPath();g.moveTo(x-w*.5,fy-h);g.lineTo(x+w*.5,fy-h);g.lineTo(x+w*.38,fy);g.lineTo(x-w*.38,fy);g.fill();g.strokeStyle='#ffcf6a';g.lineWidth=Math.max(2,w*.018);g.shadowColor='#ffb52e';g.shadowBlur=w*.06;g.beginPath();g.moveTo(x-w*.5,fy-h);g.lineTo(x+w*.5,fy-h);g.stroke();g.restore();if(n)caseClosed(g,x,fy-h-w*.125,w*.36,n);}
// ---- the Banker in his booth: a silhouette, never a face
// where the glass is in GPT's booth pictures [left,top,right,bottom]
const GLASS={wide:[.18,.158,.83,.53],tall:[.165,.29,.835,.443],fold:[.175,.255,.83,.474]};
function booth(g,W,H,t,{phone=true}={}){const bd=DS.backdrop('set-booth',W,H),pic=bd.im;
 if(pic&&DS.picture('banker')){// close on the window, a slow push in; he sits inside it at his desk, the frame and its posts in front of the dark
  const G=GLASS[bd.shape],im=DS.picture('banker'),gw=(G[2]-G[0])*pic.width,gh=(G[3]-G[1])*pic.height,k=Math.max(W/pic.width,H/pic.height,Math.min(H*.6/gh,W*1.5/gw))*(1+.03*Math.sin(t*.35)),gx=(G[0]+G[2])/2*pic.width,gy=(G[1]+G[3])/2*pic.height;
  const X=Math.min(0,Math.max(W-pic.width*k,W/2-gx*k)),Y=Math.min(0,Math.max(H-pic.height*k,H*.47-gy*k)),x0=X+G[0]*pic.width*k,y0=Y+G[1]*pic.height*k,w=gw*k,h=gh*k,s=h*1.02,cx=x0+w/2;
  g.fillStyle='#02030a';g.fillRect(0,0,W,H);g.drawImage(pic,X,Y,pic.width*k,pic.height*k);g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();const glow=g.createRadialGradient(cx,y0+h*.45,h*.05,cx,y0+h*.45,h*.75);glow.addColorStop(0,'rgba(255,168,60,.42)');glow.addColorStop(1,'rgba(255,150,40,0)');g.fillStyle=glow;g.fillRect(x0,y0,w,h);g.drawImage(im,cx-s/2,y0+h-s*.945,s,s);g.restore();return;}
 if(pic)backdrop(g,W,H,t,'set-booth');
 else{g.fillStyle='#030308';g.fillRect(0,0,W,H);const bx=W*.08,by=H*.12,bw=W*.84,bh=H*.68;g.fillStyle=vgrad(g,by,by+bh,'#7a4210','#c97a1e','#40200a');g.fillRect(bx,by,bw,bh);for(let i=0;i<24;i++){g.fillStyle='rgba(20,8,0,.55)';g.fillRect(bx,by+bh*i/24,bw,bh/52);}
  g.strokeStyle='#1a1a24';g.lineWidth=W*.02;g.strokeRect(bx,by,bw,bh);g.fillStyle='rgba(255,255,255,.05)';g.beginPath();g.moveTo(bx+bw*.1,by);g.lineTo(bx+bw*.3,by);g.lineTo(bx+bw*.12,by+bh);g.lineTo(bx-bw*.02,by+bh);g.fill();}
 const s=Math.min(W*.62,H*.62),x=W/2,y=H*.8,p=DS.picture('banker');if(p){g.drawImage(p,x-s/2,y-s,s,s);return;}
 const lean=Math.sin(t*.9)*s*.01;g.save();g.translate(x+lean,y);g.fillStyle='#020204';g.shadowColor='#ffb04a';g.shadowBlur=s*.035;g.beginPath();g.moveTo(-s*.42,0);g.quadraticCurveTo(-s*.4,-s*.42,-s*.12,-s*.48);g.lineTo(s*.12,-s*.48);g.quadraticCurveTo(s*.4,-s*.42,s*.42,0);g.fill();g.beginPath();g.ellipse(0,-s*.64,s*.125,s*.165,0,0,TAU);g.fill();
 if(phone){g.strokeStyle='#020204';g.lineWidth=s*.09;g.lineCap='round';g.beginPath();g.moveTo(s*.3,-s*.26);g.lineTo(s*.34,-s*.44);g.lineTo(s*.17,-s*.6);g.stroke();rr(g,s*.11,-s*.76,s*.06,s*.24,s*.02);g.fill();}g.shadowBlur=0;g.fillRect(-s*.8,-s*.04,s*1.6,s*.3);g.restore();}
// ---- the 26 on the steps. gone = Set of opened numbers. Returns the tap boxes [{n,x,y,w,h}]
function spots(shape){const S=DS.STEPS[shape],out=[];let n=0;for(let r=S.rows.length-1;r>=0;r--)for(let i=0;i<S.n[r];i++)out.push({n:++n,r,i,of:S.n[r],y:S.rows[r]});return out;}
// the models' heels stand this far (share of their height) up from the lit front edge, on the step itself (owner, Dec 23: "standing
// slightly too forward... at the very edge of the step"); the tap boxes come from the same feet line, so they move along
const BACK=.025;
function stairs(g,W,H,t,{x0=0,x1=W,top=0,gone=new Set(),own=0,hot=0,sel=0,picked=null,reveal=null,enter=1,wave=false}={}){const tall=(sh,H)=>{const S=DS.STEPS[sh];return Math.min(H*(S.rows[1]-S.rows[0])*(sh==='tall'?1.56:1.95),(x1-x0)/Math.max(...S.n)*2.6);};
 // an upright phone: the back row stands low enough that nobody is behind the Pause and Exit buttons (`top` = their bottom edge)
 const bd=backdrop(g,W,H,t,'set-stairs',{fit:top&&x1>=W?(sh,y)=>Math.min(1,(H-top-tall(sh,H)*(1+BACK))/(H-y(DS.STEPS[sh].rows[0]))):null}),sp=spots(bd.shape),S=DS.STEPS[bd.shape],hits=[];
 if(!bd.pic)S.rows.forEach((f,r)=>{const y=H*f,nx=r+1<S.rows.length?H*S.rows[r+1]:H;g.fillStyle=vgrad(g,y,nx,'rgba(110,130,255,.5)','rgba(24,26,84,.95)');g.fillRect(0,y-H*.012,W,nx-y+H*.012);g.fillStyle='#e6ecff';g.fillRect(0,y-H*.012,W,Math.max(2,H*.006));});
 const cw=(x1-x0)/Math.max(...S.n),mh=Math.min(tall(bd.shape,H),(bd.y(S.rows[0])-5)/(1+BACK));/* nobody's hair above the top of the screen */
 for(const q of sp.slice().sort((a,b)=>a.r-b.r||a.i-b.i)){if(gone.has(q.n)&&reveal?.n!==q.n||q.n===own)continue;const x=(x0+x1)/2+(q.i-(q.of-1)/2)*cw,fy=bd.y(q.y)-mh*BACK,k=clamp(enter*1.7-(S.rows.length-1-q.r)*.12-q.i*.03,0,1),rv=!reveal?null:reveal.many?(reveal.many.has(q.n)?{v:reveal.many.get(q.n),k:reveal.k,good:reveal.many.get(q.n)<1000}:null):reveal.n===q.n?reveal:null;if(k<=0)continue;
  model(g,x,fy-(1-k)*H*.35,mh,q.n*5+q.r,{pose:rv?(rv.good?'open':'sorry'):k<1?(Math.floor(t*5)%2?'walk1':'walk2'):wave?'wave':'stand',n:q.n,v:rv?rv.v:null,open:rv?rv.k:0,t,alpha:k,hot:sel===q.n?2:hot===q.n||!!picked?.has(q.n)});
  // where a finger finds this one: the whole metal case (x,y,w,h; the plate + its rim and handle), then the woman holding it
  const M=DS.MODEL,z=mh/M.unit,pl=DS.modelWin((q.n*5+q.r)%DS.NM,'stand');hits.push({n:q.n,x:x+(pl[0]-24-M.feet[0])*z,y:fy+(pl[1]-40-M.feet[1])*z,w:(pl[2]+48)*z,h:(pl[3]+66)*z,cx:x,fy,mh,cw});
  // highlighted, waiting for the second tap: a gold frame pulsing round her case
  if(sel===q.n){const b=hits[hits.length-1],p=.5+.5*Math.sin(t*6),o=b.w*(.05+.05*p);g.save();g.strokeStyle='#ffd76a';g.lineWidth=Math.max(2.5,b.w*.05);g.shadowColor='#ffb52e';g.shadowBlur=b.w*(.2+.25*p);rr(g,b.x-o,b.y-o,b.w+o*2,b.h+o*2,b.w*.1);g.stroke();g.stroke();g.restore();}}return hits;}
// the case under a finger: a metal case itself wins; else the woman you see there (the front row stands before the one behind it); else the
// nearest case, if the finger is just beside it. Gone cases are not in `hits`, so their empty step belongs to nobody
function caseAt(hits,x,y){const f=hits.slice().reverse(),c=f.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(c)return c;
 const m=f.find(b=>{const up=(b.fy-y)/b.mh;return up>=-.02&&up<=1&&Math.abs(x-b.cx)<=b.mh*(up>.82?.095:up>.5?.15:.11);});if(m)return m;
 let best=null,bd=1e9;for(const b of f){const d=Math.hypot(x-b.x-b.w/2,y-b.y-b.h/2);if(d<bd){bd=d;best=b;}}return best&&bd<best.cw*.62?best:null;}
// ---- the money board: 13 low amounts, 13 high ones, all gold bars; one that's gone flips over to brown. cols = [[x,y,w,h],[x,y,w,h]]
function board(g,cols,VALUES,left,flash,t){[VALUES.slice(0,13),VALUES.slice(13)].forEach((vals,c)=>{const [x,y,w,h]=cols[c],rh=h/13;
 g.save();g.fillStyle=vgrad(g,y,y+h,'#1a0c02','#0a0502','#2a1303');rr(g,x-3,y-3,w+6,h+4,6);g.fill();g.strokeStyle='#d9791a';g.lineWidth=2;g.stroke();g.restore();
 vals.forEach((v,i)=>{const yy=y+i*rh,bh=rh*.86,f=!left.includes(v),k=f&&flash&&flash.vs.includes(v)?clamp((t-flash.t0-.25)/.5,0,1):f?1:0,on=k<.5,sy=Math.max(.04,Math.abs(Math.cos(k*Math.PI))),pic=DS.picture(on?(c?'board-bar-high':'board-bar-low'):'board-bar-gone');
  g.save();g.translate(x,yy+bh/2);g.scale(1,sy);
  if(pic)g.drawImage(pic,0,-bh/2,w,bh);else{g.fillStyle=on?vgrad(g,-bh/2,bh/2,'#ffe79a','#eda92a','#a8620a'):vgrad(g,-bh/2,bh/2,'#4a2c12','#33200e','#1d1106');rr(g,0,-bh/2,w,bh,bh*.22);g.fill();}
  if(on&&f){g.fillStyle='rgba(255,255,255,.55)';rr(g,0,-bh/2,w,bh,bh*.22);g.fill();}
  if(on)txt(g,money(v),w-w*.07,bh*.03,bh*.76,'#241300',{align:'right',max:w*.84,font:LED});g.restore();});});}
// ---- the offer in lights
function offerBoard(g,cx,cy,w,label,amount,t,k=1){const p=DS.picture('offer-frame'),h=w*(p?p.height/p.width:.34);g.save();
 if(p)g.drawImage(p,cx-w/2,cy-h/2,w,h);else{g.fillStyle='#d39a2c';rr(g,cx-w/2,cy-h/2,w,h,h*.12);g.fill();g.fillStyle='#05060f';rr(g,cx-w*.475,cy-h*.42,w*.95,h*.84,h*.08);g.fill();for(let i=0;i<30;i++){const a=(i/30),px=cx-w*.488+w*.976*a;g.fillStyle=(i+Math.floor(t*8))%3?'#fff3c0':'#8a5a10';for(const s of [-1,1]){g.beginPath();g.arc(px,cy+s*h*.46,h*.018,0,TAU);g.fill();}}}
 txt(g,label,cx,cy-h*.24,h*.13,'#ffcf6a',{max:w*.8});if(k>0){g.shadowColor='#ffb52e';g.shadowBlur=h*.16;txt(g,amount,cx,cy+h*(p?.07:.1),h*(p?.37:.44)*(1+.25*(1-k)),'#fff6d8',{max:w*.82,font:LED});}g.restore();return h;}
// ---- the button under its glass lid: lid 0 open .. 1 closed. Returns the two tap boxes
function button(g,cx,cy,s,lid,t,press=0){const x=cx-s/2,y=cy-s/2,p=DS.picture(lid>.5?'button-closed':'button-open');
 if(p)g.drawImage(p,x,y,s,s);else{g.save();g.fillStyle=vgrad(g,cy-s*.04,cy+s*.46,'#dfe4ee','#7a8296','#3a3f50');rr(g,cx-s*.44,cy-s*.02,s*.88,s*.46,s*.05);g.fill();g.fillStyle='#0b0c16';rr(g,cx-s*.38,cy+s*.03,s*.76,s*.36,s*.04);g.fill();
  const pu=.5+.5*Math.sin(t*5);g.shadowColor='#ff2a2a';g.shadowBlur=s*(.05+.06*pu);g.fillStyle='#7c0a0e';g.beginPath();g.ellipse(cx,cy+s*.235,s*.25,s*.13,0,0,TAU);g.fill();g.shadowBlur=0;const r=g.createRadialGradient(cx-s*.06,cy+s*.14,s*.01,cx,cy+s*.2,s*.26);r.addColorStop(0,'#ff9a90');r.addColorStop(.4,'#f0202a');r.addColorStop(1,'#a00a14');g.fillStyle=r;g.beginPath();g.ellipse(cx,cy+s*(.2+.03*press),s*.23,s*.12,0,0,TAU);g.fill();
  // the glass lid, hinged at the back
  const top=cy-s*.02-s*.42*(1-lid)+s*.02*lid,hh=s*(.42*(1-lid)+.44*lid);g.fillStyle='rgba(170,205,255,.24)';rr(g,cx-s*.42,top,s*.84,hh,s*.04);g.fill();g.strokeStyle='rgba(230,240,255,.85)';g.lineWidth=s*.014;g.stroke();g.strokeStyle='rgba(255,255,255,.4)';g.beginPath();g.moveTo(cx-s*.3,top+hh*.85);g.lineTo(cx-s*.12,top+hh*.15);g.stroke();
  g.fillStyle='#eef2fa';rr(g,cx-s*.09,(lid>.5?top+hh-s*.03:top-s*.03),s*.18,s*.05,s*.02);g.fill();g.restore();}
 return {deal:{x,y:cy,w:s,h:s/2},no:{x,y,w:s,h:s/2}};}
function logo(g,cx,cy,w,t){const p=DS.picture('logo');if(p){const h=w*p.height/p.width;g.drawImage(p,cx-w/2,cy-h/2,w,h);return;}const F='"SC Bangers",Impact,sans-serif';caseClosed(g,cx,cy,w*.72,0);g.fillStyle='rgba(4,4,20,.62)';rr(g,cx-w*.5,cy-w*.23,w,w*.5,w*.03);g.fill();g.strokeStyle='#ffcf6a';g.lineWidth=w*.008;g.stroke();
 txt(g,'DEAL',cx,cy-w*.12,w*.2,'#ffd76a',{font:F,w:400,stroke:'#4a2600'});txt(g,'OR',cx,cy+w*.025,w*.08,'#fff',{font:F,w:400});txt(g,'NO DEAL',cx,cy+w*.155,w*.2,'#fff',{font:F,w:400,stroke:'#10134a',max:w*.92});}
Object.assign(exports,{txt,backdrop,caseClosed,caseOpen,caseCol,model,host,person,podium,booth,spots,stairs,caseAt,board,offerBoard,button,logo});
