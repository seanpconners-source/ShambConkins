// Built-in wordmarks for every show, film, game and band (specs + styles in src/data/wordmarkSpecs.js, letter shapes in
// src/data/wordmarkFonts.js). wordmarkURL(name) = an SVG picture with real letter outlines, so it looks the same on every phone
// and never waits for the network. A name without a row gets a style picked from its letters.
const {STYLES,ROWS}=require("src/data/wordmarkSpecs.js");
const {FONTS}=require("src/data/wordmarkFonts.js");
const {slug,hash,escapeHTML}=require("src/utils.js");
const SPECS=new Map();{let style='film';for(const raw of ROWS.split('\n')){const line=raw.trim();if(!line)continue;if(line[0]==='@'){style=line.slice(1);continue;}
 const parts=line.split(';'),opts=parts.slice(1).filter(f=>/^[a-z0-9]+=/.test(f)),[name,colors='',lines='']=parts.filter((f,i)=>!i||!/^[a-z0-9]+=/.test(f)),spec={...STYLES[style],name,style};if(colors)spec.c=colors.split(',');if(lines)spec.lines=lines.split('/');
 for(const o of opts){const [k,v='']=o.split('=');spec[k]=k==='x'?v?[v,(spec.x||[0,4,5])[1],(spec.x||[0,4,5])[2]]:null:k==='c'?v.split(','):['sl','sp','arc','low','chrome','plain'].includes(k)?+v:v;}
 SPECS.set(slug(name),spec);}}
const AUTO=['block','heavy','film','comic','slab','steel','seventies','bebas','gold','action'];
// a pair like "Crank 2 / Fast & Furious" wears the first one's
const specOf=name=>SPECS.get(slug(name))||SPECS.get(slug(String(name).split(' / ')[0]))||{...STYLES[AUTO[hash(name)%AUTO.length]],name,style:'auto'};
// "The Something Long" -> [~THE, SOMETHING, LONG]: a leading article goes small, long names break near the middle
function autoLines(name){let words=String(name).replace(/ \/ .*/,'').split(' '),head=[];if(words.length>1&&/^(the|a|an)$/i.test(words[0])){head=['~'+words[0]];words=words.slice(1);}
 const len=words.join(' ').length;if(words.length<2||len<=11)return [...head,words.join(' ')];
 let best=1,gap=1e9;for(let i=1;i<words.length;i++){const g=Math.abs(words.slice(0,i).join(' ').length-words.slice(i).join(' ').length);if(g<gap){gap=g;best=i;}}
 return [...head,words.slice(0,best).join(' '),words.slice(best).join(' ')];}
const linesOf=s=>(s.lines||autoLines(s.name)).map(t=>{const small=t[0]==='~';t=small?t.slice(1):t;return {small,text:s.low?t:t.toUpperCase()};});
const cache=new Map();
const n1=v=>Math.round(v*10)/10;
// a letter's outline moved into the picture: scale k (y flipped), turned by `rot`, at (tx,ty). Baked in, so one gradient runs down the whole logo
function bake(path,k,tx,ty,rot){const co=Math.cos(rot)*k,si=Math.sin(rot)*k;let out='';
 for(const m of path.matchAll(/([Mhvlqcz])([^Mhvlqcz]*)/g)){const c=m[1],v=(m[2].match(/-?\d+/g)||[]).map(Number);if(c==='z'){out+='z';continue;}
  const pts=c==='h'?[v[0],0]:c==='v'?[0,v[0]]:v;let t='';for(let i=0;i<pts.length;i+=2){const x=pts[i],y=-pts[i+1];let a=x*co-y*si,b=x*si+y*co;if(c==='M'){a+=tx;b+=ty;}t+=(t?' ':'')+n1(a)+' '+n1(b);}
  out+=(c==='h'||c==='v'?'l':c)+t;}return out;}
