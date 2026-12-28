// Heavy Metal: Louder Than Hell (R123, id louder-than-hell): a rail shooter in the look of the 1981 film. One or two riders (one phone or two),
// ten missions on a branching tour, a story before and after every one, five endings.
// Rules: metal/sim.js bosses.js rail.js (plain data; tests/metal-sim.mjs flies all of it) · missions data/metalStages.js · story data/metalStory.js ·
// what you see: metal/scene.js world.js rider.js batch.js paint.js · one flight metal/play.js hud.js · cutscenes metal/cine.js · menus and the
// tour metal/tour.js · pictures data/kits/metal.js (tests/metal-art.mjs). Board = one short stage for points.
const {createAct}=require('src/engines/act/kit.js');
const {artSet}=require('src/engines/act/art.js');
const {saver}=require('src/engines/act/campaign.js');
const {makeSong}=require('src/engines/act/songs.js');
const {KIT,SLOTS,ofStage,COMMON}=require('src/data/kits/metal.js');
const {STAGES}=require('src/data/metalStages.js');
const {SOUNDS}=require('src/data/metalSounds.js'),{SONGS}=require('src/data/metalSongs.js');
const OPT={inv:0,auto:0,sens:1,shake:1,gore:2,flash:1,talk:2,cam:1,hard:1,story:1};
async function louderThanHell(s){
 const G=createAct(s,{bg:'#050308',prefix:'metal'}),{sfx}=G,snd=(n,alt,o)=>sfx.play(sfx.has(n)?n:alt,o),A=artSet(KIT.key,SLOTS),sv=saver('sc-metal-v1',{open:['skull'],best:{},stars:{},at:'',done:0,inv:0,seen:0,opt:{...OPT},ends:{},medals:{},cp:{},run:null,co:null,helms:['horn','wing'],helm:['horn','wing'],runs:0,hits:0,scenes:{},train:0,rush:0,lastPick:''});void sfx.bank('metal-sfx',SOUNDS);
 for(const k in OPT)if(typeof sv.v.opt[k]!=='number')sv.v.opt[k]=k==='inv'?sv.v.inv||0:OPT[k];
 const {createStage}=require('src/engines/act/body3d.js'),{makeView}=require('src/engines/metal/scene.js'),HUD=require('src/engines/metal/hud.js');const St=createStage(G);if(!St){await G.card({title:'LOUDER THAN HELL',lines:['This one needs WebGL 2, and this browser does not have it.'],btn:'FINE'});return s.finish([0,0].slice(0,s.players.length));}
 // ---- songs: the owner's own, one folder per level and boss (data/metalSongs.js, src/songFiles.js); the composed ones play where a folder is empty
 const SG={skull:{style:'metal',key:'E',bpm:152,prog:'i i bII i i VI VII i'},belt:{style:'synth',key:'D',bpm:132,prog:'i VI iv i i VI VII V'},chrome:{style:'synth',key:'F#',bpm:142,prog:'i VI VII i i VI iv V'},swamp:{style:'doom',key:'C',bpm:96,prog:'i bII i iv i bII VI V'},bomber:{style:'metal',key:'G',bpm:168,prog:'i VI III VII i VI iv V'},ice:{style:'castle',key:'D',bpm:138,prog:'i VI III VII i iv VI V'},forge:{style:'metal',key:'A',bpm:164,prog:'i VI VII i i bII VI V'},rivals:{style:'metal',key:'E',bpm:184,prog:'i VII VI VII i VII bII V'},void:{style:'metal',key:'B',bpm:176,prog:'i bII VI V i VI bII V'},core:{style:'doom',key:'F',bpm:112,prog:'i bII i bII VI bII i V'}},song={};for(const k in SG)song[k]={...makeSong({id:'mt-'+k,minor:true,seed:41+k.length*13+k.charCodeAt(0),...SG[k]}),folder:[SONGS.stage[k],SONGS.near[k]].filter(Boolean)};
 const bossSong=makeSong({id:'mt-b',minor:true,style:'metal',key:'E',bpm:186,prog:'i bII i VII i bII V V',seed:17}),menuSong={...makeSong({id:'mt-m',minor:true,style:'rock',key:'E',bpm:118,prog:'i VII VI VII i III VII V',seed:23}),folder:SONGS.menu},mapSong={...menuSong,id:'mt-map',tune:'mt-m',folder:[SONGS.tour,SONGS.menu]},winSong={id:'mt-win',folder:SONGS.win},book=G.book=require('src/songFiles.js').songBook(SONGS.key,SONGS.slots.map(q=>q.f));s.debug.book=book;
 /* what's picked on this phone is known before the first note */await Promise.race([book.open(),new Promise(r=>setTimeout(r,1500))]);
 void book.open().then(()=>book.refresh()).then(()=>s.alive&&book.warm([SONGS.menu,SONGS.tour,SONGS.scene.prologue,SONGS.scene.skull,SONGS.stage.skull]));
 G.skin=null;const X={G,A,St,sv,snd,sfx,book,ui:null,cp:null,mates:[],gang:[],menuSong,mapSong,winSong,stain:0,SONGS,song:k=>song[k]||song.skull,bossTune:k=>({...bossSong,id:'mt-b-'+k,folder:[SONGS.stage[k]&&SONGS.stage[k]+'-boss',SONGS.anyBoss].filter(Boolean)}),who:p=>s.players[p]?.character||G.randomChar(.5),bus:null,ready:async()=>{}};
 G.skin=HUD.skin(X);X.pad=G.pad({stick:'on',buttons:[{id:'brake',label:'SLOW',col:'#ff9a4a',keys:[['i'],['[']],k:.74},{id:'fire',label:'FIRE',col:'#ff6a3a',keys:[['j','f',' '],['/','shift']],k:1.24},{id:'boost',label:'GO',col:'#7dff5a',keys:[['u'],[']','enter']],k:.92},{id:'roll',label:'ROLL',col:'#4ae0ff',keys:[['k','e'],['.',"'"]],k:.92},{id:'bomb',label:'DROP',col:'#ffd23f',keys:[['l','q'],[',',';']],k:.74}]});X.pad.on(false);const vo=X.vo=require('src/engines/metal/voice.js').makeVoice(X);s.debug.vo=vo;
 // ---- the music under a cutscene: its own slot, else "Every cutscene", else what would have played anyway
 X.scene=(name,orElse=null)=>{const L=[SONGS.scene[name],SONGS.anyScene].filter(Boolean);let on=false;for(const f of L){if(book.pick(f)==='tune')break;if(book.next(f)){on=true;break;}}if(on)G.music({id:'mt-sc-'+name,folder:L});else if(orElse)G.music(orElse);return on;};
 // ---- one place at a time in memory
 let view=null;const need=k=>[...COMMON,...ofStage(STAGES.find(q=>q.k===k).place),...ofStage(k),'sky-'+(STAGES.find(q=>q.k===k).sky||'')].filter((n,i,a)=>SLOTS[n]&&a.indexOf(n)===i);
 X.view=(k,fresh=false)=>{if(view&&(view.k!==k||fresh)){const old=STAGES.find(q=>q.k===view.k).place;view.free();view=null;if(old!==STAGES.find(q=>q.k===k).place)A.drop(ofStage(old));}if(!view)view=makeView(St,G,A,k,{who:[X.who(0),X.who(1)],mates:X.mates.map(m=>m?.id),helms:X.helms()});return view;};X.need=need;X.STAGES=STAGES;
 X.helms=()=>[sv.v.helm[0]||'horn',sv.v.helm[1]||'wing'];
 X.prep=async k=>{const L=STAGES.find(q=>q.k===k),dirs=[SONGS.scene[k],SONGS.scene.after,SONGS.stage[k],SONGS.stage[k]&&SONGS.stage[k]+'-boss',SONGS.anyBoss,SONGS.near[k],/* and what can come after it: both roads, or the endings */...Object.values(L.next||{}).filter(Boolean).flatMap(n=>[SONGS.scene[n],SONGS.stage[n]]),...(k==='void'||k==='core'?[SONGS.scene.happy,SONGS.scene.dark]:[])].filter(Boolean);void book.warm([...new Set(dirs)]);const files=[...ofStage(L.place),...ofStage(k),'sky-'+(L.sky||'')].filter(n=>SLOTS[n]);await s.getReady?.(files.map(n=>`art:${KIT.key}:${n}`),{label:'Unloading the truck',decode:false});await A.ready(need(k),9000);};
 await G.run(()=>require('src/engines/metal/tour.js').tour(X));}
const duelScore=(skill,r,short)=>Math.round((short?.45:1)*(7000+21000*skill+7000*r));
Object.assign(exports,{louderThanHell,duelScore});
