#!/usr/bin/env python3
"""Deal or No Deal's real sounds -> assets/music/deal-*.mp3 (names the game looks for).

  python3 -I tools/gameshow/deal-sounds.py <folder with the unzipped downloads>

Sources (owner's downloads, Dec 22 2026): the Wii game's sounds (Sounds Resource, 48 kHz), the arcade game's music (khinsider)
and 17 cues of the TV show (soundboard.com). Trims silence, evens out the loudness, copies the originals it used to
assets/originals/music/deal/. The host's lines are his real recordings only: every deal-howie-* key named in
src/data/dealLines.js is that Wii file, untouched apart from the trim and level."""
import os,re,shutil,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT=os.path.join(ROOT,'assets/music');ORIG=os.path.join(ROOT,'assets/originals/music/deal')
slug=lambda s:re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
# slot: (source file, cut the end at seconds or None). Levels: music = integrated, the rest = loudest 0.4 s
MUSIC={'theme':('Theme_Song',None),'entrance':('Theme_Song__alternate_',None),'bumper':('09. Theme Bumper',4.6),'stairs':('02. Model Theme',None),
 'bed':('Thinking_music',None),'bed-mid':('Thinking_music__alternate_',None),'bed-high':('Big_money_thinking_cue',None),'picked':('Case_picked_cue',None),
 'call':('01. Bank Offer',None),'deal':('Deal_cue',None),'nodeal':('Continue_music',None),'final':('06. Shuffle',None),'win':('04. Choose Deal',28)}
CROWD={'applause':['Med_Applause_02','Applause_Med_Fade_01','Med_Applause_01','Med_Applause_03'],'cheer':['Good_Case_01','Good_Case_02','Good_Case_03'],
 'aww':['AudienceGroan_01','AudienceGroan_02','AudienceGroan_03','AudienceGroan_04'],'shout':['Audience_Influence_01']}
SFX={'ring':['DONDPhoneRing'],'latch':['Case_is_being_opened'],'good':['Good_Case_Open_5','Small_case_opened'],'bad':['LuckBadCase01'],'million':['Big_amount_gone'],
 'dark':['MoneyAmountFlip_02','MoneyAmountFlip_01','MoneyAmountFlip_05','MoneyAmountFlip_06','MoneyAmountFlip_07'],'board':['Board_at_first_when_all_money_is_there','MoneyBoardBuild_3','MoneyBoardBuild_1'],
 'pick':['LuckGoodCase01'],'lights':['ZoomEffect_Camera_2','ZoomEffect_Camera_5'],'offer':['Bank_made_a_large_offer'],'offer-low':['Bank_made_a_small_offer'],
 'lid':['ACStinger_04','BC_ChooseNoDealStinger_03','ACStinger_01','TomHit_03'],'button':['Deal__player_takes_banks_offer']}
# lines whose recording runs on into the crowd (or an echo) long after the words
ENDS={'Case_Prompt_1a_01':2.4,'Five_Case_to_Open_01a_01':3.0,'Four_Case_to_Open_01a_01':2.3,'Three_Case_to_Open_01a_03':2.9,'Models_Intro_03a_01':3.8,'Random_Cases_01a_02':2.9}  # Random_Cases: 'all the way down to one penny' is buried under the crowd
def ff(*a): return subprocess.run(['ffmpeg','-hide_banner','-y',*a],capture_output=True,text=True)
def make(src,key,level,kind,end,q):
    trim='silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.06,areverse'
    pre=(f'atrim=0:{end},afade=t=out:st={end-.5}:d=0.5,' if end else '')+trim
    log=ff('-i',src,'-af',pre+',apad=pad_dur=0.5,ebur128','-f','null','-').stderr
    m=float(re.findall(r'I:\s*(-?[\d.]+) LUFS',log)[-1]) if kind=='I' else max(map(float,re.findall(r'M:\s*(-?[\d.]+)',log)))
    dst=os.path.join(OUT,f'deal-{key}.mp3')
    r=ff('-i',src,'-map_metadata','-1','-vn','-af',f'{pre},volume={level-m:.2f}dB,alimiter=limit=0.94:level=false','-c:a','libmp3lame','-q:a',str(q),dst)
    if r.returncode: sys.exit(r.stderr[-400:])
    os.makedirs(ORIG,exist_ok=True);shutil.copyfile(src,os.path.join(ORIG,os.path.basename(src)))
    return f'{key}: {os.path.basename(src)} {level-m:+.1f} dB'
def main():
    have={}
    for d,_,fs in os.walk(sys.argv[1]):
        for f in fs:
            if f.lower().endswith('.mp3'): have.setdefault(f[:-4],os.path.join(d,f))
    jobs=[(have[f],k,-16,'I',e,2) for k,(f,e) in MUSIC.items()]
    for table,lv,pre in ((CROWD,-15,''),(SFX,-14,'sfx-')):
        for k,l in table.items(): jobs+=[(have[f],pre+k+(f'-{i+1}' if i else ''),lv,'M',None,2) for i,f in enumerate(l)]
    howie={slug(k):k for k,p in have.items() if 'Howie' in p}
    keys=sorted(set(re.findall(r"~([a-z0-9-]+)",open(os.path.join(ROOT,'src/data/dealLines.js')).read())))
    for k in keys:
        if k not in howie: sys.exit('no recording for '+k)
        jobs.append((have[howie[k]],'howie-'+k,-16,'M',ENDS.get(howie[k]),3))
    print('\n'.join(ThreadPoolExecutor(4).map(lambda j:make(*j),jobs)));print(len(jobs),'files')
main()
