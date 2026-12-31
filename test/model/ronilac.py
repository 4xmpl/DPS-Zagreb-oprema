#!/usr/bin/env python3
"""Izradi 3D model ronioca (public/ronilac-model.js) iz matematičkih oblika (SDF): python3 test/model/ronilac.py
Treba: numpy, scikit-image, fast-simplification. Mjere su u metrima, lice gleda prema +z."""
import numpy as np, base64, json, os, sys
from concurrent.futures import ProcessPoolExecutor
from skimage.measure import marching_cubes
import fast_simplification as fs
V=lambda *a:np.array(a,np.float32)
ln=lambda p:np.sqrt((p*p).sum(-1))
def ell(p,c,r):
    r=V(*r);q=p-V(*c);k0=ln(q/r);k1=ln(q/(r*r))+1e-9;return k0*(k0-1)/k1
def cap(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb;a=V(*a);b=V(*b);d=b-a;h=np.clip(((p-a)@d)/(d@d),0,1);return ln(p-a-h[...,None]*d)-(ra+(rb-ra)*h)
def box(p,c,b,r=0,R=None):
    q=p-V(*c)
    if R is not None:q=q@R
    q=np.abs(q)-(V(*b)-r);return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def smin(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k):return -smin(-a,-b,k)
def U(k,*d):
    o=d[0]
    for x in d[1:]:o=smin(o,x,k)
    return o
sym=lambda p:np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)
SH=(.178,1.405,-.012);EL=(.285,1.135,-.03);WR=(.345,.895,.035);HIP=(.088,.90,-.005);KN=(.112,.50,.02);AN=(.128,.115,-.035)
# stopalo: osi (naprijed prema prstima, prema van, prema gore), ishodište je gležanj; prsti opušteno gledaju dolje
FF=np.array((.10,-.743,.669));FF/=np.linalg.norm(FF);FL=np.array((1,0,0))-FF*FF[0];FL/=np.linalg.norm(FL);FT=np.cross(FL,FF);FT*=np.sign(FT[1])
TOE=tuple(np.array(AN)+.160*FF-.050*FT)
def fk(p):q=sym(p)-V(*AN);return np.stack([q@V(*FF),q@V(*FL),q@V(*FT)],-1)
def head(p):
    s=sym(p)
    d=U(.05,ell(p,(0,1.685,-.012),(.076,.098,.096)),ell(p,(0,1.615,.026),(.055,.066,.064)))
    d=smin(d,ell(p,(0,1.572,.056),(.026,.022,.026)),.04)                       # brada
    d=smin(d,cap(p,(0,1.672,.086),(0,1.634,.106),.008,.0125),.022)              # nos
    d=smax(d,-ell(s,(.034,1.672,.106),(.026,.016,.012)),.04)
    d=smin(d,ell(s,(.045,1.638,.056),(.022,.02,.022)),.03)
    d=smin(d,cap(p,(-.018,1.598,.079),(.018,1.598,.079),.0075),.014)            # usne
    d=smin(d,ell(s,(.080,1.655,-.012),(.010,.028,.018)),.012)
    return d
def torso(p):
    s=sym(p)
    d=U(.09,ell(p,(0,1.295,-.008),(.158,.19,.106)),ell(p,(0,1.10,.0),(.128,.17,.09)),ell(p,(0,.945,-.008),(.150,.115,.104)))
    d=smin(d,cap(s,(0,1.445,-.02),(.15,1.418,-.015),.05,.052),.07)
    d=smin(d,ell(s,(.066,1.335,.066),(.074,.052,.036)),.05)
    d=smin(d,ell(s,(.058,.915,-.072),(.07,.075,.055)),.05)
    return smin(d,cap(p,(0,1.46,-.018),(0,1.60,-.008),.056,.050),.05)
def arm(p):
    s=sym(p);d=U(.03,cap(s,SH,EL,.056,.041),cap(s,EL,WR,.041,.027))
    d=smin(d,ell(s,(.196,1.375,-.012),(.052,.07,.055)),.04)
    d=smin(d,ell(s,(.232,1.255,.004),(.04,.075,.045)),.04);return smin(d,ell(s,(.305,1.075,-.02),(.036,.07,.04)),.04)
