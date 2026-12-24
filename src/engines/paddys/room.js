// Paddy's Pub, the room you walk through: the owner's own pictures from the pool game (assets/pool: rooms, bars, neon signs, jukebox, rum
// ham, Pepe Silvia board ...) put together into one long bar, with drawn tables, door and stairs. World units: WORLD long, FLOOR = where
// people walk, the wall meets the floor at SEAM. What hangs on the walls grows with the season of the story (Kitten Mittens, Fight Milk,
// the ham, Wolf Cola ...). Every picture has a drawn fallback, so the room is there before they have loaded.
const PS=require('src/data/poolSprites.js');
const WORLD=2440,FLOOR=338,CH=488,SEAM=318;
const SPOTS=[{id:'door',X:100,label:'The door',icon:'🚪'},{id:'board',X:330,label:'The story so far',icon:'📌'},{id:'pool',X:606,label:'Pool table',icon:'🎱'},{id:'bar',X:1040,label:'The bar',icon:'🍺'},{id:'juke',X:1392,label:'Jukebox',icon:'🎵'},{id:'darts',X:1560,label:'Dartboard',icon:'🎯'},{id:'pong',X:1810,label:'Beer pong',icon:'🏓'},{id:'flip',X:2070,label:'Flip cup',icon:'🥤'},{id:'attic',X:2346,label:'Upstairs',icon:'🛏️'}];
// standing room: the gang has its usual spots, everybody else takes what is free tonight
const HOME={dee:[985,'back'],mac:[190],dennis:[884],charlie:[1300],frank:[1190]};
const FREE=[1652,466,752,1484,1950,2192,424,1900,2256,962,1716,2140,1118,690,250,1446];
const TAU=Math.PI*2,BAR=[[911,0],[1169,1]],BW=262,BH=305,BY=36,TOP=.485; // two bars side by side; TOP = the counter edge in the picture
const pic=n=>PS.picture(n);
const lg=(x,a,b,c,d,...s)=>{const g=x.createLinearGradient(a,b,c,d);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g;};
const rr=(x,X,Y,w,h,r=4)=>{x.beginPath();x.roundRect(X,Y,w,h,r);};
const tier=n=>n>=10?1:n>=5?1:0;
const NEED=n=>[`hall-${tier(n)}`,`hall-bar-${tier(n)}`,'hall-table-duct-tape','decor-neon-paddys','decor-jukebox','decor-dartboard','decor-chalkboard','decor-pepe-board','hall-light-1','decor-trophy-case',...(n>=4?['decor-dennis-portrait']:[]),...(n>=5?['decor-neon-kitten']:[]),...(n>=7?['decor-rum-ham']:[]),...(n>=8?['decor-neon-fight-milk']:[]),...(n>=10?['decor-neon-wolf']:[]),'decor-megatouch'];
const preload=n=>PS.preloadPool(NEED(n));
const key=n=>`${tier(n)}|${[4,5,7,8,10].filter(v=>n>=v).length}|${PS.version()}`;
// one room picture laid along the wall, every other copy mirrored so the seams meet
function wall(x,n,len=WORLD){const im=pic(`hall-${tier(n)}`),k=SEAM/1280,w=3200*k;x.fillStyle=lg(x,0,0,0,SEAM,'#5a4a26','#3a2616','#2a1a10');x.fillRect(0,0,len,SEAM);x.fillStyle=lg(x,0,SEAM,0,CH,'#4a3220','#20140c');x.fillRect(0,SEAM,len,CH-SEAM);
 if(im)for(let i=0;i*w<len;i++){x.save();x.translate(i*w+(i%2?w:0),0);if(i%2)x.scale(-1,1);x.drawImage(im,0,0,im.width,im.height,0,0,w+.7,2000*k);x.restore();}}
