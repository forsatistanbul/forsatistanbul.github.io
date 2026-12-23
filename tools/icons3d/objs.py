from lib import *
T='/tmp/ic/tex/'
def coin(loc,par=None,r=.2,rot=(0,0,0)):
    g=gold(.25);cyl(r,.05,loc,g,.012,rot,par=par);e=empty(loc,rot);
    if par:e.parent=par
    tor(r*.84,.008,(0,0,.026),g,par=e);text('$',r*1.25,(0,0,.026),g,.006,par=e)
def leather(col='#74122a'):
    m=mat('le',col,.42,bump=.28,bscale=70,coat=.15);return m
def passport():
    book((.42,.42,.97),(R(84),R(15),R(-20)));book((-.16,0,.95),(R(81),0,R(-24)))
    cam((0,-7.4,2.2),(.12,0,.96),84)
def book(loc,rot,tex='passport_mask',col='#74122a'):
    w,h=1.32,1.875
    e=empty(loc,rot)
    m=leather(col);nt=m.node_tree;p=nt.nodes['Principled BSDF'];im=img(m,T+tex+'.png',w,h);im.image.colorspace_settings.name='Non-Color'
    mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=lin(col);mx.inputs[7].default_value=lin('#f0c25c');nt.links.new(im.outputs[0],mx.inputs[0]);nt.links.new(mx.outputs[2],p.inputs['Base Color']);nt.links.new(im.outputs[0],p.inputs['Metallic'])
    mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[3].default_value=.42;mr.inputs[4].default_value=.24;nt.links.new(im.outputs[0],mr.inputs[0]);nt.links.new(mr.outputs[0],p.inputs['Roughness'])
    b=[n for n in nt.nodes if n.type=='BUMP'][0];b2=nt.nodes.new('ShaderNodeBump');b2.inputs['Strength'].default_value=.5;b2.inputs['Distance'].default_value=.012;b2.invert=True;nt.links.new(im.outputs[0],b2.inputs['Height']);nt.links.new(b.outputs[0],b2.inputs['Normal']);nt.links.new(b2.outputs[0],p.inputs['Normal'])
    c=(1,0,0,1);sh=rrect(w,h,.09,corners=c)
    poly(sh,.035,(0,0,.085),m,.008,par=e);poly(sh,.035,(0,0,-.085),leather(col),.008,par=e)
    pg=mat('pg','#efe6d2',.8)
    for i in range(9):poly(rrect(w-.05-.004*(i%3),h-.05,.08,corners=c),.0125,(-.012,0,-.058+i*.0145),pg,.003,par=e)
    s=cyl(.1025,h,(-w/2,0,0),leather(col),0,(R(90),0,0),par=e);s.scale=(.45,1,1)
