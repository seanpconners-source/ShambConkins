// A ballpark in WebGL 2: the sky, the ground (grass, dirt, chalk and the bases are worked out per pixel, so they stay crisp at any zoom), the stands with
// thousands of fans who stand up and cheer, the outfield wall, the scoreboard, light towers and whatever is behind the fence. z is up, feet.
// createPark(canvas, park) -> {draw(cam,{t,cheer,flash}), score(canvas), project(x,y,z), dispose()} or null without WebGL 2. Parks: src/data/ballParks.js.
const {perspective,lookAt}=require('src/engines/trun/render.js');
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;};
const {wallAt}=require('src/data/ballParks.js');
const pic=n=>{try{return require('src/data/baseballSprites.js').picture(n);}catch{return null;}};
const TIME={day:{top:[.16,.42,.86],low:[.72,.87,1],sun:[1,.98,.9],amb:.98,cloud:.85,haze:[.74,.86,.96],dir:[.35,.5,.8]},
 gold:{top:[.2,.38,.76],low:[1,.82,.56],sun:[1,.9,.68],amb:.94,cloud:.75,haze:[.95,.82,.62],dir:[-.75,.3,.42]},
 dusk:{top:[.14,.16,.44],low:[1,.56,.36],sun:[1,.82,.7],amb:.86,cloud:.7,haze:[.8,.52,.5],dir:[-.6,.75,.16]},
 night:{top:[.012,.02,.07],low:[.09,.12,.26],sun:[.96,.99,1],amb:.95,cloud:.16,haze:[.07,.09,.18],dir:[0,.3,.9]}};
const HEAD=`#version 300 es
precision highp float;precision highp int;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
`;
const VS=`#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec4 aU;uniform mat4 uM;out vec3 vP;out vec4 vU;void main(){vP=aP;vU=aU;gl_Position=uM*vec4(aP,1.);}`;
const SKYV=`#version 300 es
precision highp float;out vec2 vN;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vN=p;gl_Position=vec4(p,.99999,1.);}`;
const SKYF=HEAD+`in vec2 vN;out vec4 o;uniform vec3 uR,uUp,uF;uniform vec2 uT;uniform vec3 uTop,uLow,uHaze,uSd,uSun;uniform float uTime,uCloud;uniform int uBack;uniform sampler2D uN;
void main(){vec3 d=normalize(uF+uR*vN.x*uT.x+uUp*vN.y*uT.y);float h=clamp(d.z,0.,1.);vec3 c=mix(uLow,uTop,pow(h,.55));
 float s=max(0.,dot(d,normalize(uSd)));if(uCloud>.3)c+=uSun*(pow(s,90.)*.9+pow(s,8.)*.2);else{c+=vec3(1.,.97,.86)*smoothstep(.9994,.9997,dot(d,normalize(vec3(-.32,.8,.4))))*.9;vec2 g=floor(d.xz*vec2(260.,260.)/max(.2,d.y));c+=step(.9972,h1(g))*h*(.6+.4*sin(uTime*3.+g.x));}
 if(d.z>.01){vec2 p=d.xy/(d.z+.12)*.11+vec2(uTime*.0012,0.);float n=texture(uN,p).b*.55+texture(uN,p*2.7).b*.3+texture(uN,p*7.1).g*.15;float k=smoothstep(.5,.72,n)*uCloud*smoothstep(.01,.16,d.z);c=mix(c,mix(uSun*1.02,uHaze,.25+.35*smoothstep(.55,.8,n)),k*.85);}
 c=mix(uHaze,c,smoothstep(0.,.16,abs(d.z)));o=vec4(c,1.);}`;
