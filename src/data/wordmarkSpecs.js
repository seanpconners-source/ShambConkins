// Every show, film, game and band the game mentions gets its own built-in wordmark: drawn by src/wordmarks.js from the
// letter shapes in src/data/wordmarkFonts.js (made by tools/logos/make-fonts.py from free fonts). Nothing is looked up online,
// so a name can never come up with the wrong film's or a foreign logo. A picture assets/logos/<name-with-dashes>.webp|png|svg
// always wins over the wordmark.
// STYLES: f font, c fill (top, [middle,] bottom), o dark edge, r second ring outside it, x extrude [colour, dx, dy], g glow,
//   sl slant (degrees), sp letter spacing (in em), low = keep small letters, plain = lines keep one size (else each line is
//   stretched to the same width), pal = a colour per letter, chrome = hard horizon line in the fill, arc = bend (+ up).
// ROWS: under an @style line, one source per line: Name;colours;LINES/SPLIT/WITH SLASHES (~ = a small line);options k=v
//   Missing colours = the style's; missing lines = split by itself (a leading The/A becomes a small line).
const STYLES={
 film:{f:'playfair',c:['#fff6df','#e2cfa2']},gold:{f:'playfair',c:['#fff3b0','#f0b93a','#a86a12']},epic:{f:'cinzel',c:['#fff0b8','#d79a2e','#8c5312']},
 block:{f:'anton',c:['#ffffff','#c9d3e0'],sp:.02},heavy:{f:'archivo',c:['#ffffff','#d2dae6']},action:{f:'anton',c:['#fff07a','#ff8a1c','#d8280f'],sl:9,x:['#4a0d06',5,6]},
 steel:{f:'teko',c:['#ffffff','#8fa3bd','#e7eef8','#5d6f88'],chrome:1},mil:{f:'blackops',c:['#dfe6b4','#8a9a4e']},stencil:{f:'stardos',c:['#f1e7c4','#c2a869']},
 comic:{f:'bangers',c:['#fff27a','#ffb31a'],x:['#c4161c',5,6],sp:.03},toon:{f:'luckiest',c:['#ffe85a','#ff9d1f'],x:['#7a1fa0',4,6]},toy:{f:'titan',pal:['#ff4d4d','#ffc928','#3ccf6a','#3aa0ff','#b56cff'],c:['#fff'],x:['#1a1f3a',4,5]},
 nes:{f:'press',c:['#ffffff','#ffd0c0'],x:['#c8320f',5,5]},arcade:{f:'bungee',c:['#fff36b','#ff7a1a'],x:['#b3123c',5,6]},term:{f:'vt',c:['#b6ffb8','#3ddc55'],g:'#22c94a'},
 scifi:{f:'orbitron',c:['#eaf6ff','#79b9ff','#2f63d0'],chrome:1},tech:{f:'audiowide',c:['#e8fbff','#49d7ff'],g:'#1aa8ff'},wide:{f:'michroma',c:['#ffffff','#b9c6d8'],sp:.06},
 neon:{f:'monoton',c:['#ffd6f4','#ff4fc3'],g:'#ff1fa8'},creep:{f:'creepster',c:['#d6ff7a','#57b51e']},blood:{f:'nosifer',c:['#ff6a55','#c3120f']},dead:{f:'eater',c:['#ffe0c0','#e0452a']},
 metal:{f:'metal',c:['#ffffff','#aeb7c6','#5a6476']},rock:{f:'rocker',c:['#ffd27a','#d3541c']},black:{f:'fraktur',c:['#ffffff','#c9cfdb'],low:1},pirate:{f:'pirata',c:['#ffe9b0','#cf9a3b'],low:1},
 west:{f:'rye',c:['#ffe7b0','#d9882b'],x:['#4d2008',3,4]},saloon:{f:'sancreek',c:['#ffe7b0','#e06a2a']},seventies:{f:'righteous',c:['#ffd75a','#ff7a2e']},groovy:{f:'shrikhand',c:['#ffe38a','#ff6a3a'],x:['#7a1540',4,5],low:1},
 script:{f:'lobster',c:['#ffffff','#ffd9e4'],low:1},hand:{f:'pacifico',c:['#fff3d2','#ffc46b'],low:1},marker:{f:'marker',c:['#ffffff','#e6ecf5']},brush:{f:'knewave',c:['#ffe14a','#ff6bb0'],low:1},
 kung:{f:'kaushan',c:['#ffdd77','#e0352a'],low:1},slab:{f:'alfa',c:['#fff2cf','#e8b75a']},wanted:{f:'ultra',c:['#ffe2a8','#c9702b']},type:{f:'elite',c:['#f5efdf','#d9ceb2'],low:1},
 deco:{f:'limelight',c:['#fff2c0','#dca544']},fat:{f:'abril',c:['#ffffff','#f0dcc0'],low:1},race:{f:'racing',c:['#ffffff','#ffcf3a','#ff5a1f'],x:['#17213d',4,5]},speed:{f:'faster',c:['#ffffff','#6fd0ff']},
 pop:{f:'bowlby',c:['#ffffff','#ffe07a'],x:['#e0286a',4,5]},blob:{f:'chango',c:['#fff','#ffb8d8'],x:['#7a2ad0',4,5]},scratch:{f:'rocksalt',c:['#ffffff','#f0d8d0']},cond:{f:'staatliches',c:['#ffffff','#dfe5ee'],sp:.03},
 bebas:{f:'bebas',c:['#ffffff','#d5dce8'],sp:.03},bodoni:{f:'bodoni',c:['#ffffff','#dcd6cc']},rune:{f:'uncial',c:['#ffe9a8','#c48a2c'],low:1},fant:{f:'almendra',c:['#fff0c4','#d7a441'],low:1},mono:{f:'mono',c:['#eef3fa','#b8c5d8'],low:1},
 glitch:{f:'rubikglitch',c:['#ffffff','#8df0ff']},wet:{f:'rubikdirt',c:['#caff5a','#39b52e']},wall:{f:'wallpoet',c:['#e8f6ff','#7fc3ff']},lux:{f:'cooper',c:['#fff4d8','#e7b95d'],low:1}
};
const ROWS=`
@film
Always Sunny;#fff8e6,#f1dfb4;~It’s Always/Sunny/~in Philadelphia;low=1
The Office;#ffffff,#dfe3ea;the office;low=1;f=elite
Vanderpump Rules;#ffe3ef,#f39ac0
Phantom Thread;#ffffff,#e4d8d0
The Master;#f8f0df,#c7b48f
Licorice Pizza;#ffcf5c,#e2632a;f=shrikhand;low=1
No Country for Old Men;#f4e6c8,#c58a4a;NO COUNTRY/~FOR/OLD MEN
There Will Be Blood;#fff3da,#d8b06a;f=fraktur;low=1
Barton Fink;#ffe9b8,#c78a3c
A Serious Man;#ffffff,#cfd8e4
The Hudsucker Proxy;#ffe49a,#d79a2e;f=limelight
Gandhi;#ffe3b0,#e08a35
Wall Street;#ffffff,#c9a24a
The Dirty Dozen;#ffd75a,#e0452a;f=stardos
Rounders;#ffffff,#e0c98a
Midsommar;#fff6cf,#ffcf4a
Wes Anderson;#ffe06a,#f2a93a;f=pacifico;low=1
The Life Aquatic;#ffe25a,#f2b52a;THE LIFE/AQUATIC;f=bebas
Joe Pera Talks With You;#ffe9c4,#d99a55
Paul Thomas Anderson
Coen Brothers;#f4e6c8,#c58a4a
Sean Baker;#ffb3d9,#ff6bb5
The Florida Project;#ffc2ec,#a96cff;f=pacifico;low=1
Red Rocket;#ff8a6a,#e0302a;f=pacifico;low=1
Anora;#ff9ab0,#e8233e;f=lobster;low=1
Friendship;#ffffff,#d6deea
Fargo;#ffffff,#d9e6f2;F A R G O
The Righteous Gemstones;#fff0b0,#e0a12e
Christianity;#fff6cf,#e2b84f
Harvey Birdman;#ffe06a,#f0932a
Ohio University;#dff5e4,#3fae6a
Chicago, Illinois;#cfe8ff,#e8434a;CHICAGO;f=bebas
Cincinnati, Ohio;#ff8f7a,#d8232a;CINCINNATI;f=bebas
Indianapolis, Indiana;#cfe0ff,#4f7fe0;INDIANAPOLIS;f=bebas
@gold
The Godfather;#ffffff,#d7dce4;THE/GODFATHER;f=abril;low=1
Casino;#ffe88a,#e0452a;CASINO;f=limelight
Casino Royale;#ffffff,#d9b25a
Once Upon a Time in Hollywood;#ffe75a,#f2a21e;ONCE UPON A TIME/IN HOLLYWOOD;f=righteous
The Color of Money;#e9ffd0,#5fbf5a
Troy;#ffe9a8,#c98a2a;TROY;f=cinzel
Roulette;#ffe28a,#d8302a;ROULETTE;f=limelight
Blackjack;#ffffff,#e2b84f;f=limelight
Poker;#ffffff,#e0452a;f=limelight
21;#ffffff,#e0302a;21
@epic
The Legend of Zelda;#fff3a8,#e6b422;~THE LEGEND OF/ZELDA
Game of Thrones;#eef2f7,#a9b3c1;GAME OF/THRONES
Harry Potter and the Order of the Phoenix;#fff0a8,#d8a02a;HARRY/POTTER;f=almendra
Dragonheart;#ffdf90,#d86a2a;DRAGON/HEART
Labyrinth;#ffe9b0,#c49a5a
Legend;#ffe9a8,#d7862a
Prince of Persia;#ffeaa0,#e08a2a;PRINCE/~OF/PERSIA
Final Fantasy;#ffffff,#b9cdf2;FINAL/FANTASY;f=abril;low=1
Time Bandits;#ffe28a,#c8742a
The Adventures of Baron Munchausen;#ffe28a,#d86a3a;~THE ADVENTURES OF/BARON/MUNCHAUSEN
Pirates of the Caribbean: Dead Man’s Chest;#ffe7b0,#c08a3c;PIRATES/~OF THE/CARIBBEAN;f=pirata
Gauntlet;#ffe07a,#d8432a;f=rocker
Chess;#ffffff,#d9c69a
Clue;#ffe28a,#d8232a;CLUE;f=playfair
Legends of the Hidden Temple;#ffe07a,#4fae4a;~LEGENDS OF THE/HIDDEN/TEMPLE;f=uncial;low=1
@block
Star Wars;#ffe81f,#f5c400;STAR/WARS;f=archivo;x=
Kill Bill;#ffe63a,#f7c600;KILL/BILL;x=#1a1206
Pulp Fiction;#ffe13a,#f0a81e;PULP/FICTION;x=#c8201a
Reservoir Dogs;#fff4e0,#f2c06a;RESERVOIR/DOGS
Django Unchained;#ff5a45,#c9140f;DJANGO/~UNCHAINED
Inglourious Basterds;#ffffff,#e9c24a;INGLOURIOUS/BASTERDS
The Hateful Eight;#ffffff,#f0d8c0;THE HATEFUL/EIGHT;x=#b3120f
Jackie Brown;#ffd23a,#f08a1e;JACKIE/BROWN
Tarantino;#ffe13a,#f0a81e
Quentin Tarantino;#ffe13a,#f0a81e
Superbad;#ffffff,#ffe06a;SUPERBAD;f=bowlby
Fast & Furious;#ffffff,#c9d3e0;FAST &/FURIOUS;sl=12
Die Hard;#ff5a45,#c9140f;DIE HARD
Predator;#ffe9d0,#f05a2a;PREDATOR
Predator 2;#ffe9d0,#f05a2a
RoboCop;#ffffff,#9fb4d0;ROBOCOP;f=teko
Commando;#ffd75a,#d8432a
Rambo;#ff7a55,#c9140f;RAMBO
Rocky;#ffffff,#f7d23a;ROCKY;f=archivo
Rocky IV;#ffffff,#e8333a;ROCKY IV;f=archivo
Bloodsport;#ff6a55,#c9140f
Under Siege;#dfe9f5,#7f97b5
Hard Target;#ffd75a,#d8432a
Sudden Death;#ffffff,#d8432a
Con Air;#ffe7a0,#e08a2a
Speed;#ffe23a,#f0901e;SPEED;sl=12
Point Break;#cfeeff,#3a8fe0;sl=10
Point Blank;#ffffff,#d8432a
Air Force One;#ffffff,#8fb0e0
True Lies;#dfe9f5,#6f8fc0
Cobra;#ff6a55,#c9140f
Over the Top;#ffe05a,#e0452a
Lethal Weapon;#ffffff,#d8432a
Demolition Man;#cfeeff,#4a7fe0
Beverly Hills Cop;#ff9ab0,#e8233e;BEVERLY HILLS/COP
Dirty Harry;#ffffff,#d8432a
The Untouchables;#ffffff,#d6c08a
The Rock;#ffffff,#b9c6d8
Road House;#ff8a5a,#d8232a
No Time to Die;#ffffff,#c9b27a
Skyfall;#ffffff,#a9bfd8
The Dark Knight Rises;#ffffff,#8f9db0;~THE/DARK KNIGHT/RISES
Superman;#ffe23a,#f0a81e;SUPERMAN;x=#c8201a;arc=10
Batman;#ffe23a,#f2b41e;BATMAN
Batman (1989);#ffe23a,#d89a1e;BATMAN
Batman Returns;#eef4fb,#a9bccf;BATMAN/~RETURNS
Hot Fuzz;#ffffff,#e8c23a;HOT FUZZ
Baby Driver;#ffb8d8,#ff4f9a;BABY DRIVER
Edgar Wright;#ffffff,#e8433a
The World's End;#dff5e4,#3fae6a
Super Troopers;#ffe07a,#c98a2a;SUPER/TROOPERS
WWE;#ffffff,#e8232a;WWE;f=archivo;sl=10
Call of Duty;#ffffff,#b9c6b0;~CALL OF/DUTY
Battle Royale;#ff6a55,#c9140f
Burnout 3;#ffe05a,#e0452a;BURNOUT 3;sl=14
Rockstar Games;#ffd23a,#f0a01e;ROCKSTAR/~GAMES
Grand Theft Auto;#ffffff,#dfe5ee;~GRAND/THEFT/AUTO;f=staatliches;x=#111
Steven Seagal
Jean-Claude Van Damme
Sylvester Stallone;#ffd75a,#e0452a
Stallone;#ffd75a,#e0452a
Arnold Schwarzenegger;#ffffff,#8fa3bd
Schwarzenegger;#ffffff,#8fa3bd
Clint Eastwood;#ffe2a8,#c9702b
Mel Gibson
Action Icons;#ffe05a,#e0452a
Chuck Norris;#ffe2a8,#c9702b
Jackie Chan;#ffe05a,#e0302a
Death Grips;#ffffff,#d5dce8;DEATH/GRIPS
Viagra Boys;#ffffff,#8fd0ff
Entrapment;#e0fbff,#36bfe0;ENTRAPMENT;f=michroma
Death Stranding;#ffffff,#cfd8e2;DEATH/STRANDING;f=michroma
Hideo Kojima;#ffffff,#cfd8e2;f=michroma
The Weakest Link;#ff7a6a,#d8232a;~THE/WEAKEST/LINK
Trivial Pursuit;#cfe3ff,#4f86e0;TRIVIAL/PURSUIT;f=abril;low=1
Rampage;#ffe05a,#e0452a
@heavy
30 Rock;#ffffff,#8fd0f0;30 ROCK
Parks and Recreation;#ffe28a,#7fc05a;PARKS/~AND/RECREATION;f=bebas
Arrested Development;#ffb347,#f07a1e;ARRESTED/DEVELOPMENT;f=bebas
Nathan for You;#7fc8ff,#2f7fe0;NATHAN/FOR YOU
Curb Your Enthusiasm;#ffe26a,#f2b42a;CURB YOUR/ENTHUSIASM;f=bodoni
Review;#ffffff,#8fc8f0;REVIEW
Workaholics;#ffe13a,#f29a1e;WORKAHOLICS
The Fresh Prince of Bel-Air;#ffd21f,#e8308a;FRESH PRINCE
Detroiters;#ffd23a,#e06a2a;DETROITERS;f=shrikhand;low=1
Comedy Bang! Bang!;#ffe05a,#ff5a8a;COMEDY/BANG! BANG!
Comedy Bang Bang;#ffe05a,#ff5a8a;COMEDY/BANG BANG
Human Giant;#ffffff,#ffd23a
Mr. Show;#ffffff,#e8c23a
The Whitest Kids U’ Know;#ffffff,#8fd0ff;THE WHITEST/KIDS U’ KNOW
Saturday Night Live;#ffffff,#8fb0ff;SATURDAY/NIGHT LIVE;f=bebas
Key & Peele;#ffffff,#ffcf3a
Portlandia;#c8f0d0,#5fae7a
Stella
The State;#ffffff,#ffd23a
The Birthday Boys;#ffe05a,#3fa0ff;~THE/BIRTHDAY BOYS
I Think You Should Leave;#ffe23a,#f2b61e;I THINK YOU/SHOULD LEAVE;f=bebas
The Chair Company;#ffe0b0,#c98a4a
The Rehearsal;#ffffff,#d5dce8
How To with John Wilson;#ffe13a,#f2b41e
Documentary Now!;#ffffff,#e8433a
Party Down;#ffb0d8,#ff5aa0
Children’s Hospital;#ff8a8a,#e0302a
Eagleheart;#ffd75a,#d8432a
Delocated;#ffffff,#8fd0ff
The Eric Andre Show;#ffd23a,#e0452a;~THE/ERIC ANDRE/~SHOW;f=bowlby
On Cinema at the Cinema;#ffe07a,#d8432a;ON CINEMA/~AT THE CINEMA
Doughboys;#ffd9a0,#e08a3a
Who Charted?;#8fe0ff,#3f8fe0
YouTube;#ffffff,#ff6a6a;YouTube;low=1
KFC;#ffffff,#ff5a5a;KFC;sl=8
McDonald’s;#ffd23a,#f2a81e;McDONALD’S
Colonel Sanders;#ffffff,#ff5a5a
Reno 911!;#ffd23a,#e0452a;RENO 911!
The League;#ffffff,#7fc05a;THE LEAGUE;f=staatliches
Vice Principals;#ffd23a,#c8302a
Eastbound & Down;#ffe05a,#d8432a;EASTBOUND/& DOWN;f=righteous
Will Ferrell;#ffe05a,#ff7a2e
Adam Sandler;#ffe05a,#3fa0ff
Chris Farley;#ffe05a,#e0452a
Tim Allen;#ffd23a,#d8432a
Kids in the Hall;#ffffff,#ffd23a;~THE/KIDS IN/THE HALL
Peep Show;#ffffff,#8fd0ff
Nathan Barley;#ffe05a,#ff5a8a
Comedy TV
Lost;#ffffff,#c9d6e4;L O S T;f=michroma
Home Improvement;#ffe07a,#3f7fd0;HOME/IMPROVEMENT
NBA Jam;#ffe05a,#ff5a1f;NBA JAM;f=bungee;sl=8
Curling;#dff3ff,#5aa8f0
Air hockey;#dff3ff,#ff5a6a
Dodgeball;#ffe05a,#e0302a;DODGEBALL;f=alfa
Kitchen Nightmares;#ff7a5a,#d8232a;KITCHEN/NIGHTMARES;f=staatliches
Family Feud;#ffe05a,#ff7a1f;FAMILY/FEUD;f=righteous
@action
The Goonies;#fff07a,#ff9a1c,#d8280f;~THE/GOONIES;f=rocker;sl=0
Back to the Future;#fff36b,#ff9a1c,#e0301a;~BACK TO THE/FUTURE
Indiana Jones;#fff07a,#ff8a1c,#d8280f;INDIANA/JONES;arc=8
Spielberg;#fff07a,#ff8a1c,#d8280f
Steven Spielberg;#fff07a,#ff8a1c,#d8280f
Big Trouble in Little China;#fff07a,#ff8a1c,#d8280f;BIG TROUBLE/~IN/LITTLE CHINA;f=kaushan;low=1
Big Trouble
Buckaroo Banzai;#8ff0ff,#3f7fe0;BUCKAROO/BANZAI
Hudson Hawk
Last Action Hero
Twister;#ffffff,#8fa3bd,#4a5a70
Mortal Kombat;#fff07a,#ff9a1c,#c8200f;MORTAL/KOMBAT;f=rocker;sl=0
Mortal Kombat II;#fff07a,#ff9a1c,#c8200f;MORTAL/KOMBAT II;f=rocker;sl=0
Mortal Kombat Deep Cuts;#fff07a,#ff9a1c,#c8200f;MORTAL/KOMBAT;f=rocker;sl=0
Power Rangers;#ffffff,#8fd0ff,#2f63d0;POWER/RANGERS
Street Fighter II;#fff07a,#ff9a1c,#d8280f;STREET/FIGHTER II
Power Stone
Transformers;#ffffff,#a9b8cc,#5d6f88;TRANSFORMERS;f=teko;sl=0
@steel
Terminator;#ffffff,#8fa3bd,#ff5a4a,#a3120f;TERMINATOR
The Terminator;#ffffff,#8fa3bd,#ff5a4a,#a3120f;~THE/TERMINATOR
Terminator 2: Judgment Day;#ffffff,#8fa3bd,#e7eef8,#5d6f88;TERMINATOR 2/~JUDGMENT DAY
Total Recall;#ffd0b0,#ff6a3a,#ffc090,#a3300f
Mega Man;#e8f8ff,#4ab8ff,#bfeaff,#1f5fd0;MEGA/MAN
Smash TV
Short Circuit
Blade;#ffffff,#8f9db0,#ff5a5a,#8a0f14;BLADE
Metropolis;#ffeac0,#c8a060,#fff2d8,#8a6a34;METROPOLIS;f=limelight
Micro Machines
GoldenEye;#fff3b0,#e0a82e,#fff0b8,#8c5312;GOLDENEYE/~007
@mil
Metal Gear;#ffffff,#b9c6d8;METAL GEAR;f=teko
Combat
Missile Command;#8fe0ff,#e0452a
Missile Command-style defense;;MISSILE/COMMAND
Battleship;#dfeefa,#5a8fc0;BATTLESHIP
Battleship-style games;#dfeefa,#5a8fc0;BATTLESHIP
@stencil
GoldenEye 007;#fff3b0,#e0a82e
Mad Max;#ffe2a8,#d86a1c;MAD MAX;f=anton
Escape from L.A.;#ffffff,#d8432a
Escape from New York;#ffffff,#d8432a;~ESCAPE FROM/NEW YORK
Area 51;#d6ffb0,#5fbf3a
Area 51 arcade shooter;#d6ffb0,#5fbf3a;AREA 51
Lunar Lander;#dfe9f5,#8fa3bd
@comic
Teenage Mutant Ninja Turtles;#d6ff6a,#4fb82a;~TEENAGE MUTANT/NINJA/TURTLES;x=#1c4a10;arc=8
TMNT;#d6ff6a,#4fb82a;TMNT;x=#1c4a10
The Adventures of Pete & Pete;#ffe05a,#ff7a2e;PETE & PETE
Pete & Pete;#ffe05a,#ff7a2e
Scott Pilgrim;#ffe05a,#ff5a3a;SCOTT/PILGRIM;x=#1f3f8a
Beavis and Butt-Head;#ffe05a,#ff8a2a;BEAVIS/~AND/BUTT-HEAD;x=#1a1a1a
Austin Powers;#ffe05a,#ff7ab8;AUSTIN/POWERS;f=shrikhand;low=1;x=#5a1fa0
JoJo’s Bizarre Adventure;#ffe05a,#ff5ab0;JOJO’S/~BIZARRE ADVENTURE;x=#5a1fa0
One Punch Man;#ffe05a,#ffb01a;ONE PUNCH/MAN
Dragon Ball Z;#ffe64a,#ff9a1c;DRAGON/BALL Z;x=#c4161c
Yu Yu Hakusho;#d6ff8a,#3fae5a;YU YU/HAKUSHO;x=#123a20
Hunter × Hunter;#ffe05a,#ff8a2a;HUNTER/× HUNTER;x=#1c4a10
Creepshow;#d6ff6a,#4fb82a;CREEPSHOW;f=creepster
The Mask;#d6ff5a,#4fc82a;~THE/MASK;x=#6a1fa0
Son of the Mask;#d6ff5a,#4fc82a;~SON OF/THE MASK;x=#6a1fa0
Mars Attacks!;#d8ff5a,#5fc82a;MARS/ATTACKS!;x=#a3120f
Celebrity Deathmatch;#ffe05a,#ff5a3a
Broforce;#ffe05a,#ff5a1f;BROFORCE;f=blackops;x=#1f2f5a
Boomerang Fu;#ffe05a,#ff7a2e
Rhythm Heaven;#ffd0f0,#ff6ac0
WarioWare;#ffe05a,#ffb01a;WARIO/WARE;x=#5a1fa0
WarioWare (Nintendo);#ffe05a,#ffb01a;WARIO/WARE;x=#5a1fa0
WarioWare: Smooth Moves;#ffe05a,#ffb01a;WARIO/WARE;x=#5a1fa0
@toon
South Park;#ffffff,#dfeefa;SOUTH/PARK;f=staatliches;x=#1f5fd0
The Simpsons;#ffe13a,#ffcf1a;~THE/SIMPSONS;x=#1a1a1a
Bob’s Burgers;#ffe05a,#ffb01a;BOB’S/BURGERS;x=#c4161c
King of the Hill;#ffe05a,#e8a01e;KING/~OF THE/HILL;x=#1f3f8a;f=alfa
Rugrats;#ffe05a,#ff8a2a;RUGRATS;x=#1f8a8a
Hey Arnold!;#ffd23a,#ff8a2a;HEY/ARNOLD!;x=#1f3f8a
Rocko’s Modern Life;#ffe05a,#ff7ab8;ROCKO’S/~MODERN LIFE;x=#3f1f8a
Ren & Stimpy;#ffb0a0,#e8433a;REN &/STIMPY;x=#1f3f8a
Doug;#8fe08a,#3fae5a;DOUG;x=#123a20
Aaahh!!! Real Monsters;#ff9a5a,#d8232a;AAAHH!!!/REAL MONSTERS;x=#3f1f5a;f=creepster
CatDog;#ffd23a,#ff8a2a
Angry Beavers;#ffd0a0,#c8743a
KaBlam!;#ffe05a,#e0302a;KABLAM!;f=bangers;x=#1f3f8a
Rocket Power;#8fe0ff,#ff7a2e
Johnny Bravo;#ffe05a,#ff8a2a;x=#1a1a1a
Dexter’s Laboratory;#8fe0ff,#3f7fe0;DEXTER’S/~LABORATORY
Powerpuff Girls;#ffb0d8,#ff5aa0;POWERPUFF/GIRLS;x=#1f8a5a
Courage the Cowardly Dog;#ffb0d8,#b56cff;COURAGE/~THE COWARDLY DOG
Dr. Katz
The Critic;#ffe05a,#d8432a
Home Movies;#ffe05a,#3fa0ff
Sealab 2021;#8fe0ff,#1f7fc0
Space Ghost;#ffffff,#8fb0ff
Space Ghost Coast to Coast;#ffffff,#8fb0ff;SPACE GHOST/~COAST TO COAST
Aqua Teen Hunger Force;#ffe05a,#e0452a;AQUA TEEN/~HUNGER FORCE
Metalocalypse;#ffffff,#8f9db0;METAL/OCALYPSE;f=metal;x=
Xavier: Renegade Angel;#ffd23a,#b56cff
Wonder Showzen;#ffe05a,#3fcf6a
Super Mario;#ffe13a,#ff4d3a;SUPER/MARIO;x=#1a2f7a
Mario;#ff6a5a,#e0202a;MARIO;x=#1a2f7a
Super Mario Bros. 3;#ffe13a,#ff8a1c;SUPER/~MARIO BROS./3;x=#c4161c
Mario Kart / Super Mario Bros.;#ffe13a,#ff4d3a;MARIO/KART;x=#1a2f7a
Mario Party’s duel/1-v-3/2-v-2 formats;#ffe13a,#ff4d3a;MARIO/PARTY;x=#1a2f7a
Mario Bros.;#8fe0ff,#2f7fe0;MARIO BROS.
Pokémon;#ffe23a,#ffc31a;POKéMON;x=#2a4fae;f=luckiest
Sonic the Hedgehog;#ffffff,#8fc8ff;SONIC/~THE HEDGEHOG;x=#1f3fc0
Sonic the Hedgehog 2;#ffffff,#8fc8ff;SONIC 2/~THE HEDGEHOG;x=#1f3fc0
Sonic the Hedgehog 3;#ffffff,#8fc8ff;SONIC 3/~THE HEDGEHOG;x=#1f3fc0
Crash Bandicoot;#ffb04a,#ff6a1a;CRASH/BANDICOOT;x=#5a2408;arc=8
Angry Birds;#ffffff,#ffe07a;ANGRY/BIRDS;x=#c4161c
Flappy Bird;#ffffff,#d6ffb0;FLAPPY/BIRD;f=press;x=#3f8a3a
Fruit Ninja;#ffe05a,#8fd03a;FRUIT/NINJA;x=#a3201a
Bomberman;#ffe05a,#ff8a2a;BOMBERMAN;x=#1f3f8a
Puyo Puyo;#8fe0ff,#ff7ab8
Puzzle Bobble;#ffe05a,#ff7ab8
Puzzle Bobble / Bust-a-Move;#ffe05a,#ff7ab8;PUZZLE/BOBBLE
Candy Crush Saga;#ffd0f0,#ff5ab0;CANDY/CRUSH/~SAGA;x=#6a1fa0
Vampire Survivors;#ffe07a,#d8232a;VAMPIRE/SURVIVORS;f=pirata;x=#2a0a14
Worms;#ffb0c8,#ff6a8a
Duck Game;#ffe05a,#ff9a1c
Ultimate Chicken Horse;#ffe05a,#e0452a
Ace Ventura;#ffe05a,#3fcf6a;ACE/VENTURA;x=#5a1fa0
Tommy Boy;#ffe05a,#ff7a2e
Beverly Hills Ninja;#ffe05a,#e0302a
Kung Pow! Enter the Fist;#ffe05a,#e0302a;KUNG POW!/~ENTER THE FIST;f=kaushan;low=1
The Santa Clause;#ff7a6a,#d8202a
Elf;#ffe05a,#ffffff;ELF;x=#1c7a2a
Ernest Goes to Camp;#ffe05a,#7fc05a;ERNEST/~GOES TO CAMP
Ernest Scared Stupid;#ffe05a,#7fc05a;ERNEST/~SCARED STUPID
Megamind;#8fd0ff,#3f6fe0
Brave;#8fe0d0,#2f8a8a;BRAVE;f=almendra
The Jungle Book;#ffe07a,#7fae3a;~THE/JUNGLE BOOK
Coneheads;#ffe05a,#ff8a2a
Little Shop of Horrors;#d6ff6a,#4fb82a;~LITTLE SHOP OF/HORRORS;f=creepster;x=#7a1f5a
Problem Child;#ffe05a,#e0302a
Mrs. Doubtfire;#ffd0e4,#d86a9a;MRS./DOUBTFIRE;f=abril;x=
The Nutty Professor;#d8b0ff,#8f4fe0
Drop Dead Fred;#d6ff5a,#e0452a
Emoji;#ffe05a,#ffb01a
Wild & Crazy Kids;#ffe05a,#ff5a8a
Figure It Out;#ffe05a,#3fa0ff
Kenan & Kel;#ffb04a,#ff6a1a;KENAN/& KEL;x=#1f5f8a
Clarissa Explains It All;#8fe0ff,#ff5ab0;CLARISSA/~EXPLAINS IT ALL
Hey Dude;#ffd23a,#e06a2a
Salute Your Shorts;#ffe05a,#3fae5a
Double Dare;#ffe05a,#ff5a3a;DOUBLE/DARE;x=#1f3fc0
90s Nickelodeon;#ffb04a,#ff6a00;90s/NICKELODEON;f=chango;x=
Nick Arcade;#ffe05a,#ff5a8a
Joe Dirt;#ffe05a,#c8743a
Planet Coaster;#8fe0ff,#3f8fe0;PLANET/COASTER
Planet Coaster 2;#8fe0ff,#3f8fe0;PLANET/COASTER 2
Snack Lore;#ffe05a,#ff7a2e
Flavor Lab;#d6ff6a,#3fcf6a
Fast Food History;#ffe05a,#e0302a
Toy Fads
@toy
Game Mutation;;GAME/MUTATION
Toy Story;;TOY/STORY;c=#ffe13a;x=#1f4fc0
Candy Land;;CANDY/LAND
Uno;;UNO
Tetris;;TETRIS;x=#14204a
Tetris Attack;;TETRIS/ATTACK
Hungry Hungry Hippos;;HUNGRY HUNGRY/HIPPOS
Mr. Potato Head;;MR. POTATO/HEAD
Simon;;SIMON
Pictionary
Connect Four
Super Monkey Ball
Katamari;;KATAMARI
Katamari Damacy;;KATAMARI/DAMACY
Operation;;OPERATION
Jenga
ChuChu Rocket!
Lemmings
Home
@nes
Castlevania;#ffe07a,#ff8a3a;CASTLEVANIA;f=pirata;x=#7a1410
Castlevania: Symphony of the Night;#ffffff,#c9b27a;CASTLEVANIA/~Symphony of the Night;f=pirata;x=
Pac-Man;#ffe92a,#ffb400;PAC-MAN;f=chango;x=#d8302a
Space Invaders;#c8ffb0,#4fd03a;SPACE/INVADERS;x=#1f3f8a
Galaga;#8fe0ff,#3f7fe0
Asteroids;#ffffff,#8fd0ff;ASTEROIDS;f=vt;x=
Breakout;#ffe05a,#ff5a3a
Pong;#ffffff,#d5dce8;PONG;x=
Snake;#c8ffb0,#4fd03a
Dig Dug;#8fe0ff,#2f7fe0;DIG DUG
Mr. Driller;#ffe05a,#ff5a8a
Duck Hunt;#ffe05a,#ff8a3a;DUCK/HUNT
Frogger;#c8ff8a,#4fc83a;FROGGER
Seinfeld;#ff5a4a,#d8202a;Seinfeld;f=shrikhand;low=1;x=#ffe13a
Nintendo;#ff6a5a,#e0202a;Nintendo;f=archivo;low=1;x=
Arcade;#ffe05a,#ff5ab0
Metroid;#ff9a5a,#d8302a;METROID;f=teko
Marble Madness;#8fe0ff,#b56cff
Robotron 2084;#8fffc0,#ff5a5a
Paperboy;#ffffff,#ffe05a;PAPERBOY;x=#1f5fd0
Crossy Road;#ffffff,#8fe0ff;CROSSY/ROAD;x=#2a6a2a
slither.io;#c8ff8a,#3fcf6a;slither.io;f=titan;low=1;x=
Slither;#c8ff8a,#3fcf6a;f=titan;x=
Stacker;#ffffff,#ff5a5a
Sokoban
Bishi Bashi
Jackbox
TowerFall;#ffe07a,#e06a2a
Nidhogg;#ffb04a,#ffe05a
Windjammers;#8fe0ff,#ff7a2e;WIND/JAMMERS;f=racing
“2 Player Games: The Challenge”;#ffe05a,#ff5a3a;2 PLAYER/GAMES
Sunset Riders;#ffe05a,#ff7a2e;SUNSET/RIDERS;f=rye
Megatouch;#8fe0ff,#ff5ab0;MEGATOUCH;f=audiowide;x=
Photo Hunt;#8fe0ff,#ff5ab0;PHOTO/HUNT;f=audiowide;x=
Golf Story;#c8ff8a,#3fae5a;GOLF/STORY
Bricks Breaker Quest;#8ff0ff,#ff5ab0;BRICKS/BREAKER;f=audiowide;x=
Hole.io;#ffffff,#8fd0ff;Hole.io;f=titan;low=1;x=
Hole.it;#ffffff,#8fd0ff;Hole.it;f=titan;low=1;x=
@term
The Matrix;#d6ffd8,#4fe06a;THE MATRIX
WarGames;#c8f0ff,#4fb8ff;WARGAMES
Tron;#d8f8ff,#4fd8ff;TRON;f=wallpoet
TRON: Legacy;#d8f8ff,#4fd8ff;TRON/~LEGACY;f=wallpoet
Typing of the Dead;#ffb0a0,#e0302a
@scifi
Star Trek;#fff07a,#ffc31a,#e0861a;STAR TREK;chrome=
Starship Troopers;#ffffff,#b9c6d8,#6f829c;STARSHIP/TROOPERS
Alien;#f2fff0,#b8e8c0;A L I E N;f=michroma;chrome=
Aliens;#e8f6ff,#7fc0ff;ALIENS;f=michroma;chrome=
Men in Black;#ffffff,#c9d3e0,#7a8aa0;MEN IN BLACK;f=michroma
The Fifth Element;#ffe9a0,#ffb04a,#e0701a;THE FIFTH/ELEMENT
2001: A Space Odyssey;#ffffff,#d5dce8;2001/~A SPACE ODYSSEY;f=michroma;chrome=
Westworld;#ffffff,#d5dce8;WESTWORLD;f=michroma;chrome=
Ex Machina;#ffffff,#b9d0e8;EX MACHINA;f=michroma;chrome=
Moon;#ffffff,#b9c6d8;MOON;f=michroma;chrome=
Moonraker;#ffffff,#b9c6d8
The Black Hole;#ffd0a0,#e0452a
Neon Genesis Evangelion;#ffffff,#d8432a;~NEON GENESIS/EVANGELION;f=bodoni;chrome=
Ghost in the Shell;#c8ffe0,#3fcfa0
Akira;#ff6a5a,#d8101a;AKIRA;f=anton;chrome=
F-Zero;#ffe05a,#ff7a2e,#d8280f;F-ZERO
Geometry Wars;#c8ffb0,#3fe08a
TimeSplitters
Keep Talking and Nobody Explodes;#ffe05a,#e0452a;KEEP TALKING/~AND NOBODY/EXPLODES;f=staatliches;chrome=
@tech
Daft Punk;#ffffff,#ff7a6a;DAFT/PUNK;f=bungee;g=
Justice;#ffe9a0,#e0b04a
Kavinsky;#ffb0d8,#ff3f8a;Kavinsky;f=pacifico;low=1
Carpenter Brut;#ffb0d8,#ff3f5a
Perturbator;#ffb0ff,#b03fff
Skrillex;#ffffff,#8ff0c0
Knife Party
Zomboy;#d6ff5a,#4fd03a
Kavinsky / Skrillex / Knife Party / Zomboy;#ffb0d8,#ff3f8a;KAVINSKY · SKRILLEX/KNIFE PARTY · ZOMBOY
Guitar Hero;#ffe9b0,#d86a2a;GUITAR/HERO;f=rocker;g=
Crazy Taxi;#ffe05a,#ff8a2a;CRAZY/TAXI;f=racing;g=
SSX Tricky;#ffe05a,#ff5ab0;SSX/TRICKY;f=racing;g=
Prevue Channel;#ffffff,#8fd0ff;PREVUE/~CHANNEL;g=
@neon
Boogie Nights;#ffd6f4,#ff4fc3;BOOGIE/NIGHTS
Boogie Nights / Licorice Pizza;#ffd6f4,#ff4fc3;BOOGIE/NIGHTS
Fear and Loathing in Las Vegas;#ffe05a,#e0452a;~FEAR AND/LOATHING/~IN LAS VEGAS;f=eater;g=
Wheel of Fortune;#ffe05a,#ff7ab8;WHEEL/~OF/FORTUNE;f=righteous;g=#b03fff
The Price Is Right;#ffe05a,#ff9a1c;~THE/PRICE/IS RIGHT;f=righteous;g=
Deal or No Deal;#ffe9a0,#e0a12e;DEAL/~OR/NO DEAL;f=archivo;g=
Who Wants to Be a Millionaire;#e8d0ff,#8f6fff;~WHO WANTS TO BE A/MILLIONAIRE;f=playfair;g=#5a3fff
Jeopardy!;#ffffff,#8fb8ff;JEOPARDY!;f=anton;g=
The Real Housewives;#ffe9f4,#ff5ab0;~THE REAL/HOUSEWIVES;f=playfair;g=#a0206a
The Newlywed Game;#ffb0d8,#ff4f8a;THE/NEWLYWED/GAME;f=shrikhand;low=1;g=
Nickelodeon GUTS;#ffe05a,#ff5a1f;GUTS;f=bungee;g=#7a3fff
GUTS;#ffe05a,#ff5a1f;GUTS;f=bungee;g=#7a3fff
Nirvanna the Band the Show;#ffffff,#ffe05a;NIRVANNA/~THE BAND THE SHOW;f=bodoni;g=
@creep
The Ring;#dff0f4,#7fa8b8;~THE/RING;f=playfair
The Exorcist;#e8c8ff,#7a4ab0;~THE/EXORCIST;f=playfair
Halloween;#ffb04a,#e0601a;HALLOWEEN;f=playfair
The Texas Chain Saw Massacre;#ffe05a,#e0302a;~THE TEXAS/CHAIN SAW/MASSACRE;f=bangers
Beetlejuice;#e8ffb0,#5fc83a;BEETLEJUICE
Gremlins;#d6ff8a,#4fb83a;GREMLINS
The Toxic Avenger;#d6ff5a,#3fcf2a;~THE/TOXIC/AVENGER;f=rubikdirt
Class of Nuke ’Em High;#d6ff5a,#3fcf2a;~CLASS OF/NUKE ’EM HIGH;f=rubikdirt
Troma;#ffe05a,#e0452a;TROMA;f=bangers
Return of the Living Dead;#d6ff8a,#e0452a;~RETURN OF THE/LIVING DEAD
Night of the Creeps
Tremors;#ffe0a0,#c8743a;TREMORS;f=rye
The Nightmare Before Christmas;#ffe9b0,#e08a2a;~THE/NIGHTMARE/~BEFORE CHRISTMAS
Edward Scissorhands;#ffffff,#c9d6e4;EDWARD/SCISSORHANDS;f=playfair
Tim Burton;#ffffff,#c9b8e4
Frankenhooker;#ffb0d8,#e0305a
Basket Case
Bad Taste
Braindead / Dead Alive;#ffe05a,#d8302a;DEAD/ALIVE
Dead Alive;#ffe05a,#d8302a
Brain Damage
From Beyond;#e0b0ff,#a03fe0
Re-Animator;#d6ff5a,#4fd03a;RE-ANIMATOR
Society
The Blob (1988);#ffb0d8,#e0306a;THE BLOB
Are You Afraid of the Dark?;#ffe05a,#e08a2a;~ARE YOU/AFRAID/~OF THE DARK?;f=playfair
Trick ’r Treat;#ffb04a,#e0601a;TRICK/’R TREAT
What We Do in the Shadows;#ffe9b0,#c8302a;WHAT WE DO/~IN THE/SHADOWS;f=pirata
Psycho Goreman;#e0b0ff,#d8305a;PSYCHO/GOREMAN;f=metal
Garth Marenghi’s Darkplace;#ffd0a0,#d8302a;~GARTH MARENGHI’S/DARKPLACE;f=bodoni
Man to Man with Dean Learner;#ffe0a0,#c8743a;MAN TO MAN/~WITH DEAN LEARNER;f=righteous
Congo;#ffe05a,#c86a1a;CONGO;f=anton
Zach Cregger-ish;#ffffff,#d8302a;ZACH/CREGGER
@blood
Friday the 13th;#ff6a55,#c3120f;FRIDAY/THE 13TH;f=bebas
A Nightmare on Elm Street;#ff6a55,#c3120f;~A/NIGHTMARE/~ON ELM STREET;f=pirata
Evil Dead;#ff6a55,#c3120f;EVIL/DEAD;f=eater
Army of Darkness;#ffe9b0,#c98a2a;~ARMY OF/DARKNESS;f=cinzel
Shaun of the Dead;#ff7a6a,#c8181a;SHAUN/~OF THE/DEAD;f=anton
Child's Play;#ff8a5a,#d8202a;CHILD’S/PLAY;f=creepster
Scream;#ffffff,#d8dde6;SCREAM;f=anton
Hellraiser;#ffe9c0,#c8743a;HELLRAISER;f=metal
Saw;#ffffff,#c9b8b0;SAW;f=rocksalt
It;#ff5a4a,#c3120f;IT;f=anton
Terrifier;#ffffff,#c8181a;TERRIFIER;f=nosifer
The Thing;#d8f4ff,#6fb8e8;THE/THING;f=anton
The Thing (1982);#d8f4ff,#6fb8e8;THE/THING;f=anton
The Fly;#d6ff8a,#5fbf3a;THE FLY;f=anton
The Shining;#ffe23a,#f2b41e;THE/SHINING;f=limelight
Barbarian;#ff7a5a,#c8181a;BARBARIAN;f=anton
Bring Her Back;#ffffff,#c8b0b0;f=playfair
Green Room;#c8ff9a,#4fae3a;GREEN/ROOM;f=anton
Candyman;#ffd0a0,#d8302a;f=playfair
Phantasm;#ffffff,#b9c6d8;f=playfair
Malignant;#ff7a6a,#c8181a;f=anton
M3GAN;#ffffff,#ffb0d0;M3GAN;f=michroma
Mandy;#ff8a6a,#d8202a;MANDY;f=metal
Possessor;#ffe05a,#e0452a;f=anton
Infinity Pool;#ffffff,#8fd0ff;f=anton
The Substance;#ffffff,#ffe05a;THE/SUBSTANCE;f=anton
The Wailing;#ffffff,#c8181a;f=playfair
Color Out of Space;#ffb0ff,#b03fff;~COLOR/OUT OF SPACE;f=righteous
In the Mouth of Madness;#ffe0b0,#c8302a;~IN THE MOUTH OF/MADNESS;f=playfair
Prince of Darkness;#d6ffb0,#5fae3a;f=playfair
The Cabin in the Woods;#ffffff,#b9c6d8;THE CABIN/~IN THE/WOODS;f=anton
Scanners;#ffffff,#8fd0ff;f=anton
Videodrome;#ffb0b0,#e0302a;VIDEODROME;f=michroma
Cronenberg;#ffb0a0,#c8302a;f=playfair
David Cronenberg / Cronenberg;#ffb0a0,#c8302a;DAVID/CRONENBERG;f=playfair
John Carpenter;#d8f4ff,#6fb8e8;~JOHN/CARPENTER;f=playfair
Nosferatu;#ffffff,#c9b8b0;NOSFERATU;f=fraktur;low=1
House (1977);#ffb04a,#e0301a;HOUSE;f=creepster
Hausu;#ffb04a,#e0301a;HAUSU;f=creepster
Resident Evil;#ffffff,#d8302a;RESIDENT/EVIL;f=anton
Resident Evil 3: Nemesis;#ffffff,#d8302a;RESIDENT/EVIL 3;f=anton
Silent Hill;#ffffff,#b9b0a8;SILENT/HILL;f=playfair
House of the Dead;#ffe05a,#d8302a;~HOUSE OF THE/DEAD;f=eater
The Call of Cthulhu;#c8ffd8,#3f9f7a;~THE CALL OF/CTHULHU;f=uncial;low=1
American Psycho;#ffffff,#d8202a;AMERICAN/PSYCHO;f=bodoni
Doom;#ffe07a,#ff8a2a,#c8200f;DOOM;f=blackops
Doom II;#ffe07a,#ff8a2a,#c8200f;DOOM II;f=blackops
Maximum Overdrive;#8fe08a,#d8302a;MAXIMUM/OVERDRIVE;f=anton
Chopping Mall;#8ff0ff,#ff3f8a;CHOPPING/MALL;f=audiowide
@metal
Black Sabbath;#e8c8ff,#9a5ad0;BLACK/SABBATH;f=shrikhand;low=1
Sleep;#d8ffb0,#6fae3a;SLEEP;f=fraktur;low=1
OM;#ffe9b0,#c98a2a;OM;f=uncial
Electric Wizard;#d8ffb0,#8f5fd0;ELECTRIC/WIZARD
High on Fire;#ffe07a,#e0401a;HIGH/~ON/FIRE
Kyuss;#ffe07a,#d8602a;KYUSS;f=righteous
Fu Manchu;#ffe05a,#ff6a2a;FU MANCHU;f=righteous
Queens of the Stone Age;#ffd0a0,#d8302a;QUEENS/~OF THE/STONE AGE;f=righteous
Monolord
Windhand
YOB
Boris
Earth;#ffe0b0,#a8743a;EARTH;f=fraktur;low=1
Sunn O)));#ffffff,#8f9db0;SUNN O)))
Doom Metal;#d8b0ff,#7a3fb0;DOOM/METAL
Melvins;#ffe05a,#e0452a;MELVINS;f=chango
Uncle Acid & the Deadbeats;#ffe07a,#d8302a;UNCLE ACID/~& THE DEADBEATS;f=pirata
King Buffalo;#ffd0a0,#d8702a;f=righteous
Heavy Metal;#ffe07a,#ff7a2e,#c8200f;HEAVY/METAL
REZN;#ffd0f0,#b05aff,#4f8fff;REZN;f=righteous
Berserk;#ff6a55,#c3120f;BERSERK;f=metal
@rock
King Gizzard;#d6ff5a,#3fcf6a;KING/GIZZARD;f=creepster
King Gizzard & the Lizard Wizard;#d6ff5a,#3fcf6a;KING GIZZARD/~& THE LIZARD WIZARD;f=creepster
Buckethead;#ffffff,#d8302a;BUCKET/HEAD;f=anton
Primus;#ffb04a,#c8541c;PRIMUS;f=chango
Ween;#c8d06a,#7f8a2a;WEEN;f=chango
Mr. Bungle;#ffb0a0,#c8302a;MR./BUNGLE;f=chango
Faith No More;#ffffff,#d8302a;f=playfair
The Mars Volta;#ffe0b0,#d8702a;THE MARS/VOLTA;f=righteous
Osees;#ffe05a,#b56cff;OSEES;f=chango
Thee Oh Sees deep cuts;#ffe05a,#b56cff;THEE/OH SEES;f=chango
Ty Segall;#ffe05a,#ff5a3a;f=righteous
Slift;#ffd0f0,#8f5fff;f=righteous
Frankie and the Witch Fingers;#ffe05a,#ff5ab0;FRANKIE/~AND THE/WITCH FINGERS;f=righteous
Tony Hawk’s Pro Skater;#ffffff,#d8302a;~TONY HAWK’S/PRO/SKATER;f=marker
@script
Stevie Wonder;#ffe07a,#c86a2a;Stevie/Wonder
Bob Marley;#ffe05a,#3fae3a;Bob/Marley;f=righteous
Elvis Presley;#ffe9a0,#e0a12e;ELVIS;f=limelight
Michael Jackson;#ffffff,#d8dde6;Michael/Jackson
David Bowie;#ff9a6a,#3f8fff;BOWIE;f=righteous
Tupac Shakur;#ffffff,#d8b04a;TUPAC;f=fraktur;low=1
The Beatles;#ffffff,#d8dde6;THE/BEATLES;f=bodoni
Backstreet Boys;#ffffff,#8fb8ff;BACKSTREET/BOYS;f=teko
*NSYNC;#8fd0ff,#3f7fff;*NSYNC;f=bowlby
Talking Heads;#ff8a6a,#d8302a;TALKING/HEADS;f=archivo
Music
The Lonely Island;#ffe05a,#ff7ab8;The Lonely/Island;f=pacifico
Popstar: Never Stop Never Stopping;#ffe05a,#ff5ab0;POPSTAR;f=righteous
Walk Hard;#ffe9a0,#e0a12e;WALK/HARD;f=rye
Flight of the Conchords;#ffe0b0,#d8702a;Flight/~of the/Conchords;f=righteous
I Love Lucy;#ffffff,#ffb0c0;I Love/Lucy
The Secret Lives of Mormon Wives;#ffd0e4,#ff7ab0;~The Secret Lives of/MORMON WIVES;f=abril
Mancala;#ffe0b0,#c8743a;f=righteous
Married... with Children;#ffe05a,#e0452a;Married.../~with Children;f=abril
Pretty in Pink;#ffc0e4,#ff5ab0;Pretty/in Pink;f=marker
Sixteen Candles;#ffd0e4,#ff7ab0;Sixteen/Candles
@hand
Wayne’s World;#ffffff,#b9a8ff;WAYNE’S/WORLD;f=shrikhand;low=1;x=#3a1f8a
ShambConkins Horror;#ff7a6a,#c8181a;SHAMBCONKINS/~HORROR;f=creepster
Mylo;#ffe9b0,#ffb04a
KC;#ffe9b0,#ffb04a
Loki;#ffe9b0,#ffb04a
The Chris Gethard Show;#ffe05a,#ff5a3a;~THE/CHRIS GETHARD/~SHOW;f=marker
Pee-wee’s Big Adventure;#ffffff,#ff6a5a;Pee-wee’s/~Big Adventure;f=lobster
Happy Gilmore;#ffe05a,#ff8a2a;HAPPY/GILMORE;f=marker
Caddyshack;#c8ff8a,#3fae3a;CADDYSHACK;f=abril
The Waterboy;#ffe05a,#3f8fff;THE/WATERBOY;f=alfa
Ferris Bueller’s Day Off;#ffffff,#e0452a;FERRIS/BUELLER’S/~DAY OFF;f=marker
Uncle Buck;#ffe05a,#e0452a;UNCLE/BUCK;f=marker
Planes, Trains and Automobiles;#ffffff,#8fb8ff;PLANES, TRAINS/~AND/AUTOMOBILES;f=bebas
John Hughes;#ffffff,#ff7ab8;John/Hughes;f=marker
The Breakfast Club;#ffffff,#d5dce8;THE/BREAKFAST/CLUB;f=marker
Home Alone;#ffffff,#ffb0a0;HOME/ALONE;f=alfa;x=#c4161c
Home Alone 2;#ffffff,#ffb0a0;HOME/ALONE 2;f=alfa;x=#c4161c
Christmas Vacation;#ff7a6a,#d8202a;Christmas/Vacation;f=lobster
Bad Santa;#ff7a6a,#d8202a;BAD/SANTA;f=marker
Be Kind Rewind;#ffe05a,#3fa0ff;BE KIND/REWIND;f=marker
The Brothers Solomon;#ffe05a,#ff7a2e;f=marker
Hot Rod;#ffe05a,#e0302a;HOT ROD;f=racing
ShambConkins;#ffe05a,#ff7a2e;f=luckiest
ShambConkins Friends;#ffe05a,#ff7a2e;SHAMBCONKINS/~FRIENDS;f=luckiest
Home;#ffe9b0,#ffb04a;Home
House Favorite;#ffe9b0,#ffb04a;House/Favorite
House Rules;#ffe9b0,#ffb04a;House/Rules
Vietnamese Food;#ffe05a,#e0302a;Vietnamese/Food
Motivational Poster;#ffffff,#b9c6d8;MOTIVATIONAL/~POSTER;f=playfair
Recruiting;#ffffff,#ffb04a;f=marker
Unlimited Savory Systems;#ffffff,#d9ceb2;~unlimited/SAVORY/SYSTEMS;f=abril
Jackass;#ffffff,#e4e0d4;jackass;f=marker
Daria;#ffe05a,#8f5fd0;DARIA;f=marker
@brush
Tim and Eric;#ffe05a,#ff5ab0;TIM &/ERIC;f=chango
Tim & Eric;#ffe05a,#ff5ab0;TIM &/ERIC;f=chango
Tim and Eric Awesome Show, Great Job!;#ffe05a,#ff5ab0;~TIM AND ERIC/AWESOME SHOW/~GREAT JOB!;f=chango
Tim and Eric / Check It Out!;#8fe0ff,#3f8fff;CHECK/IT OUT!;f=chango
Wet Hot American Summer;#ffe05a,#ff5a3a;WET HOT/~AMERICAN/SUMMER;f=chango
The Mighty Boosh;#ffe05a,#b56cff;~THE/MIGHTY BOOSH;f=chango
Strangers with Candy;#ffb0d8,#ff5a8a;Strangers/~with/Candy
Matt & Trey;#ffffff,#8fd0ff;MATT/& TREY;f=marker
BASEketball;#ffb04a,#ff6a1a;BASEketball;f=alfa;x=#5a2408
Cannibal! The Musical;#ff7a6a,#c8181a;CANNIBAL!/~THE MUSICAL;f=rye
Orgazmo;#ffe05a,#ff5ab0;ORGAZMO;f=righteous
@kung
Seven Samurai;#ffffff,#d8302a;Seven/Samurai
Kurosawa;#ffffff,#d8302a
Akira Kurosawa;#ffffff,#d8302a;Akira/Kurosawa
Rashomon;#ffffff,#d8302a
Throne of Blood;#ff7a6a,#c8181a;Throne/~of/Blood
Yojimbo / Sanjuro;#ffffff,#d8302a;Yojimbo
Samurai Jack;#ffffff,#d8302a;Samurai/Jack
Samurai Champloo;#ffe05a,#d8302a;Samurai/Champloo
Ninja;#ffffff,#d8302a
Cowboy Bebop;#ffe05a,#e0452a;COWBOY/BEBOP;f=anton
Trigun;#ff8a5a,#d8202a;TRIGUN;f=anton
Chainsaw Man;#ffb04a,#e0452a;CHAINSAW/MAN;f=anton
Mob Psycho 100;#ffe05a,#8fd03a;MOB/PSYCHO 100;f=bangers
Dandadan;#8ff0ff,#ff5ab0;f=bangers
Bloodsport / Kickboxer double down;#ff7a6a,#c8181a;BLOODSPORT/KICKBOXER;f=anton
Go;#ffffff,#d5dce8
Crank 2;#ffe05a,#e0302a;CRANK 2;f=anton
@west
Red Dead Redemption;#ff6a55,#c3120f;RED DEAD/~REDEMPTION
Red Dead Redemption 2;#ff6a55,#c3120f;RED DEAD/~REDEMPTION II
The Ballad of Buster Scruggs;#ffe7b0,#d9882b;~THE BALLAD OF/BUSTER/SCRUGGS
O Brother, Where Art Thou?;#ffe7b0,#c8743a;O BROTHER,/~WHERE ART THOU?
Raising Arizona;#ffe07a,#e06a2a;RAISING/ARIZONA
The Big Lebowski;#ffe07a,#f0a02a;~THE BIG/LEBOWSKI;f=pacifico;low=1
The Warriors;#ff6a55,#d8181a;THE/WARRIORS;f=marker;x=
Idiocracy;#ffe05a,#e0452a;IDIOCRACY;f=anton
@seventies
Death Proof;#ffe07a,#e0452a;DEATH/PROOF;f=anton
Anchorman;#ffe05a,#d8302a;ANCHORMAN
Semi-Pro;#ff9a4a,#3f7fd0;SEMI-PRO
Kingpin;#ffe05a,#e0452a;KINGPIN;f=shrikhand;low=1
Black Dynamite;#ffe05a,#e0702a;BLACK/DYNAMITE;f=shrikhand;low=1
Jim Henson;#c8ff8a,#3fae3a
MacGruber;#ffe05a,#d8302a;f=anton
Airheads
The Hangover;#ffffff,#ffcf3a;THE/HANGOVER;f=anton
Old School;#ffffff,#d8302a;OLD/SCHOOL;f=alfa
Step Brothers;#ffffff,#8fd0ff;STEP/BROTHERS;f=anton
Talladega Nights;#ffe05a,#e0302a;TALLADEGA/NIGHTS;f=racing
Blades of Glory;#dff3ff,#5aa8f0;BLADES/~OF/GLORY;f=anton
Tropic Thunder;#ffe05a,#e06a1a;TROPIC/THUNDER;f=anton
The Naked Gun;#ffffff,#8fb0ff;~THE/NAKED GUN;f=anton
UHF;#ffe05a,#ff5a3a;UHF;f=chango
PCU;#ffffff,#d8302a;PCU;f=alfa
The Cable Guy;#8fe0ff,#3f8fff;THE/CABLE GUY;f=audiowide
Cable Guy;#8fe0ff,#3f8fff;f=audiowide
Zoolander;#ffffff,#c9d3e0;ZOOLANDER;f=bodoni
Being John Malkovich;#ffffff,#d5dce8;~BEING/JOHN/MALKOVICH;f=elite
Bruce Almighty;#ffe9a0,#8fd0ff;BRUCE/ALMIGHTY;f=playfair
Groundhog Day;#ffffff,#8fd0ff;f=playfair
One Flew Over the Cuckoo’s Nest;#ffffff,#d6c08a;~ONE FLEW OVER THE/CUCKOO’S/NEST;f=playfair
Jay and Silent Bob;#ffe05a,#7fc05a;JAY AND/SILENT BOB;f=marker
Clerks;#ffffff,#d5dce8;CLERKS;f=elite
Mallrats;#ffe05a,#ff5a3a;MALLRATS;f=bangers
Repo Man;#d6ff5a,#3fcf6a;REPO/MAN;f=anton
They Live;#ffffff,#d5dce8;THEY/LIVE;f=anton
Brazil;#ffe05a,#3fae5a;BRAZIL;f=pacifico;low=1
Face/Off;#ffffff,#8fb0d0;FACE/OFF;f=anton
Toast of London;#ffe0b0,#d8702a;TOAST/~OF LONDON;f=playfair
Fantômas;#ffe9a0,#c8302a;FANTÔMAS;f=limelight
Rush Hour (ThinkFun);#ffe05a,#e0302a;RUSH/HOUR;f=racing
@race
Trials;#ffe05a,#ff7a2e;TRIALS
@deco
James Bond;#ffffff,#d9b25a;007/~JAMES BOND;f=playfair
Goldfinger;#fff3a8,#e6a92a;GOLDFINGER;f=playfair
The Man with the Golden Gun;#fff3a8,#e6a92a;~THE MAN WITH THE/GOLDEN/GUN;f=playfair
Dr. No;#ffffff,#d9b25a;DR. NO;f=playfair
From Russia with Love;#ff8a7a,#d8202a;~FROM/RUSSIA/~WITH LOVE;f=playfair
Thunderball;#8fe0ff,#2f7fe0;THUNDERBALL;f=playfair
You Only Live Twice;#ffe0b0,#d8302a;~YOU ONLY/LIVE TWICE;f=playfair
Diamonds Are Forever;#e8f8ff,#8fc8ff;DIAMONDS/~ARE FOREVER;f=playfair
Live and Let Die;#ffe05a,#e0452a;~LIVE AND/LET DIE;f=playfair
The Spy Who Loved Me;#ffe9a0,#d8a02a;~THE SPY/WHO LOVED ME;f=playfair
A View to a Kill;#ffb0d8,#e03f8a;~A VIEW TO A/KILL;f=playfair
Licence to Kill;#ffffff,#d8302a;~LICENCE TO/KILL;f=playfair
Tomorrow Never Dies;#8fd0ff,#3f6fe0;~TOMORROW/NEVER DIES;f=playfair
The World Is Not Enough;#ffe0a0,#e08a2a;~THE WORLD IS/NOT ENOUGH;f=playfair
Monopoly;#ffffff,#ffe0d0;MONOPOLY;f=archivo;x=#d8202a
Chutes and Ladders;#8fe0ff,#3fae5a;CHUTES/~AND/LADDERS;f=titan;x=#1f3f8a
Major League;#ffffff,#8fb8ff;MAJOR/LEAGUE;f=alfa;x=#c4161c
Major League (film);#ffffff,#8fb8ff;MAJOR/LEAGUE;f=alfa;x=#c4161c
The Mighty Ducks;#8fe0c8,#2f9a8a;~THE MIGHTY/DUCKS;f=alfa;x=#5a2a6a
Walkabout Mini Golf;#c8ff8a,#3fae6a;WALKABOUT/~MINI GOLF;f=titan
Roast Battle;#ffb04a,#e0301a;ROAST/BATTLE;f=anton
The Traitors;#ffffff,#d8302a;THE/TRAITORS;f=playfair
Taskmaster;#ffe9a0,#d8302a;TASKMASTER;f=elite
Jurassic Park;#ffe9a0,#f2c03a;JURASSIC/PARK;f=anton;x=#a3120f
Stranger Things;#ff7a6a,#d8201a;STRANGER/THINGS;f=bodoni
Breaking Bad;#d6ffb0,#4fae3a;BREAKING/BAD;f=elite
Godzilla;#ffb04a,#e0401a;GODZILLA;f=anton
Camel (cigarette);#ffe05a,#d8932a;CAMEL;f=playfair
Yahtzee;#ffe05a,#e0302a;YAHTZEE;f=alfa
Yachty;#ffffff,#8fd0ff;f=alfa
Scrabble;#fff0c8,#d8b06a;SCRABBLE;f=archivo
Words With Friends;#ffe0b0,#ff9a3a;~WORDS WITH/FRIENDS;f=titan
Othello / Reversi;#c8ffd8,#3fae6a;OTHELLO;f=archivo
Checkers;#ffffff,#e0302a;f=archivo
tic-tac-toe;#ffffff,#8fd0ff;TIC-TAC-TOE;f=marker
darts;#ffffff,#e0302a;DARTS;f=anton
pool / billiards;#c8ffd8,#3fae6a;POOL;f=alfa
artillery / ballistic games;#ffe05a,#e0702a;ARTILLERY;f=blackops
`;
Object.assign(exports,{STYLES,ROWS});
