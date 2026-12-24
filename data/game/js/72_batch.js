// ════════════════════════════════════════════════════════════════
// 72. 같은 모양 한꺼번에 그리기 (1.1.0)
//   길을 다시 그릴 때마다 :
//   ① 도로명판 글씨 그림을 큰 그림(2048) 몇 장에 모아 붙이고, 판들을 한 덩어리로 (판마다 한 번씩 그리던 것 → 몇 번)
//   ② 굽은 길 띠·인도 띠·갈림목 바닥처럼 같은 재질 조각을 한 덩어리로
//   화면에 보이는 모양·색은 그대로
// ════════════════════════════════════════════════════════════════
const SIGN_TW=320,SIGN_TH=80,SIGN_PAD=3,SIGN_PAGE=2048;let signPages=[];
function mergeGeos(list){let n=0;for(const g of list)n+=g.attributes.position.count;if(!n)return null;const has=a=>list.every(g=>g.attributes[a]);
  const out=new THREE.BufferGeometry(),A={};for(const[a,s]of[['position',3],['normal',3],['color',3],['uv',2]])if(has(a))A[a]={arr:new Float32Array(n*s),s};
  let at=0;for(const g of list){for(const a in A)A[a].arr.set(g.attributes[a].array,at*A[a].s);at+=g.attributes.position.count;}
  for(const a in A)out.setAttribute(a,new THREE.BufferAttribute(A[a].arr,A[a].s));out.computeBoundingSphere();return out;}
// 3.0 : 한 번 자리를 잡은 도로명판은 그 자리를 계속 씀 → 길을 고칠 때 새 판만 그려 보냄 (전에는 길 한 칸만 바꿔도 큰 그림 몇 장을 처음부터 다시 그려 보냈음)
//   큰 그림은 그래픽 쪽에만 두고, 통째로 보내야 할 때만 종이 한 장(2048)을 돌려 가며 다시 그림
const SIGN_COLS=Math.floor(SIGN_PAGE/(SIGN_TW+SIGN_PAD)),SIGN_PER=SIGN_COLS*Math.floor(SIGN_PAGE/(SIGN_TH+SIGN_PAD)),signSlot=new Map(),signSheet={cv:null,g:null,own:null,v:0};let signGen=0,signTile=null;
const signXY=q=>[(q%SIGN_COLS)*(SIGN_TW+SIGN_PAD),Math.floor(q/SIGN_COLS)*(SIGN_TH+SIGN_PAD)],signImg=k=>k.growLazy?k.image:k;
function signPage(){const S={used:new Array(SIGN_PER).fill(null),v:0,mt:[null,null],fresh:[]},t=new THREE.CanvasTexture(null);t.anisotropy=4;
  Object.defineProperty(t,'image',{configurable:true,get(){const C=signSheet;if(!C.cv){C.cv=document.createElement('canvas');C.cv.width=C.cv.height=SIGN_PAGE;C.g=C.cv.getContext('2d');}
    if(C.own!==S||C.v!==S.v){C.own=S;C.v=S.v;C.g.clearRect(0,0,SIGN_PAGE,SIGN_PAGE);S.used.forEach((s,q)=>{if(!s)return;const[x,y]=signXY(q);C.g.drawImage(signImg(s.k),0,0,512,128,x,y,SIGN_TW,SIGN_TH);});}return C.cv;},set(){}});S.t=t;return S;}
function signSend(S){const L=S.fresh;S.fresh=[];if(!L.length)return;S.v++;if(!renderer.properties.get(S.t).__webglInit)return;if(L.length>36){S.t.needsUpdate=true;return;}   // 아직 안 보낸 그림이면 처음 그릴 때 통째로 감
  if(!signTile){const cv=document.createElement('canvas');cv.width=SIGN_TW+SIGN_PAD;cv.height=SIGN_TH+SIGN_PAD;signTile={cv,g:cv.getContext('2d'),t:new THREE.CanvasTexture(cv),p:new THREE.Vector2()};}
  const T=signTile;L.forEach((s,n)=>{const[x,y]=signXY(s.q);T.g.clearRect(0,0,T.cv.width,T.cv.height);T.g.drawImage(signImg(s.k),0,0,512,128,0,0,SIGN_TW,SIGN_TH);S.t.generateMipmaps=n===L.length-1;renderer.copyTextureToTexture(T.p.set(x,SIGN_PAGE-y-T.cv.height),T.t,S.t);});S.t.generateMipmaps=true;}
