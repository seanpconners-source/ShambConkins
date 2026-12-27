// REZN DMD animations (128 x 32 dots), picked by m.say(lines, dur, {anim}): the moon in its phases over the sea, the tide climbing up the
// panel, the horn and its notes, four doors one behind the other, the monolith, a stone on somebody's back, the wire that winds round itself.
function text(d,lines,x0=44){let L=lines.filter(Boolean);const fits=(x,sp)=>L.every(s=>d.measure(s,1,sp)<=127-x);
 if(fits(x0,1))return place(d,L,x0,1);if(fits(x0,0))return place(d,L,x0,0);
 d.dim(.3);if(fits(0,1))return place(d,L,0,1);if(fits(0,0))return place(d,L,0,0);
 const words=L.join(' ').split(' '),out=[''];for(const w of words){const t=out[out.length-1]?out[out.length-1]+' '+w:w;if(d.measure(t,1,0)<=126||!out[out.length-1])out[out.length-1]=t;else out.push(w);}
 place(d,out.slice(0,3),0,0);}
function place(d,L,x0,sp){const cx=Math.round((x0+127)/2),max=127-x0,o={align:'center',max,sp};
 if(L.length===1)d.fit(L[0],cx,d.measure(L[0],2,sp)<=max?9:12,{...o,scale:2});
 else if(L.length===2){d.fit(L[0],cx,3,o);const big=d.measure(L[1],2,sp)<=max;d.fit(L[1],cx,big?15:19,{...o,scale:big?2:1});}
 else L.slice(0,3).forEach((s,i)=>d.fit(s,cx,1+i*11,o));}
function moon(d,cx,cy,r,k=1){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){if(x*x+y*y>r*r)continue;const edge=Math.sqrt(Math.max(0,r*r-y*y))*(1-2*k);d.set(cx+x,cy+y,x>=edge?14-((x*7+y*5+90)%9<2?5:0):2);}}
function sea(d,y0,age,v=9){for(let x=0;x<128;x++){const y=y0+Math.sin(x*.14+age*3)*1.4+Math.sin(x*.33-age*2)*.8;for(let y1=Math.round(y);y1<32;y1++)d.set(x,y1,y1===Math.round(y)?15:((x+y1*3+Math.floor(age*8))%7?Math.max(2,v-(y1-y0)/3):v-3));}}
function horn(d,x,y,age,blow=0){for(let i=0;i<=18;i++){const w=1+(18-i)*.18;d.line(x+20-w,y+4+i,x+20+w,y+4+i,i%5?9:14);}
 d.line(x+20,y+4,x+24,y+1,13);d.line(x+24,y+1,x+30,y+1,13);for(let i=0;i<6;i++)d.line(x+20-4-i,y+22+i,x+20+4+i,y+22+i,i%2?12:15);for(let i=0;i<4;i++)d.dot(x+20,y+8+i*4,15);
 for(let i=0;i<3;i++){const k=(age*1.4+i*.33)%1;if(blow||i===0){const nx=x+32+k*14,ny=y+2+Math.sin(k*9+i)*4+k*6;d.circle(nx,ny+4,1,15,true);d.line(nx+1,ny+4,nx+1,ny-1,12);}}}
