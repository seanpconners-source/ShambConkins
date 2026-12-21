"use strict";
// Draws the inside of Slow Ride Vintage (room data in interiors.js). All vertex-coloured boxes except the floor, walls,
// ceiling, the signs and the shop windows (a painted Fairfield Ave street seen through the glass).
const WB=require("src/engines/mw/world.js");
const IN=require("src/engines/mw/interiors.js");
const {geo,quad,boxP,obox,cyl,blob,bake,canvas}=WB;

function rng(seed){let a=seed>>>0;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}

function woodTex(){const [c,g]=canvas(512);for(let i=0;i<8;i++){const y=i*64,base=[196,150,98].map(v=>v+((i*37)%23)-11);g.fillStyle=`rgb(${base})`;g.fillRect(0,y,512,64);
  for(let k=0;k<40;k++){g.fillStyle=`rgba(90,50,20,${.04+Math.random()*.06})`;g.fillRect(0,y+Math.random()*64,512,1+Math.random()*2);}
  g.fillStyle='rgba(60,35,15,.5)';g.fillRect(0,y,512,2);const cut=(i*173)%512;g.fillRect(cut,y,2,64);}return c;}
function plasterTex(){const [c,g]=canvas(256);g.fillStyle='#f1efe9';g.fillRect(0,0,256,256);for(let i=0;i<3000;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.03})`;g.fillRect(Math.random()*256,Math.random()*256,2,2);}return c;}
function ceilTex(){const [c,g]=canvas(256);g.fillStyle='#f4f3ef';g.fillRect(0,0,256,256);g.fillStyle='#d8d6cf';g.fillRect(0,0,256,4);g.fillRect(0,0,4,256);
  for(let i=0;i<1500;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.05})`;g.fillRect(Math.random()*256,Math.random()*256,1,1);}return c;}
// the street through the window: the buildings across Fairfield, sky, a parked car
function streetTex(){const [c,g]=canvas(512,256);const sky=g.createLinearGradient(0,0,0,150);sky.addColorStop(0,'#7fb6e8');sky.addColorStop(1,'#cfe6f7');g.fillStyle=sky;g.fillRect(0,0,512,256);
  const cols=['#a24a37','#3a5568','#c9b48e','#7a3328','#d9cdb7'];let x=0;let i=0;while(x<512){const w=70+((i*53)%50),h=120+((i*31)%60);g.fillStyle=cols[i%cols.length];g.fillRect(x,190-h,w,h);
   g.fillStyle='rgba(255,255,255,.75)';for(let wy=190-h+12;wy<160;wy+=34)for(let wx=x+10;wx<x+w-16;wx+=24)g.fillRect(wx,wy,12,20);x+=w;i++;}
  g.fillStyle='#9a9a96';g.fillRect(0,190,512,16);g.fillStyle='#4b4d50';g.fillRect(0,206,512,50);g.fillStyle='#c8c8cc';g.beginPath();g.roundRect(300,196,130,40,12);g.fill();
  g.fillStyle='#222';g.beginPath();g.arc(330,236,10,0,7);g.arc(400,236,10,0,7);g.fill();return c;}
// one atlas for the signs: [key, x, y, w, h] in a 1024x512 canvas
const SIGNS=[['beer',0,0,512,96],['open',512,0,256,96],['vintage',768,0,192,192],['cincy',0,96,320,72],['ky',0,168,320,72],
 ['denim',320,96,384,256],['overalls',704,192,256,96],['slow',0,352,512,128],['quilt',704,288,192,192]];
