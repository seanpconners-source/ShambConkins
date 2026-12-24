// Horde level 2, "Drop Zone Six": tables for the space marine stage (weapons, gear, marine classes, six sectors, about 40
// enemies, modes). Same shapes as src/engines/hordeData.js so horde.js can run either set. Pure data.
const HD=require("src/engines/hordeData.js");
const MAX_LEVEL=8;
const WEAPONS={
 rifle:{name:'Pulse Rifle',icon:'rifle',kind:'rifle',pass:'coolant',desc:'Sixty rounds, then a reload. Watch the counter over your head.',
  base:{dmg:5,cd:.1,mag:60,reload:1.5,speed:820,life:.56,pierce:0,kb:45,spread:.07,nade:0},
  lv:[['+30% damage',{dmgx:1.3}],['+20 rounds',{mag:20}],['Reloads 25% faster',{reloadx:.75}],['Rounds pierce 1',{pierce:1}],['+30% damage',{dmgx:1.3}],['Fires 20% faster',{cdx:.8}],['+30 rounds, +20% damage',{mag:30,dmgx:1.2}]],
  evo:{name:'Over & Under',text:'Every reload lobs three grenades.',set:{nade:3},mul:{dmg:1.5,reload:.7},add:{mag:30,pierce:1}}},
 smart:{name:'Smart Gun',icon:'smart',kind:'smart',pass:'intel',desc:'Aims itself. Hoses a stream of tracers from target to target.',
  base:{dmg:4,cd:.075,dur:1.8,gap:1.8,speed:900,life:.6,pierce:1,kb:30,turn:5,count:1},
  lv:[['+30% damage',{dmgx:1.3}],['Fires for longer',{durx:1.3}],['Turns faster, shorter gap',{turn:3,gapx:.8}],['Pierces 1 more',{pierce:1}],['+30% damage',{dmgx:1.3}],['Shorter gap',{gapx:.7}],['Second barrel',{count:1}]],
  evo:{name:'Two At Once',text:'Never stops firing, four barrels wide.',set:{gap:0},mul:{dmg:1.35},add:{count:2,pierce:2,turn:4}}},
 knocker:{name:'Door Knocker',icon:'knocker',kind:'shot',pass:'driver',desc:'A double-barrelled shotgun. Very loud, very close.',
  base:{dmg:7,cd:1.45,count:5,spread:.62,speed:640,life:.25,pierce:0,kb:210,size:3.4},
  lv:[['+2 pellets',{count:2}],['+25% damage',{dmgx:1.25}],['+2 pellets',{count:2}],['Reloads 15% faster',{cdx:.85}],['Pierces 1, +2 pellets',{count:2,pierce:1}],['+30% damage',{dmgx:1.3}],['+3 pellets',{count:3}]],
  evo:{name:'Knock Knock',text:'Twenty burning pellets, front and back.',set:{count:20,spread:1.1,pierce:3,life:.36,burn:1,both:1},mul:{dmg:1.4,cd:.8}}},
 bigone:{name:'The Big One',icon:'bigone',kind:'orb',pass:'core',desc:'A slow ball of plasma that zaps everything it passes.',
  base:{dmg:7,tick:.16,cd:8,speed:120,life:3,range:150,links:4,boom:70,br:110,count:1},
  lv:[['Zaps 2 more',{links:2}],['+30% damage',{dmgx:1.3}],['Charges 15% faster',{cdx:.85}],['+25% reach',{rangex:1.25}],['Zaps 2 more',{links:2}],['+35% damage',{dmgx:1.35}],['Bigger finish',{boomx:1.8,brx:1.3}]],
  evo:{name:'The Bigger One',text:'Two orbs, longer reach, one enormous bang each.',set:{},mul:{dmg:1.6,range:1.35,boom:2.4,br:1.4,cd:.8},add:{count:1,links:5}}},
 arc:{name:'Arc Blade',icon:'arc',kind:'slash',pass:'crystal',desc:'A blade of light. Cuts a wide arc through whatever is closest.',
  base:{dmg:13,cd:1,range:98,arc:1.9,kb:120,both:0},
  lv:[['+20% reach',{rangex:1.2}],['+30% damage',{dmgx:1.3}],['Swings 15% faster',{cdx:.85}],['Also cuts behind you',{both:1}],['+25% damage',{dmgx:1.25}],['+20% reach',{rangex:1.2}],['+30% damage, faster',{dmgx:1.3,cdx:.85}]],
  evo:{name:'Full Circle',text:'One long blade, all the way round, very fast.',set:{arc:6.4,both:0},mul:{dmg:1.8,range:1.25,cd:.7}}},
 splinter:{name:'Splinter Gun',icon:'splinter',kind:'splinter',pass:'dice',desc:'Pink shards that chase their target. Six in one body and it pops.',
  base:{dmg:3,cd:2,burst:6,rate:.07,speed:380,life:1.7,turn:6,need:6,pop:34,pr:58,kb:10},
  lv:[['+2 shards',{burst:2}],['+30% damage',{dmgx:1.3}],['Bigger pop',{popx:1.4,prx:1.15}],['Reloads 20% faster',{cdx:.8}],['+3 shards',{burst:3}],['+30% damage',{dmgx:1.3}],['Pops at 4',{need:-2}]],
  evo:{name:'Glass Garden',text:'Every pop throws shards at the neighbours.',set:{chain:4},mul:{pop:1.8,dmg:1.4,cd:.7},add:{burst:5}}},
 disc:{name:'Return Disc',icon:'disc',kind:'boomerang',pass:'boots',desc:'A spinning plasma disc that always comes home.',
  base:{dmg:12,cd:1.8,count:1,range:240,speed:420,size:13,kb:90,all:0},
  lv:[['+25% damage',{dmgx:1.25}],['Flies farther',{rangex:1.2}],['+1 disc',{count:1}],['Faster and bigger',{speedx:1.2,sizex:1.2}],['+30% damage',{dmgx:1.3}],['+1 disc',{count:1}],['Throws 20% faster',{cdx:.8}]],
  evo:{name:'Ring Cycle',text:'Huge discs, wider throws, one more of them.',set:{},mul:{dmg:1.9,size:1.7,range:1.25},add:{count:1}}},
 laser:{name:'Mining Laser',icon:'laser',kind:'beam',pass:'battery',desc:'A cutting beam that sweeps across the crowd. Goes through everyone.',
  base:{dmg:6,tick:.09,cd:2.3,dur:.8,len:300,w:10,sweep:.8,count:1},
  lv:[['+30% damage',{dmgx:1.3}],['Longer beam',{lenx:1.25}],['Fires 15% sooner',{cdx:.85}],['Wider sweep',{sweep:.5,durx:1.2}],['+30% damage',{dmgx:1.3}],['Thicker beam',{wx:1.6}],['Second beam behind you',{count:1}]],
  evo:{name:'Safety Off',text:'Four beams and a wide, wide sweep.',set:{count:4,sweep:1.7},mul:{dmg:1.5,len:1.2,dur:1.3}}},
 flame:{name:'Flamethrower',icon:'flame',kind:'cone',pass:'stim',desc:'A cone of fire. Whatever walks out of it is still burning.',
  base:{dmg:3.4,tick:.12,range:130,arc:.75,dur:1.7,gap:1.1,burn:2},
  lv:[['+20% reach',{rangex:1.2}],['+30% damage',{dmgx:1.3}],['Burns for longer',{burn:2}],['Shorter gap',{gapx:.7}],['Wider cone',{arc:.3}],['+30% damage',{dmgx:1.3}],['+20% reach, shorter gap',{rangex:1.2,gapx:.7}]],
  evo:{name:'Weather System',text:'Fire in front, fire behind, no gaps, pools on the floor.',set:{gap:0,both:1,pools:1},mul:{dmg:1.6,range:1.2}}},
 sentry:{name:'Sentry Turret',icon:'sentry',kind:'sentry',pass:'plate',desc:'Drops a turret that covers your back until its belt runs out.',
  base:{dmg:5,cd:8,dur:6.5,rate:.2,range:270,count:1,pierce:0,max:2},
  lv:[['+30% damage',{dmgx:1.3}],['Lasts longer',{durx:1.3}],['Fires 25% faster',{ratex:.75}],['Deploys 20% faster, 3 at a time',{cdx:.8,max:1}],['Rounds pierce 1',{pierce:1}],['+35% damage',{dmgx:1.35}],['Two at once',{count:1,max:1}]],
  evo:{name:'Family of Four',text:'More turrets, longer belts, and they explode when empty.',set:{boom:80},mul:{dmg:1.5,dur:1.4},add:{max:2}}},
 junk:{name:'Junk Cannon',icon:'junk',kind:'junk',pass:'tractor',desc:'Picks up whatever is lying around and fires it through the queue.',
  base:{dmg:30,cd:1.9,count:1,speed:560,life:1,size:15,pierce:4,kb:420},
  lv:[['+30% damage',{dmgx:1.3}],['Pierces 3 more',{pierce:3}],['Fires 15% faster',{cdx:.85}],['+1 junk',{count:1}],['+30% damage',{dmgx:1.3}],['Bigger junk',{sizex:1.35}],['+1 junk, pierces 3 more',{count:1,pierce:3}]],
  evo:{name:'Everything Must Go',text:'Furniture, engines, a piano. All of it explodes.',set:{boom:46},mul:{dmg:1.7,size:1.3},add:{count:1}}},
 nuke:{name:'Pocket Nuke',icon:'nuke',kind:'grenade',pass:'plate2',desc:'Shoulder-fired. Finds the biggest crowd. Look away.',
  base:{dmg:52,cd:5,count:1,radius:104,fuse:.35,range:290,split:0},
  lv:[['Bigger blast',{radiusx:1.18}],['+30% damage',{dmgx:1.3}],['Loads 15% faster',{cdx:.85}],['Bigger blast',{radiusx:1.18}],['+30% damage',{dmgx:1.3}],['Loads 15% faster',{cdx:.85}],['+1 nuke',{count:1}]],
  evo:{name:'From Orbit',text:'Each one splits into three more. Just to be thorough.',set:{split:1},mul:{dmg:1.9,radius:1.2}}},
 strike:{name:'Orbital Strike',icon:'strike',kind:'strike',pass:'beacon',desc:'The ship upstairs picks its own targets.',
  base:{dmg:20,cd:2.1,count:1,radius:44,range:380,chain:0},
  lv:[['+1 strike',{count:1}],['+30% damage',{dmgx:1.3}],['Strikes 15% faster',{cdx:.85}],['+1 strike',{count:1}],['Bigger blast',{radiusx:1.3}],['+30% damage',{dmgx:1.3}],['+1 strike',{count:1}]],
  evo:{name:'Broadside',text:'The whole fleet joins in, and the blasts arc across.',set:{chain:1},mul:{dmg:1.6,cd:.8},add:{count:3}}},
 drones:{name:'Helper Drones',icon:'drones',kind:'orbit',pass:'patch',desc:'Two small robots that love you and bump into everybody else.',
  base:{dmg:8,count:2,radius:80,spd:2.6,dur:3.4,gap:2,hitcd:.5,size:13,kb:70},
  lv:[['+25% damage',{dmgx:1.25}],['+1 drone',{count:1}],['Wider and faster',{radius:14,spd:.4}],['+1 drone',{count:1}],['Batteries last 30% longer',{durx:1.3}],['+1 drone',{count:1}],['+30% damage, shorter gap',{dmgx:1.3,gapx:.7}]],
  evo:{name:'Drone Union',text:'Eight drones that never clock off.',set:{count:8,gap:0},mul:{dmg:1.5}}},
 field:{name:'Static Field',icon:'field',kind:'aura',pass:'battery2',desc:'A crackling bubble round you. Slows and shocks whatever steps in.',
  base:{dmg:4,tick:.5,radius:74,slow:.22,heal:0},
  lv:[['Bigger bubble',{radiusx:1.25}],['+35% damage',{dmgx:1.35}],['Slows 32%',{slow:.1}],['Bigger bubble',{radiusx:1.2}],['+35% damage',{dmgx:1.35}],['Ticks faster',{tickx:.75}],['Slows 47%, +30% damage',{slow:.15,dmgx:1.3}]],
  evo:{name:'Personal Storm',text:'Wider, meaner, and it patches you up.',set:{heal:.8},mul:{radius:1.4,dmg:2}}},
 charge:{name:'Charge Cannon',icon:'charge',kind:'charge',pass:'driver2',desc:'Holds its breath, then fires one huge round through the whole line.',
  base:{dmg:36,cd:2.2,count:1,speed:520,life:1.2,size:15,pierce:99,kb:160},
  lv:[['+30% damage',{dmgx:1.3}],['Bigger shot',{sizex:1.3}],['Charges 15% faster',{cdx:.85}],['+30% damage',{dmgx:1.3}],['+1 shot',{count:1}],['Charges 15% faster',{cdx:.85}],['+40% damage, bigger',{dmgx:1.4,sizex:1.2}]],
  evo:{name:'Full Power',text:'Three giant shots that leave fire where they land.',set:{burn:1},mul:{dmg:1.6,size:1.4,cd:.85},add:{count:1}}}
};
// evolution partners share the 14 pieces of gear
for(const [k,v] of [['plate2','plate'],['battery2','battery'],['driver2','driver']])for(const w of Object.values(WEAPONS))if(w.pass===k)w.pass=v;
const WEAPON_IDS=Object.keys(WEAPONS);
const PASSIVES={
 stim:{name:'Stim Pack',icon:'stim',max:5,text:'+12% damage',eff:(l,s)=>{s.might+=.12*l;}},
 plate:{name:'Armor Plate',icon:'plate',max:5,text:'Take 1 less damage per hit',eff:(l,s)=>{s.armor+=l;}},
 battery:{name:'Suit Battery',icon:'battery',max:5,text:'+15% max health',eff:(l,s)=>{s.maxHp+=.15*l;}},
 patch:{name:'Field Patch',icon:'patch',max:5,text:'Heal +0.6 health per second',eff:(l,s)=>{s.regen+=.6*l;}},
 coolant:{name:'Coolant',icon:'coolant',max:5,text:'Weapons recharge 8% faster',eff:(l,s)=>{s.cd*=Math.pow(.92,l);}},
 crystal:{name:'Focus Crystal',icon:'crystal',max:5,text:'+10% weapon area',eff:(l,s)=>{s.area+=.1*l;}},
 driver:{name:'Mass Driver',icon:'driver',max:5,text:'+12% projectile speed, +4% damage',eff:(l,s)=>{s.pspeed+=.12*l;s.might+=.04*l;}},
 core:{name:'Spare Core',icon:'core',max:5,text:'Effects last 12% longer',eff:(l,s)=>{s.dur+=.12*l;}},
 tractor:{name:'Tractor Beam',icon:'tractor',max:5,text:'+30% pickup range',eff:(l,s)=>{s.magnet+=.3*l;}},
 dice:{name:'Lucky Dice',icon:'dice',max:5,text:'More crits, drops and card choices',eff:(l,s)=>{s.luck+=l;}},
 intel:{name:'Field Intel',icon:'intel',max:5,text:'+8% experience',eff:(l,s)=>{s.growth+=.08*l;}},
 boots:{name:'Jump Boots',icon:'boots',max:5,text:'Move 7% faster',eff:(l,s)=>{s.move+=.07*l;}},
 wallet:{name:'Fat Wallet',icon:'wallet',max:5,text:'+12% coins and score',eff:(l,s)=>{s.greed+=.12*l;}},
 beacon:{name:'Clone Voucher',icon:'beacon',max:2,text:'Come back to life once more',eff:(l,s)=>{s.revive+=l;}},
 // endless upgrades once everything else is maxed (30 minutes is a long time)
 ocdmg:{name:'Overclock: Damage',icon:'over',max:99,oc:1,text:'+5% damage',eff:(l,s)=>{s.might+=.05*l;}},
 ochp:{name:'Overclock: Health',icon:'over',max:99,oc:1,text:'+6% max health',eff:(l,s)=>{s.maxHp+=.06*l;}},
 ocarea:{name:'Overclock: Area',icon:'over',max:99,oc:1,text:'+3% area, +1% faster weapons',eff:(l,s)=>{s.area+=.03*l;s.cd*=Math.pow(.99,l);}}
};
const PASSIVE_IDS=Object.keys(PASSIVES);
// ---------- marine classes: the body you wear, the gun you land with, one perk ----------
const CLASSES={
 rifleman:{name:'Rifleman',w:'rifle',perk:'Quick hands',text:'Reloads and recharges 8% faster, +1 armor.',eff:s=>{s.cd*=.92;s.armor+=1;}},
 shield:{name:'Shield Trooper',w:'splinter',perk:'Energy shield',text:'A shield soaks 30 damage and grows back.',eff:s=>{s.shield=30;}},
 brawler:{name:'Brawler',w:'knocker',perk:'Up close',text:'Kills right next to you heal you.',eff:s=>{s.brawl=1;s.maxHp+=.1;}},
 nuker:{name:'Demolition',w:'nuke',perk:'Bigger bangs',text:'+15% weapon area, +5% damage.',eff:s=>{s.area+=.15;s.might+=.05;}},
 newguy:{name:'The New Guy',w:'laser',perk:'Expendable',text:'Comes back from the dead twice. 15% less health.',eff:s=>{s.maxHp-=.15;s.revive+=2;}},
 monk:{name:'Blade Monk',w:'arc',perk:'Deflect',text:'Bats a third of all shots straight back.',eff:s=>{s.deflect=.34;s.move+=.05;}},
 scientist:{name:'Lab Tech',w:'junk',perk:'Hazard suit',text:'+30% max health and +15% pickup range.',eff:s=>{s.maxHp+=.3;s.magnet+=.15;}},
 freelancer:{name:'Freelancer',w:'charge',perk:'Paid by the head',text:'+25% coins, +8% speed.',eff:s=>{s.greed+=.25;s.move+=.08;}}
};
const CLASS_IDS=Object.keys(CLASSES),STARTERS=CLASS_IDS.map(k=>CLASSES[k].w);
// ---------- the six sectors ----------
const SECTORS=[
 {id:'dust',name:'THE DUST SEA',line:'Something is chewing through the sand.',amb:[.1,.34],light:360,boss:'juggerbug',elite:'siege',swarm:'needle',ring:['scythe','grub'],wall:['scythe','boiler'],
  spawns:[['grub',60,0],['scythe',34,.1],['needle',14,.3],['boiler',14,.4]],chat:null,hazard:{name:'SAND STORM',sub:'Rocks from the sky. Keep moving out of the circles!',col:'#e0a060'}},
 {id:'colony',name:'COLONY 9',line:'Nobody has answered the phone in a week.',amb:[.42,.6],light:300,boss:'matriarch',elite:'matron',swarm:'clinger',ring:['stalker','clinger'],wall:['stalker','spitjaw'],
  spawns:[['clinger',36,0],['stalker',40,.05],['pod',8,.15],['spitjaw',16,.35]],hazard:{name:'HULL BREACH',sub:'The roof is coming in. Keep moving!',col:'#ff6a5a'}},
 {id:'furnace',name:'THE FURNACE MOON',line:'The day shift never went home.',amb:[.18,.4],light:360,boss:'foreman',elite:'brute',swarm:'wisp',ring:['cinder','hog'],wall:['hog','cinder'],
  spawns:[['cinder',44,0],['wisp',16,.1],['stoker',20,.2],['hog',14,.3],['bell',10,.45]],hazard:{name:'FALLING SLAG',sub:'Molten and falling. Keep moving!',col:'#ff8a3a'}},
 {id:'cathedral',name:'THE GLASS CATHEDRAL',line:'They have been singing since the last ice age.',amb:[.24,.46],light:340,boss:'cathedral',elite:'giant',swarm:'puff',ring:['acolyte','husk'],wall:['mirror','acolyte'],
  spawns:[['acolyte',40,0],['puff',22,.05],['mirror',14,.2],['husk',22,.3],['templar',12,.45]],hazard:{name:'STAINED GLASS',sub:'The windows are falling in. Keep moving!',col:'#ff7ad0'}},
 {id:'station',name:'STATION 404',line:'The office equipment has filed a complaint.',amb:[.06,.24],light:420,boss:'helpdesk',elite:'barista',swarm:'chair',ring:['clerk','scrubber'],wall:['vendor','guard'],
  spawns:[['scrubber',26,0],['clerk',30,0],['guard',22,.1],['bunny',8,.2],['chair',12,.3],['vendor',9,.4],['auditor',14,.5]],hazard:{name:'FIRE DRILL',sub:'The ceiling tiles are coming down. Keep moving!',col:'#ffd23a'}},
 {id:'hive',name:'THE HIVE MIND',line:'Everyone you have met so far. At once.',amb:[.36,.56],light:320,boss:'thinktank',elite:null,swarm:'lampfish',ring:['thresher','overtime'],wall:['mirror','hog'],
  spawns:[['scythe',14,0],['stalker',16,0],['cinder',12,0],['husk',12,0],['overtime',18,.05],['blindspot',12,.1],['lampfish',14,.15],['thresher',14,.25],['auditor',6,.3],['templar',6,.4]],hazard:{name:'BRAIN STORM',sub:'It is thinking at you. Keep moving!',col:'#c86af0'}}
];
// ---------- enemies ----------
// ai names 20+ live in src/engines/horde/spaceRun.js. sz = drawn size, gore = burst colour, shot = enemy shot kind
const ENEMIES={
 grub:{n:'Grub',r:9,hp:8,spd:58,dmg:5,xp:1,ai:'runner',sz:38,gore:'#58c8b0'},
 scythe:{n:'Scythe Bug',r:13,hp:15,spd:62,dmg:8,xp:1,ai:'lunge',sz:58,gore:'#58c8b0'},
 needle:{n:'Needlewing',r:9,hp:5,spd:138,dmg:5,xp:1,ai:'bat',sz:46,fly:1,gore:'#e85a8a'},
 boiler:{n:'Boiler Beetle',r:16,hp:40,spd:36,dmg:8,xp:4,ai:'spitter',shot:1,sz:64,kb:.6,gore:'#a874c0'},
 siege:{n:'Siege Beetle',r:20,hp:230,spd:30,dmg:12,xp:20,ai:'mortar',sz:92,elite:1,kb:.3,gore:'#c87440'},
 juggerbug:{n:'THE JUGGERBUG',r:38,hp:1300,spd:40,dmg:18,xp:80,ai:'jugger',sz:170,boss:1,kb:.04,armor:1,line:'Get out of the way of the front end.',gore:'#48b89e',shw:19},
 clinger:{n:'Clinger',r:8,hp:7,spd:88,dmg:4,xp:1,ai:'leap',sz:38,gore:'#c84a5a'},
 stalker:{n:'Stalker',r:12,hp:18,spd:96,dmg:9,xp:2,ai:'stalk',sz:62,gore:'#c84a5a',acid:1},
 pod:{n:'Pod',r:13,hp:22,spd:0,dmg:0,xp:2,ai:'pod',sz:48,alt:1,kb:0,gore:'#d8ccc0'},
 spitjaw:{n:'Spitjaw',r:13,hp:24,spd:60,dmg:7,xp:3,ai:'spitter',shot:0,sz:62,gore:'#a8d84a',acid:1},
 matron:{n:'Matron',r:19,hp:270,spd:66,dmg:13,xp:20,ai:'stalk',sz:92,elite:1,armor:3,aura:'haste',kb:.3,gore:'#c84a5a',acid:1},
 matriarch:{n:'THE MATRIARCH',r:34,hp:1500,spd:44,dmg:18,xp:80,ai:'mother',sz:168,boss:1,kb:.04,line:'She counted them. You are short a few.',gore:'#c84a5a',shw:15},
 cinder:{n:'Cinderling',r:12,hp:20,spd:52,dmg:7,xp:2,ai:'spitter',shot:1,sz:54,gore:'#ff8a2a'},
 wisp:{n:'Lantern Wisp',r:9,hp:12,spd:60,dmg:8,xp:2,ai:'charger',sz:42,fly:1,gore:'#ffcf60'},
 hog:{n:'Furnace Hog',r:16,hp:62,spd:48,dmg:13,xp:4,ai:'charger',sz:68,armor:1,kb:.5,gore:'#7a7a86'},
 stoker:{n:'Stoker',r:12,hp:26,spd:44,dmg:7,xp:2,ai:'gunner',shot:1,sz:54,gore:'#8f1f1f'},
 bell:{n:'Bell Jelly',r:20,hp:95,spd:30,dmg:12,xp:6,ai:'floater',shot:6,sz:78,fly:1,kb:.4,gore:'#f0cc6a'},
 brute:{n:'Forge Brute',r:21,hp:320,spd:46,dmg:16,xp:20,ai:'fanner',shot:1,sz:92,elite:1,armor:2,kb:.25,gore:'#ff8a2a'},
 foreman:{n:'THE FOREMAN',r:38,hp:1700,spd:36,dmg:20,xp:80,ai:'foreman',sz:172,boss:1,armor:3,kb:.03,line:'You are late, and you are not wearing a hat.',gore:'#ff8a2a',shw:18},
 acolyte:{n:'Acolyte',r:11,hp:22,spd:46,dmg:7,xp:2,ai:'coward',shot:4,sz:52,gore:'#6a4ab0'},
 mirror:{n:'Mirror Warden',r:13,hp:44,spd:42,dmg:9,xp:4,ai:'warden',shot:4,sz:60,gore:'#5ad8e8'},
 templar:{n:'Templar',r:15,hp:70,spd:66,dmg:13,xp:6,ai:'chase',sz:70,shield:46,gore:'#e8c860'},
 puff:{n:'Puffball',r:7,hp:3,spd:104,dmg:7,xp:1,ai:'popper',sz:34,gore:'#e8a0d8'},
 husk:{n:'Husk',r:12,hp:34,spd:72,dmg:10,xp:2,ai:'lunge',sz:56,gore:'#ff7ad0'},
 giant:{n:'Glass Giant',r:23,hp:380,spd:38,dmg:18,xp:20,ai:'fanner',shot:4,sz:100,elite:1,armor:4,kb:.15,gore:'#5ad8e8'},
 cathedral:{n:'THE WALKING CATHEDRAL',r:42,hp:2000,spd:32,dmg:20,xp:80,ai:'church',sz:184,boss:1,armor:2,kb:0,line:'Mind the rose window.',gore:'#c8a0ff',shw:19},
 scrubber:{n:'Scrubber',r:10,hp:18,spd:92,dmg:7,xp:1,ai:'runner',sz:44,gore:'#4ab8ff'},
 clerk:{n:'Clerk Bot',r:11,hp:26,spd:48,dmg:7,xp:2,ai:'chase',sz:52,gore:'#c8bfa8',say:['Per my last email.','Quick question!','Is this seat taken?','Circling back!','Let’s take this offline.']},
 guard:{n:'Temp Guard',r:11,hp:24,spd:46,dmg:7,xp:2,ai:'gunner',shot:3,miss:1,sz:54,gore:'#8f1f1f',say:['Stop right there!','I start Monday!','Did I get him?','My dad got me this job.']},
 bunny:{n:'Dust Bunny',r:9,hp:16,spd:50,dmg:3,xp:1,ai:'breeder',sz:36,gore:'#b8b4b0'},
 chair:{n:'Swivel Chair',r:12,hp:30,spd:54,dmg:12,xp:3,ai:'charger',sz:52,alt:1,gore:'#3a6aa0'},
 vendor:{n:'Vending Unit',r:15,hp:88,spd:28,dmg:9,xp:5,ai:'spitter',shot:7,sz:66,armor:2,kb:.4,gore:'#d83a4a',say:['EXACT CHANGE ONLY','ITEM IS STUCK','B7. B7. B7.']},
 auditor:{n:'Auditor',r:13,hp:54,spd:50,dmg:11,xp:4,ai:'chase',adapt:1,sz:60,gore:'#9aa4b0',say:['That weapon is not approved.','Noted.','Denied.']},
 barista:{n:'The Barista',r:21,hp:420,spd:50,dmg:16,xp:20,ai:'fanner',shot:1,sz:92,elite:1,armor:3,kb:.2,gore:'#ffffff',say:['NAME?','NAME??','WHAT SIZE?','WE ARE OUT OF OAT.']},
 helpdesk:{n:'THE HELP DESK',r:42,hp:2300,spd:26,dmg:20,xp:80,ai:'desk',sz:182,boss:1,armor:2,kb:0,line:'Have you tried turning yourself off and on again?',gore:'#5affc0',shw:20},
 blindspot:{n:'Blindspot',r:13,hp:46,spd:92,dmg:14,xp:4,ai:'cloak',sz:62,gore:'#3aa87a'},
 overtime:{n:'Overtime Unit',r:13,hp:60,spd:54,dmg:12,xp:3,ai:'chase',alt:1,again:1,armor:1,sz:58,gore:'#c89a4a'},
 lampfish:{n:'Lampfish',r:12,hp:36,spd:84,dmg:6,xp:3,ai:'latch',sz:54,fly:1,gore:'#8a5ad8'},
 thresher:{n:'Thresher',r:14,hp:66,spd:70,dmg:15,xp:4,ai:'charger',sz:62,armor:1,gore:'#c84a2a'},
 thinktank:{n:'THE THINK TANK',r:46,hp:17000,spd:32,dmg:24,xp:0,ai:'tank',sz:200,boss:1,final:1,kb:0,line:'It has thought about this a lot.',gore:'#e89ab8',shw:18}
};
for(const d of Object.values(ENEMIES))d.cn=d.n;
const ENEMY_IDS=Object.keys(ENEMIES),FINAL='thinktank';
// ---------- tours of duty: all six sectors, D/6 seconds each ----------
const MODES=[
 {id:'drop',name:'Quick drop',label:'6:00',time:360,blurb:'All six sectors at a sprint, one minute each.',mt:6.4,hp:.62,cap:.62,rate:.85,dmg:.75,xp:2.5,boss:.12,bosses:[1,3]},
 {id:'half',name:'Half a tour',label:'15:00',time:900,blurb:'Two and a half minutes a sector, a boss in every one.',mt:9,hp:.82,cap:.85,rate:1,dmg:.85,xp:1.75,boss:.5,bosses:[0,1,2,3,4]},
 {id:'tour',name:'Full tour',label:'30:00',time:1800,blurb:'Six worlds, five minutes each. Missions, bosses, and a ride home.',mt:12,hp:.92,cap:.9,rate:1,dmg:.85,xp:1.55,boss:1.2,bosses:[0,1,2,3,4]}
];
const EVAC=45;   // the last seconds: the dropship comes back for you
function buildSchedule(mode){const ev=[],S=mode.time/6,long=S>200,mid=S>100;let el=0,sw=0,hz=0;const add=(sec,f,type,k)=>ev.push({t:sec*S+f*S,type,k,sec});
 for(let s=0;s<6;s++){
  const last=s===5;
  if(long){add(s,.12,'elite',el++);add(s,.2,'swarm',sw++);add(s,.27,'mission',0);add(s,.4,'ring',0);add(s,.48,'elite',el++);add(s,.55,'hazard',hz++);if(!last)add(s,.62,'mission',1);add(s,.7,'wall',0);if(!last)add(s,.76,'mini',s);if(!last)add(s,.86,'swarm',sw++);add(s,.34,'supply',0);}
  else if(mid){add(s,.16,'elite',el++);add(s,.28,'mission',0);add(s,.42,'swarm',sw++);add(s,.52,'ring',0);add(s,.6,last?'elite':'mini',s);if(!last)add(s,.8,'hazard',hz++);}
  else{add(s,.25,'elite',el++);if(s%2===0)add(s,.35,'mission',0);add(s,.6,s%2?'swarm':'ring',sw++);if(mode.bosses.includes(s))add(s,.55,'mini',s);}
 }
 ev.push({t:mode.time-(long?110:mid?75:48),type:'boss',k:0,sec:5},{t:mode.time-(long||mid?EVAC:26),type:'evac',k:0,sec:5});
 ev.sort((a,b)=>a.t-b.t);return ev;}
