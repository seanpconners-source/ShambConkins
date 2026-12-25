// Painted heads for characters nobody has a picture of yet (used wherever a head would otherwise be the plain stand-in: headCanvas in
// engines/broforce.js). A picture in assets/portraits/<id> or an online photo always wins.
const art=()=>require('src/engines/work/art.js');
const WORK=['adam-demamp','blake-henderson','anders-holmvik','karl-hevacheck','jillian-belk','alice-murphy','montez-walker','bill-telamericorp','waymond-womano'],made=new Map();
const hasToon=id=>id==='ed-209'||WORK.includes(id);
function droid(mood){const {paint}=require('src/engines/metal/art.js');return paint(256,256,P=>{const g=P.g,M=['#dfe6f0','#7a8494','#262c38'],D=['#4a5262','#1c222e','#05070c'];P.rim='#bfe0ff';
 for(const s of [-1,1]){P.vol([[128+s*78,96],[128+s*112,104],[128+s*112,168],[128+s*82,176]],M,{x:128+s*84,y:100,r:70,w:5});for(let i=0;i<3;i++)P.ball(128+s*97,118+i*18,6,6,['#ffd08a','#ff7a2a','#5a1c04'],{w:2,edge:2});}
 P.vol([[62,86],[92,40],[164,40],[194,86],[198,168],[164,220],[92,220],[58,168]],M,{x:96,y:60,r:190,w:6});P.vol([[78,92],[100,60],[156,60],[178,92],[176,136],[80,136]],D,{x:110,y:70,r:100,w:5});
 g.save();g.globalAlpha=.9;for(let i=0;i<7;i++){g.fillStyle=i%2?'#39435a':'#4c5872';g.fillRect(86+i*13,68,7,60);}g.restore();P.glow(128,104,70,mood==='angry'||mood==='normal'?'#ff3a1a':'#ff9a2a',.75);
 g.fillStyle=mood==='sad'||mood==='ko'?'#6a2a14':mood==='win'?'#ffd23f':'#ff6a2a';g.beginPath();g.roundRect(82,96,92,14,7);g.fill();g.fillStyle='#fff6d8';g.beginPath();g.ellipse(mood==='think'?150:mood==='silly'?100:128,103,11,6,0,0,7);g.fill();
 P.vol([[90,152],[166,152],[158,200],[98,200]],D,{x:104,y:156,r:70,w:4});g.strokeStyle='#8a94a8';g.lineWidth=5;for(let i=0;i<5;i++){g.beginPath();g.moveTo(104+i*12,160);g.lineTo(106+i*11,192);g.stroke();}
 g.fillStyle='#10141e';g.font='900 20px sans-serif';g.textAlign='center';g.fillText('209',128,56);});}
function toonHead(id,mood='normal'){const k=id+':'+mood;if(!made.has(k))made.set(k,id==='ed-209'?droid(mood):art().head(id,mood));return made.get(k);}
const TOON_FACTS=id=>id==='ed-209'?{face:{x:.234,y:.258,w:.53,h:.5},head:{x:.1,y:.15,w:.8,h:.72},look:0,conf:.5,found:true,aspect:1}:{face:{x:.27,y:.366,w:.46,h:.4375},head:{x:.2,y:.12,w:.6,h:.7},look:0,conf:.5,found:true,aspect:1};
Object.assign(exports,{TOON_FACTS,hasToon,toonHead});
