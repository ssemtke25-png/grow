import json,struct,numpy as np,os
from PIL import Image
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def qmat(t,r,s):
    x,y,z,w=r;R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
    M=np.eye(4);M[:3,:3]=R*np.array(s);M[:3,3]=t;return M
def load(path):
    b=open(path,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);o=20+l;bl=struct.unpack('<I',b[o:o+4])[0];bin_=b[o+8:o+8+bl]
    def acc(i):
        a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']];off=bv.get('byteOffset',0)+a.get('byteOffset',0);n=NC[a['type']];dt=CT[a['componentType']]
        st=bv.get('byteStride');cnt=a['count']
        if st and st!=n*np.dtype(dt).itemsize:
            raw=np.frombuffer(bin_,np.uint8,count=st*cnt,offset=off).reshape(cnt,st)[:,:n*np.dtype(dt).itemsize].copy();arr=raw.view(dt).reshape(cnt,n)
        else: arr=np.frombuffer(bin_,dt,count=cnt*n,offset=off).reshape(cnt,n)
        if a.get('normalized') and dt!=np.float32: arr=arr.astype(np.float32)/np.iinfo(dt).max
        return arr.astype(np.float32) if dt==np.float32 or a.get('normalized') else arr
    img=Image.open(os.path.join(os.path.dirname(path),j['images'][0]['uri'])).convert('RGB');W,H=img.size;px=np.array(img)
    P=[];C=[];I=[];base=0;names=[]
    def walk(ni,M):
        n=j['nodes'][ni]
        L=np.array(n['matrix']).reshape(4,4).T if 'matrix' in n else qmat(n.get('translation',[0,0,0]),n.get('rotation',[0,0,0,1]),n.get('scale',[1,1,1]))
        W_=M@L
        nonlocal base
        if 'mesh' in n:
            for pr in j['meshes'][n['mesh']]['primitives']:
                pos=acc(pr['attributes']['POSITION']);uv=acc(pr['attributes']['TEXCOORD_0'])
                idx=acc(pr['indices']).reshape(-1) if 'indices' in pr else np.arange(len(pos))
                p4=np.c_[pos,np.ones(len(pos))]@W_.T
                u=np.clip((uv[:,0]%1)*W,0,W-1).astype(int);v=np.clip((uv[:,1]%1)*H,0,H-1).astype(int)
                col=px[v,u]
                P.append(p4[:,:3]);C.append(col);I.append(idx+base);base+=len(pos);names.append((n.get('name'),len(pos)))
        for c in n.get('children',[]):walk(c,W_)
    sc=j['scenes'][j.get('scene',0)]
    for r in sc['nodes']:walk(r,np.eye(4))
    return np.vstack(P),np.vstack(C),np.concatenate(I).astype(np.int64),names
