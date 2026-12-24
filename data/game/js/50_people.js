// 내 땅 키우기 · 주민 · 일정 · 걷기 · 바라는 것 (11-2)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ════════════════════════════════════════════════════════════════
//  11-2. 주민 : 집마다 늘 같은 식구 → 일터·학교 정하기 → 하루 일정대로 길 따라 오감
//   (집·길이 바뀌면 다시 짬 · 저장하지 않고 건물 자리로 매번 똑같이 만들어짐)
// ════════════════════════════════════════════════════════════════
const SUR='김이박최정강조윤장임한오서신권황안송류홍전고문손양배백허남노'.split('');
const GN1='민서지하준도윤예수현우연은채시유주원진아태성다소'.split(''),GN2='준연우서윤호아진민은현빈율원희수영린결훈혁'.split('');
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function hashStr(t){let h=2166136261;for(let n=0;n<t.length;n++){h^=t.charCodeAt(n);h=Math.imul(h,16777619);}return h>>>0;}
const pickR=(R,a)=>a[Math.floor(R()*a.length)];
function rolesFor(k){const n=B[k].job,L=ROLES[k];if(!L)return Array(n).fill('직원');const rest=L.slice(1),tw=rest.reduce((a,x)=>a+x[1],0);
  const want=rest.map(x=>x[1]/tw*(n-1)),fl=want.map(Math.floor);let left=n-1-fl.reduce((a,b)=>a+b,0);
  const ord=want.map((c,i)=>[c-fl[i],i]).sort((a,b)=>b[0]-a[0]);for(let q=0;q<left;q++)fl[ord[q%ord.length][1]]++;
  const items=[];rest.forEach((x,i)=>{for(let q=0;q<fl[i];q++)items.push([(q+.5)/fl[i],x[0]]);});items.sort((a,b)=>a[0]-b[0]);   // 반만 차도 골고루
  return [L[0][0],...items.map(x=>x[1])];}
// 길 칸 번호 · 이웃 · 거리판(목적지에서 몇 칸) · 길 찾기
let RI=new Map(),RC=[],NB=[],ROAD_COMPONENT=new Int32Array(0);const FIELD=new Map(),PATH=new Map(),POLY=new Map();
function indexRoads(){RI=new Map();RC=[];const NK=new Map(),nk=(i,j)=>(i+8192)*16384+j+8192;for(const k of roads.keys()){if(typeof ISL!=='undefined'&&ISL.has(k))continue;const c=k.indexOf(','),i=+k.slice(0,c),j=+k.slice(c+1);RI.set(k,RC.length);NK.set(nk(i,j),RC.length);RC.push([i,j]);}
  NB=RC.map(([i,j])=>{const o=[];let q=NK.get(nk(i+1,j));if(q!==undefined)o.push(q);q=NK.get(nk(i-1,j));if(q!==undefined)o.push(q);q=NK.get(nk(i,j+1));if(q!==undefined)o.push(q);q=NK.get(nk(i,j-1));if(q!==undefined)o.push(q);return o;});ROAD_COMPONENT=new Int32Array(RC.length).fill(-1);const queue=new Int32Array(RC.length);let component=0;
  for(let i=0;i<RC.length;i++){if(ROAD_COMPONENT[i]>=0)continue;let head=0,tail=0;queue[tail++]=i;ROAD_COMPONENT[i]=component;while(head<tail){for(const j of NB[queue[head++]])if(ROAD_COMPONENT[j]<0){ROAD_COMPONENT[j]=component;queue[tail++]=j;}}component++;}FIELD.clear();PATH.clear();POLY.clear();PATHC.clear();CVP.clear();townDirty=true;}   // 0.9.3 : 길이 바뀌면 칸 번호도 바뀌므로 칸 길 기억도 지움 (예전 칸 번호로 건물을 뚫고 가던 것)
function fieldFor(c){let f=FIELD.get(c);if(f)return f;f=new Int32Array(RC.length).fill(-1);const q=new Int32Array(RC.length);let h=0,t=0;f[c]=0;q[t++]=c;
  while(h<t){const a=q[h++];for(const b of NB[a])if(f[b]<0){f[b]=f[a]+1;q[t++]=b;}}FIELD.set(c,f);return f;}
const roadDist=(a,b)=>{if(a.door==null||b.door==null)return 1e9;const d=fieldFor(b.door)[a.door];return d<0?1e9:d*CS*1.1+2;};   // 0.7.1 : 길 따라 대략 거리 (빠름 · 실제 길은 지나갈 때 계산)
function onRoad(x,z){return roads.has(key(...cellOf(x,z)));}
function clearLine(a,b){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/.4),nx=-(b[1]-a[1])/(l||1)*.85,nz=(b[0]-a[0])/(l||1)*.85;   // 0.7 : 차 폭만큼 양옆도 길 위여야 곧게 폄 (모퉁이 질러가기 막기)
  for(let s=1;s<n;s++){const t=s/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(!onRoad(x,z)||!onRoad(x+nx,z+nz)||!onRoad(x-nx,z-nz))return false;}return true;}
// 0.7 : 오른쪽으로 같은 길 칸이 몇 개 더 있나 (넓은 길 → 오른쪽 끝 차로·인도로)
function laneM(x,z,nx,nz){const c=roads.get(key(...cellOf(x,z)));if(!c||c.cv)return 0;let m=0;while(m<3){const q=roads.get(key(...cellOf(x+nx*CS*(m+1),z+nz*CS*(m+1))));if(q&&q.id===c.id&&!q.cv)m++;else break;}return m;}
// 0.7 : 차는 건물 문 앞 점을 빼고 길 위 점만 따라감
function vpoly(p){if(p.v)return p.v;if(!p.C||p.C.length<2){const q=p.pts;return p.v=mkPoly(q.length>2?q.slice(1,-1):q);}const n=p.C.length-1,ln=Math.abs(Math.round(p.C[0].x*3+p.C[0].z*5+p.C[n].x*7+p.C[n].z*11))%5<2;return p.v=mkPoly(offsetLine(p.C,(a,b)=>hwOf(a,b)<3.9?LANE(a,b):ln?1.22:2.7,1));}   // 2.7.7 : 대로는 안쪽·바깥쪽 차로 가운데로 (전에는 차로 사이 점선을 밟고 달림)   // 0.9 : 차는 오른쪽 차로 가운데 (문 앞 점 없음)
const SIDEOFF=.76,CARLANE=.42;
function pathBetween(a,b){const k=a+'>'+b;let p=PATH.get(k);if(p!==undefined)return p;const f=fieldFor(b);if(f[a]<0){PATH.set(k,null);return null;}
  const cs=[a];let c=a;while(f[c]>0){for(const n of NB[c])if(f[n]===f[c]-1){c=n;break;}cs.push(c);}
  const pts=cs.map(n=>[cx(RC[n][0]),cz(RC[n][1])]),out=[pts[0]];let s=0;   // 곧게 펴기 (길 칸 위로만)
  while(s<pts.length-1){let e=s+1;while(e+1<pts.length&&e-s<10&&clearLine(pts[s],pts[e+1]))e++;out.push(pts[e]);s=e;}
  PATH.set(k,out);return out;}
const surfY=(x,z)=>RD.foot(x,z);   // 2.7.7 : 그려진 길 면과 똑같은 높이 (다리·터널 비탈에서 계단처럼 오르내리던 것 · 인도에 발이 묻히던 것)
const d2=(a,b)=>(a.g.position.x-b.g.position.x)**2+(a.g.position.z-b.g.position.z)**2;
function doorOf(o){o.door=null;if(!o.road||B[o.k].deco)return;
  // 2.7.8 : 앞쪽 가운데 칸부터 (전에는 맨 끝 칸이라 사람이 건물 모퉁이로 들어갔음)
  const F=frontCells(o.k,o.i0,o.j0,o.rot),[fi,fj]=FRONT[o.rot],px=o.g.position.x,pz=o.g.position.z,mid=(F.length-1)/2;
  for(const q of F.map((c,n)=>[Math.abs(n-mid),c]).sort((a,b)=>a[0]-b[0])){const[i,j]=q[1],n=RI.get(key(i,j));if(n===undefined||roads.get(key(i,j)).tn)continue;const x=cx(i),z=cz(j),c=v=>Math.max(-.95,Math.min(.95,v));
    o.door=n;o.doorPt=[x-fi*CS*.55+(fi?0:c(px-x)),z-fj*CS*.55+(fj?0:c(pz-z))];return;}
  for(const[i,j]of ringCells(o.k,o.i0,o.j0,o.rot).sort((a,b)=>(cx(a[0])-px)**2+(cz(a[1])-pz)**2-(cx(b[0])-px)**2-(cz(b[1])-pz)**2)){const n=RI.get(key(i,j));if(n===undefined||roads.get(key(i,j)).tn)continue;
    const x=cx(i),z=cz(j),dx=o.g.position.x-x,dz=o.g.position.z-z,l=Math.hypot(dx,dz)||1;o.door=n;o.doorPt=[x+dx/l*CS*.55,z+dz/l*CS*.55];return;}}
