# Builds 1200x630 Open Graph images into <OUT>/img/og/. Usage: python3 og.py <OUT>
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT=sys.argv[1]; D=f'{OUT}/img/og'; os.makedirs(D,exist_ok=True)
W,H=1200,630; LIME=(216,255,79); BG=(13,15,19); LINE=(35,39,46); INK=(238,240,243); MUTE=(154,161,171)
F='/usr/share/fonts/opentype/inter/'
def f(w,s): return ImageFont.truetype(F+f'Inter-{w}.otf',s)
def grid():
    im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im)
    for x in range(0,W,64): d.line([(x,0),(x,H)],fill=LINE)
    for y in range(0,H,64): d.line([(0,y),(W,y)],fill=LINE)
    return im,d
def logo(d,x,y):
    d.rounded_rectangle([x,y,x+56,y+56],12,fill=(27,31,37)); d.text((x+28,y+29),'F',font=f('ExtraBold',34),fill=LIME,anchor='mm')
    d.text((x+74,y+28),'F A B R U N E',font=f('Bold',28),fill=INK,anchor='lm')
def cover(src,size,top=False):
    im=Image.open(src).convert('RGB'); w,h=size; r=max(w/im.width,h/im.height)
    im=im.resize((round(im.width*r),round(im.height*r)),Image.LANCZOS)
    l=(im.width-w)//2; t=0 if top else (im.height-h)//2; return im.crop((l,t,l+w,t+h))
def save(im,n): im.save(f'{D}/{n}.jpg',quality=86,optimize=True,progressive=True)
# Site default
im,d=grid(); logo(d,80,70)
d.text((80,200),'Make business',font=f('ExtraBold',104),fill=INK)
d.text((80,318),'move.',font=f('ExtraBold',104),fill=LIME)
d.text((82,470),'AI  /  Automation  /  Growth',font=f('Medium',34),fill=MUTE)
d.text((W-80,H-70),'fabrune.se',font=f('SemiBold',28),fill=LIME,anchor='rm')
save(im,'fabrune')
# Games overview: three covers
im,d=grid(); logo(d,80,60)
d.text((80,150),'Fabrune Games',font=f('ExtraBold',64),fill=INK)
d.text((82,232),'Free browser games starring Pip',font=f('Medium',30),fill=MUTE)
covers=['pips-sky-islands-landscape.jpg','pips-run-landscape.png','pips-glide-landscape.png']
cw,ch=330,186
for i,c in enumerate(covers):
    x=80+i*(cw+25); y=330
    t=cover(f'{OUT}/img/{c}',(cw,ch)); m=Image.new('L',(cw,ch),0); ImageDraw.Draw(m).rounded_rectangle([0,0,cw-1,ch-1],18,fill=255)
    im.paste(t,(x,y),m)
d.text((W-80,H-50),'fabrune.se/games',font=f('SemiBold',26),fill=LIME,anchor='rm')
save(im,'games')
# Services
im,d=grid(); logo(d,80,70)
d.text((80,190),'Everything that',font=f('ExtraBold',84),fill=INK)
d.text((80,286),'runs on code.',font=f('ExtraBold',84),fill=LIME)
x=82
for t in ['Automation & AI','Games','Web','Tech & consulting']:
    fo=f('SemiBold',28); tw=d.textlength(t,font=fo)
    d.rounded_rectangle([x,440,x+tw+44,496],28,outline=(58,64,74),width=2,fill=(20,23,28)); d.text((x+22,468),t,font=fo,fill=INK,anchor='lm'); x+=tw+60
d.text((W-80,H-60),'fabrune.se/services',font=f('SemiBold',26),fill=LIME,anchor='rm')
save(im,'services')
# Per game: full-bleed cover + badge
for slug,src in [('pips-sky-islands','pips-sky-islands-landscape.jpg'),('pips-run','pips-run-landscape.png'),('pips-glide','pips-glide-landscape.png'),('pips-swarm','pips-swarm-landscape.jpg'),('pips-kart-hills','pips-kart-hills-landscape.jpg')]:
    im=cover(f'{OUT}/img/{src}',(W,H),top=slug=='pips-sky-islands'); d=ImageDraw.Draw(im,'RGBA')
    txt='Coming soon  ·  fabrune.se' if slug in ('pips-swarm','pips-kart-hills') else 'Play free  ·  fabrune.se'; fo=f('Bold',26); tw=d.textlength(txt,font=fo)
    d.rounded_rectangle([W-60-tw-40,H-100,W-60,H-44],28,fill=(13,15,19,225)); d.text((W-80,H-72),txt,font=fo,fill=LIME,anchor='rm')
    save(im,slug)
