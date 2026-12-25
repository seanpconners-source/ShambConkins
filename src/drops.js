// Timed drops (src/gifts.js DROPS; owner, Dec 24: Derrick): the owner's phone starts a window on the game's site, and every phone
// that opens the game inside it gets the character. Asked when the game starts and when it comes back on screen, until this
// phone is done with the drop. With no connection nothing happens and it asks again next time. Only the game's own site (or
// a test's local Worker) takes part: a private build must never start the window.
const {DROPS,give,ownerPhone,dropState,setDrop}=require("src/gifts.js");
const {onSite,siteCall,installId}=require("src/scores.js");
let busy=false;
// → [{drop, role:'host'|'guest', added:[ids], until:ms|null}] to announce (until null = the site couldn't be told yet).
// save() is called after each change to the profile. A host whose window starts late gets {role:'host', added:[], late:true}.
async function checkDrops(profile,names,facts,save){
 if(busy||!onSite())return [];busy=true;const out=[];
 try{for(const d of DROPS){const was=dropState(profile,d);if(was==='done')continue;
  const host=was==='given'||ownerPhone(d,profile,names,facts);let added=[];
  if(host&&!was){added=give(profile,d.give);setDrop(profile,d,'given');save();}
  let r=null;try{r=await siteCall('/gifts/'+d.id,host?{install:installId()}:null);}catch{}
  const known=r&&typeof r.open==='boolean';
  if(host){if(known){setDrop(profile,d,'done');save();}if(!was||known)out.push({drop:d,role:'host',added,late:!!was,until:known&&r.open?r.until:null,over:!!known&&!r.open});continue;}
  if(!known||!r.start)continue;// not started yet (or no answer): ask again next time
  if(r.open)added=give(profile,d.give);
  setDrop(profile,d,'done');save();if(added.length)out.push({drop:d,role:'guest',added,until:r.until});}
 }finally{busy=false;}return out;}
// the end of the window in this phone's own time: "Friday 6:40 PM"
const untilText=ms=>new Date(ms).toLocaleString([],{weekday:'long',hour:'numeric',minute:'2-digit'});
Object.assign(exports,{checkDrops,untilText});
