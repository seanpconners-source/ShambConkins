// The photoreal WHEEL kit for GPT (owner, Dec 21: "the wheel needs to be real"). Renders, from the game's own drawn wheel
// (src/engines/wof/wheelArt.js + rules.js, so every wedge is exactly where the game expects it):
//   wheel-r1..r4-reference.png  the whole face of round 1..4 as the game draws it (2048 square)
//   wheel-r1..r4-template.png   the same, faint, with pink guides: rim, wedge lines, centre circle, wedge numbers
//   wedge-<piece>-reference.png / -template.png   each piece that sits on a wedge (Wild Card, Gift Tag, trip, 1/2 car, Million,
//                                the flipped Mystery) in the WEDGE frame (420x1080: rim at the top, centre below)
// node tools/wof/wheel-kit.mjs [outdir]   (default docs/art-for-gpt/wof-wheel-kit)
import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const ROOT=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..');
const out=path.resolve(process.argv[2]||path.join(ROOT,'docs/art-for-gpt/wof-wheel-kit'));fs.mkdirSync(out,{recursive:true});
const req=createRequire(fs.existsSync('/node-tools/node_modules')?'/node-tools/node_modules/':import.meta.url);const {chromium}=req('playwright');
const mods=['src/engines/wof/rules.js','src/engines/wof/wheelArt.js'];
let js='const __m={};function require(n){if(!__m[n])return {};if(__m[n].e)return __m[n].e;const m={exports:{}};__m[n].e=m.exports;__m[n].f(m,m.exports);__m[n].e=m.exports;return m.exports;}\n';
for(const m of mods)js+=`__m[${JSON.stringify(m)}]={f:function(module,exports){${fs.readFileSync(path.join(ROOT,m),'utf8')}\n}};\n`;
const font=f=>'data:font/woff2;base64,'+fs.readFileSync(path.join(ROOT,'assets/fonts',f)).toString('base64');
const html=`<!doctype html><html><head><style>@font-face{font-family:"WOF Slab";src:url(${font('alfaslab-latin.woff2')})}@font-face{font-family:"WOF Cond";src:url(${font('robotocond-latin.woff2')});font-weight:700}@font-face{font-family:"WOF Gothic";src:url(${font('montserrat-latin.woff2')});font-weight:800}</style></head><body><script>${js}</script></body></html>`;
const tmp=path.join(out,'.kit.html');fs.writeFileSync(tmp,html);
const b=await chromium.launch();const p=await (await b.newContext()).newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+tmp);
const files=await p.evaluate(async()=>{await document.fonts.load('40px "WOF Slab"');await document.fonts.load('700 40px "WOF Cond"');
 const RU=require('src/engines/wof/rules.js'),WA=require('src/engines/wof/wheelArt.js'),TAU=Math.PI*2,PINK='#ff2bd6',res={};
 const lab=(x,t,X,Y,fs,al='center')=>{x.font=`700 ${fs}px Arial`;x.textAlign=al;x.textBaseline='middle';x.lineWidth=fs*.25;x.strokeStyle='#fff';x.strokeText(t,X,Y);x.fillStyle=PINK;x.fillText(t,X,Y);};
 const N=2048;
 for(let r=1;r<=4;r++){const ref=WA.plainFace(r,N);res[`wheel-r${r}-reference.png`]=ref.toDataURL();
  const cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d');x.globalAlpha=.4;x.drawImage(ref,0,0);x.globalAlpha=1;
  const c=N/2,R=c*.9,sw=TAU/24;x.strokeStyle=PINK;x.lineWidth=5;x.setLineDash([]);
  for(const k of [1,.335,1.05]){x.beginPath();x.arc(c,c,R*k,0,TAU);x.stroke();}
  const wheel=RU.makeWheel(r-1);
  for(let i=0;i<24;i++){const a=-Math.PI/2-sw/2+i*sw;x.beginPath();x.moveTo(c+Math.cos(a)*R*.335,c+Math.sin(a)*R*.335);x.lineTo(c+Math.cos(a)*R,c+Math.sin(a)*R);x.stroke();
   const m=-Math.PI/2+i*sw,w=wheel[i];lab(x,String(i+1),c+Math.cos(m)*R*1.075,c+Math.sin(m)*R*1.075,30);}
  lab(x,'ROUND '+r+' WHEEL',30,50,44,'left');lab(x,'wedge 1 at the TOP,',30,100,30,'left');lab(x,'numbers go clockwise',30,140,30,'left');lab(x,'pink circles: outer edge of the',30,N-130,26,'left');lab(x,'wedges, centre hub, outside of',30,N-95,26,'left');lab(x,'the chrome rim (transparent outside)',30,N-60,26,'left');
  res[`wheel-r${r}-template.png`]=cv.toDataURL();}
 const PIECES=[['WILD CARD','wild',{v:500,col:'green'}],['GIFT TAG','gift',{v:500,col:'purple'}],['PRIZE','prize',{v:500,col:'purple'}],['1/2 CAR','halfcar',{v:500,col:'pink'}],
  ['MILLION','million',{v:0,col:'green'}],['MYSTERY-10000','mystery-10000',{v:10000,col:'green'}],['MYSTERY-BANKRUPT','mystery-bankrupt',{v:0,col:'black'}]];
 for(const [piece,slot,o] of PIECES){const ref=WA.wedgeTemplate(piece,o);res[`wedge-${slot}-reference.png`]=ref.toDataURL();
  const W=WA.WEDGE,cv=document.createElement('canvas');cv.width=W.w;cv.height=W.h;const x=cv.getContext('2d');x.globalAlpha=.4;x.drawImage(ref,0,0);x.globalAlpha=1;
  const sw=TAU/24,P=(rad,a)=>[W.cx+Math.sin(a)*rad,W.R-Math.cos(a)*rad];x.strokeStyle=PINK;x.lineWidth=3;x.beginPath();
  for(let k=0;k<=20;k++){const [px,py]=P(W.R,-sw/2+sw*k/20);k?x.lineTo(px,py):x.moveTo(px,py);}for(let k=20;k>=0;k--){const [px,py]=P(W.R*.33,-sw/2+sw*k/20);x.lineTo(px,py);}x.closePath();x.stroke();
  lab(x,'RIM',W.cx,18,20);lab(x,'HUB',W.cx,W.h-18,20);res[`wedge-${slot}-template.png`]=cv.toDataURL();}
 return res;});
for(const [n,d] of Object.entries(files))fs.writeFileSync(path.join(out,n),Buffer.from(d.split(',')[1],'base64'));
fs.unlinkSync(tmp);await b.close();console.log(Object.keys(files).length,'files ->',out);
