# What is left of the way between two drawings once the bones have carried them.
import numpy as np,time
from multiprocessing import Pool
from morph import *
from joints import *
F=np.load('ly.npz')['l'][:,0]; W,H=500,320
def shifted(i):
    a=F[i]; d=SHIFT.get(i,0); return np.roll(a,d,1) if d else a
def pair(i):
    if np.array_equal(F[i],F[i+1]): return i
    A,C=size(shifted(i),W,H),size(shifted(i+1),W,H); Y,X=np.mgrid[0:H,0:W]*3.+1.
    w=power(i,i+1); w[[2,3,4,5,6,7]]=0; f0=field(X,Y,J[i],J[i+1],w); g0=field(X,Y,J[i+1],J[i],w)
    k=dict(levels=(4,2),iters=(60,24),sig=(2.4,2.2))
    f=flow(A,C,init=[v/3 for v in f0],**k); g=flow(C,A,init=[v/3 for v in g0],**k)
    lim=lambda v,m=36: v*np.minimum(1,m/np.maximum(np.hypot(*v),1e-6))
    f=lim(np.array(f)*3-np.array(f0)); g=lim(np.array(g)*3-np.array(g0))
    np.savez(f'res{i}.npz',f=f.astype('float32'),g=g.astype('float32')); return i
if __name__=='__main__':
    t=time.time()
    with Pool(5) as p: print(p.map(pair,range(len(F)-1),1),round(time.time()-t))
