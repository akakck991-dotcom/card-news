import json,sys,shutil
from PIL import Image, ImageDraw, ImageFont
FONT='/home/user/card-news/fonts/Pretendard-Bold.otf'
RED=(225,20,30)
S='/home/user/card-news/blog/screens/'
M='/tmp/claude-0/s/814628638377/scratchpad/jp/manimg/'
def run(n, src, k, ops, crop, raw_copy=True):
    im=Image.open(src).convert('RGB')
    if raw_copy and not src.startswith(S): im.save(S+f'japan-vjw-{n:02d}.png')
    d=ImageDraw.Draw(im)
    f=ImageFont.truetype(FONT,int(14*k))
    for op in ops:
        t=op[0]
        if t=='u':
            _,x1,x2,y=op; d.rectangle([x1,y,x2,y+int(3*k)],fill=RED)
        elif t=='box':
            _,x1,y1,x2,y2=op; p=int(5*k)
            d.rounded_rectangle([x1-p,y1-p,x2+p,y2+p],radius=int(10*k),outline=RED,width=int(3*k))
        elif t=='pill':
            _,txt,x,cy,anc=op
            bb=d.textbbox((0,0),txt,font=f); tw=bb[2]-bb[0]; th=int(14*k)
            px,py=int(9*k),int(7*k); w=tw+2*px; h=th+2*py
            L = x if anc=='l' else (x-w if anc=='r' else x-w//2)
            T=int(cy-h/2)
            d.rounded_rectangle([L,T,L+w,T+h],radius=int(6*k),fill=RED)
            d.text((L+px,T+h/2),txt,font=f,fill='white',anchor='lm')
    if crop: im=im.crop((0,crop[0],im.width,crop[1]))
    im.save(S+f'japan-vjw-guide/{n:02d}.png')
    print(n, im.size)
