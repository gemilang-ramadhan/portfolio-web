# Fictional rack details as illustrative frames in the opening contact print.
dark=mat('Panel',(.06,.073,.09),.61,.33)
for row in range(5):
    z=(row-2)*1.04
    box((0,1,z),(10,2,1),dark)
    for i in range(12):
        x=(i-5.5)*.73
        box((x,0,z),(.68,.18,.566),steel)
        box((x,-.08,z),(.55,.12,.38),black,.012)
        for side in [-1,1]:
            box((x+.16*side,-.106,z+.229),(.105,.055,.032),glow if (row+i)%3!=0 else safety,.01)
        if (i*3+row)%5>1:
            color=[blue,safety,white][(row+i)%3]
            box((x,-.33,z),(.465,.48,.33),color,.045)
            for j in range(6):
                cyl((x,-.59-j*.071,z),.18-j*.012,.063,color).rotation_euler.x=pi/2
            end=6 if i>4 else -6
            line([(x,-.76,z),(x,-1.26,z),(x+.21,-1.7,z-.39),(x+.82,-1.98,z-.78),(end,-2.35,z-1.35)],.092,color)
for i in range(2):
    box(((-1)**i*4.88,-.07,0),(.46,.123,6.2),black)
    for j in range(11):
        cyl(((-1)**i*4.87,-.16,j*.51-2.55),.093,.14,steel).rotation_euler.x=pi/2
light((-2,-3,5),780,(.6,.79,1),4)
light((4,-3,-1),260,(1,.73,.48),3,.23)
light((-5,-2,-3),500,(.23,.66,1),3,.34)
S.render.resolution_percentage=46
for i,loc in enumerate([(0,-10,1),(-6,-5,2.5),(3,-4,-2),(-3,-4,1),(6,-4,-3),(-4,-3.3,-.5),(0,-6,5),(1,-7,-1)]):
    aim(cam,loc,(loc[0]*.61,-.9,.12*i-.37))
    cam.data.lens=[43,44,52,75,61,42,62,98][i]
    cam.rotation_euler.rotate_axis('Z',radians((i%3-1)*14))
    render(i)
