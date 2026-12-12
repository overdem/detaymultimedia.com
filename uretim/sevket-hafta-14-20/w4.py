import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.expanduser('~/s4/raw/'); O = os.path.expanduser('~/s4/out/'); F = os.path.expanduser('~/s4/fonts/')
K=(13,10,8); PANEL=(23,18,14); CIZ=(58,46,34); KREM=(244,236,222); ALT=(203,164,106); MUTED=(179,165,147)

def font(name, sz, w):
    f = ImageFont.truetype(F+name, int(sz)); f.set_variation_by_axes([w]); return f
B=lambda sz,w=500: font('B.ttf',sz,w)
BI=lambda sz,w=500: font('BI.ttf',sz,w)
G=lambda sz,w=400: font('G.ttf',sz,w)

_logo=None
def logo_white():
    global _logo
    if _logo is None:
        l=Image.open(R+'logo_wix.png').convert('RGBA'); a=l.split()[3]
        _logo=Image.new('RGBA',l.size,(255,255,255,0)); _logo.putalpha(a)
        _logo=_logo.crop(a.getbbox())
    return _logo

def cover(img, W, H, anchor='bottom'):
    s=max(W/img.width, H/img.height); im=img.resize((round(img.width*s), round(img.height*s)), Image.LANCZOS)
    x=(im.width-W)//2
    y={'bottom':im.height-H,'top':0,'center':(im.height-H)//2}[anchor]
    return im.crop((x,y,x+W,y+H))

def fit_bottom(img, W, H):
    # 3:4 photo into 9:16: width-fit, bottom aligned, dark top with fade
    s=W/img.width; im=img.resize((W, round(img.height*s)), Image.LANCZOS)
    c=Image.new('RGB',(W,H),K); y=H-im.height; c.paste(im,(0,y))
    fade=Image.new('L',(W,H),0); d=ImageDraw.Draw(fade)
    for i in range(260):
        d.line([(0,y+i),(W,y+i)],fill=int(255*(1-i/260)))
    d.rectangle([0,0,W,y],fill=255)
    return Image.composite(Image.new('RGB',(W,H),K), c, fade)

def shade_top(img, frac=0.62, strength=235):
    W,H=img.size; m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m); h=int(H*frac)
    for yy in range(h):
        t=yy/h; d.line([(0,yy),(W,yy)],fill=int(strength*(1-t)**1.4))
    return Image.composite(Image.new('RGB',(W,H),K), img, m)

def shade_bottom(img, frac=0.35, strength=230):
    W,H=img.size; m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m); h=int(H*frac)
    for i in range(h):
        t=i/h; d.line([(0,H-1-i),(W,H-1-i)],fill=int(strength*(1-t)**1.3))
    return Image.composite(Image.new('RGB',(W,H),K), img, m)

