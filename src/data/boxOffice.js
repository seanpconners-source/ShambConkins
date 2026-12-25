// Films with their worldwide box office and budget in millions of dollars: title|year|worldwide|budget|genre|director.
// Made by tools/data/box-office.py (vega-datasets, BSD-3-Clause, figures from The Numbers as of 2010; later films by hand). Credit in docs/CREDITS.md.
const FILMS=`1408|2007|129|22|Horror|
21|2008|158|35|Thriller|Robert Luketic
21 Grams|2003|60|20|Drama|Alejandro Gonzalez Inarritu
25th Hour|2002|24|4.5|Drama|Spike Lee
28 Days Later...|2003|83|15|Horror|Danny Boyle
28 Weeks Later|2007|64|15|Horror|
30 Days of Night|2007|75|30|Horror|
300|2007|456|60|Action|Zack Snyder
3:10 to Yuma|2007|70|48|Western|James Mangold
50 First Dates|2004|196|75|Romantic Comedy|Peter Segal
8 Mile|2002|243|41|Drama|Curtis Hanson
8MM|1999|96|40|Thriller|Joel Schumacher
A Beautiful Mind|2001|317|78|Drama|Ron Howard
A Bug's Life|1998|363|45|Adventure|John Lasseter
A Christmas Story|1983|19|3.25|Comedy|
A Few Good Men|1992|236|33|Drama|Rob Reiner
A History of Violence|2005|60|32|Drama|David Cronenberg
A Quiet Place|2018|340|17|Horror|John Krasinski
A.I. Artificial Intelligence|2001|236|90|Drama|Steven Spielberg
About a Boy|2002|130|27|Romantic Comedy|Paul Weitz
About Schmidt|2002|106|30|Drama|Alexander Payne
Ace Ventura: Pet Detective|1994|107|12|Comedy|Tom Shadyac
Ace Ventura: When Nature Calls|1995|212|30|Comedy|Steve Oedekerk
Across the Universe|2007|29|45|Musical|
Air Force One|1997|315|85|Action|Wolfgang Petersen
Airplane!|1980|83|3.5|Comedy|Jerry Zucker
Aladdin|1992|504|28|Comedy|
Alexander|2004|167|155|Adventure|Oliver Stone
Alice in Wonderland|2010|1025|200|Adventure|Tim Burton
Alien|1979|204|9|Horror|Ridley Scott
Alien: Resurrection|1997|161|60|Action|Jean-Pierre Jeunet
Almost Famous|2000|47|60|Comedy|Cameron Crowe
Amadeus|1984|52|18|Drama|Milos Forman
American Beauty|1999|356|15|Drama|Sam Mendes
American Gangster|2007|266|100|Drama|Ridley Scott
American Pie|1999|235|12|Comedy|Paul Weitz
American Pie 2|2001|286|30|Comedy|
American Psycho|2000|29|8|Black Comedy|Mary Harron
American Wedding|2003|126|55|Comedy|
Amores Perros|2001|21|2|Drama|Alejandro Gonzalez Inarritu
Analyze This|1999|177|30|Comedy|Harold Ramis
Anchorman: The Legend of Ron Burgundy|2004|89|25|Comedy|Adam McKay
Angels & Demons|2009|486|150|Thriller|Ron Howard
Anger Management|2003|196|56|Comedy|Peter Segal
Annie Hall|1977|38|4|Comedy|Woody Allen
Any Given Sunday|1999|100|60|Drama|Oliver Stone
Apocalypse Now|1979|79|32|Action|Francis Ford Coppola
Apocalypto|2006|118|40|Adventure|Mel Gibson
Apollo 13|1995|334|65|Drama|Ron Howard
Army of Darkness|1993|22|11|Horror|Sam Raimi
As Good as It Gets|1997|314|50|Romantic Comedy|James L. Brooks
Atonement|2007|129|30|Drama|Joe Wright
Austin Powers in Goldmember|2002|293|63|Comedy|Jay Roach
Austin Powers: International Man of Mystery|1997|68|18|Comedy|Jay Roach
Austin Powers: The Spy Who Shagged Me|1999|310|35|Comedy|Jay Roach
Avatar|2009|2768|237|Action|James Cameron
Avatar: The Way of Water|2022|2320|350|Adventure|James Cameron
Avengers: Endgame|2019|2798|356|Action|Anthony Russo
AVP: Alien Vs. Predator|2004|173|70|Horror|Paul Anderson
Babel|2006|135|20|Drama|Alejandro Gonzalez Inarritu
Back to the Future|1985|381|19|Adventure|Robert Zemeckis
Back to the Future Part II|1989|332|40|Adventure|Robert Zemeckis
Back to the Future Part III|1990|244|40|Adventure|Robert Zemeckis
Bad Boys|1995|141|23|Action|Michael Bay
Bad Boys II|2003|273|130|Action|Michael Bay
Bad Santa|2003|60|18|Comedy|Terry Zwigoff
Barbie|2023|1446|145|Comedy|Greta Gerwig
Batman|1989|411|35|Action|Tim Burton
Batman & Robin|1997|238|125|Action|Joel Schumacher
Batman Begins|2005|372|150|Action|Christopher Nolan
Batman Forever|1995|337|100|Action|Joel Schumacher
Batman Returns|1992|267|80|Action|Tim Burton
Battleship|2012|303|209|Action|Peter Berg
Before Sunset|2004|11|2|Drama|Richard Linklater
Being John Malkovich|1999|32|13|Black Comedy|Spike Jonze
Beowulf|2007|195|150|Adventure|Robert Zemeckis
Beverly Hills Cop|1984|316|15|Action|Martin Brest
Big|1988|152|18|Comedy|Penny Marshall
Big Fish|2003|123|70|Drama|Tim Burton
Black Hawk Down|2001|174|95|Action|Ridley Scott
Black Panther|2018|1347|200|Action|Ryan Coogler
Blade|1998|131|45|Action|Stephen Norrington
Blade Runner|1982|33|28|Thriller|Ridley Scott
Blades of Glory|2007|146|61|Comedy|
Blazing Saddles|1974|120|2.6|Comedy|Mel Brooks
Blood Diamond|2006|171|100|Action|Edward Zwick
Blow|2001|83|30|Drama|Ted Demme
Body of Lies|2008|108|68|Thriller|Ridley Scott
Bohemian Rhapsody|2018|910|52|Drama|Bryan Singer
Boogie Nights|1997|43|15|Drama|Paul Thomas Anderson
Bowling for Columbine|2002|59|3|Documentary|Michael Moore
Braveheart|1995|209|72|Drama|Mel Gibson
Brazil|1985|9.9|15|Black Comedy|Terry Gilliam
Bridget Jones's Diary|2001|282|25|Romantic Comedy|
Brokeback Mountain|2005|180|14|Drama|Ang Lee
Bruce Almighty|2003|485|81|Comedy|Tom Shadyac
Burn After Reading|2008|163|37|Black Comedy|Joel Coen
Cape Fear|1991|182|35|Thriller|Martin Scorsese
Cars|2006|462|70|Comedy|John Lasseter
Casino|1995|110|52|Drama|Martin Scorsese
Casino Royale|2006|596|102|Action|Martin Campbell
Cast Away|2000|427|85|Drama|Robert Zemeckis
Cats|2019|75|95|Musical|Tom Hooper
Charlie and the Chocolate Factory|2005|474|150|Comedy|Tim Burton
Charlie's Angels|2000|263|90|Adventure|Joseph McGinty Nichol
Chasing Amy|1997|15|0.25|Romantic Comedy|Kevin Smith
Chicago|2002|308|30|Musical|Rob Marshall
Chicken Run|2000|228|42|Adventure|Nick Park
Children of Men|2006|69|76|Thriller|Alfonso Cuaron
Chocolat|2000|153|25|Drama|Lasse Hallstrom
Cinderella Man|2005|109|88|Drama|Ron Howard
City of God|2003|29|3.3|Drama|Katia Lund
Clerks|1994|3.1|0.03|Comedy|Kevin Smith
Clerks II|2006|26|5|Comedy|Kevin Smith
Close Encounters of the Third Kind|1977|338|20|Adventure|Steven Spielberg
Cloverfield|2008|171|25|Action|Matt Reeves
Cold Mountain|2003|162|80|Drama|Anthony Minghella
Collateral|2004|218|60|Action|Michael Mann
Con Air|1997|224|80|Action|Simon West
Constantine|2005|231|75|Action|Francis Lawrence
Contact|1997|166|90|Drama|Robert Zemeckis
Crank|2006|34|12|Action|
Cruel Intentions|1999|76|11|Drama|Roger Kumble
Dances with Wolves|1990|424|19|Western|Kevin Costner
Daredevil|2003|179|80|Action|Mark Steven Johnson
Dark City|1998|27|27|Thriller|Alex Proyas
Dawn of the Dead|1978|55|1.5|Horror|
Dead Poets Society|1989|240|16|Drama|Peter Weir
Deadpool|2016|783|58|Action|Tim Miller
Deep Impact|1998|349|80|Adventure|Mimi Leder
Die Another Day|2002|432|142|Action|Lee Tamahori
Die Hard 2|1990|240|70|Action|Renny Harlin
Die Hard: With a Vengeance|1995|364|90|Action|John McTiernan
District 9|2009|207|30|Thriller|Neill Blomkamp
Disturbia|2007|118|20|Thriller|D.J. Caruso
Django Unchained|2012|425|100|Western|Quentin Tarantino
Dodgeball: A True Underdog Story|2004|168|30|Comedy|
Dogma|1999|44|10|Comedy|Kevin Smith
Donnie Brasco|1997|56|35|Drama|Mike Newell
Donnie Darko|2001|4.1|4.5|Drama|Richard Kelly
Drag Me to Hell|2009|86|30|Horror|Sam Raimi
Dumb and Dumber|1994|246|16|Comedy|Bobby Farrelly
Dune|2021|407|165|Adventure|Denis Villeneuve
E.T. the Extra-Terrestrial|1982|793|10|Drama|Steven Spielberg
Eagle Eye|2008|178|80|Thriller|D.J. Caruso
Ed Wood|1994|5.8|18|Comedy|Tim Burton
Enchanted|2007|340|85|Romantic Comedy|Kevin Lima
Enemy at the Gates|2001|97|85|Drama|Jean-Jacques Annaud
Enemy of the State|1998|251|85|Action|Tony Scott
Equilibrium|2002|5.3|20|Action|
Erin Brockovich|2000|258|50|Drama|Steven Soderbergh
Eternal Sunshine of the Spotless Mind|2004|47|20|Comedy|Michel Gondry
Eurotrip|2004|21|25|Comedy|
Everything Everywhere All at Once|2022|143|25|Comedy|Daniel Kwan
Eyes Wide Shut|1999|86|65|Drama|Stanley Kubrick
Face/Off|1997|241|80|Action|John Woo
Fahrenheit 9/11|2004|222|6|Documentary|Michael Moore
Fantastic Four|2005|331|88|Action|Tim Story
Fantastic Four|2015|168|120|Action|Josh Trank
Fargo|1996|51|7|Thriller|Joel Coen
Fear and Loathing in Las Vegas|1998|14|18|Comedy|Terry Gilliam
Fight Club|1999|101|65|Drama|David Fincher
Final Destination|2000|113|23|Horror|James Wong
Finding Nemo|2003|868|94|Adventure|Andrew Stanton
Finding Neverland|2004|119|25|Drama|Marc Forster
First Blood|1982|125|14|Action|Ted Kotcheff
Flightplan|2005|226|55|Thriller|
Forrest Gump|1994|679|55|Drama|Robert Zemeckis
Frozen|2013|1280|150|Musical|Chris Buck
G.I. Joe: The Rise of Cobra|2009|302|175|Action|Stephen Sommers
Galaxy Quest|1999|91|45|Comedy|
Gandhi|1982|53|22|Drama|Sir Richard Attenborough
Gangs of New York|2002|190|97|Drama|Martin Scorsese
Garden State|2004|32|2.5|Drama|Zach Braff
Gattaca|1997|13|36|Drama|Andrew Niccol
Get Out|2017|255|4.5|Horror|Jordan Peele
Ghost|1990|518|22|Drama|Jerry Zucker
Ghost Rider|2007|238|120|Action|Mark Steven Johnson
Gladiator|2000|458|103|Action|Ridley Scott
Godzilla|1998|376|125|Action|Roland Emmerich
GoldenEye|1995|356|60|Action|Martin Campbell
Gone with the Wind|1939|391|3.9|Drama|George Cukor
Good Will Hunting|1997|226|10|Drama|Gus Van Sant
Gravity|2013|723|100|Thriller|Alfonso Cuaron
Grease|1978|206|6|Musical|Randal Kleiser
Grindhouse|2007|50|53|Horror|Robert Rodriguez
Guardians of the Galaxy|2014|773|196|Action|James Gunn
Hancock|2008|624|150|Action|Peter Berg
Hannibal|2001|350|87|Horror|Ridley Scott
Harold & Kumar Go to White Castle|2004|18|9|Comedy|
Harry Potter and the Chamber of Secrets|2002|879|100|Adventure|Chris Columbus
Harry Potter and the Goblet of Fire|2005|896|150|Adventure|Mike Newell
Harry Potter and the Half-Blood Prince|2009|937|250|Adventure|David Yates
Harry Potter and the Order of the Phoenix|2007|938|150|Adventure|David Yates
Harry Potter and the Prisoner of Azkaban|2004|796|130|Adventure|Alfonso Cuaron
Harry Potter and the Sorcerer's Stone|2001|976|125|Adventure|Chris Columbus
Hellboy|2004|100|60|Action|Guillermo Del Toro
Hellboy II: The Golden Army|2008|160|82|Action|Guillermo Del Toro
High Fidelity|2000|48|20|Comedy|Stephen Frears
Home Alone|1990|477|15|Comedy|Chris Columbus
Home Alone 2: Lost in New York|1992|359|20|Comedy|Chris Columbus
Hook|1991|301|70|Adventure|Steven Spielberg
Hostel|2006|81|4.8|Horror|Eli Roth
Hot Fuzz|2007|79|16|Comedy|Edgar Wright
Hotel Rwanda|2004|34|18|Drama|
Hulk|2003|245|137|Action|Ang Lee
I Am Legend|2007|585|150|Horror|Francis Lawrence
I Now Pronounce You Chuck and Larry|2007|186|85|Comedy|Dennis Dugan
Ice Age|2002|383|65|Adventure|Chris Wedge
Ice Age: The Meltdown|2006|652|75|Adventure|Carlos Saldanha
Identity|2003|90|28|Thriller|James Mangold
In Bruges|2008|31|15|Comedy|
Inception|2010|826|160|Thriller|Christopher Nolan
Independence Day|1996|817|75|Adventure|Roland Emmerich
Indiana Jones and the Kingdom of the Crystal Skull|2008|787|185|Adventure|Steven Spielberg
Indiana Jones and the Last Crusade|1989|474|48|Adventure|Steven Spielberg
Indiana Jones and the Temple of Doom|1984|333|28|Adventure|Steven Spielberg
Inglourious Basterds|2009|320|70|Action|Quentin Tarantino
Inside Man|2006|185|50|Thriller|Spike Lee
Inside Out 2|2024|1699|200|Comedy|Kelsey Mann
Interstellar|2014|681|165|Drama|Christopher Nolan
Interview with the Vampire|1994|224|50|Horror|Neil Jordan
Into the Wild|2007|54|20|Drama|Sean Penn
Iron Man|2008|583|186|Action|Jon Favreau
Iron Man 2|2010|622|170|Adventure|Jon Favreau
It|2017|702|35|Horror|Andy Muschietti
Jackie Brown|1997|73|12|Drama|Quentin Tarantino
Jarhead|2005|97|72|Drama|Sam Mendes
Jaws|1975|471|12|Horror|Steven Spielberg
Jay and Silent Bob Strike Back|2001|34|22|Comedy|Kevin Smith
Jerry Maguire|1996|274|50|Romantic Comedy|Cameron Crowe
JFK|1991|205|40|Drama|Oliver Stone
John Carter|2012|284|250|Adventure|Andrew Stanton
John Wick|2014|86|25|Action|Chad Stahelski
Joker|2019|1074|55|Drama|Todd Phillips
Jumanji|1995|263|65|Adventure|Joe Johnston
Jumper|2008|222|82|Adventure|Doug Liman
Juno|2007|230|7|Comedy|Jason Reitman
Jurassic Park|1993|923|63|Action|Steven Spielberg
Jurassic Park III|2001|366|93|Action|Joe Johnston
Jurassic World|2015|1671|150|Action|Colin Trevorrow
Kick-Ass|2010|96|28|Action|Matthew Vaughn
Kill Bill: Volume 1|2003|180|55|Action|Quentin Tarantino
Kill Bill: Volume 2|2004|151|55|Action|Quentin Tarantino
King Arthur|2004|204|90|Adventure|Antoine Fuqua
Kingdom of Heaven|2005|211|110|Adventure|Ridley Scott
Knocked Up|2007|219|28|Romantic Comedy|Judd Apatow
Knowing|2009|188|50|Thriller|Alex Proyas
L.A. Confidential|1997|111|35|Drama|Curtis Hanson
La La Land|2016|447|30|Musical|Damien Chazelle
Lady in the Water|2006|73|75|Drama|M. Night Shyamalan
Lara Croft: Tomb Raider|2001|275|94|Adventure|Simon West
Law Abiding Citizen|2009|113|53|Thriller|F. Gary Gray
Lemony Snicket's A Series of Unfortunate Events|2004|202|100|Comedy|Brad Silberling
Lethal Weapon|1987|120|15|Action|Richard Donner
Lethal Weapon 4|1998|285|140|Action|Richard Donner
Letters from Iwo Jima|2006|69|13|Drama|Clint Eastwood
Liar Liar|1997|303|45|Comedy|Tom Shadyac
Little Miss Sunshine|2006|101|8|Comedy|
Live Free or Die Hard|2007|384|110|Action|Len Wiseman
Lord of War|2005|62|42|Action|Andrew Niccol
Lost in Translation|2003|106|4|Drama|Sofia Coppola
Love Actually|2003|248|45|Romantic Comedy|
Lucky Number Slevin|2006|55|27|Thriller|Paul McGuigan
Mad Max: Fury Road|2015|380|155|Action|George Miller
Madagascar|2005|533|75|Adventure|Eric Darnell
Magnolia|1999|48|37|Drama|Paul Thomas Anderson
Mallrats|1995|2.1|6.1|Comedy|Kevin Smith
Man on Fire|2004|119|60|Thriller|Tony Scott
Man on the Moon|1999|47|52|Drama|Milos Forman
Mars Attacks!|1996|101|80|Comedy|Tim Burton
Master and Commander: The Far Side of the World|2003|209|135|Adventure|Peter Weir
Match Point|2005|88|15|Thriller|Woody Allen
Max Payne|2008|86|35|Action|
Mean Girls|2004|129|18|Comedy|Mark Waters
Meet the Fockers|2004|517|60|Comedy|Jay Roach
Meet the Parents|2000|302|55|Comedy|Jay Roach
Memento|2001|40|5|Drama|Christopher Nolan
Men in Black|1997|588|90|Adventure|Barry Sonnenfeld
Miami Vice|2006|164|135|Action|Michael Mann
Michael Clayton|2007|93|22|Drama|Tony Gilroy
Million Dollar Baby|2004|217|30|Drama|Clint Eastwood
Minions|2015|1159|74|Comedy|Pierre Coffin
Minority Report|2002|359|102|Action|Steven Spielberg
Mission: Impossible|1996|456|80|Action|Brian De Palma
Mission: Impossible 2|2000|546|120|Action|John Woo
Mission: Impossible III|2006|398|150|Action|J.J. Abrams
Monty Python and the Holy Grail|1975|5|0.4||
Moon|2009|6.9|5|Thriller|
Morbius|2022|167|75|Horror|Daniel Espinosa
Mrs. Doubtfire|1993|441|25|Comedy|Chris Columbus
Mulholland Drive|2001|12|15|Drama|David Lynch
Munich|2005|130|75|Drama|Steven Spielberg
My Big Fat Greek Wedding|2002|369|5|Romantic Comedy|Joel Zwick
Mystic River|2003|157|30|Drama|Clint Eastwood
Napoleon Dynamite|2004|46|0.4|Comedy|Jared Hess
National Treasure|2004|347|100|Adventure|Jon Turteltaub
Night at the Museum|2006|574|110|Comedy|Shawn Levy
No Country for Old Men|2007|162|25|Action|Joel Coen
Notting Hill|1999|364|42|Romantic Comedy|
Ocean's Eleven|2001|451|110|Comedy|Steven Soderbergh
Ocean's Thirteen|2007|312|85|Adventure|Steven Soderbergh
Ocean's Twelve|2004|364|85|Adventure|Steven Soderbergh
Office Space|1999|13|10|Black Comedy|Mike Judge
Old School|2003|86|24|Comedy|Todd Phillips
Once Upon a Time in Hollywood|2019|377|90|Comedy|Quentin Tarantino
Once Upon a Time in Mexico|2003|98|29|Action|Robert Rodriguez
One Flew Over the Cuckoo's Nest|1975|109|4.4||Milos Forman
Oppenheimer|2023|970|100|Drama|Christopher Nolan
Pan's Labyrinth|2006|83|16|Horror|Guillermo Del Toro
Panic Room|2002|196|48|Thriller|David Fincher
Paranormal Activity|2009|194|0.01|Horror|Oren Peli
Parasite|2019|263|11|Thriller|Bong Joon-ho
Pearl Harbor|2001|449|152|Action|Michael Bay
Perfume: The Story of a Murderer|2006|132|64|Drama|Tom Tykwer
Philadelphia|1993|201|26|Drama|Jonathan Demme
Phone Booth|2003|98|11|Thriller|Joel Schumacher
Pi|1998|4.7|0.07|Thriller|Darren Aronofsky
Pirates of the Caribbean: At World's End|2007|961|300|Adventure|Gore Verbinski
Pirates of the Caribbean: Dead Man's Chest|2006|1066|225|Adventure|Gore Verbinski
Pirates of the Caribbean: The Curse of the Black Pearl|2003|655|125|Adventure|Gore Verbinski
Pitch Black|2000|53|23|Horror|David Twohy
Planet of the Apes|2001|362|100|Adventure|Tim Burton
Predator|1987|98|18|Action|John McTiernan
Pretty Woman|1990|463|14|Romantic Comedy|Garry Marshall
Princess Mononoke|1999|150|20|Adventure|Hayao Miyazaki
Public Enemies|2009|210|102|Drama|Michael Mann
Pulp Fiction|1994|213|8|Drama|Quentin Tarantino
Punch-Drunk Love|2002|25|25|Comedy|Paul Thomas Anderson
Quantum of Solace|2008|576|230|Action|Marc Forster
Raging Bull|1980|23|18|Drama|Martin Scorsese
Raiders of the Lost Ark|1981|387|20|Adventure|Steven Spielberg
Rain Man|1988|413|25|Comedy|Barry Levinson
Rambo|2008|117|48|Action|Sylvester Stallone
Ratatouille|2007|620|150|Comedy|Brad Bird
Red Dragon|2002|206|78|Thriller|Brett Ratner
Remember the Titans|2000|137|30|Drama|Boaz Yakin
Requiem for a Dream|2000|7.4|4.5|Drama|Darren Aronofsky
Reservoir Dogs|1992|2.8|1.2||Quentin Tarantino
Resident Evil|2002|104|35|Horror|Paul Anderson
Resident Evil: Apocalypse|2004|129|50|Horror|
Resident Evil: Extinction|2007|146|45|Action|Russell Mulcahy
Revolutionary Road|2008|77|35|Drama|Sam Mendes
Robin Hood: Prince of Thieves|1991|390|50|Adventure|Kevin Reynolds
Rush Hour|1998|245|35|Action|Brett Ratner
Rush Hour 2|2001|347|90|Action|Brett Ratner
Rushmore|1998|19|10|Black Comedy|Wes Anderson
Saving Private Ryan|1998|482|65|Drama|Steven Spielberg
Saw|2004|103|1.2|Horror|
Saw II|2005|153|5|Horror|Darren Lynn Bousman
Saw III|2006|164|10|Horror|Darren Lynn Bousman
Scarface|1983|45|25|Drama|Brian De Palma
Scary Movie|2000|277|19|Comedy|Keenen Ivory Wayans
Schindler's List|1993|321|25|Drama|Steven Spielberg
Se7en|1995|328|30|Thriller|David Fincher
Secret Window|2004|93|40|Thriller|David Koepp
Serenity|2005|39|39|Action|Joss Whedon
Seven Pounds|2008|167|54|Drama|Gabriele Muccino
Sex and the City|2008|416|58|Comedy|
Shakespeare in Love|1998|280|26|Romantic Comedy|John Madden
Shaun of the Dead|2004|30|5|Comedy|Edgar Wright
Sherlock Holmes|2009|518|80|Adventure|Guy Ritchie
Shrek|2001|484|50|Adventure|Andrew Adamson
Shrek 2|2004|920|70|Adventure|Andrew Adamson
Shrek the Third|2007|799|160|Adventure|
Shutter Island|2010|295|80|Thriller|Martin Scorsese
Sideways|2004|110|17|Drama|Alexander Payne
Signs|2002|408|71|Thriller|M. Night Shyamalan
Silent Hill|2006|100|50|Horror|Christophe Gans
Sin City|2005|159|40|Action|Robert Rodriguez
Skyfall|2012|1109|200|Action|Sam Mendes
Sleepers|1996|166|44|Drama|Barry Levinson
Sleepy Hollow|1999|207|70|Horror|Tim Burton
Slumdog Millionaire|2008|365|14|Drama|Danny Boyle
Smokin' Aces|2007|56|17|Comedy|Joe Carnahan
Snakes on a Plane|2006|62|33|Thriller|David R. Ellis
Snatch|2000|84|10|Black Comedy|Guy Ritchie
Spider-Man|2002|822|139|Adventure|Sam Raimi
Spider-Man 2|2004|784|200|Adventure|Sam Raimi
Spider-Man 3|2007|891|258|Adventure|Sam Raimi
Spider-Man: No Way Home|2021|1922|200|Action|Jon Watts
Star Trek|2009|386|140|Adventure|J.J. Abrams
Star Trek: First Contact|1996|150|46|Adventure|Jonathan Frakes
Star Wars: The Force Awakens|2015|2068|245|Adventure|J.J. Abrams
Stardust|2007|136|70|Adventure|Matthew Vaughn
Stargate|1994|197|55|Action|Roland Emmerich
Starship Troopers|1997|121|100|Action|Paul Verhoeven
Starsky & Hutch|2004|170|60|Comedy|Todd Phillips
Stranger Than Fiction|2006|45|30|Comedy|Marc Forster
Sunshine|2007|32|40|Thriller|Danny Boyle
Superbad|2007|170|18|Comedy|Greg Mottola
Superman Returns|2006|391|232|Adventure|Bryan Singer
Swordfish|2001|147|80|Action|Dominic Sena
Syriana|2005|95|50|Thriller|
Talladega Nights: The Ballad of Ricky Bobby|2006|163|73|Comedy|Adam McKay
Taxi Driver|1976|21|1|Drama|Martin Scorsese
Team America: World Police|2004|50|20|Comedy|Trey Parker
Terminator 2: Judgment Day|1991|517|100|Action|James Cameron
Terminator 3: Rise of the Machines|2003|433|170|Action|Jonathan Mostow
Thank You for Smoking|2006|39|7.5|Black Comedy|Jason Reitman
The 40 Year-old Virgin|2005|177|26|Comedy|Judd Apatow
The Assassination of Jesse James by the Coward Robert Ford|2007|15|30|Western|
The Avengers|2012|1519|220|Action|Joss Whedon
The Aviator|2004|215|110|Drama|Martin Scorsese
The Bank Job|2008|63|20|Thriller|Roger Donaldson
The Big Lebowski|1998|46|15|Comedy|Joel Coen
The Blair Witch Project|1999|248|0.6|Horror|
The Blues Brothers|1980|57|27|Musical|John Landis
The Bone Collector|1999|151|48|Thriller|Phillip Noyce
The Book of Eli|2010|146|80|Action|
The Bourne Identity|2002|213|60|Action|Doug Liman
The Bourne Supremacy|2004|289|85|Action|Paul Greengrass
The Bourne Ultimatum|2007|442|130|Action|Paul Greengrass
The Butterfly Effect|2004|96|13|Thriller|
The Cable Guy|1996|103|47|Comedy|Ben Stiller
The Chronicles of Narnia: Prince Caspian|2008|419|225|Adventure|Andrew Adamson
The Chronicles of Riddick|2004|107|120|Adventure|David Twohy
The Constant Gardener|2005|81|26|Drama|Fernando Meirelles
The Curious Case of Benjamin Button|2008|330|160|Drama|David Fincher
The Da Vinci Code|2006|757|125|Thriller|Ron Howard
The Dark Knight|2008|1022|185|Action|Christopher Nolan
The Dark Knight Rises|2012|1081|250|Action|Christopher Nolan
The Day After Tomorrow|2004|544|125|Adventure|Roland Emmerich
The Deer Hunter|1978|50|15|Drama|Michael Cimino
The Departed|2006|291|90|Drama|Martin Scorsese
The Descent|2006|57|7|Thriller|
The Devil Wears Prada|2006|327|35|Comedy|David Frankel
The Elephant Man|1980|26|5||David Lynch
The English Patient|1996|232|35|Drama|Anthony Minghella
The Evil Dead|1983|29|0.38|Horror|Sam Raimi
The Exorcist|1973|402|12|Horror|William Friedkin
The Fast and the Furious|2001|207|38|Action|Rob Cohen
The Fifth Element|1997|264|95|Action|Luc Besson
The Flash|2023|271|200|Action|Andy Muschietti
The Fountain|2006|15|35|Drama|Darren Aronofsky
The Fugitive|1993|369|44|Thriller|Andrew Davis
The Godfather|1972|268|7||Francis Ford Coppola
The Godfather: Part II|1974|57|13||Francis Ford Coppola
The Green Mile|1999|287|60|Drama|Frank Darabont
The Hangover|2009|465|35|Comedy|Todd Phillips
The Happening|2008|163|60|Thriller|M. Night Shyamalan
The Hitchhiker's Guide to the Galaxy|2005|104|45|Comedy|
The Holiday|2006|205|85|Romantic Comedy|Nancy Meyers
The Hunt for Red October|1990|200|30|Thriller|John McTiernan
The Hurt Locker|2009|44|15|Drama|Kathryn Bigelow
The Illusionist|2006|84|16|Drama|
The Incredible Hulk|2008|263|138|Adventure|Louis Leterrier
The Incredibles|2004|633|92|Adventure|Brad Bird
The Insider|1999|60|68|Drama|Michael Mann
The Italian Job|2003|176|60|Adventure|F. Gary Gray
The Kingdom|2007|87|72|Action|Peter Berg
The Last King of Scotland|2006|48|6|Drama|Kevin MacDonald
The Last Samurai|2003|457|120|Action|Edward Zwick
The League of Extraordinary Gentlemen|2003|179|78|Adventure|Stephen Norrington
The Life Aquatic with Steve Zissou|2004|35|50|Comedy|Wes Anderson
The Lion King|1994|784|79|Adventure|Rob Minkoff
The Lives of Others|2007|75|2|Drama|
The Lone Ranger|2013|260|225|Western|Gore Verbinski
The Lord of the Rings: The Fellowship of the Ring|2001|869|109|Adventure|Peter Jackson
The Lord of the Rings: The Return of the King|2003|1133|94|Adventure|Peter Jackson
The Lord of the Rings: The Two Towers|2002|926|94|Adventure|Peter Jackson
The Lost World: Jurassic Park|1997|787|75|Action|Steven Spielberg
The Martian|2015|630|108|Adventure|Ridley Scott
The Mask|1994|344|18|Comedy|Chuck Russell
The Matrix|1999|460|65|Action|Andy Wachowski
The Matrix Reloaded|2003|739|127|Action|Andy Wachowski
The Matrix Revolutions|2003|424|110|Action|Andy Wachowski
The Mist|2007|55|13|Horror|Frank Darabont
The Mummy|1999|416|80|Adventure|Stephen Sommers
The Mummy Returns|2001|433|98|Adventure|Stephen Sommers
The Negotiator|1998|49|50|Action|F. Gary Gray
The Ninth Gate|2000|58|38|Thriller|Roman Polanski
The Notebook|2004|102|30|Drama|Nick Cassavetes
The Number 23|2007|77|32|Thriller|Joel Schumacher
The Others|2001|210|17|Horror|
The Passion of the Christ|2004|612|25|Drama|Mel Gibson
The Patriot|2000|215|110|Drama|Roland Emmerich
The Perfect Storm|2000|329|120|Drama|Wolfgang Petersen
The Pianist|2002|120|35|Drama|Roman Polanski
The Prestige|2006|108|40|Thriller|Christopher Nolan
The Punisher|2004|55|33|Action|
The Pursuit of Happyness|2006|306|55|Drama|Gabriele Muccino
The Reader|2008|106|33|Drama|Stephen Daldry
The Rock|1996|336|75|Action|Michael Bay
The Royal Tenenbaums|2001|71|28|Black Comedy|Wes Anderson
The School of Rock|2003|131|20|Comedy|Richard Linklater
The Shining|1980|44|19|Horror|Stanley Kubrick
The Silence of the Lambs|1991|276|20|Thriller|Jonathan Demme
The Simpsons Movie|2007|527|72|Comedy|David Silverman
The Sixth Sense|1999|673|40|Thriller|M. Night Shyamalan
The Sting|1973|160|5.5||George Roy Hill
The Terminal|2004|219|75|Drama|Steven Spielberg
The Terminator|1984|78|6.4|Action|James Cameron
The Transporter|2002|44|21|Action|Corey Yuen
The Transporter 2|2005|85|32|Action|Louis Leterrier
The Truman Show|1998|248|60|Drama|Peter Weir
The Village|2004|260|72|Thriller|M. Night Shyamalan
The Virgin Suicides|2000|4.9|6|Black Comedy|Sofia Coppola
The Wolf of Wall Street|2013|407|100|Comedy|Martin Scorsese
The World is Not Enough|1999|362|135|Action|Michael Apted
The Wrestler|2008|43|6|Drama|Darren Aronofsky
There's Something About Mary|1998|360|22|Romantic Comedy|Bobby Farrelly
Three Kings|1999|108|48|Action|David O. Russell
Titanic|1997|1843|200|Thriller|James Cameron
Tomorrow Never Dies|1997|340|110|Action|Roger Spottiswoode
Top Gun|1986|354|15|Action|Tony Scott
Top Gun: Maverick|2022|1489|170|Action|Joseph Kosinski
Total Recall|1990|261|65|Action|Paul Verhoeven
Toy Story|1995|362|30|Adventure|John Lasseter
Toy Story 2|1999|485|90|Adventure|John Lasseter
Toy Story 3|2010|1067|200|Adventure|
Traffic|2000|208|48|Drama|Steven Soderbergh
Training Day|2001|105|45|Drama|Antoine Fuqua
Trainspotting|1996|24|3.1|Drama|Danny Boyle
Transformers|2007|708|151|Action|Michael Bay
Transformers: Revenge of the Fallen|2009|836|210|Action|Michael Bay
Tropic Thunder|2008|188|90|Comedy|Ben Stiller
Troy|2004|497|150|Action|Wolfgang Petersen
True Lies|1994|365|100|Action|James Cameron
True Romance|1993|12|12|Thriller|Tony Scott
Twelve Monkeys|1995|169|29|Drama|Terry Gilliam
Twister|1996|496|88|Action|Jan De Bont
Unbreakable|2000|248|73|Thriller|M. Night Shyamalan
Underworld|2003|96|22|Action|Len Wiseman
Underworld: Evolution|2006|111|45|Action|Len Wiseman
United 93|2006|76|18|Drama|Paul Greengrass
Up|2009|731|175|Adventure|Pete Docter
V for Vendetta|2006|133|50|Action|James McTeigue
Valkyrie|2008|199|75|Thriller|Bryan Singer
Van Helsing|2004|300|170|Action|Stephen Sommers
Vanilla Sky|2001|203|70|Thriller|Cameron Crowe
Vicky Cristina Barcelona|2008|77|16|Comedy|Woody Allen
Walk the Line|2005|184|29|Drama|James Mangold
WALL-E|2008|533|180|Comedy|Andrew Stanton
Watchmen|2009|184|138|Action|Zack Snyder
Waterworld|1995|264|175|Action|Kevin Reynolds
What Lies Beneath|2000|289|90|Thriller|Robert Zemeckis
What Women Want|2000|372|65|Romantic Comedy|Nancy Meyers
What's Eating Gilbert Grape|1993|9.2|11|Drama|Lasse Hallstrom
Who Framed Roger Rabbit|1988|352|70|Comedy|Robert Zemeckis
Wild Wild West|1999|222|175|Adventure|Barry Sonnenfeld
Willy Wonka & the Chocolate Factory|1971|4|3||
Wonder Woman|2017|822|149|Action|Patty Jenkins
X-Men|2000|335|75|Action|Bryan Singer
X-Men Origins: Wolverine|2009|375|150|Action|Gavin Hood
X-Men: The Last Stand|2006|459|150|Action|Brett Ratner
X2: X-Men United|2003|408|125|Action|Bryan Singer
xXx|2002|267|70|Action|Rob Cohen
Yes Man|2008|226|50|Comedy|Peyton Reed
You've Got Mail|1998|251|65|Drama|Nora Ephron
Young Frankenstein|1974|86|2.8||Mel Brooks
Zack and Miri Make a Porno|2008|37|24|Comedy|Kevin Smith
Zombieland|2009|99|24|Comedy|Ruben Fleischer
Zoolander|2001|61|28|Comedy|Ben Stiller`.split('\n').map(l=>{const [t,y,g,b,k,d]=l.split('|');return {t,y:+y,g:+g,b:+b,k,d};});
Object.assign(exports,{FILMS});