const GRF=HEAD+`in vec3 vP;in vec4 vU;out vec4 o;uniform vec3 uE,uSun,uHaze;uniform float uAmb,uNight,uTime,uShade;uniform vec4 uBox;uniform int uMow;uniform sampler2D uN,uW;
float wr(float th){float f=(th/6.2831853+.5)*512.;int i=int(floor(f));float a=texelFetch(uW,ivec2(i&511,0),0).r,b=texelFetch(uW,ivec2((i+1)&511,0),0).r;return mix(a,b,fract(f));}
float bx(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;return max(d.x,d.y);}
void main(){vec2 p=vP.xy;float r=length(p),dist=length(vP-uE),px=max(length(dFdx(p)),length(dFdy(p))),th=atan(p.x,p.y),a=(p.x+p.y)*.70711,b=(p.y-p.x)*.70711;
 vec3 n1=texture(uN,p*.021).rgb,n2=texture(uN,p*.19).rgb,n3=texture(uN,p*1.1).rgb;float e=(n2.g-.5)*1.1;
 float mound=length(p-vec2(0.,59.)),home=length(p-vec2(0.,.5));
 float ig=max(max(4.2-a,4.2-b),max(a-85.5,b-85.5));ig=max(ig,12.5-length(vec2(a-90.,b)));ig=max(ig,12.5-length(vec2(a,b-90.)));ig=max(ig,12.5-length(vec2(a-90.,b-90.)));
 float skin=max(max(length(p-vec2(0.,60.5))-95.,-a-4.),-b-4.),W=wr(th),tr=W-r;
 float dirt=max(skin,-ig);dirt=min(dirt,home-13.);dirt=min(dirt,mound-9.2);dirt=min(dirt,max(tr-15.,-1000.));dirt+=e;
 float aa=clamp(px*.8,.12,4.),D=1.-smoothstep(-aa,aa,dirt);
 // grass: mown bands that catch the light, clumps, blades up close
 float m;if(uMow==0)m=sign(sin(a*.2244))*sign(sin(b*.2244))*.5+.5;else if(uMow==1)m=sign(sin(p.x*.19))*.5+.5;else if(uMow==2)m=sign(sin((r)*.16))*.5+.5;else m=smoothstep(.42,.6,n1.b);
 float soft=clamp(1.-px*.09,0.,1.);m=mix(.5,m,.25+.75*soft);vec3 g=mix(vec3(.17,.40,.10),vec3(.27,.53,.15),m);g*=.86+.3*n1.b+.16*(n2.r-.5);
 g*=mix(1.,.62+.76*n3.r,clamp(1.-px*3.2,0.,1.)*.8);if(uMow==3)g=mix(g,vec3(.52,.44,.2),smoothstep(.55,.75,n1.g)*.55);
 vec3 dc=mix(vec3(.60,.35,.18),vec3(.72,.46,.26),n1.b);dc*=.9+.2*n2.r;dc*=mix(1.,.74+.52*n3.g,clamp(1.-px*3.,0.,1.));dc*=1.-.1*smoothstep(3.,1.,mound)-.07*smoothstep(13.,0.,home);
 float rub=1.-smoothstep(9.2,4.,mound);dc=mix(dc*1.08,dc,rub);vec3 c=mix(g,dc,D);
 c*=1.-.22*exp(-pow(dirt/(.5+px),2.))*(1.-D);
 // chalk, plate, rubber, bases
 float lw=max(.17,px*.55),ch=0.,fade=1./(1.+px*.8);float fl=min(max(abs(b)-lw,-a+4.6),max(abs(a)-lw,-b+4.6));fl=max(fl,r-W);ch=1.-smoothstep(0.,aa*.6+.06,fl);
 for(int i=0;i<2;i++){float s=i==0?-1.:1.;float q=bx(p,vec2(s*3.35,.2),vec2(2.05,3.1));ch=max(ch,1.-smoothstep(.12+px*.3,.2+px*.7,abs(q)));}
 ch=max(ch,(1.-smoothstep(.12+px*.3,.2+px*.7,abs(bx(p,vec2(0.,-6.2),vec2(2.2,2.7)))))*step(p.y,-3.4));
 c=mix(c,vec3(.95,.94,.9),clamp(ch,0.,1.)*(.62+.38*n2.g)*mix(1.,.8,fade*0.));
 float pl=max(max(abs(p.x)-.86,p.y-.86),-(p.y+.86)+max(0.,abs(p.x))*1.);pl=max(pl,abs(p.x)-(.86+p.y+.0)-.0);c=mix(c,vec3(.98),1.-smoothstep(-.02,.06+px,pl));
 float ru=bx(p,vec2(0.,60.5),vec2(1.3,.36));c=mix(c,vec3(.97),1.-smoothstep(0.,.05+px,ru));
 vec2 ab=vec2(a,b);float bs=min(bx(ab,vec2(89.,1.2),vec2(1.15)),min(bx(ab,vec2(1.2,89.),vec2(1.15)),bx(ab,vec2(90.,90.),vec2(1.15))));c*=1.-.35*(1.-smoothstep(0.,1.4,bs));c=mix(c,vec3(1.),1.-smoothstep(0.,.08+px,bs));
 // light
 vec3 L=uSun*uAmb;if(uNight>.5){L*=1.02-.30*smoothstep(170.,430.,length(p-vec2(0.,150.)));L*=.97+.05*sin(th*8.)*smoothstep(60.,200.,r);}
 if(uShade>0.){float s=smoothstep(-6.,6.,dot(p,normalize(vec2(1.,-.62)))+uShade+n1.g*6.);L*=mix(vec3(.55,.6,.76),vec3(1.),s);}
 else if(uNight<.5){float cl=texture(uN,p*.0011+uTime*.0016).b;L*=mix(.8,1.,smoothstep(.62,.48,cl));}
 c*=L;c*=1.-.42*smoothstep(9.,0.,tr);if(r>W)c=mix(vec3(.12,.24,.09)*L,uHaze*.9,smoothstep(200.,900.,r-W));c=mix(c,uHaze,(1.-exp(-dist*.00055))*(uNight>.5?.35:.6));o=vec4(pow(c,vec3(.92)),1.);}`;
