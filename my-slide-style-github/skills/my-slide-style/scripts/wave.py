"""Print a transparent 1920 x 1080 particle wave for a project and approved page ID."""
import math,sys,random
from math import sin,cos,pi
key=sys.argv[1].zfill(2)
rng=random.Random(sys.argv[2]+key)
phase=rng.uniform(-.58,.58)
edge=key not in {'01','03','16','26','31'}
if edge and key not in {'02','05','07','10','13','14','15'}:sys.exit('No wave on this layout')
print('<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" aria-hidden="true"><g fill="#276AF2">')
cols,rows=(99,34) if edge else (236,82)
for i in range(cols):
 for j in range(rows):
  u=i/(cols-1);v=j/(rows-1);k=v-.5
  if edge:
   x=u*610+36*k
   if key not in {'05','07','14'}:x=1920-x
   y=945+sin(4.3*u+int(key)*.84+k*1.6+phase)*72+97*u+168*k
   if key=='10':y=1080-y
   op=.36*(1-u)**1.2*sin(pi*v)**1.4;r=1.58-.51*u
  else:
   x=545+1450*u+95*sin(6*u+v*2+phase)*k
   y=568-185*u+sin(7.25*u-1.14+1.85*k+phase)*(58+125*u)+k*(300+210*u)+70*cos(7*u+5*v)
   if key=='16':y=497+90*u+sin(6.95*u-3.2+1.64*k+phase)*(40+157*u)+k*(302+270*u)+87*cos(6*u+5*v)
   if key in {'03','31'}:
    x=640+1420*u+150*sin(4*u+v*2)*k
    y=640-280*u+cos(7.4*u+2.5*k+phase)*(100+80*u)+k*(215+230*u)+120*sin(3.8*u+4*v)
   if key=='26':x,y=287+.92*x,936-.86*y
   if key=='31':x,y=222+.97*x,980-.85*y
   f=sin(pi*v)**1.45*min(1,u*1.72)**1.6
   spread=16*(1-f)**3
   x+=rng.uniform(-.5,.5)*spread;y+=rng.uniform(-.5,.5)*spread
   op=.5*f*rng.uniform(.63,1);r=.68+.92*f+.35*rng.random()
  if op>.009 and 0<x<1920 and 0<y<1080:print(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" opacity="{op:.3f}"/>')
print('</g></svg>')