def leg(p):
    s=sym(p);d=U(.04,cap(s,HIP,KN,.082,.053),cap(s,KN,AN,.05,.033))
    d=smin(d,ell(s,(.104,.72,.022),(.066,.17,.065)),.05);d=smin(d,ell(s,(.120,.375,-.030),(.048,.115,.052)),.04)
    return smin(d,ell(s,(.112,.505,.052),(.034,.042,.026)),.03)
def trup_stopala(q): # peta, svod, nart, jastučići
    d=U(.045,ell(q,(-.036,0,-.040),(.034,.029,.035)),cap(q,(-.02,.004,-.040),(.075,.010,-.052),.030,.023),cap(q,(0,0,.004),(.105,-.004,-.046),.035,.019))
    d=smin(d,ell(q,(.118,.004,-.056),(.046,.045,.0205)),.030)
    return smin(d,smin(ell(q,(-.004,.030,-.002),(.014,.011,.016)),ell(q,(.004,-.031,.004),(.014,.011,.016)),.01),.012)  # gležnjevi
def foot(p): # bosa noga s prstima
    q=fk(p);d=trup_stopala(q)
    for b,e,ra in ((-.029,.186,.0135),(-.0065,.189,.0098),(.0105,.180,.0092),(.0255,.168,.0086),(.0385,.154,.0082)):
        t=smin(cap(q,(.125,b*.92,-.054),(e-.020,b,-.055),ra*.95,ra*.92),cap(q,(e-.020,b,-.055),(e,b,-.061),ra*.92,ra),.006);d=smin(d,t,.007)
    return d
def shoe(p): # isti oblik bez pojedinačnih prstiju: za čizmu i peraju
    q=fk(p);return smin(trup_stopala(q),ell(q,(.146,.000,-.054),(.054,.043,.023)),.03)
def hand(p):
    s=sym(p);d=U(.02,cap(s,WR,(.357,.850,.048),.024,.026),box(s,(.362,.822,.052),(.015,.040,.034),.013))
    for i,z in enumerate((.026,.044,.062,.079)):
        L=(.066,.078,.074,.056)[i];a=(.364,.790,z);m=(.360,.790-L*.55,z+.006);e=(.346,.790-L,z+.012)
        d=smin(d,smin(cap(s,a,m,.0098,.009),cap(s,m,e,.009,.0075),.006),.010)
    return smin(d,smin(cap(s,(.354,.845,.066),(.342,.812,.094),.0125,.011),cap(s,(.342,.812,.094),(.334,.782,.102),.011,.0085),.01),.018)
tl=lambda p:smin(smin(torso(p),arm(p),.055),leg(p),.05)
def noise(p,f,s=0):
    x,y,z=p[...,0]*f,p[...,1]*f,p[...,2]*f;return (np.sin(x*1.7+y*1.1+s)*np.sin(y*2.3-z*1.3+s*2)+np.sin(z*2.1+x*1.3+s*3)*np.sin(y*1.7+x*.7))*.5
cijelo=lambda p:U(.03,smin(tl(p),head(p),.03),smin(foot(p),leg(p),.03),hand(p))
def body(p):return smax(cijelo(p),.158-p[...,1],.0005)
def feet(p):return smax(cijelo(p),p[...,1]-.166,.0005)
def folds(p):
    s=sym(p);o=0
    for c,r,a in ((EL,.11,.0045),(KN,.13,.0045),((.10,.93,.05),.12,.0035),(SH,.10,.0035),((.128,.17,-.02),.09,.004)):
        w=np.exp(-((s-V(*c))**2).sum(-1)/(r*r));o=o+w*a*.62*np.sin((p[...,1]+.45*s[...,0]*np.sign(p[...,2]+.02)+noise(p,8)*.05)*118)*(.55+.45*noise(p,11,2))
    return o+noise(p,14)*.0016
