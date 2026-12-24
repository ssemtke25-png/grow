// 3.3.0 : 낚시 — 호민지와 직접 만든 호수·하천에서 우리 민물고기를 낚음 · 3.4.0 : 바닷가와 배 갑판, 울릉도·독도에서 바다 낚시
//   · 물 넓이를 재서 연못·호수·넓은 호수·하천으로 나누고, 계절·시각·비에 따라 나오는 물고기가 다름
//   · 단추 하나 : 던지기 → 찌가 쑥 들어갈 때 누르기. 큰 물고기는 저절로 한참 실랑이하다가 가끔 줄이 터짐 (두 번 이어서 터지면 다음은 꼭 잡힘)
//   · 도감과 어항은 이 컴퓨터에 저장됨 (grow_fish1). 어항 물고기는 우리 집 어항에서 헤엄침 · 물고기 모형은 data/game/fish
const FISHING=(()=>{
 const T=THREE,PI=Math.PI,{sin,cos,min,max,abs,hypot,atan2,floor,round,sqrt}=Math,V=(x,y,z)=>new T.Vector3(x,y,z),R=(a,b)=>a+Math.random()*(b-a),pick=L=>L[floor(Math.random()*L.length)],lerp=(a,b,f)=>a+(b-a)*f,wrap=a=>atan2(sin(a),cos(a)),sm=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x);},U=f=>`data/game/fish/${f}?v=${GAME_V}`;
 // ── 물고기 [이름, 크기 cm, 사는 물(p 연못 l 호수 b 넓은 호수 r 하천), 달, 시각(0 늘 1 낮 2 밤), 흔한 정도, 비 오는 날 배수, 이야기] ──
 const M=(a,b)=>{const L=[];for(let i=a;;i=i%12+1){L.push(i);if(i===b)break;}return L;},ALL=M(1,12);
 const F={
  songsari:['송사리',[2.8,4.5],'plr',M(4,10),1,7,1,'우리나라에서 가장 작은 민물고기예요.'],
  gaksi:['각시붕어',[4,6],'pl',M(4,10),1,5,1,'민물조개 속에 알을 낳아요. 색이 고와서 각시라고 불러요.'],
  chambung:['참붕어',[6,10.5],'plbr',ALL,0,9,1,'어디서나 잘 사는 튼튼한 물고기예요.'],
  beodeul:['버들치',[8,14],'pr',ALL,1,7,1,'맑고 시원한 물을 좋아해요.'],
  pirami:['피라미',[8,16],'lbr',M(3,11),1,10,1,'하천에서 가장 자주 만나요. 여름 수컷은 알록달록해요.'],
  bingeo:['빙어',[8,14],'lb',M(12,2),0,15,1,'겨울에 떼 지어 다니는 은빛 물고기예요.'],
  mikkuri:['미꾸라지',[10,19],'plr',M(4,10),0,5,3,'진흙 바닥을 좋아해요. 겨울에는 진흙 속에서 쉬어요.'],
  moraemuji:['모래무지',[10,21],'r',M(4,11),1,7,1,'놀라면 모래 속으로 쏙 숨어요.'],
  kkeokji:['꺽지',[12,25],'r',M(4,10),0,6,1,'우리나라에만 사는 물고기예요. 아빠가 알을 지켜요.'],
  dongjagae:['동자개',[12,25],'lbr',M(4,11),2,9,2,'물 밖으로 나오면 빠각빠각 소리를 내서 빠가사리라고도 해요.'],
  euneo:['은어',[15,27],'r',M(6,9),1,9,1,'돌에 낀 이끼를 먹고 살아요. 한두 해만 살아요.'],
  bungeo:['붕어',[14,38],'plbr',ALL,0,14,1.5,'낚시하면 가장 반가운 친구예요. 오래 살면 30년쯤 살아요.'],
  nuchi:['누치',[20,52],'br',M(3,11),1,5,1,'맑고 넓은 물을 좋아하는 은빛 물고기예요.'],
  ssogari:['쏘가리',[20,52],'br',M(7,11),0,3,1,'표범 같은 무늬가 멋져요. 봄에는 알을 낳으니 쉬게 해 줘요.'],
  baem:['뱀장어',[40,82],'br',M(5,10),2,3.5,2,'먼 바다에서 태어나 강으로 올라와요.'],
  gangjun:['강준치',[32,76],'b',M(4,11),1,4.5,1,'몸이 은빛 칼 같아요. 입이 위를 보고 있어요.'],
  gamulchi:['가물치',[34,86],'lb',M(5,9),1,4,1,'공기로도 숨을 쉴 수 있어요. 새끼를 잘 돌봐요.'],
  megi:['메기',[30,92],'lbr',M(4,10),2,6,3,'밤에 돌아다녀요. 긴 수염으로 먹이를 찾아요.'],
  ingeo:['잉어',[32,92],'lb',M(3,11),0,7,1.4,'우리나라에서 가장 큰 민물고기예요. 50년쯤 살기도 해요.'],
  koi:['비단잉어',[30,70],'plb',ALL,1,1.3,1,'공원 연못에서 사랑받는 알록달록한 잉어예요.'],
  halabeoji:[DC?'호민지 할아버지 잉어':'할아버지 잉어',[100,126],'b',ALL,0,.22,2,'아주 오래 산 잉어 할아버지래요. 하얀 수염이 멋져요. (놀이 속 이야기)'],
  saeu:['민물새우',[2.5,4.8],'plbr',M(4,11),0,5,1,'밤이 되면 물가로 나와 놀아요.'],
  ureong:['우렁이',[3,6.5],'plr',M(4,10),0,4,1,'느릿느릿 물속 바닥을 기어 다녀요.'],
  // ── 바다 (3.4.0) : s 바닷가 · d 배 위와 울릉도·독도 ──
  godeungeo:['고등어',[18,42],'sd',M(6,12),0,10,1,'등에 물결무늬가 있어요. 떼를 지어 빠르게 헤엄쳐요.'],
  jeongaengi:['전갱이',[12,34],'sd',M(6,11),0,8,1,'옆구리에 까슬까슬한 비늘 줄이 있어요.'],
  hakkongchi:['학꽁치',[18,36],'s',M(10,4),1,8,1,'아래턱이 바늘처럼 길어요. 물 위쪽에서 살아요.'],
  dorumuk:['도루묵',[14,25],'s',M(11,12),0,11,1,'겨울이면 알을 낳으러 동해 바닷가로 몰려와요.'],
  bollak:['볼락',[12,30],'sd',ALL,2,8,1,'눈이 커서 밤에도 잘 봐요. 바위틈을 좋아해요.'],
  jaridom:['자리돔',[9,16],'d',M(5,10),1,8,1,'독도 바다에서 떼로 만날 수 있는 작은 돔이에요.'],
  jwichi:['말쥐치',[16,34],'sd',M(6,11),1,6,1,'작은 입으로 쪽쪽 쪼아 먹어요. 머리에 가시가 하나 있어요.'],
  noraemi:['쥐노래미',[20,48],'s',M(1,10),0,6,1,'겨울 초입에는 아빠가 알을 지키니 쉬게 해 줘요.'],
  gajami:['가자미',[16,38],'s',ALL,0,8,1,'바닥에 납작 엎드려 살아요. 두 눈이 한쪽에 모여 있어요.'],
  chamdom:['참돔',[25,90],'sd',M(4,11),0,4,1,'분홍빛 몸에 파란 점이 반짝여요. 바다의 여왕이라고 불려요.'],
  gamseong:['감성돔',[24,58],'s',M(9,4),0,4,1.5,'어릴 때는 수컷이었다가 크면 암컷이 되기도 해요.'],
  doldom:['돌돔',[25,60],'d',M(6,11),1,4,1,'이빨이 아주 단단해서 소라 껍데기도 깨 먹어요.'],
  hokdom:['혹돔',[35,95],'d',M(5,10),1,3.5,1,'다 큰 수컷은 이마에 혹이 불룩 나와요. 밤에는 굴에서 자요.'],
  bangeo:['방어',[45,110],'d',M(10,2),1,6,1,'겨울 동해를 힘차게 헤엄치는 큰 물고기예요.'],
  samchi:['삼치',[40,100],'s',M(8,11),1,4,1,'아주 빠르게 헤엄쳐요. 몸에 점무늬가 있어요.'],
  daegu:['대구',[40,98],'sd',M(11,12),0,5,1,'입이 커서 대구예요. 차가운 물을 좋아해요.'],
  bok:['까치복',[20,48],'sd',M(10,3),0,4,1,'놀라면 배를 볼록하게 부풀려요. 독이 있으니 꼭 놓아줘요.'],
  bokchi:['개복치',[90,230],'d',M(6,9),1,2,1,'둥글넓적한 큰 물고기예요. 물 위에 누워 햇볕을 쬐어요.'],
  ojingeo:['오징어',[16,30],'sd',M(6,1),2,12,1,'울릉도 하면 오징어! 밤에 불빛을 보고 모여들어요.'],
  muneo:['문어',[40,110],'sd',ALL,2,2.5,1,'다리가 여덟 개예요. 몸 색을 바꿔 숨기도 해요.'],
  dokdosaeu:['도화새우',[12,21],'d',ALL,0,5,1,'독도새우라고 부르는 새우 가운데 하나예요. 깊고 찬 바다에 살아요.'],
  sora:['소라',[6,11],'sd',M(9,5),0,4,1,'껍데기에 뿔이 있어요. 귀에 대면 파도 소리가 들리는 것 같아요.'],
  sangeo:['청새리상어',[180,290],'d',ALL,0,3.6,1,'푸른빛이 도는 날씬한 상어예요. 먼바다를 멀리멀리 여행해요.'],
  gorae:['밍크고래',[600,860],'d',ALL,0,2.4,1,'동해에서 만날 수 있는 고래예요. 숨 쉬러 올라와 물을 푸우 뿜어요. 고래는 보호하는 동물이라 만나면 반갑게 인사만 해요.']};
 const isS=id=>F[id]&&/[sd]/.test(F[id][2]),SEAT=t=>t==='s'||t==='d',FI=Object.keys(F),FW=FI.filter(k=>!isS(k)),FS=FI.filter(isS),szT=cm=>cm>=300?(cm/100).toFixed(1)+'m':cm.toFixed(1)+'cm',HUGE=id=>id==='gorae',NOTANK=(id,cm)=>cm>120||id==='sangeo'||id==='gorae';
 const J={boot:['낡은 장화',24,'fs'],can:['빈 깡통',12,'fs'],twig:['나뭇가지',38,'f'],miyeok:['미역',62,'s']},WHERE={p:'연못',l:'호수',b:'넓은 호수와 강',r:'하천',s:'바닷가',d:'배 위·울릉도·독도'},HOUR=['아무 때나','낮','밤'],BIGCM=35;
 // ── 저장 ──
 let S={dex:{},tank:[],junk:0,n:0,snap:0};try{const o=JSON.parse(localStorage.getItem('grow_fish1')||'null');if(o&&o.dex)S=Object.assign(S,o);}catch(e){}const save=()=>{try{localStorage.setItem('grow_fish1',JSON.stringify(S));}catch(e){}};
 // ── 모형 ──
 let D=null,BIN=null,TX=null,loading=null,BIN2=null,TX2=null,ld2=null;const GEO={},pic=u=>fetch(U(u)).then(r=>r.blob()).then(b=>createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})),texOf=i=>{const t=new T.Texture(i);t.flipY=false;t.anisotropy=2;t.needsUpdate=true;return t;};
 const has=L=>!!D&&(!L.some(isS)||!!BIN2);
 function load(sea){const a=load1();return sea?Promise.all([a,ld2||(ld2=Promise.all([fetch(U('sea.bin')).then(r=>r.arrayBuffer()),pic('sea.jpg')]).then(([b,i])=>{TX2=texOf(i);BIN2=b;}).catch(e=>{ld2=null;throw e;}))]):a;}
 function load1(){return loading||(loading=Promise.all([fetch(U('fish.json')).then(r=>r.json()),fetch(U('fish.bin')).then(r=>r.arrayBuffer()),fetch(U('fish.jpg')).then(r=>r.blob()).then(b=>createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}))]).then(([d,b,i])=>{const t=new T.Texture(i);t.flipY=false;t.anisotropy=2;t.needsUpdate=true;TX=t;BIN=b;D=d;}).catch(e=>{loading=null;throw e;}));}
 function base(id){if(GEO[id])return GEO[id];const[at,n,m]=D[id].g,BN=D[id].s?BIN2:BIN,P=new Int16Array(BN,at,n*3),W=new Uint16Array(BN,at+n*6,n*2),N=new Int8Array(BN,at+n*10,n*4),p=new Float32Array(n*3),q=new Float32Array(n*3),u=new Float32Array(n*2);for(let i=0;i<n*3;i++)p[i]=P[i]/8000;for(let i=0;i<n;i++){for(let k=0;k<3;k++)q[i*3+k]=N[i*4+k]/127;u[i*2]=W[i*2]/65535;u[i*2+1]=W[i*2+1]/65535;}return GEO[id]={p:new T.BufferAttribute(p,3),n:new T.BufferAttribute(q,3),u:new T.BufferAttribute(u,2),x:new T.BufferAttribute(new Uint16Array(BN,at+n*14,m),1)};}
 const MT={};function mat(k,wrap,s2){if(s2)k+='~s';if(MT[k])return MT[k];const m=new T.MeshLambertMaterial({map:s2?TX2:TX});m.onBeforeCompile=s=>{s.vertexShader='attribute vec2 bd;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n {float w=.62-position.x;transformed.z+=sin(bd.x+position.x*4.6)*bd.y*w*w;}');s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\n reflectedLight.indirectDiffuse*='+(wrap?'1.0':'1.22')+';');};m.customProgramCacheKey=()=>'fish330'+k;return MT[k]=wrap?wrap(m):m;}
 // 물고기 한 마리 : at(행렬, 꼬리 흔드는 때, 세기)
 function fishOf(id,kind='',wrap){const b=base(id),g=new T.BufferGeometry(),bd=new T.InstancedBufferAttribute(new Float32Array(2),2);bd.setUsage(T.DynamicDrawUsage);g.setAttribute('position',b.p);g.setAttribute('normal',b.n);g.setAttribute('uv',b.u);g.setAttribute('bd',bd);g.setIndex(b.x);g.boundingSphere=new T.Sphere(V(0,0,0),1);const m=new T.InstancedMesh(g,mat(kind,wrap,D[id].s),1);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.raycast=()=>{};m.userData.id=id;m.at=(M4,ph,a)=>{m.setMatrixAt(0,M4);m.instanceMatrix.needsUpdate=true;bd.setXY(0,ph,a);bd.needsUpdate=true;};m.drop=()=>{m.parent&&m.parent.remove(m);g.dispose();};return m;}
 // ── 물 살피기 : 넓이와 폭 ──
 const homin=(x,z)=>DC&&x>-165&&x<25&&z>100&&z<205;   // 호민지 둘레
 const wet=(x,z)=>isWater(x,z),MEM=new Map();
 function water(x,z){const c0=cellOf(x,z),k0=key(...c0);for(const q of MEM.values())if(q.gen===UW.size&&q.set.has(k0))return q;const set=new Set([k0]),Q=[c0];let i=0,sea=0;while(i<Q.length&&Q.length<1500){const[a,b]=Q[i++];if(isSea(cx(a),cz(b)))sea++;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=key(a+u,b+v);if(!set.has(k)&&wet(cx(a+u),cz(b+v))){set.add(k);Q.push([a+u,b+v]);}}}
  // 폭 : 물가에서 가장 먼 칸까지
  const dist=new Map();let L=Q.filter(([a,b])=>[[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>!set.has(key(a+u,b+v)))),d=1;for(const c of L)dist.set(key(...c),1);while(L.length){const N=[];d++;for(const[a,b]of L)for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=key(a+u,b+v);if(set.has(k)&&!dist.has(k)){dist.set(k,d);N.push([a+u,b+v]);}}L=N;}
  const n=Q.length,w=max(...dist.values()),long=n/(w*w),t=sea>n*.3?'s':(w<=2&&n>=12||w<=4&&long>14)?'r':n<30?'p':n<170?'l':'b',q={n,w,t,set,dist,gen:UW.size};if(MEM.size>12)MEM.clear();MEM.set(k0,q);return q;}
 // 낚시하는 자리 둘레의 폭으로 다시 봄 : 좁은 물길은 하천, 길고 넓은 물은 강
 function here(w,s){if(w.t==='s'){const k=PLACE==='ulleung'?'d':'s';return{...w,t:k,k};}if(w.t==='p')return{...w,k:w.t};const[a,b]=cellOf(s.x,s.z);let m=1;for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++)m=max(m,w.dist.get(key(a+i,b+j))||0);const long=w.n/(w.w*w.w)>6;if(m<=3&&w.n>=60&&long)return{...w,t:'r',k:'r'};if(w.t==='b'&&long&&!homin(s.x,s.z))return{...w,big:1,k:'br'};return{...w,k:w.t};}
 // 서 있는 자리에서 물 쪽 찾기
 function spot(x,z,r=4.4){let b=null;for(let q=0;q<24;q++){const a=q/24*2*PI,u=sin(a),v=cos(a);for(let d=.6;d<=r;d+=.4)if(wet(x+u*d,z+v*d)){let o=0;for(const e of[1.4,2.8,4.4,6.2])if(wet(x+u*(d+e),z+v*(d+e)))o++;let s=o*2-d;if(o>=1){const g=groundAt(x,z);for(const[c,w]of[[a+PI+.66,7],[a+PI*1.5,3]])for(const e of[1,2,2.9])if(groundAt(x+sin(c)*e,z+cos(c)*e)>g+.35+e*.5){s-=w;break;}}   // 화면이 바위에 가리지 않는 쪽
   if(o>=1&&(!b||s>b.s))b={a,d,o,s,x:x+u*(d+1),z:z+v*(d+1)};break;}}return b;}
 const now3=()=>{const d=GD(floor(gameMin/1440)),h=(gameMin/60)%24;return{m:d.m,h,night:h<6||h>=18.5,rain:!!WEATHER.rain};};
 function pool(t){const n=now3(),L=[];for(const id in F){const f=F[id];if(![...t].some(c=>f[2].includes(c))||!f[3].includes(n.m))continue;let w=f[5]*(n.rain?f[6]:1);if(f[4]===1&&n.night)w*=.12;if(f[4]===2&&!n.night)w*=n.rain?.5:.12;if(t[0]==='b'&&f[1][1]>=BIGCM)w*=1.5;if(id==='sangeo'||id==='gorae'){if(S.dex[id])w*=.6;}if(id==='halabeoji'&&(n.h>=5&&n.h<8||n.h>=17&&n.h<21))w*=2;L.push([id,w]);}for(const j in J)if(J[j][2].includes(SEAT(t)?'s':'f'))L.push([j,S.junk>12?.6:1.1]);return L;}
 function roll(t){const L=pool(t);let s=0;for(const q of L)s+=q[1];let r=Math.random()*s;for(const q of L)if((r-=q[1])<=0)return q[0];return L[0][0];}
 function sizeOf(id,t){if(J[id])return J[id][1];const[a,b]=F[id][1],k=Math.pow(Math.random(),t[0]==='b'||t==='d'?1.25:t==='l'?1.6:2.1);return round((a+(b-a)*k)*10)/10;}
 // ── 상태 ──
 let on=false,O=null,clk=0,btnT=0;const M4=new T.Matrix4(),Q4=new T.Quaternion(),E4=new T.Euler(),v=V(),v2=V(),w1=V(),w2=V(),cp=V(),ct=V();
 const wyAt=(x,z)=>groundAt(x,z)+.05;
 // 물고기 그림자
 let SH=null;function shadowMesh(){if(SH)return SH;const g=new T.PlaneGeometry(1,.50,10,1).rotateX(-PI/2),bd=new T.InstancedBufferAttribute(new Float32Array(24),3);bd.setUsage(T.DynamicDrawUsage);g.setAttribute('bd',bd);const c=document.createElement('canvas');c.width=128;c.height=56;const x=c.getContext('2d');x.filter='blur(2.2px)';x.fillStyle='#0d2a40';x.beginPath();x.ellipse(74,28,42,13.5,0,0,7);x.fill();x.beginPath();x.moveTo(40,28);x.lineTo(9,13);x.lineTo(18,28);x.lineTo(9,43);x.closePath();x.fill();x.beginPath();x.ellipse(82,28,13,21,0,0,7);x.globalAlpha=.55;x.fill();
  const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 bd;varying float vA;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vA=bd.z;{float w=.6-position.x;transformed.z+=sin(bd.x+position.x*4.5)*bd.y*w*w;}');s.fragmentShader='varying float vA;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a*=vA;');};m.customProgramCacheKey=()=>'fshadow330';SH=new T.InstancedMesh(g,m,8);SH.bd=bd;SH.instanceMatrix.setUsage(T.DynamicDrawUsage);SH.count=0;SH.frustumCulled=false;SH.renderOrder=-1;SH.raycast=()=>{};return SH;}
 const inW=(x,z,m=.7)=>wet(x,z)&&wet(x+m,z)&&wet(x-m,z)&&wet(x,z+m)&&wet(x,z-m);
 function newFish(far){for(let q=0;q<60;q++){const a=O.a+R(-1,1)*.95,d=R(far?2.8:1.8,far?7.6:6.6)+(O.boat?.6:0),x=O.hx+sin(a)*d,z=O.hz+cos(a)*d;if(!inW(x,z,q<40?.8:.35))continue;const id=roll(O.w.k),cm=sizeOf(id,O.w.k);return{id,cm,x,z,h:R(0,6.3),t:R(0,3),ph:R(0,6),al:0,sp:0,go:null};}return null;}
 const shLen=f=>(J[f.id]?.62:.60+(min(126,f.cm)+max(0,f.cm-126)*.13)/100*1.65)*.68;
 // ── 낚싯대와 줄 ──
 const RN=12,RS=6;let rod=null,line=null,bob=null;
 function gear(){const g=new T.BufferGeometry(),n=(RN+1)*RS,X=[],C=new Float32Array(n*3),c=new T.Color();for(let i=0;i<RN;i++)for(let j=0;j<RS;j++){const a=i*RS+j,b=i*RS+(j+1)%RS;X.push(a,b,a+RS,b,b+RS,a+RS);}for(let i=0;i<=RN;i++){c.set(i<2?'#8a5a36':i===2?'#e0b060':i%4===3?'#ef7f73':'#3f8f8a');for(let j=0;j<RS;j++)C.set([c.r,c.g,c.b],(i*RS+j)*3);}for(const k of['position','normal']){const a=new T.BufferAttribute(new Float32Array(n*3),3);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);}g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(X);g.boundingSphere=new T.Sphere(V(0,0,0),1e5);rod=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
  const l=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(18*3),3);a.setUsage(T.DynamicDrawUsage);l.setAttribute('position',a);l.boundingSphere=new T.Sphere(V(0,0,0),1e5);line=new T.Line(l,new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.92}));bob=fishOf('bob');for(const m of[rod,line,bob]){m.frustumCulled=false;m.raycast=()=>{};m.userData.move275=1;scene.add(m);}}
 const TIP=V(),H2=V(),hand2=()=>{const[a,b]=growHand(2,O.sa),k=hero.scale.x,e=camera.matrixWorld.elements;return H2.set(O.hx+(e[0]*a+e[4]*b)*k,O.hy+(e[1]*a+e[5]*b)*k,O.hz+(e[2]*a+e[6]*b)*k);};
 function rodPose(){const s=O.s,a=O.arm,ca=cos(a),sa=sin(a),hx=-.50,hy=1.06-.43*ca,hz=-.43*sa,h=O.hd,ch=cos(h),sh=sin(h),lx=O.lean||0,H=O.sp?hand2():null,to=H?(x,y,z,o)=>o.set(H.x+((x-hx)*ch+(z-hz)*sh)*s,H.y+(y-hy)*s,H.z+(-(x-hx)*sh+(z-hz)*ch)*s):(x,y,z,o)=>o.set(O.hx+(x*ch+z*sh)*s,O.hy+y*s,O.hz+(-x*sh+z*ch)*s),L=2.75,el=O.el,dy=sin(el),dz=cos(el),P=rod.geometry.attributes.position,N=rod.geometry.attributes.normal,b=O.bend,pts=[];
  for(let i=0;i<=RN;i++){const t=i/RN,q=-.22+t*L;to(hx+t*.22,hy+dy*q-b*t*t*.75,hz+dz*q-b*t*t*(dy>.6?-.42:.12),v);if(O.pull){v.lerp(O.pull,0);}pts.push(v.clone());}
  for(let i=0;i<=RN;i++){const p=pts[i],q=pts[min(RN,i+1)],o=pts[max(0,i-1)];w1.copy(q).sub(o).normalize();w2.set(w1.z,0,-w1.x).normalize();v2.crossVectors(w1,w2);const r=(i<3?.052:lerp(.034,.013,i/RN))*s;for(let j=0;j<RS;j++){const a2=j/RS*2*PI,c=cos(a2),d=sin(a2),x=w2.x*c+v2.x*d,y=w2.y*c+v2.y*d,z=w2.z*c+v2.z*d;P.setXYZ(i*RS+j,p.x+x*r,p.y+y*r,p.z+z*r);N.setXYZ(i*RS+j,x,y,z);}}P.needsUpdate=N.needsUpdate=true;TIP.copy(pts[RN]);
  const A=line.geometry.attributes.position,B=O.lineTo||v.set(TIP.x,TIP.y-.55*s,TIP.z),sag=O.sag;for(let i=0;i<18;i++){const t=i/17;A.setXYZ(i,lerp(TIP.x,B.x,t),lerp(TIP.y,B.y,t)-sin(t*PI)*sag,lerp(TIP.z,B.z,t));}A.needsUpdate=true;}
 // ── 소리 : 파일 없이 바로 만들어 냄 · 크기는 「소리 설정」 의 효과음을 따름 ──
 let OUT=null,NB=null,LAP=null;
 function snd(f){if(!SND||document.hidden)return;const a=audio();if(!a)return;if(a.state==='suspended')a.resume();if(!OUT||OUT.context!==a){OUT=a.createGain();const c=a.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=6;OUT.connect(c);c.connect(a.destination);NB=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}let e=.75;try{e=+(JSON.parse(localStorage.getItem('grow_audio270')||'{}').effects??.75);}catch(x){}OUT.gain.value=e*1.6;try{f(a,a.currentTime+.005,OUT);}catch(e){}}
 // 음 하나 : f0 → f1 Hz 로 미끄러짐
 const tn=(a,o,t,l,g,f0,f1,ty='sine')=>{const q=a.createOscillator(),k=a.createGain();q.type=ty;q.frequency.setValueAtTime(f0,t);if(f1!==f0)q.frequency.exponentialRampToValueAtTime(f1,t+l);k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(g,t+.006);k.gain.exponentialRampToValueAtTime(.0008,t+l);q.connect(k);k.connect(o);q.start(t);q.stop(t+l+.03);};
 // 물·바람 소리 : 거른 잡음
 const nz=(a,o,t,l,g,f0,f1,Q=.8,at=.01,ty='bandpass')=>{const s=a.createBufferSource(),b=a.createBiquadFilter(),k=a.createGain();s.buffer=NB;b.type=ty;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+l);b.Q.value=Q;k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(g,t+at);k.gain.exponentialRampToValueAtTime(.0008,t+l);s.connect(b);b.connect(k);k.connect(o);s.start(t,Math.random()*1.2);s.stop(t+l+.03);};
 const hz=n=>440*Math.pow(2,(n-69)/12),bell=(a,o,t,n,g=.2,l=.6)=>{tn(a,o,t,l,g,hz(n),hz(n),'triangle');tn(a,o,t,l*.6,g*.3,hz(n)*2,hz(n)*2);tn(a,o,t,l*.3,g*.12,hz(n)*4,hz(n)*4);};
 const SO={
  whoosh:()=>snd((a,t,o)=>{nz(a,o,t,.34,.55,700,2600,1.2,.14);for(let i=0;i<14;i++)nz(a,o,t+.16+i*i*.0016+i*.018,.018,.20,3400,2600,3,.002);}),   // 휙 + 줄 풀리는 소리
  plop:(k=1)=>snd((a,t,o)=>{tn(a,o,t,.16,.42*k,260,760);tn(a,o,t+.055,.13,.26*k,420,1150);nz(a,o,t,.28,.34*k,1500,600);}),   // 퐁당
  splash:(k=1)=>snd((a,t,o)=>{nz(a,o,t,.55,.60*k,1700,500,.6,.012);nz(a,o,t+.05,.38,.28*k,3800,1500,.7,.03);tn(a,o,t,.18,.20*k,190,90);for(let i=0;i<4;i++)tn(a,o,t+.18+i*.07+Math.random()*.04,.07,.07*k,700+Math.random()*700,1500);}),   // 첨벙
  nib:()=>snd((a,t,o)=>{for(const d of[0,.11]){tn(a,o,t+d,.07,.34,980,720,'triangle');tn(a,o,t+d+.012,.08,.18,520,900);}}),   // 톡톡
  bite:()=>snd((a,t,o)=>{tn(a,o,t,.22,.40,620,170);nz(a,o,t,.30,.30,1200,400);bell(a,o,t+.05,83,.30,.35);bell(a,o,t+.17,88,.34,.55);}),   // 쑥! 딩동
  pull:()=>snd((a,t,o)=>{nz(a,o,t,.22,.40,900,3000,1.2,.06);nz(a,o,t+.10,.30,.28,1800,700);}),
  reel:s=>snd((a,t,o)=>{nz(a,o,t,.028,1.1,2900,2300,3,.001);tn(a,o,t,.024,.20,1700,1300,'square');if(s>.82)tn(a,o,t,.16,.08,150+Math.random()*30,190,'sawtooth');}),   // 드르륵 감는 소리, 팽팽하면 삐걱
  snap:()=>snd((a,t,o)=>{nz(a,o,t,.06,.8,3200,900,1,.001);tn(a,o,t,.16,.55,1300,130,'triangle');tn(a,o,t+.03,.30,.20,240,90,'triangle');[67,64,60].forEach((n,i)=>bell(a,o,t+.55+i*.17,n,.17,.4));}),   // 툭! … 아쉬운 소리
  miss:()=>snd((a,t,o)=>{[69,64].forEach((n,i)=>bell(a,o,t+.12+i*.14,n,.15,.3));}),
  flap:()=>snd((a,t,o)=>{for(let i=0;i<6;i++){nz(a,o,t+i*.085,.05,.30,900+(i%2)*500,500,1.5,.003);tn(a,o,t+i*.085,.04,.12,210,130);}}),   // 파닥파닥
  win:k=>snd((a,t,o)=>{const L=k>1?[60,64,67,72,71,72,76,79,84]:k?[64,67,72,76,79]:[67,72,76];L.forEach((n,i)=>bell(a,o,t+i*(k>1?.115:.10),n,.24,.55));if(k){const e=t+L.length*(k>1?.115:.10);for(const n of k>1?[72,76,79,84]:[72,76,79])bell(a,o,e,n,.15,1.3);for(let i=0;i<9;i++)tn(a,o,e+.1+i*.07,.20,.045,2100+Math.random()*2300,2600);}}),   // 짠~
  junk:()=>snd((a,t,o)=>{[62,61,60,55].forEach((n,i)=>tn(a,o,t+i*.17,i>2?.5:.16,.20,hz(n),hz(n)*(i>2?.94:.99),'triangle'));}),
  bub:()=>snd((a,t,o)=>{for(let i=0;i<7;i++)tn(a,o,t+i*.075+Math.random()*.03,.09,.17,380+i*70+Math.random()*160,900+i*130);}),   // 보글보글
  thud:()=>snd((a,t,o)=>{tn(a,o,t,.30,.62,170,48);nz(a,o,t,.16,.42,500,160,.7,.004);for(let i=0;i<5;i++)tn(a,o,t+.32+i*.15,.16,.09,1500+(i%2)*420,1900+(i%2)*420,'triangle');}),   // 쿵, 별이 뱅글뱅글
  whale:()=>snd((a,t,o)=>{tn(a,o,t,1.3,.30,150,96);tn(a,o,t+.1,1.1,.13,300,205);nz(a,o,t+.75,1.7,.62,900,2600,.7,.18);nz(a,o,t+.85,1.9,.40,3600,1500,.6,.3);}),   // 우우웅 푸우우우
  page:()=>snd((a,t,o)=>{nz(a,o,t,.16,.26,2400,5200,.9,.05);nz(a,o,t+.12,.08,.20,1800,900,.9,.01);})};
 // 낚시하는 동안 잔잔한 물결 소리
 function lap(on){if(LAP){try{LAP.g.gain.setTargetAtTime(0,LAP.a.currentTime,.25);const L=LAP;setTimeout(()=>{try{L.s.stop();L.l.stop();L.g.disconnect();}catch(e){}},1500);}catch(e){}LAP=null;}if(on)snd((a,t,o)=>{const s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain(),l=a.createOscillator(),m=a.createGain();s.buffer=NB;s.loop=true;b.type='lowpass';b.frequency.value=520;b.Q.value=.4;g.gain.value=0;g.gain.setTargetAtTime(.075,t,1.2);l.frequency.value=.23;m.gain.value=.045;l.connect(m);m.connect(g.gain);s.connect(b);b.connect(g);g.connect(o);s.start();l.start();LAP={a,s,l,g};});}
 // ── 물 튀김 ──
 const FX=()=>typeof LAKE315!=='undefined'&&LAKE315&&LAKE315.ripple?LAKE315:null,SP=[];
 const rip=(x,z,a,b,l=1.2,o=.6)=>{const f=FX();if(f)f.ripple(x,z,groundAt(x,z)+.03,a,b,l,o);};
 function splash(x,z,k=1){for(let i=0;i<16*k;i++){const a=R(0,2*PI),s=R(.4,1.3)*sqrt(k);SP.push({x,y:wyAt(x,z),z,vx:cos(a)*s,vz:sin(a)*s,vy:R(1.4,3.2)*sqrt(k),t:0,s:R(.013,.034)*sqrt(k)});}rip(x,z,.1,.9*k,1.1,.7);rip(x,z,.05,.5*k,.8,.6);}
 // ── 화면 ──
 const el=(g,c,h)=>{const e=document.createElement(g);if(c)e.className=c;if(h!==undefined)e.textContent=h;return e;},btn=(p,t,f,c)=>{const b=el('button',c,t);b.type='button';b.onclick=f;p.append(b);return b;};
 const hud=el('div');hud.id='fish330';hud.hidden=true;const topE=el('div','f3-top'),botE=el('div','f3-bot'),msgE=el('div','f3-msg'),barE=el('div','f3-bar'),gotE=el('div','f3-got'),bang=el('div','f3-bang','!'),dexE=el('div','f3-dex'),near=el('button','','🎣 낚시하기');near.id='fishBtn';near.type='button';near.hidden=true;near.onclick=()=>typeof DOKDO!=='undefined'&&hero&&DOKDO.at(hero.position.x,hero.position.z)?DOKDO.fish():start();barE.innerHTML='<span></span><div><i></i></div>';for(const e of[barE,gotE,bang])e.hidden=true;hud.append(topE,botE,msgE,barE,gotE,bang);dexE.id='dex330';dexE.hidden=true;document.body.append(hud,near,dexE);
 {const st=el('style');st.textContent=`#fish330,#dex330,#fishBtn{font-family:Jua,JuaFull,sans-serif;color:#4a3a2c}#fish330 [hidden],#dex330[hidden],#fishBtn[hidden],#fish330[hidden]{display:none!important}body.fish330 #fish330,body.fish330 #fish330 *,body.dex330 #dex330 *{visibility:visible!important}body.fish330 .gs-bubble,body.fish330 #wayBar,body.fish330 #grow270travel,body.fish330 #grow271exit,body.fish330 #grow272bubble,body.fish330 #homePin,body.fish330 #seaRadio,body.fish330 #homeIn{display:none!important}
#fish330 button,#dex330 button{font:19px Jua,JuaFull,sans-serif;color:#4a3a2c;background:#fffaf0;border:1px solid #d8c6a4;border-radius:9px;padding:11px 18px;cursor:pointer}#fish330 button.m,#dex330 button.m{background:#2f8f9a;border-color:#2f8f9a;color:#fff}#fish330 button.big{font-size:26px;padding:17px 40px}
#fishBtn{position:fixed;left:50%;bottom:164px;transform:translateX(-50%);z-index:7;font:19px Jua,JuaFull,sans-serif;padding:11px 20px;border:0;border-radius:10px;background:#2f8f9a;color:#fff;cursor:pointer;box-shadow:0 4px 14px rgba(20,50,60,.35)}
.f3-top{position:fixed;left:0;right:0;top:0;z-index:10030;display:flex;gap:8px;align-items:center;padding:10px 14px;background:linear-gradient(rgba(22,52,64,.50),rgba(22,52,64,0))}.f3-top b{font-weight:400;font-size:23px;color:#fff;text-shadow:0 1px 5px rgba(10,30,40,.7)}.f3-top small{font-size:16px;color:#e6f6f8;margin-right:auto;padding-left:8px;text-shadow:0 1px 4px rgba(10,30,40,.7)}
.f3-bot{position:fixed;left:50%;bottom:30px;transform:translateX(-50%);z-index:10030;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;width:max-content;max-width:94vw}
.f3-msg{position:fixed;left:50%;top:74px;transform:translateX(-50%);z-index:10030;padding:9px 18px;background:rgba(28,62,74,.86);color:#f4fcfd;border-radius:9px;font-size:20px;white-space:nowrap;max-width:94vw;transition:opacity .3s}
.f3-bar{position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:10030;width:min(460px,86vw);text-align:center}.f3-bar span{display:inline-block;margin-bottom:7px;padding:6px 15px;border-radius:9px;background:rgba(28,62,74,.86);color:#fff;font-size:21px}.f3-bar div{height:18px;border-radius:9px;background:rgba(255,250,240,.9);border:1px solid #cdb98f;overflow:hidden}.f3-bar i{display:block;height:100%;width:0;background:#2f8f9a}
.f3-bang{position:fixed;z-index:10031;transform:translate(-50%,-100%);font-size:64px;line-height:1;color:#ff6a3d;-webkit-text-stroke:3px #fff;paint-order:stroke fill;text-shadow:0 3px 10px rgba(80,30,10,.4);pointer-events:none}
.f3-got{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:10032;width:min(560px,94vw);box-sizing:border-box;padding:18px 22px 20px;background:#fffaf0;border:1px solid #d8c6a4;border-radius:12px;box-shadow:0 10px 28px rgba(30,50,60,.30);text-align:center}.f3-got em{font-style:normal;display:inline-block;margin:0 0 6px;padding:4px 12px;border-radius:7px;background:#ef8f5a;color:#fff;font-size:17px}.f3-got em+em{margin-left:6px;background:#c8a02c}.f3-got h3{margin:0;font-weight:400;font-size:27px;line-height:1.35}.f3-got h3 strong{font-weight:400;font-size:38px;color:#2f8f9a;white-space:nowrap}.f3-got p{margin:8px 0 14px;font-size:18px;line-height:1.5;color:#6a5844;word-break:keep-all}.f3-got div{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
#dex330{position:fixed;inset:0;z-index:10060}.f3-in{position:absolute;inset:0;background:#f2ead8;display:flex;flex-direction:column}.f3-dh{display:flex;align-items:center;gap:10px;padding:14px 20px;border-bottom:1px solid #dcc9a2;background:#fff6e4;flex-wrap:wrap}.f3-dh b{font-weight:400;font-size:25px}.f3-dh small{font-size:18px;color:#8a755c;margin-right:auto}.f3-dg{flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:4px;padding:16px 20px;align-content:start}.f3-dg section{padding:10px 8px 14px;text-align:center;border-radius:10px;font-size:19px;line-height:1.3}.f3-dg section.ok{background:#fffaf0}.f3-dg i{display:block;width:150px;height:120px;margin:0 auto 4px;background-repeat:no-repeat}.f3-dg section.no i{filter:brightness(0);opacity:.20}.f3-dg section strong{display:block;font-weight:400;font-size:22px;color:#2f8f9a}.f3-dg section p{margin:6px 0 0;font-size:15px;color:#7a6853;line-height:1.45;word-break:keep-all}.f3-dg section button{margin-top:8px;font-size:16px!important;padding:7px 12px!important}`;document.head.append(st);}
 for(const e of[topE,botE,gotE,dexE])e.addEventListener('pointerdown',e=>e.stopPropagation());
 const say=t=>{msgE.textContent=t;msgE.style.opacity=t?1:0;};
 const cardBg=(i,id,w=150)=>{const k=D?D[id].k:0;Object.assign(i.style,{backgroundImage:`url(${U('cards.webp')})`,backgroundSize:`${w*6}px auto`,backgroundPosition:`-${k%6*w}px -${(k/6|0)*w*.8}px`});};
 function bar(){topE.replaceChildren();const FL=SEAT(O.w.t)?FS:FW,n=FL.filter(k=>S.dex[k]).length;topE.append(el('b','',O.boat?'낚싯배 낚시':SEAT(O.w.t)?'바다 낚시':'낚시'),el('small','',`${{p:'작은 연못',l:'호수',b:homin(O.hx,O.hz)?WN:O.w.big?'넓은 강':'넓은 호수',r:'하천',s:'바닷가',d:O.boat?'먼바다':typeof DOKDO!=='undefined'&&DOKDO.near(O.hx,O.hz)?'독도 바다':'울릉도 바다'}[O.w.t]} · ${{s:'바다 물고기가 살아요',d:'상어나 고래를 만날 수도 있어요',p:'작은 물고기가 살아요',l:'여러 물고기가 살아요',b:'큰 물고기가 살아요',r:'하천 물고기가 살아요'}[O.w.t]}`));btn(topE,`도감 ${n}/${FL.length}`,()=>dex(SEAT(O.w.t)?'sea':'dex'));btn(topE,'그만하기',stop);}
 let bkey='';function buttons(){const s=O.st,k=s+(s==='float'&&O.nib);if(k===bkey)return;bkey=k;botE.replaceChildren();if(s==='idle')btn(botE,'던지기',()=>autoCast(),'m big');else if(s==='float'||s==='bite')btn(botE,'당기기',pull,'m big');}
 // ── 시작과 끝 ──
 let old=null;
 const who=()=>{if(!hero)choose('juso');return hero;};   // 아직 주인공을 안 골랐으면 마지막에 고른 친구로
 function start(at,fix){if(on||!who())return;const inn=typeof MYHOME!=='undefined'&&MYHOME.on||typeof HERO320!=='undefined'&&HERO320.open||typeof VOYAGE!=='undefined'&&VOYAGE.on;if(inn||grow270.active()){toast('지금 타고 있는 것에서 내린 뒤에 낚시할 수 있어요');return;}if(PLAY.on&&PLAY.car){toast('차에서 내린 뒤에 낚시할 수 있어요');return;}
  const p=at||hero.position,s=fix!==undefined?{a:fix,d:0,x:p.x+sin(fix)*1.6,z:p.z+cos(fix)*1.6}:spot(p.x,p.z,at?6:PLAY.on?4.4:7);if(!s){toast('물가에 더 가까이 가 주세요');return;}const w=here(water(s.x,s.z),s);
  near.hidden=true;near.disabled=true;load(SEAT(w.t)).then(()=>{near.disabled=false;begin(p,s,w);},()=>{near.disabled=false;toast('물고기 자료를 받지 못했어요. 잠시 뒤 다시 해 주세요');});}
 // 3.4.0 : 배 갑판에서 — b = {x,y,z,a 바깥쪽 방향,done}
 function boat(b){if(on||!who())return Promise.resolve(false);return load(true).then(()=>{begin(b,{a:b.a,d:0},{...water(b.x+sin(b.a)*4,b.z+cos(b.a)*4),t:'d',k:'d'},b);return on;},()=>{toast('물고기 자료를 받지 못했어요. 잠시 뒤 다시 해 주세요');return false;});}
 function begin(p,s,w,bt){if(on)return;const wasPlay=PLAY.on;old={play:wasPlay,p:hero.position.clone(),ry:hero.rotation.y,hv:hero.visible,ro:hero.rotation.order,cp:camera.position.clone(),ct:controls.target.clone()};if(PLAY.on)playEnd();old.s=hero.scale.x;old.f=follow;old.en=controls.enabled;old.e=EDGE_ON;stopAll();closeInfo();keysOff();controls.enabled=false;follow=false;EDGE_ON=false;if(speed===0)speed=1;
  const d=max(0,s.d-.46),hx=p.x+sin(s.a)*d,hz=p.z+cos(s.a)*d,sc=.1916*LANES.k(p.x,p.z);hero.position.set(hx,0,hz);hero.rotation.set(0,s.a,0);hero.scale.setScalar(sc);hero.visible=true;hero.userData.jump=0;hero.position.y=max(growSocial273.yAt(hx,hz),Number.isFinite(growWaterfront267.walkHeight(hx,hz))?growWaterfront267.walkHeight(hx,hz):-1e9);if(typeof DOKDO!=='undefined'&&DOKDO.at(hx,hz))hero.position.y=DOKDO.dok(hx,hz);if(bt)hero.position.y=bt.y;hero.rotation.order='YXZ';
  O={w,a:s.a,hx,hz,hy:hero.position.y,hd:s.a,s:sc*(HERO320.use?HERO320.HGT:2.79),sp:!HERO320.use,sa:.05,st:'idle',t:0,arm:-1.05,al:-.5,el:.62,bend:.10,sag:.02,L:[],lineTo:null,view:0,face:0,cam:1,boat:bt||null};on=true;TMPhand('');document.body.classList.add('fish330','grow270-travel');hud.hidden=false;gotE.hidden=barE.hidden=bang.hidden=true;
  if(FX())LAKE315.keep={x:hx+sin(s.a)*3.9,z:hz+cos(s.a)*3.9,r:5.4};scene.add(shadowMesh());gear();for(let i=0;i<(w.t==='p'?3:5);i++){const f=newFish();if(f)O.L.push(f);}if(O.sp)growHeroSprite().renderOrder=3;camera2(0,true);bar();bkey='';buttons();rodPose();lap(true);say('물고기 그림자 가까이를 눌러 찌를 던져 보세요');grow270.fx('click');}
 const TMPhand=h=>{if(typeof HERO320!=='undefined'){HERO320.tmp=h===null?null:{hand:h};HERO320.refresh();}};
 function clean(){if(O&&O.got)O.got.drop();for(const m of[rod,line]){if(m){scene.remove(m);m.geometry.dispose();m.material.dispose();}}stars(-1);tilt(0);if(typeof growHeroSprite==='function'&&hero){const s=growHeroSprite();if(s)s.renderOrder=0;}if(bob)bob.drop();rod=line=bob=null;if(SH){SH.count=0;scene.remove(SH);}SP.length=0;}
 function stop(){if(!on)return;on=false;if(FX())LAKE315.keep=null;lap(false);clean();save();hud.hidden=true;document.body.classList.remove('fish330','grow270-travel');TMPhand(null);controls.enabled=old.en;EDGE_ON=old.e;canvas.style.cursor='';const P=hero.position.clone(),h=O.a+PI*.5,bt=O.boat;O=null;hero.scale.setScalar(old.s);hero.rotation.order=old.ro;if(bt){hero.position.copy(old.p);hero.rotation.set(0,old.ry,0);hero.visible=old.hv;camera.position.copy(old.cp);controls.target.copy(old.ct);follow=old.f;btnT=1.5;if(bt.done)bt.done(old.play);return;}hero.position.copy(P);hero.rotation.y=h;follow=true;playStart('walk');btnT=1.5;}
 // ── 던지기 ──
 function autoCast(){const L=O.L.filter(f=>hypot(f.x-O.hx,f.z-O.hz)<7);const f=L.length?pick(L):null;if(f){const a=R(0,6.3);cast(f.x+cos(a)*.9,f.z+sin(a)*.9);}else cast(O.hx+sin(O.a)*3.4,O.hz+cos(O.a)*3.4);}
 function cast(x,z){if(O.st!=='idle')return;let dx=x-O.hx,dz=z-O.hz,d=hypot(dx,dz);const m=min(7.2,max(O.boat?1.9:1.3,d));dx*=m/d;dz*=m/d;let k=1;for(;k>.15&&!inW(O.hx+dx*k,O.hz+dz*k,.3);k-=.05);if(k<=.16){say('물 위를 눌러 주세요');return;}O.bx=O.hx+dx*k;O.bz=O.hz+dz*k;O.ta=atan2(dx,dz);O.st='cast';O.t=0;O.f=null;O.nib=0;say('');buttons();}
 function pull(){if(O.st==='bite'){hook();return;}if(O.st!=='float')return;if(O.f&&O.f.go){const f=O.f;f.go=null;f.flee=2.4;f.h=atan2(f.x-O.bx,f.z-O.bz);say(O.nib?'앗, 조금 빨랐어요! 찌가 쑥 들어갈 때 당겨요':'찌를 걷었어요');}else say('찌를 걷었어요');O.f=null;O.st='back';O.t=0;SO.pull();buttons();}
 function hook(){const f=O.f;bang.hidden=true;O.t=0;S.n++;if(!J[f.id]&&f.cm>=BIGCM){O.st='fight';O.T=4.5+min(150,f.cm)/100*5.5+R(0,3);const p=S.snap>=2||HUGE(f.id)?0:f.id==='halabeoji'?.48:f.id==='sangeo'?.22:f.cm<50?.18:f.cm<75?.27:.36;O.brk=Math.random()<p?R(.40,.94):0;barE.hidden=false;O.txt=0;splash(O.bx,O.bz,2);SO.pull();SO.splash(1);say('');}else{O.st='land';splash(O.bx,O.bz,1.3);SO.pull();SO.splash(.7);}buttons();}
 function lost(){const f=O.f;O.L.splice(O.L.indexOf(f),1);S.snap++;save();O.st='broke';O.t=0;O.lineTo=null;barE.hidden=true;SO.snap();splash(f.x,f.z,2.4);SO.splash(.9);say(`앗, 줄이 툭 터졌어요! ${round(f.cm)}cm쯤 되는 물고기였어요`);O.face=3;buttons();}
 function caught(){const f=O.f,j=J[f.id];O.L.splice(O.L.indexOf(f),1);O.st=O.ev?'done':'show';O.t=0;O.face=1;barE.hidden=true;say('');let fresh=false,rec=false;if(j)S.junk++;else{const d=S.dex[f.id];fresh=!d;rec=!!d&&f.cm>d.max;S.dex[f.id]={n:(d?d.n:0)+1,max:max(f.cm,d?d.max:0)};if(f.cm>=BIGCM)S.snap=0;}save();if(j)SO.junk();else{if(!O.ev)SO.flap();SO.win(f.cm>=BIGCM?2:fresh||rec?1:0);}bar();
  gotE.replaceChildren();gotE.hidden=false;if(fresh)gotE.append(el('em','','처음 만난 물고기!'));if(rec)gotE.append(el('em','','가장 큰 기록!'));if(!j&&f.cm>=60&&!rec&&!HUGE(f.id))gotE.append(el('em','','대물!'));const h=el('h3'),nm=j?j[0]:F[f.id][0];h.append(document.createTextNode(nm+RADIO.josa(nm,'을','를')+(HUGE(f.id)?' 만났어요! ':' 낚았어요! ')));if(!j)h.append(el('strong','',szT(f.cm)));gotE.append(h,el('p','',f.id==='miyeok'?'싱싱한 미역이 걸려 올라왔어요. 미역국 끓여 먹을까요?':j?'물속 쓰레기를 건져서 물이 깨끗해졌어요. 고마워요!':(O.ev==='sangeo'?'너무 무거워서 벌러덩 넘어졌어요! ':O.ev==='gorae'?'홀딱 젖었어요! ':'')+F[f.id][7]));const b=el('div');gotE.append(b);
  const next=()=>{gotE.hidden=true;O.back=1;O.st='idle';O.ev=null;O.t=0;O.face=0;const n=newFish(true);if(n)O.L.push(n);say('');bkey='';buttons();};
  if(O.ev)btn(b,O.ev==='gorae'?'고래야, 잘 가!':'상어야, 잘 가!',next,'m');else if(j)btn(b,f.id==='miyeok'?'잘 말리고 계속하기':'잘 치우고 계속하기',()=>{O.got.drop();O.got=null;next();},'m');else{btn(b,'놓아주기',()=>{O.st='free';O.t=0;gotE.hidden=true;O.face=1;O.next=next;},'m');if(typeof MYHOME!=='undefined'&&!NOTANK(f.id,f.cm))btn(b,'우리 집 어항에 넣기',()=>{if(S.tank.length>=8){say('어항이 꽉 찼어요. 도감의 「어항」 에서 놓아주면 자리가 나요');return;}S.tank.push({id:f.id,cm:f.cm});save();SO.bub();O.got.drop();O.got=null;next();say(S.tank.length===1?'어항에 넣었어요. 우리 집에 「물고기 어항」 을 놓으면 만날 수 있어요':`우리 집 어항에 넣었어요 (${S.tank.length}/8마리)`);});}buttons();}
 // ── 흐름 ──
 function tick(dt){dt=min(.08,max(0,dt));clk+=dt;
  if(!on){if((btnT-=dt)<0){btnT=.4;let s=null;if(hero&&!grow270.active()&&!VOYAGE.on&&!(PLAY.on&&PLAY.car)&&!document.body.classList.contains('grow271-hide')&&!ghost&&(PLAY.on||follow)){s=spot(hero.position.x,hero.position.z,PLAY.on?3.6:5.5);}if(near.hidden===!!s)near.hidden=!s;}return;}
  O.t+=dt;const st=O.st,t=O.t,hs=O.s;
  // 물고기들
  for(let i=O.L.length;i<(O.w.t==='p'?3:5);i++){if((O.nt=(O.nt||0)-dt)<0){O.nt=R(3,7);const f=newFish(true);if(f)O.L.push(f);}break;}
  for(const f of O.L){f.t-=dt;f.al=min(1,f.al+dt*.8);if(f===O.f&&(O.st==='fight'||O.st==='land'||O.st==='whale'))continue;let want=f.h,sp=.32;if(f.flee>0){f.flee-=dt;sp=2.6;}else if(f.go){const dx=O.bx-f.x,dz=O.bz-f.z,d=hypot(dx,dz);want=atan2(dx,dz);sp=d<.30+shLen(f)*.42?0:min(1.3,.35+d*.5);if(!sp&&f===O.f)f.near=1;}else if(f.t<0){f.t=R(1.6,5);f.th=f.h+R(-1.4,1.4);f.vs=Math.random()<.35?0:R(.18,.5);}else{want=f.th===undefined?f.h:f.th;sp=f.vs===undefined?.3:f.vs;}
   f.h+=wrap(want-f.h)*min(1,dt*(f.go?3:1.6));f.sp=lerp(f.sp,sp,min(1,dt*3));const nx=f.x+sin(f.h)*f.sp*dt,nz=f.z+cos(f.h)*f.sp*dt;if(inW(nx,nz,.45)&&hypot(nx-O.hx,nz-O.hz)<10){f.x=nx;f.z=nz;}else{f.th=f.h+PI*R(.7,1.3);f.h+=dt*2.4;f.t=R(1,2.5);}f.ph+=dt*(2.2+f.sp*6);}
  // 단계
  O.lean=0;let bobY=.06,armT=-1.05,elT=.62,bendT=.10,sag=.05,alT=-.45;const by=wyAt(O.bx||O.hx,O.bz||O.hz);
  if(st==='cast'){O.hd+=wrap(O.ta-O.hd)*min(1,dt*9);const u=t/1.15;if(u<.42){const q=sm(0,.42,u);armT=lerp(-1.05,-2.55,q);elT=lerp(.62,2.35,q);bendT=.06;O.arm=armT;O.el=elT;O.lineTo=null;}else{const q=sm(.42,.62,u);O.arm=armT=lerp(-2.55,-1.0,q);O.el=elT=lerp(2.35,.42,q);bendT=.5*sin(min(1,(u-.42)/.3)*PI);const k=max(0,min(1,(u-.50)/.50));if(k>0){if(!O.wh){O.wh=1;SO.whoosh();}v.set(lerp(TIP.x,O.bx,k),lerp(TIP.y,by+.05,k)+sin(k*PI)*1.0,lerp(TIP.z,O.bz,k));O.lineTo=(O.lt||(O.lt=V())).copy(v);}}
   if(u>=1){O.wh=0;O.st='float';O.t=0;splash(O.bx,O.bz,.6);SO.plop();O.wait=R(1.2,3.6);O.life=0;say('찌를 잘 보고 있어요…');buttons();}}
  else if(st==='float'){O.life+=dt;bobY=.05+sin(clk*2.1)*.018;if(!O.f){O.wait-=dt;if(O.wait<0){const L=O.L.filter(f=>!f.flee||f.flee<=0).sort((a,b)=>hypot(a.x-O.bx,a.z-O.bz)-hypot(b.x-O.bx,b.z-O.bz));if(L[0]){O.f=L[0];O.f.go=1;O.f.near=0;O.need=floor(R(0,3.6));O.nx=0;}else O.wait=1;}}
   else if(O.f.near){O.nx-=dt;if(O.nx<=0){if(O.need>0){O.need--;O.nib=1;O.dip=.42;O.nx=R(.75,1.7);SO.nib();rip(O.bx,O.bz,.08,.42,.8,.5);say('까딱까딱… 아직이에요');buttons();}else if(!O.dip||O.dip<=0){O.st='bite';O.t=0;O.win=R(1.25,1.55);say('지금이에요! 당겨요!');bang.hidden=false;splash(O.bx,O.bz,.8);SO.bite();buttons();}}}if(O.dip>0){O.dip-=dt;bobY-=sin(max(0,O.dip)/.42*PI)*.10;}}
  else if(st==='bite'){bobY=-.30+sin(clk*22)*.02;bendT=.42;sag=.01;if(t>O.win){const f=O.f;f.go=null;f.flee=2.6;f.h=atan2(f.x-O.bx,f.z-O.bz);O.f=null;bang.hidden=true;O.st='back';O.t=0;SO.miss();say('앗, 먹이만 먹고 갔어요. 다시 던져 봐요');buttons();}}
  else if(st==='fight'){const u=t/O.T,f=O.f,d0=O.fd0||(O.fd0=hypot(O.bx-O.hx,O.bz-O.hz)),pr=min(1,sm(0,1,u)*.92+sin(t*1.7)*.05*(1-u)),dn=max(1.1,lerp(d0,1.2,max(0,pr))),sw=sin(t*1.15+f.ph)*.42*(1-u*.5),a=O.ta+sw;let k=dn;for(;k>.9&&!inW(O.hx+sin(a)*k,O.hz+cos(a)*k,.25);k-=.2);const nx=O.hx+sin(a)*k,nz=O.hz+cos(a)*k;f.h+=wrap(atan2(nx-f.x,nz-f.z)-f.h)*min(1,dt*5);f.x=lerp(f.x,nx,min(1,dt*3.5));f.z=lerp(f.z,nz,min(1,dt*3.5));f.ph+=dt*15;O.hd+=wrap(O.ta+sw*.55-O.hd)*min(1,dt*3);const str=.5+.5*sin(t*2.3+sin(t*.9)*2);armT=-1.35-.25*str;alT=-1.15-.2*str;elT=.95+.25*str;bendT=.85+.55*str;sag=0;(O.lt||(O.lt=V())).set(f.x,wyAt(f.x,f.z),f.z);O.lineTo=O.lt;O.lean=.12*str;
   if((O.sx=(O.sx||0)-dt)<0){O.sx=R(.22,.55);splash(f.x,f.z,R(.5,1.3));if(Math.random()<.42)SO.splash(R(.28,.55));}if((O.tk=(O.tk||0)-dt)<0){O.tk=.10+.10*(1-str);SO.reel(str);}
   const TXT=['물었어요! 꽉 잡아요!','힘이 정말 세요!','줄이 팽팽해요!','조금씩 끌려와요!','버텨요, 버텨요!','거의 다 왔어요!'],q=min(5,floor(u*6));if(q!==O.txt||!barE.dataset.k){O.txt=q;barE.dataset.k=1;barE.firstChild.textContent=TXT[q];}barE.querySelector('i').style.width=round(max(4,pr*100))+'%';
   if(O.brk&&u>O.brk){O.fd0=0;lost();}else if(u>=1){O.fd0=0;O.bx=f.x;O.bz=f.z;O.st=HUGE(f.id)?'whale':'land';O.ev=null;barE.hidden=true;O.t=0;splash(f.x,f.z,2.2);SO.splash(1.1);}}
  else if(st==='land'){const f=O.f,u=min(1,t/.85);if(!O.got){O.got=fishOf(f.id);O.got.userData.move275=1;scene.add(O.got);O.gx=f.x;O.gz=f.z;}const L=holdLen(f);hands(L,w1);v.set(lerp(O.gx,w1.x,u),lerp(wyAt(O.gx,O.gz),w1.y,u)+sin(u*PI)*.85,lerp(O.gz,w1.z,u));const a=lerp(O.ta,O.hd+PI/2,u);O.got.at(M4.compose(v,Q4.setFromEuler(E4.set(0,a-PI/2,sin(u*PI)*1.0,'YXZ')),v2.set(L,L,L)),clk*24,.35*(J[f.id]?0:1));f.al=0;armT=lerp(-1.6,-1.2,u);elT=1.35;bendT=.3*(1-u);sag=0;(O.lt||(O.lt=V())).copy(v);O.lineTo=O.lt;O.hd+=wrap(O.ta-O.hd)*min(1,dt*5);O.view=sm(.35,1,u);if(u>=1){O.lineTo=null;if(f.id==='sangeo'){O.ev='sangeo';O.st='shark';O.t=0;O.dz=0;SO.flap();say('우와, 상어다! 무, 무거워…!');}else caught();}}
  else if(st==='shark')sharkT(t,dt);else if(st==='whale')whaleT(t,dt);else if(st==='done'){O.view=0;armT=alT=-.55;elT=1.1;}
  else if(st==='show'||st==='free'){const f=O.f,L=holdLen(f);hands(L,w1);armT=alT=-1.02;O.view=1;let y=0,k=1;if(st==='free'){const u=min(1,t/.9);const tx=O.hx+sin(O.a)*1.7,tz=O.hz+cos(O.a)*1.7;w1.lerp(v.set(tx,wyAt(tx,tz),tz),u);y=sin(u*PI)*.8;if(u>=1){splash(tx,tz,1.4);SO.plop(1.1);SO.bub();O.got.drop();O.got=null;const nm=F[f.id][0];O.next();say(`${nm}${RADIO.josa(nm,'이','가')} 신나게 헤엄쳐 갔어요. 잘 가요!`);}}if(O.got)O.got.at(M4.compose(v.set(w1.x,w1.y+y+(st==='show'?abs(sin(clk*2.2))*.03:0),w1.z),Q4.setFromEuler(E4.set(0,O.hd+(st==='free'?t*1.5:0),st==='show'?sin(clk*2.2)*.05:0,'YXZ')),v2.set(L*k,L*k,L*k)),clk*(st==='free'?20:9),J[f.id]?0:.20);}
  else if(st==='back'){const u=min(1,t/.55);O.lineTo=(O.lt||(O.lt=V())).set(lerp(O.bx,TIP.x,u),lerp(by,TIP.y-.4,u)+sin(u*PI)*.5,lerp(O.bz,TIP.z,u));elT=1.0;armT=-1.4;if(u>=1){O.lineTo=null;O.st='idle';O.t=0;buttons();}}
  else if(st==='broke'){elT=1.15;armT=-1.5;alT=-.9;bendT=-.12*Math.exp(-t*3)*cos(t*18);O.arm=lerp(O.arm,armT,min(1,dt*8));if(t>2.6){O.f=null;O.st='idle';O.t=0;O.face=0;const n=newFish(true);if(n)O.L.push(n);say(S.snap>=2?'다음 큰 물고기는 꼭 잡을 수 있을 것 같아요!':'괜찮아요. 다시 던져 봐요');buttons();}}
  if(O.st==='idle'){O.view=max(0,O.view-dt*1.6);O.lineTo=null;}
  const kf=min(1,dt*(st==='fight'?7:9));O.arm=lerp(O.arm,armT,kf);O.al=lerp(O.al,alT,kf);O.el=lerp(O.el,elT,kf);O.bend=lerp(O.bend,bendT,min(1,dt*(st==='broke'?20:8)));O.sag=lerp(O.sag,sag,min(1,dt*6));
  // 찌와 줄
  const fl=O.st==='float'||O.st==='bite';if(fl){O.lineTo=(O.lt||(O.lt=V())).set(O.bx,by+bobY*.7+.08,O.bz);}
  rod.visible=line.visible=!['show','free','shark','done'].includes(O.st)&&!(O.st==='whale'&&O.t>1);rodPose();{const b=O.lineTo||v.set(TIP.x,TIP.y-.55*O.s,TIP.z),s=fl?.29:.20;bob.visible=!['fight','land','show','free','broke','shark','whale','done'].includes(O.st);if(bob.visible)bob.at(M4.compose(v.set(b.x,b.y-(fl?.08:0),b.z),Q4.setFromEuler(E4.set(fl?sin(clk*1.7)*.10:0,0,fl?cos(clk*1.4)*.10:0,'YXZ')),v2.set(s,s,s)),0,0);}
  // 그림자
  let n=0;for(const f of O.L){if(f===O.f&&(O.st==='land'||O.st==='whale'))continue;const L=shLen(f)*(f===O.f&&O.st==='fight'?1.08:1);SH.setMatrixAt(n,M4.compose(v.set(f.x,wyAt(f.x,f.z)+.045,f.z),Q4.setFromEuler(E4.set(0,f.h-PI/2,0,'YXZ')),v2.set(L,1,L)));SH.bd.setXYZ(n,f.ph,.22+min(.3,f.sp*.2),f.al*.66);n++;if(n>=8)break;}SH.count=n;SH.instanceMatrix.needsUpdate=SH.bd.needsUpdate=true;
  {const f=FX();for(let i=SP.length-1;i>=0;i--){const p=SP[i];p.t+=dt;p.vy-=9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<wyAt(p.x,p.z)-.05||p.t>1.6){SP.splice(i,1);continue;}if(f)f.drip(p.x,p.y,p.z,p.s);}}
  // 주인공
  if(O.wet>0){O.wet-=dt;const f=FX();if(f)for(let i=0;i<12;i++){const u=(clk*1.3+i*.37)%1,a=i*2.4;f.drip(O.hx+sin(a)*.15*hs/.535,O.hy+(1-u)*1.05*hs/.535,O.hz+cos(a)*.15*hs/.535,.016);}}
  hero.rotation.y=O.hd;if(O.sp&&['shark','whale','done'].includes(st)){const c0=atan2(camera.position.x-O.hx,camera.position.z-O.hz),q=st==='shark'?(O.up||0):0;growHeroSprite().visible=true;growSpriteTick(dt,false,{rel:O.hd-c0,mv:false,sit:0,arm:q,fine:1});}else if(O.sp){const F2=cos(O.hd-atan2(camera.position.x-O.hx,camera.position.z-O.hz))>0,q=F2?(st==='show'&&t<2.2?sin(min(1,t/.35)*PI/2)*.85*sm(2.2,1.7,t):0):max(0,min(.98,(abs(O.arm)-.55)*.42));O.sa=q>0?(.5-sin(Math.asin(1-2*q)/3))*.36:0;growHeroSprite().visible=true;growSpriteTick(dt,false,{rel:F2?0:PI,mv:false,sit:0,arm:O.sa,fine:1});}
  const c=!O.sp&&HERO320.ready?HERO320.city(hero):null;if(c)c.pose(dt,{s:HERO320.HGT,live:1,face:O.face||(st==='shark'||st==='whale'?3:st==='bite'?3:st==='fight'?(floor(t*.7)%2?3:0):0),ar:O.arm,al:O.al,rx:O.lean||.0001});camera2(dt);
  if(!bang.hidden){v.set(O.bx,by+.52,O.bz).project(camera);bang.style.left=(v.x+1)/2*innerWidth+'px';bang.style.top=(1-v.y)/2*innerHeight+'px';}}
 const holdLen=f=>(J[f.id]?.70:min(f.id==='sangeo'?2.35:2.05,.62+f.cm/100*1.40))*(O.s/.856);
 function hands(L,o){const s=O.s,z=.52+L*.09/s;return o.set(O.hx+sin(O.hd)*z*s,O.hy+((O.sp?.80:.95)-L*.07/s)*s,O.hz+cos(O.hd)*z*s);}
 // 카메라 : 주인공 둘레를 도는 각도·거리·높이로 부드럽게 (앞뒤를 바꿀 때 주인공을 뚫고 지나가지 않음)
 const CM={a:0,r:4,h:3,x:0,y:0,z:0};
 function camera2(dt,sn){const p=innerWidth/innerHeight<1?1.4:1,s=O.s/.856,u=sin(O.a),w=cos(O.a),G={a:O.a+PI+.66,r:4.7*p*s,h:3.45*p*s};w2.set(O.hx+u*2.45-w*.50,O.hy+.06,O.hz+w*2.45+u*.50);
  if(O.st==='fight'&&O.f){G.a=O.a+PI+.80;G.r=4.3*p*s;G.h=2.9*p*s;w2.set(O.hx*.45+O.f.x*.55,O.hy+.45*s,O.hz*.45+O.f.z*.55);}
  if(O.st==='whale'){G.a=O.a+PI+.62;G.r=6.0*p*s;G.h=2.7*p*s;w2.set(O.hx+u*2.0,O.hy+.45,O.hz+w*2.0);}
  if(O.st==='shark'){G.a=O.a+PI*1.5;G.r=4.6*p*s;G.h=1.7*s;w2.set(O.hx-u*.22,O.hy+.42*s,O.hz-w*.22);}
  else if(O.view>.02){G.a=O.a+2*PI+.12;G.r=4.7*p*s;G.h=1.75*s;w2.set(O.hx,O.hy+.60*s,O.hz);}
  if(!sn&&abs(G.a-CM.a)*4+abs(G.r-CM.r)+abs(G.h-CM.h)+abs(w2.x-CM.x)+abs(w2.y-CM.y)+abs(w2.z-CM.z)<.02){camera.position.copy(cp);controls.target.copy(ct);camera.lookAt(ct);camera.updateMatrixWorld(true);return;}   // 다 왔으면 딱 멈춤 (멈춘 화면은 훨씬 가볍게 그려짐)
  const f=sn?1:min(1,dt*2.6),k=sn?1:min(1,dt*2.6);CM.a=sn?G.a:CM.a+(G.a-CM.a)*f;CM.r+=(G.r-CM.r)*f;CM.h+=(G.h-CM.h)*f;CM.x+=(w2.x-CM.x)*k;CM.y+=(w2.y-CM.y)*k;CM.z+=(w2.z-CM.z)*k;ct.set(CM.x,CM.y,CM.z);cp.set(O.hx+sin(CM.a)*CM.r,O.hy+CM.h,O.hz+cos(CM.a)*CM.r);cp.y=max(cp.y,groundAt(cp.x,cp.z)+.5);camera.position.copy(cp);controls.target.copy(ct);camera.lookAt(ct);camera.updateMatrixWorld(true);}
 // ── 3.4.0 : 상어를 들다가 벌러덩 · 고래가 푸우 ──
 function tilt(u){if(!hero)return;const a=u*PI/2;if(O&&O.sp){const s=growHeroSprite();s.material.rotation=a;s.renderOrder=3;}else{hero.rotation.x=-a;if(u===0&&typeof growHeroSprite==='function'){const s=growHeroSprite();if(s){s.material.rotation=0;s.renderOrder=0;}}}hero.position.y=O?O.hy+sin(min(1,abs(u))*PI/2)*.68*O.s:hero.position.y;}
 let STAR=null;function stars(k,x,y,z){if(k<=0){if(STAR){scene.remove(STAR);STAR.geometry.dispose();STAR.material.dispose();STAR=null;}return;}if(!STAR){const h=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.45:1,a=i*PI/5+PI/2;h[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r);}STAR=new T.InstancedMesh(new T.ShapeGeometry(h),new T.MeshBasicMaterial({color:'#ffd23f',side:T.DoubleSide}),5);STAR.frustumCulled=false;STAR.raycast=()=>{};STAR.instanceMatrix.setUsage(T.DynamicDrawUsage);STAR.userData.move275=1;scene.add(STAR);}
  for(let i=0;i<5;i++){const a=clk*3.0+i/5*2*PI,s=.052*O.s/.535*min(1,k);STAR.setMatrixAt(i,M4.compose(v.set(x+sin(a)*.19,y+sin(a*2)*.02,z+cos(a)*.19),Q4.copy(camera.quaternion),v2.set(s,s,s)));}STAR.instanceMatrix.needsUpdate=true;}
 function sharkT(t,dt){const f=O.f,L=holdLen(f),s=O.s,u0=sin(O.hd),w0=cos(O.hd),rx=-w0,rz=u0;O.hd+=wrap(O.a-O.hd)*min(1,dt*5);O.view=0;hands(L,w1);w1.y+=s*.34;
  // 옆에서 보면 : 1.9초까지 낑낑 → 벌러덩 → 누워 있는 동안 상어가 파닥파닥 → 바다로 폴짝 → 일어남
  const F0=1.9,F1=2.35,Z0=5.0,Z1=5.8,UP=6.7;let k=0;if(t<F0){k=sin(t*5.2)*.10*min(1,t/F0)+max(0,t-F0+.5)*.10;O.up=.2;}else if(t<F1){const q=(t-F0)/(F1-F0);k=.05+q*q*.95;O.up=.2*(1-q);}else if(t<Z1){k=1+.04*sin((t-F1)*14)*Math.exp(-(t-F1)*5);O.up=0;}else{k=max(0,1-sm(Z1,UP,t));O.up=0;}tilt(k);
  if(t>=F1&&O.dz<1){O.dz=1;SO.thud();say('어이쿠! 벌러덩!');O.flp=.35;}
  const hs2=1.85*s,hx=O.hx-u0*hs2,hz=O.hz-w0*hs2;stars(t>F1&&t<Z1?min(1,(t-F1)*4,(Z1-t)*4):0,hx,O.hy+1.40*s,hz);
  // 상어 : 든 자리 w1 → 옆 땅 g → 바다
  const g=w2.set(O.hx-u0*.12+rx*.62,O.hy+.09*L,O.hz-w0*.12+rz*.62);let yaw=O.hd+PI/2,rl=0,ph=clk*9,am=.16;if(t<F0){v.copy(w1);v.y+=abs(sin(t*5.2))*.03;rl=sin(t*5.2)*.10;am=.24;ph=clk*13;}
  else if(t<F1+.12){const q=min(1,(t-F0)/(F1+.12-F0));v.lerpVectors(w1,g,q);v.y+=sin(q*PI)*.30;rl=q*.5;am=.3;ph=clk*20;yaw=O.hd+PI/2+q*1.1;}
  else if(t<Z0){const h=(t-F1)*2.6,q=abs(sin(h*PI/2*1.6));v.copy(g);v.y+=q*.16;rl=.5+sin(h*5)*.32;am=.34;ph=clk*24;yaw=O.hd+PI/2+1.1+sin(h*2.1)*.25;if((O.flp-=dt)<0){O.flp=.62;SO.flap();}}
  else{const q=min(1,(t-Z0)/(Z1-Z0)),d=O.boat?2.6:2.2,tx=O.hx+u0*d,tz=O.hz+w0*d;v.lerpVectors(g,v2.set(tx,wyAt(tx,tz)-.1,tz),q);v.y+=sin(q*PI)*1.0;yaw=O.hd+PI/2+1.1+wrap(-PI/2-1.1)*q-0;rl=.5*(1-q)+0;am=.3;ph=clk*22;if(q>=1&&O.got){splash(tx,tz,2.6);SO.splash(1.1);O.got.drop();O.got=null;say('상어가 바다로 폴짝 돌아갔어요');}}
  if(O.got)O.got.at(M4.compose(v,Q4.setFromEuler(E4.set(rl*1.1,yaw-PI/2-0,t>=Z0?.5-(t-Z0)*1.4:0,'YXZ')),v2.set(L,L,L)),ph,am);
  if(t>UP+.25){tilt(0);O.up=0;stars(0);caught();}}
 function whaleT(t,dt){const f=O.f,u0=sin(O.ta),w0=cos(O.ta),L=4.3*O.s/.535,wy=wyAt(O.hx+u0*3,O.hz+w0*3);O.hd+=wrap(O.ta-O.hd)*min(1,dt*4);
  if(!O.got){O.got=fishOf('gorae');O.got.userData.move275=1;scene.add(O.got);let d=O.boat?3.5:3.3;while(d>2.4&&!inW(O.hx+u0*d,O.hz+w0*d,1))d-=.2;{const sx=-w0,sz=u0;let q=1.7;while(q>0&&!inW(O.hx+u0*d+sx*q,O.hz+w0*d+sz*q,1))q-=.2;O.gx=O.hx+u0*d+sx*q;O.gz=O.hz+w0*d+sz*q;}f.al=0;O.spt=0;O.lineTo=null;SO.whale();say('어, 어…? 엄청 큰 게 올라와요!');splash(O.gx,O.gz,3);}
  // 옆모습으로 떠올라 숨을 뿜고, 고개를 숙여 돌아감
  const up=sm(0,1.1,t)-sm(4.1,5.6,t),y=wy-1.0*L*.28+up*L*.30+sin(t*1.6)*.03,yaw=O.ta+PI/2+.35,pt=.16*sm(0,1,t)-.55*sm(3.9,5.4,t),fw=sm(3.9,5.6,t)*L*.35,cx0=O.gx+sin(yaw)*fw,cz0=O.gz+cos(yaw)*fw;
  O.got.at(M4.compose(v.set(cx0,y,cz0),Q4.setFromEuler(E4.set(0,yaw-PI/2,pt,'YXZ')),v2.set(L,L,L)),clk*2.4,.10);
  if(t<1.3||t>4){if((O.sx=(O.sx||0)-dt)<0){O.sx=.22;const k=R(-.4,.4)*L;splash(O.gx+sin(yaw)*k,O.gz+cos(yaw)*k,1.1);}}
  // 푸우우 : 코에서 주인공 쪽으로 뿜음
  if(t>1.25&&t<3.4){const bx=cx0+sin(yaw)*L*.24,bz=cz0+cos(yaw)*L*.24,by=y+L*.16,T0=1.05;for(let i=0;i<7&&SP.length<300;i++){const m=Math.random()<.62,tx=m?O.hx+R(-.35,.35):bx+R(-.7,.7),tz=m?O.hz+R(-.35,.35):bz+R(-.7,.7),ty=m?O.hy+.2:wy,q=T0*R(.92,1.08);SP.push({x:bx,y:by,z:bz,vx:(tx-bx)/q,vz:(tz-bz)/q,vy:(ty-by+4.5*q*q)/q,t:0,s:R(.016,.042)});}if(!O.spt){O.spt=1;say('푸우우우우—!');}}
  if(t>2.3&&O.spt===1){O.spt=2;O.wet=9;SO.splash(1.1);O.face=3;}
  if(t>4&&O.spt===2){O.spt=3;say('고래가 인사하고 바다로 돌아가요');}
  if(t>5.7){O.got.drop();O.got=null;splash(cx0,cz0,3.4);SO.splash(1.2);O.ev='gorae';caught();}}
 // ── 손 ──
 const RC=new T.Raycaster(),PL=new T.Plane(V(0,1,0),0),stp=e=>{e.stopImmediatePropagation();e.cancelable&&e.preventDefault();};
 canvas.addEventListener('pointerdown',e=>{if(!on)return;stp(e);if(O.st==='idle'&&O.view<.4){RC.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);PL.constant=-wyAt(O.hx+sin(O.a)*3,O.hz+cos(O.a)*3);if(RC.ray.intersectPlane(PL,v)&&hypot(v.x-O.hx,v.z-O.hz)<40)cast(v.x,v.z);else say('물 위를 눌러 주세요');}else if(O.st==='float'||O.st==='bite')pull();},{capture:true});
 canvas.addEventListener('click',e=>{if(on)stp(e);},{capture:true});canvas.addEventListener('wheel',e=>{if(on)stp(e);},{capture:true,passive:false});
 addEventListener('keydown',e=>{if(!dexE.hidden){if(e.code==='Escape'){stp(e);dexOff();}return;}if(!on)return;if(['Space','Enter','KeyE'].includes(e.code)){stp(e);if(e.repeat)return;if(O.st==='idle')autoCast();else if(O.st==='float'||O.st==='bite')pull();else if(O.st==='show')gotE.querySelector('button').click();}else if(e.code==='Escape'){stp(e);stop();}else if(/^(Key|Arrow)/.test(e.code))stp(e);},{capture:true});
 {const a=grow270.active;grow270.active=()=>a()||on;}
 // ── 도감 · 어항 ──
 function dex(tab){SO.page();load().then(()=>{dexE.hidden=false;document.body.classList.add('dex330');draw(tab||(SEAM&&FS.some(k=>S.dex[k])?'sea':'dex'));},()=>toast('물고기 자료를 받지 못했어요'));}
 const dexOff=()=>{dexE.hidden=true;document.body.classList.remove('dex330');};
 function draw(tab){const box=el('div','f3-in');dexE.replaceChildren(box);const h=el('div','f3-dh'),g=el('div','f3-dg'),bk=tab!=='tank',FL=tab==='sea'?FS:FW,n=FL.filter(k=>S.dex[k]).length;h.append(el('b','',bk?'물고기 도감':'우리 집 어항'),el('small','',bk?`${FL.length}가지 가운데 ${n}가지를 만났어요`:`${S.tank.length}/8마리`));btn(h,'민물',()=>draw('dex'),tab==='dex'?'m':'');btn(h,'바다',()=>draw('sea'),tab==='sea'?'m':'');btn(h,'어항',()=>draw('tank'),tab==='tank'?'m':'');btn(h,'닫기',dexOff);box.append(h,g);
  if(bk)for(const id of FL){const f=F[id],d=S.dex[id],s=el('section',d?'ok':'no'),i=el('i');cardBg(i,id);s.append(i,document.createTextNode(d?f[0]:'아직 못 만났어요'));if(d)s.append(el('strong','',szT(d.max)));const mo=f[3].length===12?'일 년 내내':`${f[3][0]}월~${f[3][f[3].length-1]}월`;s.append(el('p','',`${(f[2]==='sd'?['바다 어디서나']:[...f[2]].map(c=>WHERE[c])).join(', ')} · ${mo} · ${HOUR[f[4]]}${f[6]>=2?' · 비 오는 날 잘 잡혀요':''}`));if(d)s.append(el('p','',`${d.n}마리 만남 · ${f[7]}`));g.append(s);}
  else{if(!S.tank.length)g.append(el('p','','아직 물고기가 없어요. 낚은 물고기를 「우리 집 어항에 넣기」 로 데려오고, 우리 집에 「물고기 어항」 을 놓으면 헤엄치는 모습을 볼 수 있어요.'));S.tank.forEach((q,k)=>{const s=el('section','ok'),i=el('i');cardBg(i,q.id);s.append(i,document.createTextNode(F[q.id][0]),el('strong','',q.cm.toFixed(1)+'cm'));btn(s,'놓아주기',()=>{S.tank.splice(k,1);save();SO.bub();draw('tank');});g.append(s);});}}
 // ── 바로 가기 : 가까운 넓은 물가 ──
 function go(sea){if(PLAY.on&&PLAY.car)playEnd();const DK=sea&&SHIP.dock;const c=hero?hero.position:controls.target;let b=null;const C=[],B2=FX()?LAKE315.boats():[];for(let x=-HX+14;x<HX-14;x+=5)for(let z=-HZ+14;z<HZ-14;z+=5){if(!wet(x,z)||isSea(x,z)!==!!sea)continue;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){if(wet(x+u*5,z+v*5))continue;let d=.5;for(;d<5&&wet(x+u*d,z+v*d);d+=.4);const px=x+u*(d+.7),pz=z+v*(d+.7),k=key(...cellOf(px,pz));if(occ.has(k)||roads.has(k)||occ.has(key(...cellOf(px+u*2,pz+v*2)))||wet(px,pz))continue;let o=0;for(let e=1;e<=12;e++)if(wet(px-u*e*1.5,pz-v*e*1.5))o++;if(o<3)continue;const s=hypot(px-c.x,pz-c.z)*.5-o*14-(homin(px,pz)?600:0)+B2.reduce((m,b)=>max(m,(15-hypot(b.hx-px,b.hz-pz))*12),0)-(abs(groundAt(px,pz)-groundAt(x,z))<.8?20:0)+(sea&&groundAt(px,pz)-groundAt(x,z)>1.4?200:0)+(DK?max(0,60-hypot(px-DK.q[0],pz-DK.q[1])):0);C.push({s,x:px,z:pz});}}
  C.sort((p,q)=>p.s-q.s);for(const p of C.slice(0,40)){const q=spot(p.x,p.z,6);if(q&&(sea?'sd':'lb').includes(here(water(q.x,q.z),q).t)){b=p;break;}}b=b||C[0];
  if(!b&&!sea&&SEAM)return go(true);if(!b&&sea){toast('바닷가에서 낚시할 자리를 못 찾았어요');return;}if(!b){toast('낚시할 물이 없어요. 「도로」 옆 물 도구로 호수를 만들어 보세요');return;}start(V(b.x,0,b.z));}
 return{start,boat,stop,go,tick,has,isS,dex,load,fishOf,water,spot,F,J,get on(){return on;},get S(){return S;},get D(){return D;},get tank(){return S.tank;},_:{O:()=>O,cast,pull,hook,roll,pool,sizeOf,SO,force:(id,cm)=>{for(const f of O.L){f.id=id;f.cm=cm;}}}};
})();
