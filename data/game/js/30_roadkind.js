// 내 땅 키우기 · 길 종류 · 길 표면 그림 (2.9.7)
//   · 아스팔트·보도블록·경계석 + 옛길 다섯 가지(흙길·박석길·조약돌길·자갈길·벽돌길)
//   · 그림은 index.html 이 미리 받아 둠(ROAD_IMG). 못 받으면 예전처럼 한 가지 색으로 칠함 (주소 끝 ?road=old 로 비교)
const RKIND={
  street:{surf:'asphalt',side:'walk',top:.11},
  dirt:{old:1,n:'흙길',surf:'dirt',side:'verge',top:.02,soft:.24,rut:1},
  slab:{old:1,n:'박석길',surf:'slab',side:'verge',top:.045,edge:1},
  cobble:{old:1,n:'조약돌길',surf:'cobble',side:'verge',top:.045,edge:1},
  gravel:{old:1,n:'자갈길',surf:'gravel',side:'verge',top:.02,soft:.17},
  brick:{old:1,n:'벽돌길',surf:'brick',side:'verge',top:.045,edge:1},
  lane:{old:1,foot:1,n:'골목 돌길',surf:'lane',side:'verge',top:.045,edge:1},
  palace:{old:1,foot:1,n:'성안 돌길',surf:'slab',side:'verge',top:.045,edge:1},   // 8.3 : 성 안 마을의 네모 박석길 (사람만)
  playway:{old:1,foot:1,n:'놀이 골목길',surf:'dirt',side:'verge',top:.02,soft:.20}};   // 5.1 : 놀이 골목길 (사람만 · 흙길)   // 3.1 : 사람만 다니는 한옥마을 골목 (2칸 · 넓은 것은 3칸)
{const I={dirt:['🟫','시골 마을 흙길'],slab:['🪨','넓적한 돌을 깐 길'],cobble:['🥔','동글동글한 돌길'],gravel:['▒','자박자박 자갈길'],brick:['🧱','붉은 벽돌길'],lane:['🏮','사람만 다녀요 · 좁은 골목엔 돌담이 저절로'],palace:['🪨','사람만 다녀요 · 성문 아래로도 지나가요'],playway:['🎈','사람만 다녀요 · 만국기와 바람개비, 골목 문이 저절로']};
 for(const k in I){const K=RKIND[k];RKIND[k+'2']=K;K.k=k;ROADCOL[k]=ROADCOL[k+'2']={dirt:[.62,.50,.35],slab:[.70,.68,.61],cobble:[.58,.56,.51],gravel:[.62,.59,.52],brick:[.66,.43,.35],lane:[.72,.66,.60],palace:[.70,.68,.61],playway:[.66,.54,.38]}[k];
  B[k]={cat:'road',n:K.n,ic:I[k][0],road:1,old:k,info:I[k][1]};B[k+'2']={cat:'road',n:'넓은 '+K.n,ic:I[k][0],road:2,old:k,hide:1,info:'2칸'};
  for(const w of['','2'])for(const t of['curve','free'])B[t+'_'+k+w]={cat:'road',n:(w?'넓은 ':'')+K.n,ic:I[k][0],tool:t,base:k+w,old:k,hide:1};}}
