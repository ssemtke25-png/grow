// ════════════════════════════════════════════════════════════════
// 32. 굽은 길 셈 (2.7.7) — 맞춤점 · 이어지는 곡선 · 손그림 다듬기 · 완성 모양 미리 보기
//   맞춤점 : 길 끝에 대면 그 길 방향 그대로 이어지고 · 길 옆구리에 대면 직각으로 갈라져 나옴 · 빈 땅은 길 폭에 맞는 격자
//   저장 : 전과 같은 {a, c, b} 짧은 곡선 여러 개 (a→b, c 를 지남) → 예전 마을과 그대로 통함
// ════════════════════════════════════════════════════════════════
const CVT=(()=>{
 const hy=Math.hypot,PI=Math.PI,abs=Math.abs,max=Math.max,min=Math.min;
 const unit=(x,z)=>{const l=hy(x,z)||1;return[x/l,z/l];},r2=v=>Math.round(v*100)/100;

 // ── 1. 맞춤점 ──
 // 아직 다른 길에 안 닿은 길 끝 : 마지막 블록 가운데 + 바깥 방향
 function ends(){const o=[];for(const s of RD.shapes){if(s.loose||s.ring||!s.R.path||!RR[s.id])continue;const R=s.R,N=R.path.length-1;for(const e of[0,1]){const E=s.e[e];if(E.k==='bend'||E.k==='joint'||E.ids&&E.ids.size)continue;
    if(s.t){const p=s.pts,C=e?p[p.length-1]:p[0],F=e?p[max(0,p.length-4)]:p[min(3,p.length-1)],D=unit(C[0]-F[0],C[1]-F[1]),d=n=>{const[i,j]=R.path[n];return hy(cx(i)-C[0],cz(j)-C[1]);},a=d(0),b=d(N);o.push({k:'end',R,atEnd:b<=a,x:C[0],z:C[1],dx:D[0],dz:D[1],hw:s.hw,tip:0,real:min(a,b)<s.hw+2.6});}
    else{const C=e?s.cZ:s.cA,q=(e?1:-1)*s.sg;o.push({k:'end',R,atEnd:!!e,x:C[0],z:C[1],dx:s.h?q:0,dz:s.h?0:q,hw:s.hw,tip:s.hw,real:e?s.n1===N:s.n0===0});}}}return o;}
 const gridP=(p,w)=>w%2?[(Math.floor(p.x/CS)+.5)*CS,(Math.floor(p.z/CS)+.5)*CS]:[Math.round(p.x/CS)*CS,Math.round(p.z/CS)*CS];
 function snap(p,w,skip){const wpp=2*Math.tan(camera.fov*PI/360)*camera.position.distanceTo(controls.target)/max(1,innerHeight),R0=max(2.6,min(9,16*wpp));let b=null;
  for(const e of ends()){if(skip&&skip.R===e.R&&hy(skip.x-e.x,skip.z-e.z)<.5)continue;const d=min(hy(e.x-p.x,e.z-p.z),hy(e.x+e.dx*e.tip-p.x,e.z+e.dz*e.tip-p.z));if(d<R0+e.hw*.35&&(!b||d<b.d))b={...e,d};}
  if(b)return b;
  for(const L of RD.lines){const n=RD.near(L,p.x,p.z);if(n.d>L.hw+min(2.4,R0*.4)||b&&n.d>=b.d)continue;if(!L.ring&&(n.s<.3||n.s>L.len-.3))continue;const q=RD.at(L,n.s),c=roads.get(key(...cellOf(q.x+.01,q.z+.01)));if(c&&(c.tn||c.br))continue;if(skip&&skip.L===L&&hy(q.x-skip.x,q.z-skip.z)<L.hw*2+3)continue;b={k:'side',L,R:L.R,x:q.x,z:q.z,nx:-q.tz,nz:q.tx,hw:L.hw,d:n.d};}
  if(b)return b;const[x,z]=gridP(p,w);return{k:'',x,z};}

 // ── 2. 두 점을 잇는 매끈한 줄 ──
 // 시작 방향이 정해진 원호
 function arc(P,d,Q){const vx=Q[0]-P[0],vz=Q[1]-P[1],c=hy(vx,vz),a=Math.atan2(d[0]*vz-d[1]*vx,d[0]*vx+d[1]*vz);if(c<.01)return null;if(abs(a)>1.85)return{pts:[P,Q],why:'뒤쪽으로는 못 꺾어요 · 앞쪽을 눌러 주세요'};
  const n=max(2,Math.ceil(c/.25));if(abs(a)<.012)return{pts:Array.from({length:n+1},(_,k)=>[P[0]+vx*k/n,P[1]+vz*k/n])};const g=a>0?1:-1,R=c/(2*Math.sin(abs(a))),ox=P[0]-d[1]*g*R,oz=P[1]+d[0]*g*R,m=max(4,Math.ceil(R*2*abs(a)/.25)),o=[];
  for(let k=0;k<=m;k++){const t=2*a*k/m,ux=P[0]-ox,uz=P[1]-oz,s=Math.sin(t),q=Math.cos(t);o.push([ox+ux*q-uz*s,oz+ux*s+uz*q]);}return{pts:o};}
 // 양 끝 방향이 모두 정해진 줄 : 손잡이 길이를 바꿔 보며 가장 완만한 것
 function join(P,d,Q,e){const c=hy(Q[0]-P[0],Q[1]-P[1]);let b=null;for(const k of[.28,.34,.4,.48,.58,.72,.9]){const h=c*k,A=[P[0]+d[0]*h,P[1]+d[1]*h],B=[Q[0]-e[0]*h,Q[1]-e[1]*h],n=max(8,Math.ceil(c*1.4/.25)),o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*u*P[0]+3*u*u*t*A[0]+3*u*t*t*B[0]+t*t*t*Q[0],u*u*u*P[1]+3*u*u*t*A[1]+3*u*t*t*B[1]+t*t*t*Q[1]]);}const r=tight(o),s=min(r,c*1.5)-len(o)*.12;if(!b||s>b.s)b={s,pts:o};}return{pts:b.pts};}
 // 휘는 정도 : 두 점을 잇는 줄에서 마우스가 떨어진 만큼 부푼 원호
 function bulge(P,Q,M){const vx=Q[0]-P[0],vz=Q[1]-P[1],c=hy(vx,vz)||1;let s=((M.x-P[0])*-vz+(M.z-P[1])*vx)/c;s=max(-c*.62,min(c*.62,s));if(abs(s)<.35)return{pts:Array.from({length:max(2,Math.ceil(c/.25))+1},(_,k,n=max(2,Math.ceil(c/.25)))=>[P[0]+vx*k/n,P[1]+vz*k/n])};
  const a=2*Math.atan2(2*abs(s),c),g=s>0?-1:1,b=Math.atan2(vz,vx)-g*a;return arc(P,[Math.cos(b),Math.sin(b)],Q);}
 const len=p=>{let l=0;for(let n=1;n<p.length;n++)l+=hy(p[n][0]-p[n-1][0],p[n][1]-p[n-1][1]);return l;};
 // 가장 급한 곳의 반지름 (약 1.5 간격으로 봄)
 function tight(p){let l=len(p),st=max(1,Math.round(1.5/(l/(p.length-1)))),m=1e9;for(let n=st;n<p.length-st;n++){const a=p[n-st],b=p[n],c=p[n+st],x=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]),A=hy(b[0]-a[0],b[1]-a[1]),B=hy(c[0]-b[0],c[1]-b[1]),C=hy(c[0]-a[0],c[1]-a[1]);if(abs(x)>1e-6)m=min(m,A*B*C/(2*abs(x)));}return m;}
 const toward=(s,q)=>{const g=(q.x-s.x)*s.nx+(q.z-s.z)*s.nz>=0?1:-1;return[s.nx*g,s.nz*g];},dirOf=(s,q)=>s.k==='end'?[s.dx,s.dz]:s.k==='side'?toward(s,q):null;
 function solve(a,b,M){const P=[a.x,a.z],Q=[b.x,b.z];if(hy(P[0]-Q[0],P[1]-Q[1])<1)return null;const d=dirOf(a,b),e=dirOf(b,a);if(d&&e)return join(P,d,Q,[-e[0],-e[1]]);if(d)return arc(P,d,Q);if(e){const r=arc(Q,e,P);if(r)r.pts=r.pts.slice().reverse();return r;}return bulge(P,Q,M||{x:(P[0]+Q[0])/2,z:(P[1]+Q[1])/2});}
 // 빽빽한 점 → 저장하는 짧은 곡선들
 function fit(p){const cum=[0];for(let n=1;n<p.length;n++)cum.push(cum[n-1]+hy(p[n][0]-p[n-1][0],p[n][1]-p[n-1][1]));const o=[];let s=0;while(s<p.length-1){let e=s+1,turn=0;while(e<p.length-1){const a=p[e-1],b=p[e],c=p[e+1];turn+=abs(Math.atan2((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]),(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])));if(turn>.42||cum[e+1]-cum[s]>(turn<.02?60:9))break;e++;}if(cum[cum.length-1]-cum[e]<1.2)e=p.length-1;const h=(cum[s]+cum[e])/2;let m=s;while(m<e&&cum[m]<h)m++;const t=m>s?(h-cum[m-1])/(cum[m]-cum[m-1]||1):0,q=m>s?[p[m-1][0]+(p[m][0]-p[m-1][0])*t,p[m-1][1]+(p[m][1]-p[m-1][1])*t]:p[s];o.push({a:p[s].map(r2),c:q.map(r2),b:p[e].map(r2)});s=e;}return o;}
 // 곡선들 → 길 놓기 자료 (칸 · 차례)
 function stroke(curves,w){const path=[],dirs=[],cells=new Map(),pts=[];for(const cv of curves){const st=curveCells(cv,w),of=path.length;st.path.forEach((c,n)=>{const l=path[path.length-1];if(l&&l[0]===c[0]&&l[1]===c[1])return;path.push(c);dirs.push(st.dirs[n]);});for(const[k,c]of st.cells)if(!cells.has(k))cells.set(k,{...c,idx:min(path.length-1,of+c.idx)});pts.push(...(pts.length?st.pts.slice(1):st.pts));}
  // 시작·끝 점 뒤쪽으로 삐져나온 칸 지우기 (다른 길 건너편에 꼬리가 생기던 것)
  const pk=new Set(path.map(c=>key(...c)));for(const[a,b]of[[pts[0],pts[min(3,pts.length-1)]],[pts[pts.length-1],pts[max(0,pts.length-4)]]]){const[tx,tz]=unit(a[0]-b[0],a[1]-b[1]);for(const[k,c]of[...cells])if(!pk.has(k)&&(cx(c.i)-a[0])*tx+(cz(c.j)-a[1])*tz>.6)cells.delete(k);}
  return{path,dirs,cells,w,pw:1,curves,pts};}

 // ── 3. 손그림 다듬기 : 떨림을 펴고 · 양 끝은 붙은 길 방향으로 · 너무 급한 곳은 완만하게 ──
 function resample(p,st){const o=[p[0].slice()];let r=0;for(let n=1;n<p.length;n++){let a=p[n-1],b=p[n],l=hy(b[0]-a[0],b[1]-a[1]);if(l<1e-6)continue;let t=st-r;while(t<=l){o.push([a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l]);t+=st;}r=l-(t-st);}const z=p[p.length-1];if(hy(o[o.length-1][0]-z[0],o[o.length-1][1]-z[1])>st*.4||o.length<2)o.push(z.slice());else o[o.length-1]=z.slice();return o;}
 function tidy(raw,a,b,w){let p=[[a.x,a.z],...raw.slice(1,-1),[b.x,b.z]];if(len(p)<1.5)return p;p=resample(p,.5);const hw=w*CS/2,once=(f)=>{const q=p;p=q.map((v,n)=>n===0||n===q.length-1||f&&!f[n]?v:[(q[n-1][0]+2*v[0]+q[n+1][0])/4,(q[n-1][1]+2*v[1]+q[n+1][1])/4]);};
  for(let k=0,N=Math.round(8*Math.pow(1.9+.45*w,2));k<N;k++)once();
  const M=6+w,pull=(s,rev)=>{const c=p[rev?max(0,p.length-1-10):min(p.length-1,10)],d=s.k==='end'?[s.dx,s.dz]:s.k==='side'?toward(s,{x:c[0],z:c[1]}):null;if(!d)return;if(rev)p.reverse();let l=0;const q=p.map(v=>v);for(let n=1;n<q.length;n++){l+=hy(q[n][0]-q[n-1][0],q[n][1]-q[n-1][1]);const t=min(1,l/M),f=t*t*(3-2*t);if(t>=1)break;p[n]=[(s.x+d[0]*l)*(1-f)+q[n][0]*f,(s.z+d[1]*l)*(1-f)+q[n][1]*f];}if(rev)p.reverse();};
  pull(a,false);pull(b,true);const R=hw+1;for(let it=0;it<60;it++){const f=new Uint8Array(p.length);let bad=false;for(let n=3;n<p.length-3;n++){const A=p[n-3],B=p[n],C=p[n+3],x=(B[0]-A[0])*(C[1]-B[1])-(B[1]-A[1])*(C[0]-B[0]),r=hy(B[0]-A[0],B[1]-A[1])*hy(C[0]-B[0],C[1]-B[1])*hy(C[0]-A[0],C[1]-A[1])/(2*abs(x)+1e-9);if(r<R){bad=true;for(let q=max(1,n-8);q<=min(p.length-2,n+8);q++)f[q]=1;}}if(!bad)break;for(let k=0;k<6;k++)once(f);}
  return p;}

 // ── 4. 미리 보기 : 완성될 길 모양 그대로 (놓을 수 없으면 빨강) + 붙는 자리 동그라미 ──
 const gm=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.86,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8}));gm.visible=false;gm.frustumCulled=false;gm.renderOrder=4;scene.add(gm);
 const dots=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.TorusGeometry(1,.14,8,28).rotateX(PI/2),new THREE.MeshBasicMaterial({color:'#ffd23a',depthTest:false,transparent:true}));m.visible=false;m.renderOrder=11;scene.add(m);return m;});
 const lift=(x,z)=>{const g=max(groundAt(x,z),ground0(x,z)-.4)+.14;return RD.zone(x,z)?max(g,RD.H(x,z)+.12):g;};
 function show(pts,w,bad,wood){if(!pts||pts.length<2){gm.visible=false;return;}const hw=w*CS/2,P=[],C=[],I=[],p=resample(pts,.8),n=p.length,A=wood?[.78,.56,.38]:[.36,.39,.43],S=[.95,.92,.84],Y=[1,.8,.15],X=[.86,.2,.17],X2=[1,.55,.5],bands=[[-hw,-hw+SIDEW,S,X2],[-hw+SIDEW,hw-SIDEW,A,X],[hw-SIDEW,hw,S,X2]];if(w>1&&!wood)bands.push([-.11,.11,Y,X2]);let v=0;
  const N=p.map((q,k)=>{const a=p[max(0,k-1)],b=p[min(n-1,k+1)],[tx,tz]=unit(b[0]-a[0],b[1]-a[1]);return[-tz,tx];});
  bands.forEach(([o0,o1,c,c2],bi)=>{const col=bad?c2:c,m=bi===1?max(1,w):1,dy=bi===3?.05:bi===1?0:.03;for(let k=0;k<n;k++){for(let q=0;q<=m;q++){const o=o0+(o1-o0)*q/m,x=p[k][0]+N[k][0]*o,z=p[k][1]+N[k][1]*o;P.push(x,lift(x,z)+.12+dy,z);C.push(...col);}if(k)for(let q=0;q<m;q++){const a=v+(k-1)*(m+1)+q,b=a+m+1;I.push(a,b,a+1,a+1,b,b+1);}}v+=n*(m+1);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);gm.geometry.dispose();gm.geometry=g;gm.visible=true;}
 function dot(n,s,hw){const m=dots[n];if(!s){m.visible=false;return;}m.visible=true;m.material.color.set(s.k?'#ffd23a':'#ffffff');const r=max(.7,s.k==='end'&&s.tip?hw*.8:hw*.62);m.scale.set(r,1,r);m.position.set(s.x,lift(s.x,s.z)+.35,s.z);}
 function hide(){gm.visible=false;for(const m of dots)m.visible=false;}
 return{snap,solve,fit,stroke,tidy,tight,len,show,dot,hide,ends,resample};
})();
