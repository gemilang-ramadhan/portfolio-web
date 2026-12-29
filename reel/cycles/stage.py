"""Blender Cycles studio. Run via blender -b --factory-startup -P ... -- shot output-directory."""
from math import sin, cos, pi, radians
from mathutils import Vector
import bpy, sys
from pathlib import Path

args=sys.argv[sys.argv.index('--')+1:]
shot, target = args[:2]
if shot not in ('cable', 'equipment', 'boat'):
    raise ValueError('Choose cable, equipment or boat')
preview='proof' in args
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.render.engine='CYCLES'
prefs=bpy.context.preferences.addons['cycles'].preferences
try:
    prefs.compute_device_type='OPTIX'
    prefs.refresh_devices()
    for d in prefs.devices: d.use=d.type=='OPTIX'
    if any(d.use for d in prefs.devices): S.cycles.device='GPU'
except Exception: pass
S.cycles.samples=5 if preview else 10
S.cycles.use_denoising=True
S.cycles.denoiser='OPTIX' if S.cycles.device=='GPU' else 'OPENIMAGEDENOISE'
S.cycles.max_bounces=5
S.cycles.transmission_bounces=4
S.cycles.sample_clamp_indirect=4
S.render.resolution_x=1600
S.render.resolution_y=900
S.render.resolution_percentage=60 if preview else 100
S.render.image_settings.file_format='JPEG'
S.render.image_settings.quality=98
S.render.use_persistent_data=True
S.render.fps=60
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'
S.world=bpy.data.worlds.new('Studio')
S.world.color=(.045,.052,.11)
S.render.film_transparent=False

def mat(name,c,metal=0,r=.3,glass=0,emit=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    for key,val in [('Base Color',(*c,1)),('Metallic',metal),('Roughness',r),('Transmission Weight',glass),('Emission Color',(*c,1)),('Emission Strength',emit)]:
        b.inputs[key].default_value=val
    return m
def parent():
    o=bpy.data.objects.new('Rig',None)
    S.collection.objects.link(o)
    return o
rig=parent()
def finish(o,m,b=0,par=rig):
    o.data.materials.append(m)
    o.parent=par
    if b:
        mod=o.modifiers.new('Round','BEVEL')
        mod.width=b
        mod.segments=4
        mod.harden_normals=True
        o.modifiers.new('Normals','WEIGHTED_NORMAL')
    return o
def box(loc,dims,m,b=.02,par=rig):
    bpy.ops.mesh.primitive_cube_add(location=loc,size=1)
    o=bpy.context.object
    o.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(o,m,b,par)
def cyl(loc,r,h,m,b=.01):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=h,location=loc)
    return finish(bpy.context.object,m,b)
def line(points,r,m,par=rig,smooth=True):
    c=bpy.data.curves.new('Cable','CURVE')
    c.dimensions='3D'
    c.resolution_u=28
    c.bevel_depth=r
    c.bevel_resolution=6
    spl=c.splines.new('BEZIER' if smooth else 'POLY')
    pts=spl.bezier_points if smooth else spl.points
    pts.add(len(points)-1)
    for pt,co in zip(pts,points):
        if smooth:
            pt.co=co
            pt.handle_left_type=pt.handle_right_type='AUTO'
        else: pt.co=(*co,1)
    o=bpy.data.objects.new('Lead',c)
    S.collection.objects.link(o)
    return finish(o,m,par=par)
def aim(o,loc,target):
    o.location=Vector(loc)
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def light(loc,power,col,size,ratio=1,target=(0,0,0)):
    bpy.ops.object.light_add(type='AREA',location=loc)
    o=bpy.context.object
    o.data.energy=power
    o.data.color=col
    o.data.shape='RECTANGLE'
    o.data.size=size
    o.data.size_y=size*ratio
    aim(o,loc,target)
    return o
def label(text,loc,size,m):
    bpy.ops.object.text_add(location=loc)
    obj=bpy.context.object
    obj.data.body=text
    obj.data.align_x='CENTER'
    obj.data.align_y='CENTER'
    obj.data.size=size
    obj.data.extrude=.001
    finish(obj,m)
black=mat('ABS',(.008,.011,.018),.18,.28)
white=mat('Ceramic',(.88,.9,.95),.18,.24)
steel=mat('Brushed silver',(.48,.54,.62),.94,.26)
gold=mat('Contact',(.95,.53,.08),.88,.2)
safety=mat('Persimmon',(1,.088,.005),.14,.29)
blue=mat('Cobalt',(.012,.083,.81),.39,.22)
glow=mat('Status',(.56,1,.025),emit=2.1)
bpy.ops.object.camera_add()
cam=S.camera=bpy.context.object
cam.data.lens=56
def smooth(t):
    v=max(0,min(1,t))
    return v*v*(3-2*v)
def render(frame):
    for obj,keys in [(rig,['location','rotation_euler']),(cam,['location','rotation_euler']),(cam.data,['shift_x','shift_y','lens'])]:
        for key in keys: obj.keyframe_insert(data_path=key,frame=frame)
    S.frame_end=frame
path=Path(__file__).parent/(shot+'.py')
exec(compile(path.read_text(),str(path),'exec'))
S.frame_start=int(args[2]) if len(args)>2 and args[2].isdigit() else 0
S.frame_step=max(1,S.frame_end//6) if preview else 1
S.render.filepath=str(Path(target)/'###')
bpy.ops.render.render(animation=True)
