import sys
import numpy as np
from PIL import Image,ImageFilter
def post(n,size,out,m=.03):
    a=Image.open(f'/tmp/ic/out/{n}.png').convert('RGBA');v=np.asarray(a).astype(np.float32)
    al=v[...,3];obj=(al>250)|((al>40)&(v[...,:3].max(2)>45))
    M=Image.fromarray((obj*255).astype('uint8')).filter(ImageFilter.MedianFilter(3));x0,y0,x1,y1=M.getbbox();W=a.width
    f=np.asarray(M.filter(ImageFilter.GaussianBlur(W*.035))).astype(np.float32)/255
    f=np.clip(f*2.2,0,1);g=np.asarray(M.filter(ImageFilter.MaxFilter(3)))>0
    # no shadow above the lower part of the object
    al2=np.where(g,al,al*f*.75);v[...,3]=al2;a=Image.fromarray(v.astype('uint8'))
    s=int(max(x1-x0,y1-y0)*(1+2*m));cx,cy=(x0+x1)/2,(y0+y1)/2+s*.01
    b=Image.new('RGBA',(s,s));b.paste(a,(int(s/2-cx),int(s/2-cy)))
    b=b.resize((size,size),Image.LANCZOS)
    b.save(out,quality=84,method=6,alpha_quality=80) if out.endswith('webp') else b.save(out)
if __name__=='__main__':
    for n in sys.argv[3:]:post(n,int(sys.argv[1]),sys.argv[2]+n+('.webp'))
