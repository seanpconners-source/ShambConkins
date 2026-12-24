// Original background songs for the action games, composed from a small recipe so every game sounds like its own world:
// makeSong({id,bpm,key,prog,style,seed,bars}) -> a song object for table/tunes.js createTune. prog = scale degrees with an optional quality,
// e.g. 'i VI III VII'. Styles pick the band and the patterns: rock, metal, chip, spy, castle, jungle, synth, lounge, reef, march, circus, doom.
const {parse}=require('src/engines/table/tunes.js');void parse;
const N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],DEG={I:0,II:2,III:4,IV:5,V:7,VI:9,VII:11},MIN={I:0,II:2,III:3,IV:5,V:7,VI:8,VII:10};
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const nm=m=>N[((m%12)+12)%12]+(Math.floor(m/12)-1);
function chordOf(sym,key,minor){const flat=sym.startsWith('b'),raw=sym.replace(/^b/,'').replace(/[^IViv]/g,''),up=raw.toUpperCase(),root=key+(minor?MIN:DEG)[up]-(flat?1:0),maj=raw===up,dim=sym.includes('o');return {root,tri:[0,maj?4:3,dim?6:7],maj};}
const BAND={
 rock:{lead:'dist',arp:null,bass:'sub',pad:null,drum:'k/.5 h/.5 s/.5 h/.5 k/.5 k/.5 s/.5 h/.5',bassPat:[0,0,0,0,0,0,7,0],stab:'dist',vol:[.075,.05,.2,.05,.24]},
 metal:{lead:'dist',arp:null,bass:'sub',pad:null,drum:'k/.25 k/.25 h/.25 k/.25 s/.5 k/.25 k/.25 k/.25 k/.25 h/.25 k/.25 s/.5 h/.5',bassPat:[0,0,0,1,0,0,3,1],stab:'chug',vol:[.07,.05,.22,.075,.26]},
 chip:{lead:'sq',arp:'sq',bass:'tri',pad:null,drum:'k/.5 h/.25 h/.25 s/.5 h/.5 k/.25 k/.25 h/.5 s/.5 h/.25 h/.25',bassPat:[0,12,0,12,0,12,7,12],vol:[.05,.026,.2,.03,.15]},
 spy:{lead:'pluck',arp:null,bass:'bass',pad:'pad',drum:'h/.5 h/.25 h/.25 s/.5 h/.5 h/.5 h/.5 s/.5 k/.5',bassPat:[0,0,7,8,9,8,7,0],vol:[.17,.04,.25,.05,.1]},
 castle:{lead:'reed',arp:'keys',bass:'bass',pad:'pad',drum:'k/1 -/1 k/.5 k/.5 -/1',bassPat:[0,-1,7,-1,0,-1,7,-1],vol:[.075,.06,.23,.06,.13]},
 jungle:{lead:'bell',arp:'pluck',bass:'bass',pad:null,drum:'k/.5 t/.25 t/.25 s/.25 t/.5 t/.25 k/.25 k/.25 t/.5 s/.25 t/.25 t/.25 t/.25',bassPat:[0,-1,0,7,-1,0,10,12],vol:[.06,.09,.27,.05,.2]},
 synth:{lead:'saw',arp:'sq',bass:'saw',pad:'pad',drum:'k/.5 h/.5 k/.5 h/.5 k/.5 h/.5 k/.5 h/.5',bassPat:[0,0,12,0,0,12,0,12],vol:[.045,.028,.1,.05,.22]},
 lounge:{lead:'keys',arp:null,bass:'bass',pad:'pad',drum:'h/.66 h/.34 s/.66 h/.34 h/.66 h/.34 s/.66 h/.34',bassPat:[0,-1,4,-1,7,-1,9,-1],vol:[.1,.05,.25,.045,.06]},
 reef:{lead:'bell',arp:'keys',bass:'bass',pad:'pad',drum:null,bassPat:[0,-1,-1,7,-1,-1,12,-1],vol:[.055,.045,.18,.07,0]},
 march:{lead:'brass',arp:null,bass:'bass',pad:null,drum:'k/.5 r/.25 r/.25 s/.5 r/.25 r/.25 k/.5 r/.25 r/.25 s/.25 s/.25 s/.5',bassPat:[0,-1,7,-1,0,-1,7,-1],stab:'brass',vol:[.08,.05,.24,.045,.16]},
 circus:{lead:'squeeze',arp:null,bass:'bass',pad:null,drum:'k/.5 h/.5 s/.5 h/.5 k/.5 h/.5 s/.5 h/.5',bassPat:[0,-1,7,-1,4,-1,7,-1],stab:'keys',vol:[.13,.05,.24,.05,.13]},
 doom:{lead:'dist',arp:null,bass:'sub',pad:'pad',drum:'k/1 s/1 k/.5 k/.5 s/1',bassPat:[0,0,0,0,1,1,0,0],stab:'chug',vol:[.055,.05,.24,.07,.24]}};
