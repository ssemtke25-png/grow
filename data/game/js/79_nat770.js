// ════════════════════════════════════════════════════════════════
// 79. 자연사박물관 (7.7.0) — 일곱 층, 표본 144점. 전시실 틀은 79_his730 의 HALL770 을 함께 씀
//   · 목록과 이야기 data/game/museum/nat.json, 그림판 n0~n6.webp (만드는 도구 : museumkit/nattext.py · hallmk.py)
//   · 모형은 수장고(grow-museum)에서 그때 받음 : 스미스소니언 국립자연사박물관 (CC0), 룩셈부르크 국립자연사박물관 (CC BY)
//   · 바깥 건물은 새 최고급 모형이 오기 전까지 쓰는 것
// ════════════════════════════════════════════════════════════════
const MUSB770=(()=>{   // 박물관 바깥 모습 짓기 (자연사 · 항공우주)
 const T=THREE,PI=Math.PI;
 const box=(g,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c));m.position.set(x,y+h/2,z);g.add(m);return m;},cyl=(g,c,x,y,z,r,h,r2=r,n=28)=>{const m=new T.Mesh(new T.CylinderGeometry(r2,r,h,n),M(c));m.position.set(x,y+h/2,z);g.add(m);return m;};
 const SM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),sculpt=(g,k,x,y,z,s,ry)=>{const m=new T.Mesh(EXT770(k),SM);m.position.set(x,y,z);m.scale.setScalar(s);m.rotation.y=ry;m.castShadow=true;g.add(m);return m;};
 function hall(g,P){const{wall,trim,glass,roof}=P;box(g,'#b5a88e',0,0,0,9.7,.12,9.7);box(g,'#c2b59b',0,.12,.2,9.3,.06,9.0);
  for(let i=0;i<4;i++)box(g,'#aa9d84',0,.18+i*.09,.62-i*.17,5.2-i*.12,.09,.34);
  box(g,wall,0,.18,-2.35,9.0,2.5,4.3);box(g,trim,0,2.68,-2.35,9.25,.16,4.55);box(g,'#c9bda6',0,.18,-2.35,9.12,.24,4.42);
  for(const e of[-1,1]){for(let i=0;i<3;i++){box(g,glass,e*(2.35+i*.82),.72,-.19,.56,1.5,.05);box(g,trim,e*(2.35+i*.82),.62,-.17,.68,.09,.12);box(g,trim,e*(2.35+i*.82),2.24,-.17,.68,.08,.10);}for(let i=0;i<4;i++)box(g,glass,e*4.51,.72,-.95-i*.92,.05,1.5,.56);box(g,roof,e*3.1,2.84,-2.35,2.7,.10,3.9);}
  box(g,wall,0,.18,-1.35,3.5,3.35,3.2);box(g,trim,0,3.53,-1.35,3.75,.16,3.45);box(g,glass,0,.55,.27,2.7,2.35,.05);for(const x of[-1.38,-.69,0,.69,1.38])box(g,trim,x,.5,.31,.09,2.5,.09);box(g,trim,0,1.62,.31,2.8,.08,.09);for(const x of[-1.62,1.62]){cyl(g,trim,x,.54,.42,.15,2.75,.13);box(g,trim,x,.46,.42,.42,.1,.42);box(g,trim,x,3.25,.42,.40,.1,.40);}box(g,'#6a4a35',0,.52,.33,.62,1.05,.05);}
 function done(g,k){mergeKeep(g);g.userData.native222=k;return g;}
 const mergeKeep=g=>{const S=g.children.filter(m=>m.material===SM||m.userData.keep);for(const m of S)g.remove(m);mergeModel(g);for(const m of S)g.add(m);};
 // 본보기 마을에 자리 잡기 : 미술관 가까이
 function place(k,name,off){const rep={};return{rep,init(){if(typeof DEMO==='undefined'||!DEMO||!DEMO_DC||built.some(o=>o.k===k||o.k===k+'2'))return;const l=LOADING;LOADING=true;try{const c=ART720&&ART720.rep.at||[-283,105];let b=null;
   // 7.9.2 : 문 앞 두 칸은 비어 있는 자리에만, 남의 문 앞도 막지 않게
   const yard=(k1,i0,j0,r)=>{const f=FRONT[r],L=[];for(const[i,j]of frontCells(k1,i0,j0,r))L.push([i,j],[i+f[0],j+f[1]]);return L;},no=new Set();for(const o of built)if(B[o.k].w*B[o.k].d>=16)for(const q of yard(o.k,o.i0,o.j0,o.rot))no.add(key(q[0],q[1]));
   const shut=(a,r)=>yard(k,a[0],a[1],r).some(q=>occ.has(key(q[0],q[1]))||isWater(cx(q[0]),cz(q[1])))||cellsOf(k,a[0],a[1],r).some(q=>no.has(key(q[0],q[1])));for(let i=-16;i<=16;i++)for(let j=-12;j<=12;j++)for(const r of[2,0,1,3]){const x=c[0]+off[0]+i*CS,z=c[1]+off[1]+j*CS;if(z<96)continue;const a=anchorFor(k,x,z,r),q=check(k,a[0],a[1],r);if(q.bad||shut(a,r))continue;const s=Math.hypot(x-c[0],z-c[1])+(q.hi-q.lo)*3+(r===2?0:4);if(!b||s<b.s)b={s,a,r};}if(b){const o=addBuilt(k,b.a[0],b.a[1],b.r,false);rep.at=[o.g.position.x,o.g.position.z];rep.o=o;if(typeof CABLE710!=='undefined'&&CABLE710&&!o.road){CABLE710.link(o,name);rebuildRoads();}}else console.warn('자리 없음',k);}catch(e){console.warn(k,e);}finally{LOADING=l;}}};}
 return{T,PI,box,cyl,sculpt,hall,done,place};
})();
const NAT770=typeof HALL770==='undefined'?null:HALL770({id:'natmus',key:'natMus',css:'nat770',json:'nat.json',at:'n',ls:'grow_nat1',w:'본 표본',quiz:{no:[]},dig:1,digL:['pre_si_e4518faa','pre_si_cf7ec85c','pre_si_5ea6957a','pre_si_d65c90e2','pre_si_28591049','pre_si_106e215b','pre_si_b2d18e5b','pre_si_33232812','pre_si_19a0e367','pre_si_6796319b','pre_si_d8c623be','pre_si_391660da'],real:'진짜 표본 스캔',
 hi:'자연사박물관이에요. 일곱 층에 화석과 표본 144점이 있어요',job:'표본 앞에 가만히 서면 천천히 돌아요. 누르면 손에 들고 보듯 돌려 볼 수 있답니다!',all:'표본을 모두 봤어요! 이제 우리 동네 자연 박사예요',
 src:'모형은 스미스소니언 국립자연사박물관이 자유 이용(CC0)으로 개방한 3D 스캔과, 룩셈부르크 국립자연사박물관이 공개한 스캔(CC BY)을 썼어요. 표본마다 출처를 적어 두었어요.',
 FL:[{n:'아주 오랜 생명',c:'#5c5a48',c2:'#3a392c',f:'f3',m:5},{n:'공룡의 시대',c:'#6d5a3c',c2:'#443722',f:'f3',m:0},{n:'젖먹이동물의 시대',c:'#75553f',c2:'#483224',f:'f2',m:0},{n:'빙하기',c:'#4b6a80',c2:'#2e4557',f:'f3',m:6},{n:'바닷속 세상',c:'#1f5a72',c2:'#133a4c',f:'f3',m:4},{n:'조개와 산호',c:'#2f6b70',c2:'#1d464b',f:'f3',m:4},{n:'물고기, 벌레, 풀',c:'#4e6a45',c2:'#30452a',f:'f2',m:5}]});
