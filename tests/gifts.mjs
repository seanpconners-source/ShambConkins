// Friend gifts (src/gifts.js, owner Nov 12): Lydia's phone (a saved player name "Lydia") gets Lydia + Houston in both rosters
// the next time the game starts, once; Ezra only after she picks Lydia and Houston as players 1 and 2. Other phones get
// nothing. Houston and Ezra exist and unlock normally for everyone else. Node, no DOM.
import {req} from './load.mjs';
const G=req('src/gifts.js'),P=req('src/profile.js'),{character}=req('src/characters.js'),{ACTIVE_CATALOG:CATALOG}=req('src/contentPolicy.js');
let bad=0;const check=(ok,m)=>{console.log((ok?'ok   ':'FAIL ')+m);if(!ok)bad++;};
for(const id of ['houston','ezra','uss-lydia'])check(!!character(id)&&CATALOG.characters.some(c=>c.id===id),`${id} is a character in the catalog`);
check(!character('houston').unlockBy&&!character('ezra').unlockBy,'Houston and Ezra unlock the normal way');
const prof=()=>{const p=JSON.parse(JSON.stringify(P.freshProfile()));p.shared=['sean','amber'];p.rosters={Sean:[],Amber:[]};return p;};
let p=prof();check(!G.startGifts(p,['Sean','Amber']).length&&!p.shared.includes('houston'),'a phone without Lydia gets nothing');
for(const n of ['Lyd','lyd ','Lydia','LYDIA B']){const q=prof();check(G.startGifts(q,['Sean',n]).length===1,`the name "${n}" counts as Lydia`);}
for(const n of ['Lydon','Clyde','Lydian']){const q=prof();check(!G.startGifts(q,[n]).length,`the name "${n}" does not`);}
p=prof();const got=G.startGifts(p,['Sean','lydia ']);
check(got.length===1&&p.shared.includes('uss-lydia')&&p.shared.includes('houston')&&!p.shared.includes('ezra'),'Lydia\'s phone: Lydia + Houston join both rosters, not Ezra');
check(P.availableCharacters(p,'Sean').includes('houston')&&P.availableCharacters(p,'Amber').includes('uss-lydia'),'both player slots can pick them');
check(!G.startGifts(p,['Lydia']).length,'stage 1 happens once');
check(!G.pickGifts(p,['uss-lydia','sean']).length&&!p.shared.includes('ezra'),'Lydia with someone else: no Ezra yet');
const r=G.pickGifts(p,['houston','uss-lydia']);check(r.length===1&&r[0].added.join()==='ezra'&&p.shared.includes('ezra'),'Lydia + Houston picked: Ezra joins');
check(!G.pickGifts(p,['houston','uss-lydia']).length,'stage 2 happens once');
// Hannah's gift: Hannah at start, Carson once Hannah is picked as either player
{let h=prof();check(!G.startGifts(h,['Sean','Hannahs']).length,'"Hannahs" is not Hannah');
 h=prof();const g=G.startGifts(h,['Hannah','Amber']);check(g.length===1&&g[0].gift.id==='hannah-lab'&&h.shared.includes('uss-hannah')&&!h.shared.includes('uss-carson'),'Hannah\'s phone: Hannah joins, not Carson');
 check(!G.pickGifts(h,['sean','amber']).length,'no Carson without Hannah picked');
 const r2=G.pickGifts(h,['amber','uss-hannah']);check(r2.length===1&&r2[0].added.join()==='uss-carson'&&P.availableCharacters(h,'Sean').includes('uss-carson'),'Hannah as player 2: Carson joins both rosters');
 check(!G.pickGifts(h,['uss-hannah','sean']).length,'Carson only once');
 const l=prof();G.startGifts(l,['Hannah']);check(G.pickGifts(l,['uss-hannah','sean']).length===1,'Hannah as player 1 works too');}
