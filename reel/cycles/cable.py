# RJ45 plug. Contacts above, latch underneath. Strain relief leads off frame.
clear=mat('Lexan',(.6,.84,.99),.02,.115,.94)
frost=mat('Tinted acrylic',(.045,.117,.25),.33,.18,.33)
rubber=mat('Silicone',(.85,.065,.002),.02,.36)
box((.51,0,0),(2.21,2.08,1.32),clear,.09)
box((-.26,0,0),(.53,1.94,1.15),frost,.065)
for i,colour in enumerate([white,safety,white,blue,white,mat('Jade',(.015,.43,.18)),white,mat('Brown',(.35,.074,.023))]):
    y=(i-3.5)*.218
    line([(-1.7,y*.38,0),(-.4,y,0),(.8,y,.14),(1.23,y,.28)],.084,colour)
    box((1.23,y,.46),(.63,.118,.423),gold,.016)
    box((1.583,y,.4),(.055,.119,.3),gold,.012)
    box((1.226,y,.672),(.6,.117,.025),gold,.008)
    box((.53,y,.57),(.56,.038,.14),clear,.016)
for side in (-1,1):
    box((.64,side*1.03,.12),(1.87,.06,.43),clear,.025)
    box((.55,side*1.066,.15),(1.58,.012,.02),steel,.004)
    box((-.43,side*.983,-.24),(.53,.062,.32),steel,.04)
box((.64,0,-.794),(1.51,.53,.25),clear,.055)
box((-.22,0,-1.057),(2.41,.4,.16),clear,.04).rotation_euler.y=-.26
box((-.946,0,0),(.928,2.14,1.48),rubber,.16)
box((-.573,0,0),(.128,2.156,1.49),black,.034)
for i in range(8):
    x=-1.46-i*.155
    r=.71-.037*i
    cyl((x,0,0),r,.128,rubber,.043).rotation_euler.y=pi/2
for i in range(4):
    for side in [-1,1]:
        box((-.805-.115*i,side*1.063,0),(.059,.039,.74),safety,.016)
label('CAT 6',(-.98,0,.75),.246,black)
line([(-1.51,0,0),(-3.3,0,0),(-6.8,.65,.38),(-10,.72,1),(-17,3,1)],.394,rubber)
light((3,-2,5),570,(1,.89,.68),5,.18)
light((-1,4,2),910,(.27,.55,1),4,.31)
light((3,2,-4),770,(.91,.96,1),4,.15)
light((-5,-4,-.5),330,(1,.12,.03),2,.32)
light((1,-4,-4),350,(.42,.62,1),3,.21)
S.world.color=(.00045,.00054,.001)
for f in range(180):
    t=f/180
    enter=smooth(t/.25)
    exit=smooth((t-.76)/.24)
    rig.rotation_euler=(.62*(1-enter)+.64*t+1.43*exit,.12-.38*enter-.16*t,.9+.22*enter-.32*t+.74*exit)
    aim(cam,(5,-8,5),(-.79+exit,-.85+exit,0))
    cam.data.lens=137-96*enter+4*t+162*exit
    cam.data.shift_x=-.072*enter+.2*exit
    render(f)