function batchSigns(){roadGroup.updateMatrixWorld(true);signGen++;
  const L=[];roadGroup.traverse(m=>{if(!m.isMesh||Array.isArray(m.material))return;const mt=m.material,mp=mt.map,im=mp&&(mp.growLazy||mp.image);if(!mt.isMeshBasicMaterial||!im||(im.w||im.width)!==512||(im.h||im.height)!==128||m.userData.batched)return;L.push([m,mp.growLazy?mp:mp.image]);});
  if(!L.length)return 0;const grp=new Map(),add=[],dirt=[],bb=new THREE.Box3();
  for(const[,k]of L){const s=signSlot.get(k);if(s)s.gen=signGen;else add.push(k);}
  let p=0,q=0;for(const k of add){if(signSlot.has(k))continue;for(;;){if(p>=signPages.length)signPages.push(signPage());const u=signPages[p].used[q];if(!u||u.gen!==signGen)break;if(++q>=SIGN_PER){q=0;p++;}}
    const S=signPages[p],o=S.used[q],s={k,p,q,gen:signGen,fresh:signGen};if(o)signSlot.delete(o.k);S.used[q]=s;S.fresh.push(s);signSlot.set(k,s);}
  for(const[m,k]of L){const s=signSlot.get(k),[x,y]=signXY(s.q),g=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone());g.applyMatrix4(m.matrixWorld);const uv=g.attributes.uv.array;
    if(s.fresh===signGen){bb.setFromBufferAttribute(g.attributes.position);const a=bb.min,b=bb.max,h=[(b.x-a.x)/2+.05,(b.y-a.y)/2+.05,(b.z-a.z)/2+.05];dirt.push([(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,Math.hypot(...h),...h]);}   // 글씨가 새로 그려진 판 (자리는 그대로여도 다시 그려야 함)
   
    for(let q=0;q<uv.length;q+=2){uv[q]=(x+uv[q]*SIGN_TW)/SIGN_PAGE;uv[q+1]=1-(y+SIGN_TH)/SIGN_PAGE+uv[q+1]*SIGN_TH/SIGN_PAGE;}
    if(g.attributes.color)g.deleteAttribute('color');const kk=s.p+'|'+(m.material.side===THREE.DoubleSide?1:0);if(!grp.has(kk))grp.set(kk,[]);grp.get(kk).push(g);
    m.parent&&m.parent.remove(m);m.material.dispose();}
  for(const S of signPages)signSend(S);
  for(const[kk,list]of grp){const[p,sd]=kk.split('|').map(Number),geo=mergeGeos(list),S=signPages[p];list.forEach(g=>g.dispose());if(!geo)continue;
    const mesh=new THREE.Mesh(geo,S.mt[sd]||(S.mt[sd]=new THREE.MeshBasicMaterial({map:S.t,alphaTest:.5,side:sd?THREE.DoubleSide:THREE.FrontSide})));mesh.userData.batched=1;roadGroup.add(mesh);}
  if(window.growDirt275)growDirt275(dirt);return L.length;}
// 같은 재질로 따로 그리던 길 조각들을 하나로
function batchRoadParts(){const by=new Map();for(const m of roadGroup.children.slice()){if(!m.isMesh||m.userData.batched)continue;const mt=m.material;if(mt!==roadMatB&&mt!==roadMatA&&!(typeof cvPadMat!=='undefined'&&mt===cvPadMat))continue;if(!by.has(mt))by.set(mt,[]);by.get(mt).push(m);}
  let n=0;for(const[mt,L]of by){if(L.length<2)continue;const gs=L.map(m=>{const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();m.updateMatrix();g.applyMatrix4(m.matrix);return g;});
    const geo=mergeGeos(gs);gs.forEach(g=>g.dispose());if(!geo)continue;for(const m of L){roadGroup.remove(m);m.geometry.dispose();}
    const mesh=new THREE.Mesh(geo,mt);mesh.receiveShadow=true;mesh.userData.batched=1;roadGroup.add(mesh);n+=L.length;}return n;}
{const _rr=rebuildRoads;rebuildRoads=function(){_rr();try{batchSigns();batchRoadParts();}catch(e){console.warn(e);}};}
try{batchSigns();batchRoadParts();}catch(e){console.warn(e);}
