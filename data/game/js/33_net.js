// ════════════════════════════════════════════════════════════════
// 33. 바탕 길 (2.8.0) — 맵마다 청사 앞 네거리와 동서남북 끝까지 가는 길을 미리 깔아 둠
//   길 자리는 땅에 맞춰 미리 찾아 net_<맵>.json 에 적어 둠 (골짜기를 따라 굽이굽이 · 강은 다리 · 산은 굴)
//   찾는 셈(plan)도 여기 있음 : 자료가 없는 맵, 예전부터 키우던 마을에서 빠진 쪽을 이을 때 씀
// ════════════════════════════════════════════════════════════════
const NET=(()=>{
 const hy=Math.hypot,PI=Math.PI,abs=Math.abs,max=Math.max,min=Math.min,U=8;
 const NX=Math.floor((HX-7)/U),NZ=Math.floor((HZ-7)/U),W1=2*NX+1,H1=2*NZ+1,X=a=>(a-NX)*U,Y=b=>(b-NZ)*U,CZ0=dZ+3;
 const D16=[[1,0],[2,1],[1,1],[1,2],[0,1],[-1,2],[-1,1],[-2,1],[-1,0],[-2,-1],[-1,-1],[-1,-2],[0,-1],[1,-2],[1,-1],[2,-1]],SD={E:0,S:4,W:8,N:12},dd=(p,q)=>{const d=abs(p-q)%16;return d>8?16-d:d;};

 // ── 1. 땅 살피기 (80m 격자) ──
 let F=null;function field(){if(F)return F;const n=W1*H1;F={h:new Float32Array(n),no:new Uint8Array(n),ex:new Float32Array(n),c:new Float32Array(n*16).fill(-1)};
  for(let b=0;b<H1;b++)for(let a=0;a<W1;a++){const x=X(a),z=Y(b),k=b*W1+a;F.h[k]=ground0(x,z);let s=0;for(const p of[-3,0,3])for(const q of[-3,0,3])if(isSea(x+p,z+q))s++;if(s>1||hy(x-dX,z-CZ0)<41)F.no[k]=1;}return F;}
 // 한 걸음 값 : 비탈 · 옆비탈 · 물
 function step(k,d,x,z,rail){const i=k*16+d;if(F.c[i]>=0)return F.c[i];const[u,v]=D16[d],L=hy(u,v)*U,n=Math.ceil(L/2.5);let wet=0,bad=false,g=0,side=0,p=ground0(x,z);const ux=u*U/L,uz=v*U/L;
  for(let s=1;s<=n;s++){const t=s/n,X1=x+u*U*t,Z1=z+v*U*t;if(isWater(X1,Z1)){wet++;if(isSea(X1,Z1))bad=true;}if(hy(X1-dX,Z1-CZ0)<39||F.oc&&F.oc.has(key(...cellOf(X1,Z1))))bad=true;const h=ground0(X1,Z1);g+=min(9,((h-p)/(L/n)/.075)**2);p=h;side+=min(6,((ground0(X1-uz*3,Z1+ux*3)-ground0(X1+uz*3,Z1-ux*3))/6/.22)**2);}
  const c=bad?1e9:L*(1+(rail?.35:.75)*min(rail?4:7,g/n)+(rail?.1:.35)*side/n+(rail?1.2:5)*wet/n);return F.c[i]=c;}
 // 2.9.0 : 이미 지어진 마을에서는 건물 둘레 n칸을 비켜 감
 function avoid(n){field();const S=new Set();for(const k of occ.keys()){const c=k.indexOf(','),i=+k.slice(0,c),j=+k.slice(c+1);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)S.add(key(i+a,j+b));}F.oc=S.size?S:null;if(F.oc)for(let b=0;b<H1;b++)for(let a=0;a<W1;a++)if(S.has(key(...cellOf(X(a),Y(b)))))F.no[b*W1+a]=1;F.c.fill(-1);}
 const touch=(p,r)=>{const o=[],n=Math.ceil(r/CS);for(const[x,z]of res(p,2)){const[i,j]=cellOf(x,z);let hit=false;for(let a=-n;a<=n&&!hit;a++)for(let b=-n;b<=n;b++)if(occ.has(key(i+a,j+b))&&hy(cx(i+a)-x,cz(j+b)-z)<r+1){hit=true;break;}if(hit)o.push([x,z]);}return o;};
 // 방향까지 보는 길 찾기 (한 번에 22.5도까지만 꺾음)
 class Heap{constructor(){this.a=[];}push(f,v){const a=this.a;let i=a.length;a.push([f,v]);while(i){const p=i-1>>1;if(a[p][0]<=f)break;a[i]=a[p];i=p;}a[i]=[f,v];}pop(){const a=this.a,r=a[0],e=a.pop();if(a.length){let i=0;for(;;){let c=2*i+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1][0]<a[c][0])c++;if(a[c][0]>=e[0])break;a[i]=a[c];i=c;}a[i]=e;}return r;}get n(){return this.a.length;}}
 function find(x,z,d0,goal,h,o={}){field();const a0=Math.round(x/U)+NX,b0=Math.round(z/U)+NZ,N=W1*H1*16,g=new Float32Array(N).fill(1e12),pr=new Int32Array(N).fill(-1),Q=new Heap(),turn=o.turn||4;
  for(const d of o.dirs||[d0]){const s=(b0*W1+a0)*16+d;g[s]=dd(d,d0)*turn;Q.push(g[s]+h(X(a0),Y(b0)),s);}
  while(Q.n){const[f,s]=Q.pop(),d=s%16,k=(s-d)/16,a=k%W1,b=(k-a)/W1,gs=g[s];if(f>gs+h(X(a),Y(b))+1e-3)continue;if(goal(a,b,d)){const P=[];for(let q=s;q>=0;q=pr[q]){const w=(q-q%16)/16;P.push([X(w%W1),Y((w-w%W1)/W1)]);}return{P:P.reverse(),c:gs,d};}
   for(let t=-1;t<=1;t++){const e=(d+t+16)%16,[u,v]=D16[e],a2=a+u,b2=b+v;if(a2<0||b2<0||a2>=W1||b2>=H1)continue;const k2=b2*W1+a2;if(F.no[k2])continue;const c=step(k,e,X(a),Y(b),o.rail);if(c>=1e8)continue;const n=gs+c+(t?turn:0)+F.ex[k2]*hy(u,v)*(o.far?o.far(X(a2),Y(b2)):1),s2=k2*16+e;if(n<g[s2]-1e-4){g[s2]=n;pr[s2]=s;Q.push(n+h(X(a2),Y(b2)),s2);}}}
  return null;}

 // ── 2. 매끈하게 ──
 const len=p=>{let l=0;for(let i=1;i<p.length;i++)l+=hy(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l;};
 function res(p,st){const L=len(p),n=max(2,Math.round(L/st)),o=[p[0].slice()];let k=1,acc=0;for(let q=1;q<n;q++){const s=L*q/n;while(k<p.length-1&&acc+hy(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1])<s){acc+=hy(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);k++;}const a=p[k-1],b=p[k],l=hy(b[0]-a[0],b[1]-a[1])||1,t=(s-acc)/l;o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}o.push(p[p.length-1].slice());return o;}
 // 양 끝 방향을 지키며 고르게 (sg : 고르는 폭)
 function smooth(p,d0,d1,sg){const q=res(p,1),n=q.length,R=Math.ceil(sg*2.6),W=[];let s=0;for(let i=-R;i<=R;i++){const w=Math.exp(-i*i/(2*sg*sg));W.push(w);s+=w;}const at=i=>i<0?[q[0][0]+d0[0]*i,q[0][1]+d0[1]*i]:i>=n?[q[n-1][0]+d1[0]*(i-n+1),q[n-1][1]+d1[1]*(i-n+1)]:q[i];
  const o=q.map((_,i)=>{let x=0,z=0;for(let j=-R;j<=R;j++){const c=at(i+j),w=W[j+R];x+=c[0]*w;z+=c[1]*w;}return[x/s,z/s];});
  const A=[q[0][0]-o[0][0],q[0][1]-o[0][1]],B=[q[n-1][0]-o[n-1][0],q[n-1][1]-o[n-1][1]],T=sg*3;for(let i=0;i<n;i++){const f=x=>{const t=max(0,1-x/T);return t*t*(3-2*t);},a=f(i),b=f(n-1-i);o[i][0]+=A[0]*a+B[0]*b;o[i][1]+=A[1]*a+B[1]*b;}return o;}
 // 다듬은 뒤에도 마당·바다를 안 밟는지
 const clear=(p,m=39)=>p.every(([x,z])=>hy(x-dX,z-CZ0)>=m&&!isSea(x,z));
 // 성긴 점(저장) ↔ 촘촘한 점
 const thin=p=>res(p,6).map(v=>v.map(c=>Math.round(c*10)/10));
 function dense(p,st=.5){if(p.length<3)return res(p,st);const c=new THREE.CatmullRomCurve3(p.map(v=>new THREE.Vector3(v[0],0,v[1])),false,'centripetal'),L=c.getLength(),n=max(2,Math.round(L/st));c.arcLengthDivisions=n;c.updateArcLengths();return c.getSpacedPoints(n).map(v=>[v.x,v.z]);}

 // ── 3. 청사 앞 네거리 : 앞(남쪽)을 먼저, 물·비탈을 피해 곧은 길 두 개 ──
 function cross(){let best=null;const arm=(x,z,ux,uz,want)=>{let l=0,c=0,p=ground0(x,z);for(let s=2;s<=want;s+=2){const a=x+ux*s,b=z+uz*s;let wet=false;for(const o of[-3,0,3])if(isWater(a-uz*o,b+ux*o))wet=true;const h=ground0(a,b);if(wet||abs(h-p)>.62||hy(a-dX,b-CZ0)<38||abs(a)>HX-30||abs(b)>HZ-30)break;c+=((h-p)/2/.1)**2+(abs(ground0(a-uz*3,b+ux*3)-ground0(a+uz*3,b-ux*3))/6/.2)**2*.6;p=h;l=s;}return[l,c];};
  for(const sz of[1,-1])for(let v=42;v<=92;v+=2)for(const sx of[1,-1])for(let u=40;u<=84;u+=2){const x=2*Math.round((dX+sx*u)/2),z=2*Math.round((CZ0+sz*v)/2);if(isWater(x,z)||isWater(x+5,z)||isWater(x-5,z)||isWater(x,z+5)||isWater(x,z-5))continue;const a=[arm(x,z,-1,0,sx>0?u+56:58),arm(x,z,1,0,sx<0?u+56:58),arm(x,z,0,-1,sz>0?v+56:58),arm(x,z,0,1,sz<0?v+56:58)],m=min(...a.map(q=>q[0]));
    const c=a.reduce((s,q)=>s+q[1]*.7+max(0,56-q[0])*.8,0)+(m<14?60:0)+(sz<0?46:0)+(v-42)*.22+(u-40)*.16;if(!best||c<best.c)best={c,x,z,a:a.map(q=>max(8,q[0]))};}
  return best;}
 // 맵 끝에 닿는 자리 : 물·굴이 아닌 고른 땅
 const dry=(x,z,s)=>{const e=out(s);for(let t=-12;t<=10;t+=2)for(const o of[-3,0,3]){const a=x+e[0]*t-e[1]*o,b=z+e[1]*t+e[0]*o;if(isWater(a,b)||abs(ground0(a,b)-ground0(x,z))>2.6)return false;}return true;};
 const edgeGoal=(s,m=.82)=>{const f=s==='W'?(a,b,d)=>a===0&&abs(Y(b))<HZ*m&&dd(d,8)<=2:s==='E'?(a,b,d)=>a===W1-1&&abs(Y(b))<HZ*m&&dd(d,0)<=2:s==='N'?(a,b,d)=>b===0&&abs(X(a))<HX*m&&dd(d,12)<=2:(a,b,d)=>b===H1-1&&abs(X(a))<HX*m&&dd(d,4)<=2;return(a,b,d)=>f(a,b,d)&&dry(X(a),Y(b),s);};
 const edgeH=s=>s==='W'?x=>x+NX*U:s==='E'?x=>NX*U-x:s==='N'?(x,z)=>z+NZ*U:(x,z)=>NZ*U-z;
 const out=s=>s==='W'?[-1,0]:s==='E'?[1,0]:s==='N'?[0,-1]:[0,1];
 // 한 쪽 팔 : (x,z) 에서 s 쪽 맵 끝까지 · o.port 면 바닷가(항구)까지 · 지을 수 없는 자리가 나오면 거기를 피해 다시
 const shoreAt=(x,z,m=30)=>{let b=null;for(let r=2;r<=m&&!b;r+=1)for(let q=0;q<48;q++){const a=q/48*2*PI,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;if(isSea(u,v)&&isSea(x+Math.cos(a)*(r+7),z+Math.sin(a)*(r+7))){b=[u,v,Math.cos(a),Math.sin(a),r];break;}}return b;};
 function flaws(st){const pf=tunnelProfile(st),o=[];for(let n=1;n<st.path.length;n++){if(pf.h[n]==null||pf.h[n-1]==null||pf.tn[n]||pf.tn[n-1])continue;if(abs(pf.h[n]-pf.h[n-1])>1)o.push([cx(st.path[n][0]),cz(st.path[n][1])]);}
  for(const c of st.cells.values()){const x=cx(c.i),z=cz(c.j);if(occ.has(key(c.i,c.j))&&!pf.tn[c.idx]||nearDocheong(x,z))o.push([x,z]);}return o;}
 function armTo(x,z,s,o={}){field();const d0=o.d0??SD[s],w=o.w||2;let last=null;for(let t=0;t<16;t++){const r=armOnce(x,z,s,d0,o);if(!r)break;const st=CVT.stroke(CVT.fit(dense(thin(r.p))),w),bad=checkStroke(st);if(!bad)return r;const L=flaws(st);last=r;if(!L.length)break;let n=0;
   for(const[u,v]of L){const a=Math.round(u/U)+NX,b=Math.round(v/U)+NZ;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const p=a+i,q=b+j;if(p<0||q<0||p>=W1||q>=H1||hy(X(p)-x,Y(q)-z)<(t<6?26:14))continue;if(!F.no[q*W1+p]){F.no[q*W1+p]=1;n++;}}}
   F.c.fill(-1);if(!n)break;}return o.any?last:null;}
 function armOnce(x,z,s,d0,o){const e=out(s),T=o.to;let r=null;
  if(o.port){const near=(a,b)=>!!shoreAt(X(a),Y(b),15);r=find(x,z,d0,(a,b,d)=>(T?hy(X(a)-T[0],Y(b)-T[1])<T[2]:dd(d,SD[s])<=4&&hy(X(a)-x,Y(b)-z)>50)&&near(a,b),T?(u,v)=>max(0,hy(u-T[0],v-T[1])-T[2]):()=>0,{turn:5,...o});}
  else if(T)r=find(x,z,d0,(a,b)=>hy(X(a)-T[0],Y(b)-T[1])<=T[2],(u,v)=>max(0,hy(u-T[0],v-T[1])-T[2]),{turn:5,...o});
  else r=find(x,z,d0,edgeGoal(s),edgeH(s),{turn:5,...o});
  if(!r)return null;const P=r.P;P[0]=[x,z];const L=P[P.length-1],D=D16[r.d],l=hy(...D);let d1=[D[0]/l,D[1]/l];if(!o.port&&!T){const t=s==='W'||s==='E'?(HX-7.2-abs(L[0])):(HZ-7.2-abs(L[1]));if(t>0)P.push([L[0]+e[0]*t,L[1]+e[1]*t]);d1=e;}
  const v0=D16[d0],l0=hy(...v0),dv=[v0[0]/l0,v0[1]/l0];for(const sg of[10,7,5,3]){const q=smooth(P,dv,d1,sg);if(sg>3&&!clear(q))continue;return{p:q,port:!!o.port,c:r.c,d:r.d};}}
 // 지나간 자리는 다음 길이 되도록 피함
 function mark(p,v=1,r=2){field();for(const[x,z]of res(p,6)){const a=Math.round(x/U)+NX,b=Math.round(z/U)+NZ;for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const u=a+i,w=b+j;if(u>=0&&w>=0&&u<W1&&w<H1)F.ex[w*W1+u]=max(F.ex[w*W1+u],v*30/(1+hy(i,j)));}}}

 // 실제 여객선 터미널 자리 (없으면 가까운 동쪽 바닷가)
 const PORT_AT={pohang:[36.0507,129.379]};

 // ── 4. 새 맵 계획 → 저장할 자료 ──
 function plan(){if(PLACE==='ulleung')return planIsle();F=null;const C=cross();if(!C)return null;const w=B.street.road,[aw,ae,an,as]=C.a,I=v=>Math.round(v/CS)-1,ev=l=>2*Math.floor(l/2);
  const i0=I(C.x),j0=I(C.z),W0=[i0-ev(aw)/2,j0],E0=[i0+ev(ae)/2,j0],N0=[i0,j0-ev(an)/2],S0=[i0,j0+ev(as)/2],ctr=c=>[(c[0]+w/2)*CS,(c[1]+w/2)*CS];
  const R=[{n:(DC?'도청':GP.s)+'로',t:'street',m:[W0,E0]},{n:'중앙로',t:'street',m:[S0,N0]}],port=[];const far=(x,z)=>hy(x-C.x,z-C.z)<70?.1:1;
  mark([ctr(W0),ctr(E0)],.6,1);mark([ctr(S0),ctr(N0)],.6,1);
  const done=[],r1=v=>Math.round(v*10)/10,harbor=p=>{const e=p[p.length-1],q=shoreAt(e[0],e[1],34);if(q)port.push({s:'E',e:e.map(r1),q:q.slice(0,2).map(r1),n:q.slice(2,4).map(v=>Math.round(v*1000)/1000)});};
  for(const[k,s,c]of[[0,'W',W0],[0,'E',E0],[1,'S',S0],[1,'N',N0]]){const sea=GP.sea&&s==='E',o={far};if(sea){o.port=1;const t=PORT_AT[PLACE];if(t){const[u,v]=pixOf(...t),q=fromPix(u,v);o.to=[q[0],q[1],46];}}const e=out(s),q=s==='W'||s==='S'?0:1;let r=null,c2=c;   // 시작 자리가 가파르면 곧은 길을 조금 줄여서 다시
   for(const n of[0,3,6,10,14,18]){c2=[c[0]-e[0]*n,c[1]-e[1]*n];if(abs(c2[0]-i0)+abs(c2[1]-j0)<3)break;const[x,z]=ctr(c2);r=armTo(x,z,s,o)||(sea?armTo(x,z,s,{far}):null);if(r)break;F=null;field();for(const v of done)mark(v);}
   if(!r)continue;R[k].m[q]=c2;done.push(r.p);mark(r.p);R[k][q?'b':'a']=thin(r.p);if(r.port)harbor(r.p);}
  // 청사 앞마당에서 큰길로 나가는 짧은 길
  if(C.z>CZ0){const i=Math.floor(dX/CS),jz=Math.ceil((CZ0+33)/CS);if(j0-1-jz>=1&&i>=W0[0]&&i<=E0[0])R.push({n:HN+'앞길',t:'alley',m:[[i,jz],[i,j0-1]]});}
  return{x:[C.x,C.z],roads:R,port};}

 // 울릉 : 섬이라 맵 끝으로 나가는 길 대신 섬을 한 바퀴 도는 길 (도동 → 저동 → 천부 → 현포 → 태하 / 도동 → 사동 → 남양 → 태하) + 사동항
 function planIsle(){F=null;field();const w=2,at=(la,lo)=>fromPix(...pixOf(la,lo)),r1=v=>Math.round(v*10)/10,DH=at(37.4812,130.9092);let K=null;   // 청사 가까이 고른 자리
  for(let r=43;r<=66;r+=2)for(let q=0;q<60;q++){const a=q/60*2*PI,x=2*Math.round((dX+Math.cos(a)*r)/2),z=2*Math.round((CZ0+Math.sin(a)*r)/2);let lo=1e9,hi=-1e9,bad=false;for(let u=-9;u<=9;u+=3)for(let v=-9;v<=9;v+=3){if(isWater(x+u,z+v))bad=true;const h=ground0(x+u,z+v);lo=min(lo,h);hi=max(hi,h);}if(bad||hy(x-dX,z-CZ0)<42)continue;const c=(hi-lo)*3+hy(x-DH[0],z-DH[1])*.3+(r-43)*.2;if(!K||c<K.c)K={c,x,z};}
  if(!K)return null;const all=[...Array(16).keys()],R=[],port=[];
  // 여러 곳을 차례로 지나는 길
  const tour=(d0,W)=>{let x=K.x,z=K.z,P=[[x,z]],d=d0,first=true;for(const[la,lo,rad]of W){const T=[...at(la,lo),rad||26],o={to:T,any:1,dirs:first?all.filter(q=>dd(q,d0)<=2):[d,(d+1)%16,(d+15)%16]};const r=find(x,z,d,(a,b)=>hy(X(a)-T[0],Y(b)-T[1])<=T[2],(u,v)=>max(0,hy(u-T[0],v-T[1])-T[2]),{turn:4,dirs:o.dirs});if(!r)return null;for(const q of r.P.slice(1))P.push(q);[x,z]=P[P.length-1];d=r.d;first=false;}
   const D=D16[d],l=hy(...D),v=D16[d0],l0=hy(...v);return{p:smooth(P,[v[0]/l0,v[1]/l0],[D[0]/l,D[1]/l],6),d};};
  const good=(p)=>{const st=CVT.stroke(CVT.fit(dense(thin(p))),w);return[checkStroke(st),flaws(st)];};
  // 가파른 곳이 나오면 막고 다시
  const solve=(D,W)=>{let best=null;const keep=F.no.slice();for(let t=0;t<70;t++){let q=null;for(const d of D){q=tour(d,W);if(q)break;}if(!q)break;const[bad,L]=good(q.p);if(!bad){best={q,n:0};break;}if(!best||L.length<best.n)best={q,n:L.length};let n=0;
    for(const m of[0,1]){if(n)break;for(const[u,v]of L){if(hy(u-K.x,v-K.z)<14)continue;const a=Math.round(u/U)+NX,b=Math.round(v/U)+NZ;for(let i=-m;i<=m;i++)for(let j=-m;j<=m;j++){const k=(b+j)*W1+a+i;if(!F.no[k]){F.no[k]=1;n++;}}}}F.c.fill(-1);if(!n)break;}F.no.set(keep);F.c.fill(-1);return best&&{...best.q,bad:best.n};};
  const A=solve([12,13,11,14,10,0],[[37.4975,130.909,26],[37.5330,130.9035,34],[37.5405,130.8720,24],[37.5255,130.8290,24],[37.5110,130.8060,24]]);if(A){R.push({n:'울릉순환로',t:'street',c:thin(A.p)});mark(A.p,1,1);}
  const E=A?A.p[A.p.length-1]:null,Bq=solve([8,7,9,6,5,4],[[37.4615,130.8755,26],[37.4690,130.8335,26],E?[y2lat(ty0+toPix(...E)[1]/256,Z),x2lon(tx0+toPix(...E)[0]/256,Z),9]:[37.511,130.806,24]]);if(Bq){const p=Bq.p;if(E&&hy(p[p.length-1][0]-E[0],p[p.length-1][1]-E[1])<14)p.push(E.slice());R.push({n:'사동로',t:'street',c:thin(p)});
   // 여객선 : 사동항 (울릉신항)
   const T=at(37.4602,130.8795);let e=null;for(const v of p){const d=hy(v[0]-T[0],v[1]-T[1]);if(!e||d<e[2])e=[v[0],v[1],d];}const q=e&&shoreAt(e[0],e[1],80);if(q)port.push({s:'E',e:e.slice(0,2).map(r1),q:q.slice(0,2).map(r1),n:q.slice(2,4).map(v=>Math.round(v*1000)/1000)});}
  return{x:[K.x,K.z],roads:R,port,bad:[A&&A.bad||0,Bq&&Bq.bad||0],흠:[A,Bq].map(q=>q&&q.bad?good(q.p)[1].map(v=>v.map(Math.round)):[])};}

 // ── 5. 깔기 ──
 function lay(N){const rep=[];for(const r of N.roads){const w=B[r.t].road;if(r.c){const s=CVT.stroke(CVT.fit(dense(r.c)),w),{id,added}=addStroke(r.t,s,{noJoin:true,name:r.n});if(added)RR[id].gate=2;else rep.push([r.n,'굽은 길','자리 없음']);continue;}
   const st=strokeCells(r.m[0],r.m[1],w),bad=checkStroke(st);if(bad){rep.push([r.n,'가운데',bad]);continue;}const{id,added}=addStroke(r.t,st,{noJoin:true,name:r.n});if(!added){rep.push([r.n,'가운데','자리 없음']);continue;}
   for(const[q,atEnd]of[['a',false],['b',true]]){if(!r[q])continue;const s2=CVT.stroke(CVT.fit(dense(r[q])),w),b2=checkStroke(s2);if(b2){rep.push([r.n,q,b2]);continue;}extendRoad({R:RR[id],atEnd},s2);}RR[id].gate=2;}return rep;}
 // ── 6. 철길 계획 (2.9.0) : 역 하나를 두 노선이 함께 씀 · A 서쪽 ↔ 북쪽 · B 남쪽 ↔ 동쪽 → 서로 만나지 않음 ──
 //   { t 역 가운데(선로 사이), ax 'h'|'v' 선로 방향, b 역 건물 쪽(+1 남·동 / -1 북·서), i0, j0, rot 역 건물 칸, ac 역앞길 칸, A:{a,b}, B:{a,b} 끝까지 가는 점들 }
 const RAILST={half:46,gap:2.4,bw:14,bd:10,off:18},GOAL=s=>{const m=.86;return s==='W'?(a,b,d)=>a===0&&abs(Y(b))<HZ*m&&dd(d,8)<=2:s==='E'?(a,b,d)=>a===W1-1&&abs(Y(b))<HZ*m&&dd(d,0)<=2:s==='N'?(a,b,d)=>b===0&&abs(X(a))<HX*m&&dd(d,12)<=2:(a,b,d)=>b===H1-1&&abs(X(a))<HX*m&&dd(d,4)<=2;};
 function stationSites(C,o={}){const L=[],{half,off,bw,bd}=RAILST,mid=o.mid||[dX,CZ0];
  for(let r=o.r0||72;r<=(o.r1||250);r+=6)for(let q=0,n=Math.round(r*.55);q<n;q++){const a=q/n*2*PI,x=2*Math.round((mid[0]+Math.cos(a)*r)/2),z=2*Math.round((mid[1]+Math.sin(a)*r)/2);if(abs(x)>HX-120||abs(z)>HZ-120)continue;
   for(const ax of['h','v'])for(const b of[1,-1]){const h=ax==='h',bx=h?x:x+b*off,bz=h?z+b*off:z,rot=h?(b>0?0:2):(b>0?3:1),[w,d]=h?[bw,bd]:[bd,bw],i0=Math.round(bx/CS-w/2),j0=Math.round(bz/CS-d/2);let lo=1e9,hi=-1e9,bad=false;
    for(let i=-1;i<=w&&!bad;i+=1.5)for(let j=-1;j<=d;j+=1.5){const X1=(i0+i+.5)*CS,Z1=(j0+j+.5)*CS;if(isWater(X1,Z1)||hy(X1-dX,Z1-CZ0)<42||roads.has(key(Math.floor(X1/CS),Math.floor(Z1/CS)))||occ.has(key(Math.floor(X1/CS),Math.floor(Z1/CS)))){bad=true;break;}const g=ground0(X1,Z1);lo=min(lo,g);hi=max(hi,g);}
    if(bad||hi-lo>3.4)continue;let wet=0,tr=0,near=false;for(let s=-half;s<=half;s+=4){const u=h?x+s:x,v=h?z:z+s;if(hy(u-dX,v-CZ0)<46)near=true;if(isSea(u,v)){near=true;break;}if(isWater(u,v))wet++;const g=ground0(u,v);tr=max(tr,abs(g-(lo+hi)/2));for(const e of[-5,0,5])if(occ.has(key(...cellOf(h?u:u+e,h?v+e:v))))near=true;}if(near||tr>6.5)continue;
    // 역 앞에서 가장 가까운 큰길까지 곧은 길
    const f=FRONT[rot],c=[h?i0+w/2-1:(b>0?i0+w:i0-2),h?(b>0?j0+d:j0-2):j0+d/2-1];let ac=null;for(let t=0;t<=30;t++){const i=c[0]+f[0]*t,j=c[1]+f[1]*t,q1=roads.get(key(i,j)),q2=roads.get(key(i+(h?1:0),j+(h?0:1)));if(q1||q2){const Q=q1||q2;if(q1&&q2&&!Q.tn&&!Q.br&&t>=2)ac=[c,[c[0]+f[0]*(t-(b>0?1:1)),c[1]+f[1]*(t-1)],t];break;}if(isWater(cx(i),cz(j))||occ.has(key(i,j)))break;}
    if(!ac)continue;L.push({c:abs(r-(o.best||120))*.16+ac[2]*.5+(hi-lo)*5+wet*1.5+tr*1.2,x,z,ax,b,rot,i0,j0,ac});}}
  L.sort((p,q)=>p.c-q.c);return L;}
 function railArm(x,z,d0,s,o={}){for(let t=0;t<9;t++){const r=railArm1(x,z,d0,s,o);if(!r||!F.oc)return r;const L=touch(r.p,3.3);if(!L.length)return r;let n=0;for(const[u,v]of L){const a=Math.round(u/U)+NX,b=Math.round(v/U)+NZ;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const p=a+i,q=b+j;if(p<0||q<0||p>=W1||q>=H1||hy(X(p)-x,Y(q)-z)<18)continue;if(!F.no[q*W1+p]){F.no[q*W1+p]=1;n++;}}}if(!n)return null;}return null;}
 function railArm1(x,z,d0,s,o={}){const v=D16[d0],l0=hy(...v),dv=[v[0]/l0,v[1]/l0],r=find(x,z,d0,GOAL(s),edgeH(s),{turn:16,rail:1,far:o.far});if(!r)return null;const P=r.P;P[0]=[x,z];const L=P[P.length-1],e=out(s),t=s==='W'||s==='E'?HX-3-abs(L[0]):HZ-3-abs(L[1]);if(t>0)P.push([L[0]+e[0]*t,L[1]+e[1]*t]);for(const sg of[26,20,14,9]){const q=smooth(P,dv,e,sg);if(sg>9&&!clear(q,41))continue;return{p:q,c:r.c};}}
 function railPlan(N,o={}){if(PLACE==='ulleung')return null;const S=stationSites(N&&N.x,o).slice(0,o.tries||14);let best=null;const{half,gap}=RAILST,sea=s=>GP.sea&&s==='E';
  for(const T of S){F=null;field();if(occ.size)avoid(2);const h=T.ax==='h',far=(x,z)=>1;if(N)for(const q of N.x?[[N.x[0],N.x[1]]]:[]){const a=Math.round(q[0]/U)+NX,b=Math.round(q[1]/U)+NZ;for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){const u=a+i,w=b+j;if(u>=0&&w>=0&&u<W1&&w<H1)F.ex[w*W1+u]=max(F.ex[w*W1+u],max(0,1-hy(i,j)/9.5)*20);}}
   // 길 위를 따라 달리지 않게 (가로지르기만) · 역 건물 자리는 지나지 않게
   for(const c of roads.keys()){const p=c.indexOf(','),a=Math.round(cx(+c.slice(0,p))/U)+NX,b=Math.round(cz(+c.slice(p+1))/U)+NZ;if(a>=0&&b>=0&&a<W1&&b<H1)F.ex[b*W1+a]=max(F.ex[b*W1+a],13);}
   // 청사 둘레는 비워 둠 (앞이 가리지 않게 · 마을이 자랄 자리)
   for(let b=0;b<H1;b++)for(let a=0;a<W1;a++){const d=hy(X(a)-dX,Y(b)-CZ0);if(d<104)F.ex[b*W1+a]=max(F.ex[b*W1+a],(1-d/104)*46);}
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const u=Math.round((h?T.x+i*U:T.x+T.b*(20+0))/U)+NX+(h?0:j>0?1:0),w=Math.round((h?T.z+T.b*20:T.z+j*U)/U)+NZ;if(u>=0&&w>=0&&u<W1&&w<H1)F.no[w*W1+u]=1;}
   const E=h?[[T.x-half,T.z,8],[T.x+half,T.z,0]]:[[T.x,T.z-half,12],[T.x,T.z+half,4]],off=(p,k)=>h?[p[0],p[1]+k*gap]:[p[0]+k*gap,p[1]];
   const J=h?[['A','a','W',E[0],-1],['B','b','E',E[1],1],['A','b','N',E[1],-1],['B','a','S',E[0],1]]:[['A','b','N',E[0],-1],['B','a','S',E[1],1],['A','a','W',E[1],-1],['B','b','E',E[0],1]];
   const R={A:{},B:{}};let c=T.c*3,ok=true;for(const[k,q,s,e,g]of J){if(sea(s))continue;const[x,z]=off(e,g),r=railArm(x,z,e[2],s);if(!r){ok=false;c+=4000;continue;}c+=r.c;R[k][q]=res(r.p,10).map(v=>v.map(w=>Math.round(w*10)/10));mark(r.p,4,2);}
   if(o.first&&ok&&best&&best.ok)break;if(!best||c<best.c)best={c,ok,v:{t:[T.x,T.z],ax:T.ax,b:T.b,i0:T.i0,j0:T.j0,rot:T.rot,ac:T.ac.slice(0,2),A:R.A,B:R.B}};}
  return best&&best.v;}
 return{avoid,touch,railPlan,stationSites,RAILST,plan,lay,find,field,armTo,smooth,dense,thin,mark,cross,isSea,res,len,clear,step,D16,SD,dd,edgeGoal,edgeH,out,reset:()=>{F=null;},U,NX,NZ,X,Y,W1,H1};
})();
