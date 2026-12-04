# Tileable fog textures for the map moods (assets/map/fog-*@2x.png). Run: python3 scripts/map-assets/fog.py
import os
OUT=os.path.join(os.path.dirname(__file__),'../../assets/map')
import numpy as np
from PIL import Image
S=512
def noise(seed,beta=2.6,S=S):
    r=np.random.default_rng(seed); w=r.normal(size=(S,S))
    f=np.fft.fft2(w); kx=np.fft.fftfreq(S)[:,None]; ky=np.fft.fftfreq(S)[None,:]
    k=np.sqrt(kx**2+ky**2); k[0,0]=1
    n=np.real(np.fft.ifft2(f/k**(beta/2))); n=(n-n.mean())/n.std(); return n
def tex(name,color,seed,lo,hi,amax,beta=2.6,extra=None):
    n=noise(seed,beta); a=np.clip((n-lo)/(hi-lo),0,1)**1.4*amax
    rgb=np.array([int(color[i:i+2],16) for i in (1,3,5)],dtype=np.uint8)
    img=np.zeros((S,S,4),dtype=np.uint8); img[...,:3]=rgb; img[...,3]=(a*255).astype(np.uint8)
    im=Image.fromarray(img,'RGBA')
    if extra: im=extra(im)
    im.quantize(colors=256,method=Image.Quantize.FASTOCTREE).save(os.path.join(OUT,f'{name}@2x.png'),optimize=True)
from PIL import ImageDraw
def stars(im):
    d=ImageDraw.Draw(im); r=np.random.default_rng(5)
    for _ in range(26):
        x,y=r.integers(0,S,2); s=r.uniform(1,2.4); d.ellipse([x-s,y-s,x+s,y+s],fill=(255,255,255,int(r.uniform(90,220))))
    return im
def scan(im):
    d=ImageDraw.Draw(im)
    for y in range(0,S,6): d.line([(0,y),(S,y)],fill=(0,240,255,26),width=1)
    return im
def vellum(im):
    d=ImageDraw.Draw(im)
    for k in range(-S,S,10): d.line([(k,0),(k+S,S)],fill=(255,255,255,40),width=1)
    return im
def leaves(im):
    d=ImageDraw.Draw(im); r=np.random.default_rng(8)
    for _ in range(7):
        cx,cy=r.integers(30,S-30,2); a=r.uniform(0,6.28); L=r.uniform(26,46)
        pts=[]
        for t in np.linspace(0,1,14): pts.append((cx+np.cos(a)*L*t-np.sin(a)*L*.32*np.sin(np.pi*t), cy+np.sin(a)*L*t+np.cos(a)*L*.32*np.sin(np.pi*t)))
        for t in np.linspace(1,0,14): pts.append((cx+np.cos(a)*L*t+np.sin(a)*L*.32*np.sin(np.pi*t), cy+np.sin(a)*L*t-np.cos(a)*L*.32*np.sin(np.pi*t)))
        d.polygon(pts,fill=(47,122,69,120))
    return im
tex('fog-puff-white','#FFFFFF',11,-.2,1.6,.95)
tex('fog-puff-night','#3B3470',11,-.2,1.6,.95)
tex('fog-puff-neon','#2A0D3A',11,-.2,1.6,.95)
for m,(c,ex,amax) in {'mist':('#C9C0F0',None,.55),'night':('#000000',stars,.55),'sorbet':('#FFB8CF',None,.55),'blueprint':('#0E2A80',vellum,.45),'neon':('#00F0FF',scan,.22),'jungle':('#8FBF80',leaves,.55)}.items():
    tex(f'fog-{m}-b',c,23,.1,1.9,amax,extra=ex)
