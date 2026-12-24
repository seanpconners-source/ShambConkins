// WHO WANTS TO BE A MILLIONAIRE: the shots (src/engines/millionaire.js picks them, like the show's director). Every shot uses
// GPT's pictures (src/data/wmSprites.js, wm:<slot>) when they're in and draws its own stand-in when not: the dark studio in the
// round with the glowing glass floor and light rig, Regis in his monochrome suit, the chrome hot seats, our characters' faces
// on the contestants, the family, the audience, the Fastest Finger riser, the phone screen, the check.
const WS=require('src/data/wmSprites.js');
const {drawFaceById,drawNeck,facesLoading}=require('src/headFacts.js');
const {headAt,bodyFor}=require('src/engines/gameshow/heads.js');
const {lookOf}=require('src/data/castLooks.js');
const {DYE,SUIT:SUITS}=require('src/engines/gameshow/bodies.js');
const {NECKS}=require('src/data/wmNecks.js');
// Faces on GPT's headless bodies: src/engines/gameshow/heads.js (one rule for every show). wear(): the neck in the collar's hole, the
// body, the head with its chin on the spot placed for this body (src/data/wmNecks.js: [x, chin y, face width]), then the hand that belongs in front.
const maskOf=n=>WS.picture(n+'-mask');
function wear(g,id,mood,nk,at,k,dir,body,front=null){const [x,y]=at(nk[0],nk[1]);drawNeck(g,id,x,y,nk[2]*k*.82);body();headAt(g,id,mood,x,y,nk[2]*k,dir,{even:.5,skull:true});if(front)front();}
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
// the hot seats (owner, Dec 23: "still aren't sitting anywhere near the televisions"): eyes level with the monitor, the face right at its
// edge, knees under it. tv = [left monitor's outer edge, right monitor's, middle of the screens] measured on each picture, scr = the glass of
// each screen (corners from top left, clockwise); seats/floor follow from them (seatLay)
const seatLay=(h,ratio,tv,scr)=>{const f=1/ratio;return {h,tv,scr,floor:tv[2]+.862*h,seats:[tv[0]-.012-.054*h*f,tv[1]+.012-.03*h*f]};};
const LAY={'set-hotseat':{wide:seatLay(.4,16/9,[.338,.653,.598],[[[.355,.561],[.388,.562],[.383,.635],[.348,.636]],[[.604,.566],[.637,.561],[.643,.631],[.609,.638]]]),
  tall:seatLay(.225,9/16,[.28,.7235,.329],[[[.301,.309],[.346,.309],[.341,.349],[.291,.351]],[[.657,.31],[.7,.309],[.714,.349],[.661,.351]]]),
  fold:seatLay(.3,1504/1670,[.287,.719,.301],[[[.304,.27],[.355,.271],[.349,.333],[.294,.333]],[[.649,.273],[.699,.27],[.708,.331],[.655,.334]]])},
 'set-hotseat-hi':{wide:seatLay(.4,16/9,[.338,.653,.594],[[[.356,.557],[.389,.559],[.382,.632],[.348,.632]],[[.604,.563],[.636,.557],[.645,.629],[.608,.633]]]),
  tall:seatLay(.225,9/16,[.28,.722,.342],[[[.301,.321],[.349,.323],[.341,.362],[.291,.363]],[[.652,.323],[.696,.321],[.711,.361],[.659,.362]]]),
  fold:seatLay(.3,1504/1670,[.285,.72,.262],[[[.31,.232],[.362,.234],[.354,.292],[.297,.292]],[[.631,.234],[.689,.231],[.703,.291],[.639,.293]]])},
 // the Fastest Finger set: the lit wall in GPT's picture IS the front of the ten's one long curved desk (owner, Dec 22: "podiums just
 // pasted in a line... more real, exactly like the real show"). rail/wall = [middle, picture's edge] of the desk's top edge and of the
 // floor line, room = how much of a place one person fills, seats = the audience's rows behind them [seat tops], their x and pitch
 'set-ff':{wide:{x:[.02,.98],rail:[.581,.607],wall:[.717,.755],room:1.28,face:.026,house:{rows:[.305,.345,.395,.45,.515],x:[[0,.25],[.75,1]],pitch:.045}},
  tall:{x:[.012,.988],rail:[.332,.342],wall:[.422,.436],room:1.06,face:.02,house:{rows:[.195,.216,.24,.267,.298],x:[[0,.24],[.76,1]],pitch:.062}},
  fold:{x:[.015,.985],rail:[.266,.277],wall:[.392,.42],room:1.26,face:.021,house:{rows:[.105,.133,.162,.195,.226],x:[[0,.26],[.75,1]],pitch:.05}}},
 'set-walk':{wide:{floor:.985,h:.66,host:.7,from:.06},tall:{floor:.95,h:.44,host:.72,from:.05},fold:{floor:.96,h:.52,host:.72,from:.05}}};