const reach=(h,o)=>h.door!=null&&o.door!=null&&ROAD_COMPONENT[h.door]===ROAD_COMPONENT[o.door];
// ════════════════════════════════════════════════════════════════
//  0.9 길 다니는 규칙 : 길 가운데 선을 먼저 구하고 → 차는 오른쪽 차로 가운데 · 사람은 인도 가운데로 (서로 다른 길)
//   · 가운데 선 : 길 칸을 따라가되 길 폭의 한가운데로 맞춤 (대로는 가운데 화단 선)
//   · 꺾이는 곳 : 두 줄이 만나는 점에서 꺾음 → 우회전은 작게 · 좌회전은 크게 · 사람은 모퉁이 인도를 돌고 옆길은 횡단보도 자리에서 건넘
// ════════════════════════════════════════════════════════════════
const PATHC=new Map();
function pathCells(a,b){const k=a+'>'+b;let p=PATHC.get(k);if(p!==undefined)return p;const f=fieldFor(b);if(f[a]<0){PATHC.set(k,null);return null;}
  const cs=[a];let c=a;while(f[c]>0){let nx=-1;for(const n of NB[c])if(f[n]===f[c]-1){nx=n;break;}if(nx<0)break;c=nx;cs.push(c);}PATHC.set(k,cs);return cs;}
function centerOf(n){const[i,j]=RC[n],r=roads.get(key(i,j));const R=r&&RR[r.id];let x=cx(i),z=cz(j);if(!R)return{x,z,hw:CS/2,id:-1};const hw=R.w*CS/2;
  if(!r.cv){const P=R.path&&R.path[r.idx];if(P){if(r.dir==='v')x=(P[0]+R.w/2)*CS;else z=(P[1]+R.w/2)*CS;}}return{x,z,hw,id:r.id,cv:r.cv,dir:r.dir};}
// 0.9.3 : 굽은 길 = 칸 가운데가 아니라 실제로 그려진 곡선 줄을 따라감 (차선·인도가 그림과 딱 맞음)
const CVP=new Map();
function cvChains(id){if(CVP.has(id))return CVP.get(id);const R=RR[id],segs=R?CV(R).map(c=>{const p=curvePts(c);p.ring=!!c.ring;return p;}):[];const out=[];
  for(const s of segs){if(s.ring){out.push(s);continue;}let ch=out.find(c=>!c.ring&&Math.hypot(c[c.length-1][0]-s[0][0],c[c.length-1][1]-s[0][1])<.4);if(ch){ch.push(...s.slice(1));continue;}
    ch=out.find(c=>!c.ring&&Math.hypot(c[0][0]-s[s.length-1][0],c[0][1]-s[s.length-1][1])<.4);if(ch){ch.unshift(...s.slice(0,-1));continue;}out.push(s.slice());}
  CVP.set(id,out);return out;}
function projL(L,x,z){let best=null;for(let s=0;s<L.length-1;s++){const a=L[s],b=L[s+1],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2)),px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(px-x,pz-z);if(!best||d<best.d)best={d,u:s+t,x:px,z:pz};}return best;}
function cvRun(id,p0,p1,hw){let best=null;for(const L of cvChains(id)){const A=projL(L,p0.x,p0.z),Bq=projL(L,p1.x,p1.z);if(!A||!Bq)continue;const sc=Math.max(A.d,Bq.d);if(!best||sc<best.sc)best={sc,L,A,B:Bq};}
  if(!best||best.sc>hw+CS)return null;const{L,A,B:Bq}=best,n=L.length-1,pts=[[A.x,A.z]];
  if(!L.ring){if(Bq.u>=A.u){for(let s=Math.floor(A.u)+1;s<Bq.u;s++)pts.push(L[s]);}else{for(let s=Math.ceil(A.u)-1;s>Bq.u;s--)pts.push(L[s]);}}
  else{const fw=((Bq.u-A.u)%n+n)%n;if(fw<=n/2){for(let s=Math.floor(A.u)+1;s-A.u<fw;s++)pts.push(L[s%n]);}else{for(let s=Math.ceil(A.u)-1;A.u-s<n-fw;s--)pts.push(L[((s%n)+n)%n]);}}
  pts.push([Bq.x,Bq.z]);return pts.map(([x,z])=>({x,z,hw,id,cv:true,ex:true}));}
function centerLine(cs){const C0=[];for(const n of cs){const c=centerOf(n),l=C0[C0.length-1];if(l&&Math.hypot(c.x-l.x,c.z-l.z)<.6){l.hw=Math.max(l.hw,c.hw);continue;}C0.push(c);}
  // 2.7.8 : 곧은 길끼리 꺾이는 곳은 두 가운데줄이 만나는 점에서 꺾음 (비스듬히 가로지르거나 조금 지나쳤다 되돌아오던 것)
  {const K=[];for(const c of C0){const l=K[K.length-1];if(l&&!l.cv&&!c.cv&&l.dir&&c.dir&&l.dir!==c.dir){const p=l.dir==='v'?{x:l.x,z:c.z}:{x:c.x,z:l.z},k=K[K.length-2];if(k&&!k.cv&&k.dir===l.dir&&(l.x-k.x)*(p.x-l.x)+(l.z-k.z)*(p.z-l.z)<0)K.pop();K.push({...p,hw:Math.max(l.hw,c.hw),id:c.id,dir:c.dir});}K.push(c);}C0.splice(0,C0.length,...K);}
  let C=[];for(let q=0;q<C0.length;){if(!C0[q].cv||C0[q].id<0){C.push(C0[q]);q++;continue;}let r=q;while(r+1<C0.length&&C0[r+1].cv&&C0[r+1].id===C0[q].id)r++;
    const run=cvRun(C0[q].id,C0[q],C0[r],C0[q].hw);
    if(run){const sl=(c)=>c&&!c.cv&&c.dir?(c.dir==='v'?[0,1]:[1,0]):null,meet=(pt,d,i0)=>{   // 0.9.4 : 곧은 길 ↔ 굽은 길 이음점 = 곧은 길 가운데줄이 곡선과 만나는 곳 (비스듬히 가로지르던 것)
        let best=null;for(const Lc of cvChains(C0[q].id)){const A=projL(Lc,run[i0].x,run[i0].z);if(!A||A.d>.5)continue;const u0=Math.floor(A.u);for(let s=Math.max(0,u0-12);s<=Math.min(Lc.length-1,u0+12);s++){const v=Lc[s],dd=Math.abs((v[0]-pt.x)*d[1]-(v[1]-pt.z)*d[0]);if(!best||dd<best.dd)best={dd,v};}}
        if(best&&best.dd<.6){run[i0].x=best.v[0];run[i0].z=best.v[1];}};
      const dp=sl(C0[q-1]),dn=sl(C0[r+1]);if(dp)meet(C0[q-1],dp,0);if(dn)meet(C0[r+1],dn,run.length-1);C.push(...run);}
    else C.push(...C0.slice(q,r+1));q=r+1;}
  C=C.filter((c,q)=>!q||Math.hypot(c.x-C[q-1].x,c.z-C[q-1].z)>.05);
  for(let it=0;it<2;it++)for(let q=1;q<C.length-1;q++)if(C[q].cv&&!C[q].ex){C[q].x=(C[q-1].x+2*C[q].x+C[q+1].x)/4;C[q].z=(C[q-1].z+2*C[q].z+C[q+1].z)/4;}   // 굽은 길은 매끈하게
  const out=[C[0]];for(let q=1;q<C.length-1;q++){const a=out[out.length-1],b=C[q],c=C[q+1],cr=(b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x);if(Math.abs(cr)>.08||b.hw!==a.hw)out.push(b);}   // 곧은 곳의 점은 뺌
  if(C.length>1)out.push(C[C.length-1]);return out;}