// Zach's gift: Zach joins at start, once; no second stage
{let z=prof();check(!G.startGifts(z,['Zachary','Amber']).length,'"Zachary" is not Zach');
 for(const n of ['Zach','zach','Zach G']){const q=prof();const g=G.startGifts(q,['Sean',n]);check(g.length===1&&g[0].gift.id==='zach-lab'&&g[0].added.join()==='uss-zach'&&q.gifts['zach-lab']==='done',`the name "${n}" gets Zach`);}
 z=prof();G.startGifts(z,['Zach']);check(P.availableCharacters(z,'Sean').includes('uss-zach')&&P.availableCharacters(z,'Amber').includes('uss-zach'),'Zach joins both rosters');
 check(!G.startGifts(z,['Zach']).length&&!G.pickGifts(z,['uss-zach','sean']).length,'Zach only once, no second stage');
 check(!!character('uss-zach')&&CATALOG.characters.some(c=>c.id==='uss-zach')&&character('uss-zach').name==='Zach','uss-zach is in the catalog as "Zach"');}
 // Nikki (Nov 27): one stage, her own pictures
 for(const n of ['Nikki','nikki','Nikki C']){const q=prof();const g=G.startGifts(q,['Sean',n]);check(g.length===1&&g[0].gift.id==='nikki-gift'&&g[0].added.join()==='nikki'&&q.gifts['nikki-gift']==='done',`the name "${n}" gets Nikki`);}
 {const q=prof();G.startGifts(q,['Nikki']);check(P.availableCharacters(q,'Sean').includes('nikki')&&P.availableCharacters(q,'Amber').includes('nikki'),'Nikki joins both rosters');check(!G.startGifts(q,['Nikki']).length,'Nikki only once');check(!!character('nikki')&&character('nikki').name==='Nikki','nikki is in the catalog as "Nikki"');check(!G.startGifts(prof(),['Nick']).length,'"Nick" does not get Nikki');}
// Derrick and Vito (owner, Dec 24): timed drops. Only the owner's phone counts as the host; "Sean" alone is every new phone's player 1
for(const [did,dname] of [['derrick','Derrick'],['vito','Vito']]){const d=G.DROPS.find(x=>x.id===did),own=(names,facts={},edit=()=>{})=>{const q=prof();edit(q);return G.ownerPhone(d,q,names,facts);},long=q=>{q.played=Array.from({length:30},(_,i)=>'g'+i);};
 check(!!character(did)&&character(did).name===dname&&!character(did).unlockBy&&CATALOG.characters.some(c=>c.id===did),`${dname} is in the catalog and unlocks the normal way`);
 check(!own(['Sean','Amber']),'a new phone with the starting names is not the owner\'s');
 check(own(['Sean','Amber'],{testGame:true})&&own(['sean','Amber'],{},q=>{q.settings.devMode=true;})&&own(['Sean','Amber'],{who:0},long),'Sean + Test Game save, dev mode or a long history is');
 check(!own(['Sean','Amber'],{who:1},long),'a long history played as Amber is not');
 check(!own(['Lydia','Amber'],{testGame:true},long)&&!own(['Seannie','Amber'],{testGame:true}),'another name is not, whatever the history');
 check(own(['Sean C','Amber']),'"Sean C" counts by itself');
 const q=prof();G.setDrop(q,d,'given');check(G.dropState(q,d)==='given'&&!q.shared.includes(did),'the drop state is kept apart from the gifts');
 check(!G.startGifts(q,['Sean']).length&&!G.pickGifts(q,[did,'sean']).length,'friend gifts leave the drop alone');}
// the gift state survives a save/load
{const m=new Map();globalThis.localStorage??={getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};
 try{P.saveProfile(p);const q=P.loadProfile();check(q.gifts?.['lydia-crew']==='done'&&q.shared.includes('ezra'),'gift state and Ezra are kept in the save');
  G.setDrop(q,G.DROPS[0],'given');P.saveProfile(q);check(G.dropState(P.loadProfile(),G.DROPS[0])==='given'&&!G.dropState(P.loadProfile(),G.DROPS[1]),'a drop the site hasn\'t heard about is kept in the save');}catch(e){check(false,'save/load: '+e.message);}}
console.log(bad?`${bad} problem(s)`:'gifts OK');process.exit(bad?1:0);