def suit(p):
    s=sym(p);d=tl(p)-.010+folds(p)
    d=smax(d,p[...,1]-1.535,.012)
    ax=(np.array(EL)-np.array(WR));ax/=np.linalg.norm(ax);d=np.where(s[...,0]>.24,smax(d,-((s-V(*WR))@V(*ax)-.018),.008),d)
    d=smax(d,.135-p[...,1],.008)
    d=smin(d,smax(np.abs(ln((p-V(0,1.525,-.013))*V(1,0,1))-.064)-.006,np.abs(p[...,1]-1.522)-.022,.008),.012)  # ovratnik
    return smin(d,smax(np.abs(p[...,0])-.0055,smax(np.abs(d)-.003,-p[...,2],.004),.003),.004)                      # patent
def hood(p):
    h=head(p);nk=cap(p,(0,1.46,-.018),(0,1.60,-.008),.056,.050);d=smin(h,nk,.05)-.0052+noise(p,18)*.0006
    d=smax(d,1.50-p[...,1],.006);f=ell(p,(0,1.640,.115),(.060,.066,.075));return smax(d,-f,.006)
def boot(p):
    z=shoe(p);c=fk(p)[...,2];g=smin(z,leg(p),.03);d=smax(g-.0125+noise(p,20)*.001,p[...,1]-.235,.01)
    d=smin(d,smax(z-.0185,c+.056,.004),.003)                       # potplat
    d=smin(d,smax(z-.0165,np.abs(c+.050)-.0035,.003),.003)        # rub potplata
    return smin(d,smax(np.abs(p[...,1]-.222)-.010,g-.0185,.004),.004)
def glove(p):
    s=sym(p);d=hand(p)-.0052;ax=(np.array(EL)-np.array(WR));ax/=np.linalg.norm(ax)
    c=smax(cap(s,WR,EL,.040,.040),np.abs((s-V(*WR))@V(*ax)-.022)-.030,.008);return smin(smax(d,(s-V(*WR))@V(*ax)-.03,.008),c,.012)
def fr(): # okvir peraje: u niz peraju, v po širini, w debljina
    u=np.array((.052,-.62,.150));u/=np.linalg.norm(u);v=np.cross(u,(0,0,1));v/=np.linalg.norm(v);v*=np.sign(v[0]);w=np.cross(u,v);return u,v,w*np.sign(w[2])
def fin(p):
    s=sym(p);u,v,w=fr();q=s-V(*TOE);a=q@V(*u);b=q@V(*v);c=q@V(*w)+.05*np.clip(a,0,1)**2
    W=.050+.058*np.clip((a+.02)/.40,0,1)**.8
    end=.475+.030*np.cos(b*34)-.05*np.clip(np.abs(b)-.018,0,1)
    rib=sum(np.exp(-((b-k*W)/.0045)**2) for k in (-.42,0,.42))*.0045*np.clip(1-a/.42,0,1)
    bl=smax(smax(np.abs(c)-(.0042+rib)*np.clip(1.25-a*1.3,.4,1.2),np.abs(b)-W,.004),smax(a-end,-a-.045,.01),.006)*.8
    ra=smax(np.sqrt((np.abs(b)-W)**2+(c*.75)**2)-.0115*np.clip(1.25-a*1.5,.35,1.2),smax(a-end+.03,-a-.03,.01),.005)*.8
    f=shoe(p);po=smax(smax(f-.0225,-(f-.0155),.003),smax(-a-.118,a-.08,.01),.006)
    po=smax(po,-smax(c*-1+.002,-(a+.045),.01),.006)   # otvor na petama ostaje slobodan
    d=U(.018,bl,ra,smax(f-.0225,-(a+.055),.012))
    k=fk(p);st=smax(smax(np.abs(f-.0185)-.0035,np.abs(k[...,2]+.034)-.010,.003),k[...,0]-.10,.003)   # remen oko pete
    return smin(d,st,.006)
def vest(p):
    s=sym(p);t=torso(p);y=p[...,1];z=p[...,2]
    pf=.030+.010*np.clip(np.sin((y-1.0)*22),-1,1)*(np.abs(s[...,0])>.07)+.012*np.exp(-((y-1.12)/.10)**2)
    d=smax(t-pf,-(t-.013),.006)
    d=smax(d,smax(y-1.475,.985-y,.02),.022)
    d=smax(d,-cap(s,(.20,1.35,-.01),(.36,1.30,-.01),.088,.10),.03)          # rukavi
    d=smax(d,-cap(p,(0,1.42,.03),(0,1.62,.0),.074,.085),.03)                   # vrat
    op=.030+.045*np.clip((y-1.25)/.18,0,1);d=np.where(z>0,smax(d,op-s[...,0],.02),d)
    return d+noise(p,16)*.0012
