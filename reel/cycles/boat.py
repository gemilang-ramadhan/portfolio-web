# LSS-01, modelled in relative units from the side and waterline photos.
# +X points to the bow. The unseen sections below the water are illustrative.
import random
random.seed(41)
rand=random.random

def geometry(name,points,faces,m,par=rig,bevel=0):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(points,[],faces)
    mesh.update()
    o=bpy.data.objects.new(name,mesh)
    S.collection.objects.link(o)
    return finish(o,m,bevel,par)

def loft(name,sections,paint,bevel=0):
    n=len(sections[0])
    faces=[tuple(reversed(range(n))),tuple(range(n*(len(sections)-1),n*len(sections)))]
    for j in range(0,(len(sections)-1)*n,n):
        for i in range(n):
            k=(i+1)%n
            faces.append((j+i,j+k,j+n+k,j+n+i))
    return geometry(name,[v for row in sections for v in row],faces,paint,bevel=bevel)

gel=mat('White gelcoat',(.88,.906,.915),.025,.28)
marine=mat('Marine blue',(.019,.114,.325),.12,.32)
hatch=mat('Blue covers',(.029,.205,.498),.09,.27)
green=mat('Green vinyl',(.018,.29,.106),.02,.29)
decal=mat('Printed lettering',(.003,.006,.014),0,.52)
badge=mat('University blue',(.012,.067,.287),0,.35)
lens=mat('Optical glass',(.004,.015,.04),.72,.09)
alloy=mat('Tower hardware',(.49,.56,.64),.64,.24)
# Stations from the transom to the stem: x, half beam, sheer, boot stripe, keel.
stations=[
    (-2,.431,.383,.098,-.18),(-1.6,.475,.433,.098,-.216),
    (-1.14,.507,.474,.098,-.254),(-.62,.529,.49,.098,-.288),
    (-.04,.53,.492,.098,-.302),(.51,.508,.482,.098,-.298),
    (.98,.455,.466,.098,-.256),(1.36,.366,.444,.098,-.176),
    (1.66,.241,.413,.098,-.044),(1.88,.107,.377,.124,.122),
    (2.06,.004,.332,.33,.329)]
tops=[]
bottoms=[]
for x,b,z,w,k in stations:
    tops.append([(x,-b,w),(x,b,w),(x,b,z),(x,b*.64,z+.016),(x,0,z+.022),(x,-b*.64,z+.016),(x,-b,z)])
    chine=k+.55*(w-k)
    bottoms.append([(x,-b*.89,chine),(x,0,k),(x,b*.89,chine),(x,b,w),(x,-b,w)])
loft('Foredeck and topsides',tops,gel,.006)
loft('Blue hull',bottoms,marine,.006)

def beam(x):
    for a,b in zip(stations,stations[1:]):
        if x<=b[0]:
            return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
    return stations[-1][1]

def side_point(x,z,side,gap=.003):
    return (x,side*(beam(x)+gap),z)

def vinyl(points,side,paint):
    geometry('Decal',[side_point(x,z,side) for x,z in points],[tuple(range(len(points)))],paint)

# Wrap the lettering onto the curved flank instead of laying it on a plane.
def print_side(text,x,z,width,height,side,paint=decal,italic=0):
    bpy.ops.object.text_add()
    o=bpy.context.object
    o.data.body=text
    o.data.shear=italic
    o.data.offset=.004
    o.data.resolution_u=10
    bpy.ops.object.convert(target='MESH')
    verts=o.data.vertices
    xs=[v.co.x for v in verts]
    ys=[v.co.y for v in verts]
    cx=(max(xs)+min(xs))/2
    cy=(max(ys)+min(ys))/2
    sx=width/(max(xs)-min(xs))
    sy=height/(max(ys)-min(ys))
    for v in verts:
        v.co=side_point(x-side*(v.co.x-cx)*sx,z+(v.co.y-cy)*sy,side,.006)
    finish(o,paint)

