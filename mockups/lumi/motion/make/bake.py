import numpy as np,json,os
from PIL import Image
from gblur import blur
from frames import L
from bake_to import O; os.makedirs(O,exist_ok=True)
Q=np.load('ly.npz')['l']; F=Q[:,0]; n=len(F); w,h=250,160
def small(a):
    a=np.asarray(a,'float32'); k=a.shape[0]//h; return a[:h*k,:w*k].reshape(h,k,w,k).mean((1,3))
def cloth(i):
    a=F[i].astype('float32')/255; al=a[...,3]; c=a[...,:3]/np.maximum(al,.02)[...,None]; r,g,b=c[...,0],c[...,1],c[...,2]
    m=((b-r>.16)&(b-g>.10)&(al>.5)).astype('float32')     # pale blue: the cape, not the teal dress
    m=blur(small(m[:960]),1.6); m=blur((m>.45).astype('float32'),2.2)
    Y,X=np.mgrid[0:h,0:w]*6.; d=np.hypot(X-640,Y-330); return m*np.clip((d-110)/160,0,1)

def save(p,name):
    m=p[...,3]>3; ys=np.nonzero(m.any(1))[0]; xs=np.nonzero(m.any(0))[0]; x0,y0,x1,y1=max(xs[0]-3,0),max(ys[0]-3,0),min(xs[-1]+4,1500),min(ys[-1]+4,960)
    p=p[y0:y1,x0:x1].astype('float32'); al=p[...,3:]/255; q=np.dstack([np.where(al>0,p[...,:3]/np.maximum(al,1/255),0).clip(0,255),p[...,3]]).astype('uint8')
    Image.fromarray(q,'RGBA').save(O+name,quality=93,alpha_quality=100,method=4); return dict(file=name,at=[int(v) for v in (x0,y0,x1-x0,y1-y0)])
for f in os.listdir(O): os.remove(O+f)
layers=[]
for i in range(n):
    if i and np.array_equal(F[i],F[i-1]): layers.append(layers[-1]); continue
    layers.append([save(Q[i,k],f'{i:02d}{"_ab"[k]}.webp') for k in range(3)])
from joints import *
M=[cloth(i) for i in range(n)]; out=b''
for i in range(n-1):
    if np.array_equal(F[i],F[i+1]): f=[np.zeros((h,w))]*4
    else: z=np.load(f'res{i}.npz'); f=[v[::2,::2]*.25+v[1::2,::2]*.25+v[::2,1::2]*.25+v[1::2,1::2]*.25 for v in (*z['f'],*z['g'])]
    # what is left of the way, in thirds of a px, and where the cloth is
    out+=(np.dstack(f)*3).round().clip(-127,127).astype('i1').tobytes()+(np.dstack([M[i],M[i+1]])*127).round().astype('i1').tobytes()
open(O+'ways.bin','wb').write(out)
json.dump(dict(W=1500,H=960,w=w,h=h,tall=720,foot=[600,900],times=[round(l[0]*1000) for l in L],layers=layers,body=BODY,arms=[ARMS['a'],ARMS['b']],names=N,joints=J.astype(int).tolist(),
  bones=[[N.index(a),N.index(b),r] for a,b,r in B],power=[[round(float(v),3) for v in power(i,i+1)] for i in range(n-1)]),open(O+'bones.json','w'))
print(len(out),sum(os.path.getsize(O+f) for f in os.listdir(O)))
