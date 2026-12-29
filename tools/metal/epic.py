#!/usr/bin/env python3
"""A title call in a cathedral (owner, Dec 29: "add some reverb and delay to make it sound more epic"): the word itself stays dry and in front, behind it an echo that walks from
one side to the other, each time darker and softer, and a long stone hall.
epic.py <strength 1..200> in.wav out.wav   (44.1 kHz; writes STEREO; needs numpy + scipy)"""
import sys,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt,sosfilt,fftconvolve
K=int(sys.argv[1])/100;SR,a=wavfile.read(sys.argv[2]);a=a.astype(float)/32768 if a.dtype.kind=='i' else a.astype(float)
if a.ndim>1:a=a.mean(1)
f=lambda x,fr,ty:sosfilt(butter(2,fr,ty,fs=SR,output='sos'),x)
a=a/(np.abs(a).max()+1e-9);body=f(a,230,'low');dry=a+.35*K*body  # a little more chest
TAIL=int(SR*3.4);n=len(a)+TAIL;D=np.r_[dry,np.zeros(TAIL)];L=D.copy();R=D.copy();r=np.random.default_rng(11)
# echo, left right left right: .31 s apart
wet=f(f(np.r_[a,np.zeros(TAIL)],260,'high'),4200,'low');step=int(.31*SR);E=[np.zeros(n),np.zeros(n)];g=.42*K
for k in range(1,7):
    q=np.zeros(n);q[k*step:]=wet[:n-k*step];q=f(q,max(1100,4200*.74**(k-1)),'low');E[k%2]+=q*g;E[1-k%2]+=q*g*.3;g*=.56
# the hall: 40 ms of nothing, a few first walls, then dense and slowly darker (3 s)
def hall():
    m=int(3.2*SR);t=np.arange(m)/SR;o=np.zeros(m)
    for lo,hi,rt in ((120,500,3.2),(500,2000,2.6),(2000,5000,1.7),(5000,10000,.9)):
        o+=sosfiltfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),r.standard_normal(m))*10**(-3*t/rt)
    o*=np.clip(t/.05,0,1);o/=np.sqrt((o**2).sum())
    for d in (.013,.021,.034,.047,.062,.081):o[int((d+r.random()*.004)*SR)]+=.16*(1 if r.random()>.5 else -1)*(1-d*5)
    return np.r_[np.zeros(int(.04*SR)),o]
src=np.r_[a,np.zeros(TAIL)]+.5*(E[0]+E[1]);src=f(src,180,'high')
for O,e in ((L,E[0]),(R,E[1])):
    h=fftconvolve(src,hall())[:n];h*=np.sqrt((a**2).mean())/np.sqrt((h[:len(a)]**2).mean()+1e-12)*.5*K;O+=e+h
o=np.stack([L,R],1);t=np.arange(n);o*=np.clip((n-t)/(SR*.9),0,1)[:,None]**1.5
wavfile.write(sys.argv[3],SR,(o/np.abs(o).max()*.85*32767).astype(np.int16))
