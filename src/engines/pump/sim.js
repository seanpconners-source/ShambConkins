// The Real Housewives: Pump It Up (id housewives-pump): the rules. A bicycle pump, made-up cartoon Housewives and three balloons on each of them:
// lips, hair, cheeks. Bigger is better, too big is a bang. Push your luck, then call for the photo.
//   w=make(n,{seed}) · pump(w,k,v) a downstroke: k = how far (0..1), v = how hard (1 = normal) · sel(w,part) · photo(w) · step(w,dt) · w.ev
// Every part has a hidden limit; tension(w,part) = how close it is, and that's what the picture shows (blush, wobble, sweat, squeal).
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),PARTS=['lips','hair','cheeks'];
// lim: shift of the limits; leak: air lost a second; jump: how much a hard stroke hurts; lie: how badly the signs show; t: seconds in the chair
const WIVES=[
 {id:'tiffani',name:'Tiffani-Ann',city:'Scottsdale-ish',line:'I didn’t come here to make friends. I came here with a lawyer.',lim:.02,leak:0,jump:1,lie:0,kind:'easy-going, for a Tuesday'},
 {id:'brunella',name:'Countess Brunella',city:'The Upper East Side',line:'Money can’t buy you class, but it did buy me this chair.',lim:.16,leak:0,jump:.8,lie:.25,kind:'tough skin, hides it well'},
 {id:'dorindalee',name:'Dorinda-Lee',city:'The Berkshires, loudly',line:'I decorated. I cooked. I am not finished.',lim:-.04,leak:0,jump:1.9,lie:0,kind:'startles: slow strokes only'},
 {id:'vickilynn',name:'Vicki-Lynn',city:'Behind the gates',line:'I built a whole business out of other people’s accidents.',lim:.04,leak:.03,jump:1,lie:0,kind:'leaks: keep going'},
 {id:'gisella',name:'Gisella',city:'New Jersey',line:'Family is everything. That is why there are cameras on them.',lim:-.1,leak:0,jump:1.2,lie:0,kind:'thin skin'},
 {id:'kandace',name:'Kandace',city:'Atlanta, honey',line:'I am the peach, the pit and the whole tree.',lim:.1,leak:.012,jump:1,lie:.15,kind:'big hair, bigger limits'},
 {id:'portia',name:'Portia St. Clair',city:'Beverly Hills adjacent',line:'My husband is a doctor. This is his whole portfolio.',lim:.2,leak:0,jump:1.5,lie:.4,kind:'had work done: the signs lie'},
 {id:'heatherly',name:'Heatherly',city:'Salt Lake',line:'I have a binder. You are in the binder.',lim:0,leak:.02,jump:1.1,lie:.1,kind:'keeps a binder'},
 {id:'ramonia',name:'Ramonia',city:'The Hamptons',line:'My eyes are not crazy. They are thorough.',lim:-.06,leak:0,jump:1.7,lie:.2,kind:'jumpy'},
 {id:'karenza',name:'Grande Dame Karenza',city:'Potomac',line:'I don’t follow gossip. Gossip has my address.',lim:.12,leak:.02,jump:1.2,lie:.3,kind:'never lets it show'}];
const EPISODES=[
 {name:'The Launch Party',say:'Three guests, one pump, a photographer who is paid by the hour.',room:'party',n:3,goal:7600,t:22,mod:null},
 {name:'Lunch, Allegedly',say:'Nobody has eaten since 2009. The bread is a prop.',room:'party',n:4,goal:10200,t:21,mod:null},
 {name:'Wine Country',say:'It is eleven in the morning. Everybody leaks a little.',room:'vineyard',n:4,goal:9100,t:20,mod:'leak'},
 {name:'The Charity Gala',say:'They are raising awareness. Nobody has asked of what.',room:'gala',n:4,goal:12400,t:19,mod:'even'},
 {name:'Girls’ Trip',say:'A boat with one bathroom. The sea does half of the pumping for you.',room:'yacht',n:5,goal:12600,t:18,mod:'wave'},
 {name:'She Brought Receipts',say:'Somebody printed the messages. Everybody is on edge.',room:'gala',n:5,goal:13800,t:18,mod:'jumpy'},
 {name:'The Table',say:'It is a very nice table. It will not stay where it is.',room:'jersey',n:5,goal:12900,t:17,mod:'thin'},
 {name:'Desert Healing Retreat',say:'A shaman, a sound bath, two lawsuits. It is hot, and hot air rises.',room:'desert',n:5,goal:15800,t:16,mod:'heat'},
 {name:'The Reunion, Part One',say:'Same couch, new faces. New new faces.',room:'reunion',n:6,goal:16000,t:15,mod:null},
 {name:'The Reunion, Part Nine',say:'They are still on the couch. So is the pump.',room:'reunion',n:6,goal:16600,t:14,mod:'all'}];
const MOD={leak:'Everybody leaks today.',even:'Matching is everything: an even look pays double.',wave:'The sea pumps too.',jumpy:'Hard strokes hurt more.',thin:'Everybody has thin skin tonight.',heat:'It is hot: air grows by itself.',all:'All of it, at once.'};
const has=(E,m)=>E.mod===m||E.mod==='all';
function seat(w){const E=w.E,W=WIVES[w.list[w.i]],r=w.r;w.wife=W;w.air={lips:.16,hair:.16,cheeks:.16};w.lim={};for(const p of PARTS)w.lim[p]=clamp(.98+W.lim-(has(E,'thin')?.1:0)+(r()-.5)*.42,.6,1.4);w.jolt={lips:0,hair:0,cheeks:0};w.sel=w.sel||'lips';w.left=E.t;w.state='chair';w.st=0;w.popped=null;w.shot=null;w.strokes=0;w.ev.push(['seat',W.id]);}
function make(n,{seed=1,guests=0,first=0}={}){const E=EPISODES[n%EPISODES.length],r=rng(seed*6151+n*97+5),k=guests||E.n,pool=WIVES.map((_,i)=>i);for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
 if(n===0&&!first)pool.splice(0,pool.length,0,5,1,2,3,4,6,7,8,9);const w={n,E,r,list:pool.slice(0,k),i:0,t:0,score:0,bank:[],pops:0,tape:1,combo:0,ev:[],over:null,sel:'lips',goal:Math.round(E.goal*(k/E.n))};seat(w);w.ev.length=0;return w;}