def card(tex,par,chip=False):
    w,h=2.1,1.325
    m=mat('c'+tex,'#fff',.28,coat=.35);im=img(m,T+tex+'.png',w,h);m.node_tree.links.new(im.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    poly(rrect(w,h,.085),.035,(0,0,0),m,.007,par=par)
    if chip:
        g=gold(.3);k=mat('k','#7a5a1c',.5,1);poly(rrect(.36,.29,.05),.012,(.66,.3,.02),g,.003,par=par)
        for a in((.56,.3,.09,.006),(.76,.3,.09,.006)):box((a[2]*1.3,.006,.004),(a[0],a[1]+.045,.027),0,k,par=par);box((a[2]*1.3,.006,.004),(a[0],a[1]-.045,.027),0,k,par=par)
        poly(rrect(.13,.17,.03),.006,(.66,.3,.0265),k,.001,par=par);poly(rrect(.115,.155,.025),.008,(.66,.3,.0265),g,.001,par=par)
        import random;random.seed(3);d=mat('mrz','#5b1c30',.5)
        for r in range(3):
            x=-.93
            while x<.9:
                ww=random.choice((.05,.09,.13));box((ww,.05,.002),(x+ww/2,-.38-r*.1,.0185),0,d,par=par);x+=ww+.03
def kimlik():
    e=empty((.2,.3,1.16),(R(80),R(-15),R(-16)));card('kimlik_back',e,True)
    e=empty((-.06,-.18,.74),(R(76),R(5),R(-16)));card('kimlik',e)
    cam((0,-7.4,2.3),(0.05,0,.95),82)
def bank():
    st=mat('st','#ece7dc',.5,bump=.15,bscale=25);st2=mat('st2','#d9d2c4',.55,bump=.2,bscale=25);g=gold(.25);dk=mat('dk','#0d3a4c',.25,.2,coat=.6)
    e=empty((0,.1,0),(0,0,R(-24)))
    for i in range(3):box((2.3-.16*i,1.5-.16*i,.09),(0,0,.045+.09*i),.012,st2,par=e)
    box((1.6,.75,1.0),(0,.12,.77),.01,st,par=e)
    box((.36,.04,.72),(0,-.27,.63),.012,dk,par=e);tor(.012,.012,(.05,-.3,.62),g,par=e);box((.44,.03,.78),(0,-.262,.66),.01,g,par=e)
    for x in(-.52,.52):box((.26,.03,.5),(x,-.262,.72),.008,g,par=e);box((.21,.04,.45),(x,-.265,.72),.005,dk,par=e)
    for x in(-.78,-.27,.27,.78):
        n=20;pts=[]
        for i in range(n*8):
            a=2*pi*i/(n*8);q=.088-.009*abs(math.sin(a*n/2))**.6;pts.append((q*math.cos(a),q*math.sin(a)))
        poly(pts,.86,(x,-.5,.76),st,.002,par=e)
        for z,r in((.3,.125),(.335,.11),(1.19,.11)):cyl(r,.035,(x,-.5,z),st,.012,par=e)
        box((.26,.26,.05),(x,-.5,1.23),.01,st,par=e)
    for x in(-.82,.82):
        for y in(.0,.4):cyl(.08,.9,(x,y,.74),st,.004,par=e)
    box((1.98,1.24,.2),(0,-.02,1.35),.012,st,par=e);box((2.1,1.36,.05),(0,-.02,1.475),.012,st2,par=e)
    text('BANK',.17,(0,-.643,1.35),g,.012,(R(90),0,0),par=e)
    poly([(-1.04,0),(1.04,0),(0,.42)],1.3,(0,-.02,1.5),st,.012,(R(90),0,0),par=e)
    poly([(-.82,.06),(.82,.06),(0,.35)],.02,(0,-.672,1.5),st2,.004,(R(90),0,0),par=e)
    for s in(-1,1):
        L=math.hypot(1.08,.44);box((L,1.4,.045),(s*.54,-.02,1.735),.01,st2,(0,s*math.atan2(.44,1.08),0),par=e)
    e2=empty((0,-.7,1.62),(R(90),0,0));e2.parent=e;cyl(.085,.03,(0,0,0),g,.01,par=e2)
    for x,y,n in((-.98,-1.0,4),(-.6,-1.18,2),(.95,-1.02,6)):
        for i in range(n):coin((x+.015*math.sin(i*5),y+.012*math.cos(i*3),.027+i*.052),e,.19)
    cam((0,-8.6,2.9),(0,0,.86),84)

def sheet(tex,w,h,loc,rot,curl=.0,par=None,th=.012):
    m=mat('s'+tex,'#ffffff',.6);im=img(m,T+tex+'.png',w,h);m.node_tree.links.new(im.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    n=40;vs=[];fs=[]
    for i in range(n+1):
        for j in(0,1):
            y=-h/2+h*i/n;vs.append(((j-.5)*w,y,curl*(max(0,(y/h+.5)-.72)/.28)**2-curl*.6*(max(0,.2-(y/h+.5))/.2)**2))
    for i in range(n):a=2*i;fs.append((a,a+1,a+3,a+2))
    me=D.meshes.new('s');me.from_pydata(vs,[],fs);o=D.objects.new('s',me);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=rot
    for p in me.polygons:p.use_smooth=True
    o.modifiers.new('so','SOLIDIFY').thickness=th;mk(o,m)
    if par:o.parent=par
    return o
NAVY,TEAL='#0b3347','#12897f'
def guide():
    book((.05,0,.95),(R(81),0,R(-26)),'bookmask',NAVY);cam((0,-7.4,2.2),(.05,0,.95),88)
def building():
    wall=mat('w','#f1ece2',.55);gl=mat('gl','#1c5a70',.06,.55,coat=1);rail=mat('r','#9fd6dc',.05,0,trans=.7);w2=mat('w2','#b98a5a',.5);dk=mat('dk','#12303d',.4);gr=mat('gr','#3f7d3a',.8,bump=.6,bscale=18)
    e=empty((0,0,0),(0,0,R(-32)));box((2.3,1.75,.07),(0,0,.035),.03,mat('b','#cfc7b8',.7),par=e)
    def tower(x,y,w,d,n,fh=.21):
        z=.07;box((w-.1,d-.1,n*fh),(x,y,z+n*fh/2),.005,gl,par=e)
        for i in range(n+1):box((w,d,.045),(x,y,z+i*fh),.008,wall,par=e)
        for sx in(-1,1):
            for sy in(-1,1):box((.13,.13,n*fh),(x+sx*(w/2-.07),y+sy*(d/2-.07),z+n*fh/2),.008,wall if sx<0 else w2,par=e)
        for i in range(1,n):
            zz=z+i*fh;box((w*.5,.17,.03),(x,y-d/2-.07,zz),.006,wall,par=e);box((w*.5,.012,.09),(x,y-d/2-.15,zz+.06),0,rail,par=e)
            box((.17,d*.42,.03),(x-w/2-.07,y,zz),.006,wall,par=e);box((.012,d*.42,.09),(x-w/2-.15,y,zz+.06),0,rail,par=e)
        for k in(-.17,.17):box((.02,.02,n*fh),(x+k*w,y-d/2+.045,z+n*fh/2),0,dk,par=e)
        box((w*.45,d*.45,.12),(x,y,z+n*fh+.07),.01,w2,par=e)
    tower(-.42,.12,.86,.86,9);tower(.58,.2,.74,.8,6)
    import random;random.seed(5)
    for x,y,r in((.35,-.62,.13),(.72,-.6,.11),(-.98,-.62,.12),(1.0,-.45,.1),(-.05,-.7,.09)):cyl(.018,.16,(x,y,.14),w2,0,par=e);sph(r,(x,y,.27),gr,(1,1,1.1),par=e)
    cam((0,-8.6,3.1),(0,0,.95),84)
def scale():
    g=gold(.2);wd=mat('wd','#4a1712',.3,coat=.6,bump=.1,bscale=12);e=empty((0,0,0),(0,0,R(-14)))
    cyl(.52,.12,(0,0,.06),wd,.03,par=e);cyl(.4,.06,(0,0,.15),g,.02,par=e);cyl(.075,1.45,(0,0,.9),g,.01,par=e,r2=.045);sph(.09,(0,0,.32),g,par=e);sph(.075,(0,0,1.25),g,par=e);sph(.1,(0,0,1.7),g,par=e);cyl(.03,.16,(0,0,1.83),g,.01,par=e,r2=.005)
    t=R(7);ax=empty((0,0,1.66),(0,t,0));ax.parent=e;tube([(-.92,0,-.03),(-.5,0,.07),(0,0,0),(.5,0,.07),(.92,0,-.03)],.034,g,par=ax)
    for s in(-1,1):
        x=s*.92*math.cos(t);z=1.63-s*.92*math.sin(t);sph(.05,(x,0,z),g,par=e);zz=z-.82
        for k in range(3):
            a=2*pi*k/3+.5;tube([(x,0,z),(x+.38*math.cos(a),.38*math.sin(a),zz)],.008,g,par=e)
        p=sph(.4,(x,0,zz),g,(1,1,.38),par=e);p.data=p.data.copy()
        import bmesh;b=bmesh.new();b.from_mesh(p.data);bmesh.ops.delete(b,geom=[v for v in b.verts if v.co.z>.001],context='VERTS');b.to_mesh(p.data);b.free();p.modifiers.new('s','SOLIDIFY').thickness=.03
        tor(.4,.018,(x,0,zz),g,par=e)
    cam((0,-7.8,2.2),(0,0,.95),80)
def seal(e,loc,r=.2):
    w=mat('wx','#a80f22',.28,coat=.6);pts=[((r+.02*math.sin(7*a)+.012*math.sin(11*a+1))*math.cos(a),(r+.02*math.sin(7*a)+.012*math.sin(11*a+1))*math.sin(a)) for a in[2*pi*i/90 for i in range(90)]]
    for s in(-1,1):poly([(-.07,0),(.07,0),(.07,-.42),(0,-.35),(-.07,-.42)],.012,(loc[0]+s*.06,loc[1],loc[2]-.02),mat('rb','#c8102e',.45),.003,(0,0,R(s*16)),par=e)
    poly(pts,.06,loc,w,.02,par=e);tor(r*.7,.012,(loc[0],loc[1],loc[2]+.03),w,par=e);poly([(r*.45*(1 if i%2==0 else .42)*math.sin(pi*i/5),r*.45*(1 if i%2==0 else .42)*math.cos(pi*i/5)) for i in range(10)],.03,(loc[0],loc[1],loc[2]+.03),w,.006,par=e)
def deed():
    e=empty((.2,.28,1.0),(R(80),R(8),R(-16)));sheet('contract',1.42,1.846,(0,0,0),(0,0,0),.1,par=e)
    e=empty((-.06,0,.96),(R(77),R(-3),R(-16)));sheet('deed',1.42,1.846,(0,0,0),(0,0,0),.12,par=e);seal(e,(.42,-.52,.03));cam((0,-7.4,2.2),(.05,0,.96),86)
def receipt():
    e=empty((-.16,0,1.0),(R(79),R(-4),R(-18)));sheet('tax',1.13,1.93,(0,0,0),(0,0,0),.16,par=e)
    c=mat('cd','#0c4a5c',.22,coat=.8);e=empty((.52,-.3,.44),(R(72),R(-14),R(-18)));poly(rrect(1.2,.757,.06),.03,(0,0,0),c,.006,par=e);poly(rrect(.2,.16,.03),.01,(-.38,.06,.018),gold(.3),.002,par=e)
    for i in range(4):box((.17,.04,.006),(-.4+i*.24,-.14,.017),.002,gold(.3),par=e)
    cyl(.1,.006,(.36,-.24,.017),gold(.3),0,par=e);cyl(.1,.006,(.47,-.24,.019),mat('r','#c8102e',.3),0,par=e)
    for i in range(4):coin((-.62,-.55,.027+i*.052),None,.19)
    cam((0,-7.4,2.2),(.05,0,.95),86)
def key():
    g=gold(.2);e=empty((-.12,0,.86),(R(74),R(38),R(-14)))
    ring=[(.36*math.cos(2*pi*i/48),.36*math.sin(2*pi*i/48)) for i in range(48)];
    def K(par,m,s=1):
        poly([(.36*math.cos(2*pi*i/60),.34*math.sin(2*pi*i/60)) for i in range(60)],.1,(0,.62,0),m,.03,par=par,holes=[[(.12*math.cos(2*pi*i/40),.12+.1*math.sin(2*pi*i/40)) for i in range(40)]])
        pts=[(-.12,.35),(-.12,-.95),(-.04,-1.05),(.06,-1.0),(.06,-.92),(.16,-.84),(.09,-.75),(.17,-.66),(.08,-.56),(.17,-.46),(.09,-.36),(.14,-.27),(.12,-.2),(.12,.35)]
        poly(pts,.075,(0,0,0),m,.012,par=par);box((.03,1.0,.012),(-.04,-.35,.042),.004,mat('d','#8a6420',.4,1),par=par)
    K(e,g);k2=empty((.0,.0,-.16),(0,0,R(34)));k2.parent=e;k2.location=(.42,.12,-.16);K(k2,mat('sv','#cfd6da',.2,1))
    tor(.27,.022,(.02,.98,-.03),mat('sv2','#d5dade',.15,1),(R(62),R(20),0),par=e)
    h=empty((.72,-.35,.42),(R(82),R(-8),R(-22)));t=mat('t',TEAL,.25,coat=.8);poly([(-.34,-.34),(.34,-.34),(.34,.1),(.46,.1),(0,.5),(-.46,.1),(-.34,.1)],.14,(0,0,0),t,.03,par=h);poly([(-.09,-.33),(.09,-.33),(.09,0),(-.09,0)],.03,(0,0,.075),g,.006,par=h);tor(.07,.018,(0,.52,0),g,par=h)
    cam((0,-7.4,2.2),(.12,0,.84),84)
def fpen(e):
    b=mat('pb',NAVY,.12,coat=1);g=gold(.18)
    cyl(.1,.95,(0,0,.35),b,.02,par=e);cyl(.105,.05,(0,0,-.12),g,.01,par=e);cyl(.1,.75,(0,0,1.18),b,.03,par=e,r2=.085);cyl(.108,.05,(0,0,.82),g,.01,par=e);cyl(.06,.06,(0,0,1.57),g,.02,par=e)
    cyl(.05,.3,(0,0,-.28),b,.01,par=e,r2=.085);n=poly([(-.055,0),(.055,0),(.05,-.14),(0,-.36),(-.05,-.14)],.02,(0,0,-.42),g,.006,(R(90),0,0),par=e);box((.035,.02,.55),(0,-.12,1.2),.008,g,par=e);sph(.03,(0,-.12,.93),g,par=e)
def pen():
    e=empty((-.05,.1,.92),(R(74),0,R(-16)));sheet('contract',1.42,1.846,(0,0,0),(0,0,0),.12,par=e)
    p=empty((.33,-.62,.62),(R(14),R(38),R(-10)),1.0);fpen(p);cam((0,-7.4,2.2),(.2,0,.92),82)
def house(e,s=1):
    w=mat('hw','#f1ece2',.5);r=mat('hr','#a5281f',.45,bump=.3,bscale=30);d=mat('hd',NAVY,.3,coat=.5);box((.9,.75,.6),(0,0,.3),.012,w,par=e);poly([(-.45,0),(.45,0),(0,.38)],.75,(0,0,.6),w,.006,(R(90),0,0),par=e)
    L=math.hypot(.58,.46)
    for q in(-1,1):box((L,.95,.06),(q*.27,0,.83),.012,r,(0,q*math.atan2(.4,.5),0),par=e)
    box((.2,.03,.36),(0,-.38,.18),.008,d,par=e)
    for x in(-.29,.29):box((.17,.03,.2),(x,-.38,.33),.008,mat('wy','#7fc4d6',.1,.3),par=e)
def search():
    e=empty((-.1,.25,0),(0,0,R(-24)),1.35);house(e);g=gold(.18);m=empty((.12,-.62,.98),(R(84),R(-38),R(-8)))
    tor(.62,.06,(0,0,0),g,par=m);l=sph(.6,(0,0,0),mat('ln','#eafcff',.0,trans=1,ior=1.12),(1,1,.1),par=m);cyl(.05,.2,(0,-.74,0),g,.01,(R(90),0,0),par=m);cyl(.095,.8,(0,-1.2,0),mat('hn','#3a120e',.25,coat=.8),.04,(R(90),0,0),par=m);cyl(.1,.05,(0,-.84,0),g,.01,(R(90),0,0),par=m)
    cam((0,-7.6,2.3),(.1,0,.82),76)
def chart():
    e=empty((-.08,.1,.98),(R(78),0,R(-18)));poly(rrect(1.6,2.0,.09),.06,(0,0,-.05),mat('cb','#5b3620',.4,coat=.4,bump=.1,bscale=14),.015,par=e);sheet('report',1.38,1.76,(0,-.06,.0),(0,0,0),0,par=e)
    s=mat('sv','#8f999f',.3,1);poly(rrect(.62,.2,.05),.07,(0,.92,.02),s,.015,par=e);poly(rrect(.3,.18,.08),.05,(0,1.02,.02),s,.012,par=e)
    for x,h,c in((.5,.3,TEAL),(.74,.5,TEAL),(.98,.74,'#c0142c')):box((.18,.18,h),(x,-.62+.0*x,h/2),.02,mat('x'+c,c,.25,coat=.7))
    cam((0,-7.6,2.2),(.14,0,.95),82)
def calc():
    e=empty((0,0,.95),(R(76),0,R(-20)));poly(rrect(1.42,1.95,.16),.2,(0,0,0),mat('bd',NAVY,.35,coat=.4),.04,par=e);poly(rrect(1.2,.42,.05),.03,(0,.66,.1),mat('fr','#06161f',.3),.008,par=e)
    m=mat('lcd','#ffffff',.6);im=img(m,T+'lcd.png',1.1,.32);m.node_tree.links.new(im.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color']);poly(rrect(1.1,.32,.03),.02,(0,.66,.112),m,.002,par=e)
    lab=['7','8','9','÷','4','5','6','×','1','2','3','−','0','.','%','='];wh=mat('kw','#ece9e2',.35);tl=mat('kt',TEAL,.3,coat=.4);rd=mat('kr','#c0142c',.3,coat=.5);dk=mat('kd','#0b2433',.5);wt=mat('kq','#ffffff',.5)
    for i,t in enumerate(lab):
        x=-.45+(i%4)*.3;y=.27-(i//4)*.31;c=rd if t=='=' else tl if i%4==3 else wh;poly(rrect(.25,.25,.06),.1,(x,y,.12),c,.022,par=e);text(t,.18,(x,y,.171),dk if c is wh else wt,.002,par=e,font='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf')
    for i in range(3):coin((.72+.01*i,-.72,.027+i*.052),None,.2)
    cam((0,-7.4,2.3),(.08,0,.92),86)
def brief():
    l=mat('bl','#5a2413',.38,bump=.35,bscale=45,coat=.25);l2=mat('bl2','#6e2f19',.38,bump=.35,bscale=45,coat=.25);g=gold(.2);e=empty((0,0,0),(0,0,R(-24)))
    box((2.0,.6,1.3),(0,0,.67),.12,l,par=e);poly([(-1.01,.72),(-1.01,.1),(-.85,0),(.85,0),(1.01,.1),(1.01,.72)],.05,(0,-.32,.6),l2,.015,(R(90),0,0),par=e);box((2.02,.64,.07),(0,0,1.29),.03,l2,par=e)
    for x in(-.55,.55):box((.17,.045,.62),(x,-.35,.92),.012,l,par=e);poly(rrect(.24,.28,.04),.04,(x,-.375,.66),g,.01,(R(90),0,0),par=e);box((.1,.05,.1),(x,-.39,.66),.01,l,par=e)
    tube([(-.36,0,1.3),(-.36,0,1.5),(-.25,0,1.64),(.25,0,1.64),(.36,0,1.5),(.36,0,1.3)],.055,l2,par=e)
    for x in(-.36,.36):tor(.075,.02,(x,0,1.36),g,(R(90),0,0),par=e)
    cam((0,-7.6,2.5),(0,0,.82),80)
def chat():
    e=empty((-.02,0,.98),(R(79),R(5),R(-22)));poly(rrect(1.0,2.0,.16),.11,(0,0,0),mat('ph','#b9c2c8',.2,1),.03,par=e);poly(rrect(.95,1.95,.14),.02,(0,0,.05),mat('bz','#05090c',.1,coat=1),.004,par=e)
    m=mat('sc','#ffffff',.15,coat=.3);im=img(m,T+'screen.png',.88,1.858);p=m.node_tree.nodes['Principled BSDF'];m.node_tree.links.new(im.outputs[0],p.inputs['Base Color']);m.node_tree.links.new(im.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=.35;poly(rrect(.88,1.858,.11),.01,(0,0,.061),m,.001,par=e)
    def bub(loc,rot,col,w,h,s):
        q=empty(loc,rot);pts=rrect(w,h,.15);i=max(range(len(pts)),key=lambda i:0);t=[(s*w*.22,-h/2),(s*w*.34,-h/2-.17),(s*w*.05,-h/2)];
        cut=[p for p in pts];k=39 if len(cut)>39 else len(cut);cut=cut[:k]+(t if s<0 else t[::-1])+cut[k:];poly(cut,.13,(0,0,0),mat('b'+col,col,.18,coat=.9),.04,par=q)
        for x in(-.17,0,.17):sph(.052,(x,0,.075),mat('dt','#fff6e0',.3),(1,1,.5),par=q)
    bub((.62,-.35,1.42),(R(82),0,R(-22)),'#c0142c',.78,.5,-1);bub((-.6,-.4,.72),(R(82),0,R(-22)),TEAL,.66,.42,1)
    cam((0,-7.4,2.2),(0,0,.98),84)
def bulb():
    g=gold(.22);e=empty((0,0,0),(0,R(9),0));gl=mat('gls','#ffffff',.0,trans=1,ior=1.08)
    import bmesh;prof=[(.0,1.98),(.2,1.955),(.38,1.88),(.53,1.74),(.6,1.55),(.59,1.36),(.52,1.18),(.41,1.0),(.32,.84),(.28,.7),(.27,.6)];me=D.meshes.new('b');b=bmesh.new();vs=[b.verts.new((r,0,z)) for r,z in prof];ed=[b.edges.new((vs[i],vs[i+1])) for i in range(len(vs)-1)]
    bmesh.ops.spin(b,geom=vs+ed,cent=(0,0,0),axis=(0,0,1),angle=2*pi,steps=64);bmesh.ops.remove_doubles(b,verts=b.verts,dist=.001);b.to_mesh(me);b.free();o=D.objects.new('b',me);bpy.context.scene.collection.objects.link(o);o.parent=e
    for p in me.polygons:p.use_smooth=True
    s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2;mk(o,gl)
    cyl(.285,.08,(0,0,.58),g,.02,par=e)
    for i in range(5):tor(.255,.036,(0,0,.5-i*.075),g,(R(3),0,0),par=e)
    cyl(.25,.4,(0,0,.36),g,.01,par=e);cyl(.12,.12,(0,0,.12),mat('bk','#15181a',.4),.03,par=e,r2=.22);cyl(.035,.6,(0,0,.88),mat('gs','#dfeef0',.05,trans=.6),.01,par=e)
    f=mat('fi','#ffb84a',.4,emit='#ff9a1f',es=5)
    for a in(0,60,120):
        q=empty((0,0,0),(0,0,R(a)));q.parent=e;tube([(-.1,0,1.12),(-.22,0,1.35),(-.13,0,1.62),(0,0,1.42),(.13,0,1.62),(.22,0,1.35),(.1,0,1.12)],.013,f,par=q);tube([(-.1,0,1.12),(0,0,1.0),(.1,0,1.12)],.008,g,par=q)
    m=gl;nt=m.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');mx=nt.nodes.new('ShaderNodeMixShader');lw=nt.nodes.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.35;mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[3].default_value=.1;mr.inputs[4].default_value=.75;tr=nt.nodes.new('ShaderNodeBsdfTransparent');p=nt.nodes.new('ShaderNodeBsdfPrincipled');p.inputs['Base Color'].default_value=lin('#8fb9c6');p.inputs['Roughness'].default_value=.04;p.inputs['Metallic'].default_value=.55
    nt.links.new(lw.outputs['Facing'],mr.inputs[0]);nt.links.new(mr.outputs[0],mx.inputs[0]);nt.links.new(tr.outputs[0],mx.inputs[1]);nt.links.new(p.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],o.inputs[0])
    cam((0,-7.4,2.2),(0,0,1.0),86)
def star():
    g=gold(.16);e=empty((0,0,0),(0,0,R(-22)));box((1.05,.7,.22),(0,0,.11),.03,mat('mb',NAVY,.15,coat=1),par=e);box((.8,.5,.1),(0,0,.27),.02,g,par=e);cyl(.1,.5,(0,0,.52),g,.01,par=e,r2=.06)
    import bmesh;me=D.meshes.new('s');b=bmesh.new();o_=[b.verts.new(((.78 if i%2==0 else .34)*math.sin(pi*i/5),0,(.78 if i%2==0 else .34)*math.cos(pi*i/5))) for i in range(10)];f=b.verts.new((0,-.24,0));k=b.verts.new((0,.24,0))
    for i in range(10):b.faces.new((o_[i],o_[(i+1)%10],f));b.faces.new((o_[(i+1)%10],o_[i],k))
    bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);b.free();o=D.objects.new('s',me);bpy.context.scene.collection.objects.link(o);o.parent=e;o.location=(0,0,1.22);m=o.modifiers.new('b','BEVEL');m.width=.025;m.segments=4;mk(o,g)
    cam((0,-7.4,2.2),(0,0,.98),86)
def tag():
    g=gold(.2);e=empty((.02,0,.92),(R(80),R(-24),R(-16)));pts=[(-.55,-.95),(.55,-.95),(.55,.55),(.26,.95),(-.26,.95),(-.55,.55)];hole=[(.1*math.cos(2*pi*i/40),.66+.1*math.sin(2*pi*i/40)) for i in range(40)]
    poly(pts,.08,(0,0,0),mat('tg',TEAL,.35,coat=.6,bump=.08,bscale=60),.02,par=e,holes=[hole]);tor(.115,.03,(0,.66,.04),g,par=e);text('$',1.0,(0,-.22,.045),g,.025,par=e)
    q=empty((.34,.25,.95),(R(82),R(8),R(-16)));poly(pts,.08,(0,0,0),mat('tg2','#f1ece2',.5),.02,par=q,holes=[hole]);tor(.115,.03,(0,.66,.04),g,par=q)
    tube([(0,.66,.1),(.1,.95,.12),(.05,1.2,.0),(-.12,1.12,-.1),(-.02,.85,-.12),(0,.66,-.05)],.02,mat('st','#c0142c',.7),par=e);cam((0,-7.4,2.2),(.1,0,.98),82)
def headset():
    d=mat('hs','#e6e1d6',.3,coat=.6);p=mat('pd','#1a1d20',.7,bump=.2,bscale=60);g=gold(.2);e=empty((0,0,.72),(0,0,R(-32)))
    arc=[(.72*math.cos(a),0,.25+.82*math.sin(a)) for a in[pi*i/14 for i in range(15)]];o=tube(arc,.085,d,par=e);tube([(x*.93,0,.25+(z-.25)*.93) for x,_,z in arc[3:12]],.085,p,par=e)
    for s in(-1,1):
        cyl(.32,.16,(s*.74,0,.05),d,.05,(0,R(90),0),par=e);cyl(.3,.15,(s*.6,0,.05),p,.06,(0,R(90),0),par=e);cyl(.19,.03,(s*.83,0,.05),g,.01,(0,R(90),0),par=e);box((.07,.12,.3),(s*.73,0,.32),.02,g,par=e)
    tube([(-.74,-.08,-.12),(-.74,-.42,-.4),(-.55,-.66,-.5),(-.25,-.74,-.48)],.026,d,par=e);sph(.09,(-.2,-.75,-.48),p,(1.5,1,1),par=e);cam((0,-7.6,2.3),(0,0,.85),84)