function wordmarkSVG(name){
 const s=specOf(name),F=FONTS[s.f]||FONTS.anton,rows=linesOf(s),sp=(s.sp||0)*F.em;
 for(const r of rows){let x=0,lo=1e9,hi=-1e9,left=null,right=0;r.g=[];for(const ch of r.text){const g=F.g[ch]||F.g[ch.toUpperCase()]||F.g[ch.normalize('NFD')[0]];if(!g){x+=F.em*.3;continue;}
   if(g[1]){if(left===null)left=x+g[2];right=Math.max(right,x+g[3]);lo=Math.min(lo,g[4]);hi=Math.max(hi,g[5]);r.g.push([x,g[1]]);}x+=g[0]+sp;}
  if(left===null){left=0;right=1;lo=0;hi=1;}r.left=left;r.w=Math.max(1,right-left);r.lo=lo;r.hi=hi;r.cap=F.cap;}
 // sizes: main lines share one width (within reason), small lines sit at 40% of the line next to them
 const W=600,main=rows.filter(r=>!r.small),capMax=main.length>1?150:170;
 for(const r of main)r.k=Math.min(W/r.w,capMax/r.cap);
 const least=Math.min(...main.map(r=>r.k*r.cap));for(const r of main)r.k=Math.min(r.k,least*(s.plain?1:2.1)/r.cap);
 const mean=main.reduce((a,r)=>a+r.k*r.cap,0)/Math.max(1,main.length);
 for(const r of rows)if(r.small)r.k=Math.min(W*.86/r.w,Math.max(24,mean*.42)/r.cap);
 const width=Math.max(...rows.map(r=>r.w*r.k)),gapY=mean*.17;let y=0;
 rows.forEach((r,i)=>{const up=Math.min(r.hi,r.cap*1.25)*r.k;y+=up;r.y=y;y+=i<rows.length-1?Math.max(0,Math.min(-r.lo,r.cap*.3)*r.k)*.45:Math.max(0,-r.lo*r.k);if(i<rows.length-1)y+=gapY*(r.small?1.35:1);});
 const H=y,skew=s.sl?Math.tan(s.sl*Math.PI/180):0,arc=(s.arc||0)/100,parts=[];
 for(const r of rows){const x0=(width-r.w*r.k)/2-r.left*r.k;for(const [gx,path] of r.g){let X=x0+gx*r.k,Y=r.y,rot=0;if(arc){const cx=(X+r.k*F.em*.3)/width*2-1;Y+=arc*H*cx*cx*1.1;rot=cx*arc*1.1;}parts.push(bake(path,r.k,X,Y,rot));}}
 // layers, back to front: glow, dark body of the extrusion, the extrusion, dark edge, the letters
 const edge=Math.max(5,mean*.07),deep=mean/70,ex=s.x?[s.x[0],s.x[1]*deep,s.x[2]*deep]:null,pad=edge*1.3+(s.g?14:0)+3,o=s.o||'#10131c';
 const stops=s.chrome&&s.c.length>=3?chrome(s.c):s.c.map((c,i)=>`<stop offset="${n1(i/Math.max(1,s.c.length-1)*100)}%" stop-color="${c}"/>`).join('');
 const vbW=width+pad*2+(ex?ex[1]:0)+Math.abs(skew)*H,vbH=H+pad*2+(ex?ex[2]:0)+arc*H*1.2,tr=`translate(${n1(pad+(skew>0?skew*H:0))} ${n1(pad)})`+(skew?` skewX(${-s.sl})`:'');
 const use=(attrs,dx=0,dy=0)=>`<use href="#t" ${dx||dy?`transform="translate(${n1(dx)} ${n1(dy)})" `:''}${attrs}/>`,line=(c,w)=>`fill="${c}" stroke="${c}" stroke-width="${n1(w)}" stroke-linejoin="round"`;
 let layers=s.g?use(line(s.g,edge*1.5)+' filter="url(#b)" opacity=".85"'):'';
 if(ex){layers+=use(line(o,edge*2),ex[1],ex[2])+use(line(o,edge*2));for(let i=5;i>0;i--)layers+=use(line(ex[0],edge*.7),ex[1]*i/5,ex[2]*i/5);layers+=use(line(o,edge*.55));}else layers+=use(line(o,edge*(THIN.has(s.f)?2.4:2)));
 layers+=s.pal?parts.map((d,i)=>`<path fill="${s.pal[i%s.pal.length]}" d="${d}"/>`).join(''):use('fill="url(#f)"'+(THIN.has(s.f)?` stroke="url(#f)" stroke-width="${n1(edge*.55)}"`:''));
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n1(vbW)} ${n1(vbH)}" width="${n1(vbW)}" height="${n1(vbH)}" role="img" aria-label="${escapeHTML(s.name)}"><defs><linearGradient id="f" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${n1(H)}">${stops}</linearGradient>${s.g?'<filter id="b" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>':''}<path id="t" d="${parts.join('')}"/></defs><g transform="${tr}">${layers}</g></svg>`;
}
const THIN=new Set(['michroma','kaushan','bodoni','limelight','elite']);// hairline letters get a little weight so they read at phone sizes
const chrome=c=>`<stop offset="0" stop-color="${c[0]}"/><stop offset="48%" stop-color="${c[1]}"/><stop offset="52%" stop-color="${c[3]?c[2]:c[1]}"/><stop offset="100%" stop-color="${c[3]||c[2]}"/>`;
function wordmarkURL(name){const key=slug(name);if(!cache.has(key))cache.set(key,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(wordmarkSVG(name)));return cache.get(key);}
Object.assign(exports,{wordmarkURL,wordmarkSVG,specOf,linesOf,SPECS});