const layOf=(base,bd)=>LAY[base]?.[bd?.shape||'wide'];
// seats measured on GPT's pictures (fractions of the picture): x of each seat, and per row [seat-back top, cushion]
const SEATS={'set-family':{wide:{x:[.2,.51,.82],rows:[[.27,.66]]},tall:{x:[.19,.5,.82],rows:[[.52,.69]]},fold:{x:[.18,.5,.83],rows:[[.46,.77]]}},
 'set-audience':{wide:{x:[.117,.27,.425,.578,.73,.883],rows:[[.074,.227],[.3,.458],[.537,.694],[.768,.93]]},tall:{x:[.12,.32,.51,.7,.89],rows:[[.1,.2],[.29,.39],[.487,.594],[.703,.813]]},
  fold:{x:[.1,.216,.333,.449,.562,.678,.798,.918],rows:[[.063,.174],[.3,.42],[.557,.689],[.829,.958]]}}};
// GPT's crowd strips: 8 poses of one waist-up person, 320 px apart (tools/millionaire/strip-cells.py), 256 px of person each; face circle at (128,110) d 92, waist at the bottom (512)
const STRIP={ff:4,family:3,aud:4},POSE={ff:{normal:0,type:1,think:2,look:3,win:4,sad:5,clap:6,gasp:7},family:{normal:0,clap:1,nervous:2,win:3,sad:4,wave:5,think:6,point:7},
 aud:{normal:0,think:0,clap:1,vote:2,gasp:3,laugh:4,win:5,cheer:5,nervous:6,stand:7,sad:3}};
const hashId=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h);};
// a woman's body for a woman, a man's for a man (castLooks.js); creatures and robots any
const WOMEN={ff:[2,4],family:[1],aud:[2,4]},MEN={ff:[1,3],family:[2,3],aud:[1,3]};
const stripN=(group,id)=>{const b=lookOf(id).build,l=b==='f'?WOMEN[group]:b==='m'?MEN[group]:null;return l?l[hashId(id)%l.length]:1+hashId(id)%STRIP[group];};
const stripOf=(group,id)=>WS.picture(`${group}-body-${stripN(group,id)}`);
// one waist-up person from a strip: (x, waist y), cell height h
function stripPerson(g,group,id,x,y,h,pose,mood,fade=.16,dir=-1,wear1=-1){const n=stripN(group,id),nm=`${group}-body-${n}`,pic=WS.picture(nm);if(!pic)return false;const cell=POSE[group][pose]??POSE[group][mood]??0,k=h/512,cw=pic.width/8,/* the person's own 256 px in the middle of the cell */
  suit=group==='ff'&&n>=3,H=Math.ceil(h/24)*24,
  // the same few bodies in different colours of clothes, never the same as the person beside them; hands and neck in the face's colour
  b=bodyFor(nm+'/'+cell,pic,maskOf(nm),[cell*cw,0,cw,512],H*cw/512,H,{id,dye:wear1<0?null:(suit?SUITS:DYE)[(wear1*3+1)%(suit?SUITS:DYE).length],suit:suit?1:0,fade}),put=c=>()=>g.drawImage(c,x-cw/2*k,y-h,cw*k,h);
 wear(g,id,mood,NECKS[nm][cell],(px,py)=>[x+(px-128)*k,y-h+py*k],k,dir,put(b.cv),b.front&&put(b.front));return true;}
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
// a contestant picture (con-a/b-<kind>-<pose>) with its picture's left/top corner at (x0,y0) (fl -1 = mirrored round x0), k = scale
function conBody(g,id,nm,pic,mood,x0,y0,k,fl,dir){const q=Math.min(1,Math.ceil(k*devicePixelRatio*8)/8),b=bodyFor(nm,pic,maskOf(nm),[0,0,pic.width,pic.height],pic.width*q,pic.height*q,{id}),
  put=c=>()=>{g.save();g.translate(x0,y0);g.scale(fl,1);g.drawImage(c,0,0,pic.width*k,pic.height*k);g.restore();};
 wear(g,id,mood,NECKS[nm],(px,py)=>[x0+fl*px*k,y0+py*k],k,dir,put(b.cv),b.front&&put(b.front));}
