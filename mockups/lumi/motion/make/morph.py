# Dense registration of two cut-outs (numpy only) and the pictures between them.
import numpy as np
from PIL import Image, ImageFilter
from gblur import blur
def size(a,w,h):
    if a.ndim==3: return np.dstack([size(a[...,i],w,h) for i in range(a.shape[2])])
    return np.asarray(Image.fromarray(a.astype('float32'),'F').resize((w,h),Image.BILINEAR if w>=a.shape[1] else Image.BOX))
def warp(a,ux,uy):
    h,w=a.shape[:2]; Y,X=np.mgrid[0:h,0:w].astype('float32')
    x=np.clip(X+ux,0,w-1.001); y=np.clip(Y+uy,0,h-1.001); x0=x.astype(int); y0=y.astype(int); fx=x-x0; fy=y-y0
    if a.ndim==3: fx=fx[...,None]; fy=fy[...,None]
    return (a[y0,x0]*(1-fx)+a[y0,x0+1]*fx)*(1-fy)+(a[y0+1,x0]*(1-fx)+a[y0+1,x0+1]*fx)*fy
def rbf(src,dst,w,h,reg=1e-2):
    """Smooth field u with src+u(src)=dst (thin plate)."""
    P=np.array(src,float); D=np.array(dst,float)-P; n=len(P); S=max(w,h); p=P/S
    def K(r2): return np.where(r2>0,r2*np.log(r2+1e-12),0)
    r2=((p[:,None]-p[None])**2).sum(-1); A=np.zeros((n+3,n+3)); A[:n,:n]=K(r2)+np.eye(n)*reg*.01; A[:n,n]=1; A[:n,n+1:]=p; A[n:,:n]=A[:n,n:].T
    b=np.zeros((n+3,2)); b[:n]=D; c=np.linalg.lstsq(A,b,rcond=None)[0]
    Y,X=np.mgrid[0:h,0:w]/S; o=np.zeros((h,w,2))
    for i in range(n): o+=K((X-p[i,0])**2+(Y-p[i,1])**2)[...,None]*c[i]
    o+=c[n]+X[...,None]*c[n+1]+Y[...,None]*c[n+2]; return o[...,0].astype('float32'),o[...,1].astype('float32')
def flow(A,B,init=None,levels=(16,8,4),iters=(140,110,70),sig=(2.6,2.6,2.4)):
    """u with A(x) ~ B(x+u): pictures as features, smoothed like a fluid sheet."""
    H,W=A.shape[:2]; ux=uy=None
    for l,n,s in zip(levels,iters,sig):
        w,h=W//l,H//l; a=blur(size(A,w,h),.7)/255; b=blur(size(B,w,h),.7)/255
        if ux is None:
            ux=uy=np.zeros((h,w),'float32')
            if init: ux=size(init[0],w,h)/l; uy=size(init[1],w,h)/l
        else: k=w/ux.shape[1]; ux=size(ux,w,h)*k; uy=size(uy,w,h)*k
        for _ in range(n):
            m=warp(b,ux,uy); d=a-m; gy,gx=np.gradient(m,axis=(0,1)); ay,ax=np.gradient(a,axis=(0,1)); gx=(gx+ax)/2; gy=(gy+ay)/2
            q=(gx**2+gy**2).sum(-1)+.35*(d**2).sum(-1)+1e-3
            vx=blur((d*gx).sum(-1)/q,1.1); vy=blur((d*gy).sum(-1)/q,1.1); L=np.maximum(np.hypot(vx,vy),1e-6); c=np.minimum(1,1.2/L)
            ux=blur(ux+vx*c*1.6,s); uy=blur(uy+vy*c*1.6,s)
    k=W/ux.shape[1]; return size(ux,W,H)*k,size(uy,W,H)*k
def inverse(ux,uy,n=12):
    ix,iy=-ux,-uy
    for _ in range(n): ix,iy=-warp(ux,ix,iy),-warp(uy,ix,iy)
    return ix,iy
def between(A,B,f,g,q,edge=.32):
    """f: A->B field on A, g: B->A field on B."""
    # what lies at x at time q came from A at x - q*f, B at x-(1-q)*g
    a=warp(A,*inverse(q*f[0],q*f[1],6)); b=warp(B,*inverse((1-q)*g[0],(1-q)*g[1],6))
    k=np.clip((q-.5)/edge+.5,0,1); k=k*k*(3-2*k); return a*(1-k)+b*k
