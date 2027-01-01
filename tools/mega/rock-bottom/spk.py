# spk.py files… : pitch + how alike each voice is to Mylo's ordinary lines (speaker model)
import sys,os,subprocess,json,numpy as np,sherpa_onnx,pyworld as W
S=os.environ['S']
ex=[sherpa_onnx.SpeakerEmbeddingExtractor(sherpa_onnx.SpeakerEmbeddingExtractorConfig(model=S+'/'+m,num_threads=1)) for m in ('wespeaker_en_voxceleb_resnet34_LM.onnx','3dspeaker_speech_campplus_sv_en_voxceleb_16k.onnx')]
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,'<f4')
def emb(x):
    o=[]
    while len(x)<16000*3: x=np.concatenate([x,x])
    for e in ex:
        s=e.create_stream();s.accept_waveform(16000,x);s.input_finished();v=np.array(e.compute(s));o.append(v/np.linalg.norm(v))
    return o
def pitch(x):
    q,t=W.harvest(x.astype(float),16000,f0_floor=50,f0_ceil=500,frame_period=10);v=q[q>0];return v if len(v) else np.array([0.])
if __name__=='__main__':
    R=json.load(open(S+'/rc/ref.json')) if os.path.exists(S+'/rc/ref.json') else None
    for f in sys.argv[1:]:
        x=load(f);v=pitch(x);e=emb(x);print('%-26s %4.1fs %4.0f Hz (%3.0f-%3.0f)'%(os.path.basename(f),len(x)/16000,np.median(v),*np.percentile(v,[10,90])),' '.join('%.2f'%float(np.dot(a,np.array(b))) for a,b in zip(e,R)) if R else '')