const CON_K=1.06;// GPT drew the contestants a little smaller than Regis
const CON_STEP=.16;// the ground one of their walking pictures covers (their heights)
const SHIRTS=['#2f6bd8','#c23b4e','#3a9a5b','#8a5ad8','#d88a2f','#2fa3b3','#6b6b78','#b3477d'];
function person(g,id,x,y,h,{seated=true,cu=false,mood='normal',dir=-1,shirt=0,arms='down',body=null,t=0,gone=null}={}){
 if(arms==='walk')arms='walk'+[1,2,3,2][Math.floor((gone??t*.72)/CON_STEP)%4];// the 4th picture is the 1st stride again: 1 2 3 2 is the whole cycle
 const kind=cu?'cu':seated?'sit':'stand',pic=body?WS.picture(`con-${body}-${kind}-${arms}`)||WS.picture(`con-${body}-${kind}-neutral`):null;
 if(pic){const nm=WS.picture(`con-${body}-${kind}-${arms}`)?`con-${body}-${kind}-${arms}`:`con-${body}-${kind}-neutral`,k=h*CON_K/pic.height,fl=kind==='stand'?(dir>0?1:-1):(dir<0?1:-1);
  conBody(g,id,nm,pic,mood,x-fl*pic.width/2*k,y-pic.height*k,k,fl,dir);return;}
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
 stand:{w:112,chin:232,x:{check:219,clap:317,point:316,shake:319,walk1:368,walk2:331,welcome:396,bye:300,_:320}}};
const REGIS_MOOD={cu:{final:'final',laugh:'laugh',neutral:'neutral',sad:'sad',shout:'shout',smile:'smile',stare:'stare'},
 sit:{chin:'chin',clap:'clap',laugh:'laugh',lean:'lean',neutral:'neutral',point:'point',sad:'sad',smile:'smile',stare:'stare',final:'lean',shout:'clap'}};
// the two-shot: Regis (left) and the contestant (right) in the hot seats by the monitors. Returns the camera focus to use
function twoShotFocus(base,shape,iw=16,ih=9){const L=LAY[base]?.[shape];if(!L)return null;const hw=Math.max(L.h*.42,L.h*.46*ih/iw);/* half a seated person, as a part of the picture's WIDTH */return [L.seats[0]-hw,L.floor-L.h*1.02,L.seats[1]+hw,L.floor+L.h*.06];}
function twoShot(g,bd,base,c,{mood='normal',arms='neutral',regMood='neutral',talk=false,t=0}={}){const L=layOf(base,bd);if(!bd||!L)return false;
 const hp=L.h*bd.ph,[rx,fy]=bd.map(L.seats[0],L.floor),[cx]=bd.map(L.seats[1],L.floor);
 screens(g,bd,L,t);for(const [x,d] of [[rx,1],[cx,-1]])shade(g,x,fy,hp*.34);chair(g,rx-hp*.1,fy-hp*.012,hp*.95,1);chair(g,cx+hp*.1,fy-hp*.012,hp*.95,-1);
 regis(g,rx,fy,hp,{dir:1,talk,t,mood:regMood});person(g,c.id,cx,fy,hp,{mood,arms,body:c.body,shirt:c.shirt,dir:-1});return true;}
