// REZN table soundtrack: original heavy, slow, swaying doom-psych pieces (drop-tuned riffs, long echoes, a lead that wails like a horn). No
// borrowed melodies. Format: src/engines/pinball/music.js (riff strings as in sabbathMusic.js).
const MINOR=[0,2,3,5,7,8,10],PHRYG=[0,1,3,5,7,8,10],HARMONIC=[0,2,3,5,7,8,11],DORIAN=[0,2,3,5,7,9,10];
const D=(k,s,h,o)=>({k,s,h,o});
const DOOM=D('x.....x.x.......','........x.......','x...x...x...x...'),SWAY=D('x.....x...x.....','........x.......','x.x.x.x.x.x.x.x.');
const songs={
 attract:{bpm:66,root:33,scale:DORIAN,prog:[0],bass:'riff',riff:['0-------7-----5-','3-------2-------'],drums:D(null,null,'x.......x.......'),arp:{pattern:[0,4,7,9,11,9,7,4],rate:16,oct:2}},
 plunge:{bpm:92,root:33,scale:PHRYG,prog:[0],bass:'riff',riff:['0---0---0---0---','0---0---1---3---'],drums:D('x...x...x...x...',null,'..x...x...x...x.')},
 main:{bpm:84,root:33,scale:MINOR,prog:[0],swing:.12,bass:'riff',riff:['0---0-3---2-0---','0---0-5---3-2---','0---0-3---2-0---','7---5-3---2-----'],drums:DOOM,lead:{seed:211,density:.3,on:'alt',rate:8}},
 tide:{bpm:72,root:38,scale:DORIAN,prog:[0],bass:'riff',rain:.12,riff:['0-------3-------','5-------3---2---'],drums:D('x.......x.......','........x.......','x...x...x...x...'),arp:{pattern:[0,2,4,6,7,6,4,2],rate:16,oct:3},lead:{seed:223,density:.28,on:'always',rate:8}},
 burn:{bpm:112,root:33,scale:PHRYG,prog:[0],bass:'riff',riff:['0.0.1.0.3.0.1.0.','0.0.1.0.5.3.1.0.'],drums:D('x..x..x.x..x..x.','....x.......x...','x.x.x.x.x.x.x.x.'),lead:{seed:227,density:.5,on:'alt',rate:16}},
 black:{bpm:64,root:33,scale:MINOR,prog:[0],bass:'riff',rain:.2,riff:['0-----------3---','2-----------0---'],drums:D('x...............','........x.......','x.......x.......'),arp:{pattern:[0,3,7,10,12,10,7,3],rate:16,oct:2},lead:{seed:229,density:.24,on:'alt',rate:8}},
 chaotic:{bpm:126,root:35,scale:HARMONIC,prog:[0],bass:'riff',riff:['0.3.2.0.b.0.2.3.','0.3.5.6.5.3.2.0.','0.3.2.0.b.0.2.3.','8.7.5.3.2.0.b.0.'],drums:D('x.x...x.x.x...x.','....x.......x..x','x.x.x.x.x.x.x.x.'),lead:{seed:233,density:.55,on:'alt',rate:16}},
 solace:{bpm:70,root:36,scale:DORIAN,prog:[0],bass:'riff',riff:['0-------5-------','3-------7---5---'],drums:SWAY,arp:{pattern:[0,2,4,7,9,7,4,2],rate:16,oct:2},lead:{seed:239,density:.34,on:'always',rate:8}},
 burdenLp:{bpm:76,root:31,scale:PHRYG,prog:[0],bass:'riff',thunder:.12,riff:['0-----0---1-0---','0-----0---3-1---'],drums:D('x.....x.x.....x.','........x.......','x...x...x...x...'),lead:{seed:241,density:.28,on:'alt',rate:8}},
 cycles:{bpm:96,root:33,scale:DORIAN,prog:[0],bass:'riff',riff:['0---3---7---3---','2---5---9---5---'],drums:SWAY,arp:{pattern:[0,3,5,7,9,7,5,3],rate:16,oct:2},lead:{seed:251,density:.4,on:'alt',rate:16}},
 burden:{bpm:104,root:31,scale:PHRYG,prog:[0],bass:'riff',riff:['0.0.0.1.0.0.3.1.','0.0.0.1.5.3.1.0.','0.0.0.1.0.0.3.1.','7.5.3.1.0.1.3.1.'],drums:D('x.x.x.x.x.x.x.x.','....x.......x...','x.x.x.x.x.x.x.x.','..............x.'),lead:{seed:257,density:.5,on:'always',rate:16}},
 dream:{bpm:88,root:33,scale:DORIAN,prog:[0],bass:'riff',riff:['0---7---5---3---','0---9---7---5---'],drums:D('x...x.x.x...x.x.','....x.......x...','x.x.x.x.x.x.x.x.','..............x.'),arp:{pattern:[0,2,4,7],rate:16,oct:3},lead:{seed:263,density:.5,on:'always',rate:8}},
};
Object.assign(exports,{songs});
