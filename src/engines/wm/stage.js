// WHO WANTS TO BE A MILLIONAIRE: the shots (src/engines/millionaire.js picks them, like the show's director). Every shot uses
// GPT's pictures (src/data/wmSprites.js, wm:<slot>) when they're in and draws its own stand-in when not: the dark studio in the
// round with the glowing glass floor and light rig, Regis in his monochrome suit, the chrome hot seats, our characters' faces
// on the contestants, the family, the audience, the Fastest Finger riser, the phone screen, the check.
const WS=require('src/data/wmSprites.js');
const {drawFaceById,faceHeight,faceGeom,drawNeck,facesLoading}=require('src/headFacts.js');
const {lookOf}=require('src/data/castLooks.js');
const {onePerson,cell:dyedCell,DYE,SUIT:SUITS}=require('src/engines/gameshow/bodies.js');
const {NECKS}=require('src/data/wmNecks.js');
// Faces on GPT's headless bodies: the bottom of the face goes on a spot placed by eye on every body, down in the collar like the
// Price Is Right audience, and the face is as wide as that body wants (src/data/wmNecks.js). Owner, Dec 22: "the heads in
// millionaire all float and sizes arent right". wear(): the neck in the collar's gap, the body, the head, and a fist or hands
// that belong in front of the face again on top. `body(x0,y0,x1,y1)` draws the body picture (or that part of it, picture px).
function wear(g,id,mood,nk,at,k,dir,body,cap=false){const [x,y]=at(nk[0],nk[1]);let w=nk[2]*k;if(cap)w*=headCap(id);drawNeck(g,id,x,y,nk[2]*k);body();
 drawFaceById(g,id,mood,x,y-faceHeight(id,mood,w)*.5,w,dir);if(nk[3]){const [a,b]=[at(nk[3][0],nk[3][1]),at(nk[3][2],nk[3][3])];g.save();g.beginPath();g.rect(Math.min(a[0],b[0]),a[1],Math.abs(b[0]-a[0]),b[1]-a[1]);g.clip();body();g.restore();}}
// in a row of people, a head much wider than its face (a big hat, a cartoon skull) is shrunk so it doesn't dwarf the row
const CAPS=new Map();function headCap(id){if(CAPS.has(id))return CAPS.get(id);let k=1;try{const o=faceGeom(id,'normal',100,0,0,false),r=o?Math.max(o.head.w,o.head.h*.8)/100:1;if(r>1.45)k=1.45/r;}catch{}CAPS.set(id,k);return k;}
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
// THE CAMERA: a backdrop picture cover-fitted, or framed so `focus` (picture fractions [x0,y0,x1,y1]) sits inside `rect`
// (screen px {x0,y0,x1,y1}: the part of the screen the question panel and money tree leave free) as big as fits (up to
// maxZoom x the cover size), never showing past the picture's edges. `ease` ({id}) = glide there when the shot id is the
// same as last frame (a camera move), else cut. Returns the picture's spots + map(fx,fy)->[x,y] and k (screen px per
// picture px); without the picture the drawn studio and null.
function backdrop(g,W,H,t,base,opts={}){const b=WS.backdrop(base,W,H);if(!b.im){studio(g,W,H,t,opts);return null;}
 const im=b.im,iw=im.width,ih=im.height,k0=Math.max(W/iw,H/ih)*(opts.zoomPic||1);let k=k0,cx=.5,cy=.5,rx=W/2,ry=H/2;
 const foc=typeof opts.focus==='function'?opts.focus(b.shape,iw,ih):opts.focus;
 if(foc){const [x0,y0,x1,y1]=foc,r=opts.rect||{x0:0,y0:0,x1:W,y1:H},rw=r.x1-r.x0,rh=r.y1-r.y0;
  k=clamp(Math.min(rw/((x1-x0)*iw),rh/((y1-y0)*ih)),k0,k0*(opts.maxZoom||2.6));cx=(x0+x1)/2;cy=(y0+y1)/2;rx=(r.x0+r.x1)/2;ry=(r.y0+r.y1)/2;
  // people taller than the free band: keep their heads (the top of the focus) in it, the graphics cover the rest
  if((y1-y0)*ih*k>rh){cy=y0;ry=r.y0+rh*.06;}}
 let ox=rx-cx*iw*k,oy=ry-cy*ih*k;ox=clamp(ox,W-iw*k,0);oy=clamp(oy,H-ih*k,0);
 const e=opts.ease;if(e){if(e.id===opts.id&&e.base===base&&e.iw===iw&&e.W===W&&e.H===H){const a=1-Math.exp(-(opts.dt||1/60)*2.2);e.k+=(k-e.k)*a;e.ox+=(ox-e.ox)*a;e.oy+=(oy-e.oy)*a;
  k=e.k;ox=clamp(e.ox,W-iw*k,0);oy=clamp(e.oy,H-ih*k,0);}else Object.assign(e,{id:opts.id,base,iw,W,H,k,ox,oy});}
 g.drawImage(im,ox,oy,iw*k,ih*k);
 return {...(b.slot?.spots||{}),pic:true,shape:b.shape,k,iw,ih,map:(fx,fy)=>[ox+fx*iw*k,oy+fy*ih*k],ph:ih*k,pw:iw*k};}
