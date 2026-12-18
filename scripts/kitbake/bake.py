import sys,json,base64,colorsys,numpy as np
sys.path.insert(0,'/home/claude/kitbake')
from glb import load
K='/home/claude/kenney_sub/'
HS=K+'kenney_city-kit-suburban_20/Models/GLB format/building-type-%s.glb'
CR=K+'kenney_car-kit/Models/GLB format/%s.glb'
def hsl(c):
    r,g,b=c/255.;h,l,s=colorsys.rgb_to_hls(r,g,b);return h*360,s,l
def classify(C,kind,paintHue=None):
    cls=np.zeros(len(C),np.uint8);sh=np.ones(len(C))
    for i,c in enumerate(C):
        h,s,l=hsl(c)
        if kind=='house':
            if 120<=h<=175 and s>.25: cls[i]=1;sh[i]=l/.52
            elif 195<=h<=235 and s>.25 and l>.35: cls[i]=4
            elif l>.6 and s<.4: cls[i]=2;sh[i]=l/.98
            elif 215<=h<=245 and l<.55 and s<.25: cls[i]=3;sh[i]=l/.41
        elif kind=='ind':
            if 195<=h<=235 and s>.25 and l>.35: cls[i]=4
            elif l>.6 and s<.4: cls[i]=2;sh[i]=l/.98
            elif l<.55 and s<.25: cls[i]=1;sh[i]=l/.41
        else:
            if paintHue is not None and s>.35 and min(abs(h-paintHue),360-abs(h-paintHue))<28 and l>.25: cls[i]=1;sh[i]=l/refL
            elif 195<=h<=225 and l>.75: cls[i]=4
    return cls,np.clip(sh,.3,1.6)
def pack(P,C,I,cls,sh,scale,rotY=0):
    if rotY: c,s=np.cos(rotY),np.sin(rotY);P=np.c_[P[:,0]*c+P[:,2]*s,P[:,1],-P[:,0]*s+P[:,2]*c]
    P=P*scale;mn=P.min(0);mx=P.max(0);q=np.round((P-mn)/np.maximum(mx-mn,1e-6)*65535).astype(np.uint16)
    pal,pi=np.unique(C,axis=0,return_inverse=True)
    b64=lambda a:base64.b64encode(a.tobytes()).decode()
    return {'mn':mn.round(4).tolist(),'mx':mx.round(4).tolist(),'p':b64(q),'c':b64(pi.reshape(-1).astype(np.uint8)),'k':b64(cls),'s':b64(np.round(sh*100).astype(np.uint8)),'i':b64(I.astype(np.uint16)),'pal':[ '%02x%02x%02x'%tuple(x) for x in pal]}
out={'house':{},'car':{},'ind':{}}
IN=K+'kenney_city-kit-industrial_2.0/Models/GLB format/%s.glb'
for n in ['building-k','building-s','building-h','building-p','detail-tank-large','water-tower']:
    P,C,I,_=load(IN%n);cls,sh=classify(C,'ind');out['ind'][n.replace('building-','')]=pack(P,C,I,cls,sh,1.0);print(n,len(P),np.bincount(cls,minlength=5))
for c in 'aefhop':
    P,C,I,_=load(HS%c);ext=np.ptp(P[:,[0,2]],axis=0).max();cls,sh=classify(C,'house')
    out['house'][c]=pack(P,C,I,cls,sh,3.7/ext);print(c,len(P),np.bincount(cls,minlength=5))
for n in ['sedan','suv','hatchback-sports','van','taxi','delivery','truck']:
    P,C,I,nm=load(CR%n)
    tag=np.concatenate([[x[0]]*x[1] for x in nm]);wm=np.array([str(t).startswith('wheel') for t in tag])
    wheels=[];o=0
    for nmn,cnt in nm:
        if str(nmn).startswith('wheel'):Q=P[o:o+cnt];wheels.append([float(Q[:,0].mean()),float((Q[:,1].max()+Q[:,1].min())/2),float(Q[:,2].mean()),float(np.ptp(Q[:,1])/2),float(np.ptp(Q[:,0]))])
        o+=cnt
    keep=np.where(~wm)[0];remap=-np.ones(len(P),int);remap[keep]=np.arange(len(keep))
    tri=I.reshape(-1,3);tri=tri[~wm[tri].any(1)];P=P[keep];C=C[keep];I=remap[tri].reshape(-1)
    keys,inv=np.unique(C,axis=0,return_inverse=True);best=None;ba=0
    tri=I.reshape(-1,3);a=P[tri[:,1]]-P[tri[:,0]];b=P[tri[:,2]]-P[tri[:,0]];ar=np.linalg.norm(np.cross(a,b),axis=1)
    s=np.bincount(inv.reshape(-1)[tri[:,0]],ar,minlength=len(keys))
    for k in np.argsort(-s):
        h,sa,l=hsl(keys[k])
        if sa>.35 and not (195<=h<=225 and l>.75): best=(h,l);break
    refL=best[1];ph=best[0]
    cls,sh=classify(C,'car',ph)
    L=np.ptp(P[:,2]);sc=2.3/L;out['car'][n]=pack(P,C,I,cls,sh,sc);out['car'][n]['w']=[[round(v*sc,3) for v in w] for w in wheels]
    print(n,len(P),np.bincount(cls,minlength=5),'hue',round(ph),'L',round(L,2))
js=json.dumps(out,separators=(',',':'))
open('/home/claude/grow/data/game/models/kr_kit.json','w').write(js);print(len(js))
