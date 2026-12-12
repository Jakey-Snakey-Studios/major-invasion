import numpy as np
from PIL import Image
D='/mnt/user-data/uploads/Game Assets/_claude_tmp/expl/frames/'
fr=[np.asarray(Image.open(D+f'f_{f:02d}.png').convert('RGBA')).astype(np.float32)/255 for f in range(3,39)]
L=[ (0.3*f[...,0]+0.59*f[...,1]+0.11*f[...,2]) for f in fr]
w=[np.clip((f[...,0]-f[...,2])*3,0,1) for f in fr]
print('L max per frame',[round(float(l[f[...,3]>0.05].max()),2) if (f[...,3]>0.05).any() else 0 for l,f in zip(L,fr)][:36])
gmax=max(float((l*ww).max()) for l,ww in zip(L,w))
stops=np.array([0,0.25,0.5,0.75,0.9,1.0]);cols=np.array([[0.07,0.065,0.06],[0.45,0.06,0.02],[0.95,0.32,0.05],[1,0.62,0.16],[1,0.85,0.45],[1,0.97,0.82]])
out=[]
for f,l,ww in zip(fr,L,w):
    h=np.clip(l*ww/gmax*1.25,0,1)**0.8
    c=np.stack([np.interp(h,stops,cols[:,k]) for k in range(3)],-1)
    smoke=np.stack([np.full_like(l,0.07)+l*0.15]*3,-1)
    m=np.clip(ww*1.6,0,1)[...,None]
    rgb=smoke*(1-m)+c*m
    a0=np.clip((f[...,3]-0.07)/0.5,0,1);a0=a0*a0*(3-2*a0);a=np.clip(a0+h*0.3*a0,0,1)
    out.append(np.dstack([rgb,a]))
N=6;S=256;atl=np.zeros((N*S,N*S,4),np.float32)
for i,o in enumerate(out):atl[(i//N)*S:(i//N+1)*S,(i%N)*S:(i%N+1)*S]=o
im=Image.fromarray((atl*255).astype(np.uint8),'RGBA');im.save('/tmp/expl_atlas.png')
bg=Image.new('RGBA',im.size,(45,48,52,255));bg.alpha_composite(im);bg.resize((768,768)).save('/tmp/t/atlas_prev.png')
