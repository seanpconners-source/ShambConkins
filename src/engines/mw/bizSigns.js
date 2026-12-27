"use strict";
// City game: every business's own sign, painted (Dec 27, owner: "Now do the real businesses with unique signs and
// interiors"). Designs live in src/data/cityBiz.js; this file paints them and dresses each place's room.
//  specOf(key)     the design for a POI id / 'shop:<NAME>' / 'win:<WORDS>' (window neon) / 'val:<key>' (awning valance);
//                  shop signs without a design of their own get one picked from LOOKS by the name (same every time)
//  paint(g,spec,x,y,w,h)  draws one sign into a canvas box (box, channel letters, neon tubes, painted panel, marquee)
//  makeAtlas(keys) one canvas holding every sign a world zone uses (world.js maps the quads into it)
//  signCanvas(key) a sign alone, twice as sharp (the sign on the wall inside, mw/roomKit.js 'biz:<key>')
//  lit(key)        glows at night (box, channel, neon, marquee, window neon) or not (painted panels, valances)
//  skinRoom(base,key,menu)  a shop room dressed as this place: its sign on the wall, its colours (walls, floor, a band
//                  round the room), its menu on the board, its window neon, staff clothes. Furniture that blocks you stays
//                  exactly as the base room has it (mw/interiors.js interiorSolids are built once from the base rooms).
const DB=require("src/data/cityBiz.js");
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];};
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};

// ---------------------------------------------------------------- designs
const PL=()=>require("src/engines/mw/places.js");
function nameOf(key){if(key.startsWith('shop:'))return key.slice(5);const p=PL().POIS.find(q=>q.id===key);if(!p)return key.toUpperCase();
 // the name on the sign: drop the branch after '·' (that goes on the small line)
 return p.name.split('·')[0].trim().toUpperCase();}
function branchOf(key){const p=PL().POIS.find(q=>q.id===key);if(!p)return '';const i=p.name.indexOf('·');return i<0?'':p.name.slice(i+1).trim().toUpperCase();}
const CACHE={};
function specOf(key){if(CACHE[key])return CACHE[key];let s;
 if(key.startsWith('win:'))s={s:'neon',fg:winCol(key.slice(4)),f:'script',name:key.slice(4),sub:'',isWin:true};
 else if(key.startsWith('val:')){const b=specOf(key.slice(4)),bg=b.awn||b.ac||'#333333';s={s:'valance',bg,fg:light(bg)?'#1a1a1a':'#ffffff',f:b.f,name:b.name,sub:''};}
 else{let d=DB.BIZ[key];if(d&&d.like){const L=DB.BIZ[d.like];d={...L,...d,like:undefined};if(key.startsWith('shop:'))d={...d,sub:d.subShop!=null?d.subShop:(L.sub||'').replace(/·.*$/,'').trim()};}
  if(!d){const nm=key.startsWith('shop:')?key.slice(5):key,type=shopType(nm),looks=DB.LOOKS[type]||DB.LOOKS.none,L=looks[hash(nm)%looks.length];
   d={...L,sub:DB.SUBS[type]||'',win:DB.WINS[type]||'',ac:L.ac||'#ffffff',awn:L.bg||L.fg};}
  s={...d,name:d.n||nameOf(key)};if(!s.sub&&!key.startsWith('shop:'))s.sub=branchOf(key);
  if(!s.ac)s.ac='#ffffff';}
 return CACHE[key]=s;}
