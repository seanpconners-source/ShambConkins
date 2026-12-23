#!/usr/bin/env python3
"""The studio audience chanting "WHEEL! OF! FORTUNE!" in unison at the top of the show -> assets/music/wof-chant-1/2.mp3.
(owner, Dec 23: "they don't chant the title in unison... a lackluster not together at all mumble. It needs to be like the real show")

1. shouts: fish.audio's FREE model (s2.1-pro-free, stops at once on 401/402) has twelve public everyday voices shout each word a few
   times. Raw shouts stay in local-test-reports/wof-chant-raw (not in the repo). The key comes from the network proxy; never commit one.
2. clear ones only: a speech recogniser (pocketsphinx) must hear the right word against near misses (we/will, oh/on, button/option...).
   unison: one of them per word is the leader. Every other shout is time-warped onto it frame by frame (WORLD vocoder + DTW), so all
   voices open and close every syllable together, and its melody is moved onto one chant tune (lower and higher voices an
   octave or so apart, a few cents of spread): that's what makes a crowd sound like ONE crowd.
3. the crowd: every shout several times with a slightly different voice size and pitch, a few ms and a few metres apart, in a room, then
   the audience breaks out cheering.
  python3 -I tools/wof/wof-chant.py [--mix-only]     (pip: numpy scipy librosa pyworld soundfile requests pocketsphinx; ffmpeg)
It prints how far apart the voices are on every word (must stay under ~20 ms) and what the
recogniser hears in the finished chant."""
import os,sys,subprocess,time,concurrent.futures as cf
import numpy as np,librosa,pyworld as pw,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;RAW='local-test-reports/wof-chant-raw';OUT='assets/music';TAKES=3
VOICES=['35a41c4c9e754e49a124a4bab5aa47e6','802e3bc2b27e49c2995d23ef70e6ac89','f48d143a59a946ab87c0130fd081f349','e9b134e4c0b547a3894793be502314f1','a3b3f0a9c49340bd8fa722d83c81cb08','15742afadec44b82bf52f7bb62b83f83','9259a7392c454a1eb6436141abb5a558','52e0660e03fe4f9a8d2336f67cab5440','711cf3ed00ab441a8f54a45058047b7a','536d3a5e000945adb7038665781a4aca','85d6a6c915f545b399b0bfb358244fb9','933563129e564b19a115bedd57b7406a']
WORDS={'wheel':'(shouting) WHEEL!','of':'(shouting) OF!','fortune':'(shouting) FORTUNE!'}
def get(job):
    import requests
    w,v,t,out=job
    for i in range(6):
        try:r=requests.post('https://api.fish.audio/v1/tts',headers={'Authorization':'Bearer '+os.environ.get('FISH_API_KEY','proxy-injected'),'model':'s2.1-pro-free'},json={'text':WORDS[w],'reference_id':v,'format':'mp3','mp3_bitrate':192,'normalize':True,'latency':'normal','temperature':.7+.12*t,'top_p':.8},timeout=60)
        except Exception as e:time.sleep(3*(i+1));continue
        if r.ok and 'audio' in r.headers.get('content-type',''):
            open(out+'.mp3','wb').write(r.content);subprocess.run(['ffmpeg','-v','error','-y','-i',out+'.mp3','-ac','1','-ar',str(SR),out],check=True);os.remove(out+'.mp3');return
        if r.status_code in(401,402):sys.exit('fish.audio refused (%d): stop, it must stay free'%r.status_code)
        time.sleep(3*(i+1))
    print('gave up on',out)
def shouts():
    os.makedirs(RAW,exist_ok=True);jobs=[(w,v,t,f'{RAW}/{w}-{v[:6]}-{t}.wav') for w in WORDS for v in VOICES for t in range(TAKES)]
    with cf.ThreadPoolExecutor(4) as ex:list(ex.map(get,[j for j in jobs if not os.path.exists(j[3])]))
def load(f):
    x,_=librosa.load(f,sr=SR);x=x/max(1e-6,np.abs(x).max());y,(a,b)=librosa.effects.trim(x,top_db=40,frame_length=1024,hop_length=128);return y.astype(np.float64)
FP=5.0
def world(x):
    f0,t=pw.harvest(x,SR,f0_floor=80,f0_ceil=700,frame_period=FP);f0=pw.stonemask(x,f0,t,SR);return f0,pw.cheaptrick(x,f0,t,SR),pw.d4c(x,f0,t,SR)
