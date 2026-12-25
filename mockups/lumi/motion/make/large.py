# The drawings that are seen from near, once more and larger, in place of those of bake.py.
import numpy as np,json,os
from multiprocessing import Pool
from PIL import Image,ImageFilter
from gblur import blur
from frames import placed
from bake_to import O
K=1.8; NEAR=range(13,25)
def crisp(im):
    """Pulls the soft edges of an enlarged drawing together towards their middle."""
    a=np.asarray(im).astype('float32'); h,w=a.shape[:2]; Y,X=np.mgrid[0:h,0:w].astype('float32')
    for _ in range(3):
        v=a@np.array([.3,.5,.2,.25],'float32'); gy,gx=np.gradient(blur(v,1.)); m=np.hypot(gx,gy); m=m/(m+8); ey,ex=np.gradient(blur(m,1.6))
        k=3*np.minimum(1,.7/np.maximum(np.hypot(ex,ey)*3,1e-6)); x=np.clip(X-ex*k,0,w-1.01); y=np.clip(Y-ey*k,0,h-1.01)
        x0,y0=x.astype(int),y.astype(int); fx,fy=(x-x0)[...,None],(y-y0)[...,None]
        a=(a[y0,x0]*(1-fx)+a[y0,x0+1]*fx)*(1-fy)+(a[y0+1,x0]*(1-fx)+a[y0+1,x0+1]*fx)*fy
    return Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA').filter(ImageFilter.UnsharpMask(2.2,70,1))
def up(a): return np.dstack([np.asarray(Image.fromarray(a[...,q]).resize((int(a.shape[1]*K),int(a.shape[0]*K)),Image.BICUBIC)) for q in range(a.shape[2])]).astype('float32')
def one(i):
    small=placed(i).astype('float32'); l=LY[i].astype('float32'); big=placed(i,K,crisp).astype('float32'); out=[]
    for part in range(3):
        name,at=LAY[i][part]['file'],LAY[i][part]['at']
        if part: k=l[part][...,3]/np.maximum(small[...,3],1); k=up((k.clip(0,1)*255).astype('uint8')[...,None])/255; p=big*k
        else:
            # as it was drawn, but for what is filled in behind the arms
            same=(np.abs(l[0]-small).max(-1)<3).astype('float32'); m=np.asarray(Image.fromarray((same*255).astype('uint8')).filter(ImageFilter.MinFilter(5))); m=up(m[...,None])/255; p=big*m+up(l[0].astype('uint8'))*(1-m)
        x,y,w,h=[int(round(v*K)) for v in at]; p=p[y:y+h,x:x+w]; al=p[...,3:]/255
        q=np.dstack([np.where(al>0,p[...,:3]/np.maximum(al,1/255),0).clip(0,255),p[...,3]]).clip(0,255).astype('uint8')
        Image.fromarray(q,'RGBA').save(O+name,quality=90,alpha_quality=95,method=4); out.append(os.path.getsize(O+name))
    return out
LY=np.load('ly.npz')['l']; LAY=json.load(open(O+'bones.json'))['layers']
if __name__=='__main__':
    todo=[i for i in NEAR if LAY[i][0]['file'].startswith(f'{i:02d}')]
    with Pool(4) as p: print(sum(map(sum,p.map(one,todo,1))))
