// Made by tools/millionaire/regis-questions.mjs, don't edit: where Regis reads each Millionaire question. id, pack (assets/music/wm-qp-<pack>.mp3),
// first byte, length, a hash of the words he says (changed words = the tool makes the clip again), then the hundredths of a second where he
// says A, B, C, D and where the clip ends (Fastest Finger questions: only the end).
const RAW=`
wo1-4f7lkq 0 0 66096 tlm9i2 428 590 793 970 1102
wo1-o6csbw 0 66096 66312 xoebxr 361 571 776 958 1105
wo1-18bjz0i 0 132408 56376 hlryoi 233 393 564 778 940
wo1-1tpm1m3 0 188784 51408 gkqyn6 209 372 539 728 857
wo1-6v0gg0 0 240192 55728 12dfjr8 427 511 655 799 929
wo1-1dxfnhp 0 295920 65448 mjna0h 291 496 711 909 1091
wo1-1douzyb 0 361368 54648 1bz14s1 254 404 605 785 911
wo1-1sj7ado 0 416016 65232 1r9sya1 489 620 795 963 1087
wo1-ljsurb 1 0 64800 8rn2fh 508 645 788 954 1080
wo1-1bnyppv 1 64800 74520 1ao2fm1 366 622 842 1046 1242
wo1-1h43ukb 1 139320 63936 1p3039a 143 370 630 928 1066
wo1-1rscdre 1 203256 68040 1aifa28 167 361 570 871 1134
wo1-1wvlt7v 1 271296 65880 1go7owe 353 526 701 874 1098
wo1-oyx5km 1 337176 59184 gq1cku 314 555 734 832 986
wo1-1h1r6v6 1 396360 71496 128x95i 644 779 928 1067 1192
wo1-1ddwpq9 1 467856 51840 12hq9ht 272 350 495 649 864
wo1-1ukypvf 2 0 70632 fnsffu 488 643 805 1023 1177
wo1-17ilm9c 2 70632 52704 1648bnn 229 415 585 751 878
wo1-c1jiiy 2 123336 63288 nzsmvl 424 580 679 911 1055
wo1-1q2gk0c 2 186624 60264 14q1gmw 341 509 695 852 1004
ff-1s1u39c 2 246888 20088 19b3efu 335
ff-gax0a8 2 266976 19224 xve94 320
ff-69jozt 2 286200 17496 1fymvzb 292
ff-sp49bs 2 303696 23328 a63y2 389
ff-3ikqps 3 0 20952 1twuzbi 349
ff-47q57x 3 20952 17496 r97lud 292
ff-4mypib 3 38448 21384 nsx225 356
ff-199ua0l 3 59832 18144 hs0m8v 302
ff-1wqu88s 3 77976 14688 1nhwf9g 245
ff-15kb4q4 3 92664 23328 b909uo 389
ff-1q47efe 3 115992 22464 eqxx6m 374
ff-uuyqnf 3 138456 13608 13kcq81 227
ff-tm7gx 4 0 22464 1c5efc9 374
ff-45424n 4 22464 17064 4t4i91 284
ff-187s50q 4 39528 12528 isdqou 209
ff-130rkfs 4 52056 25272 1uppjba 421
ff-12pyi1u 4 77328 27864 1xy35hi 464
ff-12o3f28 4 105192 16416 ura7a 274
ff-mmbuj8 4 121608 15552 1ijvhz6 259
ff-8zv8t7 4 137160 27000 ur9d2v 450
ff-i54ds7 5 0 21816 kd9sex 364
ff-vgzkty 5 21816 18144 1c81vta 302
ff-dtlear 5 39960 21168 1tm27wt 353
ff-v5em9p 5 61128 28728 qm14a9 479
ff-1io9ljj 5 89856 19008 5e5fsb 317
ff-idsuj9 5 108864 21168 r8m2t 353
ff-49brsk 5 130032 25488 1epfse2 425
ff-e1cuhn 5 155520 27648 moec4f 461
`;
const CLIPS=new Map(RAW.trim().split('\n').map(l=>{const [id,pack,at,len,h,...cues]=l.split(' ');return [id,[+pack,+at,+len,h,...cues.map(Number)]];}));
Object.assign(exports,{CLIPS});