// 가운데 선을 옆으로 밀어 새 선 만들기 (offs[q] = q번째 구간을 얼마나 · side = +1 오른쪽 / -1 왼쪽)
function offsetLine(C,offOf,side){if(C.length<2){const c=C[0];return[[c.x,c.z],[c.x+.01,c.z]];}const D=[];for(let q=0;q<C.length-1;q++){const dx=C[q+1].x-C[q].x,dz=C[q+1].z-C[q].z,l=Math.hypot(dx,dz)||1;D.push([dx/l,dz/l,offOf(C[q],C[q+1])*(Array.isArray(side)?side[q]:side)]);}
  const P=(q,u)=>{const c=u?C[q+1]:C[q],d=D[q];return[c.x-d[1]*d[2],c.z+d[0]*d[2]];},out=[P(0,0)];
  for(let q=1;q<D.length;q++){const a=P(q-1,1),b=P(q,0),d0=D[q-1],d1=D[q],cr=d0[0]*d1[1]-d0[1]*d1[0];
    if(Math.abs(cr)<.15){out.push([(a[0]+b[0])/2,(a[1]+b[1])/2]);continue;}
    const t=((b[0]-a[0])*d1[1]-(b[1]-a[1])*d1[0])/cr,m=[a[0]+d0[0]*t,a[1]+d0[1]*t];if(Math.hypot(m[0]-C[q].x,m[1]-C[q].z)>Math.abs(d0[2])*2.5+2){out.push(a,b);}else out.push(m);}
  out.push(P(D.length-1,1));return out;}
const hwOf=(a,b)=>b?Math.min(a.hw,b.hw):a.hw,LANE=(a,b)=>Math.max(.25,(hwOf(a,b)-SIDEW)*.5),WALK=(a,b)=>Math.max(.3,hwOf(a,b)-SIDEW/2);   // 0.9.3 : 넓은 길 → 좁은 길로 들어가는 토막은 좁은 길 폭으로
const sideOf=(C,q,pt)=>{const a=C[q],b=C[q+1]||C[q];const dx=b.x-a.x,dz=b.z-a.z;return(-dz*(pt[0]-a.x)+dx*(pt[1]-a.z))>=0?1:-1;};
const mkPoly=pts=>{const cum=[0];for(let n=1;n<pts.length;n++)cum.push(cum[n-1]+Math.hypot(pts[n][0]-pts[n-1][0],pts[n][1]-pts[n-1][1]));return{pts,cum,len:cum[cum.length-1]};};
// 0.9.4 : 길 건너편 문으로 갈 때 횡단보도 고르기 — 도착 길의 길 중간 횡단보도 중 도착 문에서 가장 가까운 곳.
//   교차로 횡단보도가 더 가까우면 null (교차로에서 건넘) · 너무 많이 돌아가면 null
function viaCrosswalk(a,b,cs,s0){const rb=roads.get(key(...RC[b.door]));if(!rb)return null;const L=MIDR.get(rb.id);if(!L)return null;const fb=fieldFor(b.door);
  let jd=-1;for(let n=cs.length-1;n>=0;n--){const[i,j]=RC[cs[n]],r=roads.get(key(i,j));let J=false;for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=roads.get(key(i+x,j+y));if(q&&r&&q.id!==r.id&&!q.tn){J=true;break;}}if(J){jd=cs.length-1-n;break;}}
  let sp=-1,sd=1e9;for(const k of L){const n=RI.get(k);if(n===undefined||fb[n]<0)continue;if(fb[n]<sd){sd=fb[n];sp=n;}}
  if(sp<0||(jd>=0&&jd<sd))return null;const fa=fieldFor(sp)[a.door];if(fa<0||fa+sd>cs.length+30)return null;
  const c1=pathCells(a.door,sp),c2=pathCells(sp,b.door);if(!c1||!c2)return null;const C1=centerLine(c1),C2=centerLine(c2);if(!C1.length||!C2.length)return null;
  const side1=C1.length>1?sideOf(C1,0,a.doorPt):s0,side2=C2.length>1?sideOf(C2,C2.length-2,b.doorPt):-s0;
  const L1=C1.length>1?offsetLine(C1,WALK,side1):[],L2=C2.length>1?offsetLine(C2,WALK,side2):[];if(!L1.length&&!L2.length)return null;
  return[a.doorPt,...L1,...L2,b.doorPt];}
function polyFor(a,b){const k=a.uid+'>'+b.uid;let p=POLY.get(k);if(p!==undefined)return p;let cs;
  if(B[b.k].pop&&!B[a.k].pop){const q=pathCells(b.door,a.door);cs=q&&q.slice().reverse();}else cs=pathCells(a.door,b.door);   // 집으로 = 거꾸로
  if(!cs){POLY.set(k,null);return null;}
  const C=centerLine(cs);let pts;
  if(C.length<2){pts=[a.doorPt,[C[0].x,C[0].z],b.doorPt];}
  else{const s0=sideOf(C,0,a.doorPt),s1=sideOf(C,C.length-2,b.doorPt);   // 사람 : 출발한 문 쪽 인도로 걷다가
    if(s1===s0)pts=[a.doorPt,...offsetLine(C,WALK,s0),b.doorPt];
    else if(pts=viaCrosswalk(a,b,cs,s0)){}   // 0.9.4 : 가까운 길 중간 횡단보도로 건넘 (조금 돌아가더라도)
    else{   // 0.9.2 : 도착 문이 건너편이면 마지막 교차로를 막 지난 곳(횡단보도)에서 길을 똑바로 가로질러 건넘 · 교차로가 없으면 도착 직전에 똑바로 건넘
      const q=C.length-2,A=C[q],Bn=C[q+1],L=Math.hypot(Bn.x-A.x,Bn.z-A.z)||1,dx=(Bn.x-A.x)/L,dz=(Bn.z-A.z)/L;
      const e=q>0?Math.min(C[q-1].hw-.1,L*.5):Math.max(L*.5,L-1.5),X={x:A.x+dx*e,z:A.z+dz*e,hw:A.hw,id:A.id};
      pts=[a.doorPt,...offsetLine([...C.slice(0,q+1),X],WALK,s0),...offsetLine([X,Bn],WALK,s1),b.doorPt];}}
  p=mkPoly(pts);p.C=C;POLY.set(k,p);return p;}

let RES=[],RES_ID=new Map(),WORKS=[],townDirty=true,planOf=-1,uidN=0,watch=null;
const SHIRT=['#e65a5a','#f2a33a','#f2d03a','#5bbf6a','#3a9ad9','#7a6ad9','#e67ab0','#ffffff','#4a5568','#2fb3a8'],PANTS=['#2b3d66','#3b3b3b','#5a4632','#6b7a99','#1f1f1f'],HAIR=['#1f1a16','#3a2a20','#5a3a22'];
// 한 집 식구 : 단독·한옥은 한 가족, 빌라·아파트는 여러 가구
function makePeople(h){const b=B[h.k],R=rng(hashStr(h.k+'@'+h.i0+','+h.j0)),P=[];let left=Math.max(1,Math.round(b.pop*occOf(h))),hh=0;h.occ=left/b.pop;   // 0.7 : 아파트·빌라는 만족도 따라 일부만 참
  while(left>0){const n=b.pop<=4?left:Math.min(left,[1,2,2,3,3,4,4,4][Math.floor(R()*8)]);left-=n;hh++;const sur=pickR(R,SUR),ages=[];
    if(n===1)ages.push(R()<.65?22+R()*14:65+R()*17);
    else if(n===2){const t=R();if(t<.45){const a=26+R()*14;ages.push(a,a-3+R()*6);}else if(t<.85){const a=62+R()*16;ages.push(a,a-3+R()*6);}else{const a=32+R()*10;ages.push(a,1+R()*Math.min(15,a-27));}}
    else{const a=30+R()*16;ages.push(a,a-3+R()*6);const kids=n-2-(n===4&&R()<.2?1:0);for(let q=0;q<kids;q++)ages.push(1+R()*Math.min(16,a-27));if(ages.length<n)ages.push(66+R()*14);}
    const smallKid=ages.some(a=>a<6);
    ages.forEach((a0,q)=>{const age=Math.round(a0),id=`${h.k}@${h.i0},${h.j0}#${P.length}`;
      const kind=age<6?'baby':age<13?'elem':age<16?'middle':age<18?'high':age>=65?'old':(q===1&&smallKid&&R()<.35)?'care':'work';
      P.push({id,name:(q===0||age<20?sur:pickR(R,SUR))+pickR(R,GN1)+pickR(R,GN2),age,kind,home:h,hh,R:R(),
        sp:kind==='old'?.75:age<16?.85:.95,dog:age>=25&&age<78&&hashStr(id+'dog')%6===0?1+hashStr(id+'dn')%50:0,c:[pickR(R,SHIRT),pickR(R,PANTS),age>=65?'#c9c9c9':pickR(R,HAIR)],sc:age<6?.35:age<13?.43:age<16?.52:.6});});}
  return P;}