def feat(x):
    h=int(SR*FP/1000);m=librosa.feature.mfcc(y=x.astype(np.float32),sr=SR,n_mfcc=14,hop_length=h,n_fft=1024)[1:];m=(m-m.mean(1,keepdims=True))/(m.std(1,keepdims=True)+1e-6)
    e=librosa.feature.rms(y=x.astype(np.float32),frame_length=1024,hop_length=h);e=np.log(e+1e-3);e=(e-e.mean())/(e.std()+1e-6);return np.vstack([m,e*2.5,np.gradient(e[0])[None]*8])
def cents(f):return 1200*np.log2(np.maximum(f,1)/100)
NEAR={'wheel':'we|well|will|wow|weird|field|real|when','of':'oh|off|up|on|have|love|if|the|a','fortune':'for|forty|four|often|button|orphan|person|fun|option|foreign|to'}
def hears(w,f,a=0,b=9):
    from pocketsphinx import Decoder
    g=f'{RAW}/{w}.gram';open(g,'w').write(f'#JSGF V1.0; grammar g; public <s> = ({w}|{NEAR[w]});');d=Decoder(samprate=16000,loglevel='FATAL',jsgf=g)
    pcm=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',f,'-af','volume=0.7,adelay=250,apad=pad_dur=0.35','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    d.start_utt();d.process_raw(pcm,full_utt=True);d.end_utt();h=d.hyp();return h.hypstr if h else ''
# where each word lands (s) and how long it's held: three even, punched beats; the tune = semitones over the word (0..1)
BEAT={'wheel':(.08,.66),'of':(.93,.50),'fortune':(1.54,.90)}
TUNE={'wheel':([0,.18,.55,1],[-1,1.2,.8,-3]),'of':([0,.2,.6,1],[-1,.8,.4,-3]),'fortune':([0,.12,.38,.5,.72,1],[-1,1,.6,1.8,1.6,-4])}
def warp(x,X,F,grid):
    """x said along the leader's clock: for every output frame, the frame of x that says the same sound"""
    Y0=feat(x);m=F.shape[1];q=np.linspace(0,Y0.shape[1]-1,m);Y=np.stack([np.interp(q,np.arange(Y0.shape[1]),r) for r in Y0]);D,path=librosa.sequence.dtw(X=F,Y=Y,metric='euclidean',step_sizes_sigma=np.array([[1,1],[1,2],[2,1]]),weights_mul=np.array([1.,1.4,1.4]),subseq=False)
    path=path[::-1];lead,own=path[:,0],path[:,1];u,i=np.unique(lead,return_index=True)
    return np.interp(np.interp(grid,u,own[i]),np.arange(m),q),D[-1,-1]/len(path)
def at(M,idx):
    i=np.clip(np.floor(idx).astype(int),0,len(M)-1);j=np.minimum(i+1,len(M)-1);f=(idx-i).clip(0,1)
    if M.ndim==1:return M[np.clip(np.round(idx).astype(int),0,len(M)-1)]
    f=f[:,None];return np.exp(np.log(M[i]+1e-16)*(1-f)+np.log(M[j]+1e-16)*f)
def size(sp,k):
    """a bigger (k<1) or smaller (k>1) person: the formants moved"""
    n=sp.shape[1];b=np.arange(n);return np.stack([np.interp(b/k,b,r) for r in sp])
def onset(y):
    e=np.sqrt(np.convolve(y*y,np.ones(441)/441,'same'));return np.argmax(e>.35*e.max())/SR,(len(e)-np.argmax(e[::-1]>.3*e.max()))/SR