function signAtlas(){const [c,g]=canvas(1024,512);const at={};
 const R=(k,f)=>{const s=SIGNS.find(q=>q[0]===k);g.save();g.translate(s[1],s[2]);f(s[3],s[4]);g.restore();at[k]=[s[1]/1024,s[2]/512,(s[1]+s[3])/1024,(s[2]+s[4])/512];};
 R('beer',(w,h)=>{g.fillStyle='#0d2a6a';g.fillRect(0,0,w,h);g.strokeStyle='#e9e9ef';g.lineWidth=6;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#f3f3f6';g.font='bold 64px Impact,"Arial Black",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('COLD   BEER',w/2,h/2+3);});
 R('open',(w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.shadowColor='#ff4fd8';g.shadowBlur=18;g.strokeStyle='#ff7ae6';g.lineWidth=5;g.font='italic 64px "Brush Script MT",cursive,serif';g.textAlign='center';g.textBaseline='middle';g.strokeText('OPEN',w/2,h/2);g.shadowBlur=0;});
 R('vintage',(w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f2e6c9';g.beginPath();g.arc(w/2,h/2,w/2-4,0,7);g.fill();g.lineWidth=8;g.strokeStyle='#c43b2e';g.stroke();g.fillStyle='#c43b2e';g.font='bold 34px "Arial Black",sans-serif';g.textAlign='center';g.textBaseline='middle';g.save();g.translate(w/2,h/2);g.rotate(-.18);g.fillText('VINTAGE',0,0);g.restore();});
 const pennant=(txt,col)=>(w,h)=>{g.clearRect(0,0,w,h);g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.lineTo(w,h/2);g.lineTo(0,h);g.fill();g.fillStyle='#f4e7c4';g.font='bold 30px Georgia,serif';g.textBaseline='middle';g.fillText(txt,14,h/2+2);};
 R('cincy',pennant('CINCINNATI','#a0242a'));R('ky',pennant('KENTUCKY','#25306e'));
 R('denim',(w,h)=>{g.fillStyle='#1f3a66';g.fillRect(0,0,w,h);g.fillStyle='#d98a2c';g.beginPath();g.arc(w*.42,h*.62,h*.42,0,7);g.fill();
  g.fillStyle='#14100c';g.beginPath();g.ellipse(w*.42,h*.66,h*.2,h*.13,-.5,0,7);g.fill();g.fillRect(w*.38,h*.35,14,h*.25);// a bucking-horse rider, painted plain
  g.fillStyle='#f0e3c0';g.font='bold 26px Georgia,serif';g.fillText('WITH HIDDEN',w*.62,h*.22);g.fillText('COPPER RIVETS',w*.62,h*.34);g.font='bold 40px Impact,sans-serif';g.fillText('REPLAY',14,44);});
 R('overalls',(w,h)=>{g.fillStyle='#f1e3b5';g.fillRect(0,0,w,h);g.fillStyle='#2a4f8a';g.font='bold 44px Georgia,serif';g.fillText('Overalls',18,58);g.font='bold 18px sans-serif';g.fillText('WORK  WEAR  SINCE  ’89',20,84);});
 R('slow',(w,h)=>{g.fillStyle='#14232d';g.fillRect(0,0,w,h);g.fillStyle='#f3b13b';g.font='bold 70px "Arial Black",Impact,sans-serif';g.textAlign='center';g.fillText('SLOW RIDE',w/2,78);g.fillStyle='#fff3d6';g.font='bold 26px sans-serif';g.fillText('V I N T A G E',w/2,114);});
 R('quilt',(w,h)=>{for(let i=0;i<6;i++)for(let j=0;j<6;j++){g.fillStyle=(i+j)%2?'#f3efe4':['#2b4c8c','#c9352d','#2b4c8c'][j%3];g.fillRect(i*w/6,j*h/6,w/6,h/6);}});
 return {canvas:c,at};}

function buildShop(R,room=IN.SLOWRIDE,art={}){
 // GPT pictures (src/data/cityTextures.js room-*) replace the painted floor/wall/ceiling/window view, at their own scale
 const SL=require("src/data/cityTextures.js").SLOTS,per=(k,d)=>art['room-'+k]?SL['room-'+k].m[0]:d;
 const r=room,W=r.W,D=r.D,H=r.H,rand=rng(307);
 const X=lx=>r.x0+lx,Z=lz=>r.z0+D-lz;// world from local
 const Gp=geo(),Gw=geo(),Gf=geo(),Gc=geo(),Gs=geo(),Gst=geo(),Gglow=geo();
 const atlas=signAtlas();
 // box in local coords (y in metres)
 const box=(lx0,y0,lz0,lx1,y1,lz1,col)=>boxP(Gp,X(lx0),y0,Z(lz1),X(lx1),y1,Z(lz0),col);
 // a sign: a quad on a wall facing n (world normal), centred at local (lx,y,lz), size w x h along the wall
 const sign=(G,key,lx,y,lz,w,h,n)=>{const [u0,v0,u1,v1]=atlas.at[key];const p=[X(lx),y,Z(lz)];const dx=n[2],dz=-n[0];
  quad(G,[p[0]-dx*w/2,p[1]-h/2,p[2]-dz*w/2],[p[0]+dx*w/2,p[1]-h/2,p[2]+dz*w/2],[p[0]+dx*w/2,p[1]+h/2,p[2]+dz*w/2],[p[0]-dx*w/2,p[1]+h/2,p[2]-dz*w/2],n,[[u0,v1],[u1,v1],[u1,v0],[u0,v0]]);};
 const N={east:[-1,0,0],west:[1,0,0],front:[0,0,-1],back:[0,0,1]};// inward normals (front wall at world z0+D)
 // floor, ceiling, walls
 const x0=X(0),x1=X(W),zb=Z(D),zf=Z(0);
 quad(Gf,[x0,0,zf],[x1,0,zf],[x1,0,zb],[x0,0,zb],[0,1,0],[[0,0],[W/per('floor',1.6),0],[W/per('floor',1.6),D/per('floor',1.6)],[0,D/per('floor',1.6)]]);
 quad(Gc,[x0,H,zb],[x1,H,zb],[x1,H,zf],[x0,H,zf],[0,-1,0],[[0,0],[W/per('ceil',.6),0],[W/per('ceil',.6),D/per('ceil',.6)],[0,D/per('ceil',.6)]]);
 const wk=2/per('wall',2),wq=(a,b,c2,d,n,uw,uh)=>quad(Gw,a,b,c2,d,n,[[0,0],[uw*wk,0],[uw*wk,uh*wk],[0,uh*wk]]);
 wq([x0,0,zb],[x1,0,zb],[x1,H,zb],[x0,H,zb],N.back,W/2,H/2);
 wq([x0,0,zf],[x0,0,zb],[x0,H,zb],[x0,H,zf],N.west,D/2,H/2);
 wq([x1,0,zb],[x1,0,zf],[x1,H,zf],[x1,H,zb],N.east,D/2,H/2);
 // front wall: solid below/above/beside the two display windows and the door
 const fw=(lxa,lxb,ya,yb)=>wq([X(lxa),ya,zf],[X(lxb),ya,zf],[X(lxb),yb,zf],[X(lxa),yb,zf],N.front,(lxb-lxa)/2,(yb-ya)/2);
 fw(0,.3,0,H);fw(3.0,r.door[0],0,H);fw(r.door[1],4.4,0,H);fw(7.05,W,0,H);fw(.3,3.0,0,.45);fw(4.4,7.05,0,.45);fw(.3,3.0,2.55,H);fw(4.4,7.05,2.55,H);fw(r.door[0],r.door[1],2.4,H);
 // the windows (street beyond) + the door's glass
 const win=(lxa,lxb,ya,yb)=>quad(Gst,[X(lxa),ya,zf+.02],[X(lxb),ya,zf+.02],[X(lxb),yb,zf+.02],[X(lxa),yb,zf+.02],N.front,[[lxa/W,1],[lxb/W,1],[lxb/W,0],[lxa/W,0]]);
 win(.3,3.0,.45,2.55);win(4.4,7.05,.45,2.55);win(r.door[0]+.12,r.door[1]-.12,.9,2.25);
 // frames: cream with the purple trim from the outside
 for(const [a,b] of [[.3,3.0],[4.4,7.05]]){box(a-.06,.4,-.05,b+.06,.47,.05,[236,228,210,255]);box(a-.06,2.53,-.05,b+.06,2.6,.05,[236,228,210,255]);box((a+b)/2-.03,.45,-.04,(a+b)/2+.03,2.55,.04,[120,60,130,255]);}
 box(r.door[0],0,-.04,r.door[0]+.12,2.4,.04,[110,55,125,255]);box(r.door[1]-.12,0,-.04,r.door[1],2.4,.04,[110,55,125,255]);box(r.door[0],2.25,-.04,r.door[1],2.4,.04,[110,55,125,255]);box(r.door[0],0,-.04,r.door[1],.9,.04,[110,55,125,255]);
 // garments hanging on a rail running along z (local) at lx, from lz0 to lz1, top at y; width = how far they stick out
 const SHIRTS=[[236,236,232],[210,210,205],[40,48,70],[30,30,34],[180,40,40],[120,30,30],[70,90,140],[230,120,40],[40,150,150],[200,60,60],[90,70,110],[240,210,90],[80,110,70],[245,245,240],[150,150,150]];
 const pick=a=>a[Math.floor(rand()*a.length)];
 const hang=(lx,lz0,lz1,y,len,width,cols,dir=1,plaid=.0,step=.055)=>{box(lx-.015,y,lz0,lx+.015,y+.03,lz1,[150,150,155,255]);
  for(let z=lz0+.05;z<lz1-.03;z+=step*(.8+rand()*.5)){let c=pick(cols);const l=len*(.85+rand()*.25);const off=dir*width/2;
   if(rand()<plaid){const c2=pick([[30,30,30],[240,240,240],[40,60,40]]);box(lx+off-width/2,y-l,z,lx+off+width/2,y-l*.5,z+.035,[...c2,255]);box(lx+off-width/2,y-l*.5,z,lx+off+width/2,y-.03,z+.035,[...c,255]);}
   else box(lx+off-width/2,y-l,z,lx+off+width/2,y-.03,z+.035,[...c,255]);}};
 const rail=(lx0,lz0,lx1,lz1,y)=>box(lx0,y,lz0,lx1,y+.03,lz1,[150,150,155,255]);
 const JEANS=[[50,70,110],[70,95,140],[40,55,90],[95,120,160],[30,40,60],[110,130,165],[60,60,62],[150,120,80],[100,40,40],[60,90,60]];
 for(const it of r.items){const [k,a,b,c2,d]=it;
  switch(k){
  case 'wallRack':{// pipe shelf + two rails, posters above
   const lx=W-.04;for(const lz of [a+.1,(a+d)/2,d-.1]){box(lx-.5,2.25,lz-.02,lx,2.29,lz+.02,[60,60,62,255]);box(lx-.06,1.0,lz-.02,lx,2.3,lz+.02,[60,60,62,255]);}
   box(lx-.5,2.29,b,lx,2.33,d,[205,170,120,255]);// wooden plank
   for(let z=b+.3;z<d-.2;z+=.55+rand()*.4){const kind=rand();if(kind<.4){box(lx-.42,2.33,z,lx-.12,2.45,z+.32,[...pick([[30,30,30],[180,170,150],[60,80,50],[120,30,30]]),255]);}// hats/caps
    else if(kind<.75){box(lx-.35,2.33,z,lx-.08,2.85,z+.42,[...pick([[70,95,140],[90,110,150],[50,70,110]]),255]);}// denim jackets on the shelf
    else box(lx-.4,2.33,z,lx-.1,2.6,z+.36,[...pick([[220,210,190],[140,120,90],[60,80,60]]),255]);}
   hang(lx-.5,b,d,1.95,.72,.46,SHIRTS,1,.25);hang(lx-.5,b,d-.4,1.08,.56,.46,SHIRTS,1,.05,.05);
   box(lx-.52,1.93,b,lx-.48,1.96,d,[60,60,62,255]);box(lx-.52,1.06,b,lx-.48,1.09,d-.4,[60,60,62,255]);
   sign(Gs,'denim',W-.02,2.85,b+6.4,2.2,1.4,N.east);sign(Gs,'overalls',W-.02,2.55,b+4.3,.8,.32,N.east);
   sign(Gs,'cincy',W-.02,2.0,.9,.95,.23,N.east);sign(Gs,'ky',W-.02,1.55,1.2,.95,.23,N.east);sign(Gs,'quilt',W-.02,2.55,.6,1.0,1.0,N.east);break;}
  case 'bootBench':{box(a,.0,b,c2,.38,d,[150,110,70,255]);box(a+.03,.38,b+.03,c2-.03,.42,d-.03,[150,110,70,255]);
   for(let z=b+.08;z<d-.1;z+=.16){const col=pick([[150,95,55],[110,70,40],[200,180,150],[60,40,30]]);box(a+.1,.42,z,a+.22,.72,z+.11,[...col,255]);box(a+.1,.42,z,a+.36,.5,z+.11,[...col,255]);
    box(a+.3,0,z,a+.42,.3,z+.11,[...col,255]);}break;}
  case 'jeansWindow':{rail(a,(b+d)/2-.015,c2,(b+d)/2+.015,1.55);for(const lx of [a+.03,c2-.03])box(lx-.02,0,(b+d)/2-.02,lx+.02,1.58,(b+d)/2+.02,[150,150,155,255]);
   for(let x=a+.05;x<c2-.04;x+=.045+rand()*.02){const col=pick(JEANS),l=.85+rand()*.25;box(x,1.55-l,b+.05,x+.035,1.52,d-.05,[...col,255]);}break;}
  case 'eastWindowShelf':{box(a,0,b,c2,.62,d,[236,228,210,255]);box(a,.62,b-.02,c2,.66,d+.06,[180,150,110,255]);
   blob(Gp,X(a+.5),.85,Z(b+.2),.22,[50,120,50,255],1.1);blob(Gp,X(c2-.5),.82,Z(b+.2),.18,[60,140,60,255]);
   cyl(Gp,X(a+1.3),.66,Z(b+.2),.16,.16,.2,10,[230,230,235,255]);cyl(Gp,X(a+1.3),.86,Z(b+.2),.16,.02,.12,10,[30,60,150,255]);// star helmet
   for(let i=0;i<3;i++)box(a+1.7+i*.25,.66,b+.1,a+1.85+i*.25,.82,b+.25,[200,40,40,255]);
   sign(Gglow,'open',(a+c2)/2+.2,1.45,.07,.9,.34,N.front);sign(Gs,'beer',(a+c2)/2,1.9,.08,1.7,.32,N.front);break;}
  case 'rug':{for(let i=0;i<8;i++){const col=i%2?[180,60,40,255]:[220,200,160,255];box(a,.005,b+(d-b)*i/8,c2,.012,b+(d-b)*(i+1)/8,col);}break;}
  case 'pantsRack':{// double rail at two heights, chrome posts, garments hung across it
   const cx=(a+c2)/2;for(const lz of [b+.05,d-.05])box(cx-.025,0,lz-.025,cx+.025,1.2,lz+.025,[170,170,175,255]);
   for(const side of [-1,1]){rail(cx+side*.18-.015,b,cx+side*.18+.015,d,1.15);
    for(let z=b+.08;z<d-.06;z+=.045+rand()*.025){const col=pick(JEANS.concat([[90,30,30],[40,90,50],[180,150,100]])),l=.55+rand()*.3;box(cx+side*.18-.18,1.15-l,z,cx+side*.18+.18,1.12,z+.035,[...col,255]);}}
   for(let z=b+.4;z<d;z+=1.2)box(cx-.22,.95,z,cx+.22,1.12,z+.03,[...pick([[240,90,60],[60,200,200],[240,220,60]]),255]);break;}// size dividers
  case 'glassesTable':{cyl(Gp,X((a+c2)/2),0,Z((b+d)/2),.12,.12,.72,10,[240,240,238,255]);box(a,.72,b,c2,.78,d,[245,245,242,255]);
   box(a+.1,.78,b+.15,a+.5,1.2,b+.25,[210,180,130,255]);for(let i=0;i<4;i++)box(a+.12,.85+i*.09,b+.1,a+.48,.88+i*.09,b+.3,[20,20,20,255]);// sunglasses stand
   box(c2-.55,.78,d-.45,c2-.05,1.08,d-.05,[160,110,60,255]);// wooden beer crate
   cyl(Gp,X(a+.75),.78,Z(b+.75),.1,.12,.16,10,[240,200,40,255]);blob(Gp,X(a+.75),1.05,Z(b+.75),.15,[60,130,60,255]);break;}
  case 'checkerMat':{const n=6;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const col=(i+j)%2?[20,20,20,255]:[235,235,235,255];box(a+(c2-a)*i/n,.003,b+(d-b)*j/n,a+(c2-a)*(i+1)/n,.01,b+(d-b)*(j+1)/n,col);}break;}
  case 'westWindow':{box(a,0,b,c2,.45,d,[236,228,210,255]);// display platform
   const mx=a+.8,mz=(b+d)/2;cyl(Gp,X(mx),.45,Z(mz),.04,.04,.7,6,[60,60,60,255]);box(mx-.18,1.15,mz-.1,mx+.18,1.7,mz+.1,[220,90,140,255]);box(mx-.2,.75,mz-.1,mx+.2,1.18,mz+.12,[60,90,150,255]);
   blob(Gp,X(mx),1.86,Z(mz),.11,[230,200,180,255],1.2);
   sign(Gs,'vintage',a+1.9,1.45,b+.12,.75,.75,N.back);blob(Gp,X(c2-.3),.75,Z(b+.3),.28,[40,120,50,255]);break;}
  case 'westRack':{box(0,1.78,b,.08,1.82,d,[60,60,62,255]);for(let z=b;z<=d;z+=2.2)box(0,1.3,z,.5,1.34,z+.03,[60,60,62,255]);
   hang(.42,b,d,1.75,1.0,.46,[[120,80,50],[60,40,30],[200,190,170],[90,30,40],[40,60,90],[160,110,170],[30,30,30]],-1,0,.07);
   for(let z=b+.4;z<d;z+=1.1)box(.05,0,z,.5,.08,z+.3,[...pick([[90,60,40],[40,40,40],[180,40,40]]),255]);break;}
  case 'counter':{box(a,0,b,c2,1.0,d,[120,80,50,255]);box(a-.04,1.0,b-.04,c2+.04,1.05,d+.04,[70,50,35,255]);
   box(a+.3,1.05,b+.2,a+.75,1.35,b+.55,[30,30,32,255]);box(a+.33,1.25,b+.2,a+.72,1.33,b+.22,[120,200,140,255]);// register screen
   box(c2-.7,1.05,b+.15,c2-.2,1.2,b+.5,[200,40,40,255]);break;}
  case 'fitting':{box(a,0,c2-a>0?b:b,c2,2.3,b+.04,[110,40,60,255]);for(let x=a;x<c2;x+=.2)box(x,0,b-.03,x+.1,2.25,b+.01,[130,50,75,255]);box(a,2.3,b,c2,2.36,d,[60,60,62,255]);break;}
  case 'plantFloor':{cyl(Gp,X((a+c2)/2),0,Z((b+d)/2),.22,.18,.45,10,[180,170,160,255]);blob(Gp,X((a+c2)/2),.9,Z((b+d)/2),.38,[50,110,50,255],1.3);break;}}}
 // ceiling fan + hanging fern + lights
 const fx=4.6,fz=3.2;cyl(Gp,X(fx),H-.35,Z(fz),.02,.02,.35,6,[240,240,240,255]);cyl(Gp,X(fx),H-.5,Z(fz),.14,.14,.15,10,[245,245,245,255]);
 for(let i=0;i<5;i++){const t=i/5*Math.PI*2;obox(Gp,X(fx)+Math.cos(t)*.45,H-.42,Z(fz)+Math.sin(t)*.45,.4,.01,.08,-t,[235,235,232,255]);}
 cyl(Gglow,X(fx),H-.62,Z(fz),.1,.12,.12,8,[255,220,150,255]);
 cyl(Gp,X(5.9),H-.9,Z(1.25),.15,.18,.18,8,[150,110,70,255]);blob(Gp,X(5.9),H-.95,Z(1.25),.42,[60,130,50,255],.8);cyl(Gp,X(5.9),H-.72,Z(1.25),.01,.01,.72,4,[40,40,40,255]);
 for(const [lx,lz] of [[2,3],[2,8],[5.5,6],[5.5,10],[3.5,11.5]])box(lx-.3,H-.03,lz-.3,lx+.3,H-.01,lz+.3,[255,250,235,255]);
 for(const [lx,lz] of [[2,3],[2,8],[5.5,6],[5.5,10],[3.5,11.5]])box(lx-.28,H-.04,lz-.28,lx+.28,H-.03,lz+.28,[255,250,235,255]);
 // back wall: shop sign + a mirror
 sign(Gs,'slow',3.1,2.6,D-.02,2.2,.55,N.back);box(.75,.3,D-.05,1.35,2.1,D-.02,[170,190,200,255]);
 const T=(f,k,o={repeat:true,mips:true})=>R.texture(art['room-'+k]||f(),o);
 const tex={floor:T(woodTex,'floor'),wall:T(plasterTex,'wall'),ceil:T(ceilTex,'ceil'),street:T(streetTex,'street',{mips:true}),signs:R.texture(atlas.canvas,{mips:true})};
 return {meshes:[{m:bake(R,Gf),tex:tex.floor},{m:bake(R,Gw),tex:tex.wall},{m:bake(R,Gc),tex:tex.ceil},{m:bake(R,Gp),tex:R.white},{m:bake(R,Gs),tex:tex.signs,cut:.3}],
  glow:[{m:bake(R,Gst),tex:tex.street,unlit:.95},{m:bake(R,Gglow),tex:tex.signs,unlit:1,cut:.3}].filter(q=>q.m),room:r};}
Object.assign(exports,{buildShop,woodTex,plasterTex,ceilTex,streetTex});
