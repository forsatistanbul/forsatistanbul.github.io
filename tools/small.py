#!/usr/bin/env python3
"""After adding or changing a project photo in img/p: python3 tools/small.py
Makes the .webp copy and the small copies used in lists: img/w4 (400 px wide) and img/w7 (720 px wide).
If a copy is missing the site shows the .jpg. Needs Pillow."""
import glob,os
from PIL import Image
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..");n=0
for f in glob.glob(os.path.join(root,"img/p/*.jp*g")):
    name=os.path.splitext(os.path.basename(f))[0]+".webp"
    for sub,width in (("p",1600),("w4",400),("w7",720)):
        out=os.path.join(root,"img",sub,name);os.makedirs(os.path.dirname(out),exist_ok=True)
        if os.path.exists(out) and os.path.getmtime(out)>=os.path.getmtime(f): continue
        im=Image.open(f).convert("RGB")
        if im.width>width: im=im.resize((width,round(im.height*width/im.width)),Image.LANCZOS)
        im.save(out,"WEBP",quality=78,method=6);n+=1
print("made",n)