// 1.2.6: exact nearest-six cache. Invalidate on road changes, removals or reordered destinations.
let nearRoad=null,nearLists={},nearDoors={},nearCache=new WeakMap();
function prepareNear(CL){
  if(nearRoad!==RI){nearRoad=RI;nearLists={};nearDoors={};nearCache=new WeakMap();}
  const changes={};for(const c in CL){const old=nearLists[c],list=CL[c];let prefix=!!old&&old.length<=list.length;
    if(prefix)for(let i=0;i<old.length;i++)if(old[i]!==list[i]||nearDoors[c][i]!==list[i].door){prefix=false;break;}
    changes[c]={old,list,prefix};nearLists[c]=list;nearDoors[c]=list.map(o=>o.door);}
  return changes;
}
function nearestSix(h,c,change,cache){const prev=cache[c],reuse=change.prefix&&prev&&prev.list===change.old&&prev.door===h.door;
  const S=reuse?prev.best.slice():[],L=change.list;for(let n=reuse?change.old.length:0;n<L.length;n++){const o=L[n];if(!reach(h,o))continue;const d=d2(h,o);let i=S.length;while(i>0&&S[i-1][0]>d)i--;if(i<6){S.splice(i,0,[d,o]);if(S.length>6)S.pop();}}
  cache[c]={list:L,door:h.door,best:S};return S.map(x=>x[1]);}