function makeSong({id,bpm=120,key='A',minor=true,prog='i VI III VII',style='rock',seed=1,leadOct=5,lead=true}={}){
 const r=mulberry(seed*7919+13),B=BAND[style]||BAND.rock,k0=N.indexOf(key)+12*4,ch=prog.trim().split(/\s+/).map(q=>chordOf(q,k0,minor)),scale=(minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]).map(v=>k0+v),voices=[];
 // the tune: a 2-bar rhythm and shape, answered and varied over the progression (chord notes on the strong beats)
 const rhy=()=>{const c=[[1,.5,.5,1,1],[.5,.5,1,.5,.5,1],[1.5,.5,1,1],[.75,.75,.5,1,1],[.5,.5,.5,.5,1,1],[2,1,1],[1,1,.5,.5,1]];return c[Math.floor(r()*c.length)];},A=[rhy(),rhy()],up=(leadOct-4)*12;
 const near=(m,ds)=>{let b=ds[0],bd=99;for(const d of ds)for(const o of [-12,0,12,24]){const q=Math.abs(d+o-m);if(q<bd){bd=q;b=d+o;}}return b;};
 const melody=()=>{let cur=k0+up+7,out=[];ch.forEach((c,ci)=>{const R=A[ci%2];let at=0;R.forEach((d,j)=>{const strong=at%2===0;if(strong)cur=near(cur+(r()<.5?2:-2),c.tri.map(t=>c.root+t));else{const s=scale.concat(scale.map(v=>v+12),scale.map(v=>v+24),scale.map(v=>v-12)).sort((a,b)=>a-b);let i=s.findIndex(v=>v>=cur);i=Math.max(0,Math.min(s.length-1,i+(r()<.55?1:-1)*(r()<.25?2:1)));cur=s[i];}if(cur>k0+up+19)cur-=12;if(cur<k0+up-3)cur+=12;out.push((r()<.1&&!strong?'-':nm(cur))+'/'+d);at+=d;});});return out.join(' ');};
 if(lead){const a=melody(),b=melody();voices.push({inst:B.lead,vol:B.vol[0],notes:[a,a,b,a].join(' ')});}
 if(B.arp)voices.push({inst:B.arp,vol:B.vol[1],notes:ch.map(c=>[0,1,2,1,0,1,2,1].map((t,i)=>nm(c.root+c.tri[t]+(i>3?12:0)+12)+'/.5').join(' ')).join(' ')});
 voices.push({inst:B.bass,vol:B.vol[2],notes:ch.map(c=>B.bassPat.map(p=>p<0?'-/.5':nm(c.root-24+(p===4&&!c.maj?3:p))+'/.5').join(' ')).join(' ')});
 if(B.pad)voices.push({inst:B.pad,vol:B.vol[3],notes:ch.map(c=>c.tri.map(t=>nm(c.root+t-(c.root>k0+6?12:0))).join('+')+'/4').join(' ')});
 if(B.stab){const chug=B.stab==='chug';voices.push({inst:B.stab,vol:B.vol[3],notes:ch.map(c=>chug?[0,0,-1,0,0,0,-1,0].map((v,i)=>v<0?'-/.5':nm(c.root-12)+'+'+nm(c.root-5)+'/.5').join(' '):'-/1 '+c.tri.map(t=>nm(c.root+t)).join('+')+'/.5 -/.5 -/1 '+c.tri.map(t=>nm(c.root+t)).join('+')+'/.5 -/.5').join(' ')});}
 if(B.drum)voices.push({inst:'drum',vol:B.vol[4],notes:Array(ch.length).fill(B.drum).join(' ')});
 return {id:id||style+seed,bpm,voices};}
Object.assign(exports,{makeSong});
