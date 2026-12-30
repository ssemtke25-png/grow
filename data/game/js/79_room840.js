// ════════════════════════════════════════════════════════════════
// 79. 새 건물 안 (8.4.0, 8.5.0 관공서, 8.6.0 병원 · 학교 · 영화관, 8.8.0 한옥 일곱 곳 · 3층 백화점) — 관장님이 지피티로 만드신 방을 통째로 가볍게 구워서 씀
//   · 방 하나 = 모형 한 덩어리(room/이름.bin) + 그림 한 장(.jpg) + 앞벽 벽지(_w.jpg). 만드는 도구 : /home/claude/rooms/room.py
//   · 앉기, 계산, 고르기는 예전 가구를 안 보이게(hid:2) 같은 자리에 놓아 그대로 씀. 방을 못 받으면 그 가구가 보임
//   · 앞쪽 벽은 돌려 볼 때 저절로 사라지도록 벽마다 따로 붙임
// ════════════════════════════════════════════════════════════════
const ROOM840=typeof INSIDE380==='undefined'?null:(()=>{
 const A=MYHOME.API,T=THREE,PI=Math.PI,{Plan,F,KIND}=INSIDE380,DIR='data/game/room/',U=f=>`${DIR}${f}?v=${GAME_V}`,got=new Map();
 // 받아 둔 방은 넷까지만 기억 (휴대폰 메모리)
 function load(k){if(got.has(k))return got.get(k);const im=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=U(f);});
  const p=Promise.all([fetch(U(k+'.bin')).then(r=>{if(!r.ok)throw k;return r.arrayBuffer();}),im(k+'.jpg'),im(k+'_w.jpg')]).then(([b,j,w])=>{const h=new Uint32Array(b,0,6),n=h[0],P=new Int16Array(b,24,n*3);let o=24+n*6;o+=(4-o%4)%4;const uv=new Uint16Array(b,o,n*2),I=new Uint32Array(b,o+n*4),pos=new Float32Array(n*3);for(let i=0;i<n*3;i++)pos[i]=P[i]/2000;return{n:[h[1],h[2],h[3],h[4]],pos,uv,I,j,w};});
  p.catch(()=>got.delete(k));got.set(k,p);while(got.size>4)got.delete(got.keys().next().value);return p;}
 const tex=(i,rep)=>{const t=new T.Texture(i);if(T.sRGBEncoding&&renderer.outputEncoding===T.sRGBEncoding)t.encoding=T.sRGBEncoding;t.anisotropy=4;if(rep)t.wrapS=T.RepeatWrapping;t.needsUpdate=true;return t;};
 const TX=[];
 function put(k,D,E,Q,dy=0,more=0){const wm=Q.t;const{O,GW,p}=E,t=tex(D.j),mat=A.plain({map:t}),G=[],{W,D:DD}=p.t;let s=0;if(!more)for(const x of TX.splice(0))x.dispose();TX.push(t);
  D.n.forEach((c,g)=>{if(!c)return;const I=D.I.subarray(s,s+c),q=new T.BufferGeometry(),m=new Map(),ix=new Uint32Array(c),ps=[],us=[];s+=c;
   for(let i=0;i<c;i++){const v=I[i];let n=m.get(v);if(n===undefined){n=m.size;m.set(v,n);let x=D.pos[v*3],y=D.pos[v*3+1],z=D.pos[v*3+2];if(g===1)z+=DD/2;else if(g===2){const a=x+W/2;x=-z;z=a;}else if(g===3){const a=W/2-x;x=z;z=a;}ps.push(x,y+dy,z);us.push(D.uv[v*2]/65535,D.uv[v*2+1]/65535);}ix[i]=n;}
   q.setAttribute('position',new T.Float32BufferAttribute(ps,3));q.setAttribute('uv',new T.Float32BufferAttribute(us,2));{const nn=new Float32Array(ps.length);for(let i=1;i<nn.length;i+=3)nn[i]=1;q.setAttribute('normal',new T.BufferAttribute(nn,3));}q.setIndex(new T.BufferAttribute(ix,1));const h=new T.Mesh(q,mat);h.raycast=()=>{};h.matrixAutoUpdate=false;h.userData.room840=1;(g?GW[' blr'[g]]:O.root).add(h);G.push(h);});
  if(p.t.out){GW.b.position.set(0,0,-DD/2);GW.l.position.set(-W/2,0,0);GW.l.rotation.y=PI/2;GW.r.position.set(W/2,0,0);GW.r.rotation.y=-PI/2;}
  if(more)return;
  // 벽 두께와 윗테는 벽지와 같은 빛깔로
  const cm=A.plain({color:Q.c});for(const w of'blrf')for(const c of GW[w].children)if(c.isMesh&&!c.userData.room840&&(c===GW[w].children[0]||c.position.y>2.7||c.position.y<.12&&c.position.y>.05))c.material=cm;for(const c of O.root.children)if(c.isMesh&&Math.abs(c.position.y+.16)<.001)c.material=cm;
  // 앞벽 : 같은 벽지로 (문 자리는 비움)
  const w=tex(D.w,1);TX.push(w);const wt=A.plain({map:w}),dr=-p.t.door,add=(a,b)=>{if(b-a<.05)return;const g=new T.PlaneGeometry(b-a,2.7),u=g.attributes.uv;for(let i=0;i<4;i++)u.setX(i,(u.getX(i)*(b-a)+a)/wm);const m=new T.Mesh(g,wt);m.position.set((a+b)/2,1.35,.05);m.raycast=()=>{};GW.f.add(m);};add(-W/2,dr-.60);add(dr+.60,W/2);
  // 번호판은 새 벽 앞으로
  for(const c of GW.b.children)if(c.isMesh&&Math.abs(c.position.z-.03)<.001&&c.position.y>2){c.position.z=.25;const g=G.find(h=>h.parent===GW.b);if(!g)continue;
   // 벽등이나 간판에 가리지 않는 빈자리로
   const P=g.geometry.attributes.position.array,I=g.geometry.index.array,B=[];for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,d=I[i+2]*3;if(Math.max(P[a+2],P[b+2],P[d+2])<.16)continue;B.push([Math.min(P[a],P[b],P[d]),Math.max(P[a],P[b],P[d]),Math.min(P[a+1],P[b+1],P[d+1]),Math.max(P[a+1],P[b+1],P[d+1])]);}
   let best=null,bv=1e9;for(const y of[2.24,2.1,1.95,1.75])for(let u=W/2-.45;u>-W/2+.4;u-=.1){let n=0;for(const q of B)if(q[1]>u-.36&&q[0]<u+.36&&q[3]>y-.36&&q[2]<y+.4)n++;const v=n*10+(W/2-u)*.2+(2.24-y)*2;if(v<bv){bv=v;best=[u,y];}}if(X[k]&&X[k].np)best=X[k].np;c.position.x=best[0];c.position.y=best[1];}}
 // 방 틀에 씌움 : 가구는 안 보이게 두고, 다 받으면 새 방을 놓음
 function skin(k,p,q){const its=p.it.slice();for(const i of its)i.hid=2;p.t.win={};p.room840=k;load(k).catch(()=>{});
  p.build=(X,E)=>{const root=E.O.root;load(k).then(D=>{const o=A.O();if(!MYHOME.on||!o||o.root!==root)return;put(k,D,E,q);A.key();},()=>{for(const i of its)delete i.hid;A.furn();});};return p;}
 // 가구 자리 자료(ROOM841)대로 놓고, 방마다 일하는 자리와 기다리는 자리만 따로
 //  po 일하는 자리 · sp 물건 고르는 자리 · e 나머지(파는 것 · 인사말)
 const X={
  cafe:{po:[[.9,-1.62,PI]],sp:[[2.1,.55],[3.3,.55]],crowd:5,e:{hi:'초록 카페예요. 커피 향이 가득해요. 먹고 싶은 것을 골라 보세요',eat:'cafe',pay:1}},
  bakery:{po:[[0,-1.75,PI],[-2.1,-2.6,PI]],sp:[[.15,1.75],[3.1,.0],[-.4,1.75]],crowd:4,e:{hi:'갓 구운 빵 냄새가 나요. 바구니에 담아 볼까요?',cart:1,pay:1}},
  library:{po:[[3.5,-1.4,0]],sp:[[-2.2,-2.9],[.0,-2.9],[-3.7,.7]],crowd:5,e:{hi:'도서관이에요. 책을 골라 읽어 봐요',job:'책을 정리하고 재미있는 책을 골라 드려요.'}},
  fire:{po:[[-2.6,-2.2,0],[-3.0,1.2,PI/2]],sp:[[2.6,1.0,-PI/2]],crowd:1,e:{hi:'소방서예요! 커다란 소방차를 봐요',job:'불을 끄고 다친 사람을 도와요. 119에 도로명주소를 말하면 바로 달려가요!'}},
  flower:{po:[[1.15,-1.7,0]],sp:[[1.1,.55],[-1.2,-1.7],[-2.5,-.9,-PI/2]],crowd:2,e:{hi:'꽃향기가 가득해요',cart:1,pay:1}},
  hair:{po:[[-1.75,-1.5,PI*.9],[.85,-1.5,PI*.9],[3.4,-1.5,PI*.9]],sp:[[-2.6,.6,PI/2]],crowd:2,e:{hi:'미용실이에요. 머리를 예쁘게 해 볼까요?',pay:0}},
  rest:{po:[[-1.0,-1.65,PI],[1.0,-1.65,PI]],sp:[[-.4,3.1]],crowd:5,e:{hi:'보글보글, 맛있는 냄새가 나요',eat:'korean',pay:1}},
  pharm:{po:[[0,-1.6,0]],sp:[[-.2,2.2],[1.4,.7]],crowd:2,e:{hi:'약국이에요. 어디가 아픈가요?',pay:1,cart:1}},
  book:{po:[],sp:[[1.3,.5],[-2.9,-2.0],[2.9,-2.0]],crowd:3,e:{hi:'조용조용, 책이 가득해요',cart:1,pay:1}},
  conv:{po:[],sp:[[-2.3,-1.6],[.8,-1.6],[1.3,.6],[2.9,-.5,PI/2]],crowd:3,e:{hi:'어서 오세요! 카트를 밀고 물건을 골라 보세요',cart:1,pay:1}},
  candy:{po:[[0,-.95,0]],sp:[[-2.4,-2.0],[1.5,.4],[2.9,-.6,PI/2]],crowd:3,e:{hi:'달콤한 냄새! 커다란 솜사탕 좀 봐요',eat:'candy',pay:1}},
  police:{po:[[-3.5,-2.4,0],[3.4,-2.4,0]],sp:[[.15,3.2],[-.5,-2.5]],crowd:1,e:{hi:'경찰서예요. 우리 동네 안전 지도가 있어요!',job:'동네를 돌며 안전을 지켜요. 신고할 때 건물번호를 말해 주면 금방 찾아가요.'}},
  post:{po:[[.4,-2.2,PI],[3.2,-1.2,-PI/2]],sp:[[.15,3.0],[-1.6,-2.2]],crowd:3,e:{hi:'우체국이에요. 편지를 보내 볼까요?',job:'편지와 소포를 주소대로 척척 보내요. 도로명주소가 있으면 금방 찾아가요!',gifts:['gd_letter','gd_parcel']}},
  market:{po:[[-2.9,-3.4,0],[1.3,-3.4,0],[5.6,1.5,-PI/2]],sp:[[-5,-2.7],[-.9,-2.7],[3.4,-2.7],[5.2,-.6,PI/2],[-3.2,.7],[3.2,.7]],crowd:8,e:{hi:'북적북적 전통시장이에요!',cart:1,pay:1,eat:'snackbar'}},
  bank:{po:[[-2.7,-2.75,0],[2.7,-2.75,0]],sp:[[-3.05,-.55,PI],[3.05,-.55,PI],[0,-1.75]],crowd:3,e:{hi:'은행이에요. 커다란 금고 좀 봐요!',job:'소중한 돈을 안전하게 지켜요.',gifts:['gd_pig']}},
  welfare:{po:[[-2.9,-3.35,0],[2.9,-3.35,0]],sp:[[-3.05,-1.1,PI],[3.05,-1.1,PI],[0,-.9]],crowd:5,e:{hi:'행정복지센터예요. 무엇이든 물어보세요!',job:'주민이 필요한 서류와 도움을 챙겨 드려요.'}},
  addr:{np:[-1.32,1.3],po:[[-2.4,-2.85,0]],sp:[[-3.15,-1.1,PI],[1.0,-.75,-PI/2],[2.2,.75,PI]],crowd:3,e:{hi:'도로명주소 안내소예요. 배달을 도와주면 선물이 있어요!',job:'길마다 이름을, 건물마다 번호를 붙여요. 20미터마다 번호를 매기고, 왼쪽은 홀수 오른쪽은 짝수예요.',gifts:['gd_road','gd_num']}},
  council:{po:[[-1.35,-3.6,0]],sp:[[0,-1.6],[0,.6]],crowd:4,e:{hi:'도의회 회의실이에요. 자리에 앉아 회의해 볼까요?',job:'주민의 이야기를 모아서 함께 정해요.'}},
  social:{po:[[-2.6,-2.6,0]],sp:[[3.9,-1.85,PI/2],[-3.75,-.3],[1.6,-3.0]],crowd:6,e:{hi:'사회복지관이에요. 둥근 탁자에서 함께 만들어 봐요',job:'누구나 와서 쉬고 배우도록 돌봐요.'}},
  school:{po:[[-.7,-3.0,0]],sp:[[2.6,-2.6,PI]],crowd:8,seat:2,who:r=>r.age>=7&&r.age<19,e:{hi:'교실이에요. 자리에 앉아 수업을 들어 볼까요?',job:'아이들과 함께 배우고 놀아요.'}},
  clinic:{po:[[-3.0,-2.5,0],[4.55,-1.15,-PI/2]],sp:[[2.2,-2.1,PI],[-1.15,-1.1,PI]],crowd:3,seat:1,e:{hi:'보건소예요. 기린 옆에 서서 키를 재 볼까요?',job:'아픈 곳을 살펴보고 건강을 지켜 드려요.'}},
  kinder:{po:[[.9,-.9,0],[-4.2,-1.6,PI/2]],sp:[[3.25,.1,PI],[.2,-2.6],[4.1,1.7,PI/2],[-.4,.7]],crowd:7,seat:1,who:r=>r.age>=5&&r.age<9,e:{hi:'유치원이에요! 성에 올라가 미끄럼틀을 타 볼까요?',job:'아이들과 노래하고 그림도 그려요.'}},
  hosp:{po:[[-3.0,-1.5,-PI/2],[1.25,-1.6,-PI/2],[4.9,-.4,0]],sp:[[-.9,-.1,PI],[3.0,-.9]],crowd:4,seat:1,e:{hi:'종합병원이에요. 침대에 누워 볼 수 있어요',job:'아픈 사람이 푹 쉬고 낫도록 돌봐요.'}},
  cinema:{po:[[4.6,2.0,-PI/2]],sp:[[4.4,2.9,PI/2],[-4.7,-1.4,-PI/2]],crowd:9,seat:2,e:{hi:'영화관이에요! 팝콘을 들고 자리에 앉아 보세요'}},
  hall:{po:[[5.9,-.6,-PI/2]],sp:[[0,-.4,PI]],crowd:14,seat:2,e:{hi:'공연장이에요. 무대에 올라가 연주해 볼까요?',job:'멋진 음악회를 준비해요.'}},
  factory:{po:[[-1.9,-.15,PI],[1.5,-.15,PI],[4.6,2.85,PI],[-2.4,-3.3,PI/2]],sp:[[0,.9,PI]],crowd:0,e:{hi:'사과 가공 공장이에요. 벨트 위로 사과가 줄줄이 지나가요!',job:'사과를 씻고 골라서 상자에 예쁘게 담아요.'}},
  tv:{po:[[-2.7,1.25,PI],[2.7,1.25,PI],[4.9,1.7,PI/2]],sp:[[0,1.3,PI]],crowd:1,e:{hi:'방송국이에요. 뉴스를 진행해 볼까요?',job:'동네 소식을 텔레비전으로 알려 드려요.'}},
  hotel:{po:[[.15,2.2,0]],sp:[[-1.6,1.2],[1.8,.9],[5.6,1.9,PI/2]],crowd:4,seat:1,e:{}},
  tea:{po:[[1.35,1.5,PI/2]],sp:[[4.1,-1.45,PI],[0,-2.0,PI]],crowd:4,seat:1,e:{hi:'은은한 차 향기가 나는 찻집이에요',eat:'tea',pay:1,job:'찻잎을 우려 따뜻한 차를 내어 드려요.'}},
  hrest:{po:[[-2.5,-1.7,PI]],sp:[[2.4,-2.1,PI]],crowd:5,seat:1,e:{hi:'가마솥에 밥 짓는 냄새가 나요',eat:'korean',pay:1,job:'가마솥에 밥을 짓고 나물을 무쳐요.'}},
  inn:{po:[[1.35,1.2,-PI/2]],sp:[[-1.0,-1.9,PI],[-4.3,1.2]],crowd:1,seat:1,e:{hi:'한옥 숙소예요. 포근한 요에 누워 봐도 돼요',job:'방을 따뜻하게 데우고 이불을 펴 드려요.'}},
  dress:{po:[[-3.4,-1.3,PI/2]],sp:[[-.9,-1.6,PI],[1.1,-1.6,PI],[-1.0,.3,-PI/2],[1.0,.3,PI/2]],crowd:3,seat:1,e:{hi:'고운 한복이 가득해요. 갈아입어 볼까요?',job:'손님께 어울리는 한복을 골라 드려요.',cart:1,pay:1}},
  clay:{po:[[-3.0,.9,PI*.75],[-1.5,-1.7,-PI/2]],sp:[[2.2,1.0,PI],[2.4,-1.7,PI]],crowd:2,e:{hi:'도자기 공방이에요. 물레를 돌려 봐요!',job:'흙을 빚어 그릇을 구워요.',pay:1,gifts:['gd_celadon']}},
  seowon:{po:[[-2.1,-2.3,0]],sp:[[3.7,-2.5,PI],[-3.7,-2.5,PI]],crowd:6,seat:2,who:r=>r.age>=6&&r.age<20,e:{hi:'옛날 학교, 서원이에요. 방석에 앉아 보세요',job:'옛 글을 함께 읽어요.'}},
  hhome:{po:[],sp:[[.4,.3,0],[-1.2,-1.2,0],[1.2,2.4,0]],crowd:0,e:{hi:'한옥에 놀러 왔어요. 안방과 마루를 구경해 보세요'}},
  toy:{po:[],sp:[[-2.9,-2.0],[2.9,-2.0],[0,-1.3],[1.4,.6]],crowd:3,e:{hi:'커다란 곰이 반겨 줘요. 장난감을 골라 볼까요?',cart:1,pay:1}},
  cloth:{po:[],sp:[[-3.1,-1.9],[3.1,-1.9],[1.5,1.6],[-3.5,-1.0,-PI/2]],crowd:3,e:{hi:'예쁜 옷이 가득해요',pay:1}}};
 // 새 방에서만 하는 일 : 이 닦아 주기, 성 미끄럼틀, 공 놀이통 (가구 자료에 자리만 더함)
 const{noise,jing,say}=INSIDE380,HE=A.HE,lp=(P,u)=>{let i=1;while(i<P.length-1&&P[i][0]<u)i++;const a=P[i-1],b=P[i],k=Math.max(0,Math.min(1,(u-a[0])/(b[0]-a[0])));return[1,2,3,4].map(j=>a[j]+(b[j]-a[j])*k);};
 function own(){const I=A.D().i,g=I.ballx;if(!g||I.r_slide)return;const t=(id,n,b)=>I[id]={...g,n,b,w:(b[3]-b[0])*2,d:(b[5]-b[2])*2,act:undefined};t('r_tooth','웃는 치아',[-.9,0,-.7,.9,1.7,.7]);t('r_slide','성 미끄럼틀',[-1.2,0,-1.3,1.2,1.9,1.4]);t('r_ball','공 놀이통',[-1,0,-1,1,.6,1]);
  t('r_stage','공연 무대',[-5,0,-1.7,5,1.9,1.7]);t('r_news','뉴스 진행석',[-3.7,0,-1.3,3.7,1.2,1.3]);t('r_belt','사과 벨트',[-3.8,0,-.7,3.8,1.3,.7]);t('r_pack','포장 기계',[-1,0,-.6,1,2,.6]);t('r_apple','사과 상자',[-.4,0,-.35,.4,.6,.35]);t('r_wash','세척 탱크',[-1.1,0,-.6,1.1,1.8,.6]);t('r_kettle','화로와 주전자',[-.6,0,-.6,.6,1.5,.6]);t('r_kiln','도자기 가마',[-1.2,0,-.8,1.2,2,.8]);t('r_pots','도자기 선반',[-1.7,0,-.3,1.7,2,.3]);t('r_bag','가방 진열대',[-1.4,0,-.4,1.4,1.4,.4]);t('r_watch','시계 진열대',[-1.3,0,-.45,1.3,1.4,.45]);}
 // 무대에 올라가 연주 · 노래, 뉴스 진행, 사과 공장
 const TN=(L,w)=>L.forEach((n,i)=>n&&setTimeout(()=>{if(MYHOME.visiting)A.tone(n,.6);},i*w)),back=(X,x,z)=>()=>{X.rs=0;HE.x=x;HE.z=z;HE.h=0;HE.gy=0;},on=(p,g)=>{HE.x=p.x;HE.z=p.z;HE.gy=g;return p;},sitY=(top,d)=>top+.065-(d&&d.hip||.52)*.6;
 const act1=(o)=>{const X=INSIDE380.X;if(X.rs)return;X.rs=1;const x=HE.x,z=HE.z;A.fade(()=>{if(INSIDE380.X!==X)return;o(X,x,z);},260);};
 const clap=t=>{const X=INSIDE380.X;(X&&X.vis||[]).forEach(p=>p.sm=3);jing([72,76,79,84]);say(t);};
 INSIDE380.reg('r_stage',()=>[['피아노 치기',()=>act1((X,x,z)=>{const M=[60,60,67,67,69,69,67,0,65,65,64,64,62,62,60,0];TN(M,330);say('딩동댕~ 무대에서 피아노를 쳐요');
   INSIDE380.play({d:5.8,f:(t,u,d)=>on({x:-.6,z:-2.0,y:sitY(.92,d),h:PI,sit:1,hr:[-.16,.98+Math.sin(t*9.5)*.05,.56],hl:[.16,.98-Math.sin(t*9.5)*.05,.56],hs:26,tilt:Math.sin(t*2.4)*.06,fx:1},.36),end:()=>{back(X,x,z)();clap('짝짝짝! 정말 멋진 연주였어요');}});})],
  ['내 마음대로 치기',()=>{try{MYHOME._.use({id:'gpiano',x:HE.x,z:HE.z,r:0});}catch(e){}}],
  ['노래하기',()=>act1((X,x,z)=>{const M=[67,67,69,69,67,67,64,0,67,67,64,64,62,0];TN(M,360);say('랄랄라~ 마이크 앞에서 노래해요');INSIDE380.play({d:5.6,f:t=>on({x:2.8,z:-2.5,y:.36,h:Math.sin(t*1.6)*.15,hr:[-.12,1.16,.62],hl:[.60,1.35+Math.sin(t*4)*.16,.20],tilt:Math.sin(t*4.4)*.09,fx:Math.floor(t*4.4)%2?5:1},.36),end:()=>{back(X,x,z)();clap('모두가 손뼉을 쳐요! 앙코르!');}});})]]);
 INSIDE380.reg('r_news',()=>['뉴스 진행하기',()=>act1((X,x,z)=>{INSIDE380.play({d:999,till:()=>!INSIDE380.card,f:(t,u,d)=>on({x:-.85,z:-3.44,y:sitY(.77,d),h:0,sit:1,hr:[-.26,.92,.42],hl:[.26,.92,.42],nod:Math.sin(t*2.2)*.05,fx:Math.floor(t*4)%2?5:0},.32),end:()=>{back(X,x,z)();say('방송이 끝났어요. 수고했어요!');}});INSIDE380.ACTS.newsd()[1]();})]);
 INSIDE380.reg('r_belt',()=>[['벨트 켜고 끄기',()=>{const X=INSIDE380.X;X.cv=!X.cv;noise(.3,300,.14);say(X.cv?'벨트가 멈췄어요':'사과가 다시 줄줄이 지나가요');}],['사과 맛보기',()=>INSIDE380.ACTS.r_apple()[1]()]]);
 INSIDE380.reg('r_pack',()=>['상자 포장하기',()=>{for(let i=0;i<5;i++)setTimeout(()=>noise(.07,i%2?500:900,.14),i*230);say('척, 척, 착! 사과 상자가 예쁘게 포장됐어요');}]);
 INSIDE380.reg('r_apple',()=>['사과 맛보기',()=>{noise(.06,2600,.16);INSIDE380.gest('happy');say(['아삭! 달콤한 사과예요','아삭아삭, 꿀맛이에요!','새콤달콤, 경북 사과 최고!'][Math.floor(Math.random()*3)]);}]);
 INSIDE380.reg('r_wash',()=>['사과 씻기',()=>{noise(1.0,1500,.12);say('뽀득뽀득, 물속에서 사과를 깨끗이 씻어요');}]);
 INSIDE380.reg('r_kettle',()=>['차 우리기',()=>{noise(1.0,900,.10);INSIDE380.gest('wheel');say('보글보글, 은은한 차가 우러났어요');}]);
 INSIDE380.reg('r_kiln',()=>['도자기 굽기',()=>{noise(.9,320,.14);say('활활! 뜨거운 가마 속에서 도자기가 단단해져요');setTimeout(()=>{if(MYHOME.visiting){jing([72,79,84]);say('짜잔! 푸른 도자기가 다 구워졌어요');}},3200);}]);
 INSIDE380.reg('r_pots',()=>['도자기 구경하기',()=>say(['푸른빛 도는 것은 청자, 하얀 것은 백자예요','백자는 달처럼 둥글고 하얘요','청자는 비취처럼 푸른 빛이 나요'][Math.floor(Math.random()*3)])]);
 INSIDE380.reg('r_bag',()=>['가방 메어 보기',()=>{INSIDE380.gest('twirl');jing([79,84]);say(['잘 어울려요! 소풍 갈 때 메면 좋겠어요','초록 가방이 반짝반짝해요','작은 가방에 간식을 쏙!'][Math.floor(Math.random()*3)]);}]);
 INSIDE380.reg('r_watch',()=>['시간 보기',()=>{const m=Math.floor(gameMin%1440),h=Math.floor(m/60),k=h%12||12;for(let i=0;i<4;i++)setTimeout(()=>noise(.03,2600,.12),i*260);say(`째깍째깍, 지금은 ${h<12?'오전':'오후'} ${k}시 ${m%60?m%60+'분':'정각'}이에요`);}]);
 // ── 백화점 ── 한 건물에 세 층. 서 있는 층만큼 건물을 아래로 내려서, 아래층과 위층이 함께 보임
 const DQ={t:1.8,c:'#efe6d2'};
 function lift3(up){return X=>{if(X.rs)return;X.rs=1;const f=A.fl(),dn=up<f,k=dn?up:f,L=k===0?[[6.03,0,4.25],[6.03,0,3.95],[6.03,3,.35],[6.03,3,-.35]]:[[-6.03,0,1.45],[-6.03,0,1.05],[-6.03,3,-2.45],[-6.03,3,-3.1]],P=(dn?L.slice().reverse():L).map((q,i)=>[[0,.4,3.6,4][i],q[0],q[1]-(dn?3:0),q[2]]);
  noise(3.6,240,.05);say(dn?'에스컬레이터를 타고 내려가요':'에스컬레이터를 타고 올라가요');
  INSIDE380.play({d:4,f:t=>{const q=P.map(e=>[...e,0]),[x,y,z]=lp(q,t);return on({x,y,z,h:dn?0:PI,mv:t<.4||t>3.6,hr:[-.5,.95,.25],fx:1},y);},end:()=>{X.rs=0;HE.gy=0;A.floorTo(up,'');}});};}
 function dept(){own();const fl=[0,1,2].map(n=>{const p=Plan(15,10,Math.random,{door:-6.5,w:'w0',f:'f0',win:{},crowd:[7,4,5][n]});p.t.zoom=.60;if(n)p.t.out=1;return p;}),[a,b,c]=fl,ob=(p,L)=>p.t.obs=L.map(q=>[...q,.17]),ps=(p,L)=>L.forEach(q=>p.put(...q)),sp=(p,L)=>L.forEach(q=>p.spot(...q));
  a.cash(.15,3.42,0);ps(a,[['st_fruit',-3.5,1.12],['st_veg',-3.5,-1.28],['st_fruit',3.5,-1.28],['breadtable',3.55,1.46],['fr_drink',-.65,-4.14],['fr_open',.65,-4.14],['g_ramen',-4.54,-4.14],['breadtable',4.5,-4.14],['fount',0,.1]]);
  ob(a,[[-1.48,-1.38,1.48,1.58],[-4.57,.61,-2.43,1.63],[-4.57,-1.79,-2.43,-.77],[2.43,-1.79,4.57,-.77],[2.53,1.04,4.57,1.88],[-1.32,-4.8,1.32,-3.7],[-5.82,-4.8,-3.26,-3.8],[3.49,-4.8,5.51,-3.68],[-.64,3.05,.94,3.79],[5.28,-.4,6.78,3.75]]);sp(a,[[-3.5,2.2,PI],[-3.5,-.25,PI],[3.5,-.25,PI],[3.5,2.4,PI],[.6,-3.1,PI],[-4.5,-3.2,PI],[1.9,.6,-PI/2]]);a.gate(6.03,4.45,'에스컬레이터 타고 2층 가기',lift3(1));
  ps(b,[['r_bag',-4.2,-4.0],['r_watch',0,-4.0],['jewel',3.55,-4.0],['jewel',4.85,-4.0],['sofa',5.35,-2.87,0]]);b.post(2.1,-4.2,0);b.post(-2.0,-4.2,0);
  ob(b,[[-4.76,-1.76,4.76,5],[4.7,.02,7.5,5],[-7.5,1.2,-4.7,5],[-6.78,-2.5,-5.28,1.0],[-5.66,-4.8,-2.73,-3.6],[-1.28,-4.8,1.28,-3.56],[2.9,-4.8,5.53,-3.56],[-7.24,-3.55,-6.21,-2.52],[4.3,-3.3,6.4,-2.44]]);sp(b,[[-4.0,-2.9,PI],[0,-2.8,PI],[3.4,-2.8,PI],[6.9,-3.6,0]]);b.gate(6.03,-.45,'1층으로 내려가기',lift3(0));b.gate(-5.0,.75,'에스컬레이터 타고 3층 가기',lift3(2));
  ps(c,[['counter',-3.6,-4.12],['cafet',0,-3.64],['cafet',2.65,-3.64],['cafet',5.18,-3.64]]);for(const x of[0,2.65,5.18]){c.put('chair',x-.66,-3.64,3);c.put('chair',x+.66,-3.64,1);}c.post(-1.65,-4.2,-PI/2);
  ob(c,[[-7.5,-2.6,7.5,5],[-5.19,-4.8,-2.01,-3.66],[-.4,-4.05,.4,-3.23],[2.25,-4.05,3.05,-3.23],[4.78,-4.05,5.58,-3.23]]);sp(c,[[-3.6,-3.0,PI],[-1.0,-2.9,0]]);c.seated=1;c.gate(-6.03,-3.15,'2층으로 내려가기',lift3(1));
  fl.forEach((p,n)=>{for(const i of p.it)i.hid=2;p.t.win={};p.room840='dept1';p.build=(X,E)=>{const root=E.O.root;Promise.all([load('dept1'),load('dept2')]).then(([D1,D2])=>{const o=A.O();if(!MYHOME.on||!o||o.root!==root)return;put('dept1',D1,E,DQ,-3*n,n?1:0);if(n){/* 앞서 쓰던 그림은 다음에 1층을 그릴 때 치움 */}put('dept2',D2,E,DQ,-3*n,1);if(!n)for(const m of E.GW.b.children)if(m.isMesh&&!m.userData.room840&&m.position.y>2.6)m.visible=false;A.key();},()=>{for(const i of p.it)delete i.hid;A.furn();});};});
  return{fl,sub:['1층 식품','2층 잡화','3층 카페'],per:[{},{},{eat:'cafe'}],fix:1,mir:0,cart:1,pay:1,hi:'반짝반짝 백화점이에요! 에스컬레이터를 타고 3층까지 구경해요',job:'손님이 즐겁게 구경하도록 도와 드려요.',landAt:n=>n===0?[6.03,4.45,0]:n===1?[A.dpt===2?-5.0:6.03,A.dpt===2?.9:-.55,A.dpt===2?0:PI]:[-6.03,-3.25,PI],tick:()=>{A.dpt=A.fl();}};}
 {const f=F.dept;if(f&&!/[?&]noroom/.test(location.search))F.dept=(r,o)=>o&&o.k==='department'&&A.D()?dept():f(r,o);}
 // 벨트 위를 지나가는 사과 : 12알을 한꺼번에 그림
 let AP=null;function apples(E){const n=12,G=[],mk=(g,c)=>{const m=new T.InstancedMesh(g,A.plain({color:c}),n);m.frustumCulled=false;m.raycast=()=>{};E.O.root.add(m);G.push(m);return m;};
  const b=new T.SphereGeometry(.125,14,10);{const P=b.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),r=Math.hypot(x,z)/.125;P.setY(i,y*(1-.28*Math.exp(-r*r*7))*1.02);}b.computeVertexNormals();}
  const r=mk(b,'#c8302b');for(let i=0;i<n;i++)r.setColorAt(i,new T.Color(i%4===0?'#8fb23a':'#c8302b'));r.material=A.plain({color:'#ffffff'});mk(new T.CylinderGeometry(.008,.012,.08,5).translate(0,.13,0),'#6a4526');mk(new T.SphereGeometry(.07,7,5).scale(1,.18,.5).translate(.06,.14,0),'#5c9440');AP={G,n,s:0};}
 const Mx=new T.Matrix4(),Qx=new T.Quaternion(),Vx=new T.Vector3(),Sx=new T.Vector3(),Ux=new T.Vector3(0,1,0);
 function belt(X,dt){if(!AP)return;if(!X.cv)AP.s=(AP.s+dt*.42)%7.2;for(let i=0;i<AP.n;i++){const u=(AP.s+i*.6)%7.2,x=-3.6+u,k=Math.max(.01,Math.min(1,u/.25,(7.2-u)/.25));Vx.set(x,.975+.125*k,-1.28+[0,.16,-.17][i%3]);Qx.setFromAxisAngle(Ux,i*1.7);Sx.setScalar(k);Mx.compose(Vx,Qx,Sx);for(const m of AP.G)m.setMatrixAt(i,Mx);}for(const m of AP.G)m.instanceMatrix.needsUpdate=true;}
 INSIDE380.reg('r_tooth',()=>['이 닦아 주기',()=>{for(let i=0;i<6;i++)setTimeout(()=>noise(.10,5200,.10),i*230);INSIDE380.gest('wheel');say('치카치카! 위아래로 싹싹, 치아가 반짝반짝 웃어요');setTimeout(()=>jing([84,88,91]),1900);}]);
 INSIDE380.reg('r_slide',()=>['미끄럼틀 타기',()=>{const X=INSIDE380.X;if(X.rs)return;X.rs=1;A.fade(()=>{if(INSIDE380.X!==X)return;
  //      시각  x     y    z    보는 쪽
  const P=[[0,-3.3,0,-3.25,0],[1.7,-3.3,1.37,-2.22,0],[2.1,-3.1,1.40,-2.12,PI/2],[3.0,-1.8,1.42,-2.45,PI/2],[3.4,-1.8,1.42,-2.35,0],[3.7,-1.8,1.36,-2.15,0],[4.8,-1.8,.16,-.25,0],[5.2,-1.8,0,.12,0]];let z=0;
  INSIDE380.play({d:5.4,f:t=>{const[x,y,zz,h]=lp(P,t),s=t>3.4&&t<4.9;if(s&&!z){z=1;noise(.9,900,.10);say('슈웅~!');}return{x,y:y-(s?.30:0),z:zz,h,sit:s?2:0,mv:t<3.1,fx:s?1:0,hr:s?[-.42,1.75,.10]:undefined,hl:s?[.42,1.75,.10]:undefined};},end:()=>{X.rs=0;HE.x=-1.8;HE.z=.15;HE.h=0;jing([76,79,84]);say('또 타고 싶어요!');}});},260);}]);
 INSIDE380.reg('r_ball',()=>['공 속에 풍덩',()=>{const X=INSIDE380.X;if(X.rs)return;X.rs=1;const x0=HE.x,z0=HE.z,h0=HE.h,cx=3.25,cz=-1.3;let b=-1;
  INSIDE380.play({d:6,f:t=>{const u=t<.7?t/.7:t>5.3?1-(t-5.3)/.7:1,j=(t<.7||t>5.3)?Math.sin(u*PI)*.55:0,n=Math.floor((t-.7)/.55),w=t>.7&&t<5.3;if(w&&n!==b){b=n;noise(.10,700+n%3*200,.12);if(!n)say('풍덩! 알록달록 공이 와르르~');}return{x:x0+(cx-x0)*u,z:z0+(cz-z0)*u,h:h0+(w?Math.sin(t*1.6)*.5:0),y:u*.10+j+(w?Math.abs(Math.sin(t*5.7))*.08:0),sit:w?2:0,fx:1,hr:w?[-.46,1.2+Math.sin(t*9)*.3,.25]:undefined,hl:w?[.46,1.2-Math.sin(t*9)*.3,.25]:undefined};},end:()=>{X.rs=0;HE.x=x0;HE.z=z0;jing([76,79,84]);}});}]);
 function make(k){own();const q=ROOM841[k],x=X[k],p=Plan(q.W,q.D,Math.random,{door:-q.W/2+1.0,w:'w0',f:'f0',win:{},crowd:x.crowd});let l=null;
  for(const[id,a,b,r]of q.it){if(id==='cash'){p.cash(a,b,r);continue;}if(id==='@post'){p.post(a,b,0);continue;}if(id[0]==='^'){p.top(l,id.slice(1),0,0);continue;}l=p.put(id,a,b,r);if(l){l.x=a;l.z=b;}}
  if(x.who)p.who=x.who;if(x.seat)p.seated=x.seat;p.t.obs=q.ob.map(o=>[...o,.17]);for(const a of x.po)p.post(...a);for(const a of x.sp)p.spot(...a);return{fl:[skin(k,p,q)],fix:1,...x.e};}
 // 새 방을 쓰는 시설 (초가집과 호숫가 카페는 예전 방 그대로)
 //  [방 틀 이름, 쓰는 시설] · x 는 상가 건물 안의 가게
 const TO={cafe:['cafe','cafe','x'],bakery:['bakery','bakery','x'],library:['library','library'],fire:['fire','fire'],flower:['flower','flowerShop','x'],hair:['hair','hair','x'],rest:['rest','rest','x'],pharm:['pharm','pharm','x'],book:['book','bookShop','x'],conv:['conv','conv'],candy:['candy','candyShop','x'],police:['police','police'],post:['post','post'],market:['market','market'],bank:['bank','bank'],welfare:['admin','admin'],addr:['addr','addr'],council:['council','council'],social:['welfare','welfare'],school:['school','elem','middle','high'],clinic:['clinic','clinic'],kinder:['kinder','kinder','daycare'],hosp:['hospital','hospital'],cinema:['cinema','cinema'],hall:['hall','hall'],factory:['factory','factoryS','factoryL','factoryX'],tv:['tv','tv'],hotel:['hotel','hotel'],tea:['tea','hanokCafe','heritageTea','heritageTea2'],hrest:['hrest','heritageFood','heritageFood2'],inn:['inn','hanokGuest','heritageInn','heritageInn2'],dress:['dress','heritageDress','heritageDress2'],clay:['clay','heritageClay','heritageClay2'],seowon:['seowon','heritageSchool','heritageSchool2'],hhome:['hhome','hanok','heritageHouse','heritageHouse2'],toy:['toys','x'],cloth:['clothes','x']},off=/[?&]noroom/.test(location.search);
 for(const k in TO){const[n,...L]=TO[k],f=F[n];if(off||typeof ROOM841==='undefined'||!ROOM841[k]||!X[k]||!f)continue;F[n]=(r,o)=>{if(!o||!L.includes(o.k))return f(r,o);const m=make(k);
   if(k==='school'){   // 교실만 새 방으로. 수업 · 종 · 쉬는 시간 · 운동장 · 체육관은 그대로 (79_school402)
    const q=f(r,o),p0=q.fl[0],p=m.fl[0],b=p.build;if(!q.place)return f(r,o);for(const n of['cast','who','max'])p[n]=p0[n];p.gate(p.t.W/2-1.0,1.2,'운동장으로 나가기',1);
    p.build=(X,E)=>{b(X,E);p0.build(X,E);const c=E.GW.b.children,w=c[c.length-1];if(w&&w.material&&w.material.map){w.scale.set(4.26/3.46,1.42/1.115,1);w.position.set(0,1.70,.33);}};q.fl[0]=p;q.mir=0;return q;}
   if(k==='seowon'){const q=f(r,o);if(q.more)m.more=q.more;}
   if(k==='hotel'){const q=f(r,o),p=m.fl[0];p.gate(0,-.75,'계단으로 올라가 객실 가기',1);q.fl[0]=p;q.mir=0;return q;}
   if(k==='factory'){const p=m.fl[0],b=p.build;p.build=(X,E)=>{b(X,E);apples(E);};m.tick=belt;}
   if(k==='cinema'){const q=f(r,o),p=m.fl[0],b=p.build;p.build=(X,E)=>{b(X,E);q.screen(E);};delete q.sub;Object.assign(q,m,{scr:0,mir:0});return q;}
   return m;};}
 // 상가 : 새 방에는 글씨가 구워져 있어서 좌우를 뒤집지 않음
 {const f=F.mall;if(f)F.mall=(r,o)=>{const m=f(r,o);if(m&&m.fl.some(p=>p.room840)){m.fix=1;m.mir=0;}return m;};}
 return{load,TO,got,make};
})();
