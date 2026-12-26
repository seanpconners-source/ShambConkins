"use strict";
// Radio station logos (Dec 24, owner: "The radio is sweet, let's make logos for all the stations"). Each station has
// its own drawn logo here (a 512 px square: badge shape, colours, call letters, frequency) shown on the station banner
// when you tune and on the phone's radio list. A picture assets/city/radio-<id>.webp|png (1024 square, transparent
// round the badge) takes over when it's in (templates + prompts: node tools/city/radio-templates.mjs). Our own designs:
// no real station's logo, the names are the game's own (see src/data/cityRadio.js).
const LOGOS={
 rock:{call:'WKRP',freq:'1530 AM',tag:'ROCK OF THE QUEEN CITY',shape:'shield',bg:['#2b0f0f','#8c1b1b'],ink:'#ffd23a',edge:'#111',font:'900 italic'},
 hiphop:{call:'QC',freq:'97.3',tag:'QUEEN CITY HIP HOP',shape:'crown',bg:['#120a24','#5a1fa8'],ink:'#ffe066',edge:'#000',font:'900'},
 country:{call:'RIVER',freq:'104.3',tag:'COUNTRY · FOLK · ROOTS',shape:'arch',bg:['#2d1b0b','#8a5a2b'],ink:'#f6e3b4',edge:'#1a0f05',font:'900'},
 jazz:{call:'OTR',freq:'88.5',tag:'JAZZ FROM OVER-THE-RHINE',shape:'circle',bg:['#06131f','#145a7a'],ink:'#e8c66a',edge:'#030a10',font:'italic 700'},
 blues:{call:'MAXWELL ST',freq:'1460',tag:'CHICAGO BLUES',shape:'diamond',bg:['#0b1630','#2346a0'],ink:'#ffffff',edge:'#050b18',font:'900'},
 house:{call:'WAREHOUSE',freq:'107.1',tag:'HOUSE · ELECTRONIC',shape:'square',bg:['#000000','#00a3a3'],ink:'#ff3df2',edge:'#000',font:'900'},
 soul:{call:'IND AVE',freq:'99.5',tag:'SOUL · FUNK · R&B',shape:'star',bg:['#2a0a1c','#c2410c'],ink:'#ffe9b0',edge:'#1a0610',font:'900 italic'},
 classical:{call:'MUSIC HALL',freq:'90.9',tag:'CLASSICAL',shape:'oval',bg:['#1b1406','#6b5014'],ink:'#fff4d6',edge:'#0e0a03',font:'italic 700'},
 lofi:{call:'LATE NIGHT',freq:'103.9',tag:'LO-FI · CHILL',shape:'moon',bg:['#0a0f24','#3b2c7a'],ink:'#bfe3ff',edge:'#050816',font:'700'},
 phone:{call:'MY PHONE',freq:'▶ SHUFFLE',tag:'BUCKETHEAD · SABBATH · GIZZARD',shape:'square',bg:['#101418','#3a4450'],ink:'#7dffb0',edge:'#000',font:'900'}};
// the outline of a badge shape round (cx,cy) radius r
function shapePath(g,shape,cx,cy,r){g.beginPath();
 if(shape==='circle'){g.arc(cx,cy,r,0,Math.PI*2);}
 else if(shape==='oval'){g.ellipse(cx,cy,r,r*.78,0,0,Math.PI*2);}
 else if(shape==='square'){const k=r*.9;g.roundRect?g.roundRect(cx-k,cy-k,k*2,k*2,r*.12):g.rect(cx-k,cy-k,k*2,k*2);}
 else if(shape==='diamond'){g.moveTo(cx,cy-r);g.lineTo(cx+r,cy);g.lineTo(cx,cy+r);g.lineTo(cx-r,cy);g.closePath();}
 else if(shape==='shield'){g.moveTo(cx-r*.85,cy-r*.8);g.lineTo(cx+r*.85,cy-r*.8);g.lineTo(cx+r*.85,cy+r*.1);g.quadraticCurveTo(cx+r*.8,cy+r*.75,cx,cy+r);g.quadraticCurveTo(cx-r*.8,cy+r*.75,cx-r*.85,cy+r*.1);g.closePath();}
 else if(shape==='arch'){g.moveTo(cx-r*.85,cy+r*.8);g.lineTo(cx-r*.85,cy-r*.1);g.arc(cx,cy-r*.1,r*.85,Math.PI,0);g.lineTo(cx+r*.85,cy+r*.8);g.closePath();}
 else if(shape==='crown'){g.moveTo(cx-r*.9,cy+r*.7);g.lineTo(cx-r*.9,cy-r*.45);g.lineTo(cx-r*.45,cy-r*.05);g.lineTo(cx,cy-r*.75);g.lineTo(cx+r*.45,cy-r*.05);g.lineTo(cx+r*.9,cy-r*.45);g.lineTo(cx+r*.9,cy+r*.7);g.closePath();}
 else if(shape==='star'){for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.62:r;k?g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):g.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}g.closePath();}
 else if(shape==='moon'){g.arc(cx,cy,r,0,Math.PI*2);}
 else g.arc(cx,cy,r,0,Math.PI*2);}