// 1.2.7: retain immutable distance ordering across residential-only changes.
let jobRoad=null,jobWorks=[],jobDoors=[],jobOrderCache=new WeakMap(),jobPairs=0;
function prepareJobOrder(works){
  if(jobRoad!==RI||jobWorks.length!==works.length||works.some((w,i)=>w!==jobWorks[i]||w.door!==jobDoors[i])){
    jobRoad=RI;jobWorks=works.slice();jobDoors=works.map(w=>w.door);jobOrderCache=new WeakMap();jobPairs=0;
  }
  // Reset bounded cache before a new rebuild, never during assignment.
  if(jobPairs>=250000){jobOrderCache=new WeakMap();jobPairs=0;}
}
function orderedJobs(home,works){
  const old=jobOrderCache.get(home);if(old&&old.door===home.door)return old.list;
  const list=works.map(w=>[d2(home,w),w]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  if(jobPairs+list.length<=250000){jobOrderCache.set(home,{door:home.door,list});jobPairs+=list.length;}
  return list;
}
let townTask=null,committedRoad=null,committedBuildings=new Set(),townSlices=0,townMaxSlice=0;
function* townSteps(snapshot){
  const nextRES=[],nextID=new Map(),homeData=new Map(),staff=new Map(),roles=new Map(),pupils=new Map(),excluded=new Set();
  for(const o of snapshot){doorOf(o);yield;}
  if(typeof buildZones==='function')buildZones();   // 0.9 : 문 위치가 정해진 뒤 어린이 보호구역
  const homes=snapshot.filter(o=>B[o.k].pop&&o.door!=null),dest=snapshot.filter(o=>!B[o.k].pop&&!B[o.k].deco&&o.door!=null);
  const works=dest.filter(o=>B[o.k].job);
  for(const o of works){roles.set(o,rolesFor(o.k));staff.set(o,[]);yield;}
  buildGates();const allHomes=homes.slice();const gateComponents=new Set(GATES.map(G=>ROAD_COMPONENT[G.door]));   // 0.7 : 바깥길이 있으면 바깥과 이어진 집에만 사람이 삶
  if(GATES.length)for(let n=homes.length-1;n>=0;n--){const h=homes[n];if(!gateComponents.has(ROAD_COMPONENT[h.door])){excluded.add(h);homes.splice(n,1);}yield;}
  const CL={hosp:o=>o.k==='hospital',mart:o=>o.k==='mart'||o.k==='market'||o.k==='hmart',pool:o=>o.k==='pool',fun:o=>B[o.k].cat==='fun'||B[o.k].land,shop:o=>B[o.k].cat==='shop',admin:o=>o.k==='admin',daycare:o=>o.k==='daycare'||o.k==='kinder',elem:o=>o.k==='elem',middle:o=>o.k==='middle',high:o=>o.k==='high'};
  for(const c in CL){const f=CL[c];CL[c]=dest.filter(f);}   // 0.7.1 : 종류별 목록은 한 번만 · 집마다 가까운 6곳만 (길 바꿀 때 덜 멈춤)
  const nextCat={...CL,stop:snapshot.filter(o=>o.k==='busstop'&&o.door!=null)};
  const changes=prepareNear(CL);
  for(const h of homes){let cache=nearCache.get(h);if(!cache){cache={};nearCache.set(h,cache);}const near={};for(const c in CL){near[c]=nearestSix(h,c,changes[c],cache);yield;}
    const oldOcc=h.occ,people=makePeople(h),occupancy=h.occ;h.occ=oldOcc;homeData.set(h,{near,people,occupancy});for(const r of people){nextRES.push(r);nextID.set(r.id,r);}yield;}
  // 일자리 : 길로 갈 수 있는 가장 가까운 빈자리
  const order=nextRES.map(r=>[hashStr(r.id+'j'),r]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);   // 순서 섞기 → 한 집 식구가 다 같은 가게로 몰리지 않게
  // 1.2.5: keep one ordered candidate list per home for this rebuild.
  // Vacancies only decrease during assignment, so a cursor never skips a future vacancy.
  prepareJobOrder(works);const jobCandidates=new Map(),jobsByComponent=new Map();
  for(const w of works){const c=ROAD_COMPONENT[w.door];let list=jobsByComponent.get(c);if(!list)jobsByComponent.set(c,list=[]);list.push(w);}
  for(const r of order){
    if(r.kind==='work'){let candidates=jobCandidates.get(r.home);if(!candidates){const list=orderedJobs(r.home,jobsByComponent.get(ROAD_COMPONENT[r.home.door])||[]);candidates={list,i:0};jobCandidates.set(r.home,candidates);}const list=candidates.list;while(candidates.i<list.length&&staff.get(list[candidates.i]).length>=B[list[candidates.i].k].job)candidates.i++;const best=candidates.i<list.length?list[candidates.i]:null;
      if(best){r.work=best;r.role=roles.get(best)[staff.get(best).length];staff.get(best).push(r);}}
    if(r.kind==='baby'||r.kind==='elem'||r.kind==='middle'||r.kind==='high'){const s=homeData.get(r.home).near[r.kind==='baby'?'daycare':r.kind][0];if(s&&(r.kind!=='baby'||r.age>=1)){r.school=s;pupils.set(s,(pupils.get(s)||0)+1);}}yield;}
  jobCandidates.clear();
  // 기분 : 집 만족도 ± 내 사정
  let vac=0,seek=0;for(const w of works)vac+=B[w.k].job-staff.get(w).length;
  const vf=Math.min(1,320/Math.max(1,nextRES.length));const wf=Math.min(1,WSHOW/Math.max(1,nextRES.length));   // 1.0.6 : 사람이 많으면 화면엔 일부만 걸어 다님 (숫자는 그대로)
  for(const r of nextRES){let m=r.home.hap||50;const why=[],g=r.home.got||[],farWork=r.work&&farWorkExact(r.home,r.work);
    if(r.kind==='work'){if(r.work){m+=5;why.push('일이 있어 든든해요');if(farWork){m-=6;why.push('일터가 좀 멀어요');}}else{seek++;m-=12;why.push('일자리를 찾고 있어요');}}
    if(r.kind==='elem'||r.kind==='middle'||r.kind==='high'){if(r.school)why.push('학교에 걸어서 다녀요');else{m-=8;why.push('다닐 학교가 없어요');}}
    if(r.kind==='baby'&&!r.school&&r.age>=1)why.push('가까운 어린이집이 있으면 좋겠어요');
    why.push(g.includes('쉼터')?'공원이 가까워 좋아요':'근처에 공원이 있으면 좋겠어요');
    if(r.home.noise)why.push('공장 소리에 잠을 못 자요');if(g.includes('문화'))why.push('가까이 볼거리가 있어 좋아요');
    if(g.includes('치안'))why.push('경찰서가 가까워 든든해요');if(g.includes('보건'))why.push('보건소가 가까워요');
    const W=[],add=t=>{if(!W.includes(t))W.push(t);};
    if(r.kind==='work'&&!r.work)add('💼 일자리');if((r.kind==='elem'||r.kind==='middle'||r.kind==='high')&&!r.school)add({elem:'🏫 초등학교',middle:'🎒 중학교',high:'🎓 고등학교'}[r.kind]);
    if(r.kind==='baby'&&!r.school&&r.age>=1)add('🧸 어린이집');if(r.kind==='old'&&!g.includes('보건'))add('🏥 보건소');
    if(r.work){if(farWork)add('🚶 가까운 일터');}
    for(const[kd,t]of[['쉼터','🌳 공원'],['보건','🏥 보건소'],['치안','🚓 경찰서'],['소방','🚒 소방서'],['행정','🏛 행정복지센터'],['교통','🚏 버스정류장'],['문화','🎭 도서관·공연장'],['복지','🤝 사회복지관']])if(!g.includes(kd))add(t);
    const sh=homeData.get(r.home).near.shop[0];if(!sh||d2(r.home,sh)>(25*CS)**2)add('🏪 가까운 가게');
    r.wants=W;
    r.mood=Math.max(0,Math.min(100,Math.round(m+(r.R-.5)*8)));r.why=why.slice(0,3);r.vis=hashStr(r.id+'v')/4294967296<vf;r.wv=hashStr(r.id+'wv')/4294967296<wf;r.car=(r.kind==='work'||r.kind==='care'||(r.kind==='old'&&r.age<75))&&hashStr(r.id+'car')%100<([40,50,58,66][TOWN_LV]||50);r.cc=CARC[hashStr(r.id+'cc')%CARC.length];yield;}
  // Publish a consistent resident snapshot only after all calculations finish.
  // Keep the previous day's valid trips visible while the new daily plan is prepared.
  if(committedRoad===RI)for(const r of nextRES){const old=RES_ID.get(r.id);if(old&&old.home===r.home&&old.work===r.work&&old.school===r.school&&old.trips?.every(t=>[t.a,t.to].every(o=>o.k==='gate'||occ.get(key(o.i0,o.j0))===o)))r.trips=old.trips;}
  POLY.clear();RES=nextRES;RES_ID=nextID;WORKS=works;planOf=-1;dayTask=null;
  committedRoad=RI;committedBuildings=new Set(snapshot);TOWNCAT=nextCat;
  for(const o of snapshot){o.staff=staff.get(o)||null;o.pupils=pupils.get(o)||0;o.people=null;if(roles.has(o))o.roles=roles.get(o);}
  for(const h of allHomes){h.noGate=excluded.has(h);const d=homeData.get(h);if(d){h.near=d.near;h.people=d.people;h.occ=d.occupancy;}}
  document.getElementById('sVac').textContent=WORKS.length||seek?`(빈자리 ${vac}${seek?` · 일 찾는 ${seek}명`:''})`:'';
  // 고른 것 다시 잇기
  if(sel&&sel.res){const nr=RES_ID.get(sel.res.id);if(nr)showInfo({res:nr});else closeInfo();}else if(sel)showInfo(sel);
  if(watch)watch=RES_ID.get(watch.id)||null;
  buildBuses();
  if(GATES.length){POP=RES.length;document.getElementById('sPop').textContent=POP.toLocaleString();if(!LOADING)updateLevel();}   // 실제로 사는 사람 수
  newHomes(homes);homeSigns(allHomes);parkCars();placeCats();svcDay=-1;lightTick(true);}
function farWorkExact(a,b){
  if(!reach(a,b))return true;
  const A=RC[a.door],Z=RC[b.door];
  if((Math.abs(A[0]-Z[0])+Math.abs(A[1]-Z[1]))*CS*1.1+2>120)return true;
  return roadDist(a,b)>120;
}
function buildTown(){
  if(townTask&&(townTask.road!==RI||(townDirty&&townTask.snapshot.some(o=>occ.get(key(o.i0,o.j0))!==o)))){townTask=null;townDirty=true;}
  if(!townTask){if(!townDirty)return;townDirty=false;dayTask=null;const snapshot=built.slice();townTask={road:RI,snapshot,iter:townSteps(snapshot)};}
  const begin=performance.now(),limit=begin+(QUAL==='low'?3:6);let step;
  do{step=townTask.iter.next();if(step.done){townTask=null;break;}}while(performance.now()<limit);
  townSlices++;townMaxSlice=Math.max(townMaxSlice,performance.now()-begin);
}
// 하루 일정 (그날 처음 한 번 짬) · 2.7.8 새로 짬
//   전에는 : 집에서 가장 가까운 세 곳만 골라 갔다가 그대로 돌아옴
//   이제는 : 동네 여러 곳과 온 마을 명소를 날마다 다르게 고르고 · 여러 곳을 이어 들르고 · 점심 먹으러 나가고 · 식구끼리 함께 나들이·산책
let WSHOW=6000;
let dayTask=null,TOWNCAT={},nearO=new WeakMap();
// 아무 건물에서나 가까운 곳 여덟 (한 번 셈해 둠)
function nearOf(o,c){const L=TOWNCAT[c];if(!L||!L.length)return[];let q=nearO.get(o);if(!q||q.v!==TOWNCAT)nearO.set(o,q={v:TOWNCAT});if(q[c])return q[c];const S=[];for(const x of L){if(x===o||!reach(o,x))continue;const d=d2(o,x);let i=S.length;while(i>0&&S[i-1][0]>d)i--;if(i<8){S.splice(i,0,[d,x]);if(S.length>8)S.pop();}}return q[c]=S.map(x=>x[1]);}
const drawK=o=>{const b=B[o.k];return 1+(b.svc||0)/9+(b.w*b.d>12?.7:0)+(b.land?1:0);};   // 끄는 힘 : 넓고 이름난 곳일수록
function* daySteps(d,people){const date=GD(d),dow=date.dow,we=dow===0||dow===6,wet=dayRain(d),fest=dow===6?festivalSpot():null,summer=[6,7,8].includes(date.m)&&!wet,outCounts={},results=[];
  for(let i0=0;i0<people.length;){const h=people[i0].home,hh=people[i0].hh;let i1=i0;while(i1<people.length&&people[i1].home===h&&people[i1].hh===hh)i1++;const fam=people.slice(i0,i1);i0=i1;
    const RF=rng(hashStr(fam[0].id+'식구')^Math.imul(d+1,2654435761)),nr=h.near||{};
    // 식구 나들이 : 주말 낮 · 평일 저녁 산책 (걸을 수 있는 식구 모두)
    let trip=null;const goers=fam.filter(r=>r.age>=3);if(goers.length>1&&RF()<(we?(wet?.2:.56):(wet?.02:.07)))trip={t:we?(10+RF()*4.5)*60:(18.6+RF()*1.6)*60,n:we?1+Math.floor(RF()*3):0,loop:!we||RF()<.3,gs:(hashStr(fam[0].id+'|'+d)>>>0)||1,stops:null};
    fam.forEach((r,ri)=>{const R=rng(hashStr(r.id)^Math.imul(d+1,2654435761)),T=[],seen=new Set([h]);let at=h,end=0;
      const add=(t,to,why,x)=>{const L=x.L,dur=x.dur;if(t+dur>1439)return false;T.push({t,dur,a:at,to,why,car:!!x.car,bus:!!x.bus,...(x.o||{}),get p(){return this._p||(this._p=polyFor(this.a,this.to));}});end=t+dur;at=to;return true;};
      const go=(t,to,why,stay=0,o=null)=>{if(!to||to===at)return false;t=Math.max(t,end+stay);if(t>22.7*60)return false;const L=roadDist(at,to);if(L>=1e9)return false;const far=to.k==='gate'||at.k==='gate',wm=L/r.sp;
        const car=r.car&&L>24&&(why==='출근'||why==='퇴근'||far||(wm>20?R()<(wet?.9:.62):R()<(wet?.5:.12)));   // 차로 (가까우면 걸어감 · 비 오면 더)
        if(!car&&!far&&wm>46){   // 걷기엔 먼 곳 = 버스 (정류장이 가까우면 걸어가서 탐)
          const s1=nearOf(at,'stop')[0],s2=nearOf(to,'stop')[0],w1=s1&&s1!==at?roadDist(at,s1):1e9,w2=s2&&s2!==to?roadDist(s2,to):1e9;
          if(s1&&s2&&s1!==s2&&w1<26&&w2<26&&R()<.45){if(!add(t,s1,'버스 타러',{L:w1,dur:Math.max(3,w1/r.sp),o:{hold:3+R()*7}}))return false;const l=roadDist(s1,s2);if(!add(end+4,s2,why,{L:l,dur:Math.min(50,6+l/2.5),bus:1}))return false;return add(end+1,to,why,{L:w2,dur:Math.max(3,w2/r.sp)});}
          return add(t,to,why,{L,dur:Math.min(60,8+L/2.5),bus:1});}
        return add(t,to,why,{L,car,dur:Math.min(far?200:80,Math.max(3,L/(car?3:r.sp))),o});};
      const home=(stay,why='집으로')=>go(0,h,why,stay);
      // 갈 곳 고르기 : 지금 있는 데서 가까운 곳 + 온 마을에서 끄는 곳
      const pick=(cs,range=1)=>{let b=null;const base=at;for(let q=0;q<7;q++){const c=cs[Math.floor(R()*cs.length)],near=q<4,L=near?(base===h&&nr[c]&&nr[c].length?nr[c]:nearOf(base,c)):TOWNCAT[c]||[];if(!L.length)continue;const o=L[Math.floor(R()*L.length)];if(seen.has(o)||!reach(base,o))continue;const l=Math.sqrt(d2(base,o)),v=drawK(o)*(.35+R())/(1+l/(38*range));if(!b||v>b.v)b={o,v};}if(b)seen.add(b.o);return b&&b.o;};
      // 여러 곳 이어 들르기
      const tour=(t,n,cs,why,s0=18,s1=45)=>{let k=0;for(let q=0;q<n;q++){const to=fest&&q===0&&R()<.3?fest:pick(cs[Math.min(q,cs.length-1)]);if(!to)break;if(go(q?0:t,to,to===fest?'축제 구경':q?'들르기':why,q?s0+R()*s1:0))k++;else break;}return k;};
      const loop=(t,why)=>{if(wet&&R()<.7)return;if(at!==h)return;t=Math.max(t,end+3);const L=46+R()*70;add(t,h,why,{L,dur:L/r.sp,o:{loop:1}});};
      const away=(t,why,stay)=>{if(!r.car)return false;const G=gateFor(h);if(!G)return false;const n0=T.length;go(t,G,why);if(T.length>n0){outCounts[why]=(outCounts[why]||0)+1;go(0,h,'집으로',stay);return true;}return false;};   // 0.7 : 마을에 없는 시설 → 다른 도시로
      const EAT=['shop'],SEE=['fun'],BOTH=['fun','shop'];
      // 식구 나들이 : 맨 앞사람이 고른 길을 다 같이
      const famGo=()=>{if(!trip||r.age<3)return false;const lead=!trip.stops;if(lead){trip.stops=[];if(trip.loop&&!we)trip.stops=[];else{const a0=at;for(let q=0;q<Math.max(1,trip.n);q++){const o=pick(q%2?EAT:SEE,1.4);if(o){trip.stops.push(o);at=o;}}at=a0;}trip.stay=trip.stops.map(()=>35+RF()*55);trip.car=null;}
        const gi=goers.indexOf(r),o={gs:trip.gs,gi},J=(t,to,why)=>{if(t>22.5*60)return;const L=to===at?0:roadDist(at,to);if(L>=1e9)return;const wm=L/.82;if(trip.car===null)trip.car=wm>44&&fam.some(x=>x.car);const dr=trip.car&&fam.find(x=>x.car)===r;
          if(L===0)add(t,h,why,{L:trip.len||(trip.len=50+RF()*60),dur:trip.len/.82,o:{...o,loop:1}});else if(trip.car)add(t,to,why,{L,dur:Math.min(80,Math.max(3,L/3)),car:dr,bus:!dr,o:{gs:trip.gs}});else if(wm>60)add(t,to,why,{L,dur:Math.min(60,8+L/2.5),bus:1});else add(t,to,why,{L,dur:Math.max(3,wm),o});};
        if(!trip.stops.length){J(Math.max(trip.t,end+2),h,'식구와 산책');return true;}
        trip.stops.forEach((x,q)=>J(q?end+trip.stay[q-1]:Math.max(trip.t,end+2),x,q?'식구와 들르기':'식구와 나들이'));if(at!==h)J(end+trip.stay[trip.stops.length-1],h,'집으로');return true;};
      if(r.age>=55&&R()<.08&&!we){if(nr.hosp&&nr.hosp.length)go(9*60+R()*120,nr.hosp[0],'병원 가기');else away(9*60+R()*120,'병원 가러 다른 도시로',150);if(at!==h)R()<.4&&go(0,pick(EAT),'들르기',45);if(at!==h)home(30);}
      if(we&&!trip&&r.age>=28&&r.age<55&&R()<(wet?.05:.10))away(9*60+R()*240,R()<.6?'놀이공원 가러 다른 도시로':'극장 가러 다른 도시로',240);
      if(!we&&r.kind==='work'&&r.work){go(7*60+R()*105,r.work,'출근');
        if(at===r.work&&R()<(wet?.14:.34)){const w=at,o=pick(R()<.7?EAT:BOTH,.45);if(o&&roadDist(w,o)<44&&go(11*60+50+R()*45,o,'점심 먹으러'))go(0,w,'일터로',18+R()*18);}   // 점심
        const t0=17*60+R()*120;if(at===r.work||at!==h){if(R()<(wet?.2:.44)){tour(t0,1+Math.floor(R()*2.4),[BOTH,EAT],'들르기');home(20+R()*45,'퇴근');}else go(t0,h,'퇴근');}
        if(!famGo()&&R()<.17)R()<.5?loop(19.4*60+R()*80,r.dog?'강아지 산책':'저녁 산책'):(go(19.6*60+R()*90,pick(BOTH,.6),'잠깐 들르기'),home(18+R()*30));}
      else if(!we&&(r.kind==='elem'||r.kind==='middle'||r.kind==='high')&&r.school){go(7*60+30+R()*45,r.school,'등교');const o2=({elem:13*60+40,middle:15*60+20,high:16*60+40})[r.kind]+R()*80;
        if(R()<(wet?.25:.62)){tour(o2,1+Math.floor(R()*2),[r.kind==='elem'?SEE:BOTH,EAT],'놀러',25,40);home(20+R()*45);}else go(o2,h,'하교');famGo();}
      else if(!we&&r.kind==='baby'&&r.school){go(8*60+30+R()*50,r.school,'어린이집 가기');go(16*60+R()*80,h,'집으로');famGo();}
      else if(r.age>=3){if(we&&trip&&trip.t<12.5*60)famGo();
        if(r.kind==='work'&&!r.work&&!we&&nr.admin&&nr.admin.length&&R()<.4){go(9*60+30+R()*60,nr.admin[0],'일자리 알아보기');if(R()<.5)go(0,pick(EAT),'들르기',30+R()*30);home(30+R()*40);}
        if(summer&&nr.pool&&nr.pool.length&&r.age>=5&&r.age<70&&R()<(we?.45:.22)){go(11*60+R()*240,nr.pool[0],'수영하러');home(70+R()*80);}   // 여름 수영장
        if(at===h&&end<11.5*60&&R()<(wet?.25:we?.4:.72)){if(R()<.3)loop(8.6*60+R()*150,r.dog?'강아지 산책':'동네 한 바퀴');else{tour(9.4*60+R()*130,1+Math.floor(R()*2.6),[r.kind==='old'?BOTH:EAT,BOTH],we?'나들이':R()<.5?'장 보러':'볼일 보러');home(25+R()*40);}}
        if(at===h&&end<16*60&&R()<(wet?.25:we?.42:.66)){if(R()<.3)loop(14*60+R()*170,r.dog?'강아지 산책':'산책');else{tour(13.6*60+R()*150,1+Math.floor(R()*2.6),[BOTH,EAT],we?'나들이':'산책');home(25+R()*45);}}
        if(!(we&&trip&&trip.t<12.5*60)&&!famGo()&&at===h&&R()<.2)loop(18.4*60+R()*110,r.dog?'강아지 산책':'저녁 산책');}
      if(r.age>=25&&R()<.10&&!(nr.mart&&nr.mart.length)&&at===h&&end<18*60)away(Math.max(end+10,14*60+R()*180),'큰 마트 장 보러 다른 도시로',90);
      if(at!==h)home(15);results.push(T);});
    yield;}
  return {results,outCounts};}
function townRemovedDuringPlan(){const current=new Set(built);for(const o of dayTask.buildings)if(!current.has(o))return true;return false;}
function planDay(d){
  if(!dayTask||dayTask.day!==d||dayTask.people!==RES)dayTask={day:d,people:RES,road:RI,buildings:new Set(built),iter:daySteps(d,RES)};
  const limit=performance.now()+2;let step;do{step=dayTask.iter.next();if(step.done){const {results,outCounts}=step.value;for(let i=0;i<RES.length;i++)RES[i].trips=results[i];OUTSTAT.day=d;OUTSTAT.out=outCounts;planOf=d;preDay=-1;dayTask=null;return;}}while(performance.now()<limit);
}
function stateOf(r,m){if(r.run){const T=r.run,A=T.A||T.W;return{T,f:A?A.s/A.v.len:Math.max(0,Math.min(1,(m-T.t)/T.dur))};}if(r.at)return{place:r.at};   // 2.7.8 : 정말로 닿았는지로 봄 (시간표만 보지 않음)
  let place=r.home;for(const T of r.trips||[]){if(m<T.t)break;if(m<T.t+T.dur)return{T,f:(m-T.t)/T.dur};place=T.to;}return{place};}
const placeName=(r,o)=>o===r.home?'집':B[o.k].n;
function jobText(r){const s=r.school;switch(r.kind){
  case 'work':return r.work?`${r.role} · ${B[r.work.k].n}`:'일자리 찾는 중';case 'care':return '가정 돌봄';case 'old':return '은퇴';
  case 'baby':return s?'어린이집 다님':r.age<1?'아기':'집에서 놀아요';case 'elem':return s?'초등학생':'초등학생 (다닐 학교 없음)';case 'middle':return s?'중학생':'중학생 (다닐 학교 없음)';case 'high':return s?'고등학생':'고등학생 (다닐 학교 없음)';}}
function nowText(r){const s=stateOf(r,gameMin%1440),h=(gameMin/60)%24;
  if(s.T&&s.T.loop)return `${s.T.why} 중이에요`;if(s.T&&s.T.W&&s.T.W.act==='bus')return '버스를 기다리는 중';
  if(r.ag&&!r.ag.gone&&r.at&&B[r.at.k])return `${B[r.at.k].n}에서 ${growStroll278.say(r.ag)}`;
  if(s.T)return `${s.T.bus?'버스 타고 ':''}${placeName(r,s.T.to)} 쪽으로 가는 중 (${s.T.why})`;const p=s.place;
  if(p===r.home)return h<6||h>=22?'집에서 자는 중':'집에 있어요';if(p===r.work)return `${B[p.k].n}에서 일하는 중`;
  if(p===r.school)return r.kind==='baby'?'어린이집에서 노는 중':'학교에서 공부하는 중';
  if(p.k==='pool')return '수영장에서 헤엄치는 중 🏊';
  if(p.k==='gate')return `다른 도시(${GATE_NAME[p.sd]})에 가 있어요`;
  const c=B[p.k].cat;return c==='fun'?`${B[p.k].n}에서 쉬는 중`:c==='shop'?`${B[p.k].n}에 들른 중`:`${B[p.k].n}에 가 있어요`;}
const moodFace=m=>m>=80?'😄':m>=65?'🙂':m>=50?'😐':'😟';
const addrText=o=>{const ad=addressOf(o);return ad?`${ad.name} ${ad.no}`:'주소 없음';};

// 걷는 주민 그림 (한 번에 그리기 · 화면엔 일부만)
const MAXW=640,wMat=()=>new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.8});
const wLeg=new THREE.InstancedMesh(new THREE.BoxGeometry(.2,.55,.22).translate(0,-.275,0),wMat(),MAXW*2),
  wBody=new THREE.InstancedMesh(new THREE.CylinderGeometry(.27,.33,.7,8).translate(0,.35,0),wMat(),MAXW),
  wHead=new THREE.InstancedMesh(new THREE.SphereGeometry(.36,12,9),new THREE.MeshStandardMaterial({color:'#f6d2b4',roughness:.8}),MAXW),
  wHair=new THREE.InstancedMesh(new THREE.SphereGeometry(.385,12,6,0,Math.PI*2,0,Math.PI*.5),wMat(),MAXW);