// where people go on each set, picture fractions per shape (measured on GPT's pictures, Dec 20): the hot seats right by the
// monitors (seats x, the floor, a seated person's picture height / picture height); the Fastest Finger desks in a row along
// the wall at the edge of the set (x span, floor in front of the wall, desk width / slot); the walk-down in the foreground
// (floor, standing picture height, Regis's spot)
const LAY={'set-hotseat':{wide:{seats:[.3,.7],floor:.91,h:.4},tall:{seats:[.27,.73],floor:.5,h:.17},fold:{seats:[.28,.72],floor:.58,h:.24}},
 // the Fastest Finger set: the lit wall in GPT's picture IS the front of the ten's one long curved desk (owner, Dec 22: "podiums just
 // pasted in a line... more real, exactly like the real show"). rail/wall = [middle, picture's edge] of the desk's top edge and of the
 // floor line, room = how much of a place one person fills, seats = the audience's rows behind them [seat tops], their x and pitch
 'set-ff':{wide:{x:[.02,.98],rail:[.581,.607],wall:[.717,.755],room:1.28,face:.026,house:{rows:[.305,.345,.395,.45,.515],x:[[0,.25],[.75,1]],pitch:.045}},
  tall:{x:[.012,.988],rail:[.332,.342],wall:[.422,.436],room:1.06,face:.02,house:{rows:[.195,.216,.24,.267,.298],x:[[0,.24],[.76,1]],pitch:.062}},
  fold:{x:[.015,.985],rail:[.266,.277],wall:[.392,.42],room:1.26,face:.021,house:{rows:[.105,.133,.162,.195,.226],x:[[0,.26],[.75,1]],pitch:.05}}},
 'set-walk':{wide:{floor:.985,h:.66,host:.7,from:.06},tall:{floor:.95,h:.44,host:.72,from:.05},fold:{floor:.96,h:.52,host:.72,from:.05}}};
LAY['set-hotseat-hi']=LAY['set-hotseat'];
const layOf=(base,bd)=>LAY[base]?.[bd?.shape||'wide'];
// seats measured on GPT's pictures (fractions of the picture): x of each seat, and per row [seat-back top, cushion]
const SEATS={'set-family':{wide:{x:[.2,.51,.82],rows:[[.27,.66]]},tall:{x:[.19,.5,.82],rows:[[.52,.69]]},fold:{x:[.18,.5,.83],rows:[[.46,.77]]}},
 'set-audience':{wide:{x:[.117,.27,.425,.578,.73,.883],rows:[[.074,.227],[.3,.458],[.537,.694],[.768,.93]]},tall:{x:[.12,.32,.51,.7,.89],rows:[[.1,.2],[.29,.39],[.487,.594],[.703,.813]]},
  fold:{x:[.1,.216,.333,.449,.562,.678,.798,.918],rows:[[.063,.174],[.3,.42],[.557,.689],[.829,.958]]}}};
// GPT's crowd strips: 8 poses of one waist-up person, 256 px apart; face circle at (128,110) d 92, waist at the bottom (512)
const STRIP={ff:4,family:3,aud:4},POSE={ff:{normal:0,type:1,think:2,look:3,win:4,sad:5,clap:6,gasp:7},family:{normal:0,clap:1,nervous:2,win:3,sad:4,wave:5,think:6,point:7},
 aud:{normal:0,think:0,clap:1,vote:2,gasp:3,laugh:4,win:5,cheer:5,nervous:6,stand:7,sad:3}};
