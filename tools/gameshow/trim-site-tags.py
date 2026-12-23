#!/usr/bin/env python3
"""Cut the sound site's own tag off clips that came from a soundboard site: a short ring, or a voice saying the site's name, glued to
the FRONT of nearly every download (about 22 different ones), each followed by digital silence.

  python3 -I tools/gameshow/trim-site-tags.py [--dry] <clips.mp3 ...>        (needs numpy, ffmpeg)

A tag is found by matching: the same waveform at the start of two or more different clips. So give it a whole board at a time.
Clips without a match are left alone and listed. Run it once per download: a second run can match two clips that say the same words."""
import os,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
SR=16000;W=320;K=8192
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float64)
def ends(A):
    S=[max(0,(np.flatnonzero(np.abs(a)>150)[:1].tolist() or [0])[0]-80) for a in A]
    H=np.stack([np.pad(a[s:s+3200],(0,3200-len(a[s:s+3200]))) for a,s in zip(A,S)]);nh=np.linalg.norm(H,axis=1)+1;X=np.fft.rfft(H,K);out=[]
    for i,a in enumerate(A):
        c=np.fft.irfft(X[i][None]*np.conj(X),K);c=np.concatenate([c[:,-1000:],c[:,:1000]],1);lag=c.argmax(1)-1000;r=c.max(1)/(nh[i]*nh);e=[]
        for j in np.flatnonzero(r>.6):
            if j==i:continue
            b=A[j];oi,oj=S[i]+max(lag[j],0),S[j]+max(-lag[j],0);n=min(len(a)-oi,len(b)-oj,SR*3);end=miss=0
            for k in range(0,n-W,W):
                u,v=a[oi+k:oi+k+W],b[oj+k:oj+k+W];nu,nv=np.linalg.norm(u),np.linalg.norm(v)
                if max(nu,nv)<W**.5*40:continue
                q=u@v/(nu*nv+1)
                if q>.9 or q>.7 and .4<nu/nv<2.5:end=k+W;miss=0
                else:
                    miss+=1
                    if miss>1:break
            if end:e.append(oi+end)
        out.append(sorted(e)[len(e)//2] if e else None)
    return out
def cut_at(a,e):  # the quiet after the tag (nearly always digital silence), then where the real sound starts
    h=80;lv=np.array([np.abs(a[i:i+h]).max() for i in range(0,len(a)-h,h)]);k=max(0,e//h-4)
    for quiet in (12,60,200):
        for i in range(k,min(len(lv)-6,k+130)):
            if (lv[i:i+6]<=quiet).all():
                j=i+6
                while j<len(lv) and lv[j]<=quiet:j+=1
                return max(i,j-4)*h/SR if j<len(lv) else None
    return None
def main():
    dry='--dry' in sys.argv;F=[f for f in sys.argv[1:] if f[0]!='-'];A=list(ThreadPoolExecutor(4).map(load,F));E=ends(A);left=[]
    def one(i):
        f,a,e=F[i],A[i],E[i];c=cut_at(a,e) if e else None;name=os.path.basename(f)
        if c is None or len(a)/SR-c<.25:left.append(name);return
        if not dry:
            t=f+'.tmp.mp3';subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',f'atrim=start={c:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.008','-map_metadata','-1','-c:a','libmp3lame','-q:a','2',t],check=True);os.replace(t,f)
        return f'{name}: tag {e/SR:.2f}s, cut {c:.2f}s of {len(a)/SR:.2f}s'
    for r in ThreadPoolExecutor(3).map(one,range(len(F))):
        if r:print(r)
    print('left alone:',', '.join(left) or 'none')
if __name__=='__main__':main()