function light(hex){const n=parseInt(hex.slice(1),16);return ((n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11)>170;}
function shopType(nm){for(const l of Object.values(PL().SHOP_LISTS))for(const [n,t] of l)if(n===nm)return t;return 'none';}
function winCol(t){return /BEER|BIER|LAGER|ALE/.test(t)?'#ff5a3a':/OPEN|24/.test(t)?'#ff3a5a':/PIZZA|CHILI|DOG|DONUT/.test(t)?'#ffb23a':/JAZZ|BLUES|LIVE|TONIGHT/.test(t)?'#5ad0ff':/GOLD|CASH|SALE/.test(t)?'#ffd23a':/CASINO/.test(t)?'#ff4ad8':'#7dff9a';}
function lit(key){const s=specOf(key);return s.s!=='panel'&&s.s!=='valance';}

// ---------------------------------------------------------------- fonts
const FONTS={sans:'900 S "Arial Black","Helvetica Neue",Arial,sans-serif',cond:'bold S "Arial Narrow","Roboto Condensed",Arial,sans-serif',serif:'bold S Georgia,"Times New Roman",serif',
 script:'italic bold S "Brush Script MT","Segoe Script","Dancing Script",cursive',slab:'bold S Rockwell,"Roboto Slab","Arial Black",Georgia,serif',round:'bold S "Arial Rounded MT Bold","Varela Round","Nunito",sans-serif',
 stencil:'900 S Impact,"Arial Black",sans-serif',deco:'S Copperplate,"Copperplate Gothic Light",Optima,Georgia,serif',black:'bold S "Old English Text MT","UnifrakturMaguntia",Georgia,serif',mono:'bold S "Courier New",monospace'};
const SQUEEZE={cond:.82,stencil:.86,mono:.9};
const SPACE={deco:.12,sans:.02,stencil:.04,mono:.08};
function setFont(g,f,size){g.font=(FONTS[f]||FONTS.sans).replace('S',Math.round(size)+'px');if('letterSpacing' in g)g.letterSpacing=Math.round(size*(SPACE[f]||0))+'px';}
// the biggest size that fits (w x h), measured with the font's squeeze
function fit(g,t,f,w,h){let s=h;setFont(g,f,s);const k=SQUEEZE[f]||1;while(s>6&&g.measureText(t).width*k>w){s*=.92;setFont(g,f,s);}return s;}
function text(g,t,f,cx,cy,w,h,paint){const s=fit(g,t,f,w,h),k=SQUEEZE[f]||1;g.save();g.translate(cx,cy);g.scale(k,1);g.textAlign='center';g.textBaseline='middle';paint(s);g.restore();return s;}

// ---------------------------------------------------------------- small drawings (ours)
function deco(g,kind,cx,cy,r,col,c2){g.save();g.translate(cx,cy);g.fillStyle=col;g.strokeStyle=col;g.lineWidth=Math.max(2,r*.14);g.lineJoin='round';g.lineCap='round';
 const star=(n,ro,ri)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,rr=i%2?ri:ro;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}g.closePath();};
 switch(kind){
  case 'star':star(5,r,r*.42);g.fill();break;
  case 'sun':g.beginPath();g.arc(0,0,r*.5,0,7);g.fill();for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.beginPath();g.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);g.lineTo(Math.cos(a)*r,Math.sin(a)*r);g.stroke();}break;
  case 'leaf':for(let i=-3;i<=3;i++){g.save();g.rotate(i*.42);g.beginPath();g.ellipse(0,-r*.5*(1-Math.abs(i)*.12),r*.13,r*.5*(1-Math.abs(i)*.12),0,0,7);g.fill();g.restore();}g.fillRect(-r*.05,0,r*.1,r*.9);break;
  case 'donut':g.beginPath();g.arc(0,0,r*.9,0,7);g.arc(0,0,r*.32,0,7,true);g.fill('evenodd');g.fillStyle=c2||'#fff';for(let i=0;i<7;i++){const a=i*.9;g.fillRect(Math.cos(a)*r*.6-2,Math.sin(a)*r*.6-r*.12,4,r*.24);}break;
  case 'cone':g.beginPath();g.moveTo(-r*.45,-r*.05);g.lineTo(r*.45,-r*.05);g.lineTo(0,r);g.closePath();g.fill();g.beginPath();g.arc(0,-r*.3,r*.5,0,7);g.fill();break;
  case 'pint':g.beginPath();g.moveTo(-r*.45,-r*.8);g.lineTo(r*.45,-r*.8);g.lineTo(r*.36,r*.9);g.lineTo(-r*.36,r*.9);g.closePath();g.fill();g.fillStyle=c2||'#fff';g.fillRect(-r*.45,-r*.95,r*.9,r*.3);break;
  case 'flame':g.beginPath();g.moveTo(0,-r);g.bezierCurveTo(r*.9,-r*.2,r*.6,r,0,r);g.bezierCurveTo(-r*.6,r,-r*.9,-r*.2,0,-r);g.fill();break;
  case 'bolt':g.beginPath();g.moveTo(r*.2,-r);g.lineTo(-r*.5,r*.1);g.lineTo(0,r*.1);g.lineTo(-r*.2,r);g.lineTo(r*.5,-r*.1);g.lineTo(0,-r*.1);g.closePath();g.fill();break;
  case 'cross':g.fillRect(-r*.3,-r*.9,r*.6,r*1.8);g.fillRect(-r*.9,-r*.3,r*1.8,r*.6);break;
  case 'badge':star(6,r,r*.6);g.fill();g.fillStyle=c2||'#fff';g.beginPath();g.arc(0,0,r*.3,0,7);g.fill();break;
  case 'crown':g.beginPath();g.moveTo(-r,r*.5);g.lineTo(-r,-r*.4);g.lineTo(-r*.5,r*.05);g.lineTo(0,-r*.7);g.lineTo(r*.5,r*.05);g.lineTo(r,-r*.4);g.lineTo(r,r*.5);g.closePath();g.fill();break;
  case 'fork':g.fillRect(-r*.08,-r*.2,r*.16,r*1.1);for(const x of [-.3,-.1,.1,.3])g.fillRect(r*x-r*.05,-r*.9,r*.1,r*.6);g.fillRect(-r*.35,-r*.35,r*.7,r*.15);break;
  case 'bulb':g.beginPath();g.arc(0,-r*.2,r*.6,0,7);g.fill();g.fillRect(-r*.3,r*.3,r*.6,r*.5);break;
  case 'bus':g.fillRect(-r,-r*.55,r*2,r*.95);g.fillStyle=c2||'#fff';for(let i=0;i<4;i++)g.fillRect(-r*.85+i*r*.45,-r*.4,r*.3,r*.3);g.fillStyle=col;g.beginPath();g.arc(-r*.55,r*.45,r*.2,0,7);g.arc(r*.55,r*.45,r*.2,0,7);g.fill();break;
  case 'dumbbell':g.fillRect(-r*.7,-r*.08,r*1.4,r*.16);for(const s of [-1,1]){g.fillRect(s*r*.62-r*.12,-r*.45,r*.24,r*.9);g.fillRect(s*r*.86-r*.08,-r*.3,r*.16,r*.6);}break;
  case 'hanger':g.beginPath();g.arc(0,-r*.55,r*.18,Math.PI,Math.PI*2.3);g.stroke();g.beginPath();g.moveTo(0,-r*.3);g.lineTo(-r,r*.5);g.lineTo(r,r*.5);g.closePath();g.stroke();break;
  case 'dollar':g.font=`bold ${r*2}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('$',0,r*.08);break;
  case 'chip':g.beginPath();g.arc(0,0,r,0,7);g.fill();g.fillStyle=c2||'#fff';for(let i=0;i<8;i++){g.save();g.rotate(i/8*Math.PI*2);g.fillRect(-r*.1,-r,r*.2,r*.3);g.restore();}g.beginPath();g.arc(0,0,r*.5,0,7);g.fill();break;
  case 'note':g.beginPath();g.ellipse(-r*.3,r*.55,r*.32,r*.24,-.4,0,7);g.fill();g.fillRect(-r*.02,-r*.9,r*.14,r*1.45);g.beginPath();g.moveTo(r*.1,-r*.9);g.quadraticCurveTo(r*.8,-r*.6,r*.5,-r*.1);g.lineTo(r*.1,-r*.5);g.fill();break;
  case 'steer':g.beginPath();g.ellipse(0,r*.1,r*.45,r*.6,0,0,7);g.fill();g.beginPath();g.moveTo(-r*.35,-r*.3);g.quadraticCurveTo(-r,-r*.4,-r,-r*.9);g.moveTo(r*.35,-r*.3);g.quadraticCurveTo(r,-r*.4,r,-r*.9);g.stroke();break;
  case 'pretzel':g.beginPath();g.arc(-r*.35,0,r*.4,0,7);g.arc(r*.35,0,r*.4,0,7);g.stroke();break;
  case 'cart':g.beginPath();g.moveTo(-r,-r*.6);g.lineTo(-r*.6,-r*.6);g.lineTo(-r*.35,r*.3);g.lineTo(r*.75,r*.3);g.lineTo(r*.9,-r*.35);g.lineTo(-r*.5,-r*.35);g.stroke();g.beginPath();g.arc(-r*.2,r*.65,r*.14,0,7);g.arc(r*.6,r*.65,r*.14,0,7);g.fill();break;
  case 'slice':g.beginPath();g.moveTo(-r*.8,-r*.6);g.lineTo(r*.8,-r*.6);g.lineTo(0,r);g.closePath();g.fill();g.fillStyle=c2||'#c8102e';for(const [x,y] of [[-.3,-.3],[.25,-.25],[0,.25]]){g.beginPath();g.arc(r*x,r*y,r*.13,0,7);g.fill();}break;
  case 'dog':g.beginPath();g.ellipse(0,0,r,r*.32,0,0,7);g.fill();g.fillStyle=c2||'#c8102e';g.beginPath();g.ellipse(0,-r*.04,r*.9,r*.16,0,0,7);g.fill();break;
  case 'key':g.beginPath();g.arc(-r*.5,0,r*.35,0,7);g.stroke();g.fillRect(-r*.15,-r*.07,r*1.1,r*.14);g.fillRect(r*.6,0,r*.12,r*.3);break;
  case 'ring':g.beginPath();g.arc(0,r*.2,r*.6,0,7);g.stroke();star(4,r*.4,r*.18);g.translate(0,-r*.55);g.fill();break;
  case 'plane':g.beginPath();g.moveTo(r,0);g.lineTo(-r*.6,-r*.15);g.lineTo(-r*.9,-r*.7);g.lineTo(-r,-r*.1);g.lineTo(-r,r*.1);g.lineTo(-r*.9,r*.7);g.lineTo(-r*.6,r*.15);g.closePath();g.fill();break;
 }g.restore();}

// ---------------------------------------------------------------- one sign
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function shapePath(g,sh,x,y,w,h){if(sh==='oval'){g.beginPath();g.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,7);}else if(sh==='pill')rrect(g,x,y,w,h,h/2);
 else if(sh==='banner'){const t=h*.25;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w-t,y+h/2);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.lineTo(x+t,y+h/2);g.closePath();}
 else if(sh==='shield'){g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.lineTo(x+w,y+h*.6);g.quadraticCurveTo(x+w/2,y+h*1.05,x,y+h*.6);g.closePath();}
 else if(sh==='arch'){g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+h*.35);g.quadraticCurveTo(x+w/2,y-h*.25,x+w,y+h*.35);g.lineTo(x+w,y+h);g.closePath();}
 else rrect(g,x,y,w,h,Math.min(w,h)*.08);}
function band(g,kind,x,y,w,h,c1,c2){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 if(kind==='stripes'){g.fillStyle=c1;g.fillRect(x,y,w,h);g.fillStyle=c2;const s=h/3;g.fillRect(x,y+s,w,s*.5);}
 else if(kind==='checks'){const s=h/2;for(let i=0;i*s<w;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?c1:c2;g.fillRect(x+i*s,y+j*s,s,s);}}
 else if(kind==='diamonds'){g.fillStyle=c2;g.fillRect(x,y,w,h);g.fillStyle=c1;const s=h;for(let i=-1;i*s<w+s;i++){g.beginPath();g.moveTo(x+i*s,y+h/2);g.lineTo(x+i*s+s/2,y);g.lineTo(x+i*s+s,y+h/2);g.lineTo(x+i*s+s/2,y+h);g.closePath();g.fill();}}
 else if(kind==='dots'){g.fillStyle=c1;for(let i=0;i*h<w;i++){g.beginPath();g.arc(x+i*h+h/2,y+h/2,h*.3,0,7);g.fill();}}
 g.restore();}
// neon: soft wide glow, the coloured tube, a hot white core
function neonText(g,t,f,cx,cy,w,h,col){text(g,t,f,cx,cy,w,h,s=>{g.lineJoin='round';g.shadowColor=col;g.shadowBlur=s*.14;g.strokeStyle=col;g.lineWidth=Math.max(2,s*.07);g.strokeText(t,0,0);g.shadowBlur=s*.05;g.strokeText(t,0,0);
 g.shadowBlur=0;g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=Math.max(1,s*.03);g.strokeText(t,0,0);});}
// channel letters: the dark returns under the face, the lit face, a thin trim cap
function channelText(g,t,f,cx,cy,w,h,col,trim){text(g,t,f,cx,cy,w,h,s=>{const d=Math.max(1.5,s*.05);g.fillStyle='rgba(20,18,16,.9)';for(let i=d;i>0;i-=1)g.fillText(t,i*.7,i);
 const gr=g.createLinearGradient(0,-s/2,0,s/2);gr.addColorStop(0,lighten(col,.35));gr.addColorStop(.55,col);gr.addColorStop(1,lighten(col,-.15));g.fillStyle=gr;g.fillText(t,0,0);
 g.strokeStyle=trim;g.lineWidth=Math.max(1,s*.025);g.strokeText(t,0,0);});}
// a colour that reads on the dark HUD panel: the sign's letters if they're bright, else its brightened letters
function hudCol(S){const fg=S.fg||'#ffffff';if(lum(fg)>110&&!/^#f[ef]f[ef]f[ef]$/i.test(fg))return fg;if(S.bg&&lum(S.bg)>60&&lum(S.bg)<200)return lighten(S.bg,.35);return lighten(fg,.55);}
function lum(hex){const n=parseInt(hex.slice(1),16);return (n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11;}
function lighten(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,gg=(n>>8)&255,b=n&255;const f=v=>Math.max(0,Math.min(255,k>0?v+(255-v)*k:v*(1+k)))|0;return `rgb(${f(r)},${f(gg)},${f(b)})`;}
function paint(g,S,x,y,w,h){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const st=S.s,pad=h*.06;let ix=x+pad,iy=y+pad,iw=w-2*pad,ih=h-2*pad;
 const nm=S.name||'',sub=S.sub||'',f=S.f||'sans';
 // the backing
 if(st==='box'||st==='marquee'||st==='panel'||st==='valance'){shapePath(g,S.sh,x+2,y+2,w-4,h-4);g.fillStyle=S.bg||'#222';g.fill();
  if(st==='panel'){const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'rgba(255,255,255,.14)');gr.addColorStop(1,'rgba(0,0,0,.22)');g.fillStyle=gr;g.fill();for(let i=0;i<w*h/90;i++){g.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},${Math.random()<.5?255:0},.03)`;g.fillRect(x+Math.random()*w,y+Math.random()*h,2,2);}}
  if(st==='box'){const gr=g.createRadialGradient(x+w/2,y+h/2,h*.2,x+w/2,y+h/2,w*.6);gr.addColorStop(0,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(0,0,0,.12)');g.fillStyle=gr;g.fill();}
  if(st!=='valance'){g.lineWidth=Math.max(3,h*.035);g.strokeStyle=S.ac;shapePath(g,S.sh,x+h*.06,y+h*.06,w-h*.12,h-h*.12);g.stroke();}
  if(S.sh==='oval'||S.sh==='pill'){ix+=h*.25;iw-=h*.5;}}
 else if(st==='neon'&&!S.isWin){rrect(g,x+h*.04,y+h*.12,w-h*.08,h-h*.24,h*.06);g.fillStyle='rgba(12,10,14,.92)';g.fill();}
 if(st==='marquee'){const n=Math.floor(w/(h*.14)),m=Math.max(2,Math.floor(h/(h*.14)));g.fillStyle='#fff6c8';g.shadowColor='#ffd23a';g.shadowBlur=h*.05;
  for(let i=0;i<=n;i++)for(const yy of [y+h*.06,y+h*.94]){g.beginPath();g.arc(x+h*.06+i*(w-h*.12)/n,yy,h*.032,0,7);g.fill();}
  for(let j=1;j<m;j++)for(const xx of [x+h*.06,x+w-h*.06]){g.beginPath();g.arc(xx,y+h*.06+j*(h*.88)/m,h*.032,0,7);g.fill();}g.shadowBlur=0;ix+=h*.08;iw-=h*.16;iy+=h*.06;ih-=h*.12;}
 // a pattern band along the bottom (or top for stripes on a box)
 if(S.band&&st!=='neon'&&st!=='channel'){const bh=ih*.16;band(g,S.band,x+h*.09,y+h-h*.09-bh,w-h*.18,bh,S.ac,S.bg||'#000');ih-=bh+ih*.02;}
 // the drawing
 if(S.deco){const r=Math.min(ih*.38,iw*.09),dx=ix+r*1.25;const dc=st==='channel'||st==='neon'?S.fg:S.ac;if(st==='neon'){g.shadowColor=dc;g.shadowBlur=r*.5;}deco(g,S.deco,dx,iy+ih/2,r,dc,S.bg||'#ffffff');g.shadowBlur=0;ix+=r*2.6;iw-=r*2.6;}
 // the words
 const hasSub=!!sub&&!S.isWin,mh=hasSub?ih*.64:ih*.86,my=iy+(hasSub?ih*.38:ih*.5),cx=ix+iw/2;
 if(st==='neon')neonText(g,nm,f,cx,my,iw*.94,mh,S.fg);
 else if(st==='channel')channelText(g,nm,f,cx,my,iw*.96,mh,S.fg,S.ac);
 else text(g,nm,f,cx,my,iw*.94,mh,s=>{if(st==='panel'){g.fillStyle='rgba(0,0,0,.35)';g.fillText(nm,s*.03,s*.04);}if(S.it){g.transform(1,0,-.18,1,0,0);}g.fillStyle=S.fg;g.fillText(nm,0,0);
  if(st==='box'||st==='marquee'){g.lineWidth=Math.max(1,s*.02);g.strokeStyle='rgba(0,0,0,.25)';g.strokeText(nm,0,0);}});
 if(hasSub){const sy=iy+ih*.82,sf=f==='script'||f==='black'?'sans':f==='deco'?'deco':'cond';
  if(st==='neon')neonText(g,sub,'cond',cx,sy,iw*.8,ih*.22,S.ac&&S.ac!=='#ffffff'?lighten(S.ac,.4):S.fg);
  else text(g,sub,sf,cx,sy,iw*.86,ih*.22,()=>{g.fillStyle=st==='channel'?S.fg:(S.ac!==S.bg?S.ac:S.fg);g.fillText(sub,0,0);});}
 g.restore();}

