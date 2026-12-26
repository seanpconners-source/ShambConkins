"use strict";
// City game: MAP BLIPS (Dec 26, owner: "a million little icons on the map... very unclear what they are... icons like a real
// gta game. Then a key where you can see what's where and filter locations"). One blip per kind: a round badge in the
// kind's colour with a white pictogram drawn as shapes (no font glyphs, so it reads the same on every phone), a dark rim.
// A picture in assets/city/map-<kind> (GPT kit: docs/art-for-gpt/city-map-icons, 256 x 256, transparent, the whole blip
// including its badge) replaces the drawn one. GROUPS = the KEY's sections; hidden kinds live in store.set.mapHide.
const KINDS={
 hospital:{col:'#e8263a',label:'Hospital',g:'Services'},police:{col:'#2f6fe8',label:'Police',g:'Services'},bank:{col:'#2e9e57',label:'Bank',g:'Services'},
 atm:{col:'#3a8a5a',label:'ATM',g:'Services'},spray:{col:'#b14be8',label:'Paint & mod shop',g:'Services'},
 food:{col:'#f2a03a',label:'Restaurant',g:'Food & drink'},bar:{col:'#c47a2f',label:'Bar',g:'Food & drink'},vendor:{col:'#ffcf6a',label:'Food stand',g:'Food & drink'},
 shop:{col:'#e8c42f',label:'Store',g:'Shopping'},clothes:{col:'#e86fb8',label:'Clothes',g:'Shopping'},guns:{col:'#e8862f',label:'Guns & range',g:'Shopping'},
 pawn:{col:'#c9a227',label:'Pawn shop',g:'Shopping'},grocery:{col:'#7cc04a',label:'Grocery',g:'Shopping'},dispensary:{col:'#3fae5a',label:'Dispensary',g:'Shopping'},
 club:{col:'#9b5cff',label:'Nightclub',g:'Nightlife & fun'},cabaret:{col:'#ff4a8a',label:'Cabaret',g:'Nightlife & fun'},casino:{col:'#d4af37',label:'Casino',g:'Nightlife & fun'},
 show:{col:'#e86f6f',label:'Concert hall',g:'Nightlife & fun'},fest:{col:'#ffcf3a',label:'Festival',g:'Nightlife & fun'},ride:{col:'#4ad8ff',label:'Theme park ride',g:'Nightlife & fun'},
 conv:{col:'#4ad8a0',label:'Convention',g:'Nightlife & fun'},gym:{col:'#ff7a3a',label:'Gym',g:'Activities'},ski:{col:'#7ad8ff',label:'Skiing',g:'Activities'},
 air:{col:'#e8eef8',ink:'#16324f',label:'Airport',g:'Travel'},station:{col:'#9ad0ff',ink:'#14324a',label:'Train station',g:'Travel'},bus:{col:'#3a7bd5',label:'Bus station',g:'Travel'},
 marina:{col:'#3aa8ff',label:'Marina',g:'Travel'},cruise:{col:'#ffd27a',ink:'#3a2a08',label:'Riverboat cruise',g:'Travel'},
 safe:{col:'#2fbf5a',label:'Your place',g:'Property'},apt:{col:'#58c87a',label:'For sale',g:'Property'},hotel:{col:'#e8d08a',ink:'#3a2e08',label:'Hotel',g:'Property'},
 motel:{col:'#ff4a6a',label:'Motel',g:'Property'},
 mission:{col:'#ffd23a',ink:'#2a2000',label:'Mission',g:'Story'},event:{col:'#ffffff',ink:'#111',label:'Event happening',g:'Story'},stranger:{col:'#ffd23a',ink:'#111',label:'Stranger',g:'Story'},
 landmark:{col:'#ffffff',ink:'#111',label:'Landmark',g:'Landmarks'}};
