// Mega Mylo: faces for the talk boxes, cut out of our own finished story pictures (owner, Dec 29: no suits before they have found them; angry, happy, beaten up when it fits).
// who: {face: [picture scene-<..>, middle x, middle y (parts of the picture), size (part of its width), 1 = turned round]}. A line in data/megaStory.js names its face as 4th
// ['cell',<pose of the sheet talk-more>,<face until that sheet is painted>] = one of kit 12's.
// word: ['mylo','scared','Get up.','peek']; the 2nd word stays the mood for the voice. No face named = the painted heads talk-<who> (with helmets). Shown by megaShamb.js head().
const FACES={
 mylo:{held:['home-2',.585,.70,.19],peek:['open-3',.378,.80,.27],dark:['find-1',.40,.46,.12],snow:['after-2b',.48,.56,.125],hurt:['lose-1',.355,.76,.19],crush:['fall-1',.42,.80,.21],down:['fall-2',.23,.81,.17],up:['ocp',.4665,.62,.1339],stand:['open-5',.50,.24,.24],hard:['truckstop',.47,.29,.24],shout:['loki-3',.20,.62,.26],roar:['bag-1',.41,.42,.22],grit:['loki-1',.42,.42,.13],treat:['trap',.555,.62,.20],shade:['gate-1',.295,.62,.16],true:['gate-2',.305,.45,.30],grey:['fall-4',.36,.38,.22],fall:['lose-3',.38,.56,.24],reach:['fall-3',.22,.50,.15],sorry:['ship-after',.605,.55,.21],post:['truckstop-after',.636,.29,.18],afraid:['cell','mylo-afraid','peek'],firm:['cell','mylo-firm','dark']},
 kc:{dark:['find-1',.545,.46,.12],side:['after-3',.325,.40,.16],nose:['after-3b',.42,.46,.16],hug:['after-1',.455,.52,.17],shout:['loki-3',.84,.62,.26,1],cage:['loki-1',.625,.42,.13],no:['trap',.27,.51,.16],blank:['fall-4',.66,.40,.22],sit:['truckstop-after',.462,.48,.18],brave:['cell','kc-brave','dark'],soft:['cell','kc-soft','dark']},
 loki:{true:['gate-2',.60,.38,.31],home:['pup-1',.71,.43,.24],soft:['cell','loki-soft','true']},
 sean:{laugh:['home-1',.375,.38,.20],warm:['home-2',.415,.18,.18],scared:['open-2',.16,.47,.17],sleep:['open-1',.16,.58,.19],lost:['core',.435,.24,.18],cry:['after-1',.445,.24,.19],puzzled:['cell','sean-puzzled','warm']},
 amber:{laugh:['home-1',.66,.38,.19],warm:['home-2',.665,.36,.17],scared:['open-2',.815,.53,.17,1],sleep:['end-3',.615,.485,.17],lost:['core',.585,.28,.17],grey:['bag-3',.585,.26,.26,1],cry:['after-1',.58,.32,.18],puzzled:['cell','amber-puzzled','warm'],door:['cell','amber-door','warm']},
 bowlzo:{cracked:['cell','bowlzo-cracked']},
 suck:{broken:['cell','suck-broken']}};
// the picture a line needs: its scene, or the sheet and what stands in for it
const facePic=l=>{const T=FACES[l[0]],f=l[3]&&T?.[l[3]],b=f?.[0]==='cell'?T[f[2]]:f;return [...(f?.[0]==='cell'?['talk-more']:[]),...(b?['scene-'+b[0]]:[])];};
Object.assign(exports,{FACES,facePic});