for side in [-1,1]:
    # Subdivide the broad sweep along the turn of the stern.
    for left,right in [(-1.997,-1.66),(-1.66,-1.6),(-1.6,-1.11)]:
        def edge(x,stop):
            return (x,max(.099,.38-.281*(x+1.997)/(stop+1.997)))
        vinyl([edge(left,-1.11),edge(right,-1.11),edge(right,-1.66),edge(left,-1.66)],side,green)
    vinyl([(-1.995,.19),(-1.87,.1),(-1.995,.1)],side,green)
    vinyl([(-.807,.442),(-.705,.442),(-.705,.199),(-.756,.17),(-.807,.199)],side,badge)
    print_side('ITS',-.756,.31,.085,.052,side,gel)
    print_side('INFOGLOBAL',-.24,.307,.694,.096,side,italic=.18)
    print_side('USV LSS-01',.985,.218,.59,.09,side)
    # Blue hatch coamings rise slightly above the deck.
    for x,width in [(-1.43,.86),(.26,1.41)]:
        z=.469 if x<0 else .531
        slope=-.092 if x<0 else .019
        if side<0:
            box((x,0,z),(width,.793,.116),hatch,.018).rotation_euler.y=slope
            box((x,0,z+.059),(width-.036,.748,.011),marine,.005).rotation_euler.y=slope
        for end in [-1,1]:
            dx=end*(width/2-.058)
            cyl((x+dx,.345*side,z+.067-dx*sin(slope)),.016,.006,alloy,.002)

