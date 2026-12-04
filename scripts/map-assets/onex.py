# Writes the 1x copy of every @2x map image (Metro and Jest need the plain name). Run after the other scripts.
import os
from PIL import Image
OUT=os.path.join(os.path.dirname(__file__),'../../assets/map')
for f in os.listdir(OUT):
    if f.endswith('@2x.png'):
        im=Image.open(os.path.join(OUT,f)); w,h=im.size
        im.resize((max(1,w//2),max(1,h//2)),Image.LANCZOS).save(os.path.join(OUT,f.replace('@2x','')),optimize=True)
