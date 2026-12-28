// HOW LONG? (ROADMAP R28, owner: "board-style games: a full-game option, not only a number of turns"). Table games that stop after a set
// number of rounds let you pick a longer game in the Arcade: chips on the title screen and on the 2-player start card, remembered per
// game (localStorage sc-len-<id>). lengthOf(s,n) in the engine = the picked number (n on the board and in online challenges, which
// always play the short game; 999 = until somebody is out). Games with a menu of their own (Uno, Drinkwater Manor, Rummy, Traitors' Keep,
// Words n' Shit, bowling, baseball, golf) ask there instead.
const LENGTHS={
 'monopoly-speed-die':[['8 rounds',8],['20 rounds',20],['Full game',999]],
 'five-card':[['8 hands',8],['20 hands',20],['Until broke',999]],
 'roulette':[['10 spins',10],['25 spins',25],['Until broke',999]],
 'bond-baccarat':[['10 coups',10],['25 coups',25],['Until broke',999]],
 'blackjack':[['One shoe',1],['Three shoes',3],['Until broke',999]],
 'wopr-grid':[['First to 2',2],['First to 5',5],['First to 10',10]],
 'traitors-guess-who':[['One game',1],['Best of 3',2],['Best of 5',3]]
};
const key=id=>'sc-len-'+id;
const lengthsOf=id=>LENGTHS[id]||null;
function pickedLength(id){const L=LENGTHS[id];if(!L)return null;let v=NaN;try{v=+localStorage.getItem(key(id));}catch{}return L.some(q=>q[1]===v)?v:L[0][1];}
function lengthOf(s,n){const v=s.gameLen;return typeof v==='number'&&v>0?v:n;}
function lengthChips(id,cls){const L=LENGTHS[id];if(!L)return '';listen();const v=pickedLength(id);return `<div class="${cls} len-chips" role="group" aria-label="How long"><small>HOW LONG?</small><div>${L.map(([t,n])=>`<button type="button" data-len="${n}" data-len-id="${id}" class="${n===v?'on':''}" aria-pressed="${n===v}">${t}</button>`).join('')}</div></div>`;}
let on=false;function listen(){if(on||typeof document==='undefined')return;on=true;document.addEventListener('click',ev=>{const b=ev.target.closest?.('[data-len-id]');if(!b)return;ev.preventDefault();ev.stopPropagation();try{localStorage.setItem(key(b.dataset.lenId),b.dataset.len);}catch{}for(const q of b.parentElement.querySelectorAll('[data-len-id]')){q.classList.toggle('on',q===b);q.setAttribute('aria-pressed',q===b);}try{require('src/audio.js').sound('tap');}catch{}},true);}
Object.assign(exports,{LENGTHS,lengthsOf,pickedLength,lengthOf,lengthChips});