# Raked tower legs taper to a narrow crossbar. The camera faces forward.
for side in [-1,1]:
    def section(z,y,w,d):
        return [(-.6+u*d,side*y+v*w,z) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    loft('Tapered camera support',[section(.485,.492,.037,.147),section(1.865,.149,.034,.047)],gel,.009)
    box((-.60,side*.48,.506),(.331,.09,.036),gel,.008)
    for x in [-.735,-.465]:
        cyl((x,side*.48,.529),.014,.018,steel,.003)
    # Side sensor and cable.
    for dy,r,depth,paint in [(0,.09,.04,gel),(.023,.061,.014,black),(.031,.046,.008,lens)]:
        o=cyl((-.6,side*(.444+dy),.961),r,depth,paint,.004)
        o.rotation_euler.x=-side*1.326
    line([(-.6,side*.47,.9),(-.54,side*.48,.834),(-.556,side*.493,.49)],.007,black)
box((-.60,0,1.115),(.228,.64,.013),alloy,.004)
box((-.60,0,1.87),(.173,.399,.048),gel,.008)
box((-.60,0,1.904),(.201,.42,.021),gel,.005)
box((-.60,0,1.945),(.113,.199,.066),black,.012)
box((-.58,0,2.022),(.115,.394,.132),black,.034)
for side in [-1,1]:
    box((-.518,side*.11,2.022),(.017,.046,.079),alloy,.008)
    box((-.506,side*.11,2.022),(.011,.046,.005),black,.002)
for x,r,paint in [(-.509,.067,black),(-.49,.047,steel),(-.478,.042,lens)]:
    cyl((x,0,2.022),r,.019,paint,.004).rotation_euler.y=pi/2
line([(-.626,0,1.9),(-.62,.129,1.8),(-.603,.313,1.065),(-.71,.27,.74),(-.687,.066,.58)],.007,black)
box((-.654,0,.554),(.22,.31,.097),gel,.014)
for z,h,r,m in [(.616,.093,.04,gel),(1.04,.81,.021,alloy),(1.469,.057,.024,steel)]:
    cyl((-.465,.176,z),r,h,m,.004)

# Forward cowl vent with a hollow, swept elbow and bolted flange.
for z,r,h,m in [(.5,.139,.06,black),(.532,.165,.014,gel),(.565,.101,.064,gel)]:
    cyl((1.31,0,z),r,h,m,.004)
for i in range(8):
    a=i*pi/4
    cyl((1.31+.133*cos(a),.133*sin(a),.546),.012,.012,steel,.002)
rings=[]
for j in range(21):
    a=j*pi/40
    rings.append([(1.31+.117*(1-cos(a))+.084*sin(b)*cos(a),.084*cos(b),.59+.117*sin(a)-.084*sin(b)*sin(a)) for b in (i*pi/24 for i in range(48))])
elbow=geometry('Cowl vent',[v for ring in rings for v in ring],[(i+j,i+(j+1)%48,i+48+(j+1)%48,i+48+j) for i in range(0,960,48) for j in range(48)],gel)
for polygon in elbow.data.polygons: polygon.use_smooth=True
elbow.modifiers.new('Lip','SOLIDIFY').thickness=.009
cyl((1.39,0,.704),.074,.005,black,.001).rotation_euler.y=pi/2


# Deep blue wind ripples in world space, stationary as the craft passes.
sea=mat('Swell',(.002,.089,.23),.31,.205)
nodes=sea.node_tree.nodes
link=sea.node_tree.links.new
shader=nodes.get('Principled BSDF')
coords=nodes.new('ShaderNodeTexCoord')
scale=nodes.new('ShaderNodeVectorMath')
scale.operation='MULTIPLY'
scale.inputs[1].default_value=(1.85,1,1)
link(coords.outputs['Object'],scale.inputs[0])
noise=nodes.new('ShaderNodeTexNoise')
noise.inputs['Scale'].default_value=2.25
noise.inputs['Detail'].default_value=4.0
link(scale.outputs[0],noise.inputs[0])
bump=nodes.new('ShaderNodeBump')
bump.inputs['Strength'].default_value=.44
bump.inputs['Distance'].default_value=.067
link(noise.outputs['Fac'],bump.inputs['Height'])
link(bump.outputs[0],shader.inputs['Normal'])
def wave(x,y):
    return .022*sin(6*x+1.5*y+sin(y*5))+.014*cos(x*4-y*7)+.034*sin(x*2+y*2)
# Extend the far edge out of frame without changing the foreground wave pitch.
def outer(i):
    return i+max(0,i-7)**2*.52-max(0,-i-8)**2*.34
def surface(u,v):
    x=outer(u-7)+7
    y=outer(v)
    return (x,y,wave(x,y))
nx,ny=490,326
water=geometry('Open sea',[surface(x/9-16,y/9-15) for y in range(ny) for x in range(nx)],[(k,k+1,k+nx+1,k+nx) for k in range(nx*(ny-1)) if k%nx!=nx-1],sea,None)
for poly in water.data.polygons: poly.use_smooth=True
foam=mat('Foam',(.41,.91,1),.04,.365,emit=.28)
turquoise=mat('Bubbles',(.01,.46,.87),.13,.285,emit=.18)
# Bow wave and narrow stern wash. Individual flecks blink as the surface moves.
for spray in [0,1]:
    vertices=[]
    faces=[]
    for side in [-1,1]:
        for j in range(13900):
            swell=j%3==0
            u=rand()**1.44
            length=u*(9 if swell else 6.8)
            y=((.285+min(.206,.26*length)+.076*length)+(.1+.71*u)*rand()**2 if swell
               else .113+.072*length+(rand()-.5)*(.44+1.12*u))
            x=(1.52 if swell else -1.98)-length
            z=.014+rand()**3*(1-u)**2*(.081 if swell else .117)
            r=(.002+.013*rand())*(1-.58*u)
            j0=len(vertices)
            vertices.extend([(x-2*r,y*side,z),(x,y*side-r,z+.007),(x+3*r,y*side,z),(x,y*side+r,z+.008)])
            faces.append((j0,j0+1,j0+2,j0+3))
    o=geometry('Wake',vertices,faces,foam if spray else turquoise)
    o.shape_key_add(name="Basis")
    spray_key=o.shape_key_add(name="Turbulence")
    for i,key in enumerate(spray_key.data):
        if i%4==0: shift=Vector((rand()*.15-.075,rand()*.052-.026,rand()*.07-.035))
        key.co+=shift
    for f in range(0,244,4):
        spray_key.value=(f//4+spray)%2
        spray_key.keyframe_insert(data_path="value",frame=f)
light((1,-4,8),940,(.81,.89,1),5,.55)
light((3,5,6),1240,(.49,.83,1),5,.4)
light((-6,4,3),750,(1,.68,.39),6,.14)
bpy.ops.object.light_add(type='SUN',location=(0,0,3))
sun=bpy.context.object
sun.rotation_euler=(.43,-.52,-.5)
sun.data.energy=2.3
sun.data.angle=.2
S.world.color=(.18,.29,.53)
for f in range(240):
    t=f/239
    pull=smooth(t/.31)
    turn=smooth((t-.1)/.87)
    rise=smooth((t-.47)/.52)
    x=t*15
    rig.location=(x,0,.014*sin(t*41))
    rig.rotation_euler=(.031*sin(t*25),-.011+.012*sin(39*t),.035*sin(12*t))
    aim(cam,(x+1.55+4.31*pull-8.25*turn,-6.42+6.01*rise,1.75+2.07*pull+5.1*rise),
        (x+.22*(1-pull),0,.333+.49*pull-.55*rise))
    cam.data.lens=86-52*pull-5*rise-1.65*sin(pi*rise)
    cam.data.shift_x=-.195*pull+.022*rise
    render(f)
