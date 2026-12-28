// The city game's loading pictures (owner, Dec 28: "cycle through gta style loading screen images... pictures of me at my work, Amber at our home,
// Carlos at Slow Ride Vintage, my mom or dad at their house, KC, Mylo, Loki"). Every scene is three pictures, so it fits any screen and the person
// can drift in front of the place: assets/city/load-<id>-bg (wide place), load-<id>-tall (the same place upright), load-<id>-fig (the person or dog
// with whatever they sit or lean on, cut out). Shown by engines/mw/loadScreen.js; a scene joins in as soon as its -fig and one of its places are in.
// Brief for GPT: docs/art-for-gpt/CITY-LOADING.md (written from `brief` here by tools/city/loading-templates.py).
const SIZE={bg:[2560,1440],tall:[1440,2560],fig:[2048,2048]};
const SCENES=[
 {id:'sean',who:'Sean',place:'at work: Unlimited Savory Systems',side:'l',light:'late afternoon: mint and pale yellow sky, lilac shadows, peach ground',
  refs:'people/sean*.png, places/work-*.jpg',
  fig:'Sean, seen from mid-thigh up, leaning back against a waist-high stack of plain white seasoning sacks with a clipboard under one arm. White lab coat hanging open over a faded black band T-shirt (made-up band), hairnet pushed up on his forehead, safety glasses hooked in the shirt. One hand mid-gesture as if closing a shady deal over the phone in the other hand. Raised eyebrow, half a smirk.',
  bg:'The long low white metal building from the photos with its thin blue stripe, the lawn, the flowering tree, a few parked cars and a truck backed up to the dock. The black monument sign stands on the lawn; keep the real sign from the photo.'},
 {id:'amber',who:'Amber',place:'at home',side:'r',light:'golden hour: orange to pink sky, violet trees',
  refs:'people/amber*.png, places/home-front.jpg',
  fig:'Amber sitting on the hood of the silver sedan from the photo (the car seen straight from the front, its whole width inside the picture), one boot on the bumper, elbow on her knee, looking straight at us with total confidence. Short dark hair, big hoop earrings, aviator sunglasses pushed up, open flannel shirt over a tank top, ripped jeans, a set of keys spinning on one finger, an iced coffee beside her.',
  bg:'The real house from the photo: two storeys, grey-blue siding, the full front porch with white posts, the small shed, the curved blacktop drive round the island of white gravel with its ring of stones, deep woods behind.'},
 {id:'carlos',who:'Carlos',place:'at his shop, Slow Ride Vintage',side:'l',light:'evening: purple sky, shop windows and neon glowing pink and yellow',
  refs:'people/carlos*.png, places/slow-ride-*.jpg (the two men in slow-ride-inside are only there by chance: take Carlos from people/ and use that photo for the shop and its clothes)',
  fig:'Carlos sitting on the black metal bench from the photo of the shopfront, leaning forward, one hand holding up a vintage band T-shirt on a hanger like it is contraband, a small rolling rack of old jackets beside him, all of it inside the picture. Black browline sunglasses, short dark hair, full reddish beard, open bowling shirt over a white tee, tattoos, rings, a tape measure round his neck.',
  bg:'The real shopfront of Slow Ride Vintage from the photos: pale yellow wood front with purple window frames and a purple door set back between the two big display windows, fluted pillars with purple blocks, red brick floors above with rough white stone over the windows, the pink brick neighbour on the left. The round pink and yellow SLOW RIDE VINTAGE logo in the left window (copy it exactly from places/slow-ride-logo), VINTAGE CLOTHING in the right one, the sidewalk sign with the same logo, a rack of T-shirts outside. Leave out the bench (it is in the other picture), all Christmas decorations, the house number, and any people.'},
 {id:'dad',who:'Dad',place:"at Mom & Dad's",side:'r',light:'bright morning: turquoise to pale yellow light from the windows, lilac inside',
  refs:'people/dad.png, places/mom-and-dads-living*.jpg',
  fig:'Dad leaning over a square card table (its whole width inside the picture) with both hands flat on a big road map marked with red circles and arrows, like the boss planning the job. White hair, big mischievous grin, Hawaiian shirt with a fern pattern, reading glasses on a cord, gold watch. On the table: a barbecue spatula stabbed upright into the wood, a stack of foil-wrapped bricks labelled BRISKET, two sweating bottles of root beer.',
  bg:'The real open dining and living room from the photos: the fireplace wall of grey weathered planks, the sliding glass doors to the deck with its white railing and the wooded hills outside, the round drum lamp, the little bourbon barrel.'},
 {id:'mom',who:'Mom',place:"in the kitchen at Mom & Dad's",side:'l',light:'warm evening: peach and pink light, violet cabinets',
  refs:'people/mom.png, places/mom-and-dads-kitchen*.jpg',
  fig:'Mom leaning on the end of the granite island (its whole width inside the picture) counting a thick roll of coupons like banknotes. Long curly blonde hair, huge smile, leopard blouse, gold necklace, big rings, reading glasses on her head. In front of her: a towering lasagna, a wooden spoon, a phone face up and ringing.',
  bg:'The real kitchen from the photos: dark wood cabinets, the light granite, the two small glass pendant lamps, the steel fridge and stove, the square column.'},
 {id:'loki',who:'Loki',place:'on the Ohio River, downtown Cincinnati',side:'r',light:'sunset: orange sky, violet towers, pink water',
  refs:'people/loki*.png, real photos of the Roebling Suspension Bridge and the Cincinnati skyline',
  fig:'Loki, a lean black-and-white cattle dog mix with tall pointed ears, speckled white muzzle and tan eyebrows, standing with his front paws on the bow of a speedboat like the captain, thick gold chain, ears blown back, eyes on the horizon. Paint the bow with him, seen from the front, chrome cleats and all, its whole width inside the picture.',
  bg:'The real John A. Roebling Suspension Bridge with the real Cincinnati skyline behind it: the Great American Tower with its tiara, Carew Tower.'},
 {id:'mylo',who:'Mylo',place:'Findlay Market',side:'l',light:'noon: turquoise sky, peach pavement, mint awnings',
  refs:'people/mylo*.png, real photos of Findlay Market',
  fig:'Mylo, a fluffy black dog with a white blaze and muzzle, tan eyebrows and soft floppy ears, sitting on a pile of plain money bags with a long string of sausages hanging out of his mouth, one paw on the pile, caught red-handed and not sorry. Red bandana.',
  bg:'The real Findlay Market house in Over-the-Rhine: the long painted market hall with its tower and awnings, flower stands, old brick buildings round it.'},
 {id:'kc',who:'KC',place:'Union Terminal',side:'r',light:'dusk: magenta sky, the front of the building glowing amber, blue police light on one side',
  refs:'people/kc*.png, real photos of Cincinnati Union Terminal',
  fig:'KC, a sleek dark brown and black dog with a thin white blaze and one ear up, head tilted, sitting behind the wheel of a convertible muscle car with one paw on the door, mirrored sunglasses, tongue out in a huge grin, dollar bills and dog biscuits flying out of the back seat. The car is seen from the front, its whole width inside the picture, and runs off the bottom edge.',
  bg:'The real front of Cincinnati Union Terminal: the huge half-round facade with its clock, the wide drive and fountain, and far away two police cars coming.'}];
const slotsOf=id=>['bg','tall','fig'].map(k=>`load-${id}-${k}`);
Object.assign(exports,{SCENES,SIZE,slotsOf});