if(NAT770){const{T,PI,box,cyl,sculpt,hall,done,place}=MUSB770,STP=STATION520.plate,P=place('natMus','자연사길',[0,0]);NAT770.init=P.init;Object.assign(NAT770.rep,P.rep);NAT770.spot=P.rep;
 B.natMus={cat:'fun',n:'자연사박물관',ic:'🦕',w:5,d:5,job:14,svc:30,lv:0,img:'data/game/mini/tr_nat.jpg',info:'공룡과 매머드, 조개와 산호까지 144점을 봐요'};SVC_KIND.natMus='문화';ROLES.natMus=[['박물관장'],['자연 연구사',3],['해설사',4],['관람 안내원',6]];
 MAKE.natMus=()=>{const g=new T.Group();hall(g,{wall:'#e9dcc0',trim:'#b79f78',glass:'#5b8796',roof:'#6f9453'});
  const v=new T.Mesh(new T.CylinderGeometry(1.55,1.55,3.0,28,1,false,0,PI).rotateZ(PI/2).rotateX(-PI/2*0),M('#5a8a78'));v.rotation.y=PI/2;v.position.set(0,3.69,-1.35);v.scale.y=1;g.add(v);
  cyl(g,'#d8ccb4',-2.35,.18,3.0,1.95,.16,1.9);cyl(g,'#6f9a4c',-2.35,.34,3.0,1.72,.05);sculpt(g,'tri',-2.35,.40,3.0,1.32,-.5);
  cyl(g,'#d8ccb4',2.45,.18,3.0,1.85,.16,1.8);cyl(g,'#8fa88f',2.45,.34,3.0,1.62,.05);sculpt(g,'mam',2.45,.40,3.0,1.22,PI*.5+.5);
  STP(g,'자연사박물관',2.5,.36,0,3.02,.50,0,'#2f4b3c','#fff3d6');return done(g,'nat770');};
 if(typeof GAMEPIN!=='undefined')GAMEPIN.add('natmus',{n:'자연사박물관',hi:1,c:'#5b8a4a',p:'M4 17c0-5 3-8 7-8h2V6.500C13 4.600 14.500 3 16.500 3S20 4.500 20 6.500c0 1-.5 1.500-1.500 1.500H17v3c0 2 1 3 1 5v4h-2.500v-3h-5v3H8v-3c-1.500 0-2.500 1-4 0z'});}
