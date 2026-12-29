// ════════════════════════════════════════════════════════════════
// 79. 성 안 박물관 마을 (8.3.0)
//   · 큰 박물관 다섯 채(10×10칸) + 가운데 첨성대 광장 + 경북의 옛 문 네 채(주흘관 · 향일문 · 홍치구루 · 무회루) + 성벽과 망루
//   · 문은 가운데 한 줄이 비어 있어서 길이 그대로 지나가고, 사람도 아래로 걸어 다님
//   · 예전 크기(5×5칸) 박물관은 「작은 …」 으로 그대로 있어서 저장해 둔 마을은 달라지지 않음
//   · 모형 : 박물관 겉모습 원본은 관장님이 지피티로 만드신 것 · 문과 성벽, 광장은 직접 지음 (만드는 도구 bld01/gate.py)
// ════════════════════════════════════════════════════════════════
const MUSE830=typeof MINI300==='undefined'||!MINI300||!MINI300.D.gateN?null:(()=>{
 const T=THREE,PI=Math.PI,{abs,min,max,ceil,round,hypot}=Math,GATE={gateN:1,gateE:1,gateS:1,gateW:1},FLATS={...GATE,castleWall:1,castleTower:1},MUS=['artMus','hisMus','natMus','aerMus','wldMus'],D=MINI300.D;
 for(const k of MUS){if(!B[k]||!B[k+'2'])continue;SVC_KIND[k+'2']='문화';ROLES[k+'2']=ROLES[k];if(!/^작은/.test(B[k].n))B[k]={...B[k],n:'작은 '+B[k].n,info:'예전 크기 · 5×5칸'};}
 SVC_KIND.starPlaza='쉼터';

 // ════ 1. 문길 : 가운데 한 줄은 빈 칸 ════
 {const f=cellsOf;cellsOf=function(k,i0,j0,rot){const c=f(k,i0,j0,rot);if(!GATE[k])return c;return rot%2?c.filter(q=>q[1]!==j0+4):c.filter(q=>q[0]!==i0+4);};}
 const passOf=o=>[0,1,2,3].map(n=>o.rot%2?[o.i0+n,o.j0+4]:[o.i0+4,o.j0+n]);
 // 성벽과 문은 네모 받침 없이 땅에 바로. 문은 문길 높이에 맞춤
 {const f=makeBuilt;makeBuilt=function(k,i0,j0,rot){const r=f(k,i0,j0,rot);if(FLATS[k])r.m.position.y=0;if(k==='gateN'||k==='gateE'||k==='gateS'||k==='gateW'){let y=99;for(const[i,j]of passOf({i0,j0,rot}))y=min(y,groundAt(cx(i),cz(j)));r.m.position.y=max(0,y-r.g.position.y-.02);}return r;};}

 // ════ 2. 벽 자리 : 문과 성벽, 망루는 속까지 막고 문길만 엶 · 광장은 층계 위 첨성대만 막음 ════
 for(const k in GATE)if(D[k])D[k].b=[[-18,-4.3,-2.2,4.3],[2.2,-4.3,18,4.3]];
 if(D.gwall)D.gwall.b=[[-6,-3.7,6,3.7]];if(D.gcorner)D.gcorner.b=[[-7,-7,7,7]];if(D.gplaza){D.gplaza.b=[[-5.4,-3.4,5.4,3.4],[-3.4,-5.4,3.4,5.4]];D.gplaza.fy=.24;}

 // ════ 3. 문 이야기 : 문을 누르면 알림 상자에 ════
 const TALE={
  gateN:['문경새재의 첫째 관문이에요. 조선 숙종 때인 1708년에 쌓았어요.','앞면 세 칸, 옆면 두 칸 누각 아래에 무지개문이 있어요. 성가퀴에는 총을 쏘던 구멍도 있답니다.','지금도 문경에 가면 볼 수 있어요.'],
  gateE:['경주읍성의 동쪽 문이에요. 이름은 「해를 향한 문」이라는 뜻이에요.','오래전에 사라졌다가 2018년에 성벽과 함께 다시 세웠어요.','지금도 경주에 가면 볼 수 있어요.'],
  gateS:['상주읍성의 남쪽 문이에요. 상주읍성은 고려 때인 1381년에 쌓기 시작했다고 전해요.','1912년에 성벽과 네 문이 모두 헐려서 지금은 볼 수 없어요.','이 모습은 조선 시대 읍성 문을 본떠 추정해서 지은 거예요.'],
  gateW:['청도읍성의 서쪽 문이에요. 1669년에 세웠다고 전해요.','무지개문이 아니라, 돌벽 사이에 나무 기둥을 세우고 그 위에 누각을 올렸어요. 청도읍성 북문 터를 조사해서 짐작한 방식을 따랐어요.','서문의 옛 모습은 남아 있지 않아서, 추정해서 지은 거예요.'],
  starPlaza:['가운데 첨성대는 신라 선덕여왕 때 세웠다고 전해요. 진짜 첨성대는 경주에 있어요.','둥근 남색 돌에는 별 스물여덟 개를 새겼어요. 옛사람들이 하늘을 스물여덟 별자리로 나눈 것을 본떴답니다.','북쪽 바닥에서 북두칠성도 찾아보세요!']};
 {const f=showInfo;showInfo=function(s){const r=f.apply(this,arguments);try{const L=s&&TALE[s.k];if(L&&iB&&!iB.querySelector('.tale830')){const d=document.createElement('div');d.className='tale830';d.style.cssText='margin-top:8px;font-size:15px;line-height:1.55';for(const t of L){const p=document.createElement('p');p.textContent=t;p.style.margin='0 0 5px';d.append(p);}iB.append(d);}}catch(e){console.warn('문 이야기',e);}return r;};}

 // ════ 4. 본보기 마을 : 평평한 들에 성을 쌓고 박물관을 모음 ════
 //  안쪽 39×27칸, 성벽 띠 4칸. 북쪽 가운데 역사박물관, 네 귀에 박물관, 가운데 첨성대 광장
 const W=39,H=27,rep={bad:[]};
 function site(){let b=null;const [X,Z]=[13,221],i1=round(X/CS),j1=round(Z/CS);
  const free=(i,j)=>{const x=cx(i),z=cz(j);return abs(x)<HX-8&&abs(z)<HZ-8&&!isWater(x,z)&&!roads.has(key(i,j))&&!occ.has(key(i,j))&&!nearDocheong(x,z)&&!railAt(i,j)&&!rail(x,z);};
  for(let r=0;r<46;r+=2){for(let a=-r;a<=r;a+=2)for(const[p,q]of r?[[a,-r],[a,r],[-r,a],[r,a]]:[[0,0]]){const i0=i1+p-(W>>1),j0=j1+q-(H>>1);let lo=99,hi=-99,ok=true;
    for(let j=j0-4;ok&&j<=j0+H+4;j+=2)for(let i=i0-4;i<=i0+W+3;i+=2){if(!free(i,j)){ok=false;break;}const y=groundAt(cx(i),cz(j));lo=min(lo,y);hi=max(hi,y);if(hi-lo>3.4){ok=false;break;}}
    if(!ok)continue;let full=true;for(let j=j0-4;full&&j<j0+H+6;j++)for(let i=i0-4;i<i0+W+4;i++)if(!free(i,j)){full=false;break;}if(!full)continue;const s=(hi-lo)*9+r*.25;if(!b||s<b.s)b={s,i0,j0,hi:hi-lo};}
   if(b&&r*.25>b.s)break;}return b;}
 // 기찻길 둘레는 비워 둠
 let RL=null;function rail(x,z){if(!RL){RL=[];try{for(const q of Rail257.sites())RL.push([q.x,q.z,18]);}catch(e){}try{for(const t of Rail257.trains()){const n=ceil(t.L/3);for(let i=0;i<=n;i++){const p=t.path.getPointAt(min(1,i/n));RL.push([p.x,p.z,5]);}}}catch(e){console.warn('철길 자리',e);}}return RL.some(p=>abs(p[0]-x)<p[2]&&abs(p[1]-z)<p[2]);}
 function init(){if(typeof DEMO==='undefined'||!DEMO||!DEMO_DC||built.some(o=>o.k==='starPlaza'))return;const l=LOADING;LOADING=true;try{const S=site();if(!S){console.warn('박물관 마을 자리 없음');return;}const{i0,j0}=S;rep.at=[(i0+W/2)*CS,(j0+H/2)*CS];rep.i0=i0;rep.j0=j0;rep.hi=S.hi;
   for(const o of built.filter(o=>o.k==='cheom'))removeBuilt(o);
   const put=(k,i,j,rot,n)=>{if(!MAKE[k]){rep.bad.push([k,'모형 없음']);return null;}const q=check(k,i0+i,j0+j,rot);if(q.bad){rep.bad.push([k,i,j,q.bad]);return null;}const o=addBuilt(k,i0+i,j0+j,rot,false);if(n)grow270.rename(o,n);return o;};
   // 문 · 망루 · 성벽
   put('gateN',15,-4,2);put('gateS',15,H,0);put('gateW',-4,9,1);put('gateE',W,9,3);
   for(const[i,j]of[[-4,-4],[W,-4],[-4,H],[W,H]])put('castleTower',i,j,j<0?2:0);
   for(let n=0;n<5;n++)for(const x of[n*3,24+n*3]){put('castleWall',x,-3,0);put('castleWall',x,H+1,0);}
   for(let n=0;n<3;n++)for(const z of[n*3,18+n*3]){put('castleWall',-3,z,1);put('castleWall',W+1,z,1);}
   // 박물관 다섯 채 · 광장
   rep.o={};const M=(k,i,j,r)=>{const o=put(k+'2',i,j,r);if(o)rep.o[k]=o;};
   M('natMus',2,1,0);M('hisMus',14,1,0);M('aerMus',27,1,0);M('artMus',2,16,2);M('wldMus',27,16,2);put('starPlaza',14,13,0);
   // 돌길 (사람만) : 문에서 광장과 박물관 앞으로
   const road=(n,a,b)=>{const st=strokeCells([i0+a[0],j0+a[1]],[i0+b[0],j0+b[1]],1),bad=checkStroke(st);if(bad){rep.bad.push([n,a,b,bad]);return;}return addStroke('palace',st,{name:n,noJoin:true}).id;};
   road('박물관길',[1,11],[37,11]);road('별빛길',[1,15],[13,15]);road('은하수길',[25,15],[37,15]);
   road('',[42,13],[25,13]);road('',[-4,13],[13,13]);
   road('',[13,0],[13,24]);road('',[25,0],[25,24]);road('',[19,-6],[19,0]);road('',[14,0],[24,0]);road('',[19,24],[19,H+5]);road('',[14,24],[24,24]);
   // 관광단지로 이음 : 서문은 한옥마을 큰길, 동문은 호민지역, 북문은 호민지 쪽 마을 길
   link(i0-5,j0+13,'cobble',1);link(i0+W+4,j0+13,'cobble');link(i0+19,j0-7,'cobble');
   // 꾸미기 : 나무 · 꽃나무 · 청사초롱 · 소나무 · 벤치
   const dec=(k,i,j,r=0)=>{if(!B[k])return;const a=i0+i,b=j0+j;if(occ.has(key(a,b))||roads.has(key(a,b)))return;if(!check(k,a,b,r).bad)addBuilt(k,a,b,r,false);};
   for(let i=1;i<=12;i++)for(const z of[12,14]){const e=(i+(z>12?1:0))%3;dec(e===0?'heritageLamp':e===1?'heritageBlossom2':'heritageBush2',i,z);dec(e===0?'heritageLamp':e===1?'heritageBlossom2':'heritageBush2',W-1-i,z);}
   for(const i of[14,16,22,24])dec(i===16||i===22?'heritageLamp':'heritageBush2',i,12,0);
   for(let j=1;j<=26;j++)for(const i of[0,1,37,38])if((j+i)%3===0)dec(j%2?'heritagePine':'heritageBlossom2',i,j);
   for(const j of[2,5,8,17,20,23])for(const i of[12,26])dec(j%2?'heritageLamp':'heritageBlossom2',i,j);
   for(const i of[14,16,22,24])for(const j of[25,26])dec(j===25&&(i===16||i===22)?'heritageLamp':'heritagePine',i,j);
   for(let i=2;i<=36;i+=3)dec('heritagePine',i,0);
   for(const i of[17,21])for(const j of[H+4,H+5,-5,-6])dec((j===H+4||j===-5)?'heritageLamp':'heritagePine',i,j);
   rebuildRoads();for(const k of MUS)if(rep.o[k]&&typeof window!=='undefined'){const q={artMus:ART720,hisMus:HIS730,natMus:NAT770,aerMus:AER770,wldMus:WLD790}[k];if(q&&q.rep){q.rep.o=rep.o[k];q.rep.at=[rep.o[k].g.position.x,rep.o[k].g.position.z];}}
  }catch(e){console.warn('박물관 마을',e);}finally{LOADING=l;}}
 // 가까운 큰길 찾아 잇기 (빈 칸으로만 · 물과 건물, 기찻길은 돌아감)
 function link(i,j,kind='brick',foot=0){const Q=[[i,j]],P=new Map([[key(i,j),null]]);let e=null;for(let h=0;h<Q.length&&h<60000;h++){const[a,b]=Q[h];for(const[p,q]of[[0,1],[1,0],[-1,0],[0,-1]]){const u=a+p,v=b+q,k=key(u,v);if(P.has(k))continue;const r=roads.get(k);if(r&&!r.tn&&!r.br&&(foot?/^lane/.test((RR[r.id]||{}).type):!(RKIND[(RR[r.id]||{}).type]||{}).foot)){e=[a,b];rep.link=RR[r.id].name;break;}if(r||occ.has(k)||isWater(cx(u),cz(v))||/low/.test(railAt(u,v))||abs(cx(u))>HX-6||abs(cz(v))>HZ-6)continue;if(u>=rep.i0-4&&u<rep.i0+W+4&&v>=rep.j0-4&&v<rep.j0+H+4)continue;P.set(k,[a,b]);Q.push([u,v]);}if(e)break;}
  if(!e){rep.bad.push(['길 잇기','길 없음']);return;}const L=[];for(let q=e;q;q=P.get(key(q[0],q[1])))L.push(q);L.reverse();
  // 꺾이는 곳마다 끊어 곧은 길로
  const dirs=L.map((q,n)=>{const p=L[n+1]||q,o=L[n-1]||q;return abs((n<L.length-1?p[0]:q[0])-(n<L.length-1?q[0]:o[0]))?'h':'v';}),cells=new Map();L.forEach(([a,b],n)=>cells.set(key(a,b),{i:a,j:b,idx:n,dir:dirs[n]}));const st={path:L,dirs,cells,w:1},bad=checkStroke(st);if(bad){rep.bad.push(['길 잇기',bad]);return;}(rep.road||(rep.road=[])).push([addStroke(kind,st,{name:'',noJoin:true}).id,L.length,rep.link]);}
 // 힐링 여행 메뉴 : 남문 앞에 서서 걸어 들어가기
 function visit(){if(!rep.at)return;if(grow270.active()||typeof MYHOME!=='undefined'&&MYHOME.on||typeof VOYAGE!=='undefined'&&VOYAGE.on){toast('지금 하던 것을 마친 뒤에 갈 수 있어요');return;}ALLEY510.stand((rep.i0+19.5)*CS,(rep.j0+H+5.4)*CS,PI);toast('앞으로 걸어 문을 지나면 박물관 마을이에요');}
 function start(){const m=document.getElementById('grow271menu');if(!m||!rep.at)return;const b=document.createElement('button');b.type='button';b.textContent='⭐ 박물관 마을 걷기';b.onclick=()=>{m.hidden=true;visit();};m.insertBefore(b,m.children[2]||null);}
 return{init,start,visit,rep,site,W,H,GATE,TALE,passOf};
})();
