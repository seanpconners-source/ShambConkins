// The Fresh Prince of Persia: the palace, our own maps (letters: engines/persia/sim.js). Every map is proven by tests/persia-sim.mjs.
// a row written as 'column:tiles column:tiles ...', everything between is empty
const R=(w,...rows)=>rows.map(q=>{const a=Array(w).fill(' ');for(const s of q.split(' ')){if(!s)continue;const i=s.indexOf(':');[...s.slice(i+1)].forEach((c,k)=>{a[+s.slice(0,i)+k]=c;});}return a.join('');});
const LEVELS=[
 {name:'The Cell',area:'dungeon',say:'Three storeys under the palace. The lock is old and so is the floor.',link:{o1:['g1'],e1:['d1']},coins:1,hold:5,
  map:['##################################',
       '#@_t__             __o_t_g__h__  #',
       '#####____t__~_  ___t__######    e#',
       '########^*____________t#####_d_t_#']},
 {name:'A Borrowed Blade',area:'dungeon',say:'Somebody left a sword on the top floor. The guard on the middle one still has his.',link:{o1:['g1'],e1:['d1']},coins:1,hold:6,guards:[{sk:.16,hp:3,look:1}],
  map:['#_S_t__ ~_ ___t_                 #####',
       '####### ####  _____w___g_G__t__ _e__#',
       '#@_t___h____o__*____^__######__d_t__#']},
 {name:'Old Bones',area:'dungeon',say:'They were guards once. They have not been told to stop.',link:{o1:['g1'],o2:['g1'],e1:['d1']},coins:2,hold:7,guards:[{hp:1,sk:.2},{hp:1,sk:.3}],sword:true,
  map:['#@_t____X___t__             #########',
       '#######^*#####~_____K_t_o_  h_t_~_###',
       '#  t____g___      _o__  #####_~~___e#',
       '#d_###################_*_X__K_^__t__#']},
{name:'The Kitchens',area:'palace',say:'First floor of the palace proper. The brass plate opens the way. The other brass plate shuts it.',link:{o1:['g1'],c1:['g1'],e1:['d1']},coins:2,hold:5,guards:[{sk:.3,hp:3,look:2},{sk:.36,hp:4,look:2}],sword:true,
  map:R(40,'0:#__t_^_~_~_t___ 18:_*','0:#__####### 14:______ 21:w_G_k_H# 30:~~~ 34:_t_e_#','0:#@____t___ 12:__###### 28:____ 34:######','0:######*__^______o_X__c__g_G__h______d__#')},
 {name:'The Hanging Garden',area:'garden',say:'Roses, a feather in a bottle, and a very long way down.',link:{o1:['g1'],e1:['d1']},coins:1,hold:7,guards:[{sk:.42,hp:4,look:3}],sword:true,
  map:R(42,'0:#__f 41:#','0:#___ 26:~~ 30:___t____','0:#@_t__ 14:__ 22:__k 33:##### 38:~e__#','0:######_t_ 18:_*_ 30:######','0:#########^^^^^____t__G_d_g__o___h_______##')},
 {name:'Captain of the Watch',area:'palace',say:'He has a good sword, a big hat, and strong views about visitors.',link:{o1:['g1'],o2:['g2'],e1:['d1']},coins:2,hold:6,guards:[{sk:.34,hp:3,look:2},{sk:.66,hp:5,look:4}],sword:true,
  map:R(34,'0:# 8:_t__X_*X___ 21:_H_#','0:#_t___ 7:~______t 19:____w__ 27:__*_#','0:#@_t__G___t_o__g____h_#### 26:~~~~_#','0:#_d_e____k__g__o____B____s____t_#')},
 {name:'The Mirror',area:'tower',say:'He looks like you, he fights like you, and he cannot stand being ignored.',link:{o1:['g1'],e1:['d1']},coins:1,hold:9,guards:[{sk:.8,hp:4,look:0}],sword:true,
  map:R(36,'0:#d_e____M___w_g_t___','0:#################_t_____~__ 29:__o__#','0:#_H__t_ 9:~~~ 14:____X___ 24:__X_ 31:_*_#','0:# 8:__ 12:___ 17:__ 21:t___','0:#@_t___^^____^^^^______^^^^____h__#')},
 {name:'The Clockwork Stair',area:'tower',say:'Every blade in the tower keeps perfect time. Try to as well.',link:{o1:['g2'],c1:['g2'],o2:['g1'],e1:['d1']},coins:1,hold:9,guards:[{sk:.5,hp:4,look:4}],sword:true,
  map:R(32,'0:#_d___G____k____ 19:_______','4:____X__t__g__ 20:~~~ 25:____e_#','0:#_*__X__X__o____ 19:__ 23:____ 31:#','0:#@_t___X_X__o_c___g_X_^__t__#')},
 {name:'Loose Ends',area:'tower',say:'The door is right there. The way to open it is on the roof, and the roof is coming down.',link:{e1:['d1']},coins:1,hold:8,guards:[{hp:1,sk:.4},{sk:.55,hp:4,look:4}],sword:true,
  map:R(42,'15:_~~~~_t_~~~~~___H','5:t__ 10:___ 35:~~___e#','0:#____ 8:_______ 35:__','0:#@______________K__X____*____G____d____#')},
 {name:'The Sorcerer’s Hour',area:'tower',say:'One hourglass, one sorcerer, one of you. The princess is keeping score.',link:{o1:['g1'],e1:['d1']},coins:1,hold:7,guards:[{sk:.74,hp:7,look:5},{sk:.5,hp:4,look:4}],sword:true,boss:true,
  map:R(38,'0:#d_e___w___B___s___t_','0:#####################____~~~___t__','20:~_~ 26:__X__ 33:___*#','0:#__H_t_ 10:~~ 14:______ 24:____G__#','0:#@_t___o_X_g__^^^^____h____#')}];
Object.assign(exports,{LEVELS});