// ---------------------------------------------------------------- sizes, atlas, single signs
// main signs 4:1, blades 1:3 (tall), window neon 8:3, valances 8:1
function cellOf(key){return key.startsWith('blade:')?[128,384]:key.startsWith('win:')?[256,96]:key.startsWith('val:')?[512,64]:[512,128];}
function paintKey(g,key,x,y,w,h){if(key.startsWith('blade:')){const S={...specOf(key.slice(6))},t=S.blade===true||!S.blade?S.name:S.blade;
  const bs={...S,name:t,sub:'',deco:null,band:null,s:S.s==='channel'?'box':S.s,bg:S.bg||'#141414'};g.save();g.translate(x+w/2,y+h/2);g.rotate(-Math.PI/2);paint(g,bs,-h/2,-w/2,h,w);g.restore();return;}
 paint(g,specOf(key),x,y,w,h);}
function makeAtlas(keys,maxW=2048){const list=[...new Set(keys)].map(k=>({k,s:cellOf(k)}));list.sort((a,b)=>b.s[1]-a.s[1]);
 // shelf packing; if it would pass 4096 tall, everything shrinks a step
 for(let sc=1;sc>.3;sc*=.8){let x=0,y=0,row=0;const at={};for(const it of list){const w=Math.round(it.s[0]*sc),h=Math.round(it.s[1]*sc);if(x+w>maxW){x=0;y+=row;row=0;}at[it.k]=[x,y,w,h];x+=w;row=Math.max(row,h);}
  const H=y+row;if(H>4096)continue;const [c,g]=mk(maxW,Math.max(4,H));const uv={};
  for(const it of list){const [ax,ay,w,h]=at[it.k];paintKey(g,it.k,ax+1,ay+1,w-2,h-2);uv[it.k]=[(ax+1)/c.width,(ay+1)/c.height,(ax+w-1)/c.width,(ay+h-1)/c.height];}
  return {canvas:c,at:uv};}
 return {canvas:mk(4,4)[0],at:{}};}
