// The ballparks of Major League Baseball (src/engines/ballgame.js, drawn by src/engines/ball/park.js) and the clubs of the Pennant Race.
// fence = [down the lines (ft), how much deeper to centre, tilt left/right]; wallH ft; time day|gold|dusk|night; back = what stands behind the outfield.
const PARKS={
 municipal:{name:'MUNICIPAL STADIUM',from:'Major League',time:'night',fence:[325,78,0],wallH:10,wall:'ads',decks:2,out:'bleachers',back:'city',mow:'checker',crowd:.93,line:'74,000 seats. Tonight people are in them.'},
 corn:{name:'THE CORNFIELD',from:'Field of Dreams',time:'dusk',fence:[312,80,6],wallH:7,wall:'corn',decks:0,out:'none',back:'farm',mow:'stripes',crowd:.8,line:'They built it. You came.'},
 sandlot:{name:'THE SANDLOT',from:'The Sandlot',time:'day',fence:[292,66,-8],wallH:9,wall:'wood',decks:0,out:'none',back:'houses',mow:'patchy',crowd:.6,line:'Do not hit it over the fence. You know what lives there.'},
 ivy:{name:'THE IVY',from:'Rookie of the Year',time:'gold',fence:[340,58,0],wallH:13,wall:'ivy',decks:2,out:'bleachers',back:'rooftops',mow:'lines',crowd:.9,line:'Brick, ivy, a hand-turned scoreboard and no mercy.'},
 plant:{name:'POWER PLANT FIELD',from:'The Simpsons',time:'gold',fence:[308,72,4],wallH:9,wall:'ads2',decks:1,out:'none',back:'plant',mow:'checker',crowd:.85,line:'Company softball rules. The ball may glow.'}};
const PARK_IDS=Object.keys(PARKS);
const fenceOf=p=>{const [a,b,c]=p.fence;return th=>a+b*Math.cos(2*th)+c*th;};
for(const p of Object.values(PARKS))p.f=fenceOf(p);
// where the fans begin all the way round, by angle from straight centre (rad, + toward first): the fence in fair ground, then in along the lines to 55 ft behind home
function wallAt(p,th){const a=Math.abs(th),s=Math.sign(th)||1,Q=Math.PI/4;if(a<=Q)return p.f(th);const pole=p.f(Q*s)*.7071,L=[[pole,pole],[pole*.72+34,pole*.72-24],[98,40],[72,-8],[34,-46],[0,-56]],dx=Math.sin(a),dy=Math.cos(a);
 for(let i=0;i<L.length-1;i++){const [x1,y1]=L[i],[x2,y2]=L[i+1],ex=x2-x1,ey=y2-y1,D=dx*-ey+ex*dy;if(Math.abs(D)<1e-6)continue;const t=(x1*-ey+ex*y1)/D,u=(dx*y1-dy*x1)/D;if(t>0&&u>=-1e-6&&u<=1.000001)return t;}return 56;}
// the Pennant Race: eight clubs, each harder than the last. ids: who plays (missing ones are filled up from the Major League cast)
const CLUBS=[
 {id:'mifflin',name:'DUNDER MIFFLIN',short:'DMI',col:'#3a7ac8',park:'sandlot',skill:.28,src:'The Office',star:'dwight',ids:['michael-scott','jim-halpert','pam-beesly','stanley-hudson','kevin-malone','creed-bratton','andy-bernard']},
 {id:'paddys',name:'PADDY’S PUB',short:'PAD',col:'#1f9a4a',park:'municipal',skill:.36,src:"It's Always Sunny in Philadelphia",star:'mac',ids:['charlie-kelly','dennis','dee','frank','rickety-cricket','sunny-bill-ponderosa']},
 {id:'plant',name:'PLANT NINE',short:'PLT',col:'#e0b020',park:'plant',skill:.44,src:'The Simpsons',star:'homer',ids:['mr-burns','moe','barney','ned-flanders','bart','krusty']},
 {id:'mushroom',name:'MUSHROOM KINGDOM',short:'MSH',col:'#d8461e',park:'plant',skill:.52,src:'Super Mario',star:'bowser',ids:['mario','luigi','peach','toad','wario','donkey-kong','yoshi']},
 {id:'corn',name:'THE CORN',short:'CRN',col:'#8a8f9a',park:'corn',skill:.6,src:'horror',star:'jason-voorhees',ids:['freddy-krueger','michael-myers','leatherface','chucky','pennywise','ghostface','pinhead']},
 {id:'gotham',name:'GOTHAM KNIGHTS',short:'GOT',col:'#4a4a62',park:'municipal',skill:.68,src:'Batman',star:'joker',ids:['bane','riddler','penguin','catwoman','harley-quinn','two-face','batman']},
 {id:'legends',name:'IVY LEGENDS',short:'IVY',col:'#2a54c0',park:'ivy',skill:.77,src:'sports',star:'happy-gilmore',ids:['rocky-balboa','forrest-gump','shooter-mcgavin','kenny-powers','apollo-creed','ricky-bobby','ivan-drago']},
 {id:'majors',name:'THE INDIANS',short:'CLE',col:'#b8202c',park:'municipal',skill:.87,src:'Major League (film)',star:'ml-vaughn',ids:['ml-willie-mays-hayes','ml-jake-taylor','ml-cerrano','ml-roger-dorn','ml-eddie-harris','ml-lou-brown','ml-harry-doyle','ml-rachel-phelps']}];
Object.assign(exports,{PARKS,PARK_IDS,CLUBS,wallAt});