const wUmb=new THREE.InstancedMesh(new THREE.ConeGeometry(.75,.35,8).translate(0,.17,0),wMat(),MAXW),wStick=new THREE.InstancedMesh(new THREE.CylinderGeometry(.03,.03,.9,4),M('#555555'),MAXW);
const UMB=['#e65a5a','#f2c400','#3a9ad9','#5bbf6a','#e67ab0','#7a6ad9','#f28c28','#2fb3a8'];
wUmb.setColorAt(0,new THREE.Color('#ffffff'));for(const m of[wUmb,wStick]){m.count=0;m.frustumCulled=false;scene.add(m);}
for(const m of[wLeg,wBody,wHead,wHair]){for(let n=0;n<m.instanceMatrix.count;n++)m.setColorAt(n,new THREE.Color('#ffffff'));m.count=0;m.frustumCulled=false;m.castShadow=true;scene.add(m);}   // 색 칸을 먼저 만들어야 색이 입혀짐
const mark=new THREE.Mesh(new THREE.ConeGeometry(.35,.7,4),new THREE.MeshBasicMaterial({color:'#f2c400',depthTest:false}));mark.rotation.x=Math.PI;mark.scale.setScalar(.55);mark.renderOrder=10;mark.visible=false;scene.add(mark);
const drawn=[],_m=new THREE.Matrix4(),_r=new THREE.Matrix4(),_p=new THREE.Matrix4(),_q=new THREE.Quaternion(),_s=new THREE.Vector3(),_v=new THREE.Vector3(),_c=new THREE.Color(),UP=new THREE.Vector3(0,1,0);
function part(mesh,n,lx,ly,lz,rx){_p.makeRotationX(rx||0);_p.setPosition(lx,ly,lz);_m.multiplyMatrices(_r,_p);mesh.setMatrixAt(n,_m);}
// 주민 한 명 그리기 (다리 흔들기 sw) · 1.0.7 : 67_kit.js 가 Kenney 캐릭터로 바꿔 끼움
function wPose(nd,r,sw){part(wLeg,nd*2,-.12,.55,0,sw);part(wLeg,nd*2+1,.12,.55,0,-sw);part(wBody,nd,0,.55,0);part(wHead,nd,0,1.58,0);part(wHair,nd,0,1.62,-.03,-.25);
  wLeg.setColorAt(nd*2,_c.set(r.c[1]));wLeg.setColorAt(nd*2+1,_c);wBody.setColorAt(nd,_c.set(r.c[0]));wHair.setColorAt(nd,_c.set(r.c[2]));wHead.setColorAt(nd,_c.set('#ffffff'));}