class Card:
    def __init__(self, W, H, bg=None):
        self.W,self.H=W,H; self.u=W/1080
        self.im=bg.copy() if bg is not None else Image.new('RGB',(W,H),K)
        self.d=ImageDraw.Draw(self.im)
        self.m=round((64 if H/W<1.6 else 48)*self.u)
    def s(self,v): return round(v*self.u)
    def frame(self):
        m=self.m; self.d.rectangle([m,m,self.W-m,self.H-m],outline=ALT,width=max(2,self.s(2)))
    def logo(self, y=None, w=200):
        l=logo_white(); lw=self.s(w); lh=round(l.height*lw/l.width); l=l.resize((lw,lh),Image.LANCZOS)
        y=self.s(110) if y is None else y
        self.im.paste(l,((self.W-lw)//2,y),l); return y+lh
    def tracked(self, x, y, t, f, fill, track):
        for c in t:
            self.d.text((x,y),c,font=f,fill=fill); x+=self.d.textlength(c,font=f)+track
    def twidth(self, t, f, track): return sum(self.d.textlength(c,font=f) for c in t)+track*(len(t)-1)
    def kicker(self, y, t, size=28, lines=True, fill=ALT):
        f=G(self.s(size),600); tr=self.s(size)*0.3; tw=self.twidth(t,f,tr); x=(self.W-tw)/2
        self.tracked(x,y,t,f,fill,tr)
        if lines:
            cy=y+self.s(size)*0.62; L=self.s(40); g=self.s(20)
            self.d.line([x-g-L,cy,x-g,cy],fill=ALT,width=max(2,self.s(2)))
            self.d.line([x+tw+g,cy,x+tw+g+L,cy],fill=ALT,width=max(2,self.s(2)))
        return y+self.s(size)*1.4
    def rich(self, y, text, size, align='center', x0=None, lh=1.12, maxw=None):
        # *word* -> italic gold; '\n' -> new line
        fR=B(self.s(size)); fI=BI(self.s(size))
        for line in text.split('\n'):
            parts=[]; ital=False
            for seg in line.split('*'):
                if seg: parts.append((seg,ital))
                ital=not ital
            tw=sum(self.d.textlength(p,font=fI if i else fR) for p,i in parts)
            x=(self.W-tw)/2 if align=='center' else x0
            for p,i in parts:
                f=fI if i else fR; self.d.text((x,y),p,font=f,fill=ALT if i else KREM); x+=self.d.textlength(p,font=f)
            y+=self.s(size)*lh
        return y
    def body(self, y, text, size=32, fill=KREM, align='center', x0=None, lh=1.4, w=400):
        f=G(self.s(size),w)
        for line in text.split('\n'):
            tw=self.d.textlength(line,font=f); x=(self.W-tw)/2 if align=='center' else x0
            self.d.text((x,y),line,font=f,fill=fill); y+=self.s(size)*lh
        return y
    def footer(self, t, size=21):
        f=G(self.s(size),500); tr=self.s(size)*0.25; tw=self.twidth(t,f,tr)
        y=self.H-self.m-self.s(size)-self.s(30)
        self.tracked((self.W-tw)/2,y,t,f,KREM,tr)
    def panel(self, box, fill=PANEL, outline=CIZ):
        self.d.rounded_rectangle(box, radius=self.s(14), fill=fill, outline=outline, width=max(2,self.s(2)))
    def seal(self, cx, cy, r, big, small):
        d=self.d; d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=K)
        for k,w in ((0,3),(self.s(12),2)):
            d.ellipse([cx-r+k,cy-r+k,cx+r-k,cy+r-k],outline=ALT,width=self.s(w))
        f=B(r*0.78,600); tw=d.textlength(big,font=f); d.text((cx-tw/2,cy-r*0.62),big,font=f,fill=KREM)
        f2=G(r*0.125,600); tr=r*0.04; tw=self.twidth(small,f2,tr); self.tracked(cx-tw/2,cy+r*0.3,small,f2,ALT,tr)
    def save(self, name, q=90):
        self.im.save(O+name, quality=q, optimize=True, progressive=True)

POST=(1844,2304); STORY=(1080,1920)
def photo(name): return Image.open(R+name).convert('RGB')

# ---------------- haftanın panosu ----------------
MATCHES=[('PZT 14','20.00','Gaziantep FK – Beşiktaş'),('PER 17','23.00','Kızılyıldız – Trabzonspor'),
         ('CUM 18','20.00','Kasımpaşa – Fenerbahçe'),('CMT 19','19.00','Galatasaray – Alanyaspor'),
         ('PAZ 20','19.00','Beşiktaş – Rizespor')]
def pano(W,H,name):
    c=Card(W,H); c.frame(); y=c.logo(w=190 if H/W>1.6 else 170)
    y=c.kicker(y+c.s(60 if H/W>1.6 else 34),'14 – 20 ARALIK')
    y=c.rich(y+c.s(20 if H/W>1.6 else 8),"Bu hafta *Şevket'te.*",104 if H/W>1.6 else 84)
    x0=c.m+c.s(70); x1=W-c.m-c.s(70)
    tight=H/W<1.6; RS=56 if tight else 78; RT=18 if tight else 22
    y+=c.s(30 if tight else 40); c.d.text((x0,y),'MAÇLAR · CANLI YAYIN',font=G(c.s(24),600),fill=ALT); y+=c.s(48)
    for day,t,m in MATCHES:
        c.d.line([x0,y,x1,y],fill=CIZ,width=c.s(2)); y+=c.s(RT)
        c.d.text((x0,y),day,font=G(c.s(24),600),fill=MUTED)
        c.d.text((x0+c.s(150),y-c.s(10)),t,font=B(c.s(44),500),fill=ALT)
        c.d.text((x0+c.s(300),y-c.s(4)),m,font=G(c.s(36),400),fill=KREM); y+=c.s(RS)
    c.d.line([x0,y,x1,y],fill=CIZ,width=c.s(2)); y+=c.s(34 if tight else 56)
    PH=140 if tight else 170
    c.panel([x0,y,x1,y+c.s(PH)])
    c.d.text((x0+c.s(36),y+c.s(24 if tight else 32)),'HAPPY HOUR · PZT–CUM 17.00’YE KADAR',font=G(c.s(24),600),fill=ALT)
    c.rich(y+c.s(62 if tight else 78),'Köfte ve burgerde *%20.*',48 if tight else 52,align='left',x0=x0+c.s(36))
    y+=c.s(PH)+c.s(24 if tight else 40)
    CH=92 if tight else 130
    c.panel([x0,y,x1,y+c.s(CH)],fill=ALT,outline=ALT)
    f=G(c.s(30),600); t='YILBAŞINA 17 GÜN · REZERVASYONLAR AÇIK'; tr=c.s(5); tw=c.twidth(t,f,tr)
    c.tracked((W-tw)/2,y+c.s((CH-30)/2-2),t,f,K,tr)
    c.footer('REZERVASYON 0286 213 09 08 · ÇANAKKALE'); c.save(name)

# ---------------- maç hikâyesi ----------------
def mac(name, img, mode, kick, time, t1, c1, t2, c2, title, note=None):
    W,H=STORY; bg=cover(img,W,H) if mode=='cover' else fit_bottom(img,W,H)
    bg=shade_top(bg,0.66,245); bg=shade_bottom(bg,0.22,200)
    c=Card(W,H,bg); c.frame(); y=c.logo(w=170)
    y=c.kicker(y+c.s(46),kick,26)
    f=B(c.s(170),600); tw=c.d.textlength(time,font=f); c.d.text(((W-tw)/2,y-c.s(10)),time,font=f,fill=ALT); y+=c.s(200)
    for t,cols in ((t1,c1),(t2,c2)):
        f=G(c.s(46),500); tw=c.d.textlength(t,font=f); x=(W-tw)/2
        sx=x-c.s(46)
        c.d.rectangle([sx,y+c.s(12),sx+c.s(12),y+c.s(48)],fill=cols[0]); c.d.rectangle([sx+c.s(14),y+c.s(12),sx+c.s(26),y+c.s(48)],fill=cols[1])
        c.d.text((x,y),t,font=f,fill=KREM); y+=c.s(70)
    y=c.rich(y+c.s(26),title,74)
    y=c.kicker(y+c.s(6),"TÜM MAÇLAR ŞEVKET'TE CANLI",22,lines=False,fill=KREM)
    if note: c.body(y,note,24,MUTED)
    c.footer('REZERVASYON 0530 011 96 28'); c.save(name)

# ---------------- happy hour hikâyesi ----------------
def hh(name, img, title, sub, countdown=None):
    W,H=STORY; bg=fit_bottom(img,W,H); bg=shade_top(bg,0.62,245)
    c=Card(W,H,bg); c.frame(); y=c.logo(w=170)
    y=c.kicker(y+c.s(46),'HAFTA İÇİ · 17.00’YE KADAR',26)
    y=c.rich(y+c.s(10),title,96)
    c.seal(W//2,y+c.s(150),c.s(140),'%20','KÖFTE · BURGER')
    y+=c.s(320); y=c.body(y,sub,30,KREM)
    if countdown:
        x0=c.s(200); x1=W-c.s(200); yy=H-c.m-c.s(200)
        c.panel([x0,yy,x1,yy+c.s(84)],fill=ALT,outline=ALT)
        f=G(c.s(26),600); tr=c.s(5); tw=c.twidth(countdown,f,tr); c.tracked((W-tw)/2,yy+c.s(28),countdown,f,K,tr)
    c.footer('REZERVASYON 0286 213 09 08'); c.save(name)

# ---------------- geri sayım (tipografik) ----------------
def geri_sayim(name, n, line1, line2):
    W,H=STORY; c=Card(W,H)
    glow=Image.new('L',(W,H),0); ImageDraw.Draw(glow).ellipse([c.s(90),c.s(560),c.s(990),c.s(1460)],fill=80)
    glow=glow.filter(ImageFilter.GaussianBlur(c.s(180)))
    c.im=Image.composite(Image.new('RGB',(W,H),(110,72,32)),c.im,glow); c.d=ImageDraw.Draw(c.im)
    c.frame(); y=c.logo(w=170)
    y=c.kicker(y+c.s(70),'YILBAŞINA',30)
    f=B(c.s(520),600); t=str(n); tw=c.d.textlength(t,font=f); c.d.text(((W-tw)/2,y-c.s(70)),t,font=f,fill=ALT)
    y+=c.s(560); y=c.kicker(y,'GÜN KALDI',30,lines=False,fill=KREM)
    y=c.rich(y+c.s(50),line1,76)
    c.body(y+c.s(20),line2,30,MUTED)
    c.footer('REZERVASYON 0286 213 09 08'); c.save(name)

# ---------------- akış gönderisi (fotoğraf + başlık) ----------------
def shift_down(bg, sh):
    W,H=bg.size; c=Image.new('RGB',(W,H),K); c.paste(bg,(0,sh))
    m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m)
    d.rectangle([0,0,W,sh],fill=255)
    for i in range(200): d.line([(0,sh+i),(W,sh+i)],fill=int(255*(1-i/200)))
    return Image.composite(Image.new('RGB',(W,H),K),c,m)

def post(name, img, kick, title, sub=None, tsize=150, foot='ŞEVKET STEAKHOUSE · ÇANAKKALE', layout='top', shift=0, shade=(0.55,240)):
    W,H=POST
    if layout=='bottom':
        bg=cover(img,W,H,'top'); bg=shade_bottom(bg,0.5,250); bg=shade_top(bg,0.2,200)
        c=Card(W,H,bg); c.frame(); c.logo(w=170)
        y=H-c.m-c.s(560)
        y=c.kicker(y,kick,28); y=c.rich(y+c.s(14),title,tsize/1.6)
        if sub: c.body(y+c.s(6),sub,30,KREM)
        c.footer(foot); c.save(name); return
    bg=cover(img,W,H,'bottom')
    if shift: bg=shift_down(bg,shift)
    bg=shade_top(bg,*shade)
    c=Card(W,H,bg); c.frame(); y=c.logo(w=170)
    y=c.kicker(y+c.s(50),kick,28)
    y=c.rich(y+c.s(14),title,tsize/1.6)
    if sub: c.body(y+c.s(6),sub,30,KREM)
    bg2=shade_bottom(c.im,0.16,190); c.im=bg2; c.d=ImageDraw.Draw(c.im); c.frame()
    c.footer(foot); c.save(name)

def doneness():
    data=[('0','AZ PİŞMİŞ','*Az* pişmiş.','İçi kırmızı, serin ve sulu.'),
          ('1','ORTA AZ · USTANIN ÖNERİSİ','*Orta* az.','Kenardan kenara pembe, en sulu hâli.'),
          ('2','ORTA','*Orta.*','Ortası açık pembe, dengeli.'),
          ('3','ORTA İYİ','Orta *iyi.*','Pembesi çizgi kadar, yine de sulu.'),
          ('4','İYİ PİŞMİŞ','*İyi* pişmiş.','Tam kıvamında, kurumadan.')]
    # kapak
    W,H=POST; base=shift_down(cover(photo('dn_1.png'),W,H),300); base=shade_top(base,0.6,250)
    c=Card(W,H,base); c.frame(); y=c.logo(w=170)
    y=c.kicker(y+c.s(60),'KÜÇÜK BİR TEST',28)
    y=c.rich(y+c.s(20),'Sen nasıl\n*seversin?*',112)
    c.body(y+c.s(10),'Kaydır, kendi pişme dereceni bul. →',30,KREM)
    c.footer('ŞEVKET STEAKHOUSE · 01/07 · ÇANAKKALE'); c.save('05-sal15-karusel-pisme-1.jpg')
    for i,(k,kick,title,sub) in enumerate(data):
        post(f'05-sal15-karusel-pisme-{i+2}.jpg', photo(f'dn_{k}.png'), kick, title, sub, 160,
             f'ŞEVKET STEAKHOUSE · 0{i+2}/07 · ÇANAKKALE', shift=300, shade=(0.58,250))
    c=Card(W,H); c.frame(); y=c.logo(w=170)
    y=c.kicker(y+c.s(70),'SIRA SENDE',28)
    y=c.rich(y+c.s(20),'Yorumlara yaz,\n*ustaya* söyleyelim.',88)
    y=c.body(y+c.s(16),'En çok gelen cevabı hafta sonu ızgaraya koyuyoruz.',30,MUTED)
    x0=c.m+c.s(150); x1=W-c.m-c.s(150); y+=c.s(40)
    for t in ('AZ','ORTA AZ','ORTA','ORTA İYİ','İYİ'):
        c.panel([x0,y,x1,y+c.s(64)]); c.kicker(y+c.s(17),t,24,lines=False,fill=KREM); y+=c.s(78)
    c.footer('REZERVASYON 0286 213 09 08 · ÇANAKKALE'); c.save('05-sal15-karusel-pisme-7.jpg')

def saat():
    W,H=POST
    c=Card(W,H); c.frame(); y=c.logo(w=170)
    y=c.kicker(y+c.s(60),'CUMARTESİ · SAAT SAAT',28)
    y=c.rich(y+c.s(20),"Şevket'te\nbir *gün.*",120)
    x0=c.m+c.s(140); x1=W-c.m-c.s(140); y+=c.s(30)
    for t,m in (('12.00','Öğle arası'),('17.00','Happy Hour'),('20.00','Maç başlıyor'),('22.00','Sofra hâlâ kurulu')):
        c.d.line([x0,y,x1,y],fill=CIZ,width=c.s(2)); y+=c.s(24)
        c.d.text((x0,y-c.s(8)),t,font=B(c.s(50)),fill=ALT); c.d.text((x0+c.s(220),y),m,font=G(c.s(38)),fill=KREM); y+=c.s(84)
    c.d.line([x0,y,x1,y],fill=CIZ,width=c.s(2))
    c.footer('ŞEVKET STEAKHOUSE · 01/06 · ÇANAKKALE'); c.save('12-cmt19-karusel-saat-1.jpg')
    rows=[('hh_kofte.png','12.00 · ÖĞLE ARASI','Öğle arası,\nhesap *hafif.*',None),
          ('hh_burger.png','17.00 · HAPPY HOUR',"17.00'ye kadar\n*%20.*",'Hafta içi köfte ve burgerde.'),
          ('mac_masasi.png','20.00 · MAÇ',"Maç başlıyor,\nateş *hazır.*",'Tüm maçlar Şevket’te canlı.'),
          ('mekan_steak.png','22.00 · SOFRA','Sofra hâlâ\n*kurulu.*',None)]
    for i,(p,k,t,sub) in enumerate(rows):
        post(f'12-cmt19-karusel-saat-{i+2}.jpg', photo(p), k, t, sub, 160, f'ŞEVKET STEAKHOUSE · 0{i+2}/06 · ÇANAKKALE', shift=180 if p=='mac_masasi.png' else 0, shade=(0.6,252))
    c=Card(W,H); c.frame(); y=c.logo(w=170)
    y=c.kicker(y+c.s(170),'MASANIZ HAZIR',28)
    y=c.rich(y+c.s(30),'Hangi saatte\n*geliyorsunuz?*',110)
    y=c.body(y+c.s(40),'Rezervasyon\n0286 213 09 08',44,KREM,w=500)
    c.body(y+c.s(30),'Barbaros Mah. Aziziye Cad. No: 87, Çanakkale\n@sevketkasapsteakhouse',30,MUTED)
    c.footer('ŞEVKET STEAKHOUSE · 06/06 · ÇANAKKALE'); c.save('12-cmt19-karusel-saat-6.jpg')

if __name__=='__main__':
    what=sys.argv[1:] or ['all']
    os.makedirs(O,exist_ok=True)
    if 'all' in what or 'pano' in what:
        pano(*POST,'01-pzt14-gonderi-pano.jpg'); pano(*STORY,'02-pzt14-hikaye-pano.jpg')
    if 'all' in what or 'mac' in what:
        BJK=((255,255,255),(20,20,20)); GFK=((227,10,23),(20,20,20)); TS=((123,28,47),(93,173,226)); KZ=((200,16,46),(255,255,255))
        KP=((10,42,94),(255,255,255)); FB=((255,237,0),(0,32,91)); GS=((253,185,19),(169,4,50)); AL=((245,130,32),(0,132,61)); RZ=((0,154,68),(0,84,166))
        mac('03-pzt14-hikaye-gaziantep-bjk.jpg',photo('kofte_916.png'),'cover','BUGÜN · SÜPER LİG','20.00','Gaziantep FK',GFK,'Beşiktaş',BJK,'Maçın yanına *köfte.*')
        mac('09-per17-hikaye-kizilyildiz-ts.jpg',photo('kofte_916.png'),'cover','BUGÜN · KONFERANS LİGİ','23.00','Kızılyıldız',KZ,'Trabzonspor',TS,'Maçın yanına *köfte.*')
        mac('11-cum18-hikaye-kasimpasa-fb.jpg',photo('ribeye_916.png'),'cover','BUGÜN · SÜPER LİG','20.00','Kasımpaşa',KP,'Fenerbahçe',FB,'Maçın yanına *ateşten et.*')
        mac('13-cmt19-hikaye-gs-alanyaspor.jpg',photo('hh_burger.png'),'fit','BUGÜN · SÜPER LİG','19.00','Galatasaray',GS,'Alanyaspor',AL,'Maçın yanına *Şevket Burger.*')
        mac('16-paz20-hikaye-bjk-rizespor.jpg',photo('kofte_916.png'),'cover','BUGÜN · SÜPER LİG','19.00','Beşiktaş',BJK,'Çaykur Rizespor',RZ,'Maçın yanına *köfte.*')
    if 'all' in what or 'hh' in what:
        hh('04-sal15-hikaye-happy-hour.jpg',photo('hh_kofte.png'),'Öğle arası,\nhesap *hafif.*','Köfte ve burgerlerde, hafta içi her gün.')
        hh('06-car16-hikaye-happy-hour.jpg',photo('hh_kofte.png'),'Köfte ateşte,\nhesap *%20* hafif.','Hafta içi 17.00’ye kadar.','YILBAŞINA 15 GÜN')
        hh('10-cum18-hikaye-happy-hour.jpg',photo('hh_burger.png'),'Haftanın\n*son* günü.','Bugün 17.00’ye kadar köfte ve burgerde %20.','YILBAŞINA 13 GÜN')
    if 'all' in what or 'say' in what:
        geri_sayim('15-paz20-hikaye-geri-sayim.jpg',11,'Yılbaşı masanız\n*hazır* mı?','Yılbaşı menüsü ve rezervasyon için DM ya da arayın.')
    if 'dn' in what: doneness()
    if 'kasap' in what:
        post('08-per17-gonderi-kasaptan.jpg',photo('kasap_yb.png'),'ŞEVKET KASAP · EVE SİPARİŞ','Yılbaşı sofranız\n*kasaptan.*','Kendi besimiz, kendi kasabımız. Siparişinizi şimdiden verin.',150,'KASAP 0286 217 72 26 · ÇANAKKALE','bottom')
    if 'saat' in what: saat()
    if 'gece' in what:
        post('14-paz20-gonderi-en-uzun-gece.jpg',photo('uzun_gece.png'),'21 ARALIK · YILIN EN UZUN GECESİ','En uzun geceye,\nen uzun *sofra.*','Masanız hazır: 0286 213 09 08',150,shift=220,shade=(0.6,252))