const SINGLE={};
function signCanvas(key){if(SINGLE[key])return SINGLE[key];const [w,h]=cellOf(key),[c,g]=mk(w*2,h*2);paintKey(g,key,0,0,w*2,h*2);return SINGLE[key]=c;}

// ---------------------------------------------------------------- rooms dressed as the place
// where the sign hangs inside each shop room: [wall 'l'|'r'|'b', centre along the wall, width, bottom y]
const SIGN_AT={'shop-mart':['r',6.8,3.6,2.15],'shop-diner':['l',4.5,4.4,2.0],'shop-bar':['l',5.2,4.4,2.1],'shop-pawn':['r',5.6,4.0,2.0],'shop-clothes':['b',8.3,4.0,2.0],
 'rest-chili':['l',4.5,4.4,2.0],'rest-pizza':['l',3.6,4.4,2.05],'rest-steak':['b',11.2,4.4,2.2],'rest-sweets':['l',5,4.4,2.0],'bank-hall':['b',8,5.2,3.0],'pawn-shop':['l',4.35,3.9,2.2],
 casino:['l',11,8,2.6],nightclub:['r',8,6,2.4],cabaret:['l',5,5,2.2],gym:['l',8,6,2.4],taproom:['l',4.5,6,2.4],grocery:['l',13,9.5,3.0],dispensary:['l',3.2,4,2.1],busdepot:['l',8,6,2.6],
 beerhall:['l',9,8,2.6],jazzclub:['l',4.5,5.6,2.3],deli:['l',6,4.8,2.0]};