let walkN=-1;
let lastMd=-1;
function drawWalkers(now){const day=Math.floor(gameMin/1440),md=gameMin%1440;let dG=lastMd<0?0:md-lastMd;if(dG<0||dG>20)dG=0;lastMd=md;signalTick();
  if(townTask||townDirty&&(!dayTask||dayTask.road!==RI||built.length<dayTask.buildings.size||townRemovedDuringPlan()))buildTown();
  if(!townTask&&planOf!==day)planDay(day);
  const VC=controls.target,VR=Math.max(70,Math.min(300,camera.position.distanceTo(VC)*1.8)),VR2=VR*VR;   // 보이는 둘레
  let on=0,nd=0;drawn.length=0;drawnCars.length=0;mark.visible=false;const wet=WEATHER.rain;
  const SW=[];const safeRoad=committedRoad===RI;if(safeRoad&&svcDay!==day)planSvc(day);
  const nc=MV.cars(md,day,dG,safeRoad&&!townTask);   // 2.7.8 : 차는 51_moves.js 에서 (스스로 길을 고르고 끝까지 감)
  if(safeRoad&&nearPool())for(const r of RES)if(!r.run&&r.at&&r.at.k==='pool'&&!SW.includes(r))SW.push(r);
  if(safeRoad){const w=MV.walkers(now,md,dG,wet);on=w[0];nd=w[1];}   // 2.7.8 : 걷는 사람도 51_moves.js 에서 (인도와 횡단보도로만 · 신호를 기다림)
  // 0.8 : 수영장 안 주민 = 둥둥 떠서 헤엄치기 (몸을 눕히고 발차기)
  const tS=now/1000;for(const r of SW){if(nd>=MAXW-1)break;const o=r.home&&stateOf(r,md).place;const W=o&&o.m.userData.water;if(!W)continue;const hh=(hashStr(r.id+'sw')>>>0)/4294967296,hz=(hashStr(r.id+'sz')>>>0)/4294967296;
    const lx=W[0][0]+.3+hh*(W[0][1]-W[0][0]-.6)+Math.sin(tS*.4+hh*9)*.5,lz=W[1][0]+.3+hz*(W[1][1]-W[1][0]-.6)+Math.cos(tS*.35+hz*9)*.3;_v.set(lx,W[2],lz);o.m.localToWorld(_v);
    if((_v.x-VC.x)**2+(_v.z-VC.z)**2>VR2)continue;_q.setFromEuler(new THREE.Euler(Math.PI/2,tS*.3+hh*6,0,'YXZ'));_r.compose(_v.setY(_v.y-.15),_q,_s.setScalar(r.sc));const kk=Math.sin(tS*9+hh*20)*.5;
    wPose(nd,r,kk);
    if(wet){part(wUmb,nd,0,-50,0);part(wStick,nd,0,-50,0);}drawn.push({r,x:_v.x,y:_v.y,z:_v.z});nd++;}
  wUmb.count=wStick.count=wet?nd:0;wUmb.instanceMatrix.needsUpdate=wStick.instanceMatrix.needsUpdate=true;if(wUmb.instanceColor)wUmb.instanceColor.needsUpdate=true;
  wLeg.count=nd*2;wBody.count=wHead.count=wHair.count=nd;cBody.count=cTop.count=Math.min(CMAX,nc);cBody.instanceMatrix.needsUpdate=cTop.instanceMatrix.needsUpdate=true;if(cBody.instanceColor)cBody.instanceColor.needsUpdate=true;
  if(nc!==carN){carN=nc;const e=document.getElementById('sCar');if(e)e.textContent=nc?`🚗 ${nc}대`:'';}
  for(const m of[wLeg,wBody,wHead,wHair]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
  window.growResidentCounts={population:RES.length,walking:on,rendered:nd};if(on!==walkN){walkN=on;document.getElementById('sWalk').textContent=on.toLocaleString();}}
const drawnCars=[];
let PBUD=0;const pathReady=T=>{if(T._p!==undefined||!('a' in T||'from' in T))return true;if(performance.now()>PBUD)return false;T.p;return true;};   // 0.7.3 : 한 프레임에 길 계산은 조금씩만 · 나머지는 다음 프레임에
function pickCar(px2,py){let best=null,bd=30;for(const w of drawnCars){v3.set(w.x,w.y+.6,w.z).project(camera);if(v3.z>1)continue;
  const d=Math.hypot((v3.x+1)/2*innerWidth-px2,(1-v3.y)/2*innerHeight-py);if(d<bd){bd=d;best=w;}}return best;}
function pickWalker(px2,py){let best=null,bd=26;for(const w of drawn){v3.set(w.x,w.y+1.2*w.r.sc*1.52,w.z).project(camera);if(v3.z>1)continue;
  const d=Math.hypot((v3.x+1)/2*innerWidth-px2,(1-v3.y)/2*innerHeight-py);if(d<bd){bd=d;best=w.r;}}return best;}
function lookAtPos(x,y,z){follow=false;bFollow.classList.remove('on');const off=camera.position.clone().sub(controls.target);if(off.length()>60)off.setLength(60);
  controls.target.set(x,y+2,z);camera.position.copy(controls.target).add(off);}

// ── 버스 : 차고지 → 길로 갈 수 있는 정류장을 가까운 차례로 돌고 → 차고지 (밤 11시 ~ 아침 6시는 쉼) ──
const busGroup=new THREE.Group();scene.add(busGroup);let BUSES=[];const BUS_SP=1.6,BUS_STOP=3;   // 1분에 1.6 단위 · 정류장마다 3분 섬
function buildBuses(){for(const b of BUSES)busGroup.remove(b.m);BUSES=[];const stops=built.filter(o=>o.k==='busstop'&&o.door!=null);
  for(const d of built.filter(o=>o.k==='busdepot'&&o.door!=null)){const left=stops.filter(s=>reach(d,s));if(!left.length)continue;
    const route=[d];let cur=d;while(left.length){left.sort((a,b)=>d2(cur,a)-d2(cur,b));cur=left.shift();route.push(cur);}route.push(d);
    let T=0;for(let n=0;n+1<route.length;n++)T+=Math.max(1,roadDist(route[n],route[n+1])/BUS_SP)+BUS_STOP;const nb=Math.min(4,Math.max(1,Math.round(T/45)));
    for(let k=0;k<nb;k++){const m=makeBus(k%2?'#2f6fd0':'#2f9a6a');m.scale.set(.8,1.10,.8);m.traverse(x=>x.userData.bus=1);busGroup.add(m);BUSES.push({m,route,f:k/nb});}}
  const e=document.getElementById('sBus');if(e)e.textContent=BUSES.length?`🚌 버스 ${BUSES.length}대`:'';}
// 버스 움직임은 51_moves.js (정류장마다 서고 · 신호와 앞차를 봄)
let poolT=0,poolOn=false;const nearPool=()=>{const t=performance.now();if(t>poolT){poolT=t+1500;poolOn=built.some(o=>o.k==='pool');}return poolOn;};

// 자동차 (0.5) : 일하는 사람 절반쯤은 차로 출퇴근 · 한 번에 그리기
const CMAX=500,CARC=['#f2f2f2','#2b2b2b','#9aa0a8','#d6202b','#2f6fd0','#1f3d6b','#c9c2b3','#4a5a3a'];let carN=-1;
const cBody=new THREE.InstancedMesh(new THREE.BoxGeometry(1.15,.55,2.2).translate(0,.45,0),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.5}),CMAX),
  cTop=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.45,1.15).translate(0,.95,-.15),new THREE.MeshStandardMaterial({color:'#bcd6ea',roughness:.3}),CMAX);
for(let n=0;n<CMAX;n++)cBody.setColorAt(n,new THREE.Color('#ffffff'));for(const m of[cBody,cTop]){m.count=0;m.frustumCulled=false;m.castShadow=true;scene.add(m);}