const put=(x,n,X,Y,w,o={})=>{const im=pic(n);if(!im)return false;const h=w*im.height/im.width;x.save();x.translate(X,Y);if(o.rot)x.rotate(o.rot);if(o.shadow!==0){x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=9;x.shadowOffsetY=5;}x.drawImage(im,-w/2,-h/2,w,h);x.restore();return true;};
function door(x){const X=100;x.fillStyle='rgba(0,0,0,.45)';x.fillRect(X-52,92,108,SEAM-92);x.fillStyle=lg(x,X-48,0,X+48,0,'#16301f','#23492f','#13291a');x.fillRect(X-48,96,96,SEAM-96);x.fillStyle=lg(x,X-38,0,X+38,0,'#1d3f29','#2c5a3a','#193523');x.fillRect(X-40,104,80,SEAM-108);
 for(const [y,h] of [[214,92]]){x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=3;x.strokeRect(X-29,y,58,h);x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=1;x.strokeRect(X-26,y+3,52,h-6);}
 x.fillStyle=lg(x,0,116,0,200,'#101a2e','#2c4468');x.fillRect(X-29,116,58,84);x.fillStyle='rgba(255,220,150,.7)';for(const [a,b] of [[-20,150],[4,164],[14,140]])x.fillRect(X+a,b,8,6);x.fillStyle='rgba(255,255,255,.75)';x.font='400 11px Georgia,serif';x.textAlign='center';x.save();x.translate(X,136);x.scale(-1,1);x.fillText('PADDY’S',0,0);x.restore();x.fillStyle='#d8b04a';x.beginPath();x.arc(X+32,224,4.5,0,TAU);x.fill();
 x.fillStyle='#2c8a4a';rr(x,X-24,76,48,14,3);x.fill();x.fillStyle='#eafff0';x.font='800 10px Arial';x.fillText('EXIT',X,87);}
function stairs(x){x.fillStyle='#0c0705';x.beginPath();x.moveTo(2300,SEAM);x.lineTo(2300,92);x.quadraticCurveTo(2346,54,2392,92);x.lineTo(2392,SEAM);x.fill();for(let i=0;i<9;i++){const w=84-i*4.6;x.fillStyle=`rgb(${104-i*8},${70-i*6},${42-i*4})`;x.fillRect(2346-w/2,300-i*21,w,9);x.fillStyle='rgba(0,0,0,.5)';x.fillRect(2346-w/2,309-i*21,w,12);}x.strokeStyle='#4a2c16';x.lineWidth=7;x.beginPath();x.moveTo(2300,SEAM);x.lineTo(2300,92);x.quadraticCurveTo(2346,54,2392,92);x.lineTo(2392,SEAM);x.stroke();
 x.save();x.translate(2346,46);x.rotate(-.05);x.fillStyle='#e8dcb8';x.fillRect(-46,-9,92,19);x.fillStyle='#3a1c10';x.font='800 9.5px Arial';x.textAlign='center';x.fillText('ATTIC. $40. NO.',0,4);x.restore();}
// everything that does not move, painted once per piece of wall
function chunk(x,n,face){wall(x,n);door(x);
 put(x,'decor-pepe-board',330,150,150);put(x,'decor-chalkboard',480,140,82,{rot:-.03});
 if(n>=4&&put(x,'decor-dennis-portrait',752,146,74,{rot:.02}))face?.(x,'dennis',752,136,24);
 if(!put(x,'decor-dartboard',1560,150,104,{})){x.fillStyle='#111';x.beginPath();x.arc(1560,150,50,0,TAU);x.fill();}
 x.fillStyle='rgba(10,8,8,.72)';rr(x,1628,110,44,78,3);x.fill();x.fillStyle='#e8e4d8';x.font='700 9px "SC Nunito",Arial';x.textAlign='center';['501','MAC  9','DEE  2','CHAR ?'].forEach((t,i)=>x.fillText(t,1650,126+i*17));
 put(x,'decor-trophy-case',2206,214,104);
 for(const [X,m] of BAR){const im=pic(`hall-bar-${tier(n)}`);x.save();x.translate(X,BY);if(m)x.scale(-1,1);if(im)x.drawImage(im,-BW/2,0,BW,BH);else{x.fillStyle='#2a180e';x.fillRect(-BW/2,0,BW,BH);x.fillStyle='#5a3420';x.fillRect(-BW/2,BH*TOP,BW,BH*(1-TOP));}x.restore();}
 stairs(x);}
