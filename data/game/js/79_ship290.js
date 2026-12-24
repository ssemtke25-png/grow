// ════════════════════════════════════════════════════════════════
// 79. 여객선 (2.9.0) — 포항·울진 ↔ 울릉 : 항구길 끝에 여객선터미널 · 부두에 매어 둔 배를 타고 바다로 나감
// ════════════════════════════════════════════════════════════════
B.cityPort={cat:'fix',n:'여객선터미널',ic:'⛴',w:9,d:6,job:9,svc:14,lv:0,fix:1};SVC_KIND.cityPort='교통';ROLES.cityPort=[['터미널 소장'],['선장'],['항해사',2],['승무원',2],['매표 직원',2],['안내 직원',1]];
MAKE.cityPort=()=>{const g=new THREE.Group(),st='#f3eee1',nv='#2d6a96',cap='#d9d2c1';box(g,18,.3,12,'#cfc8b9',0,.15,0);
 // 뱃머리처럼 앞이 둥근 두 층 유리집 + 흰 돛 지붕
 box(g,14.6,3.4,6.6,st,0,2,-1.9);hallGlass(g,12.4,2.7,0,.6,1.46,1,7,'#f7f4ea');box(g,15.2,.3,7.6,cap,0,3.85,-1.7);box(g,10.4,2.7,5.2,st,0,5.3,-2.3);hallGlass(g,9.2,2.1,0,4.3,.36,1,5,'#f7f4ea');for(const e of[-1,1]){hallGlass(g,4.6,2.6,e*7.36,.6,-1.9,1,3,'#f7f4ea',e*Math.PI/2);hallGlass(g,3.6,2,e*5.26,4.3,-2.3,1,2,'#f7f4ea',e*Math.PI/2);}
 for(const e of[-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(6.4,.22,7.4),M('#fbf8ef'));m.position.set(e*2.75,7.72,-1.9);m.rotation.z=-e*.3;m.castShadow=true;g.add(m);}box(g,.5,.4,7.6,nv,0,8.6,-1.9);
 box(g,16,.3,2.3,nv,0,3.62,2.5);for(const x of[-7.4,-2.6,2.6,7.4])cyl(g,.13,.13,3.3,'#eef1ef',x,1.95,3.4,8);txtPlane(g,GP.s+' 여객선터미널',10.4,1.35,nv,'#fff8e6',0,5.85,.62);box(g,3.4,2.3,.14,'#7fa9b6',0,1.55,1.55);txtPlane(g,'타는 곳',2.2,.5,'#fff8e6',nv,0,3.02,1.66);
 // 앞마당 : 닻 · 벤치 · 가로등 · 깃대
 cyl(g,.1,.1,2.1,'#33424d',-6.2,1.4,4.7,8);const r=new THREE.Mesh(new THREE.TorusGeometry(.72,.11,6,14,Math.PI),M('#33424d'));r.position.set(-6.2,1.1,4.7);r.rotation.z=Math.PI;g.add(r);box(g,1.1,.13,.13,'#33424d',-6.2,2.15,4.7);box(g,2,.3,1.4,'#b9ae96',-6.2,.42,4.7);
 for(const e of[-1,1]){box(g,2.1,.14,.6,'#a8793f',e*3.1,.75,4.6);for(const q of[-.8,.8])box(g,.12,.36,.5,'#5d656c',e*3.1+q,.5,4.6);cyl(g,.07,.1,3.9,'#6d767c',e*8.3,2.2,5.1,8);sph(g,.3,'#fff1c4',e*8.3,4.25,5.1);}
 for(let k=0;k<3;k++){const x=5.2+k*1.1;cyl(g,.05,.06,4.4,'#c9ced2',x,2.4,5.2,6);box(g,.9,.55,.04,['#2d6a96','#ffffff','#c25a35'][k],x+.48,4.25,5.2);}
 return g;};