const tension=(w,p)=>(w.air[p]+w.jolt[p])/w.lim[p];
// what the player sees: the real tension, dulled by a wife who hides it
const shown=(w,p)=>{const k=tension(w,p),l=w.wife.lie;return k-l*.16*clamp((k-.55)*2.4,0,1);};
const value=(w,p)=>Math.round(1000*Math.pow(clamp(w.air[p],0,1.6),1.75));
function worth(w){const a=PARTS.map(p=>w.air[p]),lo=Math.min(...a),hi=Math.max(...a),base=PARTS.reduce((t,p)=>t+value(w,p),0),even=lo>.5&&hi-lo<.16,edge=PARTS.filter(p=>tension(w,p)>.88).length;return {base,even:even?Math.round(base*(has(w.E,'even')?.5:.25)):0,edge:edge*250,total:0,edges:edge};}
function pop(w,p){if(w.tape>0){w.tape--;w.air[p]*=.62;w.jolt[p]=0;w.combo=0;w.ev.push(['tape',p]);return;}
 w.popped=p;w.pops++;w.combo=0;w.state='bang';w.st=0;w.air[p]=0;w.bank.push({id:w.wife.id,v:0,pop:p});w.ev.push(['pop',p,w.wife.id]);}
function pump(w,k,v=1){if(w.over||w.state!=='chair')return false;k=clamp(k,0,1);if(k<.12)return false;const p=w.sel,hard=Math.max(0,v-1),J=w.wife.jump*(has(w.E,'jumpy')?1.5:1);w.strokes++;w.air[p]+=k*(.062+.02*clamp(v,.4,2));w.jolt[p]=Math.min(.34,w.jolt[p]*.55+hard*.085*J*k);w.ev.push(['pump',p,k,v]);if(tension(w,p)>=1)pop(w,p);return true;}
function sel(w,p){if(!PARTS.includes(p)||w.state!=='chair')return false;if(w.sel!==p){w.sel=p;w.ev.push(['sel',p]);}return true;}
function photo(w,late=false){if(w.over||w.state!=='chair')return null;const q=worth(w);w.combo++;const m=1+Math.min(4,w.combo-1)*.1;q.mult=m;q.total=Math.round((q.base+q.even+q.edge)*m*(late?.8:1));q.late=late;w.score+=q.total;w.shot=q;w.bank.push({id:w.wife.id,v:q.total});w.state='flash';w.st=0;w.ev.push(['photo',q]);return q;}
function step(w,dt){w.ev.length=0;if(w.over)return;w.t+=dt;w.st+=dt;const E=w.E;
 if(w.state==='chair'){w.left-=dt;for(const p of PARTS){w.jolt[p]=Math.max(0,w.jolt[p]-dt*.5);const lk=w.wife.leak+(has(E,'leak')?.018:0);if(lk&&w.air[p]>.16)w.air[p]=Math.max(.16,w.air[p]-lk*dt*w.air[p]);if(has(E,'heat')&&w.air[p]>.3)w.air[p]+=.011*dt;if(has(E,'wave')&&w.air[p]>.3)w.jolt[p]=Math.max(w.jolt[p],Math.max(0,Math.sin(w.t*1.9))*.06);if(w.state==='chair'&&tension(w,p)>=1)pop(w,p);}
  const s=Math.ceil(w.left);if(s<=5&&s>0&&s!==w.lastS){w.lastS=s;w.ev.push(['tick',s]);}if(w.state==='chair'&&w.left<=0)photo(w,true);}
 else if(w.st>(w.state==='bang'?3.1:2.5)){w.i++;if(w.i>=w.list.length){const won=w.score>=w.goal;w.over={won};w.ev.push([won?'won':'lost']);}else seat(w);}}
const stars=w=>!w.over?.won?0:1+(w.score>=w.goal*1.25?1:0)+(w.score>=w.goal*1.5&&!w.pops?1:0);
// s 0..1: how well it reads the signs and how far it dares to go
function bot(w,s,mem,dt){if(w.state!=='chair')return;mem.t=(mem.t||0)-dt;if(mem.k!==w.i){mem.k=w.i;mem.aim={};for(const p of PARTS)mem.aim[p]=.8+.12*s+(w.r()-.5)*(.34*(1-s))-(has(w.E,'wave')?.08:0);mem.t=.5;}if(mem.t>0)return;mem.t=.3+.35*(1-s)+w.r()*.1;
 const open=PARTS.filter(p=>shown(w,p)+w.wife.lie*(s>.8?.12:0)<mem.aim[p]&&w.air[p]<1.5).sort((a,b)=>w.air[a]-w.air[b])[0];if(!open||w.left<.8){photo(w);return;}sel(w,open);const k=shown(w,open);pump(w,k>.72?.45:.95,k>.6?.8:1+.4*(1-s)*w.r());}
Object.assign(exports,{WIVES,EPISODES,PARTS,MOD,make,pump,sel,photo,step,tension,shown,worth,value,stars,bot});