const shade=(g,x,y,r)=>{g.save();g.translate(x,y);g.scale(1,.16);const s=g.createRadialGradient(0,0,r*.1,0,0,r);s.addColorStop(0,'rgba(0,0,10,.6)');s.addColorStop(1,'rgba(0,0,10,0)');g.fillStyle=s;g.fillRect(-r,-r,r*2,r*2);g.restore();};
// the monitors are on: the show's question graphic glowing on both screens
function screens(g,bd,L,t){for(const q of L.scr||[]){const p=q.map(v=>bd.map(v[0],v[1])),mix=(u,v)=>{const a=[p[0][0]+(p[1][0]-p[0][0])*u,p[0][1]+(p[1][1]-p[0][1])*u],b=[p[3][0]+(p[2][0]-p[3][0])*u,p[3][1]+(p[2][1]-p[3][1])*u];return [a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v];};
  const poly=(...uv)=>{g.beginPath();uv.forEach(([u,v],i)=>{const [x,y]=mix(u,v);i?g.lineTo(x,y):g.moveTo(x,y);});g.closePath();};
  g.save();poly([0,0],[1,0],[1,1],[0,1]);const gr=g.createLinearGradient(p[0][0],p[0][1],p[3][0],p[3][1]);gr.addColorStop(0,'#16329c');gr.addColorStop(.5,'#2a4fd6');gr.addColorStop(1,'#0c1a62');g.globalAlpha=.9+.03*Math.sin(t*9);g.fillStyle=gr;g.fill();g.globalAlpha=1;
  const loz=(u0,u1,v0,v1)=>{const c=(v0+v1)/2,e=.05;poly([u0,c],[u0+e,v0],[u1-e,v0],[u1,c],[u1-e,v1],[u0+e,v1]);g.fillStyle='#060c44';g.fill();g.strokeStyle='#b9c9ff';g.lineWidth=Math.max(.6,(p[1][0]-p[0][0])*.012);g.stroke();};
  loz(.08,.92,.34,.54);loz(.08,.48,.6,.72);loz(.52,.92,.6,.72);loz(.08,.48,.77,.89);loz(.52,.92,.77,.89);
  poly([.05,0],[.45,0],[.2,1],[0,1],[0,.1]);g.fillStyle='rgba(255,255,255,.08)';g.fill();g.restore();
  const [cx,cy]=mix(.5,.5),r=(p[1][0]-p[0][0])*1.5;g.save();g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(cx,cy,r*.2,cx,cy,r);gl.addColorStop(0,'rgba(70,110,255,.22)');gl.addColorStop(1,'rgba(60,90,255,0)');g.fillStyle=gl;g.fillRect(cx-r,cy-r,r*2,r*2);g.restore();}}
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
 regis(g,hx,fy,hp,{seated:false,dir:-1,talk,t,mood:regMood});if(c)person(g,c.id,x,fy,hp,{seated:false,mood,arms:conArms||(p<1?'walk':'shake'),shirt:c.shirt,body:c.body,dir:1,t,gone:(x-x0)/hp});return true;}
// HIS WALK (tools/millionaire/regis-walk.py, owner, Dec 24: "like he's just rocking back and forth"): 24 frames of a real walking cycle,
// WALK.stride = how far one cycle takes him (his picture's heights), so the frame comes from the ground still to cover (he stops with his feet together, .34) and no shoe slides
const WALK={cols:6,rows:4,n:24,ar:432/768,stride:.43,far:1.33,secs:1.12};// far = how far he comes (heights), secs = one cycle
const WALK_SECS=WALK.far/WALK.stride*WALK.secs;
// p 0..1 of WALK_SECS -> how much of the way is done: a steady walk, the last step shorter
const strode=p=>{p=clamp(p,0,1);return p<.8?p*1.08:.864+(1-.864)*(1-Math.pow(1-(p-.8)/.2,1.59));};
function regisWalk(g,x,fy,h,gone,dir=-1,alpha=1){const im=WS.picture('host-walk');if(!im)return false;const w=im.width/WALK.cols,hh=im.height/WALK.rows,f=((Math.floor((gone/WALK.stride+.34)*WALK.n)%WALK.n)+WALK.n)%WALK.n,H=h,W=h*WALK.ar;
 g.save();g.globalAlpha*=alpha;g.translate(x,fy);if(dir<0)g.scale(-1,1);g.drawImage(im,f%WALK.cols*w,Math.floor(f/WALK.cols)*hh,w,hh,-W/2,-H,W,H);g.restore();return true;}
