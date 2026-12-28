// The Fresh Prince of Persia: drop-in pictures (assets/art/persia/<slot>). The people are 3D bodies; pictures = walls, floors, props, views, story.
const {bg3,tex,obj,card,icon}=require('src/engines/act/art.js');
const KIT={key:'persia',doc:'SHAMB-OF-PERSIA-ART',dir:'persia-templates',title:'The Fresh Prince of Persia',look:'An Arabian-nights palace adventure, painted like a lush modern animated film: warm torch light against deep blue night, carved sandstone, turquoise and gold tile work, long shadows. Our own palace and our own people: nothing copied from any Prince of Persia game or film.'};
const A={dungeon:'a damp palace dungeon: big rough grey-brown stone blocks, dark mortar, a little moss and rust stains',palace:'a rich palace hall: smooth cream sandstone blocks with thin turquoise and gold tile bands',tower:'a high night tower: blue-grey stone blocks with star-pattern carvings and silver inlay',garden:'a palace garden wall: pale stone blocks with climbing roses and blue tile medallions'};
const SLOTS={};
for(const [k,v] of Object.entries(A))Object.assign(SLOTS,tex('wall-'+k,`Seamless wall texture (repeats left-right and up-down), seen flat from the front, even light: ${v}.`),tex('floor-'+k,`Seamless floor-slab front, seen flat from the front: the stone edge of ${v}. The top 12% is a worn, brighter lip.`,512));
Object.assign(SLOTS,
 bg3('view-night','The view through the palace arches at night: a moonlit desert city of domes and minarets far below, big moon, soft clouds, no foreground'),
 bg3('view-dawn','The same city at dawn: pink and gold sky, long light, mist between the domes, no foreground'),
 bg3('title','Title picture: a young hero stands on a balcony seen from behind, looking at the moonlit palace of domes and one very tall tower; the upper third is calm sky for the logo'),
 obj('logo',1600,800,'The game logo as gold metal lettering, exactly these words: THE FRESH PRINCE OF PERSIA. Curved like a crescent moon over a scimitar, turquoise gems, soft glow.',{text:1}),
 obj('gate',512,1024,'An iron palace portcullis, straight front view: vertical bars with spear points at the bottom, two cross bars, see-through between the bars.'),
 obj('door',1024,1024,'A closed grand palace door in a pointed arch, straight front view: carved wood, brass studs, turquoise tile frame. The level exit.'),
 obj('door-open',1024,1024,'The same grand door and frame, standing open: warm golden light and a rising staircase inside.'),
 obj('pillar',384,1024,'A free-standing palace column, front view, full height from base to capital, carved with vines and gold rings.'),
 obj('statue',640,1024,'A stone guardian statue of a winged lion sitting, front three-quarter view.'),
 obj('torch',256,512,'A brass wall torch bracket without a flame, front view, bracket at the bottom, cup at the top.'),
 obj('spikes',512,256,'A row of eight tall polished steel spikes rising from a dark slot in the floor, front view, spike tips touch the top edge.'),
 obj('blade',512,1024,'A guillotine trap: heavy steel jaws from the ceiling and the floor of a stone frame, open position, front view, see-through in the middle.'),
 obj('plate',512,128,'A stone pressure plate, slightly raised, with a worn star symbol, seen from the front and a little above.'),
 obj('tapestry-1',512,1024,'A hanging wall carpet, front view: deep red with a golden peacock, tassels.'),obj('tapestry-2',512,1024,'A hanging wall carpet, front view: midnight blue with a golden moon and stars, tassels.'),obj('tapestry-3',512,1024,'A hanging wall carpet, front view: emerald green with a golden tiger, tassels.'),
 obj('window',640,1024,'A tall pointed-arch lattice window frame, front view; the openings are fully transparent.'),
 obj('skeleton-heap',512,256,'A heap of old bones, a skull and a rusty scimitar on the ground, side view.'),
 obj('chest',512,512,'An open brass-bound treasure chest full of gold coins and jewels, front three-quarter view.'),
 obj('hourglass',512,1024,'A huge ornate magic hourglass of gold and glass with glowing red sand, front view.'),
 icon('potion-heal','A small round red glowing potion bottle with a cork.'),icon('potion-life','A big ornate golden potion bottle with a glowing red heart shape inside.'),icon('potion-float','A slim green glowing potion bottle with a tiny feather on the stopper.'),icon('potion-bad','A small blue bubbling poison bottle, a bit cracked.'),icon('sword','A gleaming curved scimitar, diagonal.'),
 ...['The princess turns an hourglass in her tower room while the sorcerer in black and purple points at it; moonlight','The hero is thrown into a torch-lit dungeon cell, the door closing, light from above','The hero faces his own dark mirror image across a shattered magic mirror','The sorcerer on a high tower balcony in a storm, purple lightning in his hands','The hero and the princess on a balcony at sunrise over the desert city'].map((w,i)=>card('story-'+(i+1),'Story picture, faces small or turned away: '+w+'.')));
Object.assign(exports,{KIT,SLOTS,AREAS:Object.keys(A)});