def word(job):
    w,=job;dur=BEAT[w][1];fs=sorted(f for f in os.listdir(RAW) if f.startswith(w+'-') and f.endswith('.wav'));heard=[hears(w,f'{RAW}/{f}') for f in fs];keep=[i for i,h in enumerate(heard) if h==w or (w=='of' and h=='oh')];best=[heard[i]==w for i in keep];fs=[fs[i] for i in keep];X=[load(f'{RAW}/{f}') for f in fs]
    F=[feat(x) for x in X];L=[len(x)/SR for x in X]
    # the leader: of the takes about as long as we want, the one the others are closest to
    ok=[i for i in range(len(X)) if best[i] and .7*dur<=L[i]<=1.5*dur];cost=lambda i,j:(lambda D,p:D[-1,-1]/len(p))(*librosa.sequence.dtw(X=F[i][:,::2],Y=F[j][:,::2]))
    lead=min(ok,key=lambda i:sum(cost(i,j) for j in ok if j!=i));n=int(dur*1000/FP);grid=np.linspace(0,F[lead].shape[1]-1,n)
    got=[]
    for i in range(len(X)):
        if not .55*dur<=L[i]<=2*dur:continue
        idx,c=warp(X[i],None,F[lead],grid);got.append((c,i,idx))
    got.sort(key=lambda q:q[0]);got=got[:22];tv=np.linspace(0,1,n);tune=np.interp(tv,*TUNE[w]);out=[]
    le=None
    for c,i,idx in got:
        f0,sp,ap=world(X[i]);f=at(f0,idx);sp=at(sp,idx).copy(order='C');ap=np.clip(at(ap,idx),0,1).copy(order='C');v=f0[f0>0];med=np.median(v) if len(v) else 200
        out.append((f,sp,ap,med,int(i)))
    # one loudness curve for everybody: the leader's, so nobody trails off early or hangs over
    env=np.sqrt(out[[o[4] for o in out].index(lead)][1].mean(1)) if lead in [o[4] for o in out] else np.sqrt(out[0][1].mean(1));env=env/env.max();env=np.maximum(env,.01)
    return w,[(f,sp*((env/np.maximum(np.sqrt(sp.mean(1)),1e-9))**2)[:,None],ap,med) for f,sp,ap,med,_ in out],tune,fs[lead]
def sing(q,tune,rng):
    f,sp,ap,med=q;low=med<235;base=(rng.uniform(165,205) if low else rng.uniform(285,350));own=np.where(f>0,12*np.log2(np.maximum(f,1)/med),0)
    st=tune+np.clip(own,-4,4)*.25+rng.normal(0,.12);f2=np.where(f>0,base*2**(st/12),0);y=pw.synthesize(f2,size(sp,rng.uniform(.93,1.09)).copy(order='C'),ap,SR,FP);return y/np.sqrt((y*y).mean()+1e-12)*.1
if __name__=='__main__':
    if '--mix-only' not in sys.argv:shouts()
    with cf.ProcessPoolExecutor(3) as ex:W=list(ex.map(word,[(w,) for w in WORDS]))
    for n in (1,2):
        rng=np.random.default_rng(40+n);T=int(5.6*SR);dry=np.zeros((T,2))
        for w,Q,tune,lead in W:
            on=[]
            for q in Q:
                for _ in range(round(88/len(Q))):
                    y=sing(q,tune,rng);d=int((BEAT[w][0]+np.clip(rng.normal(0,.006),-.013,.013))*SR);p=rng.uniform(.08,.92);near=rng.uniform(.45,1)
                    a,b=onset(y);on.append((a+d/SR,b+d/SR));e=min(T,d+len(y));dry[d:e,0]+=y[:e-d]*near*np.cos(p*np.pi/2);dry[d:e,1]+=y[:e-d]*near*np.sin(p*np.pi/2)
            o=np.array(on);print(f'chant {n} {w:8s} {len(o)} voices (leader {lead}): start {o[:,0].mean():.3f}s spread {o[:,0].std()*1000:.1f} ms, end spread {o[:,1].std()*1000:.1f} ms')
        dry*=.5/np.abs(dry).max();k=int(1.1*SR);tt=np.arange(k)/SR;ir=rng.normal(size=(k,2))*np.exp(-tt*6.9/.7)[:,None];ir[:int(.014*SR)]=0
        ir=sosfilt(butter(1,[250,5200],'bandpass',fs=SR,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0));wet=np.stack([fftconvolve(dry[:,c],ir[:,c])[:T] for c in (0,1)],1)
        x=dry+wet*.2;x=sosfilt(butter(2,90,'highpass',fs=SR,output='sos'),x,axis=0);x=np.tanh(x/np.abs(x).max()*1.5)*.8
        tmp=f'{RAW}/mix-{n}.wav';sf.write(tmp,x,SR);out=f'{OUT}/wof-chant-{n}.mp3'
        subprocess.run(['ffmpeg','-v','error','-y','-i',tmp,'-i',f'{OUT}/wof-cheer.mp3','-filter_complex','[1:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay=2420|2420,afade=t=in:st=2.42:d=0.3,volume=0.75[c];[0:a][c]amix=inputs=2:normalize=0:duration=longest,atrim=duration=5.6,afade=t=out:st=4.5:d=1.1,alimiter=limit=0.9:level=disabled[o]','-map','[o]','-ac','2','-ar','44100','-b:a','192k',out],check=True);print('made',out,'- heard as:',[hears(w,out,BEAT[w][0]-.03,BEAT[w][0]+BEAT[w][1]+.02) for w in WORDS])
