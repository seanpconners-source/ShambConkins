# Builds src/data/boxOffice.js from the movies table in the npm package vega-datasets (BSD-3-Clause; figures by The Numbers, up to 2010) + LATER below.
# python3 -I tools/data/box-office.py <movies.json>
import json,sys,re
d=json.load(open(sys.argv[1]));out={}
# rows whose numbers belong to another film or only cover one country, and titles as people say them
BAD={'Rocky Balboa','The Island','The Day the Earth Stood Still','Clash of the Titans','Gandhi, My Father','American History X','Hard Candy','Meet the Spartans','Epic Movie','King Kong','The Boondock Saints'}
FIX={'Cidade de Deus':'City of God','Das Leben der Anderen':'The Lives of Others','El Laberinto del Fauno':"Pan's Labyrinth",'Mononoke-hime':'Princess Mononoke','Goldeneye':'GoldenEye',"Dead Poets' Society":'Dead Poets Society','As Good as it Gets':'As Good as It Gets','I am Legend':'I Am Legend','ET: The Extra-Terrestrial':'E.T. the Extra-Terrestrial','Drag Me To Hell':'Drag Me to Hell','Thank You For Smoking':'Thank You for Smoking','Artificial Intelligence: AI':'A.I. Artificial Intelligence','Hellboy 2: The Golden Army':'Hellboy II: The Golden Army','Jurassic Park 3':'Jurassic Park III','Dumb & Dumber':'Dumb and Dumber','Who Framed Roger Rabbit?':'Who Framed Roger Rabbit','X2':'X2: X-Men United','Interview with the Vampire: The Vampire Chronicles':'Interview with the Vampire'}
YEAR={'Good Will Hunting':1997,'Dawn of the Dead':1978}
MONEY={'Toy Story 3':1067,'Inception':826,'Alice in Wonderland':1025,'Kick-Ass':96}
for x in d:
    g,b,v=x['Worldwide Gross'],x['Production Budget'],x['IMDB Votes'] or 0
    if not g or not b or v<45000 or not x['Release Date']: continue
    y=int(x['Release Date'].strip()[-4:]);y=y-100 if y>2010 else y
    t=str(x['Title']).replace('&amp;','&').strip()
    if t in BAD or y<1970 and t!='Gone with the Wind' or g<2e5 or g<x['US Gross'] or re.search(r'[^\x20-\x7e]',t): continue
    if x['US Gross'] and g==x['US Gross'] and y>=1985 and g>2e7: continue  # the worldwide column was never filled in
    y=YEAR.get(t,y);g=MONEY.get(t,g/1e6)*1e6;t=FIX.get(t,t);k=(t,y)
    if t in [q[0] for q in out] : continue
    out[k]=(g/1e6,b/1e6,(x['Major Genre'] or '').split('/')[0],x['Director'] or '')
LATER='''The Avengers|2012|1519|220|Action|Joss Whedon
The Dark Knight Rises|2012|1081|250|Action|Christopher Nolan
Skyfall|2012|1109|200|Action|Sam Mendes
John Carter|2012|284|250|Adventure|Andrew Stanton
Battleship|2012|303|209|Action|Peter Berg
Django Unchained|2012|425|100|Western|Quentin Tarantino
Frozen|2013|1280|150|Musical|Chris Buck
Gravity|2013|723|100|Thriller|Alfonso Cuaron
The Lone Ranger|2013|260|225|Western|Gore Verbinski
The Wolf of Wall Street|2013|407|100|Comedy|Martin Scorsese
Guardians of the Galaxy|2014|773|196|Action|James Gunn
Interstellar|2014|681|165|Drama|Christopher Nolan
John Wick|2014|86|25|Action|Chad Stahelski
Jurassic World|2015|1671|150|Action|Colin Trevorrow
Mad Max: Fury Road|2015|380|155|Action|George Miller
Star Wars: The Force Awakens|2015|2068|245|Adventure|J.J. Abrams
Minions|2015|1159|74|Comedy|Pierre Coffin
Fantastic Four|2015|168|120|Action|Josh Trank
The Martian|2015|630|108|Adventure|Ridley Scott
Deadpool|2016|783|58|Action|Tim Miller
La La Land|2016|447|30|Musical|Damien Chazelle
Get Out|2017|255|4.5|Horror|Jordan Peele
It|2017|702|35|Horror|Andy Muschietti
Wonder Woman|2017|822|149|Action|Patty Jenkins
Black Panther|2018|1347|200|Action|Ryan Coogler
Bohemian Rhapsody|2018|910|52|Drama|Bryan Singer
A Quiet Place|2018|340|17|Horror|John Krasinski
Avengers: Endgame|2019|2798|356|Action|Anthony Russo
Joker|2019|1074|55|Drama|Todd Phillips
Parasite|2019|263|11|Thriller|Bong Joon-ho
Cats|2019|75|95|Musical|Tom Hooper
Once Upon a Time in Hollywood|2019|377|90|Comedy|Quentin Tarantino
Spider-Man: No Way Home|2021|1922|200|Action|Jon Watts
Dune|2021|407|165|Adventure|Denis Villeneuve
Top Gun: Maverick|2022|1489|170|Action|Joseph Kosinski
Morbius|2022|167|75|Horror|Daniel Espinosa
Everything Everywhere All at Once|2022|143|25|Comedy|Daniel Kwan
Avatar: The Way of Water|2022|2320|350|Adventure|James Cameron
Barbie|2023|1446|145|Comedy|Greta Gerwig
Oppenheimer|2023|970|100|Drama|Christopher Nolan
The Flash|2023|271|200|Action|Andy Muschietti
Inside Out 2|2024|1699|200|Comedy|Kelsey Mann'''
rows=[f"{t}|{y}|{(round(g) if g>=10 else round(g,1)):g}|{(round(b) if b>=10 else round(b,2)):g}|{gn}|{dr}" for (t,y),(g,b,gn,dr) in out.items()]
have={r.split('|')[0] for r in rows}
rows+=[r for r in LATER.split('\n') if r.split('|')[0] not in have or r.startswith('Fantastic Four')]
rows.sort(key=lambda r:(r.split('|')[0].lower()))
open('src/data/boxOffice.js','w').write("// Films with their worldwide box office and budget in millions of dollars: title|year|worldwide|budget|genre|director.\n// Made by tools/data/box-office.py (vega-datasets, BSD-3-Clause, figures from The Numbers as of 2010; later films by hand). Credit in docs/CREDITS.md.\nconst FILMS=`"+'\n'.join(rows).replace('`','')+"`.split('\\n').map(l=>{const [t,y,g,b,k,d]=l.split('|');return {t,y:+y,g:+g,b:+b,k,d};});\nObject.assign(exports,{FILMS});\n")
print(len(rows))
