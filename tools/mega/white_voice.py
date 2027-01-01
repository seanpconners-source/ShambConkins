# White Mylo deeper and calmer (Jan 1, 2027, his pick is open, see docs/MEGA-MYLO-STORY-PLAN.md): takes a calm take apart (WORLD vocoder) and rebuilds it. white_voice.py <take> <out.wav> <kind>: 1 closer, 2 bigger, 3 storm
import sys,subprocess,numpy as np,pyworld as W
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.ndimage import gaussian_filter1d
from scipy.io import wavfile
src,out,kind=sys.argv[1],sys.argv[2],int(sys.argv[3]);fs=44100
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar','44100','-af','silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.09,areverse','-f','f32le','-'],capture_output=True).stdout,'<f4').astype(np.float64);x=x/np.abs(x).max()*.8
R=np.random.default_rng(7);P=5.
band=lambda y,lo=None,hi=None,n=2:sosfilt(butter(n,[lo,hi] if lo and hi else (lo or hi),'band' if lo and hi else 'high' if lo else 'low',fs=fs,output='sos'),y)
rms=lambda y:float(np.sqrt(np.mean(y**2))+1e-9);same=lambda y,z:y/rms(y)*rms(z)
f0,t=W.harvest(x,fs,f0_floor=50,f0_ceil=420,frame_period=P);f0=W.stonemask(x,f0,t,fs);sp=W.cheaptrick(x,f0,t,fs,f0_floor=50);ap=W.d4c(x,f0,t,fs,fft_size=(sp.shape[1]-1)*2);v=f0>0;med=float(np.median(f0[v]))
def warp(Q,k):
    n=Q.shape[1];b=np.arange(n)/k;i=np.clip(b.astype(int),0,n-2);w=np.clip(b-i,0,1);return Q[:,i]*(1-w)+Q[:,i+1]*w
def slow(Q,k):  # slower: the frames are stretched
    n=len(Q);j=np.linspace(0,n-1,int(n*k));i=np.clip(j.astype(int),0,n-2);w=(j-i);w=w[:,None] if Q.ndim>1 else w;return Q[i]*(1-w)+Q[i+1]*w
def say(hz,flat,throat,tempo,air=0):
    f=np.where(v,hz*(np.where(v,f0,med)/med)**flat,0);k=np.linspace(0,len(f)-1,int(len(f)*tempo)).round().astype(int);S=slow(warp(sp,throat),tempo);A=np.clip(slow(ap,tempo)+air,0,1)
    return W.synthesize(np.ascontiguousarray(f[k]),np.ascontiguousarray(S),np.ascontiguousarray(A),fs,P)
def press(y,th=.16,ratio=3.2):  # close to the microphone: the quiet parts come up
    e=np.sqrt(np.maximum(1e-9,sosfilt(butter(1,12,'low',fs=fs,output='sos'),y**2)));g=np.where(e>th,(e/th)**(1/ratio-1),1);return y*gaussian_filter1d(g,fs*.004)
def room(y,secs,wet,dark,pre=.025):
    n=int(fs*secs);q=np.arange(n)/fs;ir=R.standard_normal(n)*np.exp(-6.9*q/secs);ir=band(ir,120,dark);ir/=np.sqrt(np.sum(ir**2));y=np.concatenate([y,np.zeros(n)]);z=fftconvolve(y,np.concatenate([np.zeros(int(fs*pre)),ir]))[:len(y)];return y+wet*z
lo=dict([(1,74),(2,66),(3,62)])[kind]
a=say(min(lo,med*.92),.62,{1:.95,2:.91,3:.9}[kind],{1:1.06,2:1.12,3:1.16}[kind],.02)
y=press(a)
if kind>1:
    u=say(min(lo,med*.92)*.5,.5,.86,{2:1.12,3:1.16}[kind],.06);u=band(u,38,420);n=min(len(y),len(u));y=y[:n]+.3*same(u[:n],y[:n])
y=y+.5*band(y,60,170)+.34*band(y,2400,6500);y=np.tanh(1.25*y/np.abs(y).max())
y=room(np.concatenate([np.zeros(int(fs*.02)),y]),{1:.5,2:1.5,3:2.2}[kind],{1:.1,2:.2,3:.24}[kind],{1:3400,2:2400,3:2000}[kind])
if kind==3:  # the power around him: very low, rises and sinks with the line; a few small sparks
    n=len(y);q=np.arange(n)/fs;env=np.minimum(1,q/.35)*np.minimum(1,(n/fs-q)/.9);h=sum(np.sin(2*np.pi*f*q+p)*g for f,p,g in ((41,0,.5),(61.5,1,.32),(82.3,2,.16)));h*=.7+.3*np.sin(2*np.pi*5.3*q);z=band(R.standard_normal(n),35,110)*.9;sp2=np.zeros(n)
    for c in R.integers(int(fs*.1),n-int(fs*.4),9):
        m=int(fs*.03);b=R.standard_normal(m)*np.exp(-np.arange(m)/(fs*.006));sp2[c:c+m]+=b*R.uniform(.3,1)
    y=y/np.abs(y).max()*.85+env*(.05*h+.05*z/rms(z)*.25)+.035*band(sp2,1800,9000)
y=y/np.abs(y).max()*.9;wavfile.write(out,fs,(y*32767).astype(np.int16))