// fit text to a width
function fit(g,text,font,size,maxW){let s=size;g.font=`${font} ${s}px "Arial Black",Impact,Georgia,sans-serif`;while(s>10&&g.measureText(text).width>maxW){s-=2;g.font=`${font} ${s}px "Arial Black",Impact,Georgia,sans-serif`;}return s;}
// draw station `id`'s logo into a new canvas of size px (or use its picture)
const cache={};
function logo(id,px=256,pics){const key=id+'@'+px+(pics&&pics['radio-'+id]?'p':'');if(cache[key])return cache[key];const L=LOGOS[id];if(!L)return null;
 const c=typeof document!=='undefined'?document.createElement('canvas'):null;if(!c)return null;c.width=c.height=px;const g=c.getContext('2d'),S=px/512;
 const pic=pics&&pics['radio-'+id];if(pic){g.drawImage(pic,0,0,px,px);return cache[key]=c;}
 g.save();g.scale(S,S);const cx=256,cy=246,r=200;
 // drop shadow, body gradient, rim
 g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=24;g.shadowOffsetY=10;shapePath(g,L.shape,cx,cy,r);const gr=g.createLinearGradient(0,cy-r,0,cy+r);gr.addColorStop(0,L.bg[1]);gr.addColorStop(1,L.bg[0]);g.fillStyle=gr;g.fill();g.restore();
 shapePath(g,L.shape,cx,cy,r);g.lineWidth=14;g.strokeStyle=L.edge;g.stroke();shapePath(g,L.shape,cx,cy,r-14);g.lineWidth=5;g.strokeStyle=L.ink;g.globalAlpha=.85;g.stroke();g.globalAlpha=1;
 if(L.shape==='moon'){g.save();g.beginPath();g.arc(cx+r*.66,cy-r*.6,r*.22,0,Math.PI*2);g.fillStyle=L.ink;g.globalAlpha=.9;g.fill();g.restore();}
 // a gloss band over the top
 g.save();shapePath(g,L.shape,cx,cy,r-16);g.clip();const gl=g.createLinearGradient(0,cy-r,0,cy);gl.addColorStop(0,'rgba(255,255,255,.28)');gl.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(0,cy-r,512,r*.9);g.restore();
 // sound waves either side of the call letters (a radio badge)
 g.strokeStyle=L.ink;g.globalAlpha=.55;g.lineWidth=7;g.lineCap='round';for(const sd of [-1,1])for(let k=0;k<3;k++){g.beginPath();g.arc(cx+sd*118,cy-28,22+k*20,sd>0?-.7:Math.PI-.7,sd>0?.7:Math.PI+.7);g.stroke();}g.globalAlpha=1;
 // call letters, frequency, tag line
 g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';
 let fs=fit(g,L.call,L.font,L.call.length<=4?150:96,300);g.lineWidth=12;g.strokeStyle=L.edge;const cyT=Math.min(cy+24,cy-44+fs*.5);g.strokeText(L.call,cx,cyT);g.fillStyle=L.ink;g.fillText(L.call,cx,cyT);
 fs=fit(g,L.freq,'900',74,260);g.lineWidth=10;g.strokeText(L.freq,cx,cy+104);g.fillStyle='#ffffff';g.fillText(L.freq,cx,cy+104);
 fs=fit(g,L.tag,'700',26,300);g.lineWidth=6;g.strokeText(L.tag,cx,cy+146);g.fillStyle=L.ink;g.fillText(L.tag,cx,cy+146);
 g.restore();return cache[key]=c;}
// the picture slots for the art kit
const SLOTS=Object.keys(LOGOS).map(id=>({slot:'radio-'+id,id,...LOGOS[id]}));
async function loadLogos(pic){const out={};for(const s of SLOTS){const im=await pic('city:'+s.slot);if(im)out[s.slot]=im;}return out;}
Object.assign(exports,{LOGOS,SLOTS,logo,loadLogos,shapePath});
