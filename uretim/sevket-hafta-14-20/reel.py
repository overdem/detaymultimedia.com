import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from w4 import *
T=os.path.expanduser('~/s4/reel/'); os.makedirs(T,exist_ok=True)
W,H=STORY
def overlay(name, word):
    im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
    m=48; d.rectangle([m,m,W-m,H-m],outline=ALT+(255,),width=2)
    # bottom gradient
    g=Image.new('L',(W,H),0); gd=ImageDraw.Draw(g)
    for i in range(520): gd.line([(0,H-1-i),(W,H-1-i)],fill=int(200*(1-i/520)**1.5))
    sh=Image.new('RGBA',(W,H),K+(255,)); sh.putalpha(g); im=Image.alpha_composite(sh,im); d=ImageDraw.Draw(im)
    l=logo_white(); lw=120; lh=round(l.height*lw/l.width); im.alpha_composite(l.resize((lw,lh),Image.LANCZOS),((W-lw)//2,96))
    f=BI(118); tw=d.textlength(word,font=f); d.text(((W-tw)/2,H-360),word,font=f,fill=ALT)
    im.save(T+name)
def card(name, kind):
    c=Card(W,H)
    if kind=='intro':
        c.frame(); y=c.logo(w=170)
        y=c.kicker(c.s(760),'BİR SANİYE',28)
        y=c.rich(y+c.s(20),'Sesi *aç.*',150)
        c.body(y+c.s(20),'Kulaklık takılıysa daha iyi.',30,MUTED)
    else:
        c.frame(); y=c.logo(w=200)
        y=c.kicker(c.s(720),'3 NESİL · 100 YILLIK USTALIK',26)
        y=c.rich(y+c.s(20),'Dededen\n*toruna.*',130)
        y=c.body(y+c.s(30),'Bu sesi bir de masada dinleyin.',32,KREM)
        c.footer('REZERVASYON 0286 213 09 08')
    c.im.save(T+name)
import sys as _s
only_cover='cover' in _s.argv
for n,w in (('o1.png','Tuz.'),('o2.png','Ateş.'),('o3.png','Sabır.'),('o4.png','Kesim.')): overlay(n,w)
card('intro.png','intro'); card('end.png','end')
if only_cover:
    Image.open(T+'intro.png').convert('RGB').save(os.path.expanduser('~/s4/out/')+'07-car16-reels-sesi-ac-kapak.jpg',quality=90); raise SystemExit
R_=os.path.expanduser('~/s4/raw/')
# scene: clip, start, dur, overlay
S=[('c1.mp4',0.6,3.4,'o1.png'),('c2.mp4',0.3,4.2,'o2.png'),('c3.mp4',0.5,3.8,'o3.png'),('c0.mp4',0.4,4.2,'o4.png')]
parts=[]
def run(a): subprocess.run(a,check=True)
AF='aformat=sample_rates=48000:channel_layouts=stereo'
run(['ffmpeg','-v','error','-y','-loop','1','-t','1.6','-i',T+'intro.png','-f','lavfi','-t','1.6','-i','anullsrc=r=48000:cl=stereo',
     '-vf','scale=1080:1920,format=yuv420p,fade=t=out:st=1.3:d=0.3','-r','30','-c:v','libx264','-crf','18','-c:a','aac','-shortest',T+'p0.mp4']); parts.append('p0.mp4')
for i,(clip,ss,du,ov) in enumerate(S,1):
    run(['ffmpeg','-v','error','-y','-ss',str(ss),'-t',str(du),'-i',R_+clip,'-i',T+ov,'-filter_complex',
         f'[0:v]scale=1080:1920,setsar=1,fps=30[v];[v][1:v]overlay=0:0,format=yuv420p,fade=t=in:st=0:d=0.15,fade=t=out:st={du-0.15}:d=0.15[vo];[0:a]{AF},afade=t=in:st=0:d=0.08,afade=t=out:st={du-0.12}:d=0.12,volume=1.6[ao]',
         '-map','[vo]','-map','[ao]','-r','30','-c:v','libx264','-crf','18','-c:a','aac','-ar','48000',T+f'p{i}.mp4']); parts.append(f'p{i}.mp4')
# end card with ember sound tail from c3
run(['ffmpeg','-v','error','-y','-loop','1','-t','2.8','-i',T+'end.png','-ss','1.0','-t','2.8','-i',R_+'c3.mp4','-filter_complex',
     f'[0:v]scale=1080:1920,format=yuv420p,fade=t=in:st=0:d=0.3[vo];[1:a]{AF},volume=0.6,afade=t=out:st=1.4:d=1.4[ao]','-map','[vo]','-map','[ao]','-r','30','-c:v','libx264','-crf','18','-c:a','aac','-ar','48000',T+'p5.mp4']); parts.append('p5.mp4')
open(T+'list.txt','w').write(''.join(f"file '{p}'\n" for p in parts))
O_=os.path.expanduser('~/s4/out/')
run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',T+'list.txt','-c:v','libx264','-crf','23','-preset','slow','-maxrate','4M','-bufsize','8M','-c:a','aac','-b:a','160k','-movflags','+faststart',O_+'07-car16-reels-sesi-ac.mp4'])
Image.open(T+'intro.png').convert('RGB').save(O_+'07-car16-reels-sesi-ac-kapak.jpg',quality=90)
print('ok')
