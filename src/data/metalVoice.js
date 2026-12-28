// Louder Than Hell: who speaks with which voice, and where each spoken line sits in the voice files (assets/music/metal-vo-<voice>.mp3).
// A line in data/metalStory.js / metalStages.js may carry acting directions in square brackets ("[dry] Those are hills."): line(t) takes them out
// for the screen and remembers the whole thing in SPOKEN, which tools/metal/voices.mjs gives to fish.audio. Changed a line? Run that tool again
// (tests/metal-voices.mjs says which clips are missing).
const SPOKEN={},CUE=/\s*\[[^\]]*\]\s*/g;
const line=t=>{const s=String(t).replace(CUE,' ').replace(/ {2,}/g,' ').trim();if(s!==t)SPOKEN[s]=t;return s;};
// the key of a line: letters and digits only, so a comma more or less doesn't lose the clip
const keyOf=t=>{let h=2166136261;for(const c of String(t).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(36);};
// The cast. ref = a public voice of fish.audio's own library (nobody's real voice copied), m / w = for a man's or a woman's face, fx = what
// tools/metal/voices.mjs does to it afterwards, say = the general direction for a line without one of its own.
const CAST={
 n:{name:'the storyteller',ref:'b1b4f30bc0f04d1ea366f0c209a0ed5f',lib:'Horror Narrator',say:'deep movie trailer narrator, deadpan'},
 mc:{name:'the man with the microphone',ref:'094e73cb70ee47778ed42e3599b519dc',lib:'Simon',fx:'arena',say:'ring announcer, shouting'},
 // the four riders (owner, Dec 28: "way more badass... one death metal-y, one doom metal-y, one iron maiden wail scream... more metalocalypse-y"): fx = tools/metal/throat.py
 '0m':{name:'the wail',ref:'8d5d5e17e2fa4b6cb587ece7198be0d9',lib:'Alastair',fx:'wail',say:'screaming, epic'},'0w':{name:'the wail',ref:'e3cd384158934cc9a01029cd7d278634',lib:'Laura',fx:'wail',say:'screaming, epic'},
 '1m':{name:'the doom',ref:'e58a6b7e06f048d0b83836d55d226b90',lib:'Gareth',fx:'doom',say:'deep, slow, ominous'},'1w':{name:'the doom',ref:'22220edad3e748d386b68377ae0fe0f2',lib:'Margaret',fx:'doom',say:'deep, slow, ominous'},
 '2m':{name:'the growl',ref:'389037d7d2824a97a110e54e43942c15',lib:'Waylon',fx:'growl',say:'guttural growl, shouting'},'2w':{name:'the growl',ref:'32f5f7b797364dbd8ffcb0b048b584a7',lib:'Cursed Doll',fx:'growl',say:'guttural growl, shouting'},
 am:{name:'the rider',ref:'bf322df2096a46f18c579d0baa36f41d',lib:'Adrian',fx:'thrash',say:'raspy, shouting'},aw:{name:'the rider',ref:'767e6ebde15b464f8e932dbff2577aba',lib:'Denise',fx:'thrash',say:'raspy, shouting'},
 gm:{name:'the rival band',ref:'bd45448dd6f84f9ebd06f369f93f4410',lib:'Troy',say:'smug'},gw:{name:'the rival band',ref:'f3d6e6b7c36048429a49cbd8ede9d5c8',lib:'Gianna',say:'smug'},
 orb:{name:'the Loc-Nar',ref:'2d090a8535794b70bc1a237d2d249b98',lib:'Demon',fx:'orb',say:'slow, menacing'},
 princess:{name:'the King’s daughter',ref:'119dfd067c35409dbcac0fb154b58b15',lib:'My cowgirl',say:'calm, dry'},
 kid:{name:'the kid in the orange hood',ref:'13c8817b96094b229832897ce6432f86',lib:'Nolan',fx:'hood',say:'excited'},
 'b-skull':{name:'Hanover Fiste',ref:'2680da81de8348a68e1f4dbaa79272f1',lib:'Gregory',fx:'giant'},'b-belt':{name:'the Last Cab',ref:'ec9989569fe64051a09963b104dedb7f',lib:'Frank',fx:'robot'},
 'b-swamp':{name:'the Barbarian Leader',ref:'8fc159b6d6e7417d85d49033be1e81a4',lib:'Gordon',fx:'giant'},'b-bomber':{name:'the Last Bomber',ref:'db60df50820a45b6bcea9ee99f445d76',lib:'Zombie',fx:'wireless'},
 'b-chrome':{name:'Captain Sternn',ref:'d16c5ee7505e4403b1f56b3d4d6aadc3',lib:'Graham',fx:'hall'},'b-ice':{name:'the Undead Aviator',ref:'4c9a90e7272047dbbb05fd284154ee4d',lib:'Gothic Vampire Narrator',fx:'church'},
 'b-forge':{name:'Den',ref:'08693107bb894885b0db51c242c73664',lib:'Mike',fx:'hall'}};
// which voices a speaker of the script can have: 0 1 2 = wingmates, a = the rider, gang, orb, kid, n = captions, mc = who calls the headliners, b:<show> = that headliner
const voicesOf=who=>{const w=String(who);if(['0','1','2'].includes(w))return [w+'m',w+'w'];if(w==='a'||w==='b')return ['am','aw'];if(w==='gang')return ['gm','gw'];if(w.startsWith('b:')){const k=w.slice(2);return k==='void'||k==='core'?['orb']:k==='rivals'?['gm','gw']:['b-'+k];}return [w];};
Object.assign(exports,{line,keyOf,SPOKEN,CAST,voicesOf});