B.playway.img=B.playway2.img='data/game/road/playway.jpg';B.lane.road=2;B.lane2.road=3;B.lane2.info='3칸';
const roadKind=R=>RKIND[R&&R.type]||RKIND.street,isOldRoad=t=>!!(RKIND[t]&&RKIND[t].old);
const RTEX=(()=>{const T=THREE,IMG=window.ROAD_IMG||{},NM=['asphalt','walk','curb','dirt','slab','cobble','gravel','brick','verge','edge','plank','lane'],on=NM.every(n=>IMG[n])&&new URLSearchParams(location.search).get('road')!=='old';
 const tile={asphalt:2.6,walk:1.25,dirt:4.2,slab:3,cobble:2.7,gravel:2.4,brick:1.7,verge:2.3,lane:4};   // 그림 한 장이 덮는 길이 (1 = 10m)
 const tint={asphalt:[.72,.72,.72],curb:[.80,.80,.80],walk:[.78,.77,.77],slab:[.80,.78,.78],cobble:[.88,.86,.85],gravel:[.82,.80,.80],dirt:[.80,.78,.76],brick:[.94,.92,.92],lane:[.86,.84,.83],verge:[.84,.88,1.04],edge:[.80,.79,.78],plank:[.86,.84,.84]},Mt={},Tx={};
 function tex(n){if(Tx[n])return Tx[n];const t=new T.Texture(IMG[n]);t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;if(SOFT_ON)t.minFilter=T.LinearMipmapNearestFilter;t.anisotropy=SOFT_ON?1:8;return Tx[n]=t;}
 // 맨홀 뚜껑 · 빗물받이 · 점자블록 (한 장에 네 칸)
 function decal(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#55585c';g.fillRect(0,0,512,512);
  const man=(X,Y,q)=>{g.save();g.translate(X+128,Y+128);g.fillStyle='#7d8084';g.beginPath();g.arc(0,0,128,0,7);g.fill();g.fillStyle='#4c4f54';g.beginPath();g.arc(0,0,114,0,7);g.fill();g.fillStyle='#6d7176';g.beginPath();g.arc(0,0,106,0,7);g.fill();g.save();g.beginPath();g.arc(0,0,96,0,7);g.clip();
   for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){g.fillStyle='#4a4d52';if(q){g.fillRect(a*21-7,b*21-7,14,14);g.fillStyle='#868a90';g.fillRect(a*21-7,b*21-7,14,3);}else if((a+b)&1){g.fillRect(a*20-10,b*20-4,20,8);}else g.fillRect(a*20-4,b*20-10,8,20);}g.restore();g.fillStyle='#6d7176';g.beginPath();g.arc(0,0,30,0,7);g.fill();g.fillStyle='#3e4145';g.fillRect(-70,-5,14,10);g.fillRect(56,-5,14,10);g.restore();};man(0,0,0);man(256,0,1);
  g.fillStyle='#8b8e90';g.fillRect(0,256,256,128);g.fillStyle='#2b2d30';for(let k=0;k<9;k++)g.fillRect(16+k*26,274,14,92);g.fillStyle='#6c6f72';g.fillRect(8,314,240,10);   // 빗물받이
  g.fillStyle='#f0b83a';g.fillRect(256,256,256,256);for(let a=0;a<4;a++)for(let b=0;b<4;b++){const x=256+32+a*64,y=256+32+b*64;g.fillStyle='#c98f1f';g.beginPath();g.arc(x+3,y+4,20,0,7);g.fill();g.fillStyle='#ffd468';g.beginPath();g.arc(x,y,18,0,7);g.fill();}g.strokeStyle='#b88320';g.lineWidth=5;g.strokeRect(258,258,252,252);
  const t=new T.CanvasTexture(c);t.anisotropy=SOFT_ON?1:4;if(SOFT_ON)t.minFilter=T.LinearMipmapNearestFilter;return t;}
 // T이름 = 바닥에 까는 것 · O이름 = 그 위에 덧그리는 것 (같은 그림을 조금 어둡게 → 턱 아래 그늘·바퀴 자국)
 function mat(k){if(Mt[k])return Mt[k];const n=k.slice(1),up=k[0]!=='T'||n==='curb'||n==='edge',m=new T.MeshStandardMaterial({map:n==='decal'?decal():tex(n),vertexColors:true,roughness:.95,polygonOffset:true,polygonOffsetFactor:up?-3:-2,polygonOffsetUnits:up?-4:-2});m.color=roadMatA.color;m.emissive=n==='verge'?new T.Color(0):roadMatA.emissive;return Mt[k]=m;}
 // 아주 멀리서 볼 때 쓰는 한 가지 색 재질 (무늬가 한 점보다 작아져 똑같아 보이고, 그리는 셈은 가벼움)
 const AVG={asphalt:[.420,.439,.467],walk:[.765,.714,.671],curb:[.784,.765,.729]},Fm={};function flat(k){const n=k.slice(1),a=AVG[n];if(!a)return null;if(!Fm[k]){const m=mat(k).clone();m.map=null;m.color=new T.Color(1,1,1);m.emissive=roadMatA.emissive;m.userData.avg=new T.Color(...a);Fm[k]=m;}Fm[k].color.copy(roadMatA.color).multiply(Fm[k].userData.avg);return Fm[k];}
 const vary=(x,z)=>.965+.045*Math.sin(x*.31+1.7*Math.sin(z*.23))+.035*Math.sin(z*.41+x*.17),wet=r=>{for(const k in Mt)Mt[k].roughness=r;};
 return{on,tile,tex,mat,flat,vary,wet,tint:n=>tint[n]||[1,1,1]};})();

