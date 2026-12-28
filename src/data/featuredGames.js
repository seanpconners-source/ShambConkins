// The Arcade's Featured shelf, in the order shown (owner picks these: add a game's id when it has just been worked on,
// take one out when it has had its turn). Ids are game ids from gameRegistry.js and packs/; an unknown id is skipped.
const FEATURED_GAMES=[
 'shamb-golf-story',          // Once Upon a Par (Dec 25)
 'shamb-of-persia',           // The Fresh Prince of Persia (Dec 25)
 'mega-shamb',                // Mega Mylo (Dec 25)
 'major-league-fielding',     // Major League Baseball, rebuilt (Dec 25)
 'tequila-bar',                // Pee-wee: Big Shoes, Small Bar (Dec 25)
 'housewives-pump',            // Housewives: Pump It Up (Dec 25)
 'aggro-crag',                 // GUTS! The Aggro Crag (Dec 25)
 'pokemon-elite-four',         // Pokémon · Road to the Elite Four (Dec 25)
 'thunder-rally',             // Mad Max: Thunder Rally (Dec 25)
 'louder-than-hell',          // Heavy Metal: Louder Than Hell (Dec 25)
 'sonic3-zone1',              // Seanic, now with Zone 2: Double Down (Dec 25)
 'get-weird',                 // Workaholics: Get Weird (Dec 25)
 'gate-army',                 // Do You Want to Live Forever? (Dec 25)
 'sur-last-call',             // Last Call at SUR (Dec 25)
 'lucy-chocolates',           // I Love Lucy (Dec 25)
 'pokemon-link-battle',       // Pokémon Link Battle (Dec 25)
 'box-office-bomb',           // Box Office Bomb (Dec 25)
 'movie-link',                // Movie Link (Dec 25)
 'redrum-words',              // REDRUM (Dec 25)
 'paddys-story',              // Last Call at Paddy’s (Dec 24)
 'blackjack',                 // Vegas blackjack (new table, Nov 4)
 'bond-baccarat',             // Casino Royale baccarat (Nov 4)
 'roulette',                  // Vegas roulette (Nov 4)
 'five-card',                 // five-card draw (Nov 4)
 'greed-island-mancala',      // Tony Hawk's Pro Mancala
 'django-hangman',            // Hangman Unchained
 'bucketheadland-pinball',    // Bucketheadland pinball
 'smb-world-1',               // Super Mario Bros. World 1
 'cv-symphony',               // Symphony of the Night
 'broforce',                  // Sean of a Gun
 'doom',                      // DOOM
 'rainbow-road-kart',         // Mario Kart Grand Prix
 'paddys-hole',               // Hole.it
];
Object.assign(exports,{FEATURED_GAMES});