def pockets(p):
    s=sym(p);a=.62;R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]],np.float32)
    d=box(s,(.108,1.062,.112),(.050,.056,.022),.014,R);f=box(s,(.110,1.098,.121),(.053,.020,.021),.010,R);return np.minimum(smax(d,-(np.abs(f)-.0022),.004),f)
def straps(p):
    s=sym(p);t=torso(p);y=p[...,1];z=p[...,2];base=smax(t-.047,-(t-.012),.004)
    sh=smax(smax(t-.050,-(t-.03),.003),np.abs(s[...,0]-(.094-.03*np.clip((y-1.2)/.25,0,1)))-.0165,.004);sh=smax(sh,smax(1.135-y,y-1.50,.01),.01);sh=np.where(z>-.05,sh,.1)
    def band(y0,h,o):return np.where(z>0,smax(smax(t-o,-(t-o+.007),.002),smax(np.abs(y-y0)-h,s[...,0]-.115,.003),.003),.1)
    return U(.002,sh,band(1.245,.0125,.045),band(1.020,.022,.040))
def buckles(p):
    t=torso(p);z=p[...,2];y=p[...,1];x=np.abs(p[...,0]);r=.1
    for y0,h,w,o in ((1.245,.017,.026,.052),(1.020,.026,.032,.047)):
        b=smax(smax(t-o-.004,-(t-o+.012),.003),smax(np.abs(y-y0)-h,x-w,.006),.004);b=smax(b,-smax(np.abs(np.abs(p[...,0])-.013)-.0022,np.abs(y-y0)-h*.6,.001),.002);r=np.minimum(r,np.where(z>0,b,.1))
    s=sym(p)
    return np.minimum(r,np.where(z>0,smax(smax(t-.058,-(t-.044),.003),smax(np.abs(y-1.185)-.019,np.abs(s[...,0]-.094)-.021,.005),.004),.1))
def plate(p):
    R=None;return np.minimum(box(p,(0,1.20,-.150),(.085,.17,.020),.018),smax(np.abs(ln((p-V(0,1.18,-.245))*V(1,0,1))-.0905)-.004,np.abs(p[...,1]-1.18)-.024,.003))
def maskframe(p):
    h=head(p);x=np.abs(p[...,0]);y=p[...,1]-1.668;z=p[...,2]
    sh=np.maximum(((x/.074)**4+((y-.002)/.037)**4)**.25-1,-1)*.03
    zf=.128-1.6*x*x*1.4
    sk=smax(smax(sh,z-zf,.007),-(h-.001),.003);sk=np.where(z>.0,sk,.1)
    ns=smax(cap(p,(0,1.672,.108),(0,1.634,.124),.013,.0215),-(h-.003),.003);d=smin(sk,ns,.012)
    e=smax((((x-.0355)/.0300)**2+(y/.0265)**2)**.5*.028-.028,-(z-.055),.002);e=smax(e,-(cap(p,(0,1.70,.13),(0,1.62,.13),.0135,.024)),.006)
    return smax(d,-e,.003)
def lens(p):
    x=np.abs(p[...,0]);y=p[...,1]-1.668;z=p[...,2];zf=.128-1.6*x*x*1.4-.004
    e=(((x-.0355)/.0310)**2+(y/.0275)**2)**.5*.028-.028;e=smax(e,-(cap(p,(0,1.70,.13),(0,1.62,.13),.0125,.023)),.006);return smax(e,np.abs(z-zf)-.0016,.001)
def strap(p):
    h=head(p);y=p[...,1]-(1.668+.10*np.clip(-p[...,2],-.05,.1));w=.0095+.012*np.clip(-p[...,2]/.08,0,1)
    return smax(smax(h-.0100,-(h-.002),.0015),smax(np.abs(y)-w,p[...,2]-.062,.003),.002)