TRAVEL.sailing=false;
const SHIP=(()=>{
 const T=THREE,hy=Math.hypot,PI=Math.PI,max=Math.max,min=Math.min,abs=Math.abs,root=new T.Group();root.name='항구';scene.add(root);let D=null,ship=null,wake=null,S=null,Y0=0;
 const{quad,box3,frame,col,toMesh}=RAIL290._k,rot=(n,a)=>[n[0]*Math.cos(a)-n[1]*Math.sin(a),n[0]*Math.sin(a)+n[1]*Math.cos(a)];
 // ── 1. 부두 자리 : 바닷가에서 바다 쪽으로 곧게 나갈 수 있는 방향 ──
 function dock(){const p=(META.net&&META.net.port||[])[0];if(!p||!TRAVEL.FERRY[PLACE])return null;const L=[],R=78,free=(x,z)=>abs(x)<HX-8&&abs(z)<HZ-8&&isSea(x,z);
  for(let a=-R;a<=R;a+=3)for(let c=-R;c<=R;c+=3){const x=p.e[0]+a,z=p.e[1]+c;if(hy(a,c)>R||!free(x,z))continue;let shore=false;for(let q=0;q<8&&!shore;q++)if(!isSea(x+Math.cos(q*PI/4)*4,z+Math.sin(q*PI/4)*4))shore=true;if(!shore)continue;
   for(let q=0;q<24;q++){const n=[Math.cos(q*PI/12),Math.sin(q*PI/12)];let back=0;for(const b of[4,6,8])if(!isSea(x-n[0]*b,z-n[1]*b))back++;if(back<2)continue;
    for(const w of[1,-1]){const l=[-n[1]*w,n[0]*w];let ok=true;for(let u=1;u<=43&&ok;u+=3)for(let v=-4;v<=13.2;v+=2.8)if(!free(x+n[0]*u+l[0]*v,z+n[1]*u+l[1]*v)){ok=false;break;}if(!ok)continue;L.push({c:hy(x-p.q[0],z-p.q[1])+(1-(n[0]*p.n[0]+n[1]*p.n[1]))*12,q:[x,z],n,l});}}}
  L.sort((a,b)=>a.c-b.c);const to=PLACE==='ulleung'?'pohang':'ulleung';for(let k=0;k<L.length&&k<60;k+=k<8?1:6){D=L[k];if(seaWay(to))return D;}return D=null;}
 function site(){const p=META.net.port[0],[ei,ej]=cellOf(...p.e);let b=null;for(let r=0;r<4;r++)for(let a=-17;a<=17;a++)for(let c=-17;c<=17;c++){const i=ei+a,j=ej+c,x=cx(i)+8,z=cz(j)+5,d=hy(x-D.q[0],z-D.q[1]);if(b&&d>b.c)continue;if(check('cityPort',i,j,r).bad)continue;const f=touchesRoad(frontCells('cityPort',i,j,r)),any=f||touchesRoad(ringCells('cityPort',i,j,r));if(!any)continue;const k=d+(f?0:14);if(!b||k<b.c)b={c:k,i,j,r};}return b;}
 // ── 2. 배 : 길이 300m 쯤 되는 하얀 여객선 ──
 function shipModel(){const g=new T.Group(),A={P:[],N:[],C:[]},W={P:[],N:[],C:[]},wh=col('#f7f4ec'),bl=col('#2d6a96'),gy=col('#cfd4d6'),or=col('#d2693c'),dk=col('#c9b48f'),F=(x,y,z)=>[x,y,z],ux=[1,0],uz=[0,1],bx=(x,y,z,w,h,d,c,o)=>box3(A,F,ux,uz,x,y,z,w,h,d,typeof c==='string'?col(c):c,o);
  const S0=[[-15,3.1,3.6],[-13,3.5,3.9],[-4,3.7,4.1],[5,3.5,4],[10,2.3,3.1],[13.4,.9,1.7],[15.6,.08,.3]],ring=([z,a,b])=>[[a*.8,-.9],[a,.55],[a+(b-a)*.45,1.3],[b,2.7],[b,3.15]].map(([x,y])=>[x,y,z]);
  for(let i=0;i<S0.length-1;i++){const p=ring(S0[i]),q=ring(S0[i+1]);for(const e of[-1,1])for(let k=0;k<4;k++){const m=v=>[v[0]*e,v[1],v[2]];quad(A,m(p[k]),m(p[k+1]),m(q[k+1]),m(q[k]),k<1?or:k<2?bl:k<3?bl:wh,[e,.05,i>3?.7:0]);}const a=p[4],b=q[4];quad(A,[-a[0],2.75,a[2]],[a[0],2.75,a[2]],[b[0],2.75,b[2]],[-b[0],2.75,b[2]],dk,[0,1,0]);for(const e of[-1,1])quad(A,[e*(a[0]-.12),2.75,a[2]],[e*(b[0]-.12),2.75,b[2]],[e*(b[0]-.12),3.15,b[2]],[e*(a[0]-.12),3.15,a[2]],wh,[-e,0,0]);}
  {const p=ring(S0[0]);for(let k=0;k<4;k++)quad(A,[-p[k][0],p[k][1],-15],[p[k][0],p[k][1],-15],[p[k+1][0],p[k+1][1],-15],[-p[k+1][0],p[k+1][1],-15],k<1?or:k<3?bl:wh,[0,0,-1]);}
  bx(0,3.95,-2.6,7,2.4,18.4,wh,{top:gy});bx(0,6.1,-3.2,6,2,14.6,wh,{top:gy});bx(0,7.9,1.6,6.9,1.6,3.6,wh,{top:gy});bx(0,7.35,-6.2,5,.5,6.8,gy);
  bx(0,8.7,-5.4,1.9,2.7,2.7,or);bx(0,9.75,-5.4,1.96,.5,2.76,'#f7f4ec');bx(0,10.2,-5.4,1.5,.3,2.1,'#3a434a');bx(0,10.3,1.4,.16,3.4,.16,gy);bx(0,10.9,1.4,1.8,.12,.12,gy);bx(0,5.9,9.4,.14,5.2,.14,gy);
  for(const e of[-1,1])for(const z of[-8.2,-4.9,-1.6]){bx(e*3.45,6.0,z,.95,.75,2.3,'#e07a35');bx(e*3.45,6.5,z,.8,.3,1.9,'#f3efe4');}
  const wn=(x,y,z,w,h,ax)=>ax==='x'?quad(W,[x,y-h/2,z-w/2],[x,y-h/2,z+w/2],[x,y+h/2,z+w/2],[x,y+h/2,z-w/2],wh,[Math.sign(x),0,0]):quad(W,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],wh,[0,0,1]);
  for(const e of[-1,1]){for(let k=0;k<10;k++)wn(e*3.52,4.15,-10.6+k*1.78,1.15,.95,'x');for(let k=0;k<8;k++)wn(e*3.02,6.3,-9.4+k*1.72,1.05,.85,'x');wn(e*3.47,8.05,1.7,2.6,.75,'x');}for(let k=-2;k<=2;k++)wn(k*1.25,8.05,3.42,1.05,.75);for(let k=-2;k<=2;k++)wn(k*1.2,4.2,6.62,.95,.9);
  const m=toMesh(A);m.matrixAutoUpdate=true;g.add(m);{const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array(W.P),3));q.setAttribute('normal',new T.BufferAttribute(new Float32Array(W.N),3));q.computeBoundingSphere();const w=new T.Mesh(q,winM);w.raycast=()=>{};g.add(w);}
  for(const e of[-1,1]){const p=txtPlane(g,'해맑은호',4.4,.82,'#f7f4ec','#2d6a96',e*3.54,3.12,-6.2,e*PI/2);p.position.y=5.0;p.position.x=e*3.56;p.position.z=8;p.visible=false;const q=txtPlane(g,'해맑은호',3.4,.7,'#2d6a96','#ffffff',e*4.13,2.05,1.5,e*PI/2);q.position.x=e*4.08;}
  g.rotation.order='YXZ';return g;}
 function build(){while(root.children.length)root.remove(root.children[0]);Y0=groundAt(D.q[0]+D.n[0]*14,D.q[1]+D.n[1]*14);const n=D.n,l=D.l,F=frame([D.q[0],Y0,D.q[1]],l,n),A={P:[],N:[],C:[]},bx=(x,y,z,w,h,d,c,o)=>box3(A,F,l,n,x,y,z,w,h,d,col(c),o||{});
  // 부두 : 폭 40m · 길이 340m (l 쪽에 배)
  bx(0,.1,14,4.4,2.2,40,'#b9b3a5',{top:col('#d6cfbf')});for(let z=0;z<=32;z+=4){bx(2.24,.5,z,.18,1.1,.9,'#2f3438');bx(-2.24,.5,z,.18,1.1,.9,'#2f3438');}for(let z=2;z<=32;z+=6)bx(1.75,1.4,z,.34,.5,.34,'#e6bd4b');for(let z=5;z<=31;z+=8.6){bx(-1.8,2.9,z,.13,3.4,.13,'#6d767c');bx(-1.45,4.55,z,.8,.12,.3,'#6d767c');bx(-1.2,4.44,z,.4,.1,.26,'#fff3cf');}bx(0,1.22,33.4,4.4,.3,.3,'#e6bd4b');
  // 배로 건너가는 다리
  {const a=F(1.7,1.25,11),b=F(4.3,3.0,11),w=[n[0]*.8,0,n[1]*.8];quad(A,[a[0]-w[0],a[1],a[2]-w[2]],[b[0]-w[0],b[1],b[2]-w[2]],[b[0]+w[0],b[1],b[2]+w[2]],[a[0]+w[0],a[1],a[2]+w[2]],col('#8d969b'),[0,1,0]);}
  root.add(toMesh(A));ship=shipModel();root.add(ship);moor();}
 const berth=()=>[D.q[0]+D.n[0]*15.5+D.l[0]*6.75,D.q[1]+D.n[1]*15.5+D.l[1]*6.75];
 function moor(){const b=berth();ship.position.set(b[0],Y0-.12,b[1]);ship.rotation.set(0,Math.atan2(D.n[0],D.n[1]),0);if(wake)wake.visible=false;}
 // ── 3. 바닷길 : 부두 끝에서 맵 끝 바다까지 (뭍에서 떨어져서) ──
 let way=null;
 function seaWay(k){if(way&&way.d===D&&way.k===k)return way.P.map(p=>p.slice());const U=5,NX=Math.floor((HX-8)/U),NZ=Math.floor((HZ-8)/U),w=2*NX+1,h=2*NZ+1,X=a=>(a-NX)*U,Z=b=>(b-NZ)*U,ok=new Int8Array(w*h).fill(-1);
  // 둘레가 모두 바다인 자리만 · 뭍에 가까우면 값이 비쌈
  const good=i=>{if(ok[i]>=0)return ok[i];const x=X(i%w),z=Z((i-i%w)/w),rim=r=>{for(let q=0;q<10;q++){const u=x+Math.cos(q*PI/5)*r,v=z+Math.sin(q*PI/5)*r;if(abs(u)<HX&&abs(v)<HZ&&!isSea(u,v))return false;}return true;};return ok[i]=!isSea(x,z)||!rim(3.4)||!rim(6.4)?0:rim(13)?2:1;};
  const o=berth(),p1=[o[0]+D.n[0]*22,o[1]+D.n[1]*22],a0=Math.round(p1[0]/U)+NX,b0=Math.round(p1[1]/U)+NZ,want=TRAVEL.sideOf(k),g=new Float32Array(w*h).fill(1e9),pr=new Int32Array(w*h).fill(-1),BK=[],put=(c,i)=>{const q=c/3|0;(BK[q]||(BK[q]=[])).push(i);};if(a0<0||b0<0||a0>=w||b0>=h)return null;const st=b0*w+a0;g[st]=0;put(0,st);let end=-1,best=1e9;
  for(let q=0;q<BK.length;q++){const B1=BK[q];if(!B1)continue;if(q*3>best)break;for(let t=0;t<B1.length;t++){const i=B1[t],c=g[i];if((c/3|0)<q)continue;const a=i%w,b=(i-a)/w,sd=a===0?'W':a===w-1?'E':b===0?'N':b===h-1?'S':null;if(sd){const v=c+(sd===want?0:170);if(v<best){best=v;end=i;}continue;}
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){if(!u&&!v)continue;const a2=a+u,b2=b+v;if(a2<0||b2<0||a2>=w||b2>=h)continue;const j=b2*w+a2,f=good(j)||(hy(X(a2)-p1[0],Z(b2)-p1[1])<9&&isSea(X(a2),Z(b2))?1:0);if(!f)continue;const n=c+hy(u,v)*U*(f===2?1:1.7);if(n<g[j]-1e-3){g[j]=n;pr[j]=i;put(n,j);}}}}
  if(end<0)return null;const P=[];for(let q=end;q>=0;q=pr[q])P.push([X(q%w),Z((q-q%w)/w)]);P.reverse();const R=[o,[o[0]+D.n[0]*11,o[1]+D.n[1]*11],...P],e=R[R.length-1],f=R[max(0,R.length-4)],l=hy(e[0]-f[0],e[1]-f[1])||1;
  for(const sg of[16,11,7,4]){const q=NET.smooth(R,D.n,[(e[0]-f[0])/l,(e[1]-f[1])/l],sg);if(q.every((v,i)=>i<14||isSea(...v)&&(i%6||[0,1,2,3,4,5].every(t=>{const u=v[0]+Math.cos(t*PI/3)*4,z=v[1]+Math.sin(t*PI/3)*4;return abs(u)>HX-2||abs(z)>HZ-2||isSea(u,z);})))){way={d:D,k,P:q};return q.map(p=>p.slice());}}return null;}
 // ── 4. 타기 ──
 let yaw=0,pit=0,drag=null,old=null;
 function start(k,out){const P=seaWay(k)||seaWay(PLACE==='ulleung'?'pohang':'ulleung');if(!P)return false;if(!out)P.reverse();let len=0;const s=[0];for(let i=1;i<P.length;i++){len+=hy(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);s.push(len);}old={p:camera.position.clone(),t:controls.target.clone(),en:controls.enabled,f:follow,e:EDGE_ON,n:camera.near,g:[scene.fog.near,scene.fog.far]};scene.fog.near=80;scene.fog.far=340;stopAll();closeInfo();keysOff();if(PLAY.on)playEnd();controls.enabled=false;follow=false;EDGE_ON=false;if(speed===0)speed=1;
  if(!wake){const A={P:[],N:[],C:[]},c=[1,1,1];for(const e of[-1,1])quad(A,[e*1.4,0,-12],[e*3.4,0,-13],[e*9,0,-46],[e*6.6,0,-44],c,[0,1,0]);quad(A,[-1.8,0,-15],[1.8,0,-15],[1.1,0,-52],[-1.1,0,-52],c,[0,1,0]);wake=toMesh(A);wake.material=new T.MeshBasicMaterial({color:'#e8f5f9',transparent:true,opacity:.5,depthWrite:false});wake.castShadow=wake.receiveShadow=false;wake.matrixAutoUpdate=true;root.add(wake);}
  yaw=out?2.0:.7;pit=.42;S={k,out,P,s,len,q:out?0:max(min(50,len*.4),len-230),v:out?0:12,t:0,i:0};TRAVEL.sailing=true;document.body.classList.add('grow270-travel');wake.visible=true;return true;}
 function stop(){if(!S)return;S=null;VOYAGE.stop();TRAVEL.sailing=false;document.body.classList.remove('grow270-travel');TRAVEL.hush();controls.enabled=old.en;EDGE_ON=old.e;follow=old.f;camera.near=old.n;camera.updateProjectionMatrix();[scene.fog.near,scene.fog.far]=old.g;camera.position.copy(old.p);controls.target.copy(old.t);controls.update();if(ship)moor();}
 // 3.1.6 : 부두를 떠나 조금 가면 배 안으로 들어가 5분쯤 바다를 건넘 (79_voyage316)
 const arriveNow=()=>{if(S&&!S.go){S.go=1;TRAVEL.leave(S.k,'ship');}};
 function enter(){if(!S||S.in||S.go)return;const k=S.k;S.in=1;VOYAGE.fade(()=>{if(!S||S.go)return;if(!VOYAGE.start({k,fromK:PLACE,from:PN,to:GROW.place(k).n,done:arriveNow})){S.in=2;return;}TRAVEL.say(GROW.viaTitle('ship',k),' ',[['바로 도착하기',arriveNow],['그만두고 내리기',()=>VOYAGE.fade(stop)]]);});}
 // 힐링 여행 : 어느 마을에서든 바로 배 안으로 (바다가 없는 곳은 포항에서 떠난 것으로) · 본보기에서는 바다만 돌고 마을로 돌아옴
 function trip(){if(S||VOYAGE.on)return;if(grow270.active()){toast('지금 타고 있는 것에서 내린 뒤에 탈 수 있어요');return;}const k=PLACE==='ulleung'?'pohang':'ulleung',from=TRAVEL.FERRY[PLACE]?PLACE:'pohang',to=GROW.place(k).n;
  old={p:camera.position.clone(),t:controls.target.clone(),en:controls.enabled,f:follow,e:EDGE_ON,n:camera.near,g:[scene.fog.near,scene.fog.far]};stopAll();closeInfo();keysOff();if(PLAY.on)playEnd();controls.enabled=false;follow=false;EDGE_ON=false;if(speed===0)speed=1;S={k,out:true,in:1,trip:1,t:0};TRAVEL.sailing=true;document.body.classList.add('grow270-travel');
  const back=()=>{if(S&&!S.go){S.go=1;VOYAGE.fade(()=>{stop();toast('바다 여행을 마치고 마을로 돌아왔어요');});}},end=()=>{if(DEMO)back();else arriveNow();};
  VOYAGE.fade(()=>{if(!S||S.go)return;if(!VOYAGE.start({k,fromK:from,from:GROW.place(from).n,to,done:end})){stop();toast('지금은 배가 못 떠나요');return;}TRAVEL.say(GROW.viaTitle('ship',k),' ',DEMO?[['마을로 돌아가기',back]]:[[to+'에 바로 도착하기',arriveNow],['마을로 돌아가기',back]]);});}
 function tick(dt){if(!S||S.in===1)return;if(S.out&&!S.in&&S.t>9)enter();const k=min(.06,dt);S.t+=k;const far=S.len-S.q,vm=S.out?15:min(14,Math.sqrt(max(0,2*1.5*(far-.2)))+.25);S.v+=max(-3*k,min(1.6*k,vm-S.v));S.q=min(S.len,S.q+S.v*k);while(S.i<S.s.length-2&&S.s[S.i+1]<S.q)S.i++;const a=S.P[S.i],b=S.P[S.i+1],f=(S.q-S.s[S.i])/((S.s[S.i+1]-S.s[S.i])||1),x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f,h=Math.atan2(b[0]-a[0],b[1]-a[1]);
  ship.position.set(x,Y0-.12+Math.sin(S.t*.9)*.1*min(1,S.v/5),z);ship.rotation.y=h;ship.rotation.x=Math.sin(S.t*.8)*.006*min(1,S.v/5);wake.position.set(x,Y0+.06,z);wake.rotation.y=h;wake.material.opacity=.5*min(1,S.v/9);
  if(!drag&&S.out)yaw+=((.55)-yaw)*min(1,k*.12);const g=h+PI+yaw,d=50,cp=Math.cos(pit),w=new T.Vector3(x+Math.sin(g)*cp*d,Y0+5+Math.sin(pit)*d,z+Math.cos(g)*cp*d);w.y=max(w.y,groundAt(max(-HX+1,min(HX-1,w.x)),max(-HZ+1,min(HZ-1,w.z)))+3);camera.position.copy(w);controls.target.set(x,Y0+5,z);camera.lookAt(controls.target);
  if(S.out){if(S.q>S.len-26&&!S.go){S.go=1;TRAVEL.leave(S.k,'ship');}}else if(S.q>S.len-.4||S.v<.35&&far<2)landed();}
 function landed(){stop();const o=built.find(q=>q.k==='cityPort');if(o){const f=FRONT[o.rot];TRAVEL.standAt(o.g.position.x+f[0]*10,o.g.position.z+f[1]*10,Math.atan2(f[0],f[1]),28,PI*.82);}TRAVEL.welcome();}
 canvas.addEventListener('pointerdown',e=>{if(!S||VOYAGE.on)return;e.stopImmediatePropagation();drag={x:e.clientX,y:e.clientY};},{capture:true});addEventListener('pointermove',e=>{if(!S||!drag)return;yaw-=(e.clientX-drag.x)*.005;pit=max(.08,min(1.2,pit+(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY;});addEventListener('pointerup',e=>{if(!drag)return;drag=null;},{capture:true});canvas.addEventListener('pointerup',e=>{if(S&&!VOYAGE.on)e.stopImmediatePropagation();},{capture:true});
 addEventListener('keydown',e=>{if(S&&!VOYAGE.on&&e.code==='Escape'){e.stopImmediatePropagation();S.out?stop():landed();}},{capture:true});
 {const a=grow270.active;grow270.active=()=>a()||!!S;}
 // ── 5. 놓기 · 단추 ──
 function init(){if(!TRAVEL.FERRY[PLACE]||DEMO_DC)return;dock();if(!D){console.warn('부두 자리 없음');return;}build();if(!built.some(o=>o.k==='cityPort')){const s=site();if(s)addBuilt('cityPort',s.i,s.j,s.r,false);else console.warn('터미널 자리 없음');}}
 function board(){if(!D){toast('이 맵에는 배가 다니지 않아요');return;}TRAVEL.choose({how:'ship',title:GP.s+' 여객선터미널에서 어디로 갈까요?',sub:PLACE==='ulleung'?'포항시와 울진군으로 배가 다녀요':'울릉군으로 배가 다녀요',go:k=>{if(!start(k,true))return toast('지금은 배가 못 떠나요');TRAVEL.say(GROW.viaTitle('ship',k),'부두를 떠나고 있어요 · 조금 뒤 배 안으로 들어가요',[['배 안으로 들어가기',enter],['바로 도착하기',arriveNow],['그만두고 내리기',stop]]);}});}
 TRAVEL.ship=board;TRAVEL.shipIn=()=>{if(!D||!start(TRAVEL.from||(PLACE==='ulleung'?'pohang':'ulleung'),false))return false;TRAVEL.say(PN+'에 들어가고 있어요','부두에 닿으면 내려요',[['바로 내리기',landed]]);return true;};
 {const _si=showInfo;showInfo=function(s){_si(s);if(!s||s.k!=='cityPort'||!built.includes(s))return;iA.replaceChildren(...[...iA.children].filter(b=>b.id!=='mv'&&b.id!=='rm'));iB.insertAdjacentHTML('beforeend',row('뱃길',PLACE==='ulleung'?'포항 · 울진':'울릉')+'<div class="why">여객선터미널은 옮기거나 허물 수 없어요</div>');const b=document.createElement('button');b.textContent='⛴ 배 타고 '+(PLACE==='ulleung'?'뭍으로':'울릉군으로')+' 가기';b.className='on';b.onclick=()=>{closeInfo();board();};iA.prepend(b);};}
 return{init,tick,board,trip,get dock(){return D;},get sail(){return S;},_:{dock,site,seaWay}};
})();
