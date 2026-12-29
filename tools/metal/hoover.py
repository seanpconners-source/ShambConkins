#!/usr/bin/env python3
"""Lord Suckulon's throat (owner, Dec 29: "more vacuumy... a hoovery synth under it... more devilish, an octave below it at the same time").
hoover.py <strength 1..3> in.wav out.wav   (44.1 kHz mono; needs numpy + scipy, ffmpeg with rubberband)
Four layers that all say the same words: the voice, a little deeper; the same voice an OCTAVE BELOW, driven; the words spoken BY A VACUUM CLEANER (a vocoder: the motor,
its turbine and the rush of air take the shape of the voice); and the motor itself, which starts before him, strains under every word and runs down after him."""
import sys,subprocess,os,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,sosfiltfilt
K=int(sys.argv[1]);src,out=sys.argv[2:4];SR=44100
def rb(p,f=None):
    t=out+'.rb.wav';subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-af',f'rubberband=pitch={p}'+(f':formant={f}' if f else ''),'-ac','1','-ar',str(SR),'-c:a','pcm_s16le',t],check=True);r,a=wavfile.read(t);os.remove(t);return a.astype(float)/32768
def bp(x,a,b,n=2,zero=False):return (sosfiltfilt if zero else sosfilt)(butter(n,[a,b],'band',fs=SR,output='sos'),x)
lp=lambda x,f,n=2:sosfilt(butter(n,f,fs=SR,output='sos'),x)
env=lambda x,f:np.maximum(0,sosfiltfilt(butter(2,f,fs=SR,output='sos'),np.abs(x)))
PRE,POST=int(.16*SR),int(.55*SR)
v=rb(.88);d=rb(.5,'preserved');n=min(len(v),len(d));v,d=v[:n],d[:n];pk=np.abs(v).max()+1e-9;v/=pk;d/=np.abs(d).max()+1e-9
pad=lambda x:np.concatenate([np.zeros(PRE),x,np.zeros(POST)]);v,d=pad(v),pad(d);N=len(v);t=np.arange(N)/SR;rng=np.random.default_rng(7)
e=env(v,9);e/=e.max()+1e-9
# the motor: 55 Hz, spins up, drops a little under load, runs down at the end
spin=np.clip(t/.2,0,1)**.6*np.clip((t[-1]-t)/.5,0,1)**.7;f=55*(.35+.65*spin)*(1-.07*e);ph=2*np.pi*np.cumsum(f)/SR
saw=lambda p:2*((p/(2*np.pi))%1)-1
mot=saw(ph)+.8*saw(ph*1.006+1)+.6*saw(ph*2.003)+.35*np.sin(ph*21+3*np.sin(ph*.5))+.22*np.sin(ph*33.1)
air=rng.standard_normal(N);air=bp(air,350,6500,1)*1.3
car=mot*.55+air*.5
# the words, spoken by it
E=np.geomspace(110,7600,27);w=np.zeros(N)
for a,b in zip(E[:-1],E[1:]):
    c=bp(car,a,b);c/=np.sqrt(np.mean(c**2))+1e-9;w+=c*env(bp(v,a,b),32)*(max(a,250)/250)**.45  # brighter upstairs: a phone has no bass
w/=np.abs(w).max()+1e-9
sub=np.tanh(lp(d,1500)*3)*.8
bed=bp(mot*.5+air*.32,70,4200,1);bed/=np.abs(bed).max()+1e-9
L=[(.0,.0,.0,.0),(1,.34,.42,.055),(1,.46,.66,.085),(.8,.62,1.0,.13)][K]
y=L[0]*v+L[1]*sub+L[2]*w+L[3]*bed*spin*(.55+1.1*e)
# the pipe he speaks through, and a room as big as the bag
for ms,g in ((7,.24),(13,-.16)):
    k=int(ms*SR/1000);y[k:]+=g*y[:-k]
z=y.copy()
for ms,g in ((67,.1),(127,.07),(211,.04)):
    k=int(ms*SR/1000);z[k:]+=g*y[:-k]
z=np.tanh(z*1.15);z*=.8/np.abs(z).max();wavfile.write(out,SR,(z*32767).astype(np.int16))