// the lower half of the bar again, over whoever is behind it
function counter(x,n){const im=pic(`hall-bar-${tier(n)}`);for(const [X,m] of BAR){x.save();x.translate(X,BY);if(m)x.scale(-1,1);if(im)x.drawImage(im,0,im.height*TOP,im.width,im.height*(1-TOP),-BW/2,BH*TOP,BW,BH*(1-TOP));else{x.fillStyle='#5a3420';x.fillRect(-BW/2,BH*TOP,BW,BH*(1-TOP));}x.restore();}
 const y=BY+BH*TOP;if(n>=7)put(x,'decor-rum-ham',968,y-20,66,{});put(x,'decor-megatouch',1262,y-22,58,{});}
const glow=(x,X,Y,r,c,a)=>{x.save();x.globalCompositeOperation='lighter';x.globalAlpha=a;const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(X-r,Y-r,r*2,r*2);x.restore();};
const flick=(T,s)=>Math.sin(T*23+s)>-.96||Math.sin(T*3+s)>-.6?1:.35;
// neon signs hum and stutter; seen(X) = is that part on screen
function neons(x,n,T,seen){const S=[['decor-neon-paddys',1040,30,168,'#5aff8a'],...(n>=5?[['decor-neon-kitten',1810,96,128,'#ff5a8a']]:[]),...(n>=8?[['decor-neon-fight-milk',2010,98,118,'#ffe04a']]:[]),...(n>=10?[['decor-neon-wolf',606,92,124,'#ff9a4a']]:[])];
 S.forEach(([p,X,Y,w,c],i)=>{if(!seen(X))return;const f=flick(T,i*7);glow(x,X,Y+6,w*.85,c,.22*f);x.save();x.globalAlpha=.35+.65*f;put(x,p,X,Y,w,{shadow:0});x.restore();});}
