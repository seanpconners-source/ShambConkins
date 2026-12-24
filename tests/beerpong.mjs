// Beer pong (engines/pub/): moved into tests/pub-games.mjs with the other pub games. This runs its part of it: node tests/beerpong.mjs [WxH]
if(!process.argv[2])process.argv[2]='390x780';process.argv[3]='pong';await import('./pub-games.mjs');
