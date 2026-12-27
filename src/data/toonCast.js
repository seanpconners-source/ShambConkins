// Drawn stand-in heads for roster people who have no picture yet (src/toonHeads.js draws them; a picture in assets/portraits/<id> always wins).
// style: short side mane bun bob bowl ring cap bald (first set) + long curls slick spiky pony crop. hat: [kind, colour]. skin: s = pale, t = tan, b = brown, d = dark.
const S={s:null,t:['#f2c090','#c88a58','#6a3c20'],b:['#c88a5a','#935a34','#4a2814'],d:['#9a6038','#6a3c20','#321808'],o:['#ffe4b8','#e0b078','#8a5a30'],w:['#f4f6f4','#c8d2d0','#6a7a80'],g:['#b8d0a8','#7a9a70','#34462e']};
const row=(id,style,hair,o={})=>[id,{style,hair,...o,skin:S[o.s||'s']||undefined}];
const TOON_CAST=Object.fromEntries([
 row('agent-j','crop','#14100e',{s:'d',shades:1}),row('agent-k','slick','#5a5048',{s:'t',shades:1,stern2:1}),row('dizzy-flores','bob','#a8482a',{lady:1}),row('carmen-ibanez','long','#4a2a1a',{lady:1}),
 row('jean-rasczak','crop','#6a5a4a',{stern2:1,hat:['helmet','#5a5f50']}),row('career-zim','crop','#3a2c20',{stern2:1,hat:['drill','#7a7048']}),row('dwayne-hicks','short','#6a4a2a',{hat:['helmet','#5e6a4a']}),row('william-hudson','short','#7a5a34',{hat:['helmet','#5e6a4a'],brow:8}),
 row('jenette-vasquez','crop','#1e1612',{lady:1,s:'t',band:'#b8302a'}),row('newt-jorden','long','#c8a05a',{lady:1,cheeks:1}),row('bishop-android','slick','#8a6a48',{s:'w'}),row('obi-wan','slick','#e8e4dc',{beard:1,hood:'#6a4a30'}),
 row('scotty','side','#1e1814',{}),row('uhura','bob','#14100e',{lady:1,s:'d',ear:'#d8dce6'}),row('bones-mccoy','side','#3a2a1e',{brow:9}),row('will-riker','short','#3a281c',{beard:1}),
 row('laurie-strode','long','#a87a48',{lady:1}),row('dr-loomis','ring','#b8b0a4',{beard:1,stern2:1}),row('nancy-thompson','curls','#6a4228',{lady:1,streak:'#d8d8d8'}),row('sidney-prescott','long','#3a2418',{lady:1}),
 row('dewey-riley','short','#3a281c',{tash:1,hat:['sheriff','#6a4a2a']}),row('gale-weathers','bob','#5a2a1e',{lady:1,streak:'#d8a050'}),row('tommy-jarvis','bowl','#a87a48',{}),row('sally-hardesty','long','#d8b870',{lady:1}),
 row('danny-torrance','bowl','#8a6238',{cheeks:1}),row('kirsty-cotton','curls','#4a2a1c',{lady:1}),row('andy-barclay','bowl','#7a5230',{cheeks:1}),row('samara-morgan','drape','#0c0c10',{s:'w',lady:1}),row('regan-macneil','mane2','#7a5a3a',{s:'g',lady:1,stern2:1,eyes:'#d8ff6a'}),row('father-karras','slick','#1e1814',{collar:1}),
 row('large-marge','curls','#8a5a30',{lady:1,hat:['trucker','#b83a2a']}),row('francis-buxton','bowl','#6a4a2a',{jaw:1.35,cheeks:1}),row('amazing-larry','mohawk','#ff5aa0',{glasses:1}),row('simone-diner','pony','#2a1c16',{lady:1,ear:'#ffd23f'}),
 row('mike-omalley','short','#4a3020',{headset:1}),row('mo-quirk','pony','#8a4a2a',{lady:1,whistle:1}),
 row('lorelei','long','#d8482a',{lady:1,glasses:1}),row('bruno-elite','spiky','#14100e',{s:'t',jaw:1.25,brow:10}),row('agatha-elite','bun','#d8d4cc',{lady:1,stern2:1}),row('lance-dragon','spiky','#e0402a',{}),row('giovanni','slick','#1a1614',{stern2:1}),row('lt-surge','spiky','#ffd84a',{jaw:1.2,shades:1}),row('sabrina-gym','long','#1a1a2e',{lady:1,stern2:1}),
 ['r2-d2',{kind:'dome'}],['c-3po',{kind:'gold'}],['frank-pug',{kind:'pug'}],['alien-queen',{kind:'queen'}],['tanker-bug',{kind:'tanker'}]
]);
Object.assign(exports,{TOON_CAST});