// xp: slower curve than the short nights, so thirty minutes keep dealing cards
const xpNeed=lv=>Math.round(5+lv*4+lv*lv*.34);
const DROPS=[['gem',28],['coin',34],['chicken',18],['magnet',9],['bomb',8]];
function weaponStats(id,level,evolved){const d=WEAPONS[id],st={...d.base};for(let i=0;i<level-1;i++)HD.applyMod(st,d.lv[i][1]);if(evolved){const e=d.evo;if(e.set)Object.assign(st,e.set);if(e.mul)for(const k in e.mul)st[k]*=e.mul[k];if(e.add)for(const k in e.add)st[k]=(st[k]||0)+e.add[k];}return st;}
const weaponText=(id,level)=>{const d=WEAPONS[id];return level<=1?d.desc:d.lv[level-2][0];};
const freshStats=()=>({...HD.freshStats(),move:1,shield:0,deflect:0,brawl:0});
function calcStats(passives,cls){const s=freshStats();for(const id in passives)PASSIVES[id]?.eff(passives[id],s);if(cls&&CLASSES[cls])CLASSES[cls].eff(s);return s;}
// ---------- missions: walk to the marked spot, do a small job by tapping, while the horde keeps coming ----------
const MISSIONS={
 wires:{name:'RESTORE POWER',text:'Tap the wires in the order they light up.',icon:'battery'},
 dial:{name:'VENT THE REACTOR',text:'Stop the needle in the green. Three times.',icon:'core'},
 blips:{name:'MOTION SWEEP',text:'Tap every blip on the scanner.',icon:'intel'},
 code:{name:'OPEN THE LOCKER',text:'Punch in the code on the note.',icon:'plate'},
 hold:{name:'HOLD THE PAD',text:'Stay in the circle until the bar is full.',icon:'beacon'},
 carry:{name:'FETCH THE FUEL',text:'Walk over all four fuel cells.',icon:'battery'}
};
const REWARDS=['chest','sentries','airstrike','heal'];
// picture slots for GPT art (src/data/hordeSprites.js reads this)
const SLOTS={enemies:ENEMIES,weapons:WEAPON_IDS,passives:PASSIVE_IDS.filter(k=>!PASSIVES[k].oc),classes:CLASS_IDS};
Object.assign(exports,{WEAPONS,WEAPON_IDS,STARTERS,MAX_LEVEL,PASSIVES,PASSIVE_IDS,CLASSES,CLASS_IDS,SECTORS,ENEMIES,ENEMY_IDS,FINAL,MODES,EVAC,DROPS,MISSIONS,REWARDS,SLOTS,buildSchedule,xpNeed,weaponStats,weaponText,freshStats,calcStats,hpMul:HD.hpMul,capAt:HD.capAt,rateAt:HD.rateAt,SPAWNS:[],MINIS:[]});