function light(x,X,T,s=0,w=170){const f=Math.sin(T*9+s*7)>.985?.55:1;x.save();x.globalCompositeOperation='lighter';const g=x.createLinearGradient(0,50,0,330);g.addColorStop(0,`rgba(255,226,150,${.26*f})`);g.addColorStop(1,'rgba(255,200,110,0)');x.fillStyle=g;x.beginPath();x.moveTo(X-w*.4,56);x.lineTo(X+w*.4,56);x.lineTo(X+w*.95,330);x.lineTo(X-w*.95,330);x.fill();x.restore();if(!put(x,'hall-light-1',X,38,w,{shadow:0})){x.fillStyle='#1f5a34';x.fillRect(X-w*.4,46,w*.8,14);}}
function jukebox(x,T,X=1392){glow(x,X,196,86,`hsl(${T*40%360},90%,60%)`,.3);if(!put(x,'decor-jukebox',X,238,104)){x.fillStyle='#5a2414';rr(x,X-44,146,88,188,40);x.fill();}for(let i=0;i<2;i++){const t=(T*.4+i*.5)%1;x.globalAlpha=Math.sin(t*Math.PI)*.8;x.fillStyle='#ffe9a8';x.font='18px Arial';x.fillText(i?'♪':'♫',X+22+Math.sin(T*3+i)*8,130-t*50);}x.globalAlpha=1;}
const shadow=(x,X,Y,w,h=8)=>{x.fillStyle='rgba(0,0,0,.42)';x.beginPath();x.ellipse(X,Y,w,h,0,0,TAU);x.fill();};
function poolTable(x,X=606,Y=400){const w=286,h=w*.4,q=(a,b)=>[X-w/2+a/1000*w,Y-h+b/400*h],F=[[160,40],[840,40],[930,250],[70,250]].map(p=>q(...p));shadow(x,X,Y-1,w*.5,9);x.fillStyle=lg(x,0,F[0][1],0,F[2][1],'#17603a','#2a8a55');x.beginPath();F.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.fill();
 [[.3,.5,'#fff'],[.64,.4,'#e8b820'],[.68,.52,'#1a3a8a'],[.69,.32,'#c8242a'],[.73,.6,'#6a2a8a'],[.735,.42,'#111'],[.74,.25,'#e8702a']].forEach(([a,b,c])=>{const y=F[0][1]+(F[2][1]-F[0][1])*b,l=F[0][0]+(F[3][0]-F[0][0])*b,r=F[1][0]+(F[2][0]-F[1][0])*b,X2=l+(r-l)*a;x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(X2+1.5,y+2.6,4.6,2,0,0,TAU);x.fill();x.fillStyle=c;x.beginPath();x.arc(X2,y,4.1,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(X2-1.3,y-1.5,1.1,0,TAU);x.fill();});
 const im=pic('hall-table-duct-tape');if(im)x.drawImage(im,X-w/2,Y-h,w,h);else{x.strokeStyle='#5a3018';x.lineWidth=9;x.beginPath();F.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.stroke();}}
function cup(x,X,Y,s,up=true,c='#c8242a'){const a=s*.5,b=s*.36,h=s*1.12;x.fillStyle=lg(x,X-a,0,X+a,0,'#8a1418',c,'#f0585a',c,'#7a1014');x.beginPath();if(up){x.moveTo(X-a,Y-h);x.lineTo(X+a,Y-h);x.lineTo(X+b,Y);x.lineTo(X-b,Y);}else{x.moveTo(X-b,Y-h);x.lineTo(X+b,Y-h);x.lineTo(X+a,Y);x.lineTo(X-a,Y);}x.fill();x.fillStyle='#fff8f0';x.beginPath();x.ellipse(X,up?Y-h:Y,a,a*.32,0,0,TAU);if(up)x.fill();if(up){x.fillStyle='#e0a83a';x.beginPath();x.ellipse(X,Y-h+.6,a*.8,a*.2,0,0,TAU);x.fill();}}
function slab(x,X,Y,w,d,h,top,side){shadow(x,X,Y,w*.52);x.fillStyle='#1c1410';for(const q of [-.44,.42])x.fillRect(X+w*q,Y-h,7,h);x.fillStyle=top;x.beginPath();x.moveTo(X-w/2,Y-h);x.lineTo(X-w/2+d*.8,Y-h-d);x.lineTo(X+w/2-d*.8,Y-h-d);x.lineTo(X+w/2,Y-h);x.fill();x.fillStyle=side;x.fillRect(X-w/2,Y-h,w,7);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(X-w/2,Y-h,w,1.4);}
function pongTable(x,X=1810,Y=398){slab(x,X,Y,236,24,62,lg(x,X-110,0,X+110,0,'#1c4a34','#2c7048','#1c4a34'),'#0f2c1e');x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=1.4;x.beginPath();x.moveTo(X,Y-62);x.lineTo(X,Y-86);x.stroke();for(const q of [-1,1]){for(const [a,b] of [[92,-80],[80,-77],[92,-73],[68,-74],[80,-69],[93,-66]])cup(x,X+q*a,Y+b+6,11);}x.fillStyle='#fff';x.beginPath();x.arc(X+16,Y-76,2.6,0,TAU);x.fill();}
function flipTable(x,X=2070,Y=398){slab(x,X,Y,206,20,60,lg(x,X-100,0,X+100,0,'#5a3018','#8a5428','#5a3018'),'#34190a');for(let i=0;i<8;i++)cup(x,X-86+i*24.5,Y-61,13,i%3!==1);}
Object.assign(exports,{WORLD,FLOOR,CH,SEAM,SPOTS,HOME,FREE,preload,key,tier,wall,chunk,counter,neons,light,jukebox,poolTable,pongTable,flipTable,cup,put,glow,pic});
