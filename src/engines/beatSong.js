// A REAL SONG UNDER A RHYTHM GAME (Shred Hero, Twist Contest). The songs and how hard every eighth note is hit: src/data/rhythmSongs.js, written by
// tools/music/beats.py, which also cuts each file so that it starts exactly on the first bar. The game's clock follows the song, never the other way round.
//   pickSong(game,rnd)          -> a song that is in this build, or null (the game then plays its own band)
//   beatSong(s,song)            -> {beat, clock(c,dt) = the game's clock after dt, start at 0 by itself, stop(fade)}
//   songChart(song,rnd,opts)    -> [{t, lane, step, bar}]: the hard hits of the song, thinned to what two thumbs can play
const {RHYTHM}=require("src/data/rhythmSongs.js");
const {USER_PORTRAITS:UP}=require("src/data/userPortraits.js");
const {store}=require("src/state.js");
const urlOf=slug=>UP['music:jb-'+slug];
const songsFor=game=>Object.entries(RHYTHM).filter(([k,q])=>q.game===game&&urlOf(k)).map(([slug,q])=>({slug,...q}));
function pickSong(game,rnd=Math.random){const L=songsFor(game),r=rnd();return L.length?L[Math.min(L.length-1,Math.floor(r*L.length))]:null;}
function beatSong(s,q,{vol=.75}={}){
 const {Audio,audioContext}=require("src/gameAudio.js"),A=Audio&&store.profile?.settings.music!==false?new Audio(urlOf(q.slug)):null;let on=false,held=false,dead=!A,gone=false;
 if(A){A.volume=vol;A.addEventListener('error',()=>{dead=true;});}
 // the pause card stops the picture; the song stops with it and goes on from the same note
 const iv=A?setInterval(()=>{if(!s.alive){clearInterval(iv);A.pause();return;}if(!on||gone)return;if(s.paused&&!held){held=true;A.pause();}else if(!s.paused&&held){held=false;A.play()?.catch?.(()=>{});}},60):0;
 s.cleanup?.(()=>{clearInterval(iv);if(A)A.pause();});
 const lag=()=>{const a=audioContext?.();return Math.min(.16,Math.max(0,a?.outputLatency||a?.baseLatency||0));};
 return {beat:60/q.bpm,secs:q.secs,get playing(){return on&&!dead&&!held;},
  clock(c,dt){const n=c+dt;if(!A||gone)return n;
   if(!on&&n>=0){on=true;A.currentTime=0;A.play()?.catch?.(()=>{dead=true;});return n;}
   if(!on||dead||held||A.paused||A.ended)return n;
   const at=A.currentTime;if(!(at>.02))return n<.5?n:Math.min(n,c+dt);   // still coming in
   const want=at-lag(),d=want-n;if(Math.abs(d)>.3)return Math.max(c,want);return n+d*(Math.abs(d)>.045?.5:Math.min(1,dt*4));},
  stop(fade=.5){if(!A||gone)return;gone=true;const v0=A.volume,t0=performance.now(),f=setInterval(()=>{const k=(performance.now()-t0)/1000/Math.max(.02,fade);if(k>=1){clearInterval(f);A.pause();}else A.volume=v0*(1-k);},30);}};
}
// from / to = bars, rate = how many notes a second it may grow to (start, end). Strong hits first, never two closer than one hand can play.
function songChart(q,rnd,{from=2,to=q.bars,rate=[1.6,2.7]}={}){
 const step=30/q.bpm,out=[],perm=()=>{const L=[0,1,2,3];if(rnd()<.35)L.reverse();if(rnd()<.25)[L[1],L[2]]=[L[2],L[1]];return L;};
 for(let bar=from;bar<to;bar+=2){const k=(bar-from)/Math.max(1,to-from),want=Math.round((rate[0]+(rate[1]-rate[0])*k)*16*step),row=[],P=perm();
  for(let i=0;i<16&&(bar*8+i)<to*8;i++){const g=bar*8+i,hit=+q.grid[g*2]||0,lane=+q.grid[g*2+1]||0;if(hit>=2)row.push({g,lane:P[lane],w:hit+(i%4===0?2.2:i%2===0?1.1:0)+rnd()*1.6});}
  row.sort((a,b)=>b.w-a.w);const keep=row.slice(0,want).sort((a,b)=>a.g-b.g);
  for(const n of keep){const last=out[out.length-1],prev=out[out.length-2];let lane=n.lane;if(last&&prev&&last.lane===lane&&prev.lane===lane)lane=(lane+1+Math.floor(rnd()*2))%4;out.push({t:n.g*step,lane,step:n.g,bar:Math.floor(n.g/8)});}}
 return out;
}
Object.assign(exports,{pickSong,beatSong,songChart,songsFor});