def lead(p):
    t=smin(torso(p),leg(p),.05);y=p[...,1]-.945;z=p[...,2];x=p[...,0]
    d=smax(smax(t-.026,-(t-.012),.002),np.abs(y)-.024,.003);an=np.arctan2(np.abs(x),z)
    w=.1
    for a0 in (.62,1.12):w=np.minimum(w,smax(smax(t-.050,-(t-.016),.006),smax(np.abs(y)-.034,np.abs(an-a0)*.14-.027,.008),.010))
    b=smax(smax(t-.036,-(t-.02),.003),smax(np.abs(y)-.029,np.abs(x)-.030,.004),.003);b=np.where(z>0,smax(b,-smax(smax(np.abs(y)-.017,np.abs(x)-.019,.002),.024-t,.001),.002),.1)
    return np.minimum(np.minimum(d,w),b)
C=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
def mix(a,b,t):t=np.clip(t,0,1)[:,None];return a*(1-t)+b*t
def cbody(p):return np.tile(C("#c9d8e2"),(len(p),1)),np.full(len(p),.42)
def csuit(p):
    s=sym(p);x=s[:,0];y=p[:,1];c=np.tile(C("#15191e"),(len(p),1));r=np.full(len(p),.78);b=C("#0a6fae");g=C("#2b323a")
    side=((x>.125)&(y>.97)&(y<1.33)&(np.abs(p[:,2]+.0)<.035))|((y<.90)&(y>.14)&(np.abs(p[:,2]-.0+.02)<.016)&(x>.11))
    c[side]=b
    ar=(x>.235)&(y>.93)&(((s-V(*EL))[:,2]>.02));c[ar&(np.abs(p[:,2]-.03)<.012)]=b
    kn=((x-.112)/.052)**2+((y-.50)/.085)**2<1;c[kn&(p[:,2]>.01)]=g;r[kn&(p[:,2]>.01)]=.55
    z=(np.abs(p[:,0])<.006)&(p[:,2]>0)&(y>.95);c[z]=C("#7f8b96");r[z]=.35
    c[y>1.503]=b;return c,r
def cboot(p):
    y=p[:,1];c=np.tile(C("#171b20"),(len(p),1));c[(y>.205)]=C("#0a6fae");r=np.full(len(p),.7);return c,r
def cglove(p):
    y=p[:,1];c=np.tile(C("#171b20"),(len(p),1));c[y>.905]=C("#0a6fae");return c,np.full(len(p),.75)
def cfin(p):
    s=sym(p);u,v,w=fr();a=(s-V(*TOE))@V(*u);b=np.abs((s-V(*TOE))@V(*v));W=.050+.058*np.clip((a+.02)/.40,0,1)**.8
    c=np.tile(C("#ffc21a"),(len(p),1));dk=(a<.03)|(b>W-.007);c=mix(c,C("#ff9a0a"),(a-.1)/.4);c[dk]=C("#14181c");return c,np.where(dk,.6,.38)
def flat(h,r):return lambda p:(np.tile(C(h),(len(p),1)),np.full(len(p),r))
def cvest(p):
    s=sym(p);c=np.tile(C("#1b2229"),(len(p),1));y=p[:,1];z=p[:,2];pa=(z>-.02)&(s[:,0]>.112)&(y<1.30);c[pa]=C("#0b62a4");c[(z>0)&(y>1.27)&(s[:,0]>.098)]=C("#0b62a4");return c,np.full(len(p),.62)
def clead(p):
    t=torso(p);an=np.arctan2(np.abs(p[:,0]),p[:,2]);w=np.minimum(np.abs(an-.62),np.abs(an-1.12))*.14<.030;c=np.tile(C("#101418"),(len(p),1));c[w]=C("#79858f");b=(np.abs(p[:,0])<.032)&(p[:,2]>0);c[b]=C("#dfe7ec");return c,np.where(b,.22,np.where(w,.5,.8))
