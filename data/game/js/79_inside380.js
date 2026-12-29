// 3.8.0 : 건물 안에 들어가기 — 가게·관공서·학교·병원·큰 건물·이웃집
//   · 방을 그리고 걷고 앉는 것은 「내 집」(79_myhome319)이 하고, 여기서는 방마다 무엇이 놓이고 누가 있고 무엇을 할 수 있는지를 정함
//   · 같은 틀이라도 건물마다 벽·바닥·가구 색·좌우가 다름 (건물 자리로 정해져서 다시 가도 똑같음)
//   · 일하는 사람은 정말 그 건물에서 일하는 주민, 손님은 정말 그 시각에 거기 있는 주민부터
//   · 가구 자료는 들어갈 때 그 방에 쓰는 장만 받음 (data/game/home/x0 …)
const INSIDE380=(()=>{
 const A=MYHOME.API,T=THREE,PI=Math.PI,{sin,cos,min,max,abs,floor,round,hypot,atan2}=Math;
 const V=(x,y,z)=>new T.Vector3(x,y,z),pick=L=>L[floor(Math.random()*L.length)],josa=(w,a,b)=>typeof RADIO!=='undefined'&&RADIO.josa?RADIO.josa(w,a,b):a;
 const DD=()=>A.D(),nameOf=id=>DD().i[id]?DD().i[id].n:'물건';
 const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};

 // ════ 1. 물건 : 어느 진열대에 무엇이 있는지 ════
 const G=s=>s.split(' ').map(k=>'gd_'+k);
 const SELL={g_snack:['과자',G('snack choco candy jelly cookie')],g_ramen:['라면·통조림',G('ramen cereal can honey')],g_toy:['장난감',G('car dino duck boat crayon bubble')],g_life:['생활용품',G('tissue bubble band crayon')],
  st_fruit:['과일',G('apple melon grape straw persim water')],st_veg:['채소',G('cab carrot corn pump')],st_fish:['생선',G('fish crab')],st_deli:['반찬',G('gimbap tteok cutlet bibim jjigae')],
  fr_open:['우유·달걀',G('milk yog egg juice')],fr_drink:['음료수',G('juice milk yog latte')],fr_ice:['아이스크림',G('icec bing')],breadrack:['식빵',G('bread roll')],
  breadtable:['빵',G('bag croi abread cookie')],breadwall:['빵',G('bread roll bag abread')],cakecase:['케이크',G('slice cupc maca roll cookie')],conec:['아이스크림',G('icec bing candy')],hotbar:['따끈한 간식',G('corn tteok gimbap')],
  medcab:['약',G('vita aid band')],flowst:['꽃 화분',G('tulip hyd sunf')],flowfr:['꽃다발',G('rose sunf hyd')],bookt:['책',G('pic atlas comic')],bookw:['책',G('pic atlas comic')],magrack:['만화책',G('comic pic')],
  popcorn:['팝콘',G('pop juice')],potshelf:['도자기',G('celadon tea2')],hanrack:['한복 인형',G('hanbok')]};
 const MENU={cafe:G('coffee latte juice slice cupc bing cookie maca'),tea:G('tea2 rice persim tteok'),korean:G('bibim jjigae gimbap'),snackbar:G('tteok gimbap noodle ramen'),cutlet:G('cutlet noodle jjigae'),candy:G('icec bing candy')};

 // ════ 2. 방 짜기 ════
 // 물건 자리 : 방 한가운데가 (0,0), 앞(문 있는 쪽)이 +z. r 0 앞을 봄 · 1 왼쪽을 봄 · 2 뒤를 봄 · 3 오른쪽을 봄
 function Plan(W,D,R,o={}){const p={t:{W,D,F:1,door:o.door===undefined?-W/2+1.6:o.door,win:o.win||{f:[W/2-2],r:[0]},han:o.han?1:0,up:o.up||0,n:''},w:o.w||'w0',f:o.f||'f0',cu:o.cu||0,dc:o.dc||0,it:[],posts:[],spots:[],signs:[],hang:[],gates:[],n:0,R,crowd:o.crowd===undefined?3:o.crowd},th=floor(R()*60);
  const d1=id=>DD().i[id],has=id=>!!d1(id);
  const tc=id=>{const t=d1(id).t;let h=0;for(const c of id.replace(/[0-9]+$/,''))h=h*31+c.charCodeAt(0)>>>0;return t?(h+th)%t.length:0;};
  p.has=has;
  // 잎이나 손잡이가 벽을 뚫지 않게 안으로 밀어 넣음
  const inside=p.inside=q=>{const b=d1(q.id).b,k=q.r%4,x0=[b[0],-b[5],-b[3],b[2]][k],x1=[b[3],-b[2],-b[0],b[5]][k],z0=[b[2],b[0],-b[5],-b[3]][k],z1=[b[5],b[3],-b[2],-b[0]][k],g=.02;q.x+=max(0,-W/2+g-q.x-x0)-max(0,q.x+x1-W/2+g);q.z+=max(0,-D/2+g-q.z-z0)-max(0,q.z+z1-D/2+g);};
  p.put=(id,x,z,r=0,c,e)=>{if(!has(id))return null;const q={id,x,z,r,c:c===undefined?tc(id):c,u:++p.n};if(e)Object.assign(q,e);if(!d1(id).wall&&!q.on)inside(q);p.it.push(q);return q;};
  p.wide=(id)=>has(id)?d1(id).w*.5:0;p.deep=id=>has(id)?max(.4,d1(id).d*.5):0;
  // 벽을 따라 차례로 : back 뒤쪽 벽(왼쪽부터) · left 왼쪽 벽(뒤쪽부터) · right 오른쪽 벽
  p.back=(x,L,g=.04)=>{for(const id of L){if(typeof id==='number'){x+=id;continue;}const w=p.wide(id);if(!w)continue;p.put(id,x+w/2,-D/2+p.deep(id)/2+.03);x+=w+g;}return x;};
  p.left=(z,L,g=.04)=>{for(const id of L){if(typeof id==='number'){z+=id;continue;}const w=p.wide(id);if(!w)continue;p.put(id,-W/2+p.deep(id)/2+.03,z+w/2,3);z+=w+g;}return z;};
  p.right=(z,L,g=.04)=>{for(const id of L){if(typeof id==='number'){z+=id;continue;}const w=p.wide(id);if(!w)continue;p.put(id,W/2-p.deep(id)/2-.03,z+w/2,1);z+=w+g;}return z;};
  p.top=(q,id,dx=0,dz=0,c)=>{if(!q)return null;const a=-q.r*PI/2;return p.put(id,q.x+dx*cos(a)+dz*sin(a),q.z-dx*sin(a)+dz*cos(a),q.r,c,{on:q.u});};
  p.wall=(id,s,x,y,c)=>p.put(id,x,0,0,c,{s,y});
  p.post=(x,z,h=0)=>{p.posts.push([x,z,h]);return p;};
  p.spot=(x,z,h=PI)=>{p.spots.push([x,z,h]);return p;};
  p.sign=(s,u,y,t,o={})=>{p.signs.push({s,u,y,t,...o});return p;};
  p.over=(x,z,t,o={})=>{p.hang.push({x,z,t,...o});return p;};
  p.gate=(x,z,t,to,o={})=>{p.gates.push({x,z,t,to,...o});return p;};
  // 탁자와 의자 : 카페 탁자 하나에 의자 둘(넷)
  p.table=(x,z,n=2,t='cafet',c='cafec',g=.62)=>{const q=p.put(t,x,z);if(n===2){p.put(c,x-g,z,3);p.put(c,x+g,z,1);}else{p.put(c,x-g,z,3);p.put(c,x+g,z,1);p.put(c,x,z-g,0);p.put(c,x,z+g,2);}return q;};
  p.cash=(x,z,r=0)=>{const q=p.put('counter',x,z,r);p.top(q,'reg',-.42,-.02);const a=-r*PI/2;p.post(x-sin(a)*.62,z-cos(a)*.62,a);return q;};
  p.sit=(x,z,t='soban',c='bang')=>{const q=p.put(t,x,z);p.put(c,x-.72,z,3);p.put(c,x+.72,z,1);return q;};
  return p;}
 // 좌우 뒤집기 : 같은 틀이 두 배로 달라 보임
 function mirror(p){p.t.door=-p.t.door;const w=p.t.win,n={};for(const s in w)n[s==='l'?'r':s==='r'?'l':s]=w[s].map(u=>s==='f'||s==='b'?-u:u);p.t.win=n;for(const q of p.it){if(q.s){if(q.s==='l')q.s='r';else if(q.s==='r')q.s='l';else q.x=-q.x;}else{q.x=-q.x;if(q.r%2)q.r=4-q.r;}}for(const L of[p.posts,p.spots])for(const a of L){a[0]=-a[0];a[2]=-a[2];}for(const s of p.signs){if(s.s==='l')s.s='r';else if(s.s==='r')s.s='l';else s.u=-s.u;}for(const h of p.hang)h.x=-h.x;for(const g of p.gates)g.x=-g.x;for(const q of p.it)if(!q.s&&!q.on)p.inside(q);if(p.after)p.after(-1);return p;}
 const W_=(R,L)=>L[floor(R()*L.length)];

 // ── 방 틀 ── F[이름](R 난수, o 건물) → {fl:[방…], hi 인사, …}
 const F={};
 F.mart=(R,o)=>{const big=o.k==='hmart',W=big?18:16,D=big?12:11,p=Plan(W,D,R,{door:-W/2+2,w:W_(R,['w0','w7','w9']),f:W_(R,['f4','f5','f1']),win:{f:[W/2-6.5,W/2-3.5],r:[2.6]},crowd:big?7:6});
  p.back(-W/2+.4,big?['fr_open','fr_open','fr_drink','fr_drink',.2,'st_fish','st_fish','st_deli','st_deli']:['fr_open','fr_open','fr_drink','fr_drink',.2,'st_fish','st_deli','breadrack']);
  p.sign('b',-W/2+2.5,2.33,'우유 · 달걀',{c:'#5b9fc4'}).sign('b',-W/2+6.1,2.33,'시원한 음료',{c:'#d96a5e'}).sign('b',-W/2+9.0+(big?1:0),2.33,'싱싱 생선',{c:'#4d8fa8'}).sign('b',-W/2+(big?13.2:11.6),2.33,'맛있는 반찬',{c:'#d99a3e'});
  p.left(-D/2+1.9,['st_fruit','st_veg',big?'g_life':'g_ramen']);p.sign('l',D/2-2.9-(big?.5:0),2.2,'과일',{c:'#d96a5e'}).sign('l',D/2-5.0-(big?.5:0),2.2,'채소',{c:'#5fa05a'});
  const z1=-D/2+2.75,z2=z1+2.35;
  [['g_snack','g_ramen'],['g_toy','g_life']].forEach((L,k)=>{const x=-W/2+4.7+k*4.9;p.put(L[0],x-1,z1);p.put(L[1],x+1,z1);p.over(x-1,z1,['과자','장난감'][k]).over(x+1,z1,['라면 · 통조림','생활용품'][k]);p.spot(x-1,z1+.95).spot(x+1,z1+.95).spot(x,z1-.95,0);});
  p.put('fr_ice',-W/2+3.7,z2);p.put('fr_ice',-W/2+5.8,z2);p.over(-W/2+4.75,z2,'아이스크림');p.put('g_snack',-W/2+8.6,z2);p.put('g_toy',-W/2+10.6,z2);if(big)p.put('g_ramen',-W/2+12.7,z2);
  for(let k=0;k<(big?3:2);k++){const x=W/2-2.0-k*3.1,z=D/2-2.35;p.put('checkout0',x,z,0,k);p.post(x-.62,z-.72,0);}
  p.over(W/2-3.4,D/2-3.0,'계산대',{c:'#c96f4a',w:1.5});
  for(let k=0;k<3;k++)p.put('cart0',-W/2+3.55+k*.30,D/2-.62,3,1);p.put('baskets',-W/2+5.45,D/2-.55,2);p.put('mat1',-W/2+2,D/2-1.05);p.put('plant',W/2-.4,-D/2+2.4);p.put('waterc',-W/2+.4,D/2-2.3,3);
  p.right(-D/2+3.0,['hotbar',.1,'magrack']);
  p.spot(-W/2+2.4,-D/2+1.55).spot(-W/2+5.6,-D/2+1.5).spot(-W/2+9.4,-D/2+1.6).spot(-W/2+1.7,-D/2+2.9,-PI/2).spot(-W/2+1.7,-D/2+4.9,-PI/2).spot(-W/2+4.7,z2+.95);p.carts=2;
  return{fl:[p],hi:'마트에 왔어요! 카트를 밀고 물건을 골라 보세요',cart:1,pay:1};};
 F.conv=(R)=>{const W=9,D=6.5,p=Plan(W,D,R,{door:.6,w:W_(R,['w0','w1','w7','w9']),f:W_(R,['f4','f5']),win:{f:[2.8],r:[1.4]}});
  p.back(-1.9,['fr_drink','fr_open','fr_drink']);p.put('counter',-W/2+1.75,-.75,3);const c=p.it[p.it.length-1];p.top(c,'reg',.38,-.02);p.top(c,'gd_candy',-.45,0);p.post(-W/2+.95,-.8,PI/2);
  p.left(-D/2+.1,['breadrack',.1,'hotbar']);p.left(.95,['magrack']);p.put('g_snack',-.28,-.95);p.put('g_ramen',1.72,-.95);p.over(-.28,-.95,'과자').over(1.72,-.95,'라면');
  p.right(-D/2+1.3,['g_life']);const t=p.table(3.4,1.9,2);p.top(t,'gd_ramen',0,0);const m=p.put('drawer',-W/2+.35,2.4,3);p.top(m,'micro',0,0);p.put('fr_ice',-1.6,1.6);p.put('mat1',.6,D/2-1.0);
  p.spot(-.28,0).spot(1.72,0).spot(-1,-1.9,PI).spot(1.1,-2,PI).spot(3.2,-.1,PI/2);p.sign('b',1.2,2.32,'시원한 음료',{c:'#5b9fc4'});return{fl:[p],hi:'편의점이에요. 간식을 골라 볼까요?',cart:1,pay:1};};
 F.cafe=(R,o)=>{const han=/^h/.test(o.k),big=o.k==='shoreCafe',W=big?12:9.5,D=big?8:7,p=Plan(W,D,R,{han,w:han?W_(R,['w11','w10']):W_(R,['w0','w3','w5','w8','w9','w2','w10']),f:han?'f2':W_(R,['f0','f1','f3','f4','f2']),win:{f:[.8,W/2-1.6],l:[1.2],r:[0,...(big?[2.4]:[])]},crowd:big?5:3});
  const v=floor(R()*2);const c=p.cash(-W/2+2.9,-D/2+1.55);p.put('cakecase',-W/2+4.75,-D/2+1.42);const k=p.put('counter',-W/2+2.2,-D/2+.3);p.top(k,'coffeem',0,0);p.put('cup',-W/2+.75,-D/2+.32);p.wall('menub','b',-W/2+4.4,1.85);p.post(-W/2+3.9,-D/2+.85,0);
  if(v){p.table(-W/2+2.0,1.0,2);p.table(.6,.4,2);p.table(W/2-2.0,1.6,2);p.put('sofa',W/2-.55,-D/2+2.0,1);p.put('low',W/2-1.75,-D/2+2.0);if(big){p.table(2.2,-1.2,2);p.table(-.6,2.4,2);}}
  else{p.table(-W/2+1.8,.9,2);p.table(1.0,1.5,4);p.put('arm',W/2-.6,-D/2+1.7,1);p.put('arm',W/2-.6,-D/2+2.9,1);p.put('low',W/2-1.6,-D/2+2.3);if(big){p.table(3.6,2.2,2);p.table(-1.2,2.6,2);}}
  p.put('plant',W/2-.35,D/2-.4);p.put('plant',-W/2+.35,-D/2+2.2);if(R()<.5)p.put('shelf',W/2-1.0,-D/2+.32);else p.put('magrack',W/2-1.0,-D/2+.32);p.wall(W_(R,['pic1','pic2','pic3','pic5']),'r',-2.1,1.6);p.put('mat2',-W/2+1.6,D/2-1.0);
  p.spot(-W/2+2.9,-D/2+2.5).spot(-W/2+4.7,-D/2+2.5);p.after=()=>{};return{fl:[p],hi:big?'호수가 보이는 카페예요':'향긋한 냄새가 나요. 먹고 싶은 것을 골라 보세요',eat:'cafe',pay:1};};
 F.bakery=(R,o)=>{const han=/^h/.test(o.k),W=10,D=7,p=Plan(W,D,R,{han,w:han?'w11':W_(R,['w0','w2','w3','w8','w9','w10']),f:han?'f2':W_(R,['f0','f1','f3']),win:{f:[.9,3.4],l:[1.3]}});
  p.back(-W/2+.4,['oven','oven',.1,'breadwall','breadwall','cup']);const v=floor(R()*2);
  if(v){p.put('breadtable',-1.2,.1);p.put('breadtable',1.4,.1);}else{p.put('breadtable',-1.4,-.4,1);p.put('breadtable',.5,-.4,1);p.table(3.4,2.2,2);}
  p.cash(W/2-1.55,-.6,1);p.put('cakecase',W/2-1.35,v?1.9:-2.3,1);if(v)p.table(-3.2,1.2,2);p.put('mat1',-W/2+1.6,D/2-1.0);p.put('plant',-W/2+.4,v?-1.2:.2);p.post(-W/2+1.4,-D/2+1.55,PI*.98);p.wall('menub','r',-2.0,1.75);p.sign('b',1.0,2.36,'오늘 구운 빵',{c:'#c98a4a'});
  p.spot(-1.3,1.15).spot(1.3,1.15).spot(.6,-D/2+1.2);return{fl:[p],hi:'갓 구운 빵 냄새가 솔솔 나요',eat:'cafe',cart:1,pay:1};};
 F.rest=(R,o)=>{const kind=W_(R,['korean','korean','snackbar','cutlet']),W=11,D=7.5,p=Plan(W,D,R,{w:W_(R,['w0','w8','w10','w9','w7']),f:W_(R,['f0','f2','f4','f3']),win:{f:[.6,3.6],r:[1.2]},crowd:5});
  p.back(-W/2+.4,['stovebig','stovebig','fridge',.1,'sink','cup']);p.put('island',-W/2+2.4,-D/2+2.1);p.put('island',-W/2+3.95,-D/2+2.1);p.cash(W/2-1.9,-D/2+1.55);p.post(-W/2+1.7,-D/2+1.36,PI);p.post(-W/2+3.6,-D/2+1.36,PI);p.wall('menub','b',W/2-1.8,1.8);
  const z=[.55,2.35],xs=R()<.5?[-3.3,-.4,2.5]:[-2.6,.6,3.6];for(const a of z)for(const x of xs){if(a>2&&x<-2.7)continue;const t=p.put('table',x,a);p.put('chair',x-.38,a-.72,0);p.put('chair',x+.38,a-.72,0);p.put('chair',x-.38,a+.72,2);p.put('chair',x+.38,a+.72,2);if(R()<.4)p.top(t,W_(R,MENU[kind]),0,0);}
  p.put('plant',W/2-.4,D/2-.4);p.put('waterc',W/2-.35,-D/2+.4);p.wall('clock','r',-1.6,1.9);p.put('mat1',-W/2+1.6,D/2-1.0);p.sign('b',-W/2+2.6,2.42,{korean:'집밥 한 상',snackbar:'분식',cutlet:'돈가스 · 국수'}[kind],{c:'#c96f4a'});p.spot(W/2-1.9,-D/2+2.5);
  return{fl:[p],hi:{korean:'보글보글, 맛있는 냄새가 나요',snackbar:'떡볶이 냄새가 나요!',cutlet:'바삭바삭 돈가스 집이에요'}[kind],eat:kind,pay:1};};
 F.pharm=(R)=>{const W=8.5,D=6,p=Plan(W,D,R,{w:W_(R,['w0','w9','w7','w5']),f:W_(R,['f4','f5','f1']),win:{f:[1.9],r:[1.0]},crowd:2});
  p.back(-W/2+.5,['medcab','medcab','medcab']);p.put('counter',-1.6,-.95);p.cash(.1,-.95);p.put('bench3',W/2-.35,.9,1);p.put('waterc',W/2-.35,-1.1,1);p.put('scaleh',-W/2+.45,.7,3);p.put('magrack',-W/2+.3,-.6,3);p.wall('msign','r',-1.9,1.9);p.put('plant',W/2-.4,-D/2+.45);p.put('mat1',-W/2+1.6,D/2-1.0);
  p.sign('b',-.2,2.33,'약',{c:'#3f9d6a',w:.8});p.spot(.1,-.05).spot(-1.6,-.05);return{fl:[p],hi:'약국이에요. 어디가 아픈가요?',pay:1,cart:1};};
 F.flower=(R)=>{const W=8.5,D=6.5,p=Plan(W,D,R,{w:W_(R,['w0','w9','w3','w7','w10']),f:W_(R,['f1','f0','f4','f3']),win:{f:[1.9],l:[1.0]},crowd:2});
  p.back(-W/2+.4,['flowfr','flowst','flowst']);p.put('wrapt',W/2-1.35,-.6,1);p.post(W/2-.55,-.4,-PI/2);p.cash(W/2-1.2,1.5,1);p.put('flowst',-1.4,-.2,R()<.5?0:1);p.put('flowst',.9,.4,R()<.5?0:2);for(const[x,z,i]of[[-W/2+.4,-1.3,'plant'],[-W/2+.4,.1,'plant'],[W/2-.4,-D/2+.5,'plant']])p.put(i,x,z);
  p.put('mat2',-W/2+1.6,D/2-1.0);p.wall('pic1','r',-2.2,1.6);p.spot(-1.4,.9).spot(.9,1.3).spot(-1,-D/2+1.5);return{fl:[p],hi:'꽃향기가 가득해요',cart:1,pay:1};};
 F.book=(R,o)=>{const han=/^h/.test(o.k),W=9.5,D=7,p=Plan(W,D,R,{han,w:han?'w11':W_(R,['w0','w10','w9','w7','w8']),f:han?'f2':W_(R,['f0','f2','f3','f1']),win:{f:[.9,3.2],r:[1.6]}});
  p.back(-W/2+.5,['bookw','bookw','bookw','bookw']);p.left(-D/2+.7,['bookw']);p.put('bookt',-1.2,-.4);p.put('bookt',1.5,-.4);p.cash(W/2-1.4,-1.3,1);p.put('magrack',-W/2+.3,.6,3);p.put('rug1',2.6,1.9);p.put('arm',2.1,1.5,3);p.put('bean',3.5,2.1,1);p.put('mat2',-W/2+1.6,D/2-1.0);const g=p.put('low',3.2,.85);p.top(g,'globe',0,0);
  p.wall('pic5','r',-2.2,1.65);p.spot(-1.2,.6).spot(1.5,.6).spot(-2,-D/2+1.1).spot(1,-D/2+1.1);return{fl:[p],hi:'조용조용, 책이 가득해요',cart:1,pay:1};};
 F.hair=(R)=>{const W=9,D=6.5,p=Plan(W,D,R,{w:W_(R,['w2','w0','w9','w1','w3']),f:W_(R,['f4','f1','f3','f6']),win:{f:[2.4],r:[1.0]},crowd:2});
  for(let i=0;i<3;i++){const x=-2.9+i*1.7;p.put('salonm',x,-D/2+.32);p.put('salonc',x,-D/2+1.35,2);p.post(x+.68,-D/2+1.75,PI*.9);}p.put('washc',W/2-.8,-D/2+.95);p.put('washc',W/2-2.0,-D/2+.95);p.cash(W/2-1.4,1.9,1);p.put('bench3',-W/2+.35,.4,3);p.put('magrack',-W/2+.3,-1.2,3);p.put('plant',W/2-.4,D/2-.4);p.put('mat1',-W/2+1.6,D/2-1.0);
  p.spot(-W/2+1.2,.3,PI/2);return{fl:[p],hi:'미용실이에요. 머리를 예쁘게 해 볼까요?',pay:0};};
 F.candy=(R)=>{const W=8.5,D=6.5,p=Plan(W,D,R,{w:W_(R,['w2','w5','w6']),f:W_(R,['f6','f5','f8']),win:{f:[2.0],l:[.6]}});p.put('conec',-1.6,-D/2+1.5);p.cash(.4,-D/2+1.55);p.put('conec',2.3,-D/2+1.5);p.back(-W/2+.6,['cup',.1,'breadwall',.1,'cup']);p.wall('menub','b',2.2,1.9);p.post(-1.6,-D/2+.75);p.table(-1.8,1.0,2);p.table(1.4,1.4,4);p.put('mat2',-W/2+1.6,D/2-1.0);p.put('bear',W/2-.45,-.6,1);p.put('bunny',W/2-.45,.4,1);p.wall('garland','b',-1.5,2.35);p.spot(-1.6,-D/2+2.5).spot(2.3,-D/2+2.5);return{fl:[p],hi:'달콤한 가게예요!',eat:'candy',pay:1};};
 F.market=(R)=>{const W=16,D=11,p=Plan(W,D,R,{door:0,w:'w10',f:W_(R,['f4','f2']),win:{f:[-5,5]},crowd:8});p.t.win={f:[-5.5,5.5]};
  p.back(-W/2+.5,['st_fish','st_fish',.6,'st_deli','st_deli',.6,'st_veg','st_veg']);p.left(-D/2+2.6,['st_fruit','st_fruit','flowst']);p.right(-D/2+2.6,['potshelf','clothes','shoes']);
  p.put('hotbar',-2.6,-1.4);p.put('counter',-1.2,-1.4);p.put('hotbar',2.4,-1.4);p.put('counter',1.0,-1.4);p.post(-2,-2.1).post(1.8,-2.1).post(-W/2+1.9,-D/2+3.2,PI/2).post(W/2-1.6,-D/2+3.2,-PI/2);p.put('st_fruit',-2.4,1.4);p.put('g_snack',2.4,1.4);p.put('breadtable',0,1.4);
  p.table(-5,2.6,2);p.table(5,2.6,2);p.put('mat1',0,D/2-1.1);for(const[x,t,c]of[[-6,'생선 가게','#4d8fa8'],[-1.2,'반찬 가게','#d99a3e'],[3.6,'채소 가게','#5fa05a']])p.sign('b',x+.3,2.36,t,{c});p.sign('l',.3,2.2,'과일 가게',{c:'#d96a5e'}).sign('r',-1.4,2.2,'그릇 · 옷',{c:'#8a6fb0'});p.over(-2,-1.4,'따끈한 어묵').over(1.8,-1.4,'옥수수 · 떡');
  p.spot(-6,-D/2+1.6).spot(-1,-D/2+1.6).spot(4.4,-D/2+1.6).spot(-W/2+1.7,-1.5,-PI/2).spot(W/2-1.4,-1,PI/2).spot(0,2.3).spot(-2.4,2.3);p.carts=0;return{fl:[p],hi:'북적북적 전통시장이에요!',cart:1,pay:1,eat:'snackbar'};};
 F.farm=(R)=>{const W=11,D=7.5,p=Plan(W,D,R,{w:W_(R,['w10','w9','w7']),f:W_(R,['f0','f1','f2']),win:{f:[1,4],r:[1.5]},crowd:3});p.back(-W/2+.5,['st_fruit','st_fruit','st_veg','st_veg','fr_open']);p.put('st_fruit',-1.6,.2);p.put('st_veg',.7,.2);p.cash(W/2-1.6,.4,1);p.put('jar',-W/2+.4,-1.4);p.put('jar',-W/2+.4,-.8);p.put('breadrack',-W/2+.35,.4,3);p.put('baskets',-W/2+2.9,D/2-.5,2);p.put('mat1',-W/2+1.6,D/2-1.0);p.over(-1.6,.2,'오늘 딴 과일').over(.7,.2,'오늘 캔 채소');p.sign('b',-.2,2.33,'우리 동네 농부가 길렀어요',{c:'#5fa05a',w:3.4});p.spot(-1.6,1.2).spot(.7,1.2).spot(-3,-D/2+1.6).spot(1,-D/2+1.6);return{fl:[p],hi:'우리 동네에서 기른 농산물이에요',cart:1,pay:1};};
 F.clothes=(R)=>{const W=10,D=7,p=Plan(W,D,R,{w:W_(R,['w0','w2','w9','w3']),f:W_(R,['f3','f1','f8']),win:{f:[1,3.4]},crowd:3});p.back(-W/2+.4,['clothes','clothes','shoes','shoes']);p.put('clothes',-1.4,-.2);p.put('clothes',1.2,-.2);p.put('manneq',-W/2+.5,-.2,3);p.put('manneq',-W/2+.5,.9,3);p.put('manneq',W/2-.5,2.6,1);p.cash(W/2-1.4,.2,1);p.wall('mirror','r',-2.3,1.5);p.put('stool',W/2-.8,-D/2+1.5);p.put('mat2',-W/2+1.6,D/2-1.0);p.spot(-1.4,.7).spot(1.2,.7).spot(1.6,-D/2+1.2);return{fl:[p],hi:'옷가게예요. 거울도 있어요',pay:0};};
 F.toys=(R)=>{const W=10,D=7,p=Plan(W,D,R,{w:W_(R,['w5','w6','w4']),f:W_(R,['f5','f8','f1']),win:{f:[1,3.4]},crowd:3});p.back(-W/2+.4,['g_toy','g_toy','toyshelf','toyshelf']);p.put('g_toy',-1.6,-.3);p.put('g_toy',.6,-.3);p.put('train',2.9,1.7);p.put('bear',-W/2+.45,-.8,3);p.put('bunny',-W/2+.45,.1,3);p.put('robot',W/2-.45,2.9,1);p.cash(W/2-1.4,-1.4,1);p.put('ballx',-W/2+.5,.9);p.put('mat1',-W/2+1.6,D/2-1.0);p.wall('garland','b',0,2.35);p.spot(-1.6,.7).spot(.6,.7).spot(-1,-D/2+1.4);return{fl:[p],hi:'장난감이 가득해요!',cart:1,pay:1};};
 // 상가건물 : 1층과 2층이 서로 다른 가게
 F.mall=(R,o)=>{const L=['clothes','toys','book','bakery','flower','hair','pharm','rest','candy','cafe'],i=floor(R()*L.length);let j=floor(R()*(L.length-1));if(j>=i)j++;const a=F[L[i]](R,{k:'x'}),b=F[L[j]](R,{k:'x'}),n={clothes:'옷가게',toys:'장난감 가게',book:'책방',bakery:'빵집',flower:'꽃집',hair:'미용실',pharm:'약국',rest:'식당',candy:'아이스크림 가게',cafe:'카페'};
  const p=a.fl[0],q=b.fl[0];lift(p,1,'2층 '+n[L[j]],p.room840?{s:'l',z:p.t.D/2-1.75}:{});lift(q,0,'1층으로',q.room840?{s:'l',z:q.t.D/2-1.75}:{});q.t.up=1.6;return{fl:[p,q],mir:1,sub:[n[L[i]],n[L[j]]],hi:`1층은 ${n[L[i]]}, 2층은 ${n[L[j]]}예요`,per:[a,b],pay:1,cart:a.cart||b.cart};};
 // 승강기 : 오른쪽 벽 앞쪽에
 function lift(p,to,t,o={}){const s=o.s||'r',e=s==='l'?-1:1,z=o.z===undefined?p.t.D/2-1.0:o.z;p.it=p.it.filter(q=>q.s||!(q.x*e>p.t.W/2-1.5&&q.z>z-1.15)||q.id.startsWith('mat')||D0(q.id));p.t.win={...p.t.win,[s]:(p.t.win[s]||[]).filter(u=>abs(u-z)>1.6),f:(p.t.win.f||[]).filter(u=>u*e<p.t.W/2-1.8)};p.wall('elev',s,z,1.16);p.gate(e*(p.t.W/2-.6),z,'승강기 타기',to,{t:t||'위층으로'});}
 const D0=id=>!!DD().i[id].rug;
 const INFO={};
 return{A,T,PI,G,SELL,MENU,Plan,mirror,W_,F,lift,rng,nameOf,josa,pick,V,DD,INFO};
})();