// the built things. aU = (u along, v up, what, light)
const STF=HEAD+`in vec3 vP;in vec4 vU;out vec4 o;uniform vec3 uE,uSun,uHaze,uTeam;uniform float uAmb,uNight,uTime,uCheer,uFlash,uFill;uniform sampler2D uA,uB,uN;
vec3 fan(vec2 u){vec2 q=vec2(u.x/1.9,u.y/2.75),ce=floor(q),f=fract(q);float px=max(fwidth(q.x),fwidth(q.y));float h=h1(ce+.5),h2=h1(ce+7.7),h3=h1(ce*1.7+3.1);bool in_=h<uFill;
 vec3 seat=vec3(.10,.17,.30)*(.8+.3*f.y);float up=smoothstep(h2*.9,h2*.9+.12,uCheer),t=uTime*(6.+h3*3.)+h*30.;float hop=up*(.10+.10*abs(sin(t)))+.015*sin(uTime*1.3+h*20.);
 vec3 sh=h2<.30?uTeam:h2<.5?vec3(.92):h2<.62?vec3(.12,.14,.2):h2<.74?vec3(.95,.72,.16):h2<.84?vec3(.2,.55,.85):h2<.93?vec3(.35,.62,.3):vec3(.85,.4,.6);vec3 sk=h3<.5?vec3(.93,.74,.58):h3<.78?vec3(.72,.5,.35):vec3(.42,.27,.18);
 vec2 g=f-vec2(.5+.08*(h3-.5),hop);vec3 c=seat;float A=max(.03,px*.7);
 if(in_){float bo=max(abs(g.x)-.33,abs(g.y-.24)-.3);c=mix(c,sh*(.82+.3*g.y),1.-smoothstep(-A,A,bo));float ar=max(abs(abs(g.x)-.36-.05*sin(t))-.055,abs(g.y-.68)-.26);c=mix(c,sk*.95,(1.-smoothstep(-A,A,ar))*up);
  float he=length((g-vec2(0.,.69))*vec2(1.,.92))-.165;c=mix(c,sk,1.-smoothstep(-A,A,he));float ha=max(length((g-vec2(0.,.73))*vec2(1.,.95))-.18,.71-g.y);c=mix(c,h<.35?uTeam*.8:h<.6?vec3(.16,.1,.07):vec3(.4,.26,.12),1.-smoothstep(-A,A,ha));}
 vec3 far=mix(seat,mix(sh,sk,.4),in_?.8:0.);vec2 cc=floor(q*.25);far=mix(far,vec3(.42,.36,.36)*(.75+.5*h1(cc)),clamp(px*.55-.35,0.,.8));c=mix(c,far,smoothstep(.35,.9,px));
 if(uFlash>0.&&in_&&h1(ce+floor(uTime*7.+h*9.))>1.-.004*uFlash)c=vec3(3.);return c;}
void main(){float k=floor(vU.z+.5);vec3 c;float a=1.,li=vU.w;bool lit=false;vec3 n=texture(uN,vec2(vU.x,vP.z)*.03).rgb;
 if(k<.5)c=vec3(.42,.44,.5)*(.85+.3*n.r);else if(k<1.5)c=fan(vU.xy);else if(k<2.5){vec4 t=texture(uA,vU.xy);if(t.a<.35)discard;c=t.rgb;}
 else if(k<3.5){c=uNight>.5?vec3(2.2,2.2,2.):vec3(.86,.9,.94);lit=true;}else if(k<4.5){c=texture(uB,vU.xy).rgb*1.12;lit=true;}else if(k<5.5)c=vec3(.16,.2,.28)*(.8+.4*n.r);else if(k<6.5){c=vec3(.98,.82,.1);}
 else if(k<7.5)c=uTeam*(.8+.3*n.r);else if(k<8.5){float s=fract(vU.x*.22);c=vec3(.62,.63,.66)*(s<.08?.6:1.);}else c=vec3(.10,.26,.14)*(.8+.4*n.r);
 float dist=length(vP-uE);if(!lit){vec3 L=uSun*uAmb*li;if(uNight>.5)L*=k<1.5&&k>.5?.62+.2*uCheer:.86;c*=L;}c=mix(c,uHaze,(1.-exp(-dist*.0006))*(uNight>.5?.3:.55)*(lit?.4:1.));o=vec4(pow(c,vec3(.92)),1.);}`;
