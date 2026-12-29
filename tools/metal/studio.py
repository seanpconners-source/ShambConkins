#!/usr/bin/env python3
"""A voice that was recorded on a phone, made to sound like the microphone everybody else had (owner, Dec 29: Sean's and Amber's quiet lines "sound tinny").
studio.py <strength 1..100> in.wav out.wav   (44.1 kHz mono; needs numpy + scipy)
Measured against Mylo, KC and the narrator, a phone voice has a hump at 600-1800 Hz, no warmth below 350 Hz and nothing above 9 kHz. So: (1) every third of an octave goes most
of the way to their curve, never more than 9 dB; (2) the missing air on top is made from the voice's own upper edge, following it word by word; (3) a light, slow compressor."""
import sys,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt,firwin2,fftconvolve
K=int(sys.argv[1])/100;src,out=sys.argv[2:4];SR,a=wavfile.read(src);a=a.astype(float)/32768 if a.dtype.kind=='i' else a.astype(float)
# how loud each band is in the good voices, dB under the whole (mean of Mylo, KC and the narrator, speech only)
C=np.array([85,160,275,475,800,1400,2400,3750,5500,7750,11000]);T=np.array([-22,-14.5,-8.3,-9,-12,-12.8,-16.6,-18.2,-20,-19.4,-21.5])
E=np.array([50,120,200,350,600,1000,1800,3000,4500,6500,9000,13000])
def bands(x,n=2048):
    if len(x)<n*3:x=np.pad(x,(0,n*3))
    f=np.lib.stride_tricks.sliding_window_view(x,n)[::256]*np.hanning(n);P=np.abs(np.fft.rfft(f))**2;e=P.sum(1);s=P[e>np.percentile(e,45)].mean(0);fr=np.fft.rfftfreq(n,1/SR)
    return np.array([10*np.log10(s[(fr>=l)&(fr<h)].sum()+1e-12) for l,h in zip(E[:-1],E[1:])])-10*np.log10(s.sum()+1e-12)
hp=lambda x,f:sosfiltfilt(butter(2,f,'high',fs=SR,output='sos'),x)
bp=lambda x,l,h:sosfiltfilt(butter(3,[l,h],'band',fs=SR,output='sos'),x)
env=lambda x,f:np.maximum(0,sosfiltfilt(butter(2,f,fs=SR,output='sos'),np.abs(x)))
a=hp(a,70)
for go in (.75,.5):
    g=np.clip((T-bands(a))*go*K,-9,9);g[0]=min(g[0],2);g=np.convolve(np.pad(g,1,'edge'),[.2,.6,.2],'valid');g[-1]=min(g[-1],6)
    f=np.concatenate([[0,40],C,[16000,SR/2]]);h=np.concatenate([[0,g[0]-6],g,[g[-1]-4,-30]]);F=np.geomspace(40,16000,160);H=np.interp(np.log(F),np.log(np.maximum(f[1:-1],1)),h[1:-1])
    a=fftconvolve(a,firwin2(2047,np.concatenate([[0],F/(SR/2),[1]]),10**(np.concatenate([[H[0]-12],H,[-40]])/20)),'same')
# air: the edge of the voice (3.5-7.5 kHz) bent into its own overtones, plus a breath of noise shaped by it
e=bp(a,3500,7500);n=np.random.default_rng(5).standard_normal(len(a));up=bp(np.abs(e)*np.sign(e)*np.abs(e)**.0+np.abs(e),8000,15500);up/=np.sqrt(np.mean(up**2))+1e-9;br=bp(n,8000,15500)*env(e,28);br/=np.sqrt(np.mean(br**2))+1e-9
air=(.55*up*env(e,40)/(env(e,40).max()+1e-9)+.6*br*(env(e,40)/(env(e,40).max()+1e-9))**.5);b=bands(a);have=b[-1];want=max(have,b[-2]-2.5);ref=10*np.log10(np.mean(a**2)+1e-12)
if want>have+1:
    air/=np.sqrt(np.mean(air**2))+1e-9;a=a+air*10**((ref+min(want,-19)-2)/20)*K
# slow, light compressor: quiet words come closer
l=20*np.log10(env(a,11)+1e-5);top=np.percentile(l,96);r=np.clip(top-l,0,14)*.3*np.clip((l-(top-38))/12,0,1);r=sosfiltfilt(butter(1,7,fs=SR,output='sos'),r);a=a*10**(r/20)
wavfile.write(out,SR,(np.clip(a/(np.abs(a).max()+1e-9)*.8,-1,1)*32767).astype(np.int16))