const GROUPS=['Story','Services','Food & drink','Shopping','Nightlife & fun','Activities','Travel','Property','Landmarks'];
// pictograms in a box of +-1 (y down), white unless the kind has an ink
function P(g,ink){g.fillStyle=ink;g.strokeStyle=ink;g.lineJoin='round';g.lineCap='round';}
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
const ART={
 hospital(g){g.fillRect(-.22,-.7,.44,1.4);g.fillRect(-.7,-.22,1.4,.44);},
 police(g){g.beginPath();g.moveTo(0,-.78);g.lineTo(.62,-.52);g.lineTo(.56,.12);g.quadraticCurveTo(.4,.6,0,.8);g.quadraticCurveTo(-.4,.6,-.56,.12);g.lineTo(-.62,-.52);g.closePath();g.fill();
  g.globalCompositeOperation='destination-out';star(g,0,-.02,.34);g.globalCompositeOperation='source-over';},
 bank(g){g.beginPath();g.moveTo(-.75,-.25);g.lineTo(0,-.75);g.lineTo(.75,-.25);g.closePath();g.fill();for(const x of [-.55,-.2,.15,.5])g.fillRect(x,-.15,.18,.6);g.fillRect(-.75,.5,1.5,.2);},
 atm(g){rr(g,-.7,-.42,1.4,.9,.12);g.fill();g.globalCompositeOperation='destination-out';g.fillRect(-.7,-.2,1.4,.18);g.fillRect(-.5,.18,.5,.12);g.globalCompositeOperation='source-over';},
 spray(g){rr(g,-.3,-.35,.6,1.1,.12);g.fill();g.fillRect(-.12,-.58,.24,.2);g.fillRect(.12,-.55,.28,.1);for(const [x,y] of [[.55,-.75],[.7,-.55],[.58,-.4],[.78,-.78]]){g.beginPath();g.arc(x,y,.06,0,7);g.fill();}},
 food(g){g.lineWidth=.16;g.beginPath();g.moveTo(-.35,-.72);g.lineTo(-.35,.75);g.stroke();for(const x of [-.55,-.35,-.15]){g.beginPath();g.moveTo(x,-.72);g.lineTo(x,-.3);g.stroke();}g.beginPath();g.moveTo(-.55,-.3);g.lineTo(-.15,-.3);g.stroke();
  g.beginPath();g.moveTo(.35,.75);g.lineTo(.35,-.72);g.quadraticCurveTo(.65,-.4,.55,0);g.lineTo(.35,0);g.stroke();},
 bar(g){rr(g,-.5,-.45,.75,1.15,.08);g.fill();g.lineWidth=.14;g.beginPath();g.arc(.3,.12,.26,-Math.PI/2,Math.PI/2);g.stroke();g.beginPath();g.ellipse(-.12,-.52,.45,.2,0,0,7);g.fill();},
 vendor(g){rr(g,-.7,-.3,1.4,.6,.1);g.fill();g.beginPath();g.ellipse(0,-.15,.5,.15,0,0,7);g.globalCompositeOperation='destination-out';g.fill();g.globalCompositeOperation='source-over';g.beginPath();g.arc(-.4,.5,.16,0,7);g.arc(.4,.5,.16,0,7);g.fill();g.fillRect(-.75,-.7,1.5,.22);},
 shop(g){rr(g,-.55,-.3,1.1,1.05,.1);g.fill();g.lineWidth=.13;g.beginPath();g.arc(0,-.3,.3,Math.PI,0);g.stroke();},
 grocery(g){g.lineWidth=.13;g.beginPath();g.moveTo(-.8,-.6);g.lineTo(-.55,-.6);g.lineTo(-.35,.3);g.lineTo(.55,.3);g.lineTo(.7,-.35);g.lineTo(-.45,-.35);g.stroke();g.beginPath();g.arc(-.25,.58,.14,0,7);g.arc(.45,.58,.14,0,7);g.fill();},
 dispensary(g){for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.42;g.save();g.rotate(a+Math.PI/2);g.beginPath();g.ellipse(0,-.42,.12,.38*(1-Math.abs(i-3)*.16),0,0,7);g.fill();g.restore();}g.lineWidth=.1;g.beginPath();g.moveTo(0,0);g.lineTo(0,.75);g.stroke();},
 clothes(g){g.beginPath();g.moveTo(-.3,-.65);g.lineTo(-.8,-.35);g.lineTo(-.6,0);g.lineTo(-.42,-.12);g.lineTo(-.42,.7);g.lineTo(.42,.7);g.lineTo(.42,-.12);g.lineTo(.6,0);g.lineTo(.8,-.35);g.lineTo(.3,-.65);g.quadraticCurveTo(0,-.4,-.3,-.65);g.fill();},
 guns(g){g.beginPath();g.moveTo(-.8,-.4);g.lineTo(.75,-.4);g.lineTo(.75,-.1);g.lineTo(-.1,-.1);g.lineTo(-.25,.7);g.lineTo(-.65,.7);g.lineTo(-.5,-.1);g.lineTo(-.8,-.1);g.closePath();g.fill();g.lineWidth=.1;g.beginPath();g.arc(-.05,.05,.17,0,Math.PI);g.stroke();},
 pawn(g){for(const [x,y] of [[-.38,.25],[.38,.25],[0,-.38]]){g.beginPath();g.arc(x,y,.3,0,7);g.fill();}},
 club(g){g.beginPath();g.arc(0,.05,.58,0,7);g.fill();g.globalCompositeOperation='destination-out';g.lineWidth=.08;for(const y of [-.25,.05,.35]){g.beginPath();g.moveTo(-.6,y);g.lineTo(.6,y);g.stroke();}g.beginPath();g.moveTo(0,-.6);g.lineTo(0,.65);g.stroke();g.globalCompositeOperation='source-over';g.fillRect(-.03,-.85,.06,.3);},
 cabaret(g){g.beginPath();g.moveTo(0,.75);g.bezierCurveTo(-1.05,.0,-.55,-.85,0,-.35);g.bezierCurveTo(.55,-.85,1.05,0,0,.75);g.fill();},
 casino(g){rr(g,-.48,-.7,.96,1.4,.12);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(0,-.38);g.bezierCurveTo(-.55,.05,-.2,.38,0,.12);g.bezierCurveTo(.2,.38,.55,.05,0,-.38);g.fill();g.fillRect(-.05,.05,.1,.32);g.globalCompositeOperation='source-over';},
 show(g){g.lineWidth=.12;g.beginPath();g.moveTo(-.3,.45);g.lineTo(-.3,-.55);g.lineTo(.5,-.72);g.lineTo(.5,.3);g.stroke();g.beginPath();g.ellipse(-.45,.5,.22,.16,-.4,0,7);g.ellipse(.35,.35,.22,.16,-.4,0,7);g.fill();},
 fest(g){g.beginPath();g.moveTo(0,-.8);g.lineTo(.8,.55);g.lineTo(-.8,.55);g.closePath();g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(0,-.1);g.lineTo(.25,.55);g.lineTo(-.25,.55);g.closePath();g.fill();g.globalCompositeOperation='source-over';g.fillRect(-.03,-.95,.06,.2);},
 ride(g){g.lineWidth=.12;g.beginPath();g.moveTo(-.85,.6);g.quadraticCurveTo(-.5,-1.1,-.05,.1);g.quadraticCurveTo(.35,.9,.85,-.5);g.stroke();for(const x of [-.6,-.1,.45]){g.beginPath();g.moveTo(x,.65);g.lineTo(x,.25);g.stroke();}},
 conv(g){rr(g,-.45,-.55,.9,1.2,.1);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(0,-.12,.18,0,7);g.fill();g.fillRect(-.28,.18,.56,.12);g.fillRect(-.28,.38,.4,.1);g.globalCompositeOperation='source-over';g.fillRect(-.06,-.85,.12,.32);},
 gym(g){g.fillRect(-.5,-.08,1,.16);for(const s of [-1,1]){g.fillRect(s*.5-(s<0?.18:0),-.45,.18,.9);g.fillRect(s*.72-(s<0?.14:0),-.3,.14,.6);}},
 ski(g){g.lineWidth=.12;for(let i=0;i<3;i++){g.save();g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(0,-.8);g.lineTo(0,.8);g.moveTo(-.22,-.6);g.lineTo(0,-.42);g.lineTo(.22,-.6);g.moveTo(-.22,.6);g.lineTo(0,.42);g.lineTo(.22,.6);g.stroke();g.restore();}},
 air(g){g.beginPath();g.moveTo(0,-.85);g.quadraticCurveTo(.12,-.7,.12,-.3);g.lineTo(.85,.08);g.lineTo(.85,.25);g.lineTo(.12,.05);g.lineTo(.1,.5);g.lineTo(.32,.68);g.lineTo(.32,.8);g.lineTo(0,.7);g.lineTo(-.32,.8);g.lineTo(-.32,.68);g.lineTo(-.1,.5);g.lineTo(-.12,.05);g.lineTo(-.85,.25);g.lineTo(-.85,.08);g.lineTo(-.12,-.3);g.quadraticCurveTo(-.12,-.7,0,-.85);g.fill();},
 station(g){rr(g,-.5,-.78,1,1.25,.22);g.fill();g.globalCompositeOperation='destination-out';g.fillRect(-.36,-.6,.72,.4);g.beginPath();g.arc(-.25,.18,.1,0,7);g.arc(.25,.18,.1,0,7);g.fill();g.globalCompositeOperation='source-over';g.lineWidth=.12;g.beginPath();g.moveTo(-.4,.55);g.lineTo(-.6,.85);g.moveTo(.4,.55);g.lineTo(.6,.85);g.stroke();},
 bus(g){rr(g,-.6,-.75,1.2,1.35,.18);g.fill();g.globalCompositeOperation='destination-out';g.fillRect(-.46,-.58,.92,.5);g.beginPath();g.arc(-.32,.3,.1,0,7);g.arc(.32,.3,.1,0,7);g.fill();g.globalCompositeOperation='source-over';g.fillRect(-.5,.6,.22,.22);g.fillRect(.28,.6,.22,.22);},
 marina(g){g.lineWidth=.13;g.beginPath();g.moveTo(0,-.55);g.lineTo(0,.72);g.stroke();g.beginPath();g.arc(0,-.65,.16,0,7);g.stroke();g.beginPath();g.moveTo(-.38,-.22);g.lineTo(.38,-.22);g.stroke();g.beginPath();g.arc(0,.05,.68,.35,Math.PI-.35);g.stroke();},
 cruise(g){g.beginPath();g.moveTo(-.85,.15);g.lineTo(.85,.15);g.lineTo(.6,.55);g.lineTo(-.6,.55);g.closePath();g.fill();g.fillRect(-.5,-.2,1,.3);g.fillRect(-.3,-.5,.6,.25);g.fillRect(-.15,-.82,.1,.32);g.fillRect(.08,-.82,.1,.32);},
 safe(g){g.beginPath();g.moveTo(0,-.78);g.lineTo(.8,-.05);g.lineTo(.58,-.05);g.lineTo(.58,.72);g.lineTo(-.58,.72);g.lineTo(-.58,-.05);g.lineTo(-.8,-.05);g.closePath();g.fill();g.globalCompositeOperation='destination-out';g.fillRect(-.16,.22,.32,.5);g.globalCompositeOperation='source-over';},
 apt(g){g.beginPath();g.moveTo(0,-.78);g.lineTo(.8,-.05);g.lineTo(.58,-.05);g.lineTo(.58,.72);g.lineTo(-.58,.72);g.lineTo(-.58,-.05);g.lineTo(-.8,-.05);g.closePath();g.fill();
  g.globalCompositeOperation='destination-out';g.font='900 .78px "Arial Black",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('$',0,.22);g.globalCompositeOperation='source-over';},
 hotel(g){g.fillRect(-.8,-.5,.16,1.2);g.fillRect(-.8,.25,1.6,.18);g.fillRect(.64,.0,.16,.7);rr(g,-.62,-.12,.5,.34,.15);g.fill();rr(g,-.1,-.12,.88,.36,.12);g.fill();},
 motel(g){ART.hotel(g);},
 mission(g){g.font='900 1.5px "Arial Black",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('!',0,.08);},
 event(g){g.font='900 1.45px "Arial Black",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',0,.1);},
 stranger(g){g.font='900 1.45px "Arial Black",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',0,.1);},
 landmark(g){g.beginPath();g.moveTo(0,-.6);g.lineTo(.5,0);g.lineTo(0,.6);g.lineTo(-.5,0);g.closePath();g.fill();}};
