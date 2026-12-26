"use strict";
// City game: the car radio, playing real recordings (src/data/cityRadio.js). Every station is "live" like in the real games:
// its playlist (shuffled once per station) runs on the clock whether you're listening or not, so tuning in drops you into
// the middle of a song and flipping back finds it further along. One <audio> element through WebAudio: a slight radio EQ
// and the volume from the game's music setting; ducked under phone calls / cutscenes by duck(k).
const {STATIONS}=require("src/data/cityRadio.js");
function makeRadio({ac,urlOf,musicOn}){
 const el=typeof Audio!=='undefined'?new Audio():null;let src=null,gain=null,cur=-1,track=null,trackEnd=0,duckK=1;const T0=Date.now()/1000-Math.random()*3600;
 // each station's fixed order (seeded shuffle) + where in its loop the station is
 const order=STATIONS.map((st,i)=>{const a=st.tracks.map((_,k)=>k);let s=(i+1)*9301;for(let k=a.length-1;k>0;k--){s=(s*48271)%2147483647;const j=s%(k+1);[a[k],a[j]]=[a[j],a[k]];}return a;});
 const loopLen=STATIONS.map((st,i)=>order[i].reduce((t,k)=>t+st.tracks[k][3]+2,0));
 // MY PHONE isn't on the air: it plays its shuffle from where you left it (song + second), like a phone does
 let ph={n:0,off:0,k:-1};
 function where(i){if(STATIONS[i].phone){const k=order[i][ph.n%order[i].length];return {k,off:k===ph.k?ph.off:0};}let t=(Date.now()/1000-T0+i*777)%loopLen[i];for(const k of order[i]){const d=STATIONS[i].tracks[k][3]+2;if(t<d)return {k,off:Math.max(0,t-1)};t-=d;}return {k:order[i][0],off:0};}
 function wire(){if(src||!el||!ac)return;try{el.crossOrigin='anonymous';src=ac.createMediaElementSource(el);const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=70;
   const pk=ac.createBiquadFilter();pk.type='peaking';pk.frequency.value=2600;pk.gain.value=1.5;gain=ac.createGain();gain.gain.value=.55;src.connect(hp);hp.connect(pk);pk.connect(gain);gain.connect(ac.destination);}catch(e){src=null;}}
 function play(i){if(!el)return;const w=where(i),t=STATIONS[i].tracks[w.k],url=urlOf(t[0]);track=t;if(!url){el.pause();return;}wire();
  if(ac&&ac.state==='suspended')ac.resume().catch(()=>{});el.src=url;el.preload='auto';const go=()=>{try{el.currentTime=Math.min(w.off,Math.max(0,(el.duration||t[3])-3));}catch{}el.play().catch(()=>{});};
  if(el.readyState>=1)go();else el.addEventListener('loadedmetadata',go,{once:true});trackEnd=Date.now()/1000+(t[3]-w.off);}
 const phoneNext=()=>{ph.n++;ph.off=0;ph.k=-1;};
 const notePhone=()=>{if(cur>=0&&STATIONS[cur].phone&&el&&track){ph.k=order[cur][ph.n%order[cur].length];ph.off=el.currentTime||0;}};
 if(el)el.addEventListener('ended',()=>{if(cur>=0){if(STATIONS[cur].phone)phoneNext();play(cur);}});
 const R={STATIONS,
  tune(i){notePhone();cur=i;if(i<0||!musicOn()){if(el)el.pause();track=null;return false;}play(i);return true;},
  off(){notePhone();cur=-1;if(el)el.pause();track=null;},
  // keep in step: if the song should have ended (the tab was hidden, a stall), move on; follow the music setting
  tick(){if(cur<0||!el)return;if(!musicOn()){if(!el.paused)el.pause();return;}if(el.paused&&el.src&&el.readyState>=2)el.play().catch(()=>{});if(Date.now()/1000>trackEnd+4){if(STATIONS[cur].phone){if(el.ended||el.paused)phoneNext();else{trackEnd=Date.now()/1000+Math.max(1,(el.duration||0)-(el.currentTime||0));return;}}play(cur);}if(gain)gain.gain.value=.55*duckK;},
  duck(k){duckK=k;if(gain)gain.gain.value=.55*duckK;},
  skip(){if(cur>=0&&STATIONS[cur].phone){phoneNext();play(cur);}},
  nowPlaying(){return track&&cur>=0?{name:`${track[1]} — ${track[2]}`,station:STATIONS[cur].name}:null;},
  get on(){return cur>=0;}};
 return R;}
Object.assign(exports,{makeRadio,STATIONS});
