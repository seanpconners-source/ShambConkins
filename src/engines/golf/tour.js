// The Pro Tour season as plain data (Node-testable): the career record, the field of an event, its hole by hole scores, pay and gear.
const {EVENTS,REGULARS,FIELD,PAY,GEAR}=require('src/data/golfTour.js');
const {rng}=require('src/engines/golf/courses.js');
const fresh=()=>({season:1,event:0,money:0,earned:0,gear:{driver:0,irons:0,wedges:0,putter:0},wins:{},titles:0,rounds:0,best:{}});
const int=(v,lo,hi,d)=>Number.isInteger(v)?Math.max(lo,Math.min(hi,v)):d;
function valid(v){const o=fresh();if(!v||typeof v!=='object'||Array.isArray(v))return o;o.season=int(v.season,1,99,1);o.event=int(v.event,0,EVENTS.length-1,0);o.money=int(v.money,0,1e9,0);o.earned=int(v.earned,0,1e9,0);o.titles=int(v.titles,0,99,0);o.rounds=int(v.rounds,0,1e6,0);
 for(const k of Object.keys(GEAR))o.gear[k]=int(v.gear&&v.gear[k],0,GEAR[k].steps.length-1,0);for(const e of EVENTS){const n=v.wins&&v.wins[e.id];if(Number.isInteger(n)&&n>0)o.wins[e.id]=Math.min(n,999);}
 for(const k of ['pin','drive','range','skins']){const n=v.best&&v.best[k];if(typeof n==='number'&&isFinite(n)&&n>0)o.best[k]=Math.min(n,1e9);}return o;}
// the field: the event's stars first, then regulars; you are one of the 16
function field(ev,season,seed,skip=[]){const r=rng('field:'+ev.id+':'+season+':'+seed),sk=new Map(REGULARS),out=[],add=id=>{if(!id||skip.includes(id)||out.some(q=>q.id===id))return;out.push({id,skill:sk.get(id)??.5,scores:[]});};
 if(ev.final)add(ev.final);for(const id of ev.star)add(id);const rest=REGULARS.map(q=>q[0]).filter(id=>!out.some(o=>o.id===id));while(out.length<FIELD-1&&rest.length)add(rest.splice(Math.floor(r()*rest.length),1)[0]);return out.slice(0,FIELD-1);}
// one rival's score on a hole, relative to par: better players and harder events shift it down; now and then something goes wrong
function rivalHole(ev,season,q,par,r){const hard=Math.min(1,ev.edge+.1*(season-1)),mean=.95-hard*.62-q.skill*.62,g=(r()+r()+r()-1.5)*1.5;let d=Math.round(mean+g);if(r()<.05-.03*q.skill)d+=2;return Math.max(par===3?-2:-2,Math.min(4,d));}
// everybody's card for the event (same season + try = same scores)
function simField(ev,pars,season,seed,skip){const F=field(ev,season,seed,skip);F.forEach((q,i)=>{const r=rng(ev.id+':'+season+':'+seed+':'+q.id);q.scores=pars.map(p=>rivalHole(ev,season,q,p,r));void i;});return F;}
const sum=(a,n=a.length)=>a.slice(0,n).reduce((x,y)=>x+y,0);
// the board after `thru` holes: rows sorted by score, ties share a place; me = {scores}
function board(F,me,thru){const rows=[{me:true,id:null,total:sum(me,thru)},...F.map(q=>({id:q.id,total:sum(q.scores,thru)}))].sort((a,b)=>a.total-b.total||(a.me?-1:b.me?1:0));let pl=1;rows.forEach((q,i)=>{if(i&&q.total!==rows[i-1].total)pl=i+1;q.place=pl;});rows.forEach(q=>{q.tie=rows.filter(o=>o.place===q.place).length>1;});return rows;}
const pay=(ev,season,place)=>Math.round(ev.purse*(1+.25*(season-1))*(PAY[place-1]||.03)/10)*10;
// what the gear in the bag does to a club and a shot
const gearK=(T,k)=>GEAR[k].steps[T.gear[k]].k;
function clubWith(T,club){if(!T||club.kind==='putter')return club;const k=club.id==='dr'?gearK(T,'driver'):club.kind==='wood'?gearK(T,'driver')*.7:0;return k?{...club,v:+(club.v*(1+k)).toFixed(3)}:club;}
const curveWith=(T,c)=>T?c*(1-gearK(T,'irons')):c;
Object.assign(exports,{fresh,valid,field,simField,board,pay,gearK,clubWith,curveWith,sum});