// Regis alone on the stage floor (the open): walks in from off the right to the middle, then welcomes everybody
const hostX=(L,iw,ih,p)=>.5+WALK.far*L.h*ih/iw*(1-strode(p));
function hostShot(g,bd,base,p,{t=0,talk=false,mood='welcome',done=1}={}){const L=layOf(base,bd);if(!bd||!L)return false;const hp=L.h*bd.ph,[x,fy]=bd.map(hostX(L,bd.iw,bd.ih,p),L.floor);
 if(p<1||done<1){if(regisWalk(g,x,fy,hp,WALK.far*(strode(p)-1))){if(p>=1){g.save();g.globalAlpha=done;regis(g,x,fy,hp,{seated:false,dir:-1,talk,t,mood});g.restore();}return true;}}
 regis(g,x,fy,hp,{seated:false,dir:-1,talk,t,mood:p<1?'walk1':mood});return true;}
const hostFocus=(base,shape,p,iw=16,ih=9)=>{const L=LAY[base]?.[shape];if(!L)return null;const x=Math.min(.86,hostX(L,iw,ih,p));return [x-L.h*.45,L.floor-L.h*1.02,x+L.h*.45,L.floor+.01];};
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
  if(kind==='cu'&&neckY+(pic.height-nk[1])*k<H-1)continue;const fl=dir<0?1:-1;
  conBody(g,id,WS.picture(nm)?nm:`con-${body}-${kind}-neutral`,pic,mood,fx-fl*nk[0]*k,neckY-nk[1]*k,k,fl,dir);return true;}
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
// GPT's picture (measured, fractions of 1200x900): the round window, the ring of 30 seconds round it, the name bar
const PHONE={cx:598/1200,cy:479/900,r:203/900,r0:213/900,r1:258/900,bar:[240/1200,766/900,715/1200,96/900],num:[985/1200,250/900]};
function phoneScreen(g,W,H,id,name,left,t){const pic=WS.picture('phone-screen'),s=Math.min(W*.96,H*.78*1.33),w=s,h=s*.75,x=(W-w)/2,y=(H-h)/2-H*.05,hot=left<=5?'#ff5a4a':'#ffb43a';
 g.fillStyle='rgba(2,3,20,.85)';g.fillRect(0,0,W,H);
 const cx=x+w*PHONE.cx,cy=y+h*PHONE.cy,r=h*PHONE.r,rm=h*(PHONE.r0+PHONE.r1)/2,rw=h*(PHONE.r1-PHONE.r0);
 // the friend behind the glass: head and shoulders, the chin well inside the window
 g.save();g.beginPath();g.arc(cx,cy,r*1.02,0,TAU);g.clip();const bg=g.createRadialGradient(cx,cy-r*.3,r*.1,cx,cy,r*1.1);bg.addColorStop(0,'#3a55c8');bg.addColorStop(1,'#0a1250');g.fillStyle=bg;g.fillRect(cx-r*1.1,cy-r*1.1,r*2.2,r*2.2);
 if(!stripPerson(g,'aud',id,cx,cy+r*2.25,r*3.35,'normal','think',0,-1,3))headAt(g,id,'think',cx,cy+r*.62,r*.85,1);g.restore();
 if(pic)g.drawImage(pic,x,y,w,h);else{g.strokeStyle='#7f9bff';g.lineWidth=3;for(const q of [PHONE.r0,PHONE.r1]){g.beginPath();g.arc(cx,cy,h*q,0,TAU);g.stroke();}txt(g,'PHONE A FRIEND',W/2,y+h*.1,h*.07,'#ffd76a',{font:'Georgia,serif',w:700});g.fillStyle='#0d1b6e';g.fillRect(x+w*PHONE.bar[0],y+h*PHONE.bar[1],w*PHONE.bar[2],h*PHONE.bar[3]);}
 // the seconds left light up in the ring, one of the 30 panes each
 g.save();g.globalCompositeOperation='lighter';g.lineWidth=rw*.8;g.strokeStyle=hot;for(let i=0;i<30;i++){const on=clamp(left-i,0,1);if(on<=0)break;g.globalAlpha=(.55+.15*Math.sin(t*5))*on;const a=-Math.PI/2-(i+1)*TAU/30;g.beginPath();g.arc(cx,cy,rm,a+.022,a+TAU/30-.022);g.stroke();}g.restore();
 txt(g,String(Math.max(0,Math.ceil(left))),x+w*PHONE.num[0],y+h*PHONE.num[1],h*.15,left<=5?'#ff5a4a':'#fff',{font:'"SC Bangers",Impact,sans-serif',w:400});
 txt(g,name,x+w*(PHONE.bar[0]+PHONE.bar[2]/2),y+h*(PHONE.bar[1]+PHONE.bar[3]/2),h*.066,'#fff',{max:w*PHONE.bar[2]*.88});}