function star(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();g.fill();}
// one blip at (x,y), radius r (px). pics = {kind: image} (drop-in pictures), opt.dim = drawn half-transparent
const CACHE=new Map();
function sprite(kind,r){const k=kind+'|'+Math.round(r*2);let c=CACHE.get(k);if(c)return c;const st=KINDS[kind]||KINDS.landmark,R=Math.ceil(r)+3,s=R*2;
 c=typeof document!=='undefined'?document.createElement('canvas'):null;if(!c)return null;const dpr=2;c.width=c.height=s*dpr;const g=c.getContext('2d');g.scale(dpr,dpr);g.translate(R,R);
 g.fillStyle='#0b0f16';g.beginPath();g.arc(0,0,r+1.6,0,7);g.fill();g.fillStyle=st.col;g.beginPath();g.arc(0,0,r,0,7);g.fill();
 const sh=g.createRadialGradient(-r*.35,-r*.45,0,0,0,r);sh.addColorStop(0,'rgba(255,255,255,.35)');sh.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sh;g.beginPath();g.arc(0,0,r,0,7);g.fill();
 g.save();g.scale(r*.62,r*.62);P(g,st.ink||'#fff');(ART[kind]||ART.landmark)(g);g.restore();c.R=R;CACHE.set(k,c);if(CACHE.size>400)CACHE.delete(CACHE.keys().next().value);return c;}
function drawBlip(g,x,y,kind,r,pics,opt={}){const pic=pics&&pics[kind];if(opt.dim)g.globalAlpha*=.55;
 if(pic&&pic.complete!==false&&(pic.naturalWidth||pic.width)){const s=r*2.5;g.drawImage(pic,x-s/2,y-s/2,s,s);}
 else{const c=sprite(KINDS[kind]?kind:'landmark',r);if(c)g.drawImage(c,x-c.R,y-c.R,c.R*2,c.R*2);}
 if(opt.dim)g.globalAlpha/=.55;}
// which kind a street shop's room type shows as
function shopKind(type){return type==='diner'?'food':type==='pawn'?'pawn':type==='mart'?'shop':type==='grocery'?'grocery':type==='dispensary'?'dispensary':type;}
Object.assign(exports,{KINDS,GROUPS,ART,drawBlip,sprite,shopKind});
