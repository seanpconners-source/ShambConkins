// WHO WANTS TO BE A MILLIONAIRE question bank (Regis era, 15 rungs). One block per rung, one question per line:
//   question | RIGHT answer | wrong | wrong | wrong
// The game shuffles the four answers. Rungs 1-4 are the show's jokey gimmes, 5 is "easy if you're awake", the climb gets
// real from 6, and 11-15 are the hard ones. Ids are a hash of the question text, so lines can be moved or added anywhere
// (never edit a question's wording just to fix a typo in an answer: the id stays with the question text).
// Fastest Finger First: prompt | four items IN THE RIGHT ORDER (the game shuffles them).
// Facts checked when written (Dec 2026). Add more by appending lines; tests/wm-questions.mjs checks the format.
const RUNGS=String.raw`
## 1 $100
Which of these is something you'd put on a hot dog? | Mustard | Custard | Mascara | Mortar
Complete the saying: "An apple a day keeps the ___ away." | doctor | dentist | dog walker | landlord
What do bees make? | Honey | Butter | Cheese | Jam
Which of these animals says "moo"? | Cow | Cat | Crow | Clam
Which of these is a popular breakfast food? | Pancakes | Pan pipes | Pantyhose | Panthers
Complete the nursery rhyme: "Twinkle, twinkle, little ___." | star | car | bar | jar
What color is a ripe banana? | Yellow | Blue | Purple | Plaid
Which of these do you wear on your feet? | Sneakers | Snorkels | Snickers | Snapdragons
If you're feeling "under the weather," how are you feeling? | Sick | Rich | Wet | Short
In the old drinking song, how many bottles of beer are on the wall at the start? | 99 | 12 | 3 | 1,000
Which of these would you use to eat soup? | Spoon | Shoehorn | Stapler | Tweezers
What does a thermometer measure? | Temperature | Weight | Height | Loudness
Which of these is NOT a vegetable? | Cupcake | Carrot | Celery | Cabbage
In the song, Frosty the Snowman's two eyes are made out of what? | Coal | Grapes | Marbles | Buttons
What do you call a baby cat? | Kitten | Puppy | Calf | Gosling
Which of these is a famous cartoon mouse? | Mickey | Garfield | Snoopy | Scooby-Doo
What would you most likely find in a piggy bank? | Coins | Bacon | Pickles | Socks
Complete this wake-up call: "Rise and ___!" | shine | shout | shimmy | shampoo
Which of these keeps you dry in the rain? | Umbrella | Umpire | Ukulele | Underwear
How many legs does a spider have? | Eight | Six | Four | Ten
Which of these is a body of water? | Lake | Lace | Lark | Lamp
Mr. Potato Head is a toy made to look like what? | A potato | A tomato | A pumpkin | A pear
What do you blow out on a birthday cake? | Candles | Balloons | Noses | Fuses
Which of these is a shape? | Triangle | Trampoline | Trombone | Tricycle
What does Santa Claus famously say? | Ho ho ho | Ha ha ha | Hee hee hee | Hm hm hm
What do you do with a basketball as you run down the court? | Dribble | Drizzle | Dabble | Doodle
In the fairy tale, the Three Little Pigs are chased by a big bad what? | Wolf | Bear | Fox | Goat
Which room of a house usually has a bathtub? | Bathroom | Kitchen | Garage | Attic
Which of these is a popular pizza topping? | Pepperoni | Popsicles | Paperclips | Pinecones
Which of these animals has a trunk? | Elephant | Giraffe | Zebra | Hippo
What do you have when you can't stop going "hic"? | Hiccups | Sneezes | Burps | Yawns
If something is "a piece of cake," it is... | Easy | Expensive | Hidden | Broken
Kermit, from "The Muppets," is a famous what? | Frog | Dog | Hog | Log
What do you put on an envelope before you mail it? | A stamp | A stampede | Stamina | A stalactite
Which of these is a fruit? | Grape | Grate | Great | Grout
What do you call the frozen treat on a stick that melts in the summer? | Popsicle | Pop quiz | Pop-up ad | Pop Tart
Which of these goes "quack"? | Duck | Dog | Deer | Dolphin
What do you call a house made of snow blocks? | Igloo | Teepee | Treehouse | Bungalow

## 2 $200
What do you call a group of musicians who play together? | A band | A bundle | A bunch | A bend
Which holiday is known for trick-or-treating? | Halloween | Thanksgiving | Easter | Groundhog Day
What is frozen water called? | Ice | Steam | Fog | Dew
Which of these is a color on a traffic light? | Green | Purple | Blue | Pink
How many days are in a week? | Seven | Five | Ten | Twelve
Which of these animals is famous for being slow? | Snail | Cheetah | Hare | Falcon
What is the opposite of "up"? | Down | Out | Over | In
Popeye the Sailor Man gets his strength from eating what? | Spinach | Broccoli | Kale | Carrots
Which of these is a card game? | Go Fish | Go-Kart | Go Team | Go West
What sound does a dog make? | Woof | Meow | Oink | Quack
What is the main ingredient in guacamole? | Avocado | Banana | Cucumber | Peas
Cookie Monster lives on which TV street? | Sesame Street | Wall Street | Elm Street | Jump Street
Which of these is a musical instrument? | Tuba | Tuna | Tulip | Tube sock
In the fairy tale, who let down her long hair from a tower? | Rapunzel | Cinderella | Snow White | Goldilocks
Which of these is a winter sport? | Skiing | Surfing | Sunbathing | Softball
What do you call a doctor for animals? | Veterinarian | Pediatrician | Dentist | Pharmacist
What's the first name of the famous McDonald's clown? | Ronald | Donald | Reginald | Gerald
Which part of your body do you use to smell? | Nose | Knees | Elbows | Ears
What color do you get when you mix blue and yellow? | Green | Orange | Purple | Brown
Which of these is a breed of dog? | Poodle | Puddle | Noodle | Strudel
Where does a baker bake bread? | In an oven | In a freezer | In a bathtub | In a glovebox
Which of these is a kind of shoe? | Loafer | Lobster | Ladder | Lantern
How many wheels does a tricycle have? | Three | Two | Four | Six
Who lives in a pineapple under the sea? | SpongeBob SquarePants | Patrick Star | Squidward | Mr. Krabs
Which of these do you use to dig a hole? | Shovel | Shuffle | Shingle | Shelf
Complete the saying: "Don't count your chickens before they ___." | hatch | dance | vote | sneeze
Which of these is a country? | Canada | Chicago | California | Cleveland
In "Star Wars," what color is Yoda? | Green | Blue | Red | Purple
Which of these is used to tell time? | Clock | Clog | Cloak | Clam
What's the name of Fred Flintstone's wife? | Wilma | Betty | Pebbles | Thelma
Which of these animals is famous for changing its color? | Chameleon | Camel | Cockatoo | Cod
What do you call a short sleep in the afternoon? | A nap | A snack | A lap | A map
Which chess piece looks like a little castle tower? | Rook | Knight | Bishop | Pawn
What do you call the yellow part of an egg? | Yolk | Yoke | Yodel | Yak
On a farm, which animal gives us wool? | Sheep | Pig | Chicken | Goat
What do you call a person who flies an airplane? | Pilot | Pirate | Plumber | Pitcher

## 3 $300
What is the largest ocean on Earth? | Pacific | Atlantic | Indian | Arctic
How many sides does a hexagon have? | Six | Five | Seven | Eight
Which planet is known as the Red Planet? | Mars | Venus | Jupiter | Neptune
Who was the first President of the United States? | George Washington | Abraham Lincoln | Thomas Jefferson | John Adams
What is the capital of France? | Paris | Lyon | Marseille | Nice
Which of these is an Italian dish made of long noodles? | Spaghetti | Sushi | Tacos | Falafel
Which gas do people need to breathe in to live? | Oxygen | Helium | Neon | Carbon monoxide
In "The Wizard of Oz," what is the name of Dorothy's dog? | Toto | Rover | Spot | Benji
Which of these animals is the largest? | Blue whale | Elephant | Giraffe | Hippopotamus
How many minutes are in an hour? | Sixty | Thirty | One hundred | Twenty-four
What do you call a word that means the opposite of another word? | Antonym | Synonym | Homonym | Acronym
The Statue of Liberty stands in which U.S. city's harbor? | New York | Boston | Philadelphia | Baltimore
Which fast-food chain is famous for the Whopper? | Burger King | McDonald's | Wendy's | Arby's
What is the name of Mickey Mouse's pet dog? | Pluto | Goofy | Max | Butch
Which direction does a compass needle point? | North | South | East | West
Which of these is a citrus fruit? | Lemon | Apple | Grape | Cherry
Which superhero is known as the "Man of Steel"? | Superman | Batman | Spider-Man | Aquaman
Which instrument has 88 keys? | Piano | Guitar | Violin | Drum
How many players does one baseball team have on the field on defense? | Nine | Eleven | Five | Seven
At sea level, water boils at how many degrees Fahrenheit? | 212 | 100 | 32 | 180
Which of these is a kind of tree? | Oak | Oat | Oath | Oar
Who wrote "Romeo and Juliet"? | William Shakespeare | Charles Dickens | Mark Twain | Jane Austen
Which country is famous for maple syrup and hockey? | Canada | Mexico | Brazil | Egypt
In "Toy Story," what is the cowboy's name? | Woody | Buzz | Rex | Hamm
What shape is a stop sign? | Octagon | Circle | Triangle | Square
Which animal is called the "King of the Jungle"? | Lion | Tiger | Gorilla | Elephant
The Grinch famously hated which holiday? | Christmas | Halloween | Thanksgiving | Valentine's Day
How many letters are in the English alphabet? | 26 | 24 | 28 | 30
Which of these famous paintings is by Leonardo da Vinci? | Mona Lisa | The Scream | The Starry Night | American Gothic
Which of these sea creatures has eight arms? | Octopus | Starfish | Seahorse | Lobster
What do you call a scientist who studies dinosaur fossils? | Paleontologist | Archaeologist | Astronomer | Botanist
Which month has Valentine's Day in it? | February | March | January | April
What does the "B" in "NBA" stand for? | Basketball | Baseball | Bowling | Badminton
In "Scooby-Doo," what is the name of the gang's van? | The Mystery Machine | The Ghost Wagon | The Groovy Bus | The Snack Shack
Which of these is a type of cheese? | Cheddar | Chowder | Cheddarville | Chutney

## 4 $500
Which ocean lies between the United States and Europe? | Atlantic | Pacific | Indian | Southern
What is the hardest natural substance? | Diamond | Gold | Iron | Granite
Which bird is the national symbol of the United States? | Bald eagle | Turkey | Robin | Pelican
Who painted the ceiling of the Sistine Chapel? | Michelangelo | Pablo Picasso | Vincent van Gogh | Rembrandt
What is the largest planet in our solar system? | Jupiter | Saturn | Earth | Uranus
In which sport can the score be "love"? | Tennis | Golf | Bowling | Hockey
What is the largest country in the world by area? | Russia | Canada | China | United States
What is the main language spoken in Brazil? | Portuguese | Spanish | French | Italian
Which Beatle played the drums? | Ringo Starr | Paul McCartney | John Lennon | George Harrison
Which of these is a mammal? | Dolphin | Shark | Tuna | Octopus
Which U.S. state is nicknamed the Sunshine State? | Florida | California | Arizona | Hawaii
Which TV family lives at 742 Evergreen Terrace? | The Simpsons | The Griffins | The Bundys | The Flintstones
What is a baby kangaroo called? | Joey | Kid | Pup | Cub
How many strings does a standard guitar have? | Six | Four | Five | Eight
What is the freezing point of water in degrees Celsius? | 0 | 32 | 10 | -10
Which famous ship sank in 1912 after hitting an iceberg? | Titanic | Lusitania | Mayflower | Bismarck
What is the capital of Japan? | Tokyo | Kyoto | Osaka | Beijing
In "Peter Pan," what is the name of the fairy? | Tinker Bell | The Fairy Godmother | Navi | Flora
Which organ pumps blood around your body? | Heart | Liver | Lungs | Kidneys
What is the name of Batman's butler? | Alfred | Jarvis | Jeeves | Cadbury
What is 7 times 8? | 56 | 54 | 64 | 48
Which country gave the Statue of Liberty to the United States? | France | England | Spain | Italy
In the 1993 movie, what is the dinosaur theme park called? | Jurassic Park | Dino World | Prehistoric Planet | Fossil Land
Which planet is most famous for its rings? | Saturn | Mars | Mercury | Venus
Which "Friends" character is a paleontologist? | Ross | Chandler | Joey | Monica
What do you call an animal that eats only plants? | Herbivore | Carnivore | Omnivore | Insectivore
What is the longest river in South America? | Amazon | Nile | Mississippi | Danube
Mario's brother in the video games is named what? | Luigi | Wario | Toad | Yoshi
What does a seismograph measure? | Earthquakes | Rainfall | Wind speed | Tides
What is the name of the school of witchcraft in "Harry Potter"? | Hogwarts | Narnia | Rivendell | Neverland
In which U.S. state is the Grand Canyon? | Arizona | Nevada | Utah | Colorado
Which of these is the opposite of "ancient"? | Modern | Antique | Rusty | Historic
What do pandas mostly eat? | Bamboo | Fish | Berries | Grass
What kind of creature is Nemo in "Finding Nemo"? | A clownfish | A goldfish | A pufferfish | A blue tang

## 5 $1,000
Which element has the chemical symbol "O"? | Oxygen | Gold | Silver | Zinc
In which country are the Great Pyramids of Giza? | Egypt | Mexico | Peru | Greece
Who wrote "The Adventures of Tom Sawyer"? | Mark Twain | Herman Melville | Edgar Allan Poe | Jack London
What is the square root of 81? | 9 | 8 | 7 | 18
Whose portrait is on the U.S. one-dollar bill? | George Washington | Abraham Lincoln | Benjamin Franklin | Andrew Jackson
What is the capital of Italy? | Rome | Milan | Venice | Florence
How many players from one team are on a basketball court at once? | Five | Six | Seven | Four
Which vegetable is used to make sauerkraut? | Cabbage | Cucumber | Lettuce | Spinach
What is the fastest land animal? | Cheetah | Lion | Horse | Greyhound
Which famous rock band came from Liverpool? | The Beatles | The Doors | The Eagles | Nirvana
What is the largest desert in Africa? | Sahara | Gobi | Kalahari | Mojave
In "Seinfeld," what is Kramer's first name? | Cosmo | Jerry | Newman | Kenny
Who was the 16th President of the United States? | Abraham Lincoln | Ulysses S. Grant | Andrew Johnson | James Buchanan
What is the currency of Japan? | Yen | Won | Yuan | Ringgit
Which superhero's secret identity is Peter Parker? | Spider-Man | Iron Man | Daredevil | The Flash
What is the smallest planet in our solar system? | Mercury | Mars | Venus | Earth
Which European country is shaped like a boot? | Italy | Greece | Spain | Portugal
In "Toy Story 2," what is the name of Woody's horse? | Bullseye | Trigger | Silver | Seabiscuit
What do bees collect from flowers to make honey? | Nectar | Sap | Dew | Seeds
Which of these is NOT one of the Great Lakes? | Lake Tahoe | Lake Erie | Lake Huron | Lake Michigan
What is the main ingredient in hummus? | Chickpeas | Lentils | Black beans | Potatoes
Who sang "Thriller"? | Michael Jackson | Prince | Lionel Richie | Stevie Wonder
Which sport is played at Wimbledon? | Tennis | Golf | Cricket | Polo
What is the tallest animal in the world? | Giraffe | Elephant | Ostrich | Moose
What does "www" stand for in a web address? | World Wide Web | Wide World Wire | Web Wide World | World Web Window
Which famous detective was created by Arthur Conan Doyle? | Sherlock Holmes | Hercule Poirot | Philip Marlowe | Sam Spade
In Monopoly, what color are Park Place and Boardwalk? | Dark blue | Green | Red | Yellow
What do you call a baby goat? | Kid | Lamb | Calf | Foal
In "The Office," which paper company does Michael Scott work for? | Dunder Mifflin | Vance Refrigeration | Staples | Initech
A group of crows is called a what? | Murder | Pride | School | Gaggle
Which civilization built Machu Picchu? | The Inca | The Aztecs | The Maya | The Olmecs
Who was the original host of the American version of this very show? | Regis Philbin | Bob Barker | Alex Trebek | Pat Sajak
What is the largest mammal that lives on land? | African elephant | Hippopotamus | Rhinoceros | Polar bear

## 6 $2,000
What is the chemical symbol for gold? | Au | Ag | Go | Gd
Which city hosted the 2008 Summer Olympics? | Beijing | Athens | London | Rio de Janeiro
Who painted "The Starry Night"? | Vincent van Gogh | Claude Monet | Pablo Picasso | Salvador Dalí
What is the longest bone in the human body? | Femur | Tibia | Humerus | Fibula
In which year did World War II end? | 1945 | 1944 | 1939 | 1950
What is the capital of Australia? | Canberra | Sydney | Melbourne | Perth
Who was the first person to walk on the Moon? | Neil Armstrong | Buzz Aldrin | John Glenn | Yuri Gagarin
What is the largest organ of the human body? | Skin | Liver | Brain | Heart
In "Back to the Future," what car is turned into a time machine? | DeLorean | Mustang | Corvette | Trans Am
How many bones are in the adult human body? | 206 | 196 | 212 | 230
Which planet spins tipped over on its side? | Uranus | Neptune | Saturn | Venus
What is the name of the kingdom in Disney's "Frozen"? | Arendelle | Corona | Agrabah | Atlantica
Which Shakespeare play has the line "To be, or not to be"? | Hamlet | Macbeth | Othello | King Lear
Which of these countries is NOT in Scandinavia? | Germany | Norway | Sweden | Denmark
What does a philatelist collect? | Stamps | Coins | Butterflies | Matchbooks
In "The Godfather," what is the family's last name? | Corleone | Soprano | Gambino | Montana
Which metal is a liquid at room temperature? | Mercury | Lead | Tin | Aluminum
How many hearts does an octopus have? | Three | One | Two | Eight
What color is an airplane's "black box" flight recorder, usually? | Bright orange | Black | Yellow | Silver
Which U.S. state has the most people? | California | Texas | Florida | New York
In which year did the Berlin Wall fall? | 1989 | 1991 | 1987 | 1993
Who composed the "Moonlight Sonata"? | Ludwig van Beethoven | Wolfgang Amadeus Mozart | Johann Sebastian Bach | Frédéric Chopin
What is the smallest prime number? | 2 | 1 | 3 | 0
Which "Star Wars" character shouts "It's a trap!"? | Admiral Ackbar | Han Solo | Lando Calrissian | Obi-Wan Kenobi
Which band recorded "Smells Like Teen Spirit"? | Nirvana | Pearl Jam | Soundgarden | Green Day
In which city is the Golden Gate Bridge? | San Francisco | Los Angeles | Seattle | San Diego
Who directed the 1975 movie "Jaws"? | Steven Spielberg | George Lucas | Martin Scorsese | Francis Ford Coppola
What is the national animal of Scotland? | Unicorn | Lion | Stag | Golden eagle
How many time zones does the lower 48 United States have? | Four | Three | Five | Six
In "Breaking Bad," what alias does Walter White use? | Heisenberg | Einstein | Oppenheimer | Fermi
What was the name of Elvis Presley's Memphis mansion? | Graceland | Neverland | Monticello | Xanadu
Who played the killer cyborg in the 1984 film "The Terminator"? | Arnold Schwarzenegger | Sylvester Stallone | Dolph Lundgren | Jean-Claude Van Damme
In the "Rocky" movies, what city is Rocky Balboa from? | Philadelphia | Pittsburgh | Boston | Baltimore

## 7 $4,000
What is the capital of Canada? | Ottawa | Toronto | Montreal | Vancouver
Which element has the atomic number 1? | Hydrogen | Helium | Oxygen | Carbon
Who wrote the novel "1984"? | George Orwell | Aldous Huxley | Ray Bradbury | H.G. Wells
What was Walt Disney's first full-length animated feature film? | Snow White and the Seven Dwarfs | Pinocchio | Fantasia | Bambi
Which language has the most native speakers in the world? | Mandarin Chinese | English | Spanish | Hindi
Who painted "The Persistence of Memory," the one with the melting clocks? | Salvador Dalí | René Magritte | Joan Miró | Pablo Picasso
What is the name of the coffee house in "Friends"? | Central Perk | Monk's Café | The Max | Luke's Diner
How many squares are on a chessboard? | 64 | 81 | 100 | 49
What is the hottest planet in our solar system? | Venus | Mercury | Mars | Jupiter
Who was the Greek god of the sea? | Poseidon | Zeus | Hades | Apollo
Which country produces the most coffee in the world? | Brazil | Colombia | Vietnam | Ethiopia
Which blood type is known as the "universal donor"? | O negative | AB positive | A negative | B positive
What was the name of the first artificial satellite, launched in 1957? | Sputnik | Explorer | Vostok | Apollo
Who played Captain Jack Sparrow in "Pirates of the Caribbean"? | Johnny Depp | Orlando Bloom | Brad Pitt | Keanu Reeves
What is the capital of Spain? | Madrid | Barcelona | Seville | Lisbon
How many Infinity Stones are there in the Marvel movies? | Six | Five | Seven | Nine
Which scientist came up with the theory of relativity? | Albert Einstein | Isaac Newton | Niels Bohr | Stephen Hawking
In bowling, what is it called when you knock all ten pins down with your first ball? | A strike | A spare | A turkey | A split
What is the largest kind of shark? | Whale shark | Great white shark | Hammerhead | Tiger shark
Which car company makes the Mustang? | Ford | Chevrolet | Dodge | Pontiac
In "The Simpsons," what is the name of the bar Homer goes to? | Moe's Tavern | Paddy's Pub | Cheers | MacLaren's
Including the goalie, how many players does a hockey team have on the ice? | Six | Five | Seven | Eleven
Which band released the album "Paranoid" in 1970? | Black Sabbath | Led Zeppelin | Deep Purple | The Who
What is the Roman numeral for 50? | L | C | D | X
In "The Wizard of Oz," what does the Tin Man want? | A heart | A brain | Courage | To go home
What does a sommelier know a lot about? | Wine | Cheese | Perfume | Cigars
In which ocean is the Bermuda Triangle? | Atlantic | Pacific | Indian | Arctic
Who is the hero of "The Legend of Zelda" games? | Link | Zelda | Ganon | Epona
Which Prince album and movie came out in 1984? | Purple Rain | Raspberry Beret | 1999 | Sign o' the Times
Who was the lead singer of Queen? | Freddie Mercury | Brian May | Roger Taylor | John Deacon
In "Seinfeld," what does Elaine do when she dances? | The "little kicks" | The moonwalk | The robot | The worm

## 8 $8,000
What is the capital of Turkey? | Ankara | Istanbul | Izmir | Antalya
Which planet has a day that is longer than its year? | Venus | Mercury | Mars | Neptune
Who was the first woman to fly solo across the Atlantic Ocean? | Amelia Earhart | Bessie Coleman | Harriet Quimby | Sally Ride
What is the most common gas in Earth's atmosphere? | Nitrogen | Oxygen | Carbon dioxide | Argon
In which year did humans first land on the Moon? | 1969 | 1967 | 1971 | 1965
What is the largest moon of Saturn? | Titan | Europa | Ganymede | Io
What is the official language of Egypt? | Arabic | French | English | Turkish
Who wrote "Pride and Prejudice"? | Jane Austen | Charlotte Brontë | Emily Dickinson | Virginia Woolf
What is the second-tallest mountain on Earth? | K2 | Kangchenjunga | Lhotse | Mont Blanc
Which was the last state to join the United States? | Hawaii | Alaska | Arizona | New Mexico
What is the name of Han Solo's ship? | Millennium Falcon | Slave I | X-Wing | Ghost
Who composed "The Four Seasons"? | Antonio Vivaldi | Johann Sebastian Bach | Joseph Haydn | George Frideric Handel
What is the currency of the United Kingdom? | Pound sterling | Euro | Franc | Krona
In which part of the human body is the smallest bone? | The ear | The toe | The nose | The finger
Which Southeast Asian fruit is famous for its terrible smell? | Durian | Jackfruit | Mango | Lychee
What was the name of the ship Charles Darwin sailed on? | HMS Beagle | HMS Bounty | HMS Victory | HMS Endeavour
Which singer was crowned the "Queen of Soul"? | Aretha Franklin | Diana Ross | Whitney Houston | Tina Turner
How many Super Bowls did Tom Brady win? | Seven | Five | Six | Eight
Who wrote "A Brief History of Time"? | Stephen Hawking | Carl Sagan | Richard Feynman | Neil deGrasse Tyson
What is miso, the Japanese soup paste, mainly made from? | Soybeans | Seaweed | Tuna | Mushrooms
Which TV show is about the Bluth family? | Arrested Development | Schitt's Creek | Modern Family | The Middle
What is the largest organ inside the human body? | Liver | Heart | Stomach | Pancreas
Who was the British prime minister for most of World War II? | Winston Churchill | Neville Chamberlain | Clement Attlee | Anthony Eden
Which band did Eric Clapton form with Jack Bruce and Ginger Baker in 1966? | Cream | The Yardbirds | Blind Faith | Derek and the Dominos
Which Greek letter stands for the ratio of a circle's circumference to its diameter? | Pi | Sigma | Delta | Omega
In which country were the ancient Olympic Games held? | Greece | Italy | Egypt | Turkey
What is the tallest building in the world, finished in 2010? | Burj Khalifa | Shanghai Tower | Taipei 101 | Petronas Towers
Which company created Sonic the Hedgehog? | Sega | Nintendo | Atari | Capcom
What does the "M" in "MRI" stand for? | Magnetic | Medical | Micro | Molecular
Which organ makes insulin? | Pancreas | Liver | Kidney | Spleen
Which "Toy Story" character says "To infinity and beyond!"? | Buzz Lightyear | Woody | Rex | Mr. Potato Head

## 9 $16,000
What is the capital of New Zealand? | Wellington | Auckland | Christchurch | Queenstown
Which element has the chemical symbol "K"? | Potassium | Krypton | Calcium | Phosphorus
In which year was the Battle of Hastings? | 1066 | 1215 | 1415 | 966
Who wrote the opera "The Magic Flute"? | Wolfgang Amadeus Mozart | Giuseppe Verdi | Richard Wagner | Giacomo Puccini
Which planet has the Great Red Spot? | Jupiter | Mars | Saturn | Neptune
Who was the U.S. president during the Cuban Missile Crisis? | John F. Kennedy | Dwight D. Eisenhower | Lyndon B. Johnson | Richard Nixon
What is the longest-running scripted prime-time show in American TV history? | The Simpsons | Law & Order | Gunsmoke | Grey's Anatomy
Who discovered penicillin in 1928? | Alexander Fleming | Louis Pasteur | Marie Curie | Joseph Lister
What is the largest lake in Africa? | Lake Victoria | Lake Tanganyika | Lake Malawi | Lake Chad
What does the Latin phrase "carpe diem" mean? | Seize the day | Love conquers all | I came, I saw, I conquered | Let the buyer beware
On which island was Napoleon Bonaparte born? | Corsica | Elba | Sardinia | Sicily
What is a Bactrian camel known for? | Two humps | One hump | No humps | Stripes
Which planet was found in 1846 after mathematicians predicted where it would be? | Neptune | Uranus | Pluto | Saturn
Who sculpted "The Thinker"? | Auguste Rodin | Michelangelo | Donatello | Gian Lorenzo Bernini
In which year did the first iPhone go on sale? | 2007 | 2005 | 2008 | 2010
Which Roman emperor is said to have "fiddled while Rome burned"? | Nero | Caligula | Augustus | Hadrian
What is the unit of electrical resistance? | Ohm | Volt | Ampere | Watt
Which film has the line "Nobody puts Baby in a corner"? | Dirty Dancing | Footloose | Flashdance | Grease
Which country has three capital cities? | South Africa | Australia | Brazil | Egypt
In "It's Always Sunny in Philadelphia," what is the gang's bar called? | Paddy's Pub | Moe's | MacLaren's | The Drunken Clam
What is the nearest large spiral galaxy to our Milky Way? | Andromeda | Whirlpool | Sombrero | Pinwheel
On the cover of which Beatles album do they walk across a zebra crossing? | Abbey Road | Let It Be | Revolver | Help!
Which bird can fly backwards? | Hummingbird | Swallow | Kingfisher | Sparrow
In "Seinfeld," who is Jerry's mailman nemesis? | Newman | Puddy | Bania | Crazy Joe Davola
In 1922, Howard Carter found the nearly untouched tomb of which pharaoh? | Tutankhamun | Ramesses II | Khufu | Cleopatra
Which writer created the detective Hercule Poirot? | Agatha Christie | Dorothy L. Sayers | Arthur Conan Doyle | P.D. James
What is a word that reads the same backward and forward called? | Palindrome | Anagram | Acronym | Oxymoron
In "The Terminator," what is the name of the company that built Skynet? | Cyberdyne Systems | Weyland-Yutani | Tyrell Corporation | Omni Consumer Products

## 10 $32,000
What is the capital of Brazil? | Brasília | Rio de Janeiro | São Paulo | Salvador
Who was the first person to reach the South Pole? | Roald Amundsen | Robert Falcon Scott | Ernest Shackleton | Richard Byrd
In which year did the American Civil War begin? | 1861 | 1859 | 1865 | 1850
Who painted "The Garden of Earthly Delights"? | Hieronymus Bosch | Pieter Bruegel the Elder | Jan van Eyck | Albrecht Dürer
What is the deepest known point in the ocean called? | Challenger Deep | Milwaukee Deep | Kermadec Deep | Java Deep
In which country is the ancient city of Petra? | Jordan | Egypt | Syria | Lebanon
Who wrote "One Hundred Years of Solitude"? | Gabriel García Márquez | Jorge Luis Borges | Pablo Neruda | Isabel Allende
Roughly how fast does light travel in a vacuum? | 300,000 km per second | 30,000 km per second | 3,000,000 km per second | 3,000 km per second
Which Apollo mission radioed "Houston, we've had a problem"? | Apollo 13 | Apollo 11 | Apollo 8 | Apollo 1
Which country grows the most cocoa in the world? | Ivory Coast | Ghana | Brazil | Ecuador
What does the "A" in NASA stand for first? | Aeronautics | American | Astronomy | Atmospheric
Which of these composers went deaf later in life? | Ludwig van Beethoven | Wolfgang Amadeus Mozart | Franz Schubert | Pyotr Tchaikovsky
What is the smallest country in the world? | Vatican City | Monaco | San Marino | Liechtenstein
In "The Lord of the Rings," what is Aragorn's reforged sword called? | Andúril | Sting | Glamdring | Orcrist
Which treaty ended World War I? | Treaty of Versailles | Treaty of Paris | Treaty of Ghent | Peace of Westphalia
Which planet has the shortest day? | Jupiter | Saturn | Earth | Mercury
In which year did MTV first go on the air? | 1981 | 1979 | 1984 | 1986
Which Greek philosopher tutored Alexander the Great? | Aristotle | Plato | Socrates | Pythagoras
What is the most common element in the universe? | Hydrogen | Helium | Oxygen | Carbon
Where is the Indianapolis 500 raced? | Indianapolis Motor Speedway | Daytona International Speedway | Talladega Superspeedway | Watkins Glen
What was the Nintendo Entertainment System called in Japan? | Famicom | Super Famicom | Game Boy | Virtual Boy
Which river flows through Baghdad? | Tigris | Euphrates | Jordan | Nile
In "Arrested Development," what does the Bluth family sell from a stand? | Frozen bananas | Hot dogs | Lemonade | Churros
Which planet's moon Io is the most volcanically active body in the solar system? | Jupiter | Saturn | Uranus | Neptune

## 11 $64,000
What is the capital of Kazakhstan? | Astana | Almaty | Tashkent | Bishkek
In which year was the Magna Carta sealed? | 1215 | 1066 | 1314 | 1492
Who painted "Girl with a Pearl Earring"? | Johannes Vermeer | Rembrandt | Frans Hals | Jan Steen
Triton, a moon that orbits backwards, belongs to which planet? | Neptune | Uranus | Saturn | Jupiter
Who wrote "The Canterbury Tales"? | Geoffrey Chaucer | John Milton | Edmund Spenser | Thomas Malory
What is the chemical formula for table salt? | NaCl | KCl | NaOH | CaCO3
Which country has the longest coastline in the world? | Canada | Russia | Indonesia | Australia
Who composed "The Rite of Spring"? | Igor Stravinsky | Sergei Rachmaninoff | Claude Debussy | Maurice Ravel
In which year did the Chernobyl disaster happen? | 1986 | 1979 | 1991 | 1984
What is the medical name for the kneecap? | Patella | Fibula | Scapula | Clavicle
Which president made the Louisiana Purchase? | Thomas Jefferson | James Madison | John Adams | James Monroe
What is the largest island in the world that isn't a continent? | Greenland | New Guinea | Borneo | Madagascar
What does a lepidopterist study? | Butterflies and moths | Spiders | Snakes | Fungi
Who directed "2001: A Space Odyssey"? | Stanley Kubrick | Ridley Scott | Andrei Tarkovsky | George Lucas
What is the currency of Switzerland? | Swiss franc | Euro | Swiss mark | Krone
Which of the Seven Wonders of the Ancient World stood in Alexandria? | The Lighthouse | The Colossus | The Hanging Gardens | The Temple of Artemis
How many symphonies did Beethoven finish? | Nine | Seven | Twelve | Five
Which band released "The Dark Side of the Moon" in 1973? | Pink Floyd | Yes | Genesis | The Who
What was the supercontinent that broke apart about 200 million years ago? | Pangaea | Laurasia | Rodinia | Atlantis
Which was the first country to give all women the right to vote in national elections? | New Zealand | Australia | Finland | United Kingdom
In "Twin Peaks," who turns out to have killed Laura Palmer? | Leland Palmer | Dale Cooper | Bobby Briggs | James Hurley
Who was the Greek goddess of victory? | Nike | Athena | Hera | Artemis
What is the hardest mineral after diamond on the Mohs scale? | Corundum | Topaz | Quartz | Feldspar

## 12 $125,000
What is the capital of Bhutan? | Thimphu | Kathmandu | Paro | Lhasa
Which scientist measured the charge of the electron with his oil-drop experiment? | Robert Millikan | J.J. Thomson | Ernest Rutherford | Niels Bohr
In "Moby-Dick," what is the name of Captain Ahab's ship? | Pequod | Rachel | Essex | Nautilus
What is the longest river that flows through only one country? | Yangtze | Mississippi | Volga | Yellow River
What is the atomic number of carbon? | 6 | 12 | 8 | 14
Who was the last Tsar of Russia? | Nicholas II | Alexander III | Peter III | Ivan VI
In which country did the game that became chess (chaturanga) begin? | India | Persia | China | Egypt
What was the name of the first mammal cloned from an adult cell? | Dolly | Molly | Polly | Daisy
Which painter is famous for his "Water Lilies" series? | Claude Monet | Édouard Manet | Pierre-Auguste Renoir | Edgar Degas
Phobos and Deimos are the moons of which planet? | Mars | Jupiter | Saturn | Neptune
How many players does a rugby union team have on the field? | Fifteen | Thirteen | Eleven | Twelve
Which U.S. state's motto is "Live Free or Die"? | New Hampshire | Vermont | Maine | Montana
In Stanley Kubrick's "The Shining," which hotel room number must Danny stay out of? | 237 | 217 | 1408 | 101
Which ocean current carries warm water from the Gulf of Mexico toward Europe? | Gulf Stream | Humboldt Current | Kuroshio Current | Canary Current
Who wrote "War and Peace"? | Leo Tolstoy | Fyodor Dostoevsky | Anton Chekhov | Ivan Turgenev
What is the largest moon in our solar system? | Ganymede | Titan | Callisto | Io
Which Roman god matches the Greek god Ares? | Mars | Mercury | Vulcan | Neptune
Which country won the first FIFA World Cup, in 1930? | Uruguay | Argentina | Brazil | Italy
What was Captain James Cook's ship on his first great voyage? | HMS Endeavour | HMS Beagle | HMS Resolution | HMS Bounty
In which arcade game did Mario first appear, as "Jumpman"? | Donkey Kong | Mario Bros. | Pac-Man | Popeye
Who composed "Rhapsody in Blue"? | George Gershwin | Aaron Copland | Leonard Bernstein | Cole Porter

## 13 $250,000
What is the capital of Burkina Faso? | Ouagadougou | Bamako | Niamey | Accra
Which element has the chemical symbol "W"? | Tungsten | Vanadium | Osmium | Iridium
Who was the first emperor of a unified China? | Qin Shi Huang | Kublai Khan | Sun Yat-sen | Liu Bang
In which year did Constantinople fall to the Ottoman Turks? | 1453 | 1492 | 1204 | 1517
What is the smallest bone in the human body? | Stapes | Incus | Malleus | Hyoid
Who composed the opera "Carmen"? | Georges Bizet | Giuseppe Verdi | Giacomo Puccini | Jules Massenet
What is the only spacecraft to have visited Uranus? | Voyager 2 | Voyager 1 | Pioneer 11 | Cassini
Which Dutchman was the first to see bacteria through a microscope? | Antonie van Leeuwenhoek | Christiaan Huygens | Hans Lippershey | Baruch Spinoza
In music, what does "pianissimo" mean? | Very softly | Very loudly | Very slowly | Very quickly
What is the driest non-polar desert on Earth? | Atacama | Sahara | Namib | Gobi
Who was the first woman to win a Nobel Prize? | Marie Curie | Mother Teresa | Jane Addams | Bertha von Suttner
In which year was the first Super Bowl played? | 1967 | 1966 | 1970 | 1969
Whose "Last Theorem" was finally proven in 1994? | Pierre de Fermat | Leonhard Euler | Carl Friedrich Gauss | Bernhard Riemann
Which band first recorded "Free Bird"? | Lynyrd Skynyrd | The Allman Brothers Band | ZZ Top | The Eagles
Who directed "Seven Samurai"? | Akira Kurosawa | Yasujirō Ozu | Hayao Miyazaki | Kenji Mizoguchi
Who scored 100 points in a single NBA game? | Wilt Chamberlain | Kobe Bryant | Michael Jordan | Kareem Abdul-Jabbar
What is the official name of the mountain once called Mount McKinley? | Denali | Rainier | Shasta | Whitney
Which planet has a moon named Miranda? | Uranus | Neptune | Saturn | Jupiter

## 14 $500,000
What is the capital of Mongolia? | Ulaanbaatar | Astana | Bishkek | Ashgabat
Which element has the atomic number 79? | Gold | Platinum | Silver | Mercury
Who was the Roman emperor when Jesus was born? | Augustus | Tiberius | Nero | Julius Caesar
Who composed the four-opera cycle "The Ring of the Nibelung"? | Richard Wagner | Gustav Mahler | Richard Strauss | Anton Bruckner
In which layer of the atmosphere does almost all weather happen? | Troposphere | Stratosphere | Mesosphere | Thermosphere
In which year did the Wright brothers make their first powered flight? | 1903 | 1899 | 1908 | 1912
Which country has the only national flag that isn't a rectangle? | Nepal | Bhutan | Qatar | Sri Lanka
Who wrote "The Divine Comedy"? | Dante Alighieri | Petrarch | Giovanni Boccaccio | Virgil
Which particle did scientists at CERN announce they had found in 2012? | Higgs boson | Top quark | Neutrino | Graviton
What was the first U.S. national park? | Yellowstone | Yosemite | Grand Canyon | Glacier
What was New York City called when it was a Dutch colony? | New Amsterdam | New Holland | Fort Orange | New Hanover
Who painted "Las Meninas"? | Diego Velázquez | Francisco Goya | El Greco | Bartolomé Murillo
In which city were the first modern Olympic Games held, in 1896? | Athens | Paris | London | Rome
In which country is the ancient city of Timbuktu? | Mali | Niger | Mauritania | Chad
Which was the first country to make Christianity its state religion? | Armenia | The Roman Empire | Ethiopia | Georgia

## 15 $1,000,000
Which of these U.S. presidents appeared on the TV show "Laugh-In"? | Richard Nixon | Lyndon Johnson | Gerald Ford | Jimmy Carter
Which element has the highest electronegativity? | Fluorine | Oxygen | Chlorine | Nitrogen
Who was the first person to sail alone all the way around the world? | Joshua Slocum | Francis Chichester | Robin Knox-Johnston | Ferdinand Magellan
What is the capital of Liechtenstein? | Vaduz | Schaan | Bern | Valletta
Which 1494 treaty split the newly found lands outside Europe between Spain and Portugal? | Treaty of Tordesillas | Treaty of Utrecht | Treaty of Zaragoza | Treaty of Madrid
Which is the only letter that doesn't appear in any U.S. state's name? | Q | Z | J | X
What is the name of the dot over a lowercase "i"? | Tittle | Jot | Serif | Kern
How many bones are in one human hand? | 27 | 19 | 32 | 21
Which famous scientist was offered the presidency of Israel in 1952? | Albert Einstein | Niels Bohr | J. Robert Oppenheimer | Enrico Fermi
What does a horologist study or make? | Clocks and watches | Maps | Bells | Horoscopes
What is the deepest lake in the world? | Lake Baikal | Lake Tanganyika | Caspian Sea | Crater Lake
Which mathematician first calculated the Earth's circumference, around 240 BC? | Eratosthenes | Euclid | Archimedes | Ptolemy
What is the only U.S. state capital with no McDonald's restaurant? | Montpelier | Juneau | Pierre | Augusta
Which planet's day is roughly 10 hours and 33 minutes long? | Saturn | Jupiter | Uranus | Neptune
`;
const FASTEST=String.raw`
Put these planets in order, starting closest to the Sun. | Mercury | Venus | Earth | Mars
Put these U.S. presidents in order, earliest first. | George Washington | Abraham Lincoln | Theodore Roosevelt | John F. Kennedy
Put these numbers in order, smallest first. | A dozen | A score | A gross | A thousand
Put these "Star Wars" movies in release order, earliest first. | A New Hope | The Empire Strikes Back | Return of the Jedi | The Phantom Menace
Put these animals in order of size, smallest first. | Mouse | Cat | Horse | Elephant
Put these meals in order, starting earliest in the day. | Breakfast | Lunch | Dinner | Midnight snack
Starting from January, put these months in calendar order. | February | May | August | November
Put these rainbow colors in order, starting next to red. | Orange | Yellow | Green | Blue
Put these events in order, earliest first. | Columbus reaches the Americas | The Declaration of Independence | The first Moon landing | The first iPhone
Put these U.S. coins in order of value, lowest first. | Penny | Nickel | Dime | Quarter
Put these Beatles albums in release order, earliest first. | Please Please Me | Rubber Soul | Sgt. Pepper's Lonely Hearts Club Band | Abbey Road
Put these words in alphabetical order. | Banana | Bandana | Banjo | Bank
Put these Great Lakes in order of size, largest first. | Superior | Huron | Michigan | Erie
Put these countries in order from north to south. | Canada | United States | Mexico | Brazil
Put these "Harry Potter" books in order. | The Sorcerer's Stone | The Chamber of Secrets | The Prisoner of Azkaban | The Goblet of Fire
Put these wedding anniversary gifts in order, earliest anniversary first. | Paper | Tin | Silver | Gold
Put these Nintendo consoles in order of their U.S. release, earliest first. | NES | Super Nintendo | Nintendo 64 | GameCube
Put these cities in order from west to east. | Los Angeles | Denver | Chicago | New York
Put these units in order, smallest first. | Inch | Foot | Yard | Mile
Put these sitcoms in order of their first episode, earliest first. | I Love Lucy | M*A*S*H | Cheers | Seinfeld
Put these in order of how many legs they have, fewest first. | Snake | Chicken | Dog | Spider
Put these inventions in order, earliest first. | Printing press | Telephone | Television | World Wide Web
Put these planets in order of size, largest first. | Jupiter | Saturn | Uranus | Neptune
Put these cartoon shows in order of their first episode, earliest first. | The Flintstones | Scooby-Doo, Where Are You! | The Simpsons | Family Guy
Put these Ohio cities in order from south to north. | Cincinnati | Dayton | Columbus | Cleveland
Put these "Rocky" villains in movie order, earliest first. | Apollo Creed | Clubber Lang | Ivan Drago | Tommy Gunn
Put these in order of when they happen in a baseball game, earliest first. | National anthem | First pitch | Seventh-inning stretch | Final out
Put these decades' toys in order of when they first came out, earliest first. | Slinky | Barbie | Rubik's Cube | Tamagotchi
`;
const {WM_OTDB}=require('src/data/millionaireOtdb.js');
const LADDER=[100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000];
const hash=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);};
const rows=text=>text.split('\n').map(l=>l.trim()).filter(l=>l&&!l.startsWith('#')).map(l=>l.split('|').map(x=>x.trim()));
// WM_QUESTIONS[rung] = [{id,q,answers:[right,w,w,w],correct:0,rung}]
const WM_QUESTIONS=Array.from({length:15},()=>[]);
{let r=-1;for(const line of RUNGS.split('\n')){const m=line.match(/^## (\d+)/);if(m){r=+m[1]-1;continue;}if(r<0)continue;const [row]=rows(line);if(!row)continue;
 const [q,...answers]=row;WM_QUESTIONS[r].push({id:'wm'+(r+1)+'-'+hash(q),q,answers,correct:0,rung:r});}}
// Borrowed OpenTDB questions (hand-rated): see millionaireOtdb.js.
for(const [r,q,...answers] of WM_OTDB)WM_QUESTIONS[r-1].push({id:'wo'+r+'-'+hash(q),q,answers,correct:0,rung:r-1,src:'otdb'});
// Fastest Finger: {id,q,order:[first..last]}
const WM_FASTEST=rows(FASTEST).map(([q,...order])=>({id:'ff-'+hash(q),q,order}));
// the order of a question's answers on A B C D: always the same for one question, because Regis reads them out (tools/millionaire/regis-questions.mjs)
function orderOf(q){const o=[0,1,2,3];let h=2166136261;for(const c of q.id)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;for(let i=3;i>0;i--){h=Math.imul(h^(h>>>13),1540483477)>>>0;const j=(h>>>7)%(i+1);[o[i],o[j]]=[o[j],o[i]];}return o;}
Object.assign(exports,{orderOf,WM_QUESTIONS,WM_FASTEST,WM_LADDER:LADDER});
