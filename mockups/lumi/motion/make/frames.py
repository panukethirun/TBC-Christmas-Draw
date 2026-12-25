# Lumi, from the sheets in ../frames to src/assets/lumi. In an empty folder for what comes between
# (large), with M this folder:  for f in frames layers res bake large; do python3 $M/$f.py; done
import os,numpy as np
from PIL import Image,ImageFilter
from cut import cut,blur
CW,CH,GX,GY=1500,960,640,900
SHEETS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../frames/')
NAMES=dict(fA='1-appear',fB='2-bloom',fC='3-gather',fE='4-windup',fH='5-release',fJ='0-open')
# time, sheet, cols, rows, cell, scale, lift, flat background
# The first two lie far before the scene and are no longer seen: she is not in the celebration.
L=[(-10.0,'fA',3,2,3),(-9.8,'fB',3,2,0),(0.95,'fJ',2,2,0),(1.3,'fJ',2,2,1),(1.7,'fJ',2,2,2),(2.0,'fB',3,2,1),(2.09,'fB',3,2,2),(2.18,'fB',3,2,3),(2.28,'fB',3,2,4),(2.48,'fB',3,2,5),(2.62,'fC',2,2,0),(2.74,'fC',2,2,1),(2.85,'fC',2,2,2),(3.0,'fC',2,2,3),(3.28,'fC',2,2,3),(3.4,'fE',2,2,2),(3.5,'fE',2,2,0),(3.62,'fE',2,2,1),(3.75,'fH',2,2,0),(3.86,'fH',2,2,1),(3.96,'fH',2,2,2),(4.64,'fH',2,2,3)]
SC={'fA':720/422,'fB':720/422,'fC':720/577,'fE':720/577,'fH':1.26,'fJ':1.33,'gather2':720/416,'windup':720/412,'release':720/412}
def cut2(a,right=None):
    """The same over a painted sky and plain: the background of every row is taken from its two ends."""
    h,w=a.shape[:2]; a=a.copy(); n=26
    l=np.median(a[:,8:8+n],1); r=np.median(a[:,-8-n:-8],1)
    if right: r=l
    B=l[:,None]+(r-l)[:,None]*np.linspace(0,1,w)[None,:,None]
    B=np.dstack([blur(B[...,i],1.5) for i in range(3)])
    d=np.sqrt(((a-B)**2).sum(-1)); al=np.clip((d-34)/(74-34),0,1); bg=np.abs((a[...,2]-a[...,1])-(B[...,2]-B[...,1])); al[250:]=np.maximum(al,np.clip((bg-20)/22,0,1))[250:]; al[421:]=0
    if right: al[:, right:]=0
    return a,al,B
def keep(al):
    H,W=al.shape; k=3; sm=np.asarray(Image.fromarray((al*255).astype('uint8')).resize((W//k,H//k),Image.BOX))>100
    lab=np.zeros(sm.shape,int); n=0; best=(0,0)
    for s in zip(*np.nonzero(sm)):
        if lab[s]: continue
        n+=1; st=[s]; lab[s]=n; c=0
        while st:
            y,x=st.pop(); c+=1
            for v,u in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                if 0<=v<sm.shape[0] and 0<=u<sm.shape[1] and sm[v,u] and not lab[v,u]: lab[v,u]=n; st.append((v,u))
        best=max(best,(c,n))
    from PIL import ImageFilter
    return np.asarray(Image.fromarray(((lab==best[1])*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).resize((W,H),Image.BILINEAR))/255.
def get(i):
    t,d,c,r,n=L[i]; A=np.asarray(Image.open(f'{SHEETS}{NAMES[d]}.webp').convert('RGB')).astype('float32'); h,w=A.shape[0]//r,A.shape[1]//c
    # The raised hand of the last one reaches above its cell.
    up=30 if (d,n)==('fH',3) else 0
    a=A[n//c*h-up:n//c*h+h,n%c*w:n%c*w+w]
    if d[0]=='f': return cut(a)[0]
    a=a[5:-5,6:-6]; a,al,B=cut2(a,None); al=al*(keep(al)>.3)
    F=np.where(al[...,None]>.02,(a-(1-al[...,None])*B)/np.maximum(al[...,None],.02),0).clip(0,255); return np.dstack([F*al[...,None],al*255])
def fit(i):
    """The drawing, its scale and where its corner goes on the canvas."""
    t,d,c,r,n=L[i]; p=get(i); s=SC[d]; m=p[...,3]>150; ys=np.nonzero(m.sum(1)>3)[0]; y1=ys[-1]
    band=m[y1-int(20*1.7/s):y1+1].any(0); xs=np.nonzero(band)[0]
    cl=np.split(xs,np.nonzero(np.diff(xs)>8)[0]+1); cl=[q for q in cl if len(q)>8]; ax=(cl[0][0]+cl[0][-1])/2; lift={0:26}.get(i,0)
    return p.clip(0,255),s,int(round(GX-120-ax*s)),int(round(GY-y1*s-lift))
def placed(i,K=1,sharp=lambda im:im.filter(ImageFilter.UnsharpMask(1.6,70,1))):
    """On the canvas, K times as large. The drawings are enlarged: sharp makes their lines crisp again."""
    p,s,x,y=fit(i); w2,h2=int(int(p.shape[1]*s)*K),int(int(p.shape[0]*s)*K)
    im=Image.merge('RGBA',[Image.fromarray(p[...,q].astype('uint8')).resize((w2,h2),Image.LANCZOS) for q in range(4)])
    q=np.asarray(sharp(im)).copy(); q[...,:3]=np.minimum(q[...,:3],q[...,3:]); o=Image.new('RGBA',(int(CW*K),int(CH*K))); o.paste(Image.fromarray(q,'RGBA'),(int(x*K),int(y*K))); return np.asarray(o)
if __name__=='__main__':
    np.save('fr.npy',np.array([placed(i) for i in range(len(L))]))
