#!/usr/bin/env python3
"""Family Squabble's real sounds (owner, Dec 26: "use these all where appropriate", myinstants.com search "family feud").
Cuts, levels and names them: assets/originals/music/feud-myinstants/<site name>.mp3 -> assets/music/fam-<name>.mp3.
  python3 tools/gameshow/feud-sounds.py            (needs ffmpeg)
Row = game name: (site file, from, to, target = loudest 0.4 s in LUFS, fade in, fade out, loop crossfade).
What each one is for: src/engines/familySquabble.js; every sound on the page, used or not: docs/SOUND-SOURCES-FEUD.md."""
import array,math,os,re,subprocess,tempfile
O='assets/originals/music/feud-myinstants/';OUT='assets/music/fam-'
ROWS={
 # songs and stings (played at .5-.7)
 'theme':('intro-family-feud',0,29.0,-12.5,0,1.6,0),'theme2':('family-feud-intro-theme',.05,28.0,-12.5,0,1.2,0),
 'faceoff':('face-off',.02,14.5,-13,0,.8,0),'faceoff-2':('face-off-family-feud-2',.24,5.8,-13,0,.5,0),
 'huddle':('family-feud-intense',.75,15.6,-13,0,0,1.2),'drumroll':('family-feud-drum-roll',2.2,6.66,-12,.05,0,0),
 'roundwin':('family-feud-round-win',1.57,5.75,-12,0,.15,0),'gamewin':('family-feud-win-sound-effect',.26,4.5,-12,0,.2,0),
 'fastwin':('fast-money-round-win-family-feud',.43,6.45,-12,0,.2,0),'back':('family-feud-returning-from-commercial',0,3.95,-12,0,.1,0),
 'bumper':('family-feud-australia-theme',.05,9.1,-13,0,.4,0),'between':('family-feud-theme-after-1st-fast-money',.02,12.3,-13,0,.8,0),
 # effects (played at .9)
 'sfx-buzzer':('family-feud-buzzer-sound-effect-2',.81,2.14,-15,0,.03,0),'sfx-buzz':('family-feud-strike-sfx_kN6Z99k',1.13,2.11,-12,0,.03,0),
 'sfx-ding':('family-feud-correct-sound-effect',1.07,2.19,-14,0,.1,0),'sfx-top':('family-feud-good-answer',0,.91,-13,0,.12,0),
 'sfx-points':('family-feud-ding',0,1.35,-17,0,.25,0),'sfx-zero':('feud-wrong',.54,1.3,-13,.01,.04,0),'sfx-timeup':('neg-portal2buzzer_2DIuFda',.02,1.0,-13,0,.04,0),
 'sfx-dup':('family-feud-duplicate-answer',0,.5,-14,0,.04,0),'sfx-said':('family-feud-you-said',.11,.75,-15,0,.12,0),'sfx-nobody':('estonian-family-feud-buzzer',.01,.62,-16,0,.04,0),
 # people
 'cheer':('family-feud-clap',.13,6.45,-13,.02,.9,0),
 'real-survey':('family-feud-survey-says',0,1.22,-13,0,.04,0),'real-oursurvey':('les-dennis-our-survey-said',.47,2.4,-13,.02,.05,0),
 'real-feud':('family-feud-intro-w-announcer',2.72,6.0,-13,.08,.35,0),'real-grandma':('naked-grandma_SOq6RNZ',0,1.03,-13,.01,.05,0)}
def loudest(f):
    t=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','apad=pad_dur=0.4,ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return max(float(x) for x in re.findall(r' M:\s*(-?[\d.]+)',t))
for n,(src,a,b,lv,fi,fo,x) in ROWS.items():
    tmp=os.path.join(tempfile.gettempdir(),'_feud.wav');d=b-a
    if x:# a loop: its end fades into its own beginning
        r=subprocess.run(['ffmpeg','-v','error','-i',O+src+'.mp3','-af',f'atrim={a}:{b},asetpts=N/SR/TB','-ar','44100','-ac','2','-f','s16le','-'],capture_output=True,check=True).stdout
        s=array.array('h',r);k=int(x*44100)*2;m=s[k:];n0=len(m)-k
        for i in range(k):w=i/k*math.pi/2;m[n0+i]=max(-32768,min(32767,int(m[n0+i]*math.cos(w)+s[i]*math.sin(w))))
        subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','44100','-ac','2','-i','-',tmp],input=m.tobytes(),check=True)
    else:
        f=f'atrim={a}:{b},asetpts=N/SR/TB'+(f',afade=t=in:d={fi}' if fi else '')+(f',afade=t=out:st={d-fo}:d={fo}' if fo else '')
        subprocess.run(['ffmpeg','-v','error','-y','-i',O+src+'.mp3','-af',f,'-ar','44100',tmp],check=True)
    gain=lv-loudest(tmp);out=OUT+n+'.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-i',tmp,'-af',f'volume={gain:.2f}dB,alimiter=limit=.89:level=0:attack=2:release=60','-map_metadata','-1','-b:a','128k' if d>3 else '112k',out],check=True)
    print(f'{n:15} {gain:+6.1f} dB  now {loudest(out):6.1f}  {os.path.getsize(out)//1024} KB')
os.remove(tmp)
