// ════════════════════════════════════════════════════════════════
// 73. 보는 방식 (1.1.0) — 땅 모양·도시 규모·기능은 그대로, 보이는 것만 시원하게
//   · 길 : 밝은 회색 · 도로는 노란 겹 중앙선 · 대로는 흰 점선 차로 (교차로·횡단보도 칸은 비움)
//   · 인도 : 더 밝게 · 가로수(대로 가운데)는 한 가지 나무로 통일
//   · 학교·공원 : 낮은 나무 울타리 (정문 쪽은 비움)
//   · 학교 등 이름판 : 「초등학교」 → 앞길 이름을 딴 「도청초등학교」
//   · 안개는 더 멀리 (그늘 옅게·사람 크게·명판 크게는 앞 파일에서)
// ════════════════════════════════════════════════════════════════
ROADCOL.alley=[.7,.7,.68];ROADCOL.street=[.55,.57,.6];ROADCOL.blvd=[.55,.57,.6];
SIDECOL[0]=.88;SIDECOL[1]=.86;SIDECOL[2]=.8;
scene.fog.near=1200;scene.fog.far=3800;
{const _ta=treeAt;treeAt=function(g,x,z,s,c,seed){return _ta(g,x,z,s,c,seed!=null?'street':seed);};}

// ── 1. 차선 ── (2.7.7 : 31_roaddraw.js 한 곳에서만 그림 · 여기서 또 그려 중앙선이 세 줄로 보였음)

// ── 2. 학교·공원 울타리 (정문 쪽 가운데는 비움) ──
const FENCE_K=new Set(['elem','middle','high','kinder','daycare','park','parkS','play','field','tennis','jokgu']);
function fenceAround(g,k,rot){const[w,d]=dims(k,rot),W=w*CS,D=d*CS,f=FRONT[rot],x0=-W/2+.12,x1=W/2-.12,z0=-D/2+.12,z1=D/2-.12,H=.42,col='#b98a55',post='#8a6238';
  const side=(ax,az,bx,bz,gate)=>{const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,segs=gate?[[0,L/2-.9],[L/2+.9,L]]:[[0,L]];
    for(const[s0,s1]of segs){if(s1-s0<.2)continue;const cxm=ax+ux*(s0+s1)/2,czm=az+uz*(s0+s1)/2,len=s1-s0;for(const y of[.18,.36])box(g,ux?len:.06,.06,uz?len:.06,col,cxm,y,czm);
      const np=Math.max(1,Math.round(len/1.1));for(let q=0;q<=np;q++){const t=s0+len*q/np;box(g,.09,H,.09,post,ax+ux*t,H/2,az+uz*t);}}};
  side(x0,z1,x1,z1,f[1]===1);side(x0,z0,x1,z0,f[1]===-1);side(x0,z0,x0,z1,f[0]===-1);side(x1,z0,x1,z1,f[0]===1);}
{const _mb=makeBuilt;makeBuilt=function(k,i0,j0,rot){const R=_mb(k,i0,j0,rot);if(FENCE_K.has(k)){try{const fg=new THREE.Group();fenceAround(fg,k,rot);fg.position.y=R.m.position.y;R.g.add(fg);}catch(e){console.warn(e);}}return R;};}

// ── 3. 이름판 : 모형에 있던 「초등학교」 글씨판을 앞길 이름을 딴 이름으로 ──
const NAME_K=new Set(['elem','middle','high','library','post','admin','welfare','hospital','police','fire','hall','market','terminal']);
const NAMEC={};
function bldName(o,ad){let b=(ad.road.name||'').replace(/\d.*$/,'');const c=b.replace(/(대로|로|길)$/,'');if(c.length>=2)b=c;return(b||ad.road.name)+B[o.k].n;}   // 풍천1로 → 풍천 · 솔바람길 → 솔바람
function nameTex(t,bg,fg,w,h){const k=[t,bg,fg,w,h].join('|');if(NAMEC[k])return NAMEC[k];const cv=document.createElement('canvas'),r=w/h;cv.width=512;cv.height=Math.max(32,Math.round(512/r));const g=cv.getContext('2d');
  g.fillStyle=bg;g.fillRect(0,0,cv.width,cv.height);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let fs=Math.round(cv.height*.72);g.font=`bold ${fs}px sans-serif`;while(g.measureText(t).width>cv.width*.92&&fs>10){fs-=2;g.font=`bold ${fs}px sans-serif`;}
  g.fillText(t,cv.width/2,cv.height/2+2);return NAMEC[k]=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)});}
function setName(o){if(!NAME_K.has(o.k)||!o.m)return;let ad=null;if(o.road){ad=addressOf(o);}const want=ad&&ad.road&&ad.road.name?bldName(o,ad):'';if(o.nameKey===want)return;o.nameKey=want;
  const gen=B[o.k].n;o.m.traverse(m=>{if(!m.isMesh||!m.material||!m.material.map||!m.geometry.parameters)return;const key0=Object.keys(TXC).find(kk=>TXC[kk]===m.material||(m.userData.nm0===kk));if(!key0)return;
    const[t,w,h,bg,fg]=key0.split('|');if(t!==gen&&!m.userData.nm0)return;m.userData.nm0=key0;m.material=want?nameTex(want,bg,fg,+w,+h):TXC[key0];});
  if(o.chunked)markChunk(o);}
{const _sp=setPlate;setPlate=function(o){_sp(o);try{setName(o);}catch(e){console.warn(e);}};}
