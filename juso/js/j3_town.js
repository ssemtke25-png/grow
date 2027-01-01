// 도로명주소 게임 : 마을 — 곧은 큰길 하나와 걷는 옆길 셋. 20m 마다 번호가 2씩 커지고 왼쪽은 홀수, 오른쪽은 짝수
//   큰길은 x=0(역 쪽)에서 +x 로 뻗음. 역에서 걸어가는 방향으로 왼쪽이 -z, 오른쪽이 +z
const LEN=300,RW=7,SW=10.6,LANE_W=5,PX=356,PR=46;let TOWN=null;
// 하천 가운데 자리 · 낚시 마루 자리
const CX=z=>-19+(abs(z)<26?0:Math.sign(z)*0+2.4*sin((abs(z)-26)*.045)*Math.sign(z)),FD=[-23.6,17.2];
// ── 구불구불한 길 ── 놀이 규칙(걷기 · 번호 · 길 찾기)은 곧은 좌표로 셈하고, 그릴 때만 WP() 로 부드럽게 휨 → 앞으로만 가도 길을 따라 돎
const E01=(v,a,b)=>S01((v-a)/(b-a)),Fz=x=>-17*sin((x-6)/112*PI)*E01(x,-4,60)*E01(318-x,0,60),Gx=z=>{const a=abs(z);return 5.2*sin((a-14)/44*PI)*E01(a,16,40)*E01(152-a,0,26)*(z<0?-1:1);};
const WP=(x,z)=>z>1500?[x,z]:[x+Gx(z),z+Fz(x)],dF=x=>(Fz(x+.5)-Fz(x-.5)),dG=z=>(Gx(z+.5)-Gx(z-.5)),WH=(x,z,h)=>{if(z>1500)return h;const a=sin(h),b=cos(h);return atan2(a+dG(z)*b,b+dF(x)*a);},WI=(X,Z)=>{let x=X,z=Z;for(let i=0;i<6;i++){x=X-Gx(z);z=Z-Fz(x);}return[x,z];};
// 자리와 그 자리에서 길이 튼 각도
const loc=(x,z)=>{const p=WP(x,z);return[p[0],p[1],abs(z)<34?-Math.atan(dF(x)):Math.atan(dG(z))];},wm4=(x,y,z,ry=0,...o)=>{const q=loc(x,z);return mat4(q[0],y,q[1],ry+q[2],...o);};
const lotNo=(base,i,left)=>base+i*2+(left?1:2);
function buildTown(sg,seed=1){const R=rng(seed*7919+13),root=new T.Group(),B={town:new Grid(),tree:new Grid(),nat:new Grid(),stn:new Bag(),lane:new Bag(),slab:new Bag(),verge:new Grid(0,200),stone:new Bag(),edge:new Bag(),c:new Grid(1,110),lt:new Grid(0,150)},t={root,sg,lots:[],lanes:[],cross:[],lamps:[],signs:[]};
 // 큰길 번호 : 시청·군청 건물이 제 번호가 되도록 맞춤 (오른쪽 넷째 자리 또는 왼쪽)
 const odd=sg.no%2===1,hi=min(3,floor((sg.no-1)/2)),base=max(0,sg.no-(odd?1:2)-hi*2);t.base=base-base%2;
 const LX=[[4,1],[8,0],[11,1]],nm=[...LANES];for(let i=nm.length;i--;){const j=floor(R()*(i+1));[nm[i],nm[j]]=[nm[j],nm[i]];}
 LX.forEach(([i,left],k)=>t.lanes.push({k,n:nm[k],x:i*20+10,left,dir:left?-1:1,len:6,z0:SW,z1:160}));
 // ── 땅과 길 ──
 const flat=(b,x0,z0,x1,z1,y,s,raw)=>{const nx=raw?1:Math.ceil((x1-x0)/4),nz=raw?1:Math.ceil((z1-z0)/5),p=(x,z)=>{const q=raw?[x,z]:WP(x,z);return[q[0],y,q[1]];};for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=lerp(x0,x1,i/nx),c=lerp(x0,x1,(i+1)/nx),d=lerp(z0,z1,j/nz),e=lerp(z0,z1,(j+1)/nz);b.quad(p(a,e),p(c,e),p(c,d),p(a,d),0,1,0,[a/s,-e/s,c/s,-e/s,c/s,-d/s,a/s,-d/s]);}},slab=(b,x0,z0,x1,z1,y,s)=>{flat(b,x0,z0,x1,z1,y,s);};
 for(let x=-700;x<900;x+=100)if(x!==-100)for(let z=-600;z<600;z+=100)flat(B.verge,x,z,x+100,z+100,-.06,14,1);
 // 하천 : 역 앞을 흐르는 작은 물길 (땅을 파고 물을 채움)
 {const wt=new Bag(),q=(b,x0,X0,y0,x1,X1,y1,z0,z1,n)=>b.quad([X0,y0,z1],[X1,y1,z1],[x1,y1,z0],[x0,y0,z0],n,1,0,[X0/14,-z1/14,X1/14,-z1/14,x1/14,-z0/14,x0/14,-z0/14]);for(let z=-600;z<600;z+=abs(z)<160?8:20){const e=z+(abs(z)<160?8:20),a=CX(z),b=CX(e),w=4.6,k=8.0,y=-.06,d=-1.25;q(B.verge,-100,-100,y,a-k,b-k,y,z,e,0);q(B.verge,a-k,b-k,y,a-w,b-w,d,z,e,.35);q(B.verge,a+w,b+w,d,a+k,b+k,y,z,e,-.35);q(B.verge,a+k,b+k,y,0,0,y,z,e,0);wt.quad([b-w-1.4,-.80,e],[b+w+1.4,-.80,e],[a+w+1.4,-.80,z],[a-w-1.4,-.80,z],0,1,0,[0,e/11,1,e/11,1,z/11,0,z/11]);}
  t.wt=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#5fa9c2';g.fillRect(0,0,w,h);const r=g.createLinearGradient(0,0,w,0);r.addColorStop(0,'rgba(190,220,190,.75)');r.addColorStop(.22,'rgba(110,190,210,0)');r.addColorStop(.78,'rgba(110,190,210,0)');r.addColorStop(1,'rgba(190,220,190,.75)');g.fillStyle=r;g.fillRect(0,0,w,h);const Q=rng(5);g.strokeStyle='rgba(255,255,255,.13)';g.lineCap='round';for(let i=0;i<26;i++){const x=30+Q()*196,y=Q()*h,l=12+Q()*26;g.lineWidth=1.2+Q()*1.4;for(const o of[-h,0,h]){g.beginPath();g.moveTo(x-l,y+o);g.quadraticCurveTo(x,y+o-5-Q()*0,x+l,y+o);g.stroke();}}});t.wt.wrapT=T.RepeatWrapping;wt.mesh(new T.MeshLambertMaterial({map:t.wt}),root);
  // 다리 : 큰길이 물 위로 지나는 자리의 돌벽과 무지개 구멍
  for(const e of[-1,1]){B.c.add(new T.BoxGeometry(19.5,.34,2.2),mat4(-19,-.03,e*(SW+.95)),'#c9bda6');B.c.add(new T.BoxGeometry(19.5,1.5,.5),mat4(-19,-.75,e*(SW+1.7)),'#b7a98f');const g=new T.CircleGeometry(3.4,24,0,PI);B.c.add(g,mat4(-19,-1.45,e*(SW+1.97),e>0?0:PI,1,1,.42*1),'#43575c');}
  // 낚시 자리 : 나무 마루
  for(let i=0;i<13;i++)B.c.add(new T.BoxGeometry(.98,.16,5.6),mat4(-34.6+i*1.03,.08,FD[1]),i%2?'#b98c5e':'#c79a6a');for(const x of[-28.5,-25,-22.3])for(const e of[-2.7,2.7])B.c.add(new T.CylinderGeometry(.13,.13,2.3,8),mat4(x,-.55,FD[1]+e),'#8a6540');for(const e of[-2.7,2.7]){for(const x of[-32,-28.5,-25,-22.3])B.c.add(new T.CylinderGeometry(.09,.09,1.1,8),mat4(x,.65,FD[1]+e),'#8a6540');B.c.add(new T.BoxGeometry(9.8,.09,.09),mat4(-27.1,1.05,FD[1]+e),'#a87c50');}
  B.c.add(new T.CylinderGeometry(.42,.34,.62,14),mat4(-27.4,.46,FD[1]-2.1),'#6fa3b8');
  for(let i=0;i<60;i++){const z=(i<34?-60+i*4:R()*400-200)+R()*3,e=R()<.5?-1:1;if(abs(z)<SW+3.5||e<0&&abs(z-FD[1])<5)continue;const x=CX(z)+e*(5.6+R()*2.2);B.nat.add(model(i%4===0?'fsRock':i%3?'fsFlower':'fsBush'),mat4(x,-.75+R()*.2,z,R()*6,i%4===0?2.2+R()*1.6:3+R()));}}
 // 큰길 : 차가 없는 넓은 돌길 (한옥마을 골목 돌길). 양쪽에 돌 테두리와 풀
 const rim=(x0,z0,x1,z1,w=.7)=>{const dx=x1-x0,dz=z1-z0,l=hypot(dx,dz),nx=-dz/l*w,nz=dx/l*w,n=Math.ceil(l/4),p=(u,k)=>{const q=WP(x0+dx*u+nx*k,z0+dz*u+nz*k);return[q[0],.19,q[1]];};for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;B.edge.quad(p(a,0),p(b,0),p(b,1),p(a,1),0,1,0,[a*l/5.6,0,b*l/5.6,0,b*l/5.6,1,a*l/5.6,1]);}};
 const W0=-40,W1=LEN+14;flat(B.lane,W0,-SW,W1,SW,.15,8.5);
 for(const s of[-1,1]){let x=W0;const L=t.lanes.filter(l=>l.dir===s).sort((a,b)=>a.x-b.x);for(const l of[...L,null]){const e=l?l.x-LANE_W:W1;s>0?rim(x,SW-.7,e,SW-.7):rim(e,-SW+.7,x,-SW+.7);x=l?l.x+LANE_W:e;}}
 // 옆길 : 사람이 걷는 둥근 돌길
 for(const l of t.lanes){const a=l.left?-l.z1:SW,b=l.left?-SW:l.z1;flat(B.slab,l.x-LANE_W,a,l.x+LANE_W,b,.155,7);rim(l.x-LANE_W+.6,a,l.x-LANE_W+.6,b,.6);rim(l.x+LANE_W-.6,b,l.x+LANE_W-.6,a,.6);
  // 길 끝 둥근 마당
  const g=new T.CircleGeometry(11,36);g.rotateX(-PI/2);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/7,-p.getZ(i)/7);B.slab.add(g,wm4(l.x,.165,l.dir*(l.z1+6)));}
 // 역 앞 마당 · 명소 마당
 flat(B.slab,-78,-24,-34,24,.145,7);{const g=new T.CircleGeometry(PR,64);g.rotateX(-PI/2);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/7,-p.getZ(i)/7);B.slab.add(g,mat4(PX,.155,0));}
 // ── 건물 ── [모형, 크기, 이름]
 const NAME={cafe:'카페',bakery:'빵집',food:'식당',store:'편의점',flower:'꽃집',book:'책방',pharm:'약국',hair:'미용실',post:'우체국',clinic:'의원',bank:'은행',admin:sg.hall,library:'도서관',school:sg.school,police:'경찰서',addr:'주소 안내소',modern:'집',hybrid:'집',hanok:'한옥'},SC={modern:3.3,hybrid:3.3,hanok:3.3,library:1.55,school:1.5,admin:2.1,police:1.06,food:1.25,addr:2.6,cheom:1};
 const HB={post:'post',bakery:'bakery',admin:'hall',modern:'home_a',hybrid:'home_a',hanok:'home_b',cafe:'cafe',book:'book',library:'library',store:'store',food:'food',flower:'flower',pharm:'pharm',hair:'hair',clinic:'clinic',bank:'bank',school:'school',police:'police',addr:'addr'},BS={admin:1.32,library:1.45,school:1.15};t.hb=[];
 // 지피티 건물은 한 채씩 세워 두고, 가까이 가면 또렷한 판으로 바꿈 (hbTick)
 const hb=(k,x,z,ry,n,L)=>{const m=HB[k],s=BS[k]||1.2,tx=m==='home_a'?['home_a','home_a2','home_a3'][n%3]:m,G=new T.Group(),w=wm4(x,.12,z,ry,s);w.decompose(G.position,G.quaternion,G.scale);const e={G,k:m,hi:-1,L,b:new T.Mesh(bgeo(m,'l'),bmat(tx)),w:new T.Mesh(bgeo(m,'lw'),bmat(tx,'w'))};G.add(e.b,e.w);root.add(G);t.hb.push(e);const nm=k==='admin'?(sg.i?sg.n.slice(0,-1)+sg.hall:'경상북도청'):/home/.test(m)?'':L.name;
  if(nm){const q=BT[m].sh,W=q[3]-q[0],H=q[4]-q[1],p=new T.Mesh(new T.PlaneGeometry(W*.94,H*.88),new T.MeshLambertMaterial({map:canvasTex(512,round(512*H/W),(g,a,b)=>{const c={post:['#fff8e8','#c23a2c'],bakery:['#7a4526','#fff3da'],admin:['#2f5b7c','#ffffff'],cafe:['#f3e2c0','#5b3a22'],book:['#f0dfba','#5a2b55'],library:['#3a5f8f','#ffffff'],store:['#fffdf4','#1f7a45'],food:['#7d3b22','#ffe9c4'],flower:['#fff4e4','#b8486c'],pharm:['#fffdf4','#2f8a4c'],hair:['#fbe6d8','#8a2f6a'],clinic:['#fffdf8','#3f86bd'],bank:['#55603f','#fdf3d4'],school:['#2f6f68','#ffffff'],police:['#24406f','#ffffff'],addr:['#1d4fa0','#ffffff']}[k];g.fillStyle=c[0];g.fillRect(0,0,a,b);g.fillStyle=c[1];g.textAlign='center';g.textBaseline='middle';fitT(g,nm,a/2,b*.54,b*.78,a*.92);})}));p.position.set(0,k==='library'?3.86:(q[1]+q[4])/2,k==='library'?4.13:k==='admin'?3.64:q[2]+.015);if(k==='library')p.scale.setScalar(1.12);G.add(p);}
  if(k==='admin'){const p=new T.Mesh(new T.PlaneGeometry(1.35,.9),new T.MeshLambertMaterial({map:canvasTex(384,256,(g,a,b)=>taegukgi(g,0,0,a,b)),side:T.DoubleSide}));e.flag=p;p.position.set(...FLAG);G.add(p);}return e;};
 const plates=[],put=(k,x,z,ry,road,no,o={})=>{const s=SC[k]||1.55;if(!HB[k])B.town.add(model(k),wm4(x,.17*s+.02,z,ry,o.flip&&/modern|hybrid|hanok/.test(k)?-s:s,s,s));const L={k,name:NAME[k],x,z,ry,road,no,home:/modern|hybrid|hanok/.test(k),...o};if(HB[k])hb(k,x,z,ry,t.lots.length*7+floor(t.lots.length/3),L);t.lots.push(L);return L;};
 const Lf=['post','bakery','cafe','store',0,'flower','library',-1,'food','book','bank',0,'hair','clinic','modern'],Rt=['addr','hybrid','pharm','cafe','flower','food','store','hanok',0,'school',-1,'book','police','bakery','hanok'];
 {const Q=odd?Lf:Rt;if(hi<3)Q[3]=Q[hi];Q[hi]='admin';if(odd)Rt[3]='store';}
 for(const[L,left]of[[Lf,1],[Rt,0]])L.forEach((k,i)=>{if(!k||k===-1)return;const e=left?-1:1,big=L[i+1]===-1,x=i*20+(big?20:10),dep={library:9.2,admin:8.3}[k]||(HB[k]?7.9:max(7.9,(()=>{const g=model(k);if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox.max.z*(SC[k]||1.55)+(k==="police"?2.6:1.3);})())),L1=put(k,x,e*(SW+1.6+dep),left?0:PI,sg.road,lotNo(t.base,i,left),{left,i,flip:R()<.5});
  L1.px=big?x-10:x+5.4;L1.pz=e*(SW+.55);L1.face=left?0:PI;if(k==='admin'){t.hall=L1;L1.no=sg.no;}});
 // 큰길 건물 뒤쪽과 닿는 골목집은 짓지 않음 (번호는 건너뜀)
 const foot=t.lots.map(L=>{const e=t.hb.find(e=>e.L===L);let b;if(e)b=BT[e.k].b.map(v=>v*e.G.scale.x);else{const g=model(L.k);if(!g.boundingBox)g.computeBoundingBox();const q=g.boundingBox,s=SC[L.k]||1.55;b=[q.min.x,0,q.min.z,q.max.x,0,q.max.z].map(v=>v*s);}const w=loc(L.x,L.z),c=cos(L.ry+w[2]),n=sin(L.ry+w[2]),P=[[b[0],b[2]],[b[3],b[2]],[b[3],b[5]],[b[0],b[5]]].map(([x,z])=>[w[0]+x*c+z*n,w[1]-x*n+z*c]);return[min(...P.map(p=>p[0])),min(...P.map(p=>p[1])),max(...P.map(p=>p[0])),max(...P.map(p=>p[1]))];}),hits=(x,z)=>{const w=loc(x,z),a=6.6,b=8.6;return foot.some(f=>w[0]+a>f[0]&&w[0]-a<f[2]&&w[1]+b>f[1]&&w[1]-b<f[3]);};
 for(const l of t.lanes)for(let j=0;j<l.len;j++)for(const side of[1,0]){// side 1 = 길을 걸어 들어갈 때 왼쪽(홀수)
   const d=j*20+36,z=l.dir*d,ex=l.left?(side?-1:1):(side?1:-1),no=(floor((d-RW)/20))*2+(side?1:2),k=pick2(R,['modern','hybrid','hanok','modern','hybrid','cafe','flower'],j),X0=l.x+ex*(LANE_W+1.7+8.4);if(hits(X0,z))continue;const L1=put(k,X0,z,ex<0?PI/2:-PI/2,l.n,no,{lane:l.k,side,flip:R()<.5});L1.px=l.x+ex*(LANE_W+(k==='flower'?.1:.5));L1.pz=z+l.dir*-6.2;L1.face=ex<0?PI/2:-PI/2;}
 // ── 문 앞 우체통 기둥 + 건물번호판 ── 걸어오면서 보이게 두 장을 살짝 벌려 세움
 const PW=256,cols=8,rows=Math.ceil(t.lots.length/cols),pt=canvasTex(cols*PW,rows*PW,(g)=>{t.lots.forEach((L,n)=>{const x=n%cols*PW,y=floor(n/cols)*PW;plateArt(g,x,y,PW,L.road,L.no);});});
 const PB=new Bag();t.lots.forEach((L,n)=>{const u0=n%cols/cols,v1=1-floor(n/cols)/rows,u1=u0+1/cols,v0=v1-1/rows,h=2.05,w=1.75,[px,pz,da]=loc(L.px,L.pz),fc=L.face+da;
  B.c.add(new T.CylinderGeometry(.09,.11,1.5,8),mat4(px,.9,pz),'#7a5a3e');B.c.add(new T.BoxGeometry(.62,.42,.46),mat4(px,1.12,pz,fc),'#c8503e');
  for(const e of[-1,1]){const a=fc+e*.80,nx=sin(a),nz=cos(a),rx=nz,rz=-nx,ax=px+sin(fc)*.55,az=pz+cos(fc)*.55,cx=ax+rx*e*w/2,cz=az+rz*e*w/2,q=(k,y)=>[cx+rx*k*w/2,h+y*w,cz+rz*k*w/2];PB.quad(q(-1,-.5),q(1,-.5),q(1,.5),q(-1,.5),nx,.15,nz,[u0,v0,u1,v0,u1,v1,u0,v1]);const o=.03,q2=(k,y)=>[cx-nx*o+rx*k*w*.42,h+y*w,cz-nz*o+rz*k*w*.42];B.c.quad(q2(1,-.42),q2(-1,-.42),q2(-1,.3),q2(1,.3),-nx,0,-nz,null,'#e9e6dc');}});
 t.pm=PB.mesh(new T.MeshLambertMaterial({map:pt,transparent:true,alphaTest:.4}),root);
 // ── 도로명판 ── 기둥에 화살 모양 파란 판
 const sg0=[],sign=(x,z,road,a,b,dir,tall=4.1)=>sg0.push({x,z,road,a,b,dir,tall});
 sign(-6,-SW+1,sg.road,t.base+1,t.base+30,0);sign(LEN+4,-SW+1,sg.road,t.base+1,t.base+30,0);
 for(const l of t.lanes){const last=(floor((l.len*20+16-RW)/20))*2+2;sign(l.x-LANE_W-1.3,l.dir*(SW-.6),l.n,1,last,l.left?PI/2:-PI/2);sign(l.x+LANE_W+1.3,-l.dir*(SW-.6),l.n,1,last,l.left?PI/2:-PI/2);sign(l.x+LANE_W+1.5,l.dir*(SW-.6),sg.road,t.base+1,t.base+30,0,4.1);}
 const SGH=128,st=canvasTex(1024,SGH*sg0.length,(g,w,h)=>sg0.forEach((q,i)=>signArt(g,0,i*SGH,w,SGH,q.road,q.a,q.b))),SB=new Bag();t.signs=sg0;
 sg0.forEach((q0,i)=>{const w0=loc(q0.x,q0.z),q={...q0,x:w0[0],z:w0[1],dir:q0.dir+w0[2]};B.c.add(new T.CylinderGeometry(.09,.11,q.tall+.5,10),mat4(q.x,(q.tall+.5)/2,q.z),'#9aa3a8');const L=4.4,H=L/8,dx=cos(q.dir),dz=-sin(q.dir),v1=1-i/sg0.length,v0=v1-1/sg0.length,y=q.tall;const p=(k,yy)=>[q.x+dx*(k*L+.1),y+yy*H,q.z+dz*(k*L+.1)];const n=[-dz,0,dx].map(v=>v);
  SB.quad(p(0,0),p(1,0),p(1,1),p(0,1),-dz*-1,0,dx*1,[0,v0,1,v0,1,v1,0,v1]);SB.quad(p(1,0),p(0,0),p(0,1),p(1,1),dz*-1,0,-dx,[1,v0,0,v0,0,v1,1,v1]);});
 // 뒷면 글씨가 뒤집히지 않게 : 뒤쪽 판은 글씨만 바로 쓴 그림을 따로 씀 (화살은 같은 쪽을 가리킴)
 const st2=canvasTex(1024,SGH*sg0.length,(g,w,h)=>sg0.forEach((q,i)=>signArt(g,0,i*SGH,w,SGH,q.road,q.a,q.b,1)));
 {const F=new Bag(),K=new Bag();for(let i=0;i<SB.P.length/12;i++){const D=i%2?K:F;{const o=D.P.length/3;D.X.push(o,o+1,o+2,o,o+2,o+3);}D.P.push(...SB.P.slice(i*12,i*12+12));D.N.push(...SB.N.slice(i*12,i*12+12));let u=SB.U.slice(i*8,i*8+8);if(i%2)u=u.map((v,j)=>j%2?v:1-v);D.U.push(...u);}F.mesh(new T.MeshLambertMaterial({map:st,alphaTest:.4}),root);K.mesh(new T.MeshLambertMaterial({map:st2,alphaTest:.4}),root);}
 // ── 역 ──
 // 기차역은 예전 역, 버스와 배는 지피티 터미널 (간판에 고장 이름)
 if(sg.by==='기차')B.stn.add(model('stMain'),mat4(-62,.2,0,PI/2,1.25));else{const m=sg.by==='버스'?'terminal':'harbor',G=new T.Group(),e={G,k:m,hi:-1,L:null,b:new T.Mesh(bgeo(m,'l'),bmat(m)),w:new T.Mesh(bgeo(m,'lw'),bmat(m,'w'))},q=BT[m].sh,W=q[3]-q[0],H=q[4]-q[1],p=new T.Mesh(new T.PlaneGeometry(W*.94,H*.88),new T.MeshLambertMaterial({map:canvasTex(768,round(768*H/W),(g,a,b)=>{g.fillStyle=m==='harbor'?'#1d4fa0':'#7a3f1e';g.fillRect(0,0,a,b);g.fillStyle='#fff8e6';g.textAlign='center';g.textBaseline='middle';fitT(g,sg.s+(m==='harbor'?' 여객선 터미널':' 버스 터미널'),a/2,b/2+4,b*.62,a-50);})}));p.position.set((q[0]+q[3])/2,(q[1]+q[4])/2,q[2]+.03);G.add(e.b,e.w,p);G.position.set(-63,.16,0);G.rotation.y=PI/2;G.scale.setScalar(1.35);root.add(G);t.hb.push(e);}t.stn=[-62,0];
 // ── 나무 · 가로등 · 의자 · 꽃 ──
 const TR=[['trOak',2.0],['trMaple',2.2],['trBirch',2.0],['trCherry',2.3],['trPine',2.1]],far=(x,z,s=1)=>{const k=pick2(R,['tree1','tree2','tree3','tree2','blossom']);B.lt.add(ltm(k,'lo'),wm4(x,0,z,R()*6.28,(k==='tree1'?1.25:1.7)*s));},tree=(x,z,k,s=1)=>{const q=k||pick2(R,TR),v=s*(.88+R()*.26);B.tree.add(model(q[0]),wm4(x,0,z,R()*6.28,q[1]*v));};
 const free=(x,z,r=9)=>abs(x-CX(z))>13&&!t.lots.some(L=>hypot(L.x-x,L.z-z)<(L.k==='school'||L.k==='library'?24:L.k==='police'||L.k==='admin'?18:r+3))&&!t.lanes.some(l=>abs(x-l.x)<LANE_W+3&&z*l.dir>0&&abs(z)<l.z1+20);
 for(let i=0;i<15;i++)for(const e of[-1,1]){const x=i*20+.2;if(t.lanes.some(l=>abs(l.x-x)<11&&l.dir===e))continue;const z=e*(SW-1.7);if(i%2){lamp(x,z,e);}else{const bad=q=>t.lots.some(L=>L.lane===undefined&&L.px!==undefined&&L.pz*e>0&&(q-L.px>-3.6&&q-L.px<8.5))||t.lanes.some(l=>abs(l.x-q)<9&&l.dir===e),dx=[0,3,-3,5,-5,7,-7,9,-9].find(d=>!bad(x+d));if(dx!==undefined)tree(x+dx,z,TR[3],.72);}}   // 번호판과 가게 문 앞은 비워 둠
 function lamp(x,z,e){B.nat.add(model('wfLamp'),wm4(x,.16,z,e<0?-PI/2:PI/2,1.75));t.lamps.push([x,5.0,z]);}
 for(const l of t.lanes){for(let j=0;j<l.len;j++){const z=l.dir*(j*20+46);lamp(l.x+(j%2?1:-1)*(LANE_W-.5),z,j%2?1:-1);}for(let a=0;a<7;a++)(a%2?tree:far)(l.x+sin(a*.9-2.7)*17,l.dir*(l.z1+6)+cos(a*.9-2.7)*17*l.dir,a%2?null:1.2,1.05);}
 for(let n=0;n<230;n++){const x=-120+R()*560,z=(R()<.5?-1:1)*(40+R()*230);if(!free(x,z,11)||hypot(x-PX,z)<PR+8||x<-20&&abs(z)<50)continue;far(x,z,1.1+R()*.6);}
 for(const l of t.lanes)for(const e of[-1,1]){B.nat.add(model('fsBench'),wm4(l.x+e*6.5,.17,l.dir*(l.z1+8),e<0?PI/2:-PI/2,1.9));}
 for(let i=0;i<15;i++)for(const e of[-1,1]){const x=i*20+10;if(t.lanes.some(l=>abs(l.x-x)<11&&l.dir===e))continue;B.nat.add(model('wfPlant'),wm4(x-5,.16,e*(SW-.5),e<0?PI:0,1.9));if(R()<.5)B.nat.add(model('fsBench'),wm4(x-7.6,.16,e*(SW-1.5),e<0?0:PI,1.8));}
 for(const L of t.lots)if(L.lane!==undefined)for(const k of[-1,1])B.nat.add(model(R()<.5?'fsFlower':'fsBush'),wm4(L.px+(L.face>0?-1:1)*.7,.1,L.pz+k*(1.6+R())+(k>0?9:0)*L.x*0,R()*6,2.2));
 // 나무 울타리와 꽃밭 : 집이 없는 길가에
 for(const[x0,x1,e]of[[-32,-2,-1],[-32,-2,1],[LEN-2,LEN+12,1],[LEN+2,LEN+12,-1]])for(let x=x0;x<x1;x+=3.6){B.nat.add(model('wfRail'),wm4(x,.05,e*(SW+.9),0,2.0));for(let k=0;k<3;k++)if(abs(x+k*1.2+20)>11)B.nat.add(model('fsFlower'),wm4(x+k*1.2-1+R()*.5,.0,e*(SW+1.9+R()*1.6),R()*6,3.4+R()));}
 // 먼 산
 lmount(root,'green',{r:820,x:60,turn:.31});t.hill=null;
 for(const k in B){B[k].mesh(M[k],root);}
 // ── 걸을 수 있는 곳 ──
 const post=[...t.signs.map(q=>[q.x,q.z,.6]),...t.lamps.map(q=>[q[0],q[2],.55])];
 t.ok=(x,z)=>{const az=abs(z);for(const p of post)if(abs(p[0]-x)<p[2]&&abs(p[1]-z)<p[2])return false;const d=hypot(x-PX,z);if(d<PR-1&&d>20)return true;if(x>=-46&&x<=LEN+13&&az<SW-.5)return d>20;for(const l of t.lanes){const q=z*l.dir;if(q>SW-.6&&q<l.z1&&abs(x-l.x)<LANE_W-.4)return true;if(hypot(x-l.x,q-l.z1-6)<9.6)return true;}if(x>-35.5&&x<-22.6&&abs(z-FD[1])<2.4)return true;return x<-34&&x>-46&&az<22;};
 t.key=t.lots.filter(L=>L.lane!==undefined);return t;}
