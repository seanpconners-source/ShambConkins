// Settings > Sound test (owner, Dec 30: a friend's iPhone played no voices, and nobody could see why from here): a ding, then a voice through exactly
// the same path as every spoken line in the games, and in plain words what this device did with it. One screenshot says what's wrong.
const {store}=require('src/state.js');
const GA=require('src/gameAudio.js');
const LINE='rivals';
async function runSoundTest(){const set=store.profile?.settings||{},R={rows:[],said:'',good:false},row=(k,v)=>R.rows.push([k,v]);
 row('Sound effects and voices',set.sound?'on':'OFF (switch them on in Settings)');
 GA.unlockAudio();await GA.wakeAudio();const a=set.sound?GA.audioContext():null;
 if(a){const t=a.currentTime+.05;for(const [f,d] of [[1318,0],[1760,.14]]){const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(.2,t+d+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d+.5);o.connect(g);g.connect(a.destination);o.start(t+d);o.stop(t+d+.55);}
  const {HAIL}=require('src/data/metalStory.js'),{keyOf}=require('src/data/metalVoice.js'),{CLIPS}=require('src/data/metalVoiceClips.js'),c=CLIPS.mc?.[keyOf(HAIL[LINE])],own=GA.health.own,t0=performance.now();
  R.said=HAIL[LINE].replace(/\[[^\]]*\]\s*/g,'');const b=c?await Promise.race([require('src/engines/act/clips.js').clipStore('metal-vo-').get(a,'mc',c),new Promise(r=>setTimeout(()=>r(null),15000))]):null;
  row('Sound output',a.state==='running'?'awake':a.state);
  if(b){const n=a.createBufferSource();n.buffer=b;n.connect(a.destination);n.start(a.currentTime+.75);R.good=a.state==='running';}
  row('The voice',b?`ready in ${((performance.now()-t0)/1000).toFixed(1)} s, decoded by ${GA.health.own>own?'the game itself':'this device'}`:`didn’t arrive (${GA.health.last||'the file never came down'})`);
  row('With the ring switch on silent',{playback:'still plays',loop:'still plays (older phone)',off:'may be muted','as it is':'nothing special here'}[GA.loudness()]||GA.loudness());}
 row('Device',((navigator.userAgent.match(/\(([^)]*)\)/)||[])[1]||'?').slice(0,70)+(navigator.userAgent.match(/Version\/([\d.]+)/)?' · Safari '+RegExp.$1:''));
 return R;}
Object.assign(exports,{runSoundTest});
