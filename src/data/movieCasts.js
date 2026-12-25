// Be Kind Rewind: Movie Link: films and who is in them (facts, written by hand): title|year|shelf|people. Shelves: a action, c comedy, h horror, s sci-fi, d drama, f family.
// Two films are linked when somebody is in both. src/engines/links/sim.js builds the shelves; tests/links-sim.mjs checks every film has links.
const FILMS=`Back to the Future|1985|s|Michael J. Fox;Christopher Lloyd;Lea Thompson;Crispin Glover;Thomas F. Wilson
Who Framed Roger Rabbit|1988|c|Bob Hoskins;Christopher Lloyd;Charles Fleischer;Kathleen Turner;Joanna Cassidy
Clue|1985|c|Tim Curry;Christopher Lloyd;Madeline Kahn;Martin Mull;Michael McKean;Lesley Ann Warren;Eileen Brennan
The Addams Family|1991|c|Raul Julia;Anjelica Huston;Christopher Lloyd;Christina Ricci
Home Alone|1990|f|Macaulay Culkin;Joe Pesci;Daniel Stern;Catherine O'Hara;John Heard;John Candy
Home Alone 2: Lost in New York|1992|f|Macaulay Culkin;Joe Pesci;Daniel Stern;Catherine O'Hara;Tim Curry;Brenda Fricker
Uncle Buck|1989|c|John Candy;Macaulay Culkin;Amy Madigan;Laurie Metcalf
Planes, Trains and Automobiles|1987|c|Steve Martin;John Candy;Kevin Bacon;Laila Robins
Spaceballs|1987|c|Mel Brooks;John Candy;Rick Moranis;Bill Pullman;Daphne Zuniga;Joan Rivers
Cool Runnings|1993|f|John Candy;Leon Robinson;Doug E. Doug;Malik Yoba
Ghostbusters|1984|c|Bill Murray;Dan Aykroyd;Harold Ramis;Sigourney Weaver;Rick Moranis;Ernie Hudson;Annie Potts
Caddyshack|1980|c|Chevy Chase;Rodney Dangerfield;Bill Murray;Ted Knight;Michael O'Keefe
Groundhog Day|1993|c|Bill Murray;Andie MacDowell;Chris Elliott;Stephen Tobolowsky
Scrooged|1988|c|Bill Murray;Karen Allen;Carol Kane;Bobcat Goldthwait
Lost in Translation|2003|d|Bill Murray;Scarlett Johansson;Giovanni Ribisi;Anna Faris
The Royal Tenenbaums|2001|c|Gene Hackman;Anjelica Huston;Ben Stiller;Gwyneth Paltrow;Luke Wilson;Owen Wilson;Bill Murray;Danny Glover
Rushmore|1998|c|Jason Schwartzman;Bill Murray;Olivia Williams;Luke Wilson
Kingpin|1996|c|Woody Harrelson;Randy Quaid;Vanessa Angel;Bill Murray
Zombieland|2009|h|Woody Harrelson;Jesse Eisenberg;Emma Stone;Abigail Breslin;Bill Murray
White Men Can't Jump|1992|c|Wesley Snipes;Woody Harrelson;Rosie Perez
Natural Born Killers|1994|a|Woody Harrelson;Juliette Lewis;Robert Downey Jr.;Tommy Lee Jones;Tom Sizemore
No Country for Old Men|2007|d|Tommy Lee Jones;Javier Bardem;Josh Brolin;Woody Harrelson;Kelly Macdonald
The Blues Brothers|1980|c|John Belushi;Dan Aykroyd;Carrie Fisher;John Candy;Aretha Franklin;Ray Charles
Animal House|1978|c|John Belushi;Tim Matheson;Karen Allen;Donald Sutherland;Kevin Bacon
Trading Places|1983|c|Eddie Murphy;Dan Aykroyd;Jamie Lee Curtis;Denholm Elliott;Don Ameche
Coming to America|1988|c|Eddie Murphy;Arsenio Hall;James Earl Jones;John Amos;Shari Headley
Beverly Hills Cop|1984|a|Eddie Murphy;Judge Reinhold;John Ashton;Ronny Cox;Bronson Pinchot
Shrek|2001|f|Mike Myers;Eddie Murphy;Cameron Diaz;John Lithgow
The Nutty Professor|1996|c|Eddie Murphy;Jada Pinkett Smith;Dave Chappelle;James Coburn
Halloween|1978|h|Jamie Lee Curtis;Donald Pleasence;P.J. Soles;Nancy Kyes
True Lies|1994|a|Arnold Schwarzenegger;Jamie Lee Curtis;Tom Arnold;Bill Paxton;Tia Carrere;Charlton Heston
A Fish Called Wanda|1988|c|John Cleese;Jamie Lee Curtis;Kevin Kline;Michael Palin
Freaky Friday|2003|f|Jamie Lee Curtis;Lindsay Lohan;Mark Harmon;Chad Michael Murray
Mean Girls|2004|c|Lindsay Lohan;Rachel McAdams;Tina Fey;Amanda Seyfried;Amy Poehler;Lacey Chabert
The Terminator|1984|s|Arnold Schwarzenegger;Linda Hamilton;Michael Biehn;Bill Paxton;Lance Henriksen
Terminator 2: Judgment Day|1991|s|Arnold Schwarzenegger;Linda Hamilton;Edward Furlong;Robert Patrick;Joe Morton
Predator|1987|a|Arnold Schwarzenegger;Carl Weathers;Jesse Ventura;Bill Duke;Kevin Peter Hall
Total Recall|1990|s|Arnold Schwarzenegger;Sharon Stone;Rachel Ticotin;Michael Ironside;Ronny Cox
Kindergarten Cop|1990|c|Arnold Schwarzenegger;Penelope Ann Miller;Pamela Reed;Linda Hunt
Twins|1988|c|Arnold Schwarzenegger;Danny DeVito;Kelly Preston;Chloe Webb
Conan the Barbarian|1982|a|Arnold Schwarzenegger;James Earl Jones;Sandahl Bergman;Max von Sydow
The Running Man|1987|a|Arnold Schwarzenegger;Maria Conchita Alonso;Richard Dawson;Jesse Ventura;Yaphet Kotto
Batman & Robin|1997|a|Arnold Schwarzenegger;George Clooney;Uma Thurman;Chris O'Donnell;Alicia Silverstone
RoboCop|1987|s|Peter Weller;Nancy Allen;Ronny Cox;Kurtwood Smith;Miguel Ferrer
Aliens|1986|s|Sigourney Weaver;Michael Biehn;Bill Paxton;Lance Henriksen;Paul Reiser;Carrie Henn
Alien|1979|h|Sigourney Weaver;Tom Skerritt;John Hurt;Ian Holm;Yaphet Kotto;Harry Dean Stanton;Veronica Cartwright
Galaxy Quest|1999|c|Tim Allen;Sigourney Weaver;Alan Rickman;Tony Shalhoub;Sam Rockwell;Justin Long
Avatar|2009|s|Sam Worthington;Zoe Saldana;Sigourney Weaver;Stephen Lang;Michelle Rodriguez;Giovanni Ribisi
Working Girl|1988|c|Melanie Griffith;Harrison Ford;Sigourney Weaver;Alec Baldwin;Joan Cusack
Die Hard|1988|a|Bruce Willis;Alan Rickman;Bonnie Bedelia;Reginald VelJohnson;William Atherton
Pulp Fiction|1994|d|John Travolta;Samuel L. Jackson;Uma Thurman;Bruce Willis;Harvey Keitel;Tim Roth;Ving Rhames;Christopher Walken
The Fifth Element|1997|s|Bruce Willis;Gary Oldman;Milla Jovovich;Ian Holm;Chris Tucker
The Sixth Sense|1999|h|Bruce Willis;Haley Joel Osment;Toni Collette;Olivia Williams
Armageddon|1998|a|Bruce Willis;Ben Affleck;Liv Tyler;Billy Bob Thornton;Steve Buscemi;Owen Wilson
12 Monkeys|1995|s|Bruce Willis;Brad Pitt;Madeleine Stowe;Christopher Plummer
Unbreakable|2000|d|Bruce Willis;Samuel L. Jackson;Robin Wright;Spencer Treat Clark
Sin City|2005|a|Bruce Willis;Mickey Rourke;Jessica Alba;Clive Owen;Benicio del Toro;Elijah Wood;Rosario Dawson
Death Becomes Her|1992|c|Meryl Streep;Goldie Hawn;Bruce Willis;Isabella Rossellini
Reservoir Dogs|1992|a|Harvey Keitel;Tim Roth;Michael Madsen;Steve Buscemi;Chris Penn;Quentin Tarantino
Jackie Brown|1997|d|Pam Grier;Samuel L. Jackson;Robert De Niro;Bridget Fonda;Michael Keaton;Robert Forster
Kill Bill: Volume 1|2003|a|Uma Thurman;Lucy Liu;Vivica A. Fox;Michael Madsen;Daryl Hannah;David Carradine
Django Unchained|2012|a|Jamie Foxx;Christoph Waltz;Leonardo DiCaprio;Kerry Washington;Samuel L. Jackson
Inglourious Basterds|2009|a|Brad Pitt;Christoph Waltz;Melanie Laurent;Michael Fassbender;Diane Kruger;Eli Roth
From Dusk Till Dawn|1996|h|George Clooney;Quentin Tarantino;Harvey Keitel;Juliette Lewis;Salma Hayek;Danny Trejo
Desperado|1995|a|Antonio Banderas;Salma Hayek;Steve Buscemi;Danny Trejo;Quentin Tarantino
Con Air|1997|a|Nicolas Cage;John Cusack;John Malkovich;Steve Buscemi;Ving Rhames;Danny Trejo
Heat|1995|a|Al Pacino;Robert De Niro;Val Kilmer;Jon Voight;Tom Sizemore;Danny Trejo;Natalie Portman;Ashley Judd
Fargo|1996|d|Frances McDormand;William H. Macy;Steve Buscemi;Peter Stormare
The Big Lebowski|1998|c|Jeff Bridges;John Goodman;Julianne Moore;Steve Buscemi;Philip Seymour Hoffman;Tara Reid;John Turturro;Sam Elliott
Raising Arizona|1987|c|Nicolas Cage;Holly Hunter;John Goodman;Frances McDormand;William Forsythe
O Brother, Where Art Thou?|2000|c|George Clooney;John Turturro;Tim Blake Nelson;John Goodman;Holly Hunter
King Ralph|1991|c|John Goodman;Peter O'Toole;John Hurt
Tron|1982|s|Jeff Bridges;Bruce Boxleitner;David Warner;Cindy Morgan
Iron Man|2008|a|Robert Downey Jr.;Gwyneth Paltrow;Jeff Bridges;Terrence Howard
True Grit|2010|d|Jeff Bridges;Hailee Steinfeld;Matt Damon;Josh Brolin
Road House|1989|a|Patrick Swayze;Kelly Lynch;Sam Elliott;Ben Gazzara
Tombstone|1993|a|Kurt Russell;Val Kilmer;Sam Elliott;Bill Paxton;Powers Boothe;Dana Delany
Ghost|1990|d|Patrick Swayze;Demi Moore;Whoopi Goldberg;Tony Goldwyn
Point Break|1991|a|Keanu Reeves;Patrick Swayze;Gary Busey;Lori Petty
Dirty Dancing|1987|d|Jennifer Grey;Patrick Swayze;Jerry Orbach;Cynthia Rhodes
Donnie Darko|2001|s|Jake Gyllenhaal;Jena Malone;Drew Barrymore;Patrick Swayze;Mary McDonnell;Maggie Gyllenhaal
Ferris Bueller's Day Off|1986|c|Matthew Broderick;Alan Ruck;Mia Sara;Jeffrey Jones;Jennifer Grey;Charlie Sheen
Speed|1994|a|Keanu Reeves;Sandra Bullock;Dennis Hopper;Jeff Daniels;Alan Ruck
The Matrix|1999|s|Keanu Reeves;Laurence Fishburne;Carrie-Anne Moss;Hugo Weaving;Joe Pantoliano
John Wick|2014|a|Keanu Reeves;Michael Nyqvist;Alfie Allen;Willem Dafoe;Ian McShane
Bill & Ted's Excellent Adventure|1989|c|Keanu Reeves;Alex Winter;George Carlin
The Devil's Advocate|1997|d|Keanu Reeves;Al Pacino;Charlize Theron;Jeffrey Jones
Bram Stoker's Dracula|1992|h|Gary Oldman;Winona Ryder;Anthony Hopkins;Keanu Reeves
Parenthood|1989|c|Steve Martin;Mary Steenburgen;Dianne Wiest;Keanu Reeves;Rick Moranis;Joaquin Phoenix
The Lost Boys|1987|h|Jason Patric;Corey Haim;Kiefer Sutherland;Dianne Wiest;Corey Feldman;Alex Winter
Stand by Me|1986|d|Wil Wheaton;River Phoenix;Corey Feldman;Jerry O'Connell;Kiefer Sutherland;John Cusack;Richard Dreyfuss
The Goonies|1985|f|Sean Astin;Josh Brolin;Corey Feldman;Martha Plimpton;Ke Huy Quan;Joe Pantoliano
Indiana Jones and the Temple of Doom|1984|a|Harrison Ford;Kate Capshaw;Ke Huy Quan;Amrish Puri
Raiders of the Lost Ark|1981|a|Harrison Ford;Karen Allen;Paul Freeman;John Rhys-Davies;Denholm Elliott
Indiana Jones and the Last Crusade|1989|a|Harrison Ford;Sean Connery;Alison Doody;Denholm Elliott;John Rhys-Davies
Star Wars|1977|s|Mark Hamill;Harrison Ford;Carrie Fisher;Alec Guinness;Peter Cushing;James Earl Jones
Star Wars: The Phantom Menace|1999|s|Liam Neeson;Ewan McGregor;Natalie Portman;Samuel L. Jackson;Jake Lloyd
Blade Runner|1982|s|Harrison Ford;Rutger Hauer;Sean Young;Daryl Hannah;Edward James Olmos
The Fugitive|1993|a|Harrison Ford;Tommy Lee Jones;Joe Pantoliano;Julianne Moore;Sela Ward
Air Force One|1997|a|Harrison Ford;Gary Oldman;Glenn Close;William H. Macy
Splash|1984|c|Tom Hanks;Daryl Hannah;John Candy;Eugene Levy
Big|1988|c|Tom Hanks;Elizabeth Perkins;Robert Loggia;John Heard
Forrest Gump|1994|d|Tom Hanks;Robin Wright;Gary Sinise;Sally Field;Haley Joel Osment
Saving Private Ryan|1998|d|Tom Hanks;Tom Sizemore;Edward Burns;Vin Diesel;Matt Damon;Giovanni Ribisi;Paul Giamatti
Toy Story|1995|f|Tom Hanks;Tim Allen;Don Rickles;Wallace Shawn;Laurie Metcalf;R. Lee Ermey
Apollo 13|1995|d|Tom Hanks;Kevin Bacon;Bill Paxton;Gary Sinise;Ed Harris
A League of Their Own|1992|c|Geena Davis;Tom Hanks;Madonna;Lori Petty;Rosie O'Donnell
Cast Away|2000|d|Tom Hanks;Helen Hunt;Nick Searcy
Catch Me If You Can|2002|d|Leonardo DiCaprio;Tom Hanks;Christopher Walken;Martin Sheen;Amy Adams
The Green Mile|1999|d|Tom Hanks;Michael Clarke Duncan;David Morse;Sam Rockwell;Harry Dean Stanton
You've Got Mail|1998|c|Tom Hanks;Meg Ryan;Greg Kinnear;Parker Posey;Dave Chappelle
Sleepless in Seattle|1993|c|Tom Hanks;Meg Ryan;Bill Pullman;Rosie O'Donnell
When Harry Met Sally...|1989|c|Billy Crystal;Meg Ryan;Carrie Fisher;Bruno Kirby
Top Gun|1986|a|Tom Cruise;Kelly McGillis;Val Kilmer;Anthony Edwards;Tom Skerritt;Meg Ryan;Tim Robbins
City Slickers|1991|c|Billy Crystal;Daniel Stern;Bruno Kirby;Jack Palance;Jake Gyllenhaal
Batman|1989|a|Michael Keaton;Jack Nicholson;Kim Basinger;Jack Palance;Billy Dee Williams
Batman Returns|1992|a|Michael Keaton;Danny DeVito;Michelle Pfeiffer;Christopher Walken
Beetlejuice|1988|c|Michael Keaton;Geena Davis;Alec Baldwin;Winona Ryder;Catherine O'Hara;Jeffrey Jones
Edward Scissorhands|1990|d|Johnny Depp;Winona Ryder;Dianne Wiest;Vincent Price;Anthony Michael Hall
Heathers|1989|c|Winona Ryder;Christian Slater;Shannen Doherty
Little Women|1994|d|Winona Ryder;Susan Sarandon;Kirsten Dunst;Claire Danes;Christian Bale
Interview with the Vampire|1994|h|Tom Cruise;Brad Pitt;Kirsten Dunst;Antonio Banderas;Christian Slater
Jumanji|1995|f|Robin Williams;Kirsten Dunst;Bonnie Hunt;David Alan Grier
Spider-Man|2002|a|Tobey Maguire;Willem Dafoe;Kirsten Dunst;James Franco;J.K. Simmons
Mrs. Doubtfire|1993|c|Robin Williams;Sally Field;Pierce Brosnan;Harvey Fierstein
Good Will Hunting|1997|d|Matt Damon;Robin Williams;Ben Affleck;Minnie Driver;Stellan Skarsgard
Dead Poets Society|1989|d|Robin Williams;Ethan Hawke;Robert Sean Leonard;Kurtwood Smith
Hook|1991|f|Dustin Hoffman;Robin Williams;Julia Roberts;Bob Hoskins;Maggie Smith
Aladdin|1992|f|Robin Williams;Scott Weinger;Linda Larkin;Gilbert Gottfried
The Birdcage|1996|c|Robin Williams;Nathan Lane;Gene Hackman;Dianne Wiest;Hank Azaria
The Lion King|1994|f|Matthew Broderick;James Earl Jones;Jeremy Irons;Nathan Lane;Whoopi Goldberg;Rowan Atkinson
GoldenEye|1995|a|Pierce Brosnan;Sean Bean;Izabella Scorupco;Famke Janssen;Judi Dench;Alan Cumming
Mars Attacks!|1996|c|Jack Nicholson;Glenn Close;Annette Bening;Pierce Brosnan;Danny DeVito;Sarah Jessica Parker;Natalie Portman;Michael J. Fox
The Shining|1980|h|Jack Nicholson;Shelley Duvall;Danny Lloyd;Scatman Crothers
One Flew Over the Cuckoo's Nest|1975|d|Jack Nicholson;Louise Fletcher;Danny DeVito;Christopher Lloyd;Brad Dourif;Scatman Crothers
A Few Good Men|1992|d|Tom Cruise;Jack Nicholson;Demi Moore;Kevin Bacon;Kiefer Sutherland
The Departed|2006|a|Leonardo DiCaprio;Matt Damon;Jack Nicholson;Mark Wahlberg;Martin Sheen;Alec Baldwin;Vera Farmiga
As Good as It Gets|1997|c|Jack Nicholson;Helen Hunt;Greg Kinnear;Cuba Gooding Jr.
Child's Play|1988|h|Catherine Hicks;Chris Sarandon;Brad Dourif;Alex Vincent
The Princess Bride|1987|f|Cary Elwes;Robin Wright;Mandy Patinkin;Chris Sarandon;Wallace Shawn;Andre the Giant;Billy Crystal;Carol Kane
Saw|2004|h|Cary Elwes;Leigh Whannell;Danny Glover;Tobin Bell
Robin Hood: Men in Tights|1993|c|Cary Elwes;Richard Lewis;Dave Chappelle;Mel Brooks
Lethal Weapon|1987|a|Mel Gibson;Danny Glover;Gary Busey;Mitchell Ryan
Braveheart|1995|d|Mel Gibson;Sophie Marceau;Patrick McGoohan;Brendan Gleeson
Mad Max Beyond Thunderdome|1985|a|Mel Gibson;Tina Turner;Bruce Spence
Chicken Run|2000|f|Mel Gibson;Julia Sawalha;Miranda Richardson
Harry Potter and the Goblet of Fire|2005|f|Daniel Radcliffe;Emma Watson;Rupert Grint;Alan Rickman;Maggie Smith;Brendan Gleeson;Robert Pattinson;Ralph Fiennes;Miranda Richardson
Twilight|2008|d|Kristen Stewart;Robert Pattinson;Taylor Lautner;Anna Kendrick
Schindler's List|1993|d|Liam Neeson;Ben Kingsley;Ralph Fiennes
Taken|2008|a|Liam Neeson;Maggie Grace;Famke Janssen
Love Actually|2003|c|Hugh Grant;Liam Neeson;Colin Firth;Emma Thompson;Alan Rickman;Keira Knightley;Bill Nighy;Rowan Atkinson;Martin Freeman
Batman Begins|2005|a|Christian Bale;Michael Caine;Liam Neeson;Katie Holmes;Gary Oldman;Cillian Murphy;Morgan Freeman
The Dark Knight|2008|a|Christian Bale;Heath Ledger;Aaron Eckhart;Michael Caine;Maggie Gyllenhaal;Gary Oldman;Morgan Freeman
American Psycho|2000|h|Christian Bale;Willem Dafoe;Jared Leto;Reese Witherspoon;Chloe Sevigny
The Prestige|2006|d|Hugh Jackman;Christian Bale;Michael Caine;Scarlett Johansson;David Bowie
X-Men|2000|a|Hugh Jackman;Patrick Stewart;Ian McKellen;Halle Berry;Famke Janssen;Rebecca Romijn;Anna Paquin
Swordfish|2001|a|John Travolta;Hugh Jackman;Halle Berry;Don Cheadle
Labyrinth|1986|f|David Bowie;Jennifer Connelly;Toby Froud
Requiem for a Dream|2000|d|Ellen Burstyn;Jared Leto;Jennifer Connelly;Marlon Wayans
The Exorcist|1973|h|Ellen Burstyn;Max von Sydow;Linda Blair;Jason Miller
Fight Club|1999|d|Brad Pitt;Edward Norton;Helena Bonham Carter;Meat Loaf;Jared Leto
Se7en|1995|d|Brad Pitt;Morgan Freeman;Gwyneth Paltrow;Kevin Spacey;R. Lee Ermey
Ocean's Eleven|2001|a|George Clooney;Brad Pitt;Matt Damon;Andy Garcia;Julia Roberts;Don Cheadle;Bernie Mac;Elliott Gould;Carl Reiner
Thelma & Louise|1991|d|Susan Sarandon;Geena Davis;Harvey Keitel;Michael Madsen;Brad Pitt
Troy|2004|a|Brad Pitt;Eric Bana;Orlando Bloom;Diane Kruger;Sean Bean;Peter O'Toole
Snatch|2000|a|Jason Statham;Brad Pitt;Benicio del Toro;Dennis Farina;Vinnie Jones
The Usual Suspects|1995|d|Kevin Spacey;Gabriel Byrne;Benicio del Toro;Stephen Baldwin;Kevin Pollak;Chazz Palminteri
Fear and Loathing in Las Vegas|1998|c|Johnny Depp;Benicio del Toro;Tobey Maguire;Christina Ricci
Sleepy Hollow|1999|h|Johnny Depp;Christina Ricci;Miranda Richardson;Casper Van Dien;Christopher Walken;Jeffrey Jones
Starship Troopers|1997|s|Casper Van Dien;Dina Meyer;Denise Richards;Neil Patrick Harris;Michael Ironside;Jake Busey
Harold & Kumar Go to White Castle|2004|c|John Cho;Kal Penn;Neil Patrick Harris
Wild Things|1998|d|Kevin Bacon;Matt Dillon;Neve Campbell;Denise Richards;Bill Murray
The World Is Not Enough|1999|a|Pierce Brosnan;Sophie Marceau;Denise Richards;Robert Carlyle;Judi Dench;John Cleese
Scream|1996|h|Neve Campbell;Courteney Cox;David Arquette;Skeet Ulrich;Matthew Lillard;Drew Barrymore;Rose McGowan
The Craft|1996|h|Robin Tunney;Fairuza Balk;Neve Campbell;Skeet Ulrich
Hackers|1995|a|Jonny Lee Miller;Angelina Jolie;Matthew Lillard;Fisher Stevens
Trainspotting|1996|d|Ewan McGregor;Jonny Lee Miller;Robert Carlyle;Kelly Macdonald;Ewen Bremner
Moulin Rouge!|2001|d|Nicole Kidman;Ewan McGregor;John Leguizamo;Jim Broadbent
Super Mario Bros.|1993|f|Bob Hoskins;John Leguizamo;Dennis Hopper;Samantha Mathis;Fisher Stevens
Romeo + Juliet|1996|d|Leonardo DiCaprio;Claire Danes;John Leguizamo;Paul Rudd
Titanic|1997|d|Leonardo DiCaprio;Kate Winslet;Billy Zane;Kathy Bates;Bill Paxton;Gloria Stuart
Inception|2010|s|Leonardo DiCaprio;Joseph Gordon-Levitt;Tom Hardy;Ken Watanabe;Cillian Murphy;Michael Caine;Marion Cotillard
The Wolf of Wall Street|2013|c|Leonardo DiCaprio;Jonah Hill;Margot Robbie;Matthew McConaughey;Jon Bernthal
Gangs of New York|2002|d|Leonardo DiCaprio;Daniel Day-Lewis;Cameron Diaz;Liam Neeson;Brendan Gleeson;John C. Reilly
10 Things I Hate About You|1999|c|Heath Ledger;Julia Stiles;Joseph Gordon-Levitt;Larisa Oleynik;Allison Janney
A Knight's Tale|2001|c|Heath Ledger;Rufus Sewell;Paul Bettany;Shannyn Sossamon;Alan Tudyk;Mark Addy
Serenity|2005|s|Nathan Fillion;Gina Torres;Alan Tudyk;Morena Baccarin;Adam Baldwin;Chiwetel Ejiofor
DodgeBall: A True Underdog Story|2004|c|Vince Vaughn;Ben Stiller;Christine Taylor;Rip Torn;Justin Long;Alan Tudyk
Men in Black|1997|s|Tommy Lee Jones;Will Smith;Linda Fiorentino;Vincent D'Onofrio;Rip Torn;Tony Shalhoub
Full Metal Jacket|1987|d|Matthew Modine;Vincent D'Onofrio;R. Lee Ermey;Adam Baldwin
Independence Day|1996|s|Will Smith;Bill Pullman;Jeff Goldblum;Randy Quaid;Judd Hirsch;Vivica A. Fox;Adam Baldwin
Bad Boys|1995|a|Will Smith;Martin Lawrence;Tea Leoni;Joe Pantoliano
Jurassic Park|1993|s|Sam Neill;Laura Dern;Jeff Goldblum;Richard Attenborough;Samuel L. Jackson;Wayne Knight
The Fly|1986|h|Jeff Goldblum;Geena Davis;John Getz
Space Jam|1996|f|Michael Jordan;Wayne Knight;Bill Murray;Danny DeVito
National Lampoon's Vacation|1983|c|Chevy Chase;Beverly D'Angelo;Randy Quaid;John Candy;Anthony Michael Hall
National Lampoon's Christmas Vacation|1989|c|Chevy Chase;Beverly D'Angelo;Randy Quaid;Juliette Lewis;Johnny Galecki;Julia Louis-Dreyfus
Three Amigos!|1986|c|Steve Martin;Chevy Chase;Martin Short;Alfonso Arau
Little Shop of Horrors|1986|c|Rick Moranis;Ellen Greene;Steve Martin;Bill Murray;John Candy;Christopher Guest
Honey, I Shrunk the Kids|1989|f|Rick Moranis;Matt Frewer;Marcia Strassman
This Is Spinal Tap|1984|c|Christopher Guest;Michael McKean;Harry Shearer;Rob Reiner
Happy Gilmore|1996|c|Adam Sandler;Christopher McDonald;Julie Bowen;Carl Weathers;Ben Stiller
Billy Madison|1995|c|Adam Sandler;Darren McGavin;Bradley Whitford;Bridgette Wilson;Norm Macdonald
The Waterboy|1998|c|Adam Sandler;Kathy Bates;Henry Winkler;Fairuza Balk
The Wedding Singer|1998|c|Adam Sandler;Drew Barrymore;Christine Taylor;Allen Covert;Steve Buscemi
A Christmas Story|1983|f|Peter Billingsley;Darren McGavin;Melinda Dillon
Rocky|1976|d|Sylvester Stallone;Talia Shire;Burt Young;Carl Weathers;Burgess Meredith
Demolition Man|1993|a|Sylvester Stallone;Wesley Snipes;Sandra Bullock;Denis Leary;Rob Schneider
Blade|1998|a|Wesley Snipes;Stephen Dorff;Kris Kristofferson;Donal Logue
Rambo: First Blood Part II|1985|a|Sylvester Stallone;Richard Crenna;Charles Napier
The Godfather|1972|d|Marlon Brando;Al Pacino;James Caan;Robert Duvall;Diane Keaton;Talia Shire
Scarface|1983|d|Al Pacino;Michelle Pfeiffer;Steven Bauer;Robert Loggia
Goodfellas|1990|d|Robert De Niro;Ray Liotta;Joe Pesci;Lorraine Bracco;Paul Sorvino
Casino|1995|d|Robert De Niro;Sharon Stone;Joe Pesci;James Woods;Don Rickles
Taxi Driver|1976|d|Robert De Niro;Jodie Foster;Harvey Keitel;Cybill Shepherd;Albert Brooks
Meet the Parents|2000|c|Robert De Niro;Ben Stiller;Teri Polo;Blythe Danner;Owen Wilson
My Cousin Vinny|1992|c|Joe Pesci;Marisa Tomei;Ralph Macchio;Fred Gwynne
The Karate Kid|1984|d|Ralph Macchio;Pat Morita;Elisabeth Shue;William Zabka
Elf|2003|f|Will Ferrell;James Caan;Zooey Deschanel;Bob Newhart;Peter Dinklage
Misery|1990|h|James Caan;Kathy Bates;Richard Farnsworth;Lauren Bacall
Apocalypse Now|1979|d|Martin Sheen;Marlon Brando;Robert Duvall;Dennis Hopper;Laurence Fishburne;Harrison Ford
Superman|1978|a|Christopher Reeve;Margot Kidder;Gene Hackman;Marlon Brando;Ned Beatty
The Silence of the Lambs|1991|h|Jodie Foster;Anthony Hopkins;Scott Glenn;Ted Levine
Anchorman: The Legend of Ron Burgundy|2004|c|Will Ferrell;Christina Applegate;Paul Rudd;Steve Carell;David Koechner;Fred Willard
Step Brothers|2008|c|Will Ferrell;John C. Reilly;Mary Steenburgen;Richard Jenkins;Adam Scott;Kathryn Hahn
Zoolander|2001|c|Ben Stiller;Owen Wilson;Will Ferrell;Christine Taylor;Milla Jovovich;David Duchovny
The 40-Year-Old Virgin|2005|c|Steve Carell;Catherine Keener;Paul Rudd;Seth Rogen;Romany Malco;Jonah Hill
Superbad|2007|c|Jonah Hill;Michael Cera;Christopher Mintz-Plasse;Seth Rogen;Bill Hader;Emma Stone
Tropic Thunder|2008|c|Ben Stiller;Jack Black;Robert Downey Jr.;Tom Cruise;Matthew McConaughey;Jay Baruchel;Nick Nolte
School of Rock|2003|c|Jack Black;Joan Cusack;Mike White;Sarah Silverman
King Kong|2005|a|Naomi Watts;Jack Black;Adrien Brody;Andy Serkis
The Cable Guy|1996|c|Jim Carrey;Matthew Broderick;Leslie Mann;Jack Black;Ben Stiller
Be Kind Rewind|2008|c|Jack Black;Yasiin Bey;Danny Glover;Mia Farrow;Melonie Diaz
Dumb and Dumber|1994|c|Jim Carrey;Jeff Daniels;Lauren Holly;Mike Starr
The Truman Show|1998|d|Jim Carrey;Laura Linney;Ed Harris;Noah Emmerich;Natascha McElhone
Ace Ventura: Pet Detective|1994|c|Jim Carrey;Courteney Cox;Sean Young;Tone Loc
Batman Forever|1995|a|Val Kilmer;Tommy Lee Jones;Jim Carrey;Nicole Kidman;Chris O'Donnell;Drew Barrymore
Eternal Sunshine of the Spotless Mind|2004|d|Jim Carrey;Kate Winslet;Kirsten Dunst;Mark Ruffalo;Elijah Wood;Tom Wilkinson
How the Grinch Stole Christmas|2000|f|Jim Carrey;Taylor Momsen;Jeffrey Tambor;Christine Baranski;Molly Shannon
The Avengers|2012|a|Robert Downey Jr.;Chris Evans;Mark Ruffalo;Chris Hemsworth;Scarlett Johansson;Jeremy Renner;Samuel L. Jackson;Tom Hiddleston
Scott Pilgrim vs. the World|2010|c|Michael Cera;Mary Elizabeth Winstead;Kieran Culkin;Chris Evans;Anna Kendrick;Aubrey Plaza
The Lord of the Rings: The Fellowship of the Ring|2001|a|Elijah Wood;Ian McKellen;Liv Tyler;Viggo Mortensen;Sean Astin;Cate Blanchett;John Rhys-Davies;Orlando Bloom;Christopher Lee;Hugo Weaving;Sean Bean;Ian Holm;Andy Serkis
Pirates of the Caribbean: The Curse of the Black Pearl|2003|a|Johnny Depp;Geoffrey Rush;Orlando Bloom;Keira Knightley;Zoe Saldana;Mackenzie Crook
The Wicker Man|1973|h|Edward Woodward;Christopher Lee;Britt Ekland
The Man with the Golden Gun|1974|a|Roger Moore;Christopher Lee;Britt Ekland;Herve Villechaize
Goldfinger|1964|a|Sean Connery;Honor Blackman;Gert Frobe;Shirley Eaton
The Rock|1996|a|Sean Connery;Nicolas Cage;Ed Harris;Michael Biehn;David Morse
Highlander|1986|a|Christopher Lambert;Sean Connery;Clancy Brown;Roxanne Hart
The Shawshank Redemption|1994|d|Tim Robbins;Morgan Freeman;Bob Gunton;Clancy Brown;William Sadler
Robin Hood: Prince of Thieves|1991|a|Kevin Costner;Morgan Freeman;Mary Elizabeth Mastrantonio;Christian Slater;Alan Rickman
Bruce Almighty|2003|c|Jim Carrey;Morgan Freeman;Jennifer Aniston;Steve Carell
Office Space|1999|c|Ron Livingston;Jennifer Aniston;Gary Cole;Stephen Root;David Herman
Leprechaun|1993|h|Warwick Davis;Jennifer Aniston;Mark Holton
Willow|1988|f|Warwick Davis;Val Kilmer;Joanne Whalley;Jean Marsh
Shaun of the Dead|2004|h|Simon Pegg;Nick Frost;Kate Ashfield;Bill Nighy;Penelope Wilton
Hot Fuzz|2007|c|Simon Pegg;Nick Frost;Jim Broadbent;Timothy Dalton;Bill Nighy;Martin Freeman
The Rocketeer|1991|a|Billy Campbell;Jennifer Connelly;Timothy Dalton;Alan Arkin
Star Trek|2009|s|Chris Pine;Zachary Quinto;Zoe Saldana;Karl Urban;Simon Pegg;John Cho;Eric Bana;Leonard Nimoy
Guardians of the Galaxy|2014|s|Chris Pratt;Zoe Saldana;Dave Bautista;Vin Diesel;Bradley Cooper;Karen Gillan;Lee Pace
The Hangover|2009|c|Bradley Cooper;Ed Helms;Zach Galifianakis;Justin Bartha;Heather Graham;Ken Jeong
Boogie Nights|1997|d|Mark Wahlberg;Julianne Moore;Burt Reynolds;Don Cheadle;John C. Reilly;Heather Graham;William H. Macy;Philip Seymour Hoffman
Austin Powers: The Spy Who Shagged Me|1999|c|Mike Myers;Heather Graham;Michael York;Robert Wagner;Seth Green;Verne Troyer
Wayne's World|1992|c|Mike Myers;Dana Carvey;Rob Lowe;Tia Carrere
Smokey and the Bandit|1977|a|Burt Reynolds;Sally Field;Jackie Gleason;Jerry Reed
Deliverance|1972|d|Jon Voight;Burt Reynolds;Ned Beatty;Ronny Cox
Anaconda|1997|h|Jennifer Lopez;Ice Cube;Jon Voight;Eric Stoltz;Owen Wilson
Friday|1995|c|Ice Cube;Chris Tucker;Nia Long;Bernie Mac;John Witherspoon
Rush Hour|1998|a|Jackie Chan;Chris Tucker;Tom Wilkinson;Elizabeth Pena
Bad Santa|2003|c|Billy Bob Thornton;Tony Cox;Brett Kelly;Lauren Graham;Bernie Mac;John Ritter
Problem Child|1990|c|John Ritter;Michael Oliver;Jack Warden;Gilbert Gottfried
Idiocracy|2006|c|Luke Wilson;Maya Rudolph;Dax Shepard;Terry Crews
Bridesmaids|2011|c|Kristen Wiig;Maya Rudolph;Rose Byrne;Melissa McCarthy;Ellie Kemper;Chris O'Dowd
Old School|2003|c|Luke Wilson;Will Ferrell;Vince Vaughn;Ellen Pompeo;Juliette Lewis;Jeremy Piven
Legally Blonde|2001|c|Reese Witherspoon;Luke Wilson;Selma Blair;Jennifer Coolidge
American Pie|1999|c|Jason Biggs;Chris Klein;Seann William Scott;Alyson Hannigan;Tara Reid;Eugene Levy;Jennifer Coolidge;Natasha Lyonne
Cruel Intentions|1999|d|Sarah Michelle Gellar;Ryan Phillippe;Reese Witherspoon;Selma Blair;Joshua Jackson
Hellboy|2004|a|Ron Perlman;John Hurt;Selma Blair;Doug Jones;Jeffrey Tambor
V for Vendetta|2006|a|Natalie Portman;Hugo Weaving;Stephen Rea;John Hurt;Stephen Fry
Leon: The Professional|1994|a|Jean Reno;Gary Oldman;Natalie Portman;Danny Aiello
Godzilla|1998|s|Matthew Broderick;Jean Reno;Hank Azaria;Harry Shearer
Do the Right Thing|1989|d|Danny Aiello;Ossie Davis;Spike Lee;John Turturro;Samuel L. Jackson;Rosie Perez;Giancarlo Esposito
Bubba Ho-Tep|2002|h|Bruce Campbell;Ossie Davis;Bob Ivy
Evil Dead II|1987|h|Bruce Campbell;Sarah Berry;Ted Raimi
Army of Darkness|1992|h|Bruce Campbell;Embeth Davidtz;Marcus Gilbert;Ted Raimi;Bridget Fonda
Matilda|1996|f|Mara Wilson;Danny DeVito;Rhea Perlman;Embeth Davidtz;Pam Ferris
The Texas Chainsaw Massacre 2|1986|h|Dennis Hopper;Caroline Williams;Bill Moseley;Jim Siedow
The Devil's Rejects|2005|h|Sid Haig;Bill Moseley;Sheri Moon Zombie;William Forsythe;Danny Trejo
A Nightmare on Elm Street|1984|h|Robert Englund;Heather Langenkamp;Johnny Depp;John Saxon
Enter the Dragon|1973|a|Bruce Lee;John Saxon;Jim Kelly
Friday the 13th|1980|h|Betsy Palmer;Adrienne King;Kevin Bacon
Tremors|1990|h|Kevin Bacon;Fred Ward;Finn Carter;Michael Gross;Reba McEntire
Footloose|1984|d|Kevin Bacon;Lori Singer;John Lithgow;Dianne Wiest;Chris Penn;Sarah Jessica Parker
Hocus Pocus|1993|f|Bette Midler;Sarah Jessica Parker;Kathy Najimy;Omri Katz;Thora Birch
American Beauty|1999|d|Kevin Spacey;Annette Bening;Thora Birch;Wes Bentley;Mena Suvari;Allison Janney;Chris Cooper
The Hunger Games|2012|s|Jennifer Lawrence;Josh Hutcherson;Liam Hemsworth;Woody Harrelson;Elizabeth Banks;Stanley Tucci;Wes Bentley;Donald Sutherland
The Devil Wears Prada|2006|c|Meryl Streep;Anne Hathaway;Emily Blunt;Stanley Tucci
Interstellar|2014|s|Matthew McConaughey;Anne Hathaway;Jessica Chastain;Michael Caine;Matt Damon;Mackenzie Foy
Dazed and Confused|1993|c|Jason London;Matthew McConaughey;Ben Affleck;Milla Jovovich;Parker Posey;Adam Goldberg
Mad Max: Fury Road|2015|a|Tom Hardy;Charlize Theron;Nicholas Hoult;Hugh Keays-Byrne;Zoe Kravitz
La La Land|2016|d|Ryan Gosling;Emma Stone;John Legend;J.K. Simmons;Rosemarie DeWitt
Drive|2011|a|Ryan Gosling;Carey Mulligan;Bryan Cranston;Albert Brooks;Oscar Isaac;Ron Perlman;Christina Hendricks
Barbie|2023|c|Margot Robbie;Ryan Gosling;America Ferrera;Kate McKinnon;Will Ferrell;Michael Cera
The Notebook|2004|d|Ryan Gosling;Rachel McAdams;James Garner;Gena Rowlands
Oppenheimer|2023|d|Cillian Murphy;Emily Blunt;Matt Damon;Robert Downey Jr.;Florence Pugh;Josh Hartnett
28 Days Later|2002|h|Cillian Murphy;Naomie Harris;Christopher Eccleston;Brendan Gleeson
Gone in 60 Seconds|2000|a|Nicolas Cage;Angelina Jolie;Giovanni Ribisi;Robert Duvall;Vinnie Jones;Christopher Eccleston
Face/Off|1997|a|John Travolta;Nicolas Cage;Joan Allen;Gina Gershon;Nick Cassavetes
Grease|1978|c|John Travolta;Olivia Newton-John;Stockard Channing;Jeff Conaway
Carrie|1976|h|Sissy Spacek;Piper Laurie;John Travolta;Nancy Allen;Amy Irving
Matchstick Men|2003|c|Nicolas Cage;Sam Rockwell;Alison Lohman
Moonstruck|1987|c|Cher;Nicolas Cage;Olympia Dukakis;Danny Aiello;Vincent Gardenia
Steel Magnolias|1989|d|Sally Field;Dolly Parton;Shirley MacLaine;Daryl Hannah;Olympia Dukakis;Julia Roberts
Pretty Woman|1990|c|Richard Gere;Julia Roberts;Jason Alexander;Laura San Giacomo;Hector Elizondo
Erin Brockovich|2000|d|Julia Roberts;Albert Finney;Aaron Eckhart
Chicago|2002|d|Renee Zellweger;Catherine Zeta-Jones;Richard Gere;Queen Latifah;John C. Reilly
Entrapment|1999|a|Sean Connery;Catherine Zeta-Jones;Ving Rhames;Will Patton
Mission: Impossible|1996|a|Tom Cruise;Jon Voight;Emmanuelle Beart;Jean Reno;Ving Rhames;Emilio Estevez
The Breakfast Club|1985|d|Emilio Estevez;Judd Nelson;Molly Ringwald;Anthony Michael Hall;Ally Sheedy
The Mighty Ducks|1992|f|Emilio Estevez;Joss Ackland;Lane Smith;Joshua Jackson
Young Guns|1988|a|Emilio Estevez;Kiefer Sutherland;Lou Diamond Phillips;Charlie Sheen;Jack Palance
WarGames|1983|s|Matthew Broderick;Dabney Coleman;Ally Sheedy;John Wood
Short Circuit|1986|f|Ally Sheedy;Steve Guttenberg;Fisher Stevens
Jaws|1975|h|Roy Scheider;Robert Shaw;Richard Dreyfuss;Lorraine Gary
Close Encounters of the Third Kind|1977|s|Richard Dreyfuss;Melinda Dillon;Teri Garr;Francois Truffaut
Young Frankenstein|1974|c|Gene Wilder;Peter Boyle;Marty Feldman;Teri Garr;Cloris Leachman;Madeline Kahn;Gene Hackman
Blazing Saddles|1974|c|Cleavon Little;Gene Wilder;Madeline Kahn;Harvey Korman;Mel Brooks
Willy Wonka & the Chocolate Factory|1971|f|Gene Wilder;Jack Albertson;Peter Ostrum
Rain Man|1988|d|Dustin Hoffman;Tom Cruise;Valeria Golino
Minority Report|2002|s|Tom Cruise;Colin Farrell;Samantha Morton;Max von Sydow
Jerry Maguire|1996|c|Tom Cruise;Cuba Gooding Jr.;Renee Zellweger;Bonnie Hunt;Regina King
Magnolia|1999|d|Tom Cruise;Julianne Moore;Philip Seymour Hoffman;John C. Reilly;William H. Macy;Jason Robards
Boyz n the Hood|1991|d|Cuba Gooding Jr.;Ice Cube;Laurence Fishburne;Morris Chestnut;Nia Long;Regina King
Get Out|2017|h|Daniel Kaluuya;Allison Williams;Bradley Whitford;Catherine Keener;Lil Rel Howery
Being John Malkovich|1999|c|John Cusack;Cameron Diaz;Catherine Keener;John Malkovich
High Fidelity|2000|c|John Cusack;Jack Black;Lisa Bonet;Joan Cusack;Tim Robbins;Catherine Zeta-Jones
Charlie's Angels|2000|a|Cameron Diaz;Drew Barrymore;Lucy Liu;Bill Murray;Sam Rockwell;Crispin Glover;Kelly Lynch
There's Something About Mary|1998|c|Cameron Diaz;Ben Stiller;Matt Dillon;Chris Elliott;Lee Evans
The Mask|1994|c|Jim Carrey;Cameron Diaz;Peter Riegert;Peter Greene
Mouse Hunt|1997|f|Nathan Lane;Lee Evans;Vicki Lewis;Christopher Walken
Everything Everywhere All at Once|2022|s|Michelle Yeoh;Ke Huy Quan;Stephanie Hsu;Jamie Lee Curtis
Crouching Tiger, Hidden Dragon|2000|a|Chow Yun-fat;Michelle Yeoh;Zhang Ziyi
Tomorrow Never Dies|1997|a|Pierce Brosnan;Jonathan Pryce;Michelle Yeoh;Teri Hatcher;Judi Dench
Casino Royale|2006|a|Daniel Craig;Eva Green;Mads Mikkelsen;Judi Dench;Jeffrey Wright;Giancarlo Giannini
Knives Out|2019|c|Daniel Craig;Chris Evans;Ana de Armas;Jamie Lee Curtis;Michael Shannon;Don Johnson;Toni Collette;Christopher Plummer
Little Miss Sunshine|2006|c|Greg Kinnear;Toni Collette;Steve Carell;Paul Dano;Abigail Breslin;Alan Arkin
There Will Be Blood|2007|d|Daniel Day-Lewis;Paul Dano;Ciaran Hinds;Dillon Freasier
The Sound of Music|1965|f|Julie Andrews;Christopher Plummer;Eleanor Parker
Mary Poppins|1964|f|Julie Andrews;Dick Van Dyke;David Tomlinson
Night at the Museum|2006|f|Ben Stiller;Carla Gugino;Dick Van Dyke;Mickey Rooney;Robin Williams;Owen Wilson
The Social Network|2010|d|Jesse Eisenberg;Andrew Garfield;Justin Timberlake;Armie Hammer;Rooney Mara
Black Panther|2018|a|Chadwick Boseman;Michael B. Jordan;Lupita Nyong'o;Daniel Kaluuya;Martin Freeman;Andy Serkis;Angela Bassett
Creed|2015|d|Michael B. Jordan;Sylvester Stallone;Tessa Thompson;Phylicia Rashad
Strange Days|1995|s|Ralph Fiennes;Angela Bassett;Juliette Lewis;Tom Sizemore;Vincent D'Onofrio
Joker|2019|d|Joaquin Phoenix;Robert De Niro;Zazie Beetz;Frances Conroy
Gladiator|2000|a|Russell Crowe;Joaquin Phoenix;Connie Nielsen;Oliver Reed;Djimon Hounsou;Richard Harris
Signs|2002|h|Mel Gibson;Joaquin Phoenix;Rory Culkin;Abigail Breslin
Unforgiven|1992|d|Clint Eastwood;Gene Hackman;Morgan Freeman;Richard Harris
The Good, the Bad and the Ugly|1966|a|Clint Eastwood;Lee Van Cleef;Eli Wallach
Escape from New York|1981|s|Kurt Russell;Lee Van Cleef;Ernest Borgnine;Donald Pleasence;Isaac Hayes;Harry Dean Stanton;Adrienne Barbeau
The Thing|1982|h|Kurt Russell;Wilford Brimley;Keith David;Richard Masur
They Live|1988|s|Roddy Piper;Keith David;Meg Foster
Big Trouble in Little China|1986|a|Kurt Russell;Kim Cattrall;Dennis Dun;James Hong
Overboard|1987|c|Goldie Hawn;Kurt Russell;Edward Herrmann
Mannequin|1987|c|Andrew McCarthy;Kim Cattrall;Estelle Getty;James Spader
Stargate|1994|s|Kurt Russell;James Spader;Jaye Davidson
Weekend at Bernie's|1989|c|Andrew McCarthy;Jonathan Silverman;Terry Kiser
Creepshow|1982|h|Hal Holbrook;Adrienne Barbeau;Leslie Nielsen;Ted Danson;Ed Harris
The Naked Gun|1988|c|Leslie Nielsen;Priscilla Presley;George Kennedy;O.J. Simpson;Ricardo Montalban
Airplane!|1980|c|Robert Hays;Julie Hagerty;Leslie Nielsen;Lloyd Bridges;Peter Graves
Hot Shots!|1991|c|Charlie Sheen;Cary Elwes;Valeria Golino;Lloyd Bridges
Wall Street|1987|d|Michael Douglas;Charlie Sheen;Daryl Hannah;Martin Sheen
Basic Instinct|1992|d|Michael Douglas;Sharon Stone;George Dzundza;Wayne Knight
Falling Down|1993|d|Michael Douglas;Robert Duvall;Barbara Hershey
Star Trek II: The Wrath of Khan|1982|s|William Shatner;Leonard Nimoy;DeForest Kelley;Ricardo Montalban;Kirstie Alley
Look Who's Talking|1989|c|John Travolta;Kirstie Alley;Olympia Dukakis;Bruce Willis
The Rocky Horror Picture Show|1975|h|Tim Curry;Susan Sarandon;Barry Bostwick;Richard O'Brien;Meat Loaf
Dune|1984|s|Kyle MacLachlan;Francesca Annis;Patrick Stewart;Sting;Max von Sydow;Sean Young;Brad Dourif
Blue Velvet|1986|d|Kyle MacLachlan;Isabella Rossellini;Dennis Hopper;Laura Dern
Showgirls|1995|d|Elizabeth Berkley;Kyle MacLachlan;Gina Gershon
Vampire in Brooklyn|1995|h|Eddie Murphy;Angela Bassett;Allen Payne
Gremlins|1984|h|Zach Galligan;Phoebe Cates;Hoyt Axton;Corey Feldman;Judge Reinhold
Fast Times at Ridgemont High|1982|c|Sean Penn;Jennifer Jason Leigh;Judge Reinhold;Phoebe Cates;Forest Whitaker
Bloodsport|1988|a|Jean-Claude Van Damme;Donald Gibb;Forest Whitaker;Bolo Yeung
Street Fighter|1994|a|Jean-Claude Van Damme;Raul Julia;Ming-Na Wen;Kylie Minogue
Mortal Kombat|1995|a|Christopher Lambert;Robin Shou;Cary-Hiroyuki Tagawa;Bridgette Wilson
Revenge of the Nerds|1984|c|Robert Carradine;Anthony Edwards;Donald Gibb;Curtis Armstrong;John Goodman
Better Off Dead|1985|c|John Cusack;Curtis Armstrong;David Ogden Stiers`.split('\n').map((l,i)=>{const [t,y,g,p]=l.split('|');return {i,t,y:+y,g,p:p.split(';')};});
Object.assign(exports,{FILMS});
