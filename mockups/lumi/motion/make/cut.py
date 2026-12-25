# Cuts Lumi out of the frame sheets: cells -> premultiplied RGBA on one canvas, soles at a fixed point.
import numpy as np, json, sys
from PIL import Image, ImageFilter
CX='../cx/'; CW,CH=1200,900   # canvas; body scaled to one height
GX,GY=600,850
T={'fA':(3,2,[.95,1.05,1.12,1.26,1.39,1.54]),'fB':(3,2,[1.68,1.75,1.82,1.89,1.96,2.07]),'fC':(2,2,[2.18,2.32,2.46,2.64]),
   'fD':(2,2,[2.80,3.00,3.12,3.20]),'fE':(2,2,[3.27,3.34,3.40,3.46]),'fF':(2,2,[3.53,3.60,3.69,3.78]),'fG':(1,2,[3.78,4.16])}
from gblur import blur
def cells(d):
    c,r,ts=T[d]; im=Image.open(f'{CX}{d}/out.png').convert('RGB'); A=np.asarray(im).astype('float32')
    h,w=A.shape[0]//r,A.shape[1]//c
    for i,t in enumerate(ts):
        x,y=i%c*w,i//c*h; yield t,A[y:y+h,x:x+w]
def cut(a):
    e=np.concatenate([a[:6].reshape(-1,3),a[:,:4].reshape(-1,3),a[:,-4:].reshape(-1,3)]); B=np.median(e,0)
    d=np.sqrt(((a-B)**2*np.array([1,1,.8])).sum(-1)); al=np.clip((d-14)/(46-14),0,1)
    # keep the big connected thing only: label by flood on a small copy
    sm=np.asarray(Image.fromarray((al*255).astype('uint8')).resize((a.shape[1]//4,a.shape[0]//4),Image.BOX))>90
    lab=np.zeros(sm.shape,int); n=0; best=(0,0)
    for s in zip(*np.nonzero(sm)):
        if lab[s]: continue
        n+=1; st=[s]; lab[s]=n; k=0
        while st:
            y,x=st.pop(); k+=1
            for v,u in ((y+1,x),(y-1,x),(y,x+1),(y,x-1),(y+1,x+1),(y-1,x-1),(y+1,x-1),(y-1,x+1)):
                if 0<=v<sm.shape[0] and 0<=u<sm.shape[1] and sm[v,u] and not lab[v,u]: lab[v,u]=n; st.append((v,u))
        best=max(best,(k,n))
    m=np.asarray(Image.fromarray(((lab==best[1])*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).resize((a.shape[1],a.shape[0]),Image.BILINEAR))/255.
    al=al*(m>.2)
    F=np.where(al[...,None]>.02,(a-(1-al[...,None])*B)/np.maximum(al[...,None],.02),0); F=np.clip(F,0,255)
    return np.dstack([F*al[...,None],al*255]),B
def bbox(p):
    m=p[...,3]>120; ys=np.nonzero(m.any(1))[0]; xs=np.nonzero(m.any(0))[0]; return xs[0],ys[0],xs[-1],ys[-1]
if __name__=='__main__':
    out=[]
    for d in T:
        for t,a in cells(d):
            p,B=cut(a); out.append((d,t,p)); print(d,t,B.astype(int),bbox(p),a.shape[:2])
    np.save('cells.npy',np.array(out,dtype=object),allow_pickle=True)
