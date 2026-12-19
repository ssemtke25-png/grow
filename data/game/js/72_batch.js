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
function batchSigns(){for(const t of signPages)t.dispose();signPages=[];roadGroup.updateMatrixWorld(true);
  const L=[];roadGroup.traverse(m=>{if(!m.isMesh||Array.isArray(m.material))return;const mt=m.material,im=mt.map&&mt.map.image;if(!mt.isMeshBasicMaterial||!im||im.width!==512||im.height!==128||m.userData.batched)return;L.push(m);});
  if(!L.length)return 0;const cols=Math.floor(SIGN_PAGE/(SIGN_TW+SIGN_PAD)),rows=Math.floor(SIGN_PAGE/(SIGN_TH+SIGN_PAD)),per=cols*rows,slot=new Map();
  const pages=[];const grp=new Map();
  for(const m of L){const im=m.material.map.image;let s=slot.get(im);
    if(!s){const k=slot.size,p=Math.floor(k/per),q=k%per;if(!pages[p]){const cv=document.createElement('canvas');cv.width=cv.height=SIGN_PAGE;pages[p]=cv;}
      const x=(q%cols)*(SIGN_TW+SIGN_PAD),y=Math.floor(q/cols)*(SIGN_TH+SIGN_PAD);pages[p].getContext('2d').drawImage(im,0,0,512,128,x,y,SIGN_TW,SIGN_TH);s={p,x,y};slot.set(im,s);}
    const g=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone());g.applyMatrix4(m.matrixWorld);const uv=g.attributes.uv.array;
    for(let q=0;q<uv.length;q+=2){uv[q]=(s.x+uv[q]*SIGN_TW)/SIGN_PAGE;uv[q+1]=1-(s.y+SIGN_TH)/SIGN_PAGE+uv[q+1]*SIGN_TH/SIGN_PAGE;}
    if(g.attributes.color)g.deleteAttribute('color');const kk=s.p+'|'+(m.material.side===THREE.DoubleSide?2:0);if(!grp.has(kk))grp.set(kk,[]);grp.get(kk).push(g);
    m.parent&&m.parent.remove(m);m.material.dispose();if(m.material.map)m.material.map.dispose();}
  const tex=pages.map(cv=>{const t=new THREE.CanvasTexture(cv);t.anisotropy=4;signPages.push(t);return t;});
  for(const[kk,list]of grp){const[p,sd]=kk.split('|').map(Number),geo=mergeGeos(list);list.forEach(g=>g.dispose());if(!geo)continue;
    const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex[p],alphaTest:.5,side:sd?THREE.DoubleSide:THREE.FrontSide}));mesh.userData.batched=1;roadGroup.add(mesh);}
  return L.length;}
// 같은 재질로 따로 그리던 길 조각들을 하나로
function batchRoadParts(){const by=new Map();for(const m of roadGroup.children.slice()){if(!m.isMesh||m.userData.batched)continue;const mt=m.material;if(mt!==roadMatB&&mt!==roadMatA&&!(typeof cvPadMat!=='undefined'&&mt===cvPadMat))continue;if(!by.has(mt))by.set(mt,[]);by.get(mt).push(m);}
  let n=0;for(const[mt,L]of by){if(L.length<2)continue;const gs=L.map(m=>{const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();m.updateMatrix();g.applyMatrix4(m.matrix);return g;});
    const geo=mergeGeos(gs);gs.forEach(g=>g.dispose());if(!geo)continue;for(const m of L){roadGroup.remove(m);m.geometry.dispose();}
    const mesh=new THREE.Mesh(geo,mt);mesh.receiveShadow=true;mesh.userData.batched=1;roadGroup.add(mesh);n+=L.length;}return n;}
{const _rr=rebuildRoads;rebuildRoads=function(){_rr();try{batchSigns();batchRoadParts();}catch(e){console.warn(e);}};}
try{batchSigns();batchRoadParts();}catch(e){console.warn(e);}