// 옛길 등 : 나무 기둥에 기와 갓을 씌운 한지등 (한 번에 그리기)
const oldBulbM=new THREE.MeshStandardMaterial({color:'#e9d6a6',emissive:'#000000'});
const[lOld,lOldB]=(()=>{const T=THREE,P=[],N=[],C=[],add=(g,c)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position.array,n=g.attributes.normal.array,k=new T.Color(c);for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i]);}for(let i=0;i<p.length/3;i++)C.push(k.r,k.g,k.b);},bx=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z),W='#6b4a31',W2='#7d5839',TL='#474b52';
 add(bx(.26,.10,.26,0,.05,0),'#a39c8e');add(bx(.10,1.86,.10,0,1.0,0),W);add(bx(.56,.07,.08,.20,1.72,0),W2);add(new T.CylinderGeometry(.018,.018,.34,4).rotateZ(-.85).translate(.14,1.58,0),W2);
 add(new T.ConeGeometry(.24,.13,4,1).rotateY(Math.PI/4).translate(0,1.99,0),TL);add(bx(.02,.10,.02,.40,1.65,0),'#3b3b3b');add(new T.ConeGeometry(.24,.13,4,1).rotateY(Math.PI/4).translate(.40,1.55,0),TL);add(bx(.25,.025,.25,.40,1.485,0),W2);add(bx(.23,.03,.23,.40,1.16,0),W2);for(const a of[-1,1])for(const b of[-1,1])add(bx(.022,.31,.022,.40+a*.098,1.325,b*.098),W);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));
 const a=new T.InstancedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),LMAX),b=new T.InstancedMesh(new T.BoxGeometry(.178,.30,.178).translate(.40,1.325,0),oldBulbM,LMAX);for(const m of[a,b]){m.count=0;m.frustumCulled=false;scene.add(m);}a.castShadow=true;return[a,b];})();

// ── 3.1 : 사람만 다니는 골목 (lane) ── 차는 들어오지 않고, 두 배 크기 한옥마을에 맞춰 사람도 골목 안쪽에서는 크게 (들머리에서 조금씩)
const LANES=(()=>{let sig='',F=null;const is=t=>t==='lane'||t==='lane2',foot=(i,j)=>{const r=roads.get(key(i,j));return!!(r&&RR[r.id]&&(RKIND[RR[r.id].type]||{}).foot);};
 function build(){const n=built.length+'/'+ROADGEN+'/'+roads.size;if(n===sig)return;sig=n;F=new Map();const Q=[],C=[];for(const R of Object.values(RR))if(R&&is(R.type)){for(const[k,r]of roads)if(r.id===R.id){const[i,j]=k.split(',').map(Number);C.push([i,j,k]);F.set(k,1e9);}}
  for(const[i,j,k]of C)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(roads.has(key(i+a,j+b))&&!foot(i+a,j+b)){F.set(k,0);Q.push([i,j]);break;}
  for(let h=0;h<Q.length;h++){const[i,j]=Q[h],d=F.get(key(i,j))+1;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(F.has(k)&&F.get(k)>d){F.set(k,d);Q.push([i+a,j+b]);}}}
  for(const[k,d]of F)F.set(k,Math.min(1,d/6));for(const o of built)if(B[o.k].big2&&!B[o.k].still)for(const[i,j]of cellsOf(o.k,o.i0,o.j0,o.rot))F.set(key(i,j),1);
  // 골목과 마당 사이 잔디·돌계단에서도 크기가 그대로 · 마을에서 멀어지면 조금씩 줄어듦
  let W=[...F];for(let r=1;r<9;r++){const N=new Map();for(const[k,f]of W){const c=k.indexOf(','),i=+k.slice(0,c),j=+k.slice(c+1),v=r<4?f:f-.2;if(v<=0)continue;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=key(i+a,j+b);if(F.has(q)||roads.has(q))continue;if(!(N.get(q)>=v))N.set(q,v);}}for(const[k,v]of N)F.set(k,v);W=[...N];}}
 // 그 자리에서 사람 크기 배수 (1 ~ 1.6)
 function k(x,z){build();if(!F.size)return 1;const u=x/CS-.5,v=z/CS-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;let s=0,w=0;for(const[p,q,g]of[[0,0,(1-a)*(1-b)],[1,0,a*(1-b)],[0,1,(1-a)*b],[1,1,a*b]]){const f=F.get(key(i+p,j+q));if(f!==undefined){s+=f*g;w+=g;}}return w>0?1+.6*s/w:1;}
 return{is,foot,k,lines:()=>RD.lines.filter(L=>is(L.R.type))};})();