// ---- the picture sheet: walls, corn, trees, houses, towers (2048 x 1024)
const AT={wall:[0,0,2048,128],corn:[0,128,512,256],tree:[512,128,256,256],tree2:[768,128,256,256],house:[1024,128,384,256],house2:[1408,128,384,256],tower:[1792,128,256,384],city:[0,640,2048,256],barn:[0,384,512,256],roofs:[512,384,1024,256],bleach:[1536,512,256,128]};
function atlas(park,id){const c=document.createElement('canvas');c.width=2048;c.height=1024;const g=c.getContext('2d'),R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77),F='"SC Bangers",Impact,"Arial Black",sans-serif';
 const box=(n,f)=>{const [x,y,w,h]=AT[n];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(w,h);g.restore();};
 box('wall',(w,h)=>{const own=pic(`park-${id}-wall`);if(own){g.drawImage(own,0,0,w,h);return;}
  if(park.wall==='ivy'){g.fillStyle='#7a3420';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8)for(let x=(y/8%2)*10;x<w;x+=20){g.fillStyle=`rgb(${120+R()*40},${52+R()*20},${34+R()*14})`;g.fillRect(x+1,y+1,18,6);}for(let i=0;i<9000;i++){const x=R()*w,y=18+Math.pow(R(),.8)*(h-18)+Math.sin(x*.02)*12;g.fillStyle=['#1c5a20','#2a7a2c','#3c9438','#184a1c','#56a848'][Math.floor(R()*5)];g.beginPath();g.ellipse(x,y,4+R()*4,3+R()*3,R()*3,0,7);g.fill();}}
  else if(park.wall==='wood'){for(let x=0;x<w;x+=26){const v=100+R()*46;g.fillStyle=`rgb(${v+30},${v},${v*.72})`;g.fillRect(x,6+R()*10,25,h);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+24,8,2,h);for(let k=0;k<3;k++){g.fillStyle='rgba(60,36,16,.35)';g.fillRect(x+4+R()*16,20+R()*80,2,20+R()*30);}}g.fillStyle='rgba(50,30,14,.6)';g.fillRect(0,34,w,8);g.fillRect(0,92,w,8);}
  else{g.fillStyle='#12502c';g.fillRect(0,0,w,h);const A=park.wall==='ads2'?['DUFF','KRUSTY BURGER','NUKE’M','BUZZ COLA','KWIK-E-MART','DONUTS','LASER TAG','STEAMED HAMS']:['HARRY’S','WILD THING','JOBU RUM','DORN HOMES','FIGHT MILK','PIZZA PLANET','BRAWNDO','POLK HIGH'],C=[['#e8dcb0','#3a2410'],['#a8181c','#ffd23a'],['#e0a81c','#3a1404'],['#14285c','#fff'],['#f4f4f4','#14822e'],['#d42a1a','#ffe23a'],['#2ac04a','#fff'],['#1a1c24','#ffcf3a']],n=A.length,bw=w/n;
   A.forEach((t,i)=>{const [bg,fg]=C[i%C.length];g.fillStyle=bg;g.fillRect(i*bw+8,14,bw-16,h-26);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=4;g.strokeRect(i*bw+12,18,bw-24,h-34);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let s=78;do{g.font=`400 ${s}px ${F}`;s-=4;}while(g.measureText(t).width>bw-44&&s>20);g.fillText(t,(i+.5)*bw,h*.52);});}
  g.fillStyle=park.wall==='wood'?'rgba(0,0,0,0)':'#f4c81c';g.fillRect(0,0,w,7);const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'rgba(255,255,255,.08)');s.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=s;g.globalCompositeOperation='source-atop';g.fillRect(0,0,w,h);});
 box('corn',(w,h)=>{for(let i=0;i<120;i++){const x=R()*w,top=8+R()*70,G=['#5a8a24','#74a834','#46701c','#8cbc48'][i%4];g.strokeStyle=G;g.lineWidth=5;g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x+6,h*.5,x+(R()-.5)*12,top);g.stroke();for(let k=0;k<6;k++){const y=top+18+k*32+R()*12,s=k%2?1:-1;g.fillStyle=G;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*24,y-26,x+s*44,y+12);g.quadraticCurveTo(x+s*20,y-10,x,y+9);g.fill();}g.fillStyle='#d8b860';g.fillRect(x-3,top-8,5,16);if(i%3===0){g.fillStyle='#f0c840';g.beginPath();g.ellipse(x+7,h*.45+R()*40,6,15,.2,0,7);g.fill();}}const s=g.createLinearGradient(0,h*.35,0,h);s.addColorStop(0,'rgba(0,0,0,0)');s.addColorStop(1,'rgba(4,16,2,.85)');g.globalCompositeOperation='source-atop';g.fillStyle=s;g.fillRect(0,0,w,h);});
 const tree=(w,h,C)=>{g.fillStyle='#4a3018';g.fillRect(w/2-12,h*.6,24,h*.4);for(let i=0;i<360;i++){const a=R()*7,r=Math.sqrt(R())*w*.42,x=w/2+Math.cos(a)*r,y=h*.42+Math.sin(a)*r*.82,l=(h*.42-y)/h+.5+(w/2-x)/w*.4;g.fillStyle=C[Math.max(0,Math.min(3,Math.floor(l*4+R()-.5)))];g.beginPath();g.ellipse(x,y,16+R()*10,12+R()*8,R()*3,0,7);g.fill();}};
 box('tree',(w,h)=>tree(w,h,['#173c16','#22561e','#357a2a','#58a23c']));box('tree2',(w,h)=>tree(w,h,['#2a3c12','#4a5e1a','#7a8a28','#b0b040']));
 const house=(w,h,a,b,d)=>{g.fillStyle=a;g.fillRect(40,100,w-80,h-100);g.fillStyle='rgba(0,0,0,.12)';for(let y=104;y<h;y+=9)g.fillRect(40,y,w-80,2);g.fillStyle=b;g.beginPath();g.moveTo(16,106);g.lineTo(w/2,12);g.lineTo(w-16,106);g.fill();g.fillStyle='rgba(0,0,0,.25)';g.fillRect(16,100,w-32,7);for(const x of [74,150,w-190,w-114])for(const y of [126,196]){g.fillStyle='#f4f4ee';g.fillRect(x-4,y-4,46,42);g.fillStyle=d;g.fillRect(x,y,38,34);g.fillStyle='#f4f4ee';g.fillRect(x+17,y,4,34);}g.fillStyle='#7a2418';g.fillRect(w-96,20,26,56);};
 box('house',(w,h)=>house(w,h,'#d8c8a0','#6a4034','#9ac8e0'));box('house2',(w,h)=>house(w,h,'#9ab4bc','#3c4450','#ffe6a0'));
 box('tower',(w,h)=>{const s=g.createLinearGradient(30,0,w-30,0);s.addColorStop(0,'#c8c4bc');s.addColorStop(.35,'#f0ece2');s.addColorStop(1,'#8a8680');g.fillStyle=s;g.beginPath();g.moveTo(16,h);g.quadraticCurveTo(76,h*.5,58,70);g.lineTo(w-58,70);g.quadraticCurveTo(w-76,h*.5,w-16,h);g.fill();g.fillStyle='#5a5650';g.beginPath();g.ellipse(w/2,70,w/2-58,12,0,0,7);g.fill();for(let i=0;i<16;i++){g.fillStyle=`rgba(255,255,255,${.35-i*.012})`;g.beginPath();g.arc(w/2+(R()-.5)*70,60-R()*44,18+R()*18,0,7);g.fill();}});
 box('city',(w,h)=>{const own=pic(`park-${id}-back`);if(own){g.drawImage(own,0,0,w,h);return;}let x=0;while(x<w){const bw=46+R()*78,bh=60+Math.pow(R(),1.6)*180,v=park.time==='night'?18+R()*14:90+R()*50;g.fillStyle=`rgb(${v},${v*1.1},${v*1.5})`;g.fillRect(x,h-bh,bw,bh);for(let yy=h-bh+8;yy<h-6;yy+=11)for(let xx=x+6;xx<x+bw-8;xx+=11)if(R()<(park.time==='night'?.42:.3)){g.fillStyle=park.time==='night'?(R()<.8?'#ffdf90':'#bfe0ff'):'rgba(20,30,50,.4)';g.fillRect(xx,yy,5,6);}if(R()<.2){g.fillStyle='#ff4030';g.fillRect(x+bw/2-1,h-bh-16,3,16);}x+=bw+R()*10-4;}});
 box('barn',(w,h)=>{g.fillStyle='#8a1c14';g.beginPath();g.moveTo(60,h);g.lineTo(60,120);g.lineTo(110,54);g.lineTo(180,20);g.lineTo(250,54);g.lineTo(300,120);g.lineTo(300,h);g.fill();g.fillStyle='#f0e8dc';g.fillRect(140,150,80,h-150);g.fillStyle='#6a1410';g.fillRect(146,156,68,h-156);g.strokeStyle='#f0e8dc';g.lineWidth=5;g.beginPath();g.moveTo(146,156);g.lineTo(214,h);g.moveTo(214,156);g.lineTo(146,h);g.stroke();g.fillStyle='#c0c4c8';g.fillRect(340,40,70,h-40);g.beginPath();g.arc(375,40,35,Math.PI,0);g.fill();g.fillStyle='rgba(0,0,0,.18)';for(let y=60;y<h;y+=16)g.fillRect(340,y,70,3);});
 box('roofs',(w,h)=>{let x=0;while(x<w){const bw=110+R()*60,bh=140+R()*70,v=R();g.fillStyle=v<.4?'#8a4430':v<.7?'#a88460':'#6a5a5a';g.fillRect(x,h-bh,bw-4,bh);g.fillStyle='#e8e0d0';g.fillRect(x,h-bh,bw-4,8);for(let yy=h-bh+24;yy<h-20;yy+=40)for(let xx=x+14;xx<x+bw-34;xx+=36){g.fillStyle='#24303c';g.fillRect(xx,yy,20,26);g.fillStyle='#e8e0d0';g.fillRect(xx-2,yy+26,24,3);}for(let k=0;k<Math.floor(bw/9);k++){g.fillStyle=['#d43a2a','#fff','#2a5ac8','#e8b83a'][Math.floor(R()*4)];g.fillRect(x+4+k*9,h-bh-12-R()*4,6,9);g.fillStyle='#e0b48c';g.beginPath();g.arc(x+7+k*9,h-bh-15,3.4,0,7);g.fill();}x+=bw;}});
 return c;}
