#!/usr/bin/env python3
"""A voice out of a memory (Mega Mylo: Loki when he is only what Mylo still remembers; owner, Dec 31: "Add reverb so we know its a fading memory"). The words stay clear in the middle, a
little thinner than life; every phrase swells up out of nothing first (the hall played backwards), behind it a long dark hall and a slow echo that walks from side to side.
memory.py <strength 1..150> in.wav out.wav   (44.1 kHz; writes STEREO; the tail after the last word is TAIL seconds; needs numpy + scipy)"""
import sys,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt,sosfilt,fftconvolve
K=int(sys.argv[1])/100;SR,a=wavfile.read(sys.argv[2]);a=a.astype(float)/32768 if a.dtype.kind=='i' else a.astype(float)
if a.ndim>1:a=a.mean(1)
f=lambda x,fr,ty:sosfilt(butter(2,fr,ty,fs=SR,output='sos'),x);rms=lambda x:np.sqrt((x**2).mean()+1e-12)
TAIL,PRE=1.7,.32;a=a/(np.abs(a).max()+1e-9);dry=a-.32*K*f(a,170,'low')  # a little less chest: he isn't quite there
x=np.r_[np.zeros(int(PRE*SR)),dry,np.zeros(int(TAIL*SR))];n=len(x);wet=f(f(x,230,'high'),3600,'low');r=np.random.default_rng(5)
def hall(sec,low):
    m=int(sec*SR);t=np.arange(m)/SR;o=np.zeros(m)
    for lo,hi,rt in ((130,500,2.6),(500,1800,2.2),(1800,low,1.3)):o+=sosfiltfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),r.standard_normal(m))*10**(-3*t/rt)
    o*=np.clip(t/.03,0,1);return o/np.sqrt((o**2).sum())
L,R=x.copy(),x.copy();E=[np.zeros(n),np.zeros(n)];g=.3*K;step=int(.38*SR)
for k in range(1,5):
    q=np.zeros(n);q[k*step:]=wet[:n-k*step];E[k%2]+=f(q,3000*.7**(k-1),'low')*g;E[1-k%2]+=f(q,3000*.7**(k-1),'low')*g*.35;g*=.55
for O,e in ((L,E[0]),(R,E[1])):
    h=fftconvolve(wet,hall(2.6,4200))[:n];h*=rms(x)/rms(h)*.62*K
    b=fftconvolve(wet[::-1],hall(.5,3600))[:n][::-1];b*=rms(x)/rms(b)*.42*K  # backwards: the swell before the word
    O+=e+h+b
o=np.stack([L,R],1);t=np.arange(n)/SR;o*=np.clip((n/SR-t)/.9,0,1)[:,None]**1.4*np.clip(t/.05,0,1)[:,None]
wavfile.write(sys.argv[3],SR,(o/np.abs(o).max()*.85*32767).astype(np.int16))
