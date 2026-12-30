# calm.py in out.wav [middle in Hz, 0 = keep] [squeeze 0..1] : a spoken line that sings too much, made calmer. Only the melody is touched (Praat overlap-add; needs praat-parselmouth): the swings get smaller
# round their middle, the middle can move by up to 4 half tones. Tone colour, words and pace stay. Used for four of Amber's lines in Mega Mylo (Dec 30).
import sys,numpy as np,parselmouth as pm,subprocess
from parselmouth.praat import call
def calm(p,out,hz=None,sq=.6,lim=4):
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','44100','-f','f64le','-'],capture_output=True).stdout;x=np.frombuffer(b,np.float64);s=pm.Sound(x,44100)
    m=call(s,'To Manipulation',.01,85,600);pt=call(m,'Extract pitch tier');n=call(pt,'Get number of points')
    if n<4:return None
    T=[call(pt,'Get time from index',i) for i in range(1,n+1)];F=np.array([call(pt,'Get value at index',i) for i in range(1,n+1)]);st=12*np.log2(F/100);md=np.median(st)
    # octave slips of the tracker stay out of it
    ok=np.abs(st-md)<14;to=md if hz is None else 12*np.log2(hz/100);sh=np.clip(to-md,-lim,lim);new=md+sh+(st-md)*sq;new=np.where(ok,new,st+sh)
    call(pt,'Remove points between',0,s.duration+1)
    for t,v in zip(T,new):call(pt,'Add point',t,float(100*2**(v/12)))
    call([m,pt],'Replace pitch tier');o=call(m,'Get resynthesis (overlap-add)');y=o.values[0];y=y/max(1,np.abs(y).max()*1.02)
    from scipy.io import wavfile;wavfile.write(out,44100,(y*32000).astype(np.int16));return round(float(100*2**(md/12))),round(float(sh),1)
if __name__=='__main__':print(calm(sys.argv[1],sys.argv[2],float(sys.argv[3]) if len(sys.argv)>3 and float(sys.argv[3]) else None,float(sys.argv[4]) if len(sys.argv)>4 else .6))
