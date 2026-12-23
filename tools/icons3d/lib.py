import bpy,math,sys,random
from mathutils import Vector
from math import radians as R,pi
D=bpy.data
def lin(h):
    h=h.lstrip('#');h=h*2 if len(h)==3 else h;v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in v)+(1,)
def reset(res=512,spp=96):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=spp;s.cycles.use_denoising=True
    s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.02;s.cycles.max_bounces=8
    s.render.film_transparent=True;s.cycles.film_transparent_glass=True;s.render.resolution_x=s.render.resolution_y=res;s.render.resolution_percentage=100
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - High Contrast';s.view_settings.exposure=.12
    w=D.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.85,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.24
    def area(loc,size,e,c=(1,1,1),tgt=(0,0,.9),sy=None):
        l=D.lights.new('a','AREA');l.energy=e;l.size=size;l.color=c
        if sy:l.shape='RECTANGLE';l.size_y=sy
        o=D.objects.new('a',l);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    area((-3.2,-3.6,4.6),2.6,330,(1,.96,.9));area((4.2,-2.2,2.6),1.2,130,(.8,.93,1),sy=4);area((-1.5,3.6,3.6),2.5,240,(.75,.95,1));area((0,-5,1),4,28)
    pl=mk(box((12,12,.01),(0,0,-.006),0),mat('fl','#888888',.9));pl.is_shadow_catcher=True
    return s
def cam(loc=(0,-7.4,2.5),tgt=(0,0,.95),lens=85):
    c=D.cameras.new('c');c.lens=lens;o=D.objects.new('c',c);bpy.context.scene.collection.objects.link(o);o.location=loc
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=o
def mat(n,col,rough=.4,metal=0,coat=0,trans=0,emit=None,es=0,bump=0,bscale=200,ior=1.5,sss=0):
    m=D.materials.new(n);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];i=p.inputs
    i['Base Color'].default_value=lin(col) if isinstance(col,str) else col;i['Roughness'].default_value=rough;i['Metallic'].default_value=metal;i['Coat Weight'].default_value=coat;i['Coat Roughness'].default_value=.06
    i['Transmission Weight'].default_value=trans;i['IOR'].default_value=ior;i['Subsurface Weight'].default_value=sss
    if emit:i['Emission Color'].default_value=lin(emit);i['Emission Strength'].default_value=es
    if bump:
        nt=m.node_tree;t=nt.nodes.new('ShaderNodeTexCoord');n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=bscale;n.inputs['Detail'].default_value=3
        b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.01
        nt.links.new(t.outputs['Object'],n.inputs['Vector']);nt.links.new(n.outputs[0],b.inputs['Height']);nt.links.new(b.outputs[0],i['Normal'])
    return m
def gold(r=.22):return mat('gold','#f3bf69',r,1)
def img(m,path,w,h,axes='xy'):
    """image over object coords, returns image node"""
    nt=m.node_tree;t=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');im=nt.nodes.new('ShaderNodeTexImage');im.image=D.images.load(path);im.extension='EXTEND'
    mp.inputs['Location'].default_value=(.5,.5,0);mp.inputs['Scale'].default_value=(1/w,1/h,1);nt.links.new(t.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],im.inputs[0]);return im
def mk(o,m):o.data.materials.clear();o.data.materials.append(m);return o
def bev(o,w,seg=4):
    if w:
        b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=R(40)
        for p in o.data.polygons:p.use_smooth=True
        n=o.modifiers.new('n','WEIGHTED_NORMAL')
    return o
def box(sz,loc,b=.02,m=None,rot=(0,0,0),par=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.scale=sz;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    bev(o,b)
    if m:mk(o,m)
    if par:o.parent=par
    return o
def cyl(r,d,loc,m=None,b=.01,rot=(0,0,0),v=64,par=None,r2=None):
    if r2 is None:bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=loc,rotation=rot,vertices=v)
    else:bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=d,location=loc,rotation=rot,vertices=v)
    o=bpy.context.object;bev(o,b,3)
    for p in o.data.polygons:p.use_smooth=True
    if m:mk(o,m)
    if par:o.parent=par
    return o
def sph(r,loc,m=None,sc=(1,1,1),par=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=64,ring_count=32);o=bpy.context.object;o.scale=sc
    for p in o.data.polygons:p.use_smooth=True
    if m:mk(o,m)
    if par:o.parent=par
    return o
def tor(r,t,loc,m=None,rot=(0,0,0),par=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,location=loc,rotation=rot,major_segments=72,minor_segments=24);o=bpy.context.object
    for p in o.data.polygons:p.use_smooth=True
    if m:mk(o,m)
    if par:o.parent=par
    return o
def poly(pts,d,loc=(0,0,0),m=None,b=.01,rot=(0,0,0),par=None,holes=()):
    """2D shape in xy extruded along z, centred"""
    c=D.curves.new('p','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=max(d/2-b,.0005);c.bevel_depth=b;c.bevel_resolution=3;c.offset=-b
    for q in (pts,*holes):
        s=c.splines.new('POLY');s.points.add(len(q)-1);s.use_cyclic_u=True
        for i,p in enumerate(q):s.points[i].co=(p[0],p[1],0,1)
    o=D.objects.new('p',c);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=rot
    if m:c.materials.append(m)
    if par:o.parent=par
    return o
def rrect(w,h,r,n=12,corners=(1,1,1,1)):
    o=[]
    for (cx,cy,a),f in zip(((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)),corners):
        if not f:sx=1 if cx>0 else -1;sy=1 if cy>0 else -1;o.append((sx*w/2,sy*h/2));continue
        for i in range(n+1):
            t=R(a+90*i/n);o.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return o
def tube(pts,r,m,par=None,cyc=False):
    c=D.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;c.use_fill_caps=True;s=c.splines.new('NURBS' if len(pts)>2 else 'POLY');s.points.add(len(pts)-1)
    for i,p in enumerate(pts):s.points[i].co=(*p,1)
    if len(pts)>2:s.use_endpoint_u=True;s.order_u=3
    s.use_cyclic_u=cyc;o=D.objects.new('t',c);bpy.context.scene.collection.objects.link(o);c.materials.append(m)
    if par:o.parent=par
    return o
def text(t,size,loc,m,d=.01,rot=(0,0,0),par=None,font='/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'):
    c=D.curves.new('x','FONT');c.body=t;c.size=size;c.extrude=d;c.align_x='CENTER';c.align_y='CENTER';c.font=D.fonts.load(font);o=D.objects.new('x',c);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;c.materials.append(m)
    if par:o.parent=par
    return o
def empty(loc=(0,0,0),rot=(0,0,0),sc=1):
    o=D.objects.new('e',None);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;o.scale=(sc,)*3;return o
def go(n):
    s=bpy.context.scene;s.render.filepath=f'/tmp/ic/out/{n}.png';bpy.ops.render.render(write_still=True)