const pick2=(R,L,j)=>L[floor(R()*L.length)];
// 태극기 : 국기 그리는 법대로 (가로 3 : 세로 2, 태극 지름은 세로의 절반, 괘는 대각선 위)
function taegukgi(g,x,y,w,h){const D=h/2,r=D/2,a=Math.atan2(2,3);g.save();g.translate(x,y);g.fillStyle='#fff';g.fillRect(0,0,w,h);g.translate(w/2,h/2);g.save();g.rotate(a);const R='#cd2e3a',B='#0047a0';g.fillStyle=B;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.fillStyle=R;g.beginPath();g.arc(0,0,r,PI,0);g.fill();g.beginPath();g.arc(-r/2,0,r/2,0,7);g.fill();g.fillStyle=B;g.beginPath();g.arc(r/2,0,r/2,0,7);g.fill();g.restore();
 const b=D/12,s=D/24,c=r+D/4+D/6;for(const[A,L]of[[PI+a,[1,1,1]],[-a,[0,1,0]],[PI-a,[1,0,1]],[a,[0,0,0]]]){g.save();g.rotate(A);g.fillStyle='#000';L.forEach((k,i)=>{const X=c-D/6+i*(b+s);if(k)g.fillRect(X,-r/2,b,r);else{g.fillRect(X,-r/2,b,r/2-s/2);g.fillRect(X,s/2,b,r/2-s/2);}});g.restore();}g.restore();}
