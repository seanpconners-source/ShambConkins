// DAN VEGA'S MEGA MONEY QUIZ (I Think You Should Leave): what the host says. [key, text, takes, who]
// These are OUR lines written in the sketch's spirit (Dan Vega: an over-eager local-TV host in a maroon suit, Chunky = the
// show's furry red mascot nobody has figured out yet). The owner is sending the episode's audio: the sketch's real lines
// replace these (same keys where they fit) and Dan's voice is made from those clips, free, like Regis
// (assets/music/dv-v-<key>-<n>.mp3). Until then the game shows each line as a caption for as long as it would take to say.
const L=[];const add=(key,text,takes=1,who='dan')=>L.push([key,text,takes,who]);
add('ann-open',"It's time for... Dan Vega's... Mega Money Quiz!",1,'ann');
add('open-1',"Hi! I'm Dan Vega, and welcome to the Mega Money Quiz, brought to you by Trosper Company!",1);
add('open-2',"Twenty squares. Some have questions. Some have Chunky. Let's meet our players.",1);
add('meet',"Tell us about yourself.",1);
add('react-1',"Love that.",1);add('react-2',"Okay, great.",1);add('react-3',"That's awesome. Good luck.",1);
add('pick',"Call a square.",2);add('pick-2',"Where do you want to go?",1);
add('q',"Here's your question.",2);add('right',"That's correct!",2);add('right-2',"Yes! Mega money!",1);
add('wrong',"Ooh, no.",2);add('steal',"Anybody else? You can steal it.",1);add('nobody',"Nobody got it.",1);
add('time',"Time!",1);
// Chunky (the owner: "he didn't figure out what he does yet. He had all summer to figure it out")
add('chunky-1',"It's Chunky!",2);
add('chunky-2',"Chunky, what do you... okay, he's just gonna stand there.",1);
add('chunky-3',"Chunky's gonna... we're still working out what Chunky does.",1);
add('chunky-4',"We had all summer to figure this out.",1);
add('chunky-5',"Okay! Chunky gives you points. I think. Sure.",1);
add('chunky-6',"Chunky's taking points. That's a Chunky thing now.",1);
add('chunky-7',"Chunky wants you to switch scores. I don't know. Go with it.",1);
add('chunky-8',"Thank you, Chunky. Get out of here.",1);
add('mega',"It's the Mega Money Round! Everything's worth double.",1);
add('final',"Final question. Mega money. Wager whatever you want.",1);
add('winner',"We have a winner!",1);add('bye',"Thanks for watching the Mega Money Quiz! See you next week. Chunky, say bye.",1);
add('break',"We'll be right back after this.",1);add('back',"And we're back!",1);
const DV_LINES=L;
Object.assign(exports,{DV_LINES});
