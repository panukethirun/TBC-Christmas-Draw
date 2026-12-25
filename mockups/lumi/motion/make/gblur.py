import numpy as np
def blur(a,r):
    a=np.asarray(a,'float32')
    if r<=0: return a
    n=max(1,int(np.ceil(r*2.6))); k=np.exp(-.5*(np.arange(-n,n+1)/r)**2).astype('float32'); k/=k.sum()
    for ax in (0,1):
        p=[(0,0)]*a.ndim; p[ax]=(n,n); q=np.pad(a,p,mode='edge'); o=np.zeros_like(a)
        for i,w in enumerate(k):
            s=[slice(None)]*a.ndim; s[ax]=slice(i,i+a.shape[ax]); o+=w*q[tuple(s)]
        a=o
    return a