// 건물번호판 : 파란 오각형(집 모양) — 위에 길 이름, 아래에 번호
function plateArt(g,x,y,s,road,no){g.save();g.translate(x,y);const a=s*.04,b=s-a;g.beginPath();g.moveTo(s/2,a);g.lineTo(b,s*.27);g.lineTo(b,b);g.lineTo(a,b);g.lineTo(a,s*.27);g.closePath();g.fillStyle='#fff';g.fill();const i=s*.075;g.beginPath();g.moveTo(s/2,a+s*.045);g.lineTo(s-i,s*.295);g.lineTo(s-i,s-i);g.lineTo(i,s-i);g.lineTo(i,s*.295);g.closePath();g.fillStyle='#1d4fa0';g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';fitT(g,road,s/2,s*.36,s*.17,s*.74);fitT(g,String(no),s/2,s*.69,s*.46,s*.80);g.restore();}
// 도로명판 : 한쪽 끝이 뾰족한 파란 판 — 길 이름과 이 길의 번호 범위
function signArt(g,x,y,w,h,road,a,b,back){g.save();g.translate(x,y);const arrow=(k,c)=>{const p=k,q=h-k;g.beginPath();if(back){g.moveTo(w-p,p);g.lineTo(w-p,q);g.lineTo(h*.5,q);g.lineTo(p+4,h/2);g.lineTo(h*.5,p);}else{g.moveTo(p,p);g.lineTo(p,q);g.lineTo(w-h*.5,q);g.lineTo(w-p-4,h/2);g.lineTo(w-h*.5,p);}g.closePath();g.fillStyle=c;g.fill();};arrow(2,'#fff');arrow(9,'#1d4fa0');g.fillStyle='#fff';g.textBaseline='middle';const o=back?h*.45:0;g.textAlign='left';fitT(g,road,o+40,h*.53,82,w*.56);g.textAlign='right';fitT(g,back?`${b} ← ${a}`:`${a} → ${b}`,(back?w-40:w-h*.55-6),h*.53,54,w*.30);g.restore();}

// 가까운 건물만 또렷한 판으로 (왔다 갔다 할 때 깜빡이지 않게 여유를 둠)
const FLAG=[-3.90,5.02,4.30];function hbTick(){if(!TW||!TW.hb)return;const c=cam.position;for(const e of TW.hb){const p=e.G.position,d=hypot(p.x-c.x,p.z-c.z),h=d<(e.hi===1?50:44)?1:0;if(h!==e.hi){e.hi=h;const q=h?'h':'l';e.b.geometry=bgeo(e.k,q);e.w.geometry=bgeo(e.k,q+'w');}}}
