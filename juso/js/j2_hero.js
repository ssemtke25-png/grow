// 도로명주소 게임 : 주인공 인형 (GROW 의 79_hero320.js 에서 인형 부분만 떼어 옴)
// 옷 : 고른 옷만 그때그때 받아 옴 (한 벌에 파일 하나)
let WD=null;const WB={},wearJ=fetch(`data/wear/wear.json?v=${JV}`).then(r=>r.json()).then(j=>WD=j).catch(e=>console.warn('옷 목록',e)),wearGet=id=>!id||id==='_h'||WB[id]||!WD||!WD[id]?null:fetch(`data/wear/${id}.bin?v=${JV}`).then(r=>{if(!r.ok)throw id;return r.arrayBuffer();}).then(b=>{WB[id]=b;}).catch(e=>console.warn('옷',e));
const makeHero=JH=>{
 const T=THREE,{sin,cos,min,max,abs,PI}=Math,U=f=>`../data/game/hero/${f}?v=${JV}`,growGender=()=>JH.sex,KEY='juso_closet1',W=2048,H=1536;
 // 그림 안의 자리 [x, y(위에서), 크기]
 const AT={head:[0,0,1024],body:[1024,0,512],hat:[1536,0,512],back:[1024,512,512],hand:[1536,512,512],neck:[0,1024,512],face:[512,1024,256],leg:[1024,1024,512]};
 const HAIR=['','#2a2425','#8a4b2f','#c98a4b','#e3b45f','#7a6ab8','#e08aa6','#5a9aa8',...(JH.hair?[JH.hair]:[])];
 const DEF=[{body:'',leg:'',hat:'',face:'',neck:'',back:'bag_m',hand:'',hair:0},{body:'',leg:'',hat:'',face:'',neck:'',back:'bag_f',hand:'',hair:0}];
 let S=null;if(JH.own)try{S=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('grow_closet1')||'null');}catch(e){}if(!Array.isArray(S)||S.length!==2)S=[{},{}];S=S.map((s,i)=>Object.assign({},DEF[i],s,JH.wear||{}));
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}},G=()=>growGender(),cur=()=>S[G()];
 // 3.4.0 : 옷장에서 갈아입지 않았으면 예전 그림 주인공을 그대로 씀 (갈아입었을 때만 3D)
 // 3.9.0 : 어디서 3D 로 보일지 — 1 건물 안에서만(처음 값) · 2 어디서나 · 0 갈아입었을 때만
 let M3=2;try{const v=localStorage.getItem('grow_hero3d');if(v!==null)M3=+v;}catch(e){}
 const plain=(g=G())=>Object.keys(DEF[g]).every(k=>(S[g][k]||'')===(DEF[g][k]||'')),HS=.86;
 let KD=null,KB=null,KP=null;   // 새 모형 자료
 let D=null,BIN=null,PIC=null,ready=false,want='',made='',busy=false,NOW=null;const IMG=new Map(),dolls=new Set();
 const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:false});
 const tex=()=>{const t=new T.CanvasTexture(cv),soft=typeof growSoft275!=='undefined'&&growSoft275.on;t.anisotropy=soft?1:4;t.minFilter=soft?T.LinearMipmapNearestFilter:T.LinearMipmapLinearFilter;return t;};
 // 그림 풀기 (풀어 둔 것은 다시 씀)
 function bmp(k,buf,at,n,ty){let p=IMG.get(k);if(p)IMG.delete(k);else p=createImageBitmap(new Blob([new Uint8Array(buf,at,n)],{type:ty}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});IMG.set(k,p);if(IMG.size>(JH.own?36:8))IMG.delete(IMG.keys().next().value);return p;}
 const lin=(h,g)=>{const c=new T.Color(h);return[c.r*g,c.g*g,c.b*g];};
 // 색 입히기 : 그림 × (가림 그림만큼 고른 색) — 게임이 주민에게 하는 셈과 같음
 function dye(x,y,s,mask,cols){const c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(mask,0,0,s,s);const m=g.getImageData(0,0,s,s).data,d=cx.getImageData(x,y,s,s),a=d.data,[A,B,C]=cols;for(let i=0;i<a.length;i+=4){const r=m[i]/255,q=m[i+1]/255,b=m[i+2]/255;if(r+q+b<.01)continue;for(let u=0;u<3;u++)a[i+u]=min(255,a[i+u]*(1+(A[u]-1)*r)*(1+(B[u]-1)*q)*(1+(C[u]-1)*b));}cx.putImageData(d,x,y);}
 const ONE=[1,1,1];
 // 자료 한 벌 : S = {P 자리, k 크기, V 그림 자리, N 법선+부위, X 세모, up 그림 자리가 위로 재는지}
 const srcOld=(buf,g)=>{const[at,n,m]=g;return{P:new Int16Array(buf,at,n*3),k:1/8000,V:new Uint16Array(buf,at+n*6,n*2),N:new Int8Array(buf,at+n*10,n*4),X:new Uint16Array(buf,at+n*14,m),up:1};},srcNew=g=>{const[at,n,m]=g;return{P:new Int16Array(KB,at,n*3),k:1/12000,V:new Uint16Array(KB,at+n*6,n*2),N:new Int8Array(KB,at+n*10,n*4),X:new Uint16Array(KB,at+n*14,m),up:0};};
 function part(S,box,keep,out,code,mv){const{P,V,N,X,k,up}=S,map=new Map(),[bx,by,bs]=box;for(let i=0;i<X.length;i+=3){if(!keep(N[X[i]*4+3]&7,X[i]))continue;for(let j=0;j<3;j++){const v=X[i+j];let q=map.get(v);if(q===undefined){q=out.p.length/3;map.set(v,q);let x=P[v*3]*k,y=P[v*3+1]*k,z=P[v*3+2]*k;if(mv){const r=mv(x,y,z);x=r[0];y=r[1];z=r[2];}out.p.push(x,y,z);out.n.push(N[v*4]/127,N[v*4+1]/127,N[v*4+2]/127);const w=V[v*2+1]/65535;out.u.push((bx+V[v*2]/65535*bs)/W,1-(by+(up?1-w:w)*bs)/H);out.f.push(code===undefined?N[v*4+3]:code);}out.x.push(q);}}}
 const HEM={eg1:.55,eg5:.535,yw1:.55,tg1:.53,tg2:.50,nur2:.55},LONG=new Set(['eg3','yw5','nur4','yw9','yw7','do1','ch1','ch2','ch3','ch4','ch6','tc2']);
 const hemOf=(id,PD)=>!id?.50:HEM[id]||(LONG.has(id)||PD[id].skirt||PD[id].han?0:.505);
 // 몸통을 허리선에서 자름 : up 이면 위쪽만, 아니면 아래쪽만 (아래쪽은 윗옷의 허리선에 닿게 늘이거나 줄임)
 function cut(S,box,h,up,h2,out){const o={p:[],n:[],u:[],f:[],x:[]};part(S,box,p=>p===0,o);const lo=.40,put=(a)=>{const y=up?a[1]:a[1]<.30?a[1]:lo+(a[1]-lo)*(h2+.006-lo)/(h-lo);out.p.push(a[0],a[1]<lo&&!up?a[1]:y,a[2]);out.n.push(a[3],a[4],a[5]);out.u.push(a[6],a[7]);out.f.push(0);out.x.push(out.p.length/3-1);},V=i=>[o.p[i*3],o.p[i*3+1],o.p[i*3+2],o.n[i*3],o.n[i*3+1],o.n[i*3+2],o.u[i*2],o.u[i*2+1]],inn=a=>up?a[1]>=h:a[1]<=h;
  for(let i=0;i<o.x.length;i+=3){const T3=[V(o.x[i]),V(o.x[i+1]),V(o.x[i+2])],P=[];for(let j=0;j<3;j++){const a=T3[j],b=T3[(j+1)%3],A=inn(a),B2=inn(b);if(A)P.push(a);if(A!==B2){const k=(h-a[1])/(b[1]-a[1]);P.push(a.map((v,q)=>v+(b[q]-v)*k));}}if(!up&&h<.52&&P.some(a=>abs(a[0])>.35))continue;for(let j=1;j+1<P.length;j++){put(P[0]);put(P[j]);put(P[j+1]);}}}
 const prop=(o,g)=>o&&D.p[o]?o:o&&D.p[o+'_'+g]?o+'_'+g:'';   // 토끼 귀·화관은 남아용·여아용이 따로
 const sig=(s,g)=>JSON.stringify([g,s.body,s.leg,s.hat,s.face,s.neck,s.back,s.hand,s.hair]);
 // 모자 자리 : 새 머리에 맞춰 [가로, 세로, 앞뒤 크기, 위로, 앞으로]
 const HATF={m:[1.27,1.06,1.30,.205,-.045],f:[1.14,1.04,1.20,.215,-.01]},HATN={m:[1.02,1.0,1.12,.12,-.05],f:[.95,1.0,1.02,.12,-.02]};
 async function build(s,gi){const g=gi?'f':'m',kd=KD[g],hat=prop(s.hat,g),cap=!!(hat&&D.p[hat].hd==='hat'),hd=D.h[g],PD=WD,bd=s.body&&PD&&PD[s.body]&&WB[s.body]?PD[s.body]:null;
  const own=/^bag_[mf]$/.test(s.back||''),L=[bmp((s.hair?'kw':'kh')+g,KP,...(s.hair?kd.w:kd.h),'image/jpeg'),s.hair?bmp('km'+g,KP,...kd.m,'image/png'):null],P=[];if(bd){const[at,a,b]=bd.N;L.push(bmp('b'+s.body,WB[s.body],at,a,'image/jpeg'),bmp('bm'+s.body,WB[s.body],at+a,b,'image/png'));}else L.push(null,null);const lg=s.leg&&s.leg!==(s.body||'_h')?s.leg:'',ld=lg&&lg!=='_h'&&PD&&PD[lg]&&WB[lg]?PD[lg]:null;let lp=null;if(ld){const[at,a,b]=ld.N;lp=Promise.all([bmp('b'+lg,WB[lg],at,a,'image/jpeg'),bmp('bm'+lg,WB[lg],at+a,b,'image/png')]);}
  for(const k of['hat','face','neck','back','hand']){const o=k==='hat'?hat:prop(s[k],g);if(o&&!(k==='back'&&own))P.push([k,o,bmp('p'+o,PIC,...D.p[o].i,'image/jpeg')]);}
  const sw=ld||lg==='_h'&&bd,needK=!bd||own||sw&&!ld;const[hi,hm,bi,bm]=await Promise.all(L),kb=needK?await bmp('kb'+g,KP,...kd.b,'image/jpeg'):null,pi=await Promise.all(P.map(p=>p[2]));if(cv.width!==W){cv.width=W;cv.height=H;}cx.imageSmoothingQuality='high';const put=(i,b)=>cx.drawImage(i,b[0],b[1],b[2],b[2]);put(hi,AT.head);
  if(hm){const c=new T.Color(HAIR[s.hair]),q=[c.r*1.22+.02,c.g*1.22+.02,c.b*1.22+.02];dye(0,0,1024,hm,[q,ONE,ONE]);};
  // 갈아입은 옷에 새 가방·새 바지를 함께 쓸 때 : 새 몸 그림은 비어 있는 칸에
  const KBX=bd?[1536,1024,512]:AT.body;if(kb)put(kb,KBX);
  if(bi){put(bi,AT.body);const c=bd.color,q=bd.gain;dye(...AT.body,bm,[c.top?lin(c.top,q[0]):ONE,c.bottom?lin(c.bottom,q[1]):ONE,ONE]);}if(lp){const[a,m]=await lp;put(a,AT.leg);const c=ld.color,q=ld.gain;dye(...AT.leg,m,[c.top?lin(c.top,q[0]):ONE,c.bottom?lin(c.bottom,q[1]):ONE,ONE]);}P.forEach(([k],i)=>put(pi[i],AT[k]));
  const o={p:[],n:[],u:[],f:[],x:[]},K=srcNew(kd.g),SA=bd?srcOld(WB[s.body],bd.L[0]):K,BA=bd?AT.body:KBX,SZ=ld?srcOld(WB[lg],ld.L[0]):K,BZ=ld?AT.leg:KBX,isT=p=>p===5||!cap&&p===6;
  // 머리 : 얼굴(표정이 바뀌는 곳)은 13, 나머지는 5
  // 모자를 쓰면 모자 속 머리는 살짝 눌리고, 여아의 묶은 머리는 모자 아래로 내려옴
  if(!cap)part(K,AT.head,isT,o);else{const pr=(x,y,z)=>{const t=ss3((y-1.84)/.14);return[x*(1-.075*t),y-(y-1.84)*.10*t,z*(1-.075*t)];};part(K,AT.head,(p,v)=>p===5&&(K.N[v*4+3]!==21),o,undefined,pr);if(gi)part(K,AT.head,(p,v)=>K.N[v*4+3]===21,o,5,(x,y,z)=>[x*.98,1.0+(y-1.0)*.80-.10,z-.05]);}
  for(let i=0;i<o.f.length;i++)if(o.f[i]===6||o.f[i]===21)o.f[i]=5;
  if(!sw)part(SA,BA,p=>p<5,o);else{const h1=s.body?hemOf(s.body,PD):gi?.545:.505,h2=ld?hemOf(lg,PD):gi?.545:.505;part(SA,BA,p=>p===1||p===2||p===0&&!h1,o);if(h1){cut(SA,BA,h1,true,0,o);cut(SZ,BZ,h2,false,h1,o);}part(SZ,BZ,p=>p===3||p===4,o);}
  if(own)part(K,KBX,p=>p===7,o,0,bd?(x,y,z)=>[x*1.02,y,z]:null);
  const hf=HATF[g],AR=arms(o),old=[[-.47,.655,.02],[.47,.655,.02]];
  for(const[k,id]of P){const c=k==='hand'?17:undefined,q=D.p[id];part(srcOld(BIN,q.g),AT[k],()=>true,o,c,k==='hand'&&!bd?(x,y,z)=>[x+AR[0].h[0]-old[0][0],y+AR[0].h[1]-old[0][1]+.03,z+AR[0].h[2]-old[0][2]+.02]:k==='hat'||k==='face'?(x,y,z)=>{const f=k==='face'?FACEF[g]:cap?hf:HATN[g];return[x*HS*f[0],1.13+(y-1.13)*HS*f[1]+f[3],z*HS*f[2]+f[4]];}:null);}
  return{pos:new T.BufferAttribute(new Float32Array(o.p),3),nor:new T.BufferAttribute(new Float32Array(o.n),3),uv:new T.BufferAttribute(new Float32Array(o.u),2),pf:new T.BufferAttribute(new Float32Array(o.f),1),ix:new T.BufferAttribute(o.p.length/3>65535?new Uint32Array(o.x):new Uint16Array(o.x),1),fv:kd.fv.map(([a,b])=>[a*1024/W,-b*1024/H]),arm:AR,hip:sw?(ld?.57:gi?.514:.48):bd?.57:gi?.514:.48,skirt:!!(bd&&bd.skirt),hold:!!P.find(p=>p[0]==='hand'),n:o.x.length/3};}
 const FACEF={m:[1.06,1.25,1.16,-.035,.085],f:[.99,1.25,1.14,-.045,.045]};
 // 팔의 뼈대 : 어깨 s · 팔꿈치 e · 손 h (점들에서 잼)
 function arms(o){return[1,2].map(c=>{const L=[];for(let i=0;i<o.f.length;i++)if(o.f[i]===c)L.push([o.p[i*3],o.p[i*3+1],o.p[i*3+2]]);if(!L.length)return{s:[c===1?-.23:.23,1,0],e:[c===1?-.36:.36,.8,0],h:[c===1?-.47:.47,.64,0]};const av=q=>[0,1,2].map(k=>q.reduce((a,p)=>a+p[k],0)/q.length);let lo=1e9,hi=-1e9;for(const p of L){lo=min(lo,p[1]);hi=max(hi,p[1]);}const hand=av(L.filter(p=>p[1]<lo+(hi-lo)*.20)),up=av(L.filter(p=>p[1]>hi-(hi-lo)*.22)),s=[up[0]*.92,hi-.085,up[2]],e=[0,1,2].map(k=>(s[k]+hand[k])/2+(k===0?(c===1?-.018:.018):0));return{s,e,h:hand};});}
 let TEX=null;
 let TMP=null;const wearNow=g=>TMP?Object.assign({},S[g],TMP):S[g];
 let CHN=Promise.resolve();const refresh=()=>CHN=CHN.then(one);async function one(){if(!D)return;const g=G(),k=sig(wearNow(g),g);if(k===made)return;await Promise.all([wearGet(wearNow(g).body),wearGet(wearNow(g).leg)]);busy=true;try{const n=await build(wearNow(g),g);if(!TEX)TEX=tex();TEX.needsUpdate=true;NOW=n;made=k;ready=true;for(const d of dolls)d.fit();}catch(e){console.warn('주인공 옷',e);made=k;}busy=false;}
 // 재질 : uA = 오른위팔 · 오른아래팔 · 왼위팔 · 왼아래팔 · 오른다리 · 왼다리 · 머리 의 움직임, uE = 팔꿈치 자리(앞뒤를 가르는 면), fo = 표정 자리(z 는 이불 속)
 const VS390='attribute float pf;uniform mat4 uA[7];uniform vec4 uE[2];uniform vec3 fo;uniform vec2 uH;\nvoid sk390(vec3 p,vec3 n,out vec3 q,out vec3 m){float f=mod(pf,8.);if(f<.5){q=p;m=n;return;}if(f<2.5){int a=f<1.5?0:1;vec4 e=a==0?uE[0]:uE[1];float w=pf>15.5?1.:smoothstep(-.075,.075,dot(p,e.xyz)-e.w);mat4 A,B;if(a==0){A=uA[0];B=uA[1];}else{A=uA[2];B=uA[3];}q=mix((A*vec4(p,1.)).xyz,(B*vec4(p,1.)).xyz,w);m=mix(mat3(A[0].xyz,A[1].xyz,A[2].xyz)*n,mat3(B[0].xyz,B[1].xyz,B[2].xyz)*n,w);return;}mat4 L=f<3.5?uA[4]:f<4.5?uA[5]:uA[6];float w=f<4.5?1.-uH.y*smoothstep(uH.x-.02,uH.x+.075,p.y):1.;q=mix(p,(L*vec4(p,1.)).xyz,w);m=mix(n,mat3(L[0].xyz,L[1].xyz,L[2].xyz)*n,w);}\n';
 function mat(wrap,un){const m=new T.MeshLambertMaterial({map:TEX});m.onBeforeCompile=s=>{Object.assign(s.uniforms,un);s.vertexShader=VS390+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 p390,objectNormal;sk390(position,normal,p390,objectNormal);objectNormal=normalize(objectNormal);').replace('#include <begin_vertex>','vec3 transformed=p390;{float f=mod(pf,8.);if(fo.z>.5&&(f<4.5||f>5.5))transformed=vec3(0.,1.12,-.1);}').replace('#include <uv_vertex>','#include <uv_vertex>\n vUv+=fo.xy*step(7.5,pf)*step(pf,15.5);');s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=pow(diffuseColor.rgb,vec3(1.16,1.22,1.25))*1.03;').replace('#include <envmap_fragment>','outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.03,.70)'+(wrap?'*.80':'')+';\n#include <envmap_fragment>').replace('#include <aomap_fragment>','#include <aomap_fragment>\n reflectedLight.indirectDiffuse*='+(wrap?'1.04':'1.18')+';');};m.customProgramCacheKey=()=>'kid390'+(wrap?'w':'');return wrap?wrap(m):m;}
 const BB=new T.Box3(new T.Vector3(-.1,0,-.1),new T.Vector3(.1,1,.1)),BS=new T.Sphere(new T.Vector3(0,1.6,0),2.6),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P3=new T.Vector3(),S3=new T.Vector3();
 const v3=(x,y,z)=>new T.Vector3(x,y,z),a1=v3(),a2=v3(),a3=v3(),a4=v3(),a5=v3(),a6=v3(),q1=new T.Quaternion(),q2=new T.Quaternion(),m1=new T.Matrix4(),X1=v3(1,0,0),ss3=u=>{u=max(0,min(1,u));return u*u*(3-2*u);};
 // 뼈 하나 : 쉬는 자리 a 에서 뻗은 방향 d0 를 → b 에서 d1 로 돌리고 k 배 늘임
 function bone(out,a,d0,b,d1,k){q1.setFromUnitVectors(d0,d1);m1.makeRotationFromQuaternion(q1);const e=out.elements,r=m1.elements,n=k-1;for(let c=0;c<3;c++){const dc=c===0?d0.x:c===1?d0.y:d0.z;for(let i=0;i<3;i++)e[c*4+i]=r[c*4+i]+n*dc*(i===0?d1.x:i===1?d1.y:d1.z);e[c*4+3]=0;}for(let i=0;i<3;i++)e[12+i]=(i===0?b.x:i===1?b.y:b.z)-(e[i]*a.x+e[4+i]*a.y+e[8+i]*a.z);e[15]=1;}
 // 인형 하나 : 장면마다 하나씩. at(자리) 와 자세를 받아 그림
 function doll(parent,wrap){const un={uA:{value:Array.from({length:7},()=>new T.Matrix4())},uE:{value:[new T.Vector4(),new T.Vector4()]},fo:{value:new T.Vector3()},uH:{value:new T.Vector2(.5,1)}},R=[0,1].map(()=>({s:v3(),e:v3(),h:v3(),d1:v3(),d2:v3(),l1:0,l2:0,t:v3(),k:0,H:v3()}));let m=null;
  const d={rn:0,m:null,ph:0,ez:0,t:0,bk:1.2,bn:0,ar:0,al:0,lr:0,ll:0,nd:0,hx:0,hz:0,R,
   fit(){if(m){m.parent&&m.parent.remove(m);m.geometry.dispose();}const g=new T.BufferGeometry();g.setAttribute('position',NOW.pos);g.setAttribute('normal',NOW.nor);g.setAttribute('uv',NOW.uv);g.setAttribute('pf',NOW.pf);g.setIndex(NOW.ix);g.boundingBox=BB.clone();g.boundingSphere=BS.clone();const old=m;m=new T.InstancedMesh(g,old?old.material:mat(wrap,un),1);m.instanceMatrix.setUsage(T.DynamicDrawUsage);if(old){m.setMatrixAt(0,old.getMatrixAt?(old.getMatrixAt(0,M),M):M);m.visible=old.visible;}else m.setMatrixAt(0,M.identity());m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.raycast=()=>{};m.userData.hero320=1;d.m=m;parent.add(m);
    NOW.arm.forEach((a,i)=>{const r=R[i];r.s.set(...a.s);r.e.set(...a.e);r.h.set(...a.h);r.d1.subVectors(r.e,r.s);r.l1=r.d1.length();r.d1.divideScalar(r.l1);r.d2.subVectors(r.h,r.e);r.l2=r.d2.length();r.d2.divideScalar(r.l2);const n=a1.addVectors(r.d1,r.d2).normalize();un.uE.value[i].set(n.x,n.y,n.z,n.dot(r.e));});un.uH.value.set(NOW.hip,1);},
   to(p){if(m&&m.parent!==p){parent=p;p.add(m);}parent=p;},
   // 손이 있는 곳 (인형 자리 기준 → 장면 자리) : i 0 오른손 · 1 왼손
   hand(i,out){return out.copy(R[i].H).applyMatrix4(MW);},
   local(v){return v.applyMatrix4(m1.copy(MW).invert());},world(v){return v.applyMatrix4(MW);},get mat(){return MW;},
   // o : {x,y,z,h,s 크기, mv 걷는지, sp 발 빠르기, sit 0·1 의자·2 바닥, arm 던지는 팔 0~1, lie 눕기, jump, wave, face, live 눈 깜빡임, hr·hl 손이 갈 곳 [x,y,z](인형 자리), nod 고개 숙임, tilt 갸웃, turn 고개 돌림, bend 팔 굽힘}
   pose(dt,o){if(!m)return;const K=NOW;d.t+=dt;d.ez+=((o.mv?1:0)-d.ez)*min(1,dt*11);if(d.ez<.004)d.ez=0;d.rn+=((o.mv&&!o.sit&&(o.run!==undefined?o.run:(o.sp||0)>=12)?1:0)-d.rn)*min(1,dt*7);if(d.rn<.004)d.rn=0;if(d.ez){d.ph+=dt*(o.sp||9.4)*(1+.18*d.rn);}else d.ph=0;const sw=sin(d.ph)*d.ez,k=K.skirt?.5:1;let lr=sw*.70*k,ll=-lr,ar=-sw*(K.hold?.16:.72),al=sw*.72,y=abs(cos(d.ph))*.050*d.ez,lean=.08*d.ez,br=.16+.30*d.ez,bl=br,fast=0;
    // 8.8.0 : 걷기와 뛰기를 뚜렷이 나눔. 걸을 때는 고개를 들고 팔을 흔들고, 뛸 때는 몸을 숙이고 두 팔을 뒤로 쭉 뻗음
    lean=.03*d.ez;if(d.rn){const r=d.rn,u=sin(d.ph*2)*.09;ar+=((K.hold?.35:1.22)+u-ar)*r;al+=(1.22-u-al)*r;br+=((K.hold?.4:.03)-br)*r;bl+=(.03-bl)*r;lr*=1+.28*r;ll*=1+.28*r;y*=1+.7*r;lean+=(.27-lean)*r;}
    if(!o.mv&&!o.sit){const u=sin(d.t*1.9)*.035;ar+=u;al+=u;y+=0;}
    if(o.sit){lr=ll=o.sit>1?-1.52:-1.40;if(K.skirt)lr=ll=o.sit>1?-1.36:-1.15;ar=al=-.50;br=bl=.75;if(K.hold){ar=-.34;br=.4;}lean=0;y=0;}
    if(o.jump){const j=sin(PI*max(0,min(1,o.jump)));al=-1.9*j;ar=K.hold?-.5*j:-1.9*j;lr=-.45*j;ll=.35*j;fast=1;}
    if(o.arm>0){const u=o.arm<.36?o.arm/.36:o.arm<.44?1:o.arm<.6?1-(o.arm-.44)/.16*.45:.55*(1-(o.arm-.6)/.4),e=u*u*(3-2*u);if(K.hold)al=-2.5*e;else ar=-2.5*e;fast=1;}
    if(o.lr!==undefined){lr=o.lr;ll=o.ll;fast=1;}if(o.ar!==undefined){ar=o.ar;al=o.al;br=bl=.12;fast=1;}if(o.bend!==undefined)br=bl=o.bend;if(o.lie){lr=ll=ar=al=0;br=bl=0;lean=0;fast=1;}
    // 부드럽게 이어서
    const e1=fast||d.ez>.02?1:min(1,dt*9);d.ar+=(ar-d.ar)*e1;d.al+=(al-d.al)*e1;d.lr+=(lr-d.lr)*(o.sit?1:e1);d.ll+=(ll-d.ll)*(o.sit?1:e1);
    const U=un.uA.value;let hands=[o.hr,o.hl];if(o.wave)hands=[o.hr,[.62+sin(d.t*8)*.09,1.62-abs(sin(d.t*8))*.03,.16]];
    for(let i=0;i<2;i++){const r=R[i],a=i?d.al:d.ar,b=i?bl:br,T1=hands[i];r.k+=((T1?1:0)-r.k)*min(1,dt*(T1?8:6));if(r.k<.01&&!T1)r.k=0;if(T1){if(r.k<.05||!r.on)r.t.set(T1[0],T1[1],T1[2]);else r.t.lerp(a1.set(T1[0],T1[1],T1[2]),min(1,dt*(o.hs||11)));r.on=1;}else if(!r.k)r.on=0;
     // 그냥 드는 팔 : 어깨에서 a, 팔꿈치에서 b 만큼 더 굽음
     q1.setFromAxisAngle(X1,a);const du=a2.copy(r.d1).applyQuaternion(q1);q2.setFromAxisAngle(X1,a-b);const dl=a3.copy(r.d2).applyQuaternion(q2),EE=a4.copy(r.s).addScaledVector(du,r.l1),HH=a5.copy(EE).addScaledVector(dl,r.l2);let k1=1,k2=1;
     if(r.k){const u=ss3(r.k);HH.lerp(r.t,u);const D=a6.subVectors(HH,r.s),L=max(.05,D.length()),mx=(r.l1+r.l2)*.985;D.divideScalar(L);if(L>mx)k1=k2=min(1.42,L/mx);const la=r.l1*k1,lb=r.l2*k2,x=(la*la-lb*lb+L*L)/(2*L),h=Math.sqrt(max(0,la*la-x*x)),p=a1.set(i?.80:-.80,-.75,-.25).lerp(a2.subVectors(EE,r.s).normalize(),1-u);p.addScaledVector(D,-p.dot(D)).normalize();EE.copy(r.s).addScaledVector(D,x).addScaledVector(p,h);du.subVectors(EE,r.s).normalize();dl.subVectors(HH,EE).normalize();}
     r.H.copy(HH);bone(U[i*2],r.s,r.d1,r.s,du,k1);bone(U[i*2+1],r.e,r.d2,EE,dl,k2);}
    for(let i=0;i<2;i++){const e=U[4+i].elements,a=i?d.ll:d.lr,c=cos(a),s=sin(a),h=K.hip;U[4+i].identity();e[5]=c;e[6]=s;e[9]=-s;e[10]=c;e[13]=h-c*h;e[14]=-s*h;}un.uH.value.y=o.sit||o.lie?0:1;
    {const u=min(1,dt*10);d.nd+=((o.nod||0)+.06*d.rn-d.nd)*u;d.hx+=((o.tilt||0)-d.hx)*u;d.hz+=((o.turn||0)-d.hz)*u;E.set(d.nd,d.hz,d.hx+(d.ez?sin(d.ph)*.022*d.ez:0),'YXZ');m1.makeRotationFromEuler(E);const e=U[6].elements,r=m1.elements;for(let i=0;i<12;i++)e[i]=r[i];const h=1.13;e[12]=-r[4]*h;e[13]=h-r[5]*h;e[14]=-r[6]*h;e[15]=1;}
    // 표정 : 0 활짝 · 1 눈웃음 · 2 깜빡 · 3 오물 · 4 잠 · 5 아~ · 6 살짝 미소 · 7 오물(다른 쪽)
    let f=o.fx!==undefined?o.fx:o.face===3?5:o.face||0;if(o.lie)f=4;else if(o.live&&!f){f=o.wave||o.arm>0||((d.t*.083)%1)>.80?1:((d.t*.083)%1)>.45&&((d.t*.083)%1)<.62?6:0;}
    if(o.live&&!o.lie&&(f===0||f===5||f===6)){d.bk-=dt;if(d.bk<0){f=f===0?2:f===6?4:2;if(d.bk<-.13){if(!d.bn&&Math.random()<.28){d.bn=1;d.bk=.13;}else{d.bn=0;d.bk=1.3+Math.random()*2.0;}}}}
    const F=K.fv[f]||K.fv[0];un.fo.value.set(F[0]-K.fv[0][0],F[1]-K.fv[0][1],o.lie?1:0);
    const s=o.s||1;E.set(o.rx||lean,o.h||0,0,'YXZ');M.compose(P3.set(o.x||0,(o.y||0)+y*s,o.z||0),Q.setFromEuler(E),S3.set(s,s,s));MW.copy(M);const a=m.instanceMatrix.array,e=M.elements;let ch=0;for(let i=0;i<16;i++)if(abs(a[i]-e[i])>1e-5){ch=1;break;}if(ch){m.setMatrixAt(0,M);m.instanceMatrix.needsUpdate=true;}},
   get hip(){return NOW?NOW.hip:.55;},
   drop(){dolls.delete(d);if(m){m.parent&&m.parent.remove(m);m.geometry.dispose();m.material.dispose();m=d.m=null;}}},MW=new T.Matrix4();dolls.add(d);if(NOW)d.fit();return d;}
 const get=(f,k)=>fetch(U(f)).then(r=>{if(!r.ok)throw f;return r[k]();});
 const loading=Promise.all([get('hero.json','json'),get('hero.bin','arrayBuffer'),get('pics.bin','arrayBuffer'),get('kid.json','json'),get('kid.bin','arrayBuffer'),get('kidpics.bin','arrayBuffer'),wearJ]).then(([d,b,p,k,kb,kp])=>{D=d;BIN=b;PIC=p;KD=k;KB=kb;KP=kp;return refresh();}).catch(e=>console.warn('3D 주인공을 못 받음',e));
 return{doll,refresh,loading,HAIR,save,cur,get D(){return D;},get sex(){return JH.sex;},set sex(v){JH.sex=v;},set(k,v){cur()[k]=v;if(JH.own)save();return refresh();},reset(){S[G()]=Object.assign({},DEF[G()]);save();return refresh();},wear(o){S=DEF.map(d=>Object.assign({},d,o));return refresh();},hold(o){TMP=o;return refresh();},get ready(){return !!NOW;}};
};
const SEX0=(()=>{const q=new URLSearchParams(location.search).get('sex');if(q!==null)return +q?1:0;try{return JSON.parse(localStorage.getItem('juso_save1')||'{}').me.sex?1:0;}catch(e){return 0;}})(),HERO=makeHero({sex:SEX0,own:1}),KID=makeHero({sex:1-SEX0,wear:{hair:2,back:'',hat:'hat_straw'}});