function createPark(canvas,park,id,opt={}){const gl=canvas.getContext('webgl2',{antialias:opt.aa!==false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
 const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error('park shader: '+gl.getShaderInfoLog(o));return o;},prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('park link: '+gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const q=gl.getActiveUniform(p,i).name;u[q]=gl.getUniformLocation(p,q);}return {p,u};};
 const SK=prog(SKYV,SKYF),GR=prog(VS,GRF),ST=prog(VS,STF),TT=TIME[park.time],night=park.time==='night';
 const tex=(src,{w,h,data,rep=false,mip=true,ifmt,fmt,ty,near}={})=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(data)gl.texImage2D(gl.TEXTURE_2D,0,ifmt||gl.RGBA,w,h,0,fmt||gl.RGBA,ty||gl.UNSIGNED_BYTE,data);else{gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);}const q=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,q);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,q);if(near){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);}else{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);}return t;};
 // noise: r grain, g clumps, b clouds (tileable value noise)
 const N=256,nd=new Uint8Array(N*N*4);{const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242),lat=n=>Array.from({length:n*n},R),oct=(L,n,x,y)=>{const fx=x/N*n,fy=y/N*n,ix=Math.floor(fx),iy=Math.floor(fy),u=fx-ix,v=fy-iy,U=u*u*(3-2*u),V=v*v*(3-2*v),g=(a,b)=>L[(b%n)*n+a%n];return (g(ix,iy)*(1-U)+g(ix+1,iy)*U)*(1-V)+(g(ix,iy+1)*(1-U)+g(ix+1,iy+1)*U)*V;};
  const A=lat(4),B=lat(8),C=lat(16),D=lat(32),E=lat(64),F=lat(128);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;nd[i]=255*(.45*R()+.55*oct(F,128,x,y));nd[i+1]=255*(.35*oct(C,16,x,y)+.35*oct(D,32,x,y)+.3*oct(E,64,x,y));nd[i+2]=255*(.4*oct(A,4,x,y)+.3*oct(B,8,x,y)+.2*oct(C,16,x,y)+.1*oct(D,32,x,y));nd[i+3]=255;}}
 const tN=tex(null,{w:N,h:N,data:nd,rep:true}),W=new Float32Array(512);for(let i=0;i<512;i++)W[i]=wallAt(park,(i/512-.5)*2*Math.PI);
 const tW=tex(null,{w:512,h:1,data:W,ifmt:gl.R32F,fmt:gl.RED,ty:gl.FLOAT,near:true}),tA=tex(atlas(park,id)),scv=document.createElement('canvas');scv.width=1024;scv.height=512;const tB=tex(scv);
 // ---- the mesh
 const V=[],quad=(a,b,c,d,ua,ub,uc,ud,k,l)=>{for(const [p,u] of [[a,ua],[b,ub],[c,uc],[a,ua],[c,uc],[d,ud]])V.push(p[0],p[1],p[2],u[0],u[1],k,l);};
 const uvq=(n,x0=0,x1=1)=>{const [x,y,w,h]=AT[n],a=(x+w*x0+2)/2048,b=(x+w*x1-2)/2048,t=1-(y+(n==='wall'?1:5))/1024,m=1-(y+h-2)/1024;return [[a,m],[b,m],[b,t],[a,t]];};
 const at=(th,o,z)=>{const r=wallAt(park,th)+o;return [Math.sin(th)*r,Math.cos(th)*r,z];},Q=Math.PI/4,H=park.wallH;
 const board=(x,y,z,w,h,n,l=1,yaw=null)=>{const d=yaw==null?Math.hypot(x,y)||1:1,rx=yaw==null?y/d:Math.cos(yaw),ry=yaw==null?-x/d:Math.sin(yaw),u=uvq(n);quad([x-rx*w/2,y-ry*w/2,z],[x+rx*w/2,y+ry*w/2,z],[x+rx*w/2,y+ry*w/2,z+h],[x-rx*w/2,y-ry*w/2,z+h],...u,2,l);};
 const n=168,cityOut=park.back==='city'||park.back==='rooftops';let arc=0;for(let i=0;i<n;i++){const t0=-Math.PI+i/n*2*Math.PI,t1=-Math.PI+(i+1)/n*2*Math.PI,m=(t0+t1)/2,fair=Math.abs(m)<Q,p0=at(t0,0,0),p1=at(t1,0,0),len=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),a0=arc,a1=arc+=len;
  const wh=fair?H:Math.abs(m)<Q*1.35?H*.7:4,lp=.82+.18*Math.cos(m*2+.6);
  if(fair&&park.wall==='corn'){for(let r=0;r<4;r++){const o=r*9,z=(r===0?9.5:10+r*.8),s=(i%4)/4;quad(at(t0,o,0),at(t1,o,0),at(t1,o,z),at(t0,o,z),...uvq('corn',(s+r*.13)%.75,(s+r*.13)%.75+.25),2,1-.05*r);}}
  else if(fair){const s=(m+Q)/(2*Q),d=1/(n/4);quad(at(t0,0,0),at(t1,0,0),at(t1,0,wh),at(t0,0,wh),...uvq('wall',Math.max(0,s-d/2),Math.min(1,s+d/2)),2,1);}
  else quad(at(t0,0,0),at(t1,0,0),at(t1,0,wh),at(t0,0,wh),[a0,0],[a1,0],[a1,wh],[a0,wh],9,.9*lp);
  const deck=(o0,z0,o1,z1,k,l)=>{const w=Math.hypot(o1-o0,z1-z0);quad(at(t0,o0,z0),at(t1,o0,z0),at(t1,o1,z1),at(t0,o1,z1),[a0,z0*3],[a1,z0*3],[a1,z0*3+w],[a0,z0*3+w],k,l);};
  if(fair){if(park.out==='bleachers'){const eye=Math.abs(m)<.11;deck(1,wh,58,wh+34,eye?9:1,.96*lp);deck(58,wh+34,58,wh+42,7,lp);}
   else if(park.back!=='farm'&&park.back!=='houses'&&Math.abs(m)>.3)deck(4,wh,30,wh+15,1,.96*lp);}
  else if(park.decks===0){if(Math.abs(m)>Q*1.12&&Math.abs(m)<Q*3.2){deck(5,2,26,15,1,.95*lp);deck(26,0,26,17,0,.7);}}
  else{deck(1,wh,60,wh+31,1,.97*lp);deck(60,wh+31,60,wh+40,7,.95*lp);if(park.decks>1){deck(48,wh+40,96,wh+78,1,.9*lp);deck(96,wh+78,96,wh+94,5,.8);deck(96,wh+94,52,wh+100,5,1.1);}}}
 // foul poles, light towers, the scoreboard, dugouts, what is out there
 const bar=(x,y,w,z0,z1,k,l)=>{quad([x-w,y,z0],[x+w,y,z0],[x+w,y,z1],[x-w,y,z1],[0,0],[1,0],[1,1],[0,1],k,l);quad([x,y-w,z0],[x,y+w,z0],[x,y+w,z1],[x,y-w,z1],[0,0],[1,0],[1,1],[0,1],k,l*.85);};
 for(const s of [-1,1]){const p=at(Q*s,0,0);bar(p[0],p[1],.5,0,H+34,6,1.1);}
 const lamps=[];if(park.decks||night)for(const th of [-.95,-.5,.5,.95,-1.9,1.9]){const p=at(th,park.decks>1&&Math.abs(th)>Q?80:70,0),z=night?142:128,d=Math.hypot(p[0],p[1]),rx=p[1]/d,ry=-p[0]/d;bar(p[0],p[1],1.6,20,z-14,0,.8);const w=21;quad([p[0]-rx*w,p[1]-ry*w,z-14],[p[0]+rx*w,p[1]+ry*w,z-14],[p[0]+rx*w,p[1]+ry*w,z+12],[p[0]-rx*w,p[1]-ry*w,z+12],[0,0],[1,0],[1,1],[0,1],5,.8);
  for(let r=0;r<3;r++)for(let q=0;q<6;q++){const o=(q-2.5)*6.6,zz=z-8+r*8,k=2.4,ix=-p[0]/d*.6,iy=-p[1]/d*.6;quad([p[0]+rx*(o-k)+ix,p[1]+ry*(o-k)+iy,zz-k],[p[0]+rx*(o+k)+ix,p[1]+ry*(o+k)+iy,zz-k],[p[0]+rx*(o+k)+ix,p[1]+ry*(o+k)+iy,zz+k],[p[0]+rx*(o-k)+ix,p[1]+ry*(o-k)+iy,zz+k],[0,0],[1,0],[1,1],[0,1],3,1);}lamps.push([p[0],p[1],z]);}
 {const th=park.decks?-.02:.3,p=at(th,park.out==='bleachers'?60:park.wall==='corn'?46:16,0),z=park.out==='bleachers'?H+42:park.decks?18:14,w=park.decks>1?74:46,h=w*.5,d=Math.hypot(p[0],p[1]),rx=p[1]/d,ry=-p[0]/d,P=(o,zz,b=0)=>[p[0]+rx*o+p[0]/d*b,p[1]+ry*o+p[1]/d*b,zz];quad(P(-w-3,z-3,.6),P(w+3,z-3,.6),P(w+3,z+h+w*.0+w*.52,.6),P(-w-3,z+h+w*.52,.6),[0,0],[1,0],[1,1],[0,1],5,.7);quad(P(-w,z),P(w,z),P(w,z+w),P(-w,z+w),[0,0],[1,0],[1,1],[0,1],4,1);for(const o of [-w*.7,w*.7])bar(...P(o,0,1).slice(0,2),1.5,0,z,0,.7);}
 for(const s of [-1,1]){const a=s*52,b=26,c=s*86,d=60,o=s*9;quad([a+o,b-9,0],[c+o,d-9,0],[c+o,d-9,5.6],[a+o,b-9,5.6],[0,0],[40,0],[40,6],[0,6],5,.45);quad([a,b,6.4],[c,d,6.4],[c+o,d-9,6.8],[a+o,b-9,6.8],[0,0],[1,0],[1,1],[0,1],7,1.05);quad([a,b,5.4],[c,d,5.4],[c,d,6.4],[a,b,6.4],[0,0],[1,0],[1,1],[0,1],7,.8);}
 const rr=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(31),own=null;void own;
 const backPic=!!pic(`park-${id}-back`);if(backPic){const r=640,a0=1.45,m=28;for(let i=0;i<m;i++){const t0=-a0+i/m*2*a0,t1=-a0+(i+1)/m*2*a0,hh=r*2*a0/8;quad([Math.sin(t0)*r,Math.cos(t0)*r,-4],[Math.sin(t1)*r,Math.cos(t1)*r,-4],[Math.sin(t1)*r,Math.cos(t1)*r,hh],[Math.sin(t0)*r,Math.cos(t0)*r,hh],...uvq('city',i/m,(i+1)/m),2,1);}}
 if(backPic);else if(cityOut){for(let i=0;i<9;i++){const th=(i-4)*.36,r=park.back==='rooftops'?wallAt(park,Math.max(-Q,Math.min(Q,th)))+135:900,w=r*.372;if(park.back==='rooftops'){if(Math.abs(th)<1.1)board(Math.sin(th)*r,Math.cos(th)*r,4,w,w*.27,'roofs',.98);}board(Math.sin(th)*1100,Math.cos(th)*1100,park.back==='rooftops'?30:26,420,150,'city',night?1.5:.95);}}
 if(!backPic&&park.back==='plant'){for(const [th,w] of [[-.42,180],[-.2,150],[.34,200]])board(Math.sin(th)*720,Math.cos(th)*720,0,w,w*1.5,'tower',1);for(let i=0;i<40;i++){const th=(i/39-.5)*2.6,r=500+rr()*60;board(Math.sin(th)*r,Math.cos(th)*r,0,56,54,i%2?'tree':'tree2',.9);}}
 if(!backPic&&park.back==='farm'){board(-230,600,0,190,95,'barn',1);for(let i=0;i<60;i++){const th=(i/59-.5)*3.4,r=640+rr()*160;board(Math.sin(th)*r,Math.cos(th)*r,-3,70+rr()*30,56+rr()*20,'tree',.62);}for(let k=0;k<6;k++)for(let i=0;i<34;i++){const th=(i/33-.5)*2.7,r=wallAt(park,Math.max(-Q,Math.min(Q,th)))+44+k*30;board(Math.sin(th)*r,Math.cos(th)*r,0,56,12,'corn',.86-.05*k);}}
 if(!backPic&&park.back==='houses'){for(let i=0;i<13;i++){const th=(i/12-.5)*2.3,r=wallAt(park,Math.max(-Q,Math.min(Q,th)))+62;board(Math.sin(th)*r,Math.cos(th)*r,0,62,41,i%2?'house':'house2',1);}for(let i=0;i<34;i++){const th=(i/33-.5)*3.6,r=(Math.abs(th)<.9?wallAt(park,Math.max(-Q,Math.min(Q,th))):330)+(i%3?28:112)+rr()*14;board(Math.sin(th)*r,Math.cos(th)*r,0,46+rr()*18,44+rr()*20,i%4?'tree':'tree2',1);}}
 const mesh=(arr)=>{const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);return {vao,n:arr.length/7,b};};
 const mS=mesh(V),G=[];{const R=[0,30,90,200,480,1400];for(let i=0;i<48;i++)for(let k=0;k<R.length-1;k++){const a=i/48*2*Math.PI,b=(i+1)/48*2*Math.PI,P=(r,t)=>[Math.sin(t)*r,60+Math.cos(t)*r,r>900?-6:0];const q=[P(R[k],a),P(R[k],b),P(R[k+1],b),P(R[k+1],a)];for(const j of [0,1,2,0,2,3])G.push(...q[j],0,0,0,0);}}const mG=mesh(G);
 let M=null,w=1,h=1,team=[.78,.13,.18];const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
 const P={gl,lamps,park,time:TT,night,team(c){team=hx(c);},
  score(cv){gl.bindTexture(gl.TEXTURE_2D,tB);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);},
  size(W2,H2){W2=Math.max(2,Math.round(W2));H2=Math.max(2,Math.round(H2));if(canvas.width!==W2)canvas.width=W2;if(canvas.height!==H2)canvas.height=H2;w=W2;h=H2;},
  // cam: {e:[x,y,z], t:[x,y,z], fov (vertical, rad), sx, sy: shift of the picture's middle in screen fractions}
  view(cam,asp){const p=perspective(cam.fov,asp,.6,3200);p[8]=-(cam.sx||0)*2;p[9]=(cam.sy||0)*2;M=mul(p,lookAt(cam.e,cam.t,[0,0,1]));P.cam=cam;P.asp=asp;},
  project(x,y,z){const m=M,W3=m[3]*x+m[7]*y+m[11]*z+m[15];if(W3<=.05)return null;return [(m[0]*x+m[4]*y+m[8]*z+m[12])/W3*.5+.5,.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/W3*.5,1/Math.tan(P.cam.fov/2)*.5/W3,W3];},
  draw(o={}){const cam=P.cam,t=o.t||0;gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tN);gl.activeTexture(gl.TEXTURE1);
   let F=[cam.t[0]-cam.e[0],cam.t[1]-cam.e[1],cam.t[2]-cam.e[2]];const l=Math.hypot(...F);F=F.map(v=>v/l);let R=[F[1],-F[0],0];const rl=Math.hypot(R[0],R[1])||1;R=[R[0]/rl,R[1]/rl,0];const U=[R[1]*F[2],-R[0]*F[2],R[0]*F[1]-R[1]*F[0]],ty=Math.tan(cam.fov/2),tx=ty*P.asp;
   const F2=F.map((v,i)=>v-R[i]*tx*(cam.sx||0)*2*-1*-1+U[i]*ty*(cam.sy||0)*2*-1);
   gl.useProgram(SK.p);const s=SK.u;gl.uniform3fv(s.uR,R);gl.uniform3fv(s.uUp,U);gl.uniform3fv(s.uF,F2);gl.uniform2f(s.uT,tx,ty);gl.uniform3fv(s.uTop,TT.top);gl.uniform3fv(s.uLow,TT.low);gl.uniform3fv(s.uHaze,TT.haze);gl.uniform3fv(s.uSd,TT.dir);gl.uniform3fv(s.uSun,TT.sun);gl.uniform1f(s.uTime,t);gl.uniform1f(s.uCloud,TT.cloud);gl.uniform1i(s.uN,0);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);
   const com=q=>{gl.useProgram(q.p);const u=q.u;gl.uniformMatrix4fv(u.uM,false,M);gl.uniform3fv(u.uE,cam.e);gl.uniform3fv(u.uSun,TT.sun);gl.uniform3fv(u.uHaze,TT.haze);gl.uniform1f(u.uAmb,TT.amb);gl.uniform1f(u.uNight,night?1:0);gl.uniform1f(u.uTime,t);gl.uniform1i(u.uN,0);return u;};
   let u=com(ST);gl.bindTexture(gl.TEXTURE_2D,tA);gl.uniform1i(u.uA,1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tB);gl.uniform1i(u.uB,2);gl.uniform1f(u.uCheer,o.cheer||0);gl.uniform1f(u.uFlash,o.flash||0);gl.uniform1f(u.uFill,park.crowd);gl.uniform3fv(u.uTeam,team);gl.bindVertexArray(mS.vao);gl.drawArrays(gl.TRIANGLES,0,mS.n);
   u=com(GR);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tW);gl.uniform1i(u.uW,1);gl.uniform1i(u.uMow,{checker:0,stripes:1,lines:2,patchy:3}[park.mow]||0);gl.uniform1f(u.uShade,park.time==='gold'?64:park.time==='dusk'?130:0);gl.bindVertexArray(mG.vao);gl.drawArrays(gl.TRIANGLES,0,mG.n);},
  dispose(){try{for(const t of [tN,tW,tA,tB])gl.deleteTexture(t);gl.getExtension('WEBGL_lose_context')?.loseContext();}catch{}canvas.width=canvas.height=0;}};
 return P;}
Object.assign(exports,{createPark,TIME,AT});