// wall-mounted things a sign must not cover get dropped from the room (the brand sign replaces the room's own neon there)
function skinRoom(base,key,menu){const S=specOf(key),I=S.in||{},at=SIGN_AT[base.id];
 const r={...base,skin:key,tex:{...base.tex},items:base.items.map(it=>it.slice())};if(I.wall)r.tex.wall=I.wall;if(I.floor)r.tex.floor=I.floor;
 const words=menu&&menu.length?menu.filter(m=>m[2]>0).map(m=>m[1]).slice(0,4).join(' · '):null;
 for(const it of r.items){if(it[0]==='menuBoard'&&words&&!(it[6]&&/DELI|PRODUCE|DAIRY/.test(it[6].text||''))){it[6]={...it[6],text:words};}
  if(it[0]==='neonSign'){const back=it[2]>.2;if(!back&&S.win)it[6]={...it[6],text:S.win};if(back&&base.id==='bank-hall')it[6]={...it[6],text:'MEMBER FDIC',y:1.15};}}
 if(at){const [side,c,w,y]=at,h=Math.min(w/4,base.H-y-.12),ww=h*4,W=base.W,D=base.D;let box;
  if(side==='l')box=[0,c-ww/2,.04,c+ww/2];else if(side==='r')box=[W-.04,c-ww/2,W,c+ww/2];else box=[c-ww/2,D-.04,c+ww/2,D];
  r.items.push(['bizSign',...box,0,{key,y:y+h/2,h}]);}
 const stripe=I.stripe||S.ac;if(stripe&&!base.dark)r.items.push(['stripe',0,0,base.W,base.D,0,{col:stripe,y:.78}]);
 if(I.staff!=null&&base.people&&base.people.clerk){const p={...base.people};p.clerk=[p.clerk[0],p.clerk[1],p.clerk[2],{...p.clerk[3],outfit:I.staff}];r.people=p;}
 r.hud=[S.name,base.hud[1],hudCol(S)||base.hud[2]];
 return r;}
// the wall colours: 'paint:#hex' = a flat painted wall, 'wains:#top:#bottom' = two colours with a chair rail
function wallTex(k){const [c,g]=mk(256,512);if(k.startsWith('paint:')){g.fillStyle=k.slice(6);g.fillRect(0,0,256,512);}
 else{const [a,b]=k.slice(6).split(':');g.fillStyle=a;g.fillRect(0,0,256,512);g.fillStyle=b;g.fillRect(0,512*.7,256,512*.3);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(0,512*.7-8,256,8);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,512*.7,256,3);}
 for(let i=0;i<2500;i++){const v=(Math.random()-.5)*.05;g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(Math.random()*256,Math.random()*512,2,2);}return c;}
Object.assign(exports,{specOf,paint,makeAtlas,signCanvas,lit,skinRoom,wallTex,cellOf,SIGN_AT,nameOf});