B=((-.46,-.02,-.17),(.46,1.80,.17))
P={ # naziv: sdf, granice, korak, broj trokuta, boje
"tijelo":(body,((-.44,-.13,-.16),(.44,1.80,.16)),.0052,11000,cbody),
"stopala":(feet,((-.24,-.12,-.17),(.24,.17,.12)),.0024,8000,cbody),
"odijelo":(suit,((-.44,.10,-.17),(.44,1.57,.17)),.0045,17000,csuit),
"kapuljaca":(hood,((-.12,1.47,-.15),(.12,1.82,.15)),.0030,4500,flat("#15191e",.78)),
"cizme":(boot,((-.25,-.14,-.18),(.25,.26,.14)),.0030,8000,cboot),
"rukavice":(glove,((-.43,.68,-.03),(.43,.97,.14)),.0032,7000,cglove),
"peraje":(fin,((-.35,-.66,-.19),(.35,.20,.26)),.0036,10000,cfin),
"prsluk":(vest,((-.27,.93,-.22),(.27,1.54,.22)),.0042,11000,cvest),
"dzepovi":(pockets,((-.21,.97,.02),(.21,1.15,.19)),.003,3500,flat("#12181e",.6)),
"trake":(straps,((-.2,.96,-.1),(.2,1.54,.2)),.0028,4500,flat("#0c1013",.72)),
"kopce":(buckles,((-.15,.97,.04),(.15,1.28,.2)),.0026,3500,flat("#2c3640",.32)),
"ploca":(plate,((-.12,1.0,-.36),(.12,1.40,-.10)),.004,2500,flat("#0e1216",.5)),
"maska":(maskframe,((-.10,1.59,-.02),(.10,1.73,.16)),.0018,8000,flat("#0d1013",.35)),
"staklo":(lens,((-.08,1.62,.08),(.08,1.71,.14)),.0014,1600,flat("#8fe6ff",.05)),
"remen":(strap,((-.11,1.60,-.14),(.11,1.75,.08)),.0024,2600,flat("#101317",.6)),
"olovo":(lead,((-.23,.89,-.18),(.23,1.0,.19)),.0026,5000,clead)}
def run(n):
    f,(lo,hi),h,tri,col=P[n];ax=[np.arange(lo[i],hi[i]+h,h,dtype=np.float32) for i in range(3)]
    D=np.empty([len(a) for a in ax],np.float32)
    for i in range(0,len(ax[0]),24):D[i:i+24]=f(np.stack(np.meshgrid(ax[0][i:i+24],ax[1],ax[2],indexing="ij"),-1))
    v,t,_,_=marching_cubes(D,0,spacing=(h,)*3);v=(v+np.array(lo)).astype(np.float32);t=t.astype(np.int32)
    if len(t)>tri:v,t=fs.simplify(v,t,1-tri/len(t),agg=4)
    v=v.astype(np.float32);e=h*.9;g=cijelo if f in (body,feet) else f;N=np.stack([g(v+V(*(np.eye(3)[k]*e)))-g(v-V(*(np.eye(3)[k]*e))) for k in range(3)],-1);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]];fl=(np.cross(b-a,c-a)*(N[t].sum(1))).sum(1);
    if (fl<0).mean()>.5:t=t[:,::-1]
    c,r=col(v);c=((np.clip(c,0,255)));rgba=np.concatenate([c,r[:,None]*255],1).astype(np.uint8)
    assert len(v)<65536
    return n,v,N,rgba,t
if __name__=="__main__":
    out={};blob=b"";tot=0
    with ProcessPoolExecutor(4) as ex:
        for n,v,N,c,t in ex.map(run,sys.argv[1:] or P):
            q=np.round(v*16000).astype("<i2");nn=np.concatenate([np.round(N*127),np.zeros((len(N),1))],1).astype(np.int8)
            # tekstura kuta: pozicije, normale, boje (rgb + hrapavost), indeksi
            o=[]
            for a in (q,nn,c,t.astype("<u2")):
                while len(blob)%4:blob+=b"\0"
                o.append(len(blob));blob+=a.tobytes()
            out[n]=[*o,len(v),len(t)*3];tot+=len(t);print(n,len(v),len(t),flush=True)
    dst=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../public/ronilac-model.js")
    open(dst,"w").write("/* Izrađeno: test/model/ronilac.py, ne mijenjati ručno */\nexport const dijelovi="+json.dumps(out,separators=(",",":"))+";\nexport const podaci=\""+base64.b64encode(blob).decode()+"\";\n")
    print("trokuta",tot,"kB",os.path.getsize(dst)//1024)