// ---- the audience vote chart
function audChart(g,W,H,pcts,k,labels='ABCD'){const pic=WS.picture('aud-chart'),s=Math.min(W*.86,H*.7*1.33),w=s,h=s*.75,x=(W-w)/2,y=(H-h)/2-H*.05;
 if(pic)g.drawImage(pic,x,y,w,h);else{g.fillStyle='rgba(4,8,50,.92)';g.beginPath();g.roundRect(x,y,w,h,h*.05);g.fill();g.strokeStyle='#7f9bff';g.lineWidth=3;g.stroke();txt(g,'ASK THE AUDIENCE',W/2,y+h*.09,h*.07,'#ffd76a',{font:'Georgia,serif',w:700});}
 // the picture's four columns (between its chrome bars), their floor on top of its own A B C D plates
 const X=pic?[182,328.5,472.5,618].map(v=>x+w*v/800):[0,1,2,3].map(i=>x+w*(.12+.76*(i+.5)/4)),bw=w*.105,by=y+h*(pic?.725:.82),bh=h*(pic?.5:.6);pcts.forEach((p,i)=>{const cx=X[i],v=p*k,gr=g.createLinearGradient(0,by-bh*v/100,0,by);gr.addColorStop(0,'#ffd76a');gr.addColorStop(1,'#e8780f');g.fillStyle=gr;g.fillRect(cx-bw/2,by-bh*v/100,bw,bh*v/100);
  txt(g,Math.round(v)+'%',cx,by-bh*v/100-h*.035,h*.05,'#fff');if(!pic)txt(g,labels[i],cx,by+h*.06,h*.06,'#ff9a1f');});}
// ---- the giant check
function check(g,cx,cy,w,name,amount){const pic=WS.picture('check'),h=pic?w*pic.height/pic.width:w*.42;
 // GPT's check: the name on its "Pay to the order of" line, the amount in its box (measured on the picture)
 if(pic){const x=cx-w/2,y=cy-h/2;g.drawImage(pic,x,y,w,h);txt(g,name,x+w*.68,y+h*.38,h*.12,'#14153a',{font:'"Brush Script MT","Segoe Script",cursive',w:700,max:w*.46});txt(g,money(amount),x+w*.525,y+h*.622,h*.165,'#14153a',{font:'Georgia,serif',w:700,max:w*.7});return;}
 {g.fillStyle='#f4f1e4';g.beginPath();g.roundRect(cx-w/2,cy-h/2,w,h,w*.02);g.fill();g.strokeStyle='#2a3c8f';g.lineWidth=w*.008;g.strokeRect(cx-w/2+w*.02,cy-h/2+w*.02,w*.96,h-w*.04);
  txt(g,'PAY TO THE ORDER OF',cx-w*.42,cy-h*.18,w*.024,'#2a3c8f',{align:'left',w:800});logo(g,cx+w*.38,cy-h*.25,w*.07);}
 txt(g,name,cx-w*.1,cy-h*.18,w*.045,'#14153a',{font:'"Brush Script MT","Segoe Script",cursive',w:700,max:w*.5});
 g.fillStyle='#fff';g.strokeStyle='#2a3c8f';g.lineWidth=2;g.fillRect(cx-w*.2,cy+h*.04,w*.5,h*.26);g.strokeRect(cx-w*.2,cy+h*.04,w*.5,h*.26);txt(g,money(amount),cx+w*.05,cy+h*.17,w*.07,'#14153a',{font:'Georgia,serif',w:700,max:w*.46});
 txt(g,'Regis Philbin',cx+w*.28,cy+h*.4,w*.035,'#14153a',{font:'"Brush Script MT","Segoe Script",cursive',w:700});}
Object.assign(exports,{seatFocus,LAY,twoShot,twoShotFocus,ffRow,ffFocus,ffFocusShape,ffSpots,walkShot,walkFocus,hostShot,hostFocus,WALK_SECS,closeUp,seated,stripPerson,SEATS,studio,backdrop,chair,regis,person,crowd,logo,lowerThird,phoneScreen,audChart,check,txt,cover,money,SHIRTS});
