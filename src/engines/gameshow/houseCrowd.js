// THE HOUSE CROWD (owner, Dec 24: "use some of the crowd sounds we are using for deal or no deal in the other gameshows... the ones
// that aren't specific to deal or no deal"). Real studio audience recordings any show can use: applause, cheers and groans. The one
// left out is deal-shout (people yelling DEAL / NO DEAL). Every show mixes these with its own takes; never the same take twice running.
// gain = how much louder than Deal plays them, so they sit next to a show's own clips (its applause is ~5 LU hotter).
let USERP={};try{USERP=require('src/data/userPortraits.js').USER_PORTRAITS||{};}catch{}
const HOUSE={applause:['deal-applause','deal-applause-2','deal-applause-3','deal-applause-4'],cheer:['deal-cheer','deal-cheer-2','deal-cheer-3'],aww:['deal-aww','deal-aww-2','deal-aww-3','deal-aww-4']};
const GAIN={applause:1.45,cheer:1.15,aww:1.2};
const last={};
// every take a show has for a kind: its own <prefix>-<kind>(-2..-4) and the house's. [[key, gain]..]
function crowdTakes(prefix,kind){const own=['','-2','-3','-4'].map(k=>`${prefix}-${kind}${k}`).filter(k=>USERP['music:'+k]).map(k=>[k,1]);
 if(prefix==='deal')return own;const house=(HOUSE[kind]||[]).filter(k=>USERP['music:'+k]).map(k=>[k,GAIN[kind]]);
 // the shows' own cheers and groans are 2 second yells by a few voices: the full house plays most of the time
 return house.concat(own);}
function crowdTake(prefix,kind){const l=crowdTakes(prefix,kind);if(!l.length)return null;const k=prefix+kind,open=l.length>1?l.filter(t=>t[0]!==last[k]):l,t=open[Math.floor(Math.random()*open.length)];last[k]=t[0];return {key:t[0],gain:t[1]};}
Object.assign(exports,{HOUSE,GAIN,crowdTakes,crowdTake});