function doors(d,x,n,age){for(let i=0;i<4;i++){const s=14-i*3,on=i>=n;d.rect(x+16-s,16-s+1,s*2,s*2-2,on?(i%2?5:8):1,true);d.rect(x+16-s,16-s+1,s*2,s*2-2,on?14:5,false);}if(n>3)d.circle(x+16,16,2,Math.floor(age*8)%2?15:9,true);}
function mono(d,x,y,age){for(let i=0;i<26;i++)d.line(x+4+i*.08,y+5+i,x+17-i*.02,y+5+i,i%6?6:9);d.line(x+4,y+5,x+17,y+5,15);d.line(x+4,y+5,x+6,y+31,14);const g=Math.sin(age*4)*4+10;d.ellipse(x+11,y+14,3,2,g);d.set(x+11,y+14,0);}
function carry(d,x,y,age){const st=Math.floor(age*3)%2;d.ellipse(x+17,y+9,11,7,8);d.ellipse(x+17,y+9,11,7,14,false);d.line(x+13,y+16,x+10,y+22,14);d.circle(x+8,y+16,2,15,true);d.line(x+10,y+22,x+7-st,y+30,13);d.line(x+10,y+22,x+14+st,y+30,13);d.line(x+11,y+17,x+20,y+13,12);d.line(x-4,y+31,x+32,y+31,7);}
function wire(d,x,y,age){let a=[];for(let i=0;i<=60;i++){const t=i/60,q=t<.3?[x+6+t*30,y+30-t*70]:t<.75?[x+20+Math.cos(-1.6-(t-.3)*14)*9,y+12+Math.sin(-1.6-(t-.3)*14)*9]:[x+20-(t-.75)*70,y+4+(t-.75)*100];a.push(q);if(i)d.line(a[i-1][0],a[i-1][1],q[0],q[1],8);}const b=a[Math.floor(age*46)%61];d.circle(b[0],b[1],2,15,true);}
function eye(d,cx,cy,age){d.ellipse(cx,cy,17,9,6);d.ellipse(cx,cy,17,9,14,false);const lx=Math.sin(age*3)*6;d.circle(cx+lx,cy,5,13,true);d.circle(cx+lx,cy,2,0,true);d.set(cx+lx,cy,0);for(let i=0;i<7;i++){const a=Math.PI*(1.1+i*.13);d.line(cx+Math.cos(a)*18,cy+Math.sin(a)*10,cx+Math.cos(a)*22,cy+Math.sin(a)*14,9);}}
function fire(d,x0,x1,age){for(let x=x0;x<x1;x++){const h=8+Math.sin(x*.7+age*9)*4+Math.sin(x*.31-age*6)*5+Math.sin(x*1.9+age*15)*2;for(let i=0;i<h;i++)d.dot(x,31-i,Math.max(3,15-i*1.1));}}
function temple(d,x,y,age){for(let i=0;i<5;i++)d.rect(x+i*2,y+27-i*4,36-i*4,4,i%2?6:9);d.rect(x+13,y+1,10,8,11);d.rect(x+16,y+4,4,5,Math.floor(age*5)%2?15:2);for(let i=0;i<5;i++){const a=-Math.PI*(.15+i*.175);d.line(x+18+Math.cos(a)*8,y+2+Math.sin(a)*4,x+18+Math.cos(a)*14,y+2+Math.sin(a)*9,7);}}
function band(d,x,age){for(let i=0;i<4;i++){const y=Math.round(Math.abs(Math.sin(age*6+i*1.2))*2),q=x+i*10;d.circle(q+4,12-y,3,13,true);d.rect(q+1,16-y,7,9,i%2?7:10);d.line(q+2,25-y,q+1,31,12);d.line(q+6,25-y,q+7,31,12);if(i===0)d.line(q-1,22-y,q+10,16-y,15);if(i===1)d.line(q-1,23-y,q+11,15-y,14);if(i===2){d.circle(q+4,24,4,9);d.line(q,18-y,q+4,22,15);}if(i===3){d.line(q+3,15-y,q+8,24-y,15);d.circle(q+9,24-y,2,15);}}}
const rows=(d,L,age)=>{d.zoomText(L[0]||'',64,L.length>1?9:16,age);if(L[1])d.fit(L[1],64,20,{align:'center',sp:d.measure(L[1])>126?0:1});};
const dmdScenes={
 face(d,age,lines,ctx){d.clear();const f=ctx.face?.(ctx.cur);if(!(f&&d.portrait(f,3,1,30,30)))moon(d,18,15,13,1);text(d,lines,38);if(age<.3)d.dim(age/.3);},
 skill(d,age,lines){d.clear();moon(d,20+Math.round(Math.sin(age*2)*6),12,9,1);sea(d,25,age,6);text(d,lines,42);},
 moon(d,age,lines){d.clear();const L=lines.filter(Boolean),k={'NEW MOON':.12,CRESCENT:.3,'HALF MOON':.5,GIBBOUS:.78}[L[0]]??1;moon(d,18,14,12,k);if(k===1)for(let i=0;i<8;i++){const a=i/8*6.28+age;d.line(18+Math.cos(a)*14,14+Math.sin(a)*14,18+Math.cos(a)*18,14+Math.sin(a)*18,9);}text(d,lines,40);},
 full(d,age,lines){d.clear();moon(d,64,16,Math.round(Math.min(26,6+age*22)),1);d.dim(.42);rows(d,lines.filter(Boolean),age);},
 tide(d,age,lines){d.clear();moon(d,18,8,6,1);sea(d,Math.max(3,31-age*16),age,8);d.dim(.55);rows(d,lines.filter(Boolean),age);},
 wave(d,age,lines){d.clear();for(let i=0;i<34;i++){const y=22-Math.sin(i/34*3.1)*16*Math.min(1,age*2+.4);d.line(i,y,i,31,i%5?6:10);d.dot(i,y,15);}for(let i=0;i<12;i++)d.dot(24+i*.9+Math.sin(age*9+i)*2,8+i*.8,15);text(d,lines,42);},
 descend(d,age,lines){d.clear();const L=lines.filter(Boolean),n=/-/.test(L[1]||'')?4-(L[1].match(/-/g)||[]).length:4;doors(d,4,n,age);text(d,lines,42);},
 lock(d,age,lines){d.clear();carry(d,4,0,age);text(d,lines,42);},
 burden(d,age,lines){d.clear();for(let i=0;i<4;i++)carry(d,((age*18+i*42)%176)-34,0,age+i*.3);d.dim(.5);rows(d,lines.filter(Boolean),age);},
 cycle(d,age,lines){d.clear();wire(d,2,0,age);text(d,lines,46);},
 sax(d,age,lines){d.clear();horn(d,-6,1,age,1);text(d,lines,46);},
 temple(d,age,lines){d.clear();temple(d,2,1,age);text(d,lines,44);},
 eye(d,age,lines){d.clear();eye(d,23,16,age);if(Math.floor(age*6)%6===0)d.invert();text(d,lines,48);},
 fire(d,age,lines){d.clear();fire(d,0,128,age);d.dim(.62);const L=lines.filter(Boolean);L.length>1&&d.measure(L[0])<127?rows(d,L,age):text(d,lines,0);},
 band(d,age,lines){d.clear();band(d,2,age);text(d,lines,48);},
 jackpot(d,age,lines){d.clear();d.burst(64,16,age%.8);d.sparkle(age,30,8);d.dim(.45);const L=lines.filter(Boolean);d.zoomText(L[0]||'',64,age<1?16:9,age);if(L[1]&&age>.5)d.fit(L[1],64,21,{align:'center'});},
 dream(d,age,lines){d.clear();for(let i=0;i<5;i++)d.circle(64,16,Math.round(((age*12+i*13)%64)+2),13-i*2);moon(d,64,16,7,(Math.sin(age*2)+1)/2);d.dim(.5);rows(d,lines.filter(Boolean),age);},
 extra(d,age,lines){d.clear();for(let i=0;i<6;i++){const x=(i*29+age*120)%160-20,y=(i*11)%32;d.line(x,y,x-12,y-4,i%2?12:6);d.dot(x,y,15);}d.zoomText(lines[0]||'EXTRA BALL',64,16,age);},
 save(d,age,lines){d.clear();sea(d,20,age,5);d.zoomText(lines[0]||'BALL SAVED',64,14,age);}};
Object.assign(exports,{dmdScenes});
