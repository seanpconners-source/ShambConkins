// SONGS THE OWNER SWAPS BY HIMSELF (owner, Dec 27: "support for mp3s in the game files (and out on github). Then I can try out lots of
// different songs"). A game with a song folder reads assets/music/<key>/<slot folder>/<any name>.mp3 (m4a, ogg, wav, flac) from three places:
//  1. GitHub, live: the folder on the main branch is looked up when the game opens, new songs come down once and stay on the phone, deleted
//     ones go. So a song swapped on GitHub plays the next time the game opens: no build, no release.
//  2. the app itself: tools/build.mjs packs the same folder ('song:<key>/<folder>/<file>'), for offline play and before GitHub answers.
//  3. this phone: songs picked on the game's SONGS page; they are kept here only and never sent anywhere.
// Every song is measured once (how loud, where it really starts and ends) so a quiet and a loud one play equally loud and loop without a hole.
// WHERE A SONG STARTS: moved with the slider on the SONGS page (kept on this phone), else written in the file's name for everybody:
// "Mars - Holst @1-05.mp3" starts at 1:05 (also @65s). It starts there every time it comes round.
// Who plays them: engines/act/songTune.js; the page: engines/act/songPage.js; first game with it: louder-than-hell (data/metalSongs.js).
const {USER_PORTRAITS:UP}=require("src/data/userPortraits.js");
const {decode}=require("src/gameAudio.js");
const REPO='seanpconners-source/ShambConkins',BRANCH='main',DIR='assets/music/';
const KIND={mp3:'audio/mpeg',m4a:'audio/mp4',ogg:'audio/ogg',wav:'audio/wav',flac:'audio/flac'},extOf=f=>(/\.([a-z0-9]+)$/i.exec(f)||[])[1]?.toLowerCase(),isSong=f=>!!KIND[extOf(f)];
const AT=/\s*@\s*(?:(\d{1,2})[-.m:](\d{1,2})|(\d{1,4}))\s*s?\s*$/i,bare=f=>f.replace(/^.*\//,'').replace(/\.[a-z0-9]+$/i,'').replace(/[_]+/g,' ').trim(),titleOf=f=>bare(f).replace(AT,'').trim()||bare(f);
// the start time in a file's name, in seconds; null without one
const startIn=f=>{const m=AT.exec(bare(f));return m?m[3]!=null?+m[3]:+m[1]*60+ +m[2]:null;},clock=v=>`${Math.floor(v/60)}:${String(Math.floor(v%60)).padStart(2,'0')}`;
// The installed game (https) looks at GitHub; a copy built on the owner's laptop (http://localhost) plays the folder it was built from.
const LIVE=()=>{try{return location.protocol==='https:'||localStorage.getItem('sc-songs-live')==='1';}catch{return false;}};
const LOUD=-19;   // what every song is brought to (LUFS, roughly), so the shots and roars stay on top
// ---- kept on the phone: files (bytes by git fingerprint or phone id) and what was measured. No database (private window) = kept while the page is open
let dbP=null;const mem={files:new Map(),info:new Map()};
function db(){return dbP||(dbP=new Promise(ok=>{try{const r=indexedDB.open('shambconkins-songs',1);r.onupgradeneeded=()=>{r.result.createObjectStore('files');r.result.createObjectStore('info');};r.onsuccess=()=>ok(r.result);r.onerror=r.onblocked=()=>ok(null);}catch{ok(null);}}));}
async function op(st,mode,fn){const d=await db();if(!d)return undefined;return new Promise((ok,no)=>{try{const t=d.transaction(st,mode),q=fn(t.objectStore(st));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error);}catch(e){no(e);}});}
const get=async(st,k)=>mem[st].get(k)??await op(st,'readonly',o=>o.get(k)).catch(()=>undefined);
const put=async(st,k,v)=>{try{if(await db())await op(st,'readwrite',o=>o.put(v,k));else mem[st].set(k,v);}catch{mem[st].set(k,v);}};
const del=async(st,k)=>{mem[st].delete(k);await op(st,'readwrite',o=>o.delete(k)).catch(()=>{});};
const all=async st=>{const ks=await op(st,'readonly',o=>o.getAllKeys()).catch(()=>[]),vs=await op(st,'readonly',o=>o.getAll()).catch(()=>[]);return new Map([...(ks||[]).map((k,i)=>[k,vs[i]]),...mem[st]]);};
// ---- how loud a song is and where the music starts and stops: {g gain, a start s, b end s, l loudness}
function measureSamples(chs,rate){const n=chs[0].length,H=Math.round(rate*.1),hop=[];
 // rumble under ~60 Hz doesn't count (a one-pole high-pass); 100 ms steps, summed over the channels like LUFS does
 const k=Math.exp(-2*Math.PI*60/rate),px=chs.map(()=>0),py=chs.map(()=>0);
 for(let i=0;i+H<=n;i+=H){let e=0;for(let c=0;c<chs.length;c++){const d=chs[c];let x0=px[c],y0=py[c];for(let j=i;j<i+H;j++){const v=d[j];y0=k*(y0+v-x0);x0=v;e+=y0*y0;}px[c]=x0;py[c]=y0;}hop.push(e/H);}
 const dB=v=>v>0?.6+10*Math.log10(v):-120,win=[];for(let i=0;i+4<=hop.length;i++)win.push((hop[i]+hop[i+1]+hop[i+2]+hop[i+3])/4);
 const mean=L=>L.reduce((s,v)=>s+v,0)/Math.max(1,L.length),loud=win.filter(v=>dB(v)>-70),l=dB(mean(loud.filter(v=>dB(v)>dB(mean(loud))-10)));
 let a=0,b=hop.length-1;const cut=Math.max(-60,l-38);while(a<b&&dB(hop[a])<cut)a++;while(b>a&&dB(hop[b])<cut)b--;
 const secs=n/rate;return {l:Math.round(l*10)/10,g:Math.round(Math.min(1,Math.pow(10,(LOUD-l)/20))*1000)/1000,a:Math.max(0,Math.round((a*.1-.05)*100)/100),b:Math.min(secs,Math.round((b*.1+.25)*100)/100)};}
