# Takes her two arms off every drawing and fills in the dress behind them.
import numpy as np
from PIL import Image,ImageFilter
from multiprocessing import Pool
from gblur import blur
from joints import *
F=np.load('fr.npy'); H,W=F.shape[1:3]; Y,X=np.mgrid[0:H,0:W].astype('float32')
def dist(p,q,over=0):
    d=q-p; L=max(np.hypot(*d),1); u=((X-p[0])*d[0]+(Y-p[1])*d[1])/L**2; c=np.clip(u,0,1+over/L); return np.hypot(X-p[0]-c*d[0],Y-p[1]-c*d[1]),u
def mor(m,n,big): 
    im=Image.fromarray((m*255).astype('uint8'))
    return np.asarray(im.filter(ImageFilter.MaxFilter(n) if big else ImageFilter.MinFilter(n)))>127
def biggest(m,near):
    """What hangs together with the line of the arm."""
    s=m[::3,::3]; r=near[::3,::3]&s
    while True:
        n=np.asarray(Image.fromarray((r*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)))>127; n&=s
        if (n==r).all(): break
        r=n
    return m&(np.asarray(Image.fromarray((r*255).astype('uint8')).resize((W,H),Image.BILINEAR))>20)
def one(i):
    o=F[i].astype('float32')/255; al=o[...,3]; c=o[...,:3]/np.maximum(al,.02)[...,None]; r,g,b=c[...,0],c[...,1],c[...,2]
    skin=(r-b>.03)&(r>.72); sleeve=(b-r<.30)&(b-r>-.03)&(r>.55)&(g-r<.17)
    j=dict(zip(N,J[i])); got=[]; h=np.zeros((H,W),bool)
    head=dist(j['head'],j['head'])[0]<66
    if i not in HB: head|=(dist(j['b0'],j['b1'])[0]<20)|(dist(j['b1'],j['b2'],20)[0]<22)
    for s in 'ab':
        S,E,A,K=(j[k+s] for k in ('s','e','w','f'))
        d1,u1=dist(S,E); d2,_=dist(E,A); d3,_=dist(A,K,26)
        line=((d1<27)&(u1>.02)|(d2<25))
        hand=(d3<34)
        m=((line&(sleeve|skin)&~(head&~skin&(d2>17)&(d1>17)))|(hand&(skin|(sleeve&(d2<27)))))&(al>.12)
        if got: m&=~got[0]
        core=(d1<9)&(u1>.1)|(d2<9)|(d3<9)
        m=biggest(mor(mor(m,7,1),7,0)&(al>.05),core)
        got.append(m)
    parts=[]
    for m in got:
        # with the soft edge round it, where it is not against the body
        e=mor(m,5,1)&(al>.004); k=blur(e.astype('float32'),.8); k=np.where(m,1,k*e); parts.append(k)
    both=np.maximum(*parts); hole=mor(both>.02,9,1)
    # what lies behind: carried in from the edge of the hole, from coarse to fine
    P=o*~hole[...,None]; w=(~hole).astype('float32'); fill=np.zeros_like(o); lev=[]
    a,k=P,w
    while min(a.shape[:2])>4:
        lev.append((a,k)); h2,w2=a.shape[0]//2,a.shape[1]//2; f=lambda v:v[:h2*2,:w2*2].reshape(h2,2,w2,2,*v.shape[2:]).mean((1,3)); a,k=f(a),f(k)
    est=a/np.maximum(k,1e-6)[...,None]
    for a,k in reversed(lev):
        up=np.dstack([np.asarray(Image.fromarray(est[...,q].astype('float32'),'F').resize((a.shape[1],a.shape[0]),Image.BILINEAR)) for q in range(4)])
        est=a+up*(1-k)[...,None]
    A=est[...,3]; t=np.clip((A-.45)/.2,0,1); t=t*t*(3-2*t); est=est/np.maximum(A,.02)[...,None]*t[...,None]
    body=np.where(hole[...,None],est,o)
    # Seen from near and all but still: no gap where the arms were cut from her.
    if i in (23,24): body=np.where((hole&(both<.98)&mor(~hole&(al>.5),13,1))[...,None],o,body)
    # exact again where nothing of the arms was
    return [(v*255).clip(0,255).astype('uint8') for v in (body,o*parts[0][...,None],o*parts[1][...,None])]
if __name__=='__main__':
    with Pool(5) as p: R=p.map(one,range(len(F)),1)
    np.savez_compressed('ly.npz',l=np.array(R)); bg=np.array([30,44,110]); ids=[i for i in range(len(R)) if i!=17]
    for t in range(2):
        S=Image.new('RGB',(4*495,3*620))
        for n,i in enumerate(ids[t*11:t*11+11]):
            for q,v in enumerate((R[i][0],np.maximum(R[i][1],0)+0,R[i][2])):
                if q==2: continue
                v=v if q==0 else np.where(R[i][1][...,3:]>0,R[i][1],R[i][2]); v=v.astype('float32')
                S.paste(Image.fromarray((v[...,:3]+(1-v[...,3:]/255)*bg).clip(0,255).astype('uint8')[100:910,90:1190]).resize((495,364)).crop((60,0,495,310)),(n%4*495,n//4*620+q*310))
        S.save(f'ly{t}.png')
