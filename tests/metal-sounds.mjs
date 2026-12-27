// Louder Than Hell's recorded sounds: the packed file and its table agree, every clip is a whole mp3, and every name the game asks for exists.
import fs from 'node:fs';
const mod=(f,deps={})=>{const m={exports:{}};new Function('require','exports','module',fs.readFileSync(f,'utf8'))(id=>deps[id]||{},m.exports,m);return m.exports;};
const {SOUNDS}=mod('src/data/metalSounds.js'),pack=fs.readFileSync('assets/music/metal-sfx.mp3');let bad=0,n=0,end=0;const no=t=>{bad++;console.log('BAD',t);};
for(const [k,v] of Object.entries(SOUNDS)){if(!v.length)no(k+' has no take');for(const [at,len] of v){n++;if(at!==end)no(`${k} doesn't follow the clip before it`);end=at+len;if(len<600||pack[at]!==0xff||(pack[at+1]&0xe0)!==0xe0)no(`${k} is not an mp3 at byte ${at}`);}}
if(end!==pack.length)no(`table ends at ${end}, the file at ${pack.length}`);
const src=['src/engines/louderThanHell.js',...fs.readdirSync('src/engines/metal').map(f=>'src/engines/metal/'+f)].map(f=>fs.readFileSync(f,'utf8')).join('\n'),boss=fs.readFileSync('src/engines/metal/bosses.js','utf8'),{STAGES}=mod('src/data/metalStages.js',{'src/data/metalVoice.js':{line:t=>t}});
const {RECIPES}=mod('src/engines/act/sfx.js',{'src/audio.js':{audioContext:()=>null},'src/state.js':{store:{}}});
const want=new Set([0,1,2].map(i=>'shot-'+i));for(const q of STAGES)want.add('amb-'+q.place).add('roar-'+(q.roar||q.place));for(const m of boss.matchAll(/'(stick|light|tongue|note|hammer|chain|amp)'/g))want.add('beam-'+m[1]);
for(const m of src.matchAll(/snd\('([a-z-]+[a-z])'/g))want.add(m[1]);{const c=src.match(/const CRY=\{([^}]*)\},DIE=\{([^}]*)\}/);for(const m of (c[1]+c[2]).matchAll(/:'([a-z-]+)'/g))want.add(m[1]);}
for(const k of want)if(!SOUNDS[k])no('no recording for '+k);
for(const m of src.matchAll(/sfx\.play\('([a-z-]+)'/g))if(!SOUNDS[m[1]]&&!RECIPES[m[1]])no('nothing plays for '+m[1]);
for(const k in SOUNDS)if(!want.has(k)&&!src.includes(`'${k}'`))no('never played: '+k);
console.log(bad?'METAL SOUNDS BAD':`METAL SOUNDS OK: ${Object.keys(SOUNDS).length} sounds, ${n} takes, ${(pack.length/1024/1024).toFixed(1)} MB`);process.exit(bad?1:0);
