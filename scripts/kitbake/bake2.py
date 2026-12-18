# 1.0.7 : 주민 캐릭터 (Kenney Blocky Characters 2.0) · 나무·덤불·바위·풀 (KayKit Forest Nature Pack 1.0) · 벤치·소화전 (KayKit City Builder Bits 1.0)
#   모두 CC0. 원본 zip 을 풀어 둔 폴더를 SRC 에 적고 실행 → kr_kit.json 에 ppl·nat·prop 를 더하고 kr_people.jpg (주민 옷 그림 모음) 를 만듦
#   사용 : python bake2.py <원본 폴더> <게임 models 폴더>
import sys,os,json,base64,numpy as np,trimesh,pygltflib
from PIL import Image
SRC,OUT=sys.argv[1],sys.argv[2]
FOREST=os.path.join(SRC,'KayKit_Forest_Nature_Pack_1.0_FREE/Assets/gltf/%s.gltf')
CITY=os.path.join(SRC,'KayKit_City_Builder_Bits_1.0_FREE/Assets/gltf/%s.gltf')
CHAR=os.path.join(SRC,'kenney_blocky-characters_20/Models/GLB format')
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()

def vc_model(path):
    s=trimesh.load(path,force='scene');P=[];C=[];I=[];o=0
    for name in s.graph.nodes_geometry:
        T,gk=s.graph[name];m=s.geometry[gk];v=trimesh.transform_points(m.vertices,T)
        col=m.visual.to_color().vertex_colors[:,:3] if hasattr(m.visual,'uv') and m.visual.uv is not None else np.tile(np.array(m.visual.main_color[:3]),(len(v),1))
        P.append(v);C.append(col);I.append(m.faces.reshape(-1)+o);o+=len(v)
    return np.vstack(P),np.vstack(C).astype(np.uint8),np.concatenate(I)
def pack(P,C,I):
    mn=P.min(0);mx=P.max(0);q=np.round((P-mn)/np.maximum(mx-mn,1e-6)*65535).astype(np.uint16)
    pal,pi=np.unique(C,axis=0,return_inverse=True);assert len(pal)<256
    n=len(P);return {'mn':mn.round(4).tolist(),'mx':mx.round(4).tolist(),'p':b64(q),'c':b64(pi.reshape(-1).astype(np.uint8)),'k':b64(np.zeros(n,np.uint8)),'s':b64(np.full(n,100,np.uint8)),'i':b64(I.astype(np.uint16)),'pal':['%02x%02x%02x'%tuple(x) for x in pal]}

kit=json.load(open(os.path.join(OUT,'kr_kit.json')))
# 나무 (둥근 잎 = 가로수·공원 · 뾰족 = 소나무) · 덤불 · 바위 · 풀
NAT={'round':['Tree_1_A','Tree_1_B','Tree_2_A','Tree_2_B'],'pine':['Tree_4_A','Tree_4_B'],'bush':['Bush_1_B','Bush_2_B','Bush_3_A','Bush_4_C'],
     'rock':['Rock_1_D','Rock_2_C','Rock_3_E','Rock_1_G'],'grass':['Grass_1_B_Singlesided','Grass_2_B_Singlesided']}
kit['nat']={}
for grp,L in NAT.items():
    kit['nat'][grp]=[]
    for n in L:
        P,C,I=vc_model(FOREST%(n+'_Color1'));kit['nat'][grp].append(pack(P,C,I));print(grp,n,len(I)//3,'tris')
kit['prop']={}
for n in ['bench','firehydrant']:
    P,C,I=vc_model(CITY%n);kit['prop'][n]=pack(P,C,I);print(n,len(I)//3,'tris')

# 주민 : 모양 하나 + 옷 그림 여러 장 (한 장에 모음 · 4×4 칸) · 다리·팔·몸·머리를 따로 움직임
SK='abcefijkmnq'   # 고른 11명 (로봇·좀비·해적·닌자·충돌시험 인형·휠체어는 뺌)
KID='bfen'        # 어린이도 입는 옷 (수염 없는 얼굴)
g=pygltflib.GLTF2().load(os.path.join(CHAR,'character-a.glb'));blob=g.binary_blob()
CT={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3}
def acc(i):
    a=g.accessors[i];bv=g.bufferViews[a.bufferView];off=(bv.byteOffset or 0)+(a.byteOffset or 0)
    return np.frombuffer(blob,CT[a.componentType],count=a.count*NC[a.type],offset=off).reshape(a.count,NC[a.type]).copy()
def wmat(ni):
    n=g.nodes[ni];M=np.eye(4)
    if n.translation:M[:3,3]=n.translation
    if n.scale:M[:3,:3]=np.diag(n.scale)
    return M
par={}
for i,n in enumerate(g.nodes):
    for c in (n.children or []):par[c]=i
def world(ni):
    M=wmat(ni)
    while ni in par:ni=par[ni];M=wmat(ni)@M
    return M
ppl={'parts':{},'skins':list(SK),'kid':[SK.index(c) for c in KID]}
for i,n in enumerate(g.nodes):
    if n.mesh is None:continue
    pr=g.meshes[n.mesh].primitives[0];pos=acc(pr.attributes.POSITION);uv=acc(pr.attributes.TEXCOORD_0)%1.0;idx=acc(pr.indices).reshape(-1)
    W=world(i);piv=W[:3,3].copy();loc=(pos*np.diag(W)[:3])   # 회전 없음 · 크기만
    ppl['parts'][n.name]={'piv':piv.round(4).tolist(),'p':loc.round(4).reshape(-1).tolist(),'uv':uv.round(4).reshape(-1).tolist(),'i':idx.astype(int).tolist()}
kit['ppl']=ppl
T=256;atlas=Image.new('RGB',(T*4,T*4),(40,40,44))
for k,c in enumerate(SK):
    im=Image.open(os.path.join(CHAR,'Textures/texture-%s.png'%c)).convert('RGB').resize((T,T),Image.LANCZOS);atlas.paste(im,((k%4)*T,(k//4)*T))
atlas.save(os.path.join(OUT,'kr_people.jpg'),quality=88)
js=json.dumps(kit,separators=(',',':'));open(os.path.join(OUT,'kr_kit.json'),'w').write(js);print('kr_kit.json',len(js))