const hashId=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h);};
// a woman's body for a woman, a man's for a man (castLooks.js); creatures and robots any
const WOMEN={ff:[2,4],family:[1],aud:[2,4]},MEN={ff:[1,3],family:[2,3],aud:[1,3]};
const stripN=(group,id)=>{const b=lookOf(id).build,l=b==='f'?WOMEN[group]:b==='m'?MEN[group]:null;return l?l[hashId(id)%l.length]:1+hashId(id)%STRIP[group];};
const stripOf=(group,id)=>WS.picture(`${group}-body-${stripN(group,id)}`);
// one waist-up person from a strip: (x, waist y), cell height h
// a cell cut out of the strip with its bottom faded out (the waist melts into the seat/desk instead of a hard cut)
const cells=new Map();
function cellCanvas(pic,cell,h,fade){const H=Math.max(24,Math.ceil(h/24)*24),key=pic.src.length+':'+pic.src.slice(-24)+'|'+cell+'|'+H+'|'+fade;let c=cells.get(key);if(c)return c;
 if(cells.size>160)cells.clear();c=document.createElement('canvas');const W=Math.round(H/2);c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(pic,cell*256,0,256,512,0,0,W,H);onePerson(x,W,H);
 if(fade){x.globalCompositeOperation='destination-out';const gr=x.createLinearGradient(0,H*(1-fade),0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');x.fillStyle=gr;x.fillRect(0,H*(1-fade),W,H*fade);}
 cells.set(key,c);return c;}
function stripPerson(g,group,id,x,y,h,pose,mood,fade=.16,dir=-1,wear1=-1){const n=stripN(group,id),pic=WS.picture(`${group}-body-${n}`);if(!pic)return false;const cell=POSE[group][pose]??POSE[group][mood]??0,k=h/512;
 const nk=NECKS[`${group}-body-${n}`][cell],suit=group==='ff'&&n>=3,H=Math.ceil(h/24)*24,
  // the same few bodies in different colours of clothes, never the same as the person beside them; hands to match the face
  cv=wear1<0?null:dyedCell(`${group}-body-${n}/${cell}`,pic,cell*256,0,256,512,H/2,H,{dye:(suit?SUITS:DYE)[(wear1*3+1)%(suit?SUITS:DYE).length],suit:suit?1:0,tone:lookOf(id).tone,fade}),body=()=>g.drawImage(cv||cellCanvas(pic,cell,h,fade),x-128*k,y-h,256*k,h);
 wear(g,id,mood,nk,(px,py)=>[x+(px-128)*k,y-h+py*k],k,dir,body,true);return true;}
// the camera focus for a seated group: the heads of row 0 (family) or all rows, picture fractions
function seatFocus(base,shape,n=99){const sp=SEATS[base]?.[shape];if(!sp)return null;const rows=sp.rows.slice(0,Math.max(1,Math.ceil(n/sp.x.length)));
 const t=rows[0][0],c=rows[rows.length-1][1],d=rows[0][1]-rows[0][0];return [Math.max(0,sp.x[0]-.14),Math.max(0,t-d*.55),Math.min(1,sp.x[sp.x.length-1]+.14),c];}
// people seated in the picture's seats (family / audience): seat i of each row, back rows first
function seated(g,group,base,bd,ids,{mood=()=> 'normal',pose=()=> null,t=0,fill=1}={}){const sp=SEATS[base]?.[bd.shape];if(!sp)return false;let n=0;
 sp.rows.forEach((row,r)=>sp.x.forEach((fx,i)=>{const slot=r*sp.x.length+i;if(n>=ids.length)return;if(fill<1&&((slot*7+3)%10)/10>=fill)return;const id=ids[n],j=n++;
  const [x,top]=bd.map(fx,row[0]),[,cush]=bd.map(fx,row[1]),y=cush+(cush-top)*.1,h=(cush-top)*(group==='aud'?1.85:1.5),bob=Math.sin(t*2+j)*h*.006;
  stripPerson(g,group,id,x,y+bob,h,pose(j),mood(j),.16,-1,group==='family'?j+2:-1);}));return true;}
// ---- the hot seat (drawn): tall chrome frame, black seat, foot ring
function chair(g,x,y,h,dir=1){const pic=WS.picture('hotseat-chair');if(pic){const k=h/pic.height;g.save();g.translate(x,y);if(dir<0)g.scale(-1,1);g.drawImage(pic,-pic.width*k/2,-687*k,pic.width*k,pic.height*k);g.restore();return;}
 g.save();g.translate(x,y);g.scale(dir,1);g.strokeStyle='#c9d3ea';g.lineWidth=h*.025;g.lineCap='round';
 g.beginPath();g.moveTo(0,0);g.lineTo(0,-h*.42);g.stroke();g.beginPath();g.ellipse(0,-h*.16,h*.16,h*.035,0,0,TAU);g.stroke();
 g.beginPath();g.moveTo(-h*.18,-h*.42);g.lineTo(h*.16,-h*.42);g.moveTo(-h*.16,-h*.42);g.lineTo(-h*.2,-h*.95);g.stroke();
 g.fillStyle='#14151c';g.fillRect(-h*.17,-h*.47,h*.34,h*.06);g.fillRect(-h*.23,-h*.95,h*.07,h*.5);g.restore();}
// ---- Regis (drawn stand-in until GPT's pictures): dark suit, shirt and tie the same dark colour, white-grey hair
const SUIT=['#1d2433','#2b2533','#1f2a2a'];
function regis(g,x,y,h,{seated=true,cu=false,talk=0,mood='neutral',dir=1,t=0,suit=0}={}){
 const pic=cu?WS.picture('host-cu-'+(REGIS_MOOD.cu[mood]||mood))||WS.picture('host-cu-neutral'):seated?WS.picture('host-sit-'+(REGIS_MOOD.sit[mood]||mood))||WS.picture('host-sit-neutral'):WS.picture('host-stand-'+mood)||WS.picture('host-stand-'+({shake:'shake',walk1:'walk1',walk2:'walk2'}[mood]||'welcome'));
 if(!cu&&!seated&&mood==='shake')dir=-dir;// GPT drew the handshake facing left, every other standing picture faces right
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
const CON_K=1.06;// GPT drew the contestants a little smaller than Regis
const SHIRTS=['#2f6bd8','#c23b4e','#3a9a5b','#8a5ad8','#d88a2f','#2fa3b3','#6b6b78','#b3477d'];
function person(g,id,x,y,h,{seated=true,cu=false,mood='normal',dir=-1,shirt=0,arms='down',body=null,t=0}={}){
 if(arms==='walk')arms='walk'+(1+Math.floor(t*4.5)%4);const kind=cu?'cu':seated?'sit':'stand',pic=body?WS.picture(`con-${body}-${kind}-${arms}`)||WS.picture(`con-${body}-${kind}-neutral`):null;
 if(pic){const slot=WS.SLOTS[`con-${body}-${kind}-${arms}`]||WS.SLOTS[`con-${body}-${kind}-neutral`],k=h*CON_K/pic.height,f=slot.face;const fl=kind==='stand'?(dir>0?1:-1):(dir<0?1:-1),body2=()=>{g.save();g.translate(x,y);g.scale(fl,1);g.drawImage(pic,-pic.width*k/2,-pic.height*k,pic.width*k,pic.height*k);g.restore();};
  const nm=WS.picture(`con-${body}-${kind}-${arms}`)?`con-${body}-${kind}-${arms}`:`con-${body}-${kind}-neutral`,nk=NECKS[nm];
  if(nk)wear(g,id,mood,nk,(px,py)=>[x+fl*(px-pic.width/2)*k,y-(pic.height-py)*k],k,dir,body2);else{body2();if(f)drawFaceById(g,id,mood,x+fl*(f[0]-pic.width/2)*k,y-(pic.height-f[1])*k,f[2]*k*.6,dir);}return;}
 const u=h/10,c=SHIRTS[shirt%SHIRTS.length];g.save();g.translate(x,y);
 if(cu){g.fillStyle=c;g.beginPath();g.moveTo(-u*4,0);g.quadraticCurveTo(-u*3.8,-u*4.2,-u*1,-u*4.8);g.lineTo(u*1,-u*4.8);g.quadraticCurveTo(u*3.8,-u*4.2,u*4,0);g.fill();g.restore();
  drawFaceById(g,id,mood,x,y-u*7,u*4.4,dir);return;}
 const sy=seated?-u*3.6:-u*5;g.fillStyle='#2a2d3a';
 if(seated){g.fillRect(-u*2.2,sy,u*2.6,u*1);g.fillRect(-u*2.4,sy,u*.9,u*3.4);}else{const sw=Math.sin(t*6)*u*.4;g.fillRect(-u*.9+sw,sy,u*.8,u*5);g.fillRect(u*.1-sw,sy,u*.8,u*5);}
 g.fillStyle=c;g.beginPath();g.roundRect(-u*1.3,sy-u*3.6,u*2.6,u*4,u*.8);g.fill();
 const up=arms==='cheer'||arms==='jump';g.fillStyle=c;for(const sx of [-1,1]){g.save();g.translate(sx*u*1.1,sy-u*3.2);g.rotate(up?sx*-2.6:arms==='think'&&sx<0?-.4:sx*.12);g.beginPath();g.roundRect(-u*.32,0,u*.64,u*2.8,u*.3);g.fill();g.fillStyle='#d9a885';g.beginPath();g.arc(0,u*2.9,u*.36,0,TAU);g.fill();g.fillStyle=c;g.restore();}
 g.restore();drawFaceById(g,id,mood,x,y+sy-u*4.75,u*2.7,dir);}
// a seated crowd row: people from the waist up behind a rail (family / audience / Fastest Finger)
function crowd(g,ids,x0,x1,y,h,{mood=()=> 'normal',arms=()=> 'down',pose=()=> null,group=null,t=0,rail='#0d1030',desk=false}={}){const n=ids.length,step=(x1-x0)/Math.max(1,n);
 const grp=desk?'ff':group;if(grp&&stripOf(grp,ids[0]||'x')){const dsk=WS.picture('ff-desk');
  ids.forEach((id,i)=>{const x=x0+step*(i+.5),ch=Math.min(h,step*.86*2),bob=Math.sin(t*2+i)*ch*.006;stripPerson(g,grp,id,x,y+ch*42/512+bob,ch,pose(i),mood(i),desk?0:.16);
   if(desk&&dsk){const w=step*1.02,k=w/dsk.width;g.drawImage(dsk,x-w/2,y-225*k,w,dsk.height*k);}});if(desk&&dsk)return;if(!desk){g.fillStyle=rail;g.fillRect(x0,y,x1-x0,h*.2);}return;}
 ids.forEach((id,i)=>{const x=x0+step*(i+.5),bob=Math.sin(t*2+i)*h*.01;person(g,id,x,y+bob,h,{seated:false,mood:mood(i),arms:arms(i),shirt:i*3+1,t:0});});
 if(desk){ids.forEach((_,i)=>{const x=x0+step*(i+.5),w=step*.8;const d=WS.picture('ff-desk');if(d){const k=w/d.width;g.drawImage(d,x-w/2,y-h*.42,w,d.height*k);}
   else{g.fillStyle='#0c1546';g.beginPath();g.roundRect(x-w/2,y-h*.42,w,h*.5,h*.06);g.fill();g.strokeStyle='#6f8dff';g.lineWidth=2;g.stroke();g.fillStyle='#173bcf';g.fillRect(x-w*.25,y-h*.38,w*.5,h*.12);}});}
 else{g.fillStyle=rail;g.fillRect(x0,y-h*.38,x1-x0,h*.5);g.fillStyle='rgba(160,180,255,.5)';g.fillRect(x0,y-h*.38,x1-x0,2);}}

// ---- placing people on the sets (all sizes come from the picture scale, so they fit the set on every screen)
const conPicName=(body,kind,arms)=>{const n=`con-${body}-${kind}-${arms}`;return WS.picture(n)?n:`con-${body}-${kind}-neutral`;};
// Regis's own face in his pictures: [face x, chin y] (px) and the face width; close-ups frame on it
const REGIS_FACE={cu:{w:330,chin:610,x:{_:575}},sit:{w:120,chin:230,x:{chin:326,clap:351,laugh:262,lean:542,neutral:329,point:314,sad:378,smile:266,stare:277,_:320}},
 stand:{w:112,chin:232,x:{check:219,clap:317,point:316,shake:319,walk1:368,walk2:331,welcome:332,bye:300,_:320}}};
const REGIS_MOOD={cu:{final:'final',laugh:'laugh',neutral:'neutral',sad:'sad',shout:'shout',smile:'smile',stare:'stare'},
 sit:{chin:'chin',clap:'clap',laugh:'laugh',lean:'lean',neutral:'neutral',point:'point',sad:'sad',smile:'smile',stare:'stare',final:'lean',shout:'clap'}};
// the two-shot: Regis (left) and the contestant (right) in the hot seats by the monitors. Returns the camera focus to use
function twoShotFocus(base,shape,iw=16,ih=9){const L=LAY[base]?.[shape];if(!L)return null;const hw=Math.max(L.h*.42,L.h*.46*ih/iw);/* half a seated person, as a part of the picture's WIDTH */return [L.seats[0]-hw,L.floor-L.h*1.02,L.seats[1]+hw,L.floor+L.h*.06];}
function twoShot(g,bd,base,c,{mood='normal',arms='neutral',regMood='neutral',talk=false,t=0}={}){const L=layOf(base,bd);if(!bd||!L)return false;
 const hp=L.h*bd.ph,[rx,fy]=bd.map(L.seats[0],L.floor),[cx]=bd.map(L.seats[1],L.floor);
 chair(g,rx,fy,hp*.95,1);chair(g,cx,fy,hp*.95,-1);
 regis(g,rx,fy,hp,{dir:1,talk,t,mood:regMood});person(g,c.id,cx,fy,hp,{mood,arms,body:c.body,shirt:c.shirt,dir:-1});return true;}
// FASTEST FINGER: the ten sit in a curve behind one long lit desk, the ones at the ends nearer to us (bigger, lower) and turned in
// to the hot seat, the audience in the dark behind them, a little console each, their names lit in the desk's black glass edge
const arc=(c,fx)=>c[0]+(c[1]-c[0])*Math.pow((fx-.5)*2,2);
function ffSpots(bd,base='set-ff'){const L=layOf(base,bd);if(!bd||!L)return null;const n=10,ws=Array.from({length:n},(_,i)=>1+.2*Math.pow((i+.5-n/2)/(n/2),2)),sum=ws.reduce((a,b)=>a+b,0);let x=L.x[0];
 return ws.map((w0,i)=>{const w=w0/sum*(L.x[1]-L.x[0]),fx=x+w/2;x+=w;const kc=w*bd.iw/(256*L.room),fy=arc(L.rail,fx);
  return {fx,i,w,kc,fy,focus:[fx-w*.56,fy-480*kc/bd.ih,fx+w*.56,arc(L.wall,fx)+.01]};});}
function ffFocusShape(shape,iw,ih,i0,i1){return ffFocus({shape,iw,ih,pw:iw,ph:ih},i0,i1);}
// the camera on places i0..i1; fractions sit between two places, so a pan glides instead of hopping from person to person
function ffFocus(bd,i0,i1,base='set-ff'){const sp=ffSpots(bd,base);if(!sp)return null;const at=v=>{v=clamp(v,0,9);const a=sp[Math.floor(v)].focus,b=sp[Math.ceil(v)].focus,f=v%1;return a.map((q,k)=>q+(b[k]-q)*f);},a=at(i0),b=at(i1);
 const y0=Math.min(...sp.map(q=>q.focus[1])),y1=Math.max(...sp.map(q=>q.focus[3]));return [a[0],y0,b[2],y1];}
// the audience behind them: painted once, small and soft (half size), dark like the show's house; again while faces are still coming
let houseC=null;
function ffHouse(bd,ids,t){const L=layOf('set-ff',bd),key=bd.shape+ids.length;if(houseC&&houseC.key===key&&(houseC.done||t-houseC.t<.7&&t>=houseC.t))return houseC.cv;if(!ids.length)return null;
 const W=Math.round(bd.iw/2),H=Math.round(bd.ih/2),cv=houseC&&houseC.key===key?houseC.cv:document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),hs=L.house,h=hs.pitch*W*2*.93;let n=0;
 hs.rows.forEach((ry,r)=>{for(const [a,b] of hs.x)for(let fx=a+hs.pitch*(.35+(r%2)*.4);fx<b;fx+=hs.pitch,n++){if((n*7+r*3)%11===4)continue;const id=ids[(n*5+r)%ids.length];stripPerson(x,'aud',id,fx*W,ry*H+h*.42,h,['normal','normal','clap','laugh','nervous'][(n*3+r)%5],'normal',.1,fx<.5?1:-1);}});
 x.globalCompositeOperation='source-atop';x.fillStyle='rgba(3,5,30,.68)';x.fillRect(0,0,W,H);houseC={key,cv,t,done:!facesLoading()&&!!WS.picture('aud-body-1')&&!!WS.picture('aud-body-2')&&!!WS.picture('aud-body-3')&&!!WS.picture('aud-body-4')};return cv;}
function ffRow(g,bd,ids,{pose=()=>null,mood=()=> 'normal',t=0,glow=-1,label=()=>null,base='set-ff',house=[]}={}){const L=layOf(base,bd),sp=ffSpots(bd,base);if(!sp)return null;
 const q=bd.pw/bd.iw,dsk=WS.picture('ff-desk'),out=[],k0=sp[5].kc*q,dp=54*k0,fh=L.face*bd.ph,N=28;
 const line=(dy,rev)=>{for(let j=0;j<=N;j++){const f=-.01+1.02*(rev?N-j:j)/N,[x,y]=bd.map(f,arc(L.rail,f));g.lineTo(x,y+dy*(1+.2*Math.pow((f-.5)*2,2)));}},band=(d0,d1)=>{g.beginPath();line(d0,false);line(d1,true);g.closePath();};
 const hv=ffHouse(bd,house,t);if(hv){const [x0,y0]=bd.map(0,0);g.drawImage(hv,x0,y0,bd.pw,bd.ph);}
 const [,yt]=bd.map(.5,L.rail[0]),[,ye]=bd.map(0,L.rail[1]);
 // the desk top: black glass, the light rig in it
 band(-dp,0);let gr=g.createLinearGradient(0,yt-dp,0,ye);gr.addColorStop(0,'#05061c');gr.addColorStop(.6,'#1a1c52');gr.addColorStop(1,'#3d3a86');g.fillStyle=gr;g.fill();
 sp.forEach((d,i)=>{const id=ids[i];if(!id)return;const [x,fy]=bd.map(d.fx,d.fy),kc=d.kc*q,ch=512*kc,cb=fy-24*kc,p=pose(i),bob=Math.sin(t*1.6+i*2.1)*ch*.003,lit=i===glow;
  if(lit){g.save();g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(x,cb-ch*.45,4,x,cb-ch*.45,ch*.8);gl.addColorStop(0,'rgba(255,215,106,.55)');gl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gl;g.fillRect(x-ch,cb-ch*1.4,ch*2,ch*1.5);g.restore();}
  // what's under the desk stays under it: the body is cut on the desk top
  stripPerson(g,'ff',id,x,cb+bob,ch,p,mood(i),0,i<5?1:-1,i);
  // the blue light of the screen on their hands, then the console (the little screen and keypad off GPT's desk)
  if(dsk){const cw=122*kc,chh=cw*70/128;g.drawImage(dsk,192,174,128,70,x-cw/2,fy-chh-3*kc,cw,chh);}
  else{g.fillStyle='#12142c';g.beginPath();g.roundRect(x-52*kc,fy-46*kc,104*kc,42*kc,5*kc);g.fill();}
  out.push({x,y:fy,dw:d.w*bd.pw});});
 // the front edge: chrome lip, black glass with the names in lights, a thin lit line where the wall's purple panels start
 band(0,fh);gr=g.createLinearGradient(0,yt,0,ye+fh);gr.addColorStop(0,'#191a3c');gr.addColorStop(.5,'#070818');gr.addColorStop(1,'#0d0e26');g.fillStyle=gr;g.fill();
 if(glow>=0&&sp[glow]){const d=sp[glow];g.save();band(0,fh);g.clip();const [xa]=bd.map(d.fx-d.w/2,0),[xb]=bd.map(d.fx+d.w/2,0);g.fillStyle='#ffb43a';g.fillRect(xa,yt-fh,xb-xa,ye-yt+fh*4);g.restore();}
 g.lineJoin='round';g.beginPath();line(0,false);g.strokeStyle='#8f93b8';g.lineWidth=Math.max(1.5,fh*.13);g.stroke();g.beginPath();line(-fh*.03,false);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=Math.max(.7,fh*.04);g.stroke();
 g.beginPath();line(fh,false);g.strokeStyle='#b478ff';g.lineWidth=Math.max(1,fh*.07);g.stroke();
 sp.forEach((d,i)=>{const [x,fy]=bd.map(d.fx,d.fy);if(i){const [xs,ys]=bd.map(d.fx-d.w/2,arc(L.rail,d.fx-d.w/2));g.strokeStyle='rgba(160,165,215,.55)';g.lineWidth=1;g.beginPath();g.moveTo(xs,ys+fh*.12);g.lineTo(xs,ys+fh*1.05);g.stroke();}
  const lb=ids[i]&&label(i);if(lb)txt(g,lb.text,x,fy+fh*.57*(1+.2*Math.pow((d.fx-.5)*2,2)),fh*.66,i===glow?'#1a0d02':lb.col||'#cbd5ff',{max:d.w*bd.pw*.9});});
 return out;}
// the walk-down: the contestant walks in from the left, Regis waits on the right (both standing, in the foreground)
function walkShot(g,bd,base,c,p,{t=0,talk=false,regMood='welcome',conArms=null,mood='win'}={}){const L=layOf(base,bd);if(!bd||!L)return false;const hp=L.h*bd.ph,[,fy]=bd.map(.5,L.floor);
 const [hx]=bd.map(L.host,L.floor),[x0]=bd.map(L.from,L.floor),x=x0+(hx-hp*.42-x0)*p;
 regis(g,hx,fy,hp,{seated:false,dir:-1,talk,t,mood:regMood});if(c)person(g,c.id,x,fy,hp,{seated:false,mood,arms:conArms||(p<1?'walk':'shake'),shirt:c.shirt,body:c.body,dir:1,t});return true;}
// Regis alone on the stage floor (the open): walks from the right to the middle, then welcomes everybody
function hostShot(g,bd,base,p,{t=0,talk=false,mood='welcome'}={}){const L=layOf(base,bd);if(!bd||!L)return false;const hp=L.h*bd.ph,[,fy]=bd.map(.5,L.floor),[x1]=bd.map(.5,L.floor),x0=bd.map(.98,L.floor)[0];
 const x=x0+(x1-x0)*Math.min(1,p);regis(g,x,fy,hp,{seated:false,dir:-1,talk,t,mood:p<1?'walk'+(1+Math.floor(t*3.2)%2):mood});return true;}
const hostFocus=(base,shape,p)=>{const L=LAY[base]?.[shape];if(!L)return null;const x=.98+(.5-.98)*Math.min(1,p);return [x-L.h*.45,L.floor-L.h*1.02,x+L.h*.45,L.floor+.01];};
const walkFocus=(base,shape)=>{const L=LAY[base]?.[shape];if(!L)return null;return [L.from,L.floor-L.h*1.02,Math.min(1,L.host+L.h*.3),L.floor+.01];};
// a close-up framed in `rect` (the free part of the screen): the face F wide, a little above the middle of the rect, the
// body down past the bottom of the screen (a close-up picture when it reaches, else the seated one cropped by the frame)
function closeUp(g,W,H,rect,{who='regis',id=null,body='a',mood='normal',regMood='neutral',dir=1,talk=false,t=0,size=1,side=.5}={}){
 const rw=rect.x1-rect.x0,rh=rect.y1-rect.y0,F=Math.min(rw*.4,rh*.36,W*.42)*size,fx=rect.x0+rw*side,fcy=rect.y0+rh*.42,chinY=fcy+F*.62;
 if(who==='regis'){for(const kind of ['cu','sit']){const m=REGIS_MOOD[kind][regMood]||'neutral',pic=WS.picture(`host-${kind}-${m}`)||WS.picture(`host-${kind}-neutral`);if(!pic)continue;const R=REGIS_FACE[kind],k=F/R.w;
   if(kind==='cu'&&chinY+(pic.height-R.chin)*k<H-1)continue;const fxp=R.x[m]??R.x._;g.drawImage(pic,fx-fxp*k,chinY-R.chin*k,pic.width*k,pic.height*k);return true;}
  regis(g,fx,H,Math.min(H*.95,W*.9),{cu:true,talk,t,mood:regMood,dir:1});return true;}
 for(const kind of ['cu','sit']){const nm=`con-${body}-${kind}-${kind==='cu'?(['happy','nervous','sad','shock','think'].includes(mood)?mood:mood==='win'?'happy':'neutral'):(mood==='win'?'happy':mood==='sad'?'sad':mood==='think'?'think':'neutral')}`,pic=WS.picture(nm)||WS.picture(`con-${body}-${kind}-neutral`);
  if(!pic)continue;const nk=NECKS[WS.picture(nm)?nm:`con-${body}-${kind}-neutral`];if(!nk)continue;const k=F/nk[2],neckY=chinY;
  if(kind==='cu'&&neckY+(pic.height-nk[1])*k<H-1)continue;const fl=dir<0?1:-1,body3=()=>{g.save();g.translate(fx,neckY);g.scale(fl,1);g.drawImage(pic,-nk[0]*k,-nk[1]*k,pic.width*k,pic.height*k);g.restore();};
  wear(g,id,mood,nk,(px,py)=>[fx+fl*(px-nk[0])*k,neckY+(py-nk[1])*k],k,dir,body3);return true;}
 person(g,id,fx,H,Math.min(H*.95,W*.9),{cu:true,mood,dir});return true;}
// ---- the logo (drawn badge until wm:logo)
function logo(g,cx,cy,r,t=0){const pic=WS.picture('logo')||null;if(pic){const k=r*2/pic.width;g.drawImage(pic,cx-r,cy-pic.height*k/2,r*2,pic.height*k);return;}
 g.save();g.translate(cx,cy);const sw=g.createRadialGradient(0,0,r*.1,0,0,r);sw.addColorStop(0,'#3a2ac9');sw.addColorStop(.7,'#120a62');sw.addColorStop(1,'#05031f');g.fillStyle=sw;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
 g.strokeStyle='#d9b45a';g.lineWidth=r*.05;g.stroke();g.rotate(t*.3);g.strokeStyle='rgba(140,120,255,.5)';g.lineWidth=r*.02;for(let i=0;i<6;i++){g.rotate(TAU/6);g.beginPath();g.arc(r*.3,0,r*.5,-.6,.6);g.stroke();}g.rotate(-t*.3-TAU);
 g.fillStyle='#f3d27a';txt(g,'WHO WANTS TO BE A',0,-r*.28,r*.15,'#f3d27a',{font:'Georgia,serif',w:700,max:r*1.6});txt(g,'MILLIONAIRE',0,r*.05,r*.3,'#ffe39a',{font:'Georgia,serif',w:700,max:r*1.7});g.restore();}
// ---- lower third: name + where they're from / what they do
function lowerThird(g,W,H,name,sub,k=1,bottom=H){const w=Math.min(W*.7,520),h=Math.min(H*.12,70),x=W*.06,y=Math.min(H*.72,bottom-h-10);g.save();g.globalAlpha=clamp(k,0,1);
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
Object.assign(exports,{seatFocus,LAY,twoShot,twoShotFocus,ffRow,ffFocus,ffFocusShape,ffSpots,walkShot,walkFocus,hostShot,hostFocus,closeUp,seated,stripPerson,SEATS,studio,backdrop,chair,regis,person,crowd,logo,lowerThird,phoneScreen,audChart,check,txt,cover,money,SHIRTS});