async function measure(buf){for(const rate of [11025,44100])try{const C=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext,a=new C(1,1,rate),b=await decode(a,buf.slice(0));
  return measureSamples(Array.from({length:Math.min(2,b.numberOfChannels)},(_,i)=>b.getChannelData(i)),b.sampleRate);}catch{}
 return null;}
// git's own fingerprint of a file, to know that what came down is the file the list named (GitHub's fast copy can be a few minutes old)
async function gitSha(buf){try{const h=new TextEncoder().encode(`blob ${buf.byteLength}\0`),u=new Uint8Array(h.length+buf.byteLength);u.set(h);u.set(new Uint8Array(buf),h.length);return [...new Uint8Array(await crypto.subtle.digest('SHA-1',u))].map(v=>v.toString(16).padStart(2,'0')).join('');}catch{return '';}}
const books=new Map();
// the song book of one game: folders = its slots in the order they are needed
function songBook(key,folders){if(books.has(key))return books.get(key);
 const LS='sc-songs-'+key,PRE=`song:${key}/`;let st={};try{st=JSON.parse(localStorage.getItem(LS)||'{}')||{};}catch{}
 st={at:0,list:null,pick:{},turn:{},from:{},...st};if(!st.from||typeof st.from!=='object')st.from={};const facts=new Map(),factId=q=>q.from==='phone'?q.id:q.sha||q.url;if(!Array.isArray(st.list))st.list=null;const save=()=>{try{localStorage.setItem(LS,JSON.stringify(st));}catch{}};
 const app=()=>Object.keys(UP).filter(k=>k.startsWith(PRE)&&typeof UP[k]==='string').map(k=>({path:k.slice(PRE.length),url:UP[k]}));
 const bytesAt=u=>{try{return require("src/pwa.js").fileBytes(u);}catch{return 0;}};
 let phone=[],opened=null,asked=0,asking=null;const urls=new Map(),busy=new Map(),heard=new Set(),tell=()=>{for(const f of heard)try{f();}catch{}};
 const B={key,folders,get live(){return LIVE();},get asking(){return !!asking;},get at(){return st.at;},error:'',on(f){heard.add(f);return()=>heard.delete(f);},
  // the songs picked on this phone are known after open()
  open(){return opened||(opened=(async()=>{for(const [id,v] of await all('files'))if(String(id).startsWith('phone:')&&v?.key===key)phone.push({id,folder:v.folder,name:v.name,from:'phone',size:v.blob?.size||0,n:v.n||0});phone.sort((a,b)=>a.n-b.n);for(const [id,v] of await all('info'))if(v&&!facts.has(id))facts.set(id,v);tell();})().catch(()=>{}));},
  // how long a song is (known once it has been heard or measured): {from: where it starts, a: first sound, b: last sound} or null
  facts(q){const i=facts.get(factId(q));if(!i||!(i.b>i.a+3))return null;return {a:i.a,b:i.b,from:B.startOf(q,i)};},
  startOf(q,i){const top=Math.max(i.a||0,(i.b||0)-4),v=st.from[q.id]??startIn(q.id.startsWith('phone:')?'':q.id);return v==null||!(i.b>0)?i.a||0:Math.max(i.a||0,Math.min(top,v));},
  // secs = where it starts from now on; null = back to what its name says, or its first sound
  setStart(q,secs){if(secs==null)delete st.from[q.id];else st.from[q.id]=Math.round(secs*10)/10;save();tell();},moved:q=>st.from[q.id]!=null,
  // every song in a slot: {id,name,folder,from:'github'|'app'|'phone',sha?,url?}
  songs(folder){const L=app(),here=(st.list||[]).filter(q=>q[0].startsWith(folder+'/')).map(([path,sha,size])=>{const own=L.find(o=>o.path===path&&bytesAt(o.url)===size);return {id:path,folder,name:titleOf(path),from:own?'app':'github',sha,size,url:own?.url};});
   return [...(st.list&&LIVE()?here:L.filter(o=>o.path.startsWith(folder+'/')).map(o=>({id:o.path,folder,name:titleOf(o.path),from:'app',size:bytesAt(o.url),url:o.url}))),...phone.filter(q=>q.folder===folder)];},
  // chosen on the SONGS page: a song id, 'tune' (the built-in one) or '' (all of them take turns; a song picked from this phone counts as chosen)
  pick(folder){const v=st.pick[folder]||'';return v==='tune'||B.songs(folder).some(q=>q.id===v)?v:'';},setPick(folder,id){if(id)st.pick[folder]=id;else delete st.pick[folder];save();tell();},
  // the one that plays next there (null = the built-in tune); step = it's starting now
  next(folder,step=false){const v=B.pick(folder),L=B.songs(folder);if(v==='tune'||!L.length)return null;if(v)return L.find(q=>q.id===v);const i=(st.turn[folder]||0)%L.length;if(step&&L.length>1){st.turn[folder]=(i+1)%L.length;save();}return L[i];},
  // ask GitHub what's in the folder now (at most once a minute unless forced); resolves true when it answered
  refresh(force=false){if(!LIVE())return Promise.resolve(false);if(asking)return asking;if(!force&&Date.now()-asked<60000)return Promise.resolve(!B.error);asked=Date.now();
   asking=(async()=>{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),12000);try{const r=await fetch(`https://api.github.com/repos/${REPO}/git/trees/${BRANCH}:${encodeURIComponent(DIR+key)}?recursive=1`,{cache:'no-store',signal:ctl.signal});
     if(!r.ok)throw new Error(r.status===404?'the song folder is not on GitHub yet':r.status===403||r.status===429?'GitHub wants a break, try again in a while':'GitHub answered '+r.status);
     const j=await r.json(),L=(j.tree||[]).filter(q=>q.type==='blob'&&isSong(q.path)&&q.path.split('/').length===2).map(q=>[q.path,q.sha,q.size]);st.list=L;st.at=Date.now();B.error='';save();
     // songs that left GitHub leave the phone too
     const keep=new Set(L.map(q=>q[1]));for(const [id,v] of await all('files'))if(!String(id).startsWith('phone:')&&v?.key===key&&!keep.has(id)){await del('files',id);await del('info',id);}
     return true;}
    catch(e){B.error=navigator.onLine===false?'no internet':e?.name==='AbortError'?'GitHub is slow right now':String(e?.message||e);return false;}finally{clearTimeout(t);asking=null;tell();}})();return asking;},
  // a song ready to play: {url,a,b,g}. Comes down from GitHub the first time
  async file(q){const r=await B.whole(q);return {...r,first:r.a,a:B.startOf(q,r)};},
  whole(q){const id=factId(q);if(!busy.has(id))busy.set(id,(async()=>{let buf=null,url=q.url,kept=url?null:await get('files',id);
     if(!url&&!kept){buf=await down(q);kept={key,blob:new Blob([buf],{type:KIND[extOf(q.id)]||'audio/mpeg'})};await put('files',id,kept);}
     let info=await get('info',id);if(!info){buf=buf||(url?await(await fetch(url)).arrayBuffer():await kept.blob.arrayBuffer());info=await measure(buf);if(info)await put('info',id,info);else if(!url)info={g:.5,a:0,b:0,odd:true};}
     if(!url){url=urls.get(id)||URL.createObjectURL(kept.blob);urls.set(id,url);}if(info)facts.set(id,info);return {url,g:.4,a:0,b:0,...info};})().catch(e=>{busy.delete(id);throw e;}));return busy.get(id);},
  // fetch ahead what these slots play next, one after the other
  async warm(list=folders){await B.open();for(const f of list){const q=B.next(f);if(q)await B.file(q).catch(()=>{});}},
  // a song from this phone: stays here. Throws when the browser can't play it
  async add(folder,file){await B.open();if(!/^audio\//.test(file.type||'')&&!isSong(file.name))throw new Error('that is not a song file');const buf=await file.arrayBuffer(),info=await measure(buf);if(!info)throw new Error('this browser can\'t play that file');
   const at0=startIn(file.name),n=Math.max(0,...phone.map(q=>q.n))+1,id=`phone:${key}:${Date.now().toString(36)}${n}`,name=titleOf(file.name);await put('files',id,{key,folder,name,n,blob:new Blob([buf],{type:file.type||KIND[extOf(file.name)]||'audio/mpeg'})});await put('info',id,info);facts.set(id,info);phone.push({id,folder,name,from:'phone',size:buf.byteLength,n});if(at0!=null)st.from[id]=at0;B.setPick(folder,id);return id;},
  async remove(id){phone=phone.filter(q=>q.id!==id);const u=urls.get(id);if(u){URL.revokeObjectURL(u);urls.delete(id);}busy.delete(id);await del('files',id);await del('info',id);delete st.from[id];facts.delete(id);save();tell();},
  uploadLink:f=>`https://github.com/${REPO}/upload/${BRANCH}/${DIR}${key}/${f}`};
 async function down(q){const path=DIR+key+'/'+q.id,ok=async b=>b.byteLength===q.size&&[q.sha,''].includes(await gitSha(b));
  try{const r=await fetch(`https://raw.githubusercontent.com/${REPO}/${BRANCH}/${path.split('/').map(encodeURIComponent).join('/')}`,{cache:'no-store'});if(r.ok){const b=await r.arrayBuffer();if(await ok(b))return b;}}catch{}
  const r=await fetch(`https://api.github.com/repos/${REPO}/git/blobs/${q.sha}`,{headers:{Accept:'application/vnd.github.raw+json'}});if(!r.ok)throw new Error('GitHub answered '+r.status);const b=await r.arrayBuffer();if(b.byteLength!==q.size)throw new Error('the song came down broken');return b;}
 books.set(key,B);return B;}
Object.assign(exports,{songBook,measureSamples,isSong,titleOf,startIn,clock,LOUD});
