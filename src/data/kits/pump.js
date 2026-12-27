// The Real Housewives: Pump It Up: drop-in pictures (assets/art/pump/<slot>). Everybody in here is made up and cartoon.
const {bg3,obj,card}=require('src/engines/act/art.js');
const KIT={key:'pump',doc:'PUMP-IT-UP-ART',dir:'pump-templates',title:'The Real Housewives: Pump It Up',look:'A glossy cartoon parody of luxury reality television: rich jewel colours, sparkle, soft studio light, thick clean outlines, rubber-balloon shine on lips, hair and cheeks. All of the women are made-up cartoon characters of our own, fully dressed; never a real person’s likeness, no show logos.'};
// skin, hair, dress, lips, earrings, eyelids: the drawn stand-ins use the same table
const LOOK={
 tiffani:{skin:['#ffe0c0','#eeb084','#8a5230'],hair:['#fff2b0','#f0c040','#8a5a08'],dress:['#ff9ad0','#e0308a','#5a0a38'],lip:['#ffb0c8','#f03a78','#7a0a34'],jew:'#ffd23f',lid:'#5ac8ff',style:'waves'},
 brunella:{skin:['#ffe8d4','#f0c0a0','#8a5e44'],hair:['#8a5a3a','#4a2818','#160a06'],dress:['#8aa0ff','#3a48c8','#10164e'],lip:['#ff9a9a','#d0202a','#5a040a'],jew:'#e8ecff',lid:'#8a6ad0',style:'bob'},
 dorindalee:{skin:['#ffdcc0','#e8a880','#844e30'],hair:['#ffe9a0','#e0a83a','#7a4a08'],dress:['#8affc0','#1aa06a','#064a2e'],lip:['#ffa8a0','#e83a4a','#6a0a14'],jew:'#ffd23f',lid:'#3ad0a0',style:'flip'},
 vickilynn:{skin:['#ffd8b4','#e09a68','#7a4422'],hair:['#fff8d8','#ecd890','#9a7a30'],dress:['#ffe07a','#f0a020','#7a4204'],lip:['#ffb0a0','#f0604a','#7a1a0c'],jew:'#5ae0ff',lid:'#ff9a5a',style:'long'},
 gisella:{skin:['#f4c898','#d0905a','#6a3c1c'],hair:['#5a4a54','#1e141c','#060306'],dress:['#ffb0f0','#c03ac0','#4a0a52'],lip:['#ff8aa8','#d81a5a','#5e0424'],jew:'#ffd23f',lid:'#b87aff',style:'hairline'},
 kandace:{skin:['#c88a5a','#935a34','#4a2814'],hair:['#ff9a6a','#c84a2a','#4e1206'],dress:['#ffd08a','#ff7a2a','#6a2404'],lip:['#ff9ac0','#e0287a','#5a0632'],jew:'#ffd23f',lid:'#ffd23f',style:'curls'},
 portia:{skin:['#ffeede','#f6d0b8','#94705c'],hair:['#ffffff','#e4e0ea','#8e88a0'],dress:['#e8ecff','#a8b4d8','#3e4864'],lip:['#ffc0d0','#f0709a','#7a2444'],jew:'#c8f0ff',lid:'#a8c8ff',style:'beehive'},
 heatherly:{skin:['#ffe0c8','#f0b490','#8a563a'],hair:['#ffc88a','#d07a34','#5e2a0a'],dress:['#a8e0ff','#3a90d8','#0c3464'],lip:['#ffaab0','#e84a68','#6e1024'],jew:'#ffffff',lid:'#8ad0ff',style:'braid'},
 ramonia:{skin:['#ffdcb8','#eaa878','#84502c'],hair:['#ffeaa8','#e8b850','#86560e'],dress:['#a0fff0','#20b8b0','#06504e'],lip:['#ffa0a8','#e02a48','#600818'],jew:'#5affd0',lid:'#5ae0d0',style:'bob'},
 karenza:{skin:['#a8703e','#754526','#36190a'],hair:['#6a4a3a','#2c1a12','#0a0503'],dress:['#ffa0a0','#c01a2a','#4a0408'],lip:['#ff9a8a','#b8202a','#4a0408'],jew:'#ffe9a0',lid:'#ffb08a',style:'updo'}};
const ROOMS={party:'a white marble mansion living room with a chandelier, too many pillows and a champagne tower',vineyard:'a sunny vineyard terrace with rows of vines, barrels and string lights',gala:'a dark gala ballroom with round tables, pink uplights and a step-and-repeat wall without logos',yacht:'the back deck of a huge yacht, blue sea and islands, champagne in ice',jersey:'a brown-and-gold banquet room with columns, velvet and a long set table',desert:'a desert wellness retreat with white cushions, giant singing bowls and red rocks at sunset',reunion:'a television reunion set: two facing couches, a glowing backdrop, huge flower arrangements'};
const W=Object.keys(LOOK),SLOTS={
 ...Object.assign({},...Object.entries(ROOMS).map(([k,v])=>bg3('room-'+k,`Backdrop, no people: ${v}. The middle stays calm (one person sits there)`))),
 ...bg3('title','Title picture, no people: a golden bicycle pump on a pink satin cushion, glitter, a spotlight, one pair of glossy red balloon lips tied to a ribbon; the upper third calm for the logo'),
 ...obj('logo',1600,700,'The game logo as glossy inflated pink balloon lettering with highlights, exactly these words: PUMP IT UP',{text:1}),
 ...Object.assign({},...W.map(k=>obj('body-'+k,768,640,'Shoulders, neck and evening dress of a made-up cartoon socialite from the chest up, facing us, NO HEAD: neck ends at the top middle (384,40); elegant, fully dressed, a statement necklace. Colours as in the template.'))),
 ...Object.assign({},...W.map(k=>obj('face-'+k,512,640,'The bald cartoon face of the same made-up woman: oval head with ears and earrings, small nose, flawless skin. NO eyes, NO lips, NO hair (the game adds them).'))),
 ...Object.assign({},...W.map(k=>obj('hair-'+k,960,960,'Her hair as one big shiny rubber balloon hairdo, front view, with a face-shaped gap at the lower middle (the game puts it behind the face).'))),
 ...Object.assign({},...W.map(k=>obj('fringe-'+k,640,400,'The front of the same hairdo (fringe / parting) that lies over the forehead, same rubber shine.'))),
 ...obj('lips',512,320,'A closed pair of glossy balloon lips, bright red, strong white highlights, front view.'),...obj('cheek',256,256,'One round rosy balloon cheek with a white highlight, front view.'),
 ...obj('pump-body',256,640,'A golden stand-up bicycle pump: cylinder and foot plate only, front view, no handle.'),...obj('pump-handle',512,512,'The T-handle of the same golden pump with its rod pointing down, front view.'),...obj('table',1024,512,'A fancy set dinner table with a white cloth, plates and flowers, side view.'),...obj('camera',384,384,'A paparazzi camera with a big round flash, front view.'),
 ...card('end','Ending picture without people: a reunion couch covered in burst balloons and rose petals, one golden bicycle pump standing in the middle with a sash.')};
Object.assign(exports,{KIT,SLOTS,LOOK,ROOMS});
