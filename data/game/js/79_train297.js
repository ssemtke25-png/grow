// ════════════════════════════════════════════════════════════════
// 79. 기차 두 가지 (2.9.7) — 증기기관차(느림 · 바퀴와 막대가 돌고 연기가 몽글몽글) · 고속열차(KTX급 · 빠름)
//   TRAIN297.set('steam'|'ktx', 칸 수) → 앞에서부터 차례대로인 칸 목록 · 칸은 +z 가 앞 · 높이 0 = 침목 윗면, 레일 윗면 .17
//   칸의 userData.face : 1 이면 가는 쪽을 보고, -1 이면 뒤를 봄 (끝에서 되돌아갈 때 칸을 돌리지 않고 순서만 바꿈)
// ════════════════════════════════════════════════════════════════
const TRAIN297=(()=>{
 const T=THREE,PI=Math.PI,RAILY=.17,KIND={steam:{n:'증기기관차',ic:'🚂',v:8,trip:11,a:1.1,cars:4,kmh:60},ktx:{n:'고속열차',ic:'🚄',v:23,trip:27,a:3.1,cars:6,kmh:305}};
 const col=c=>{const k=new T.Color(c);return[k.r,k.g,k.b];};
 // ── 모으개 : 도형을 색과 함께 한 덩어리로 ──
 const bag=()=>({P:[],N:[],C:[]}),M4=new T.Matrix4(),N3=new T.Matrix3(),V=new T.Vector3();
 function add(b,g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){const q=g.index?g.toNonIndexed():g,p=q.attributes.position,n=q.attributes.normal,k=col(c);M4.makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);N3.getNormalMatrix(M4);for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i).applyMatrix4(M4);b.P.push(V.x,V.y,V.z);V.fromBufferAttribute(n,i).applyMatrix3(N3).normalize();b.N.push(V.x,V.y,V.z);b.C.push(...k);}}
 const bx=(b,w,h,d,c,x,y,z,rx=0,ry=0,rz=0)=>add(b,new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz);
 const cz=(b,r,l,c,x,y,z,s=14,r2=r,open=false)=>add(b,new T.CylinderGeometry(r2,r,l,s,1,open),c,x,y,z,PI/2);          // 앞뒤로 누운 원통 (r 뒤쪽... r2 앞쪽)
 const cy=(b,r,r2,h,c,x,y,z,s=12)=>add(b,new T.CylinderGeometry(r2,r,h,s),c,x,y,z);
 const cx_=(b,r,l,c,x,y,z,s=16)=>add(b,new T.CylinderGeometry(r,r,l,s),c,x,y,z,0,0,PI/2);
 const sp=(b,r,c,x,y,z,sy=1,a=12,e=8)=>{const g=new T.SphereGeometry(r,a,e);g.scale(1,sy,1);g.computeVertexNormals();add(b,g,c,x,y,z);};
 function tri(b,p,n,c){for(let k=0;k<3;k++){b.P.push(...p[k]);b.N.push(...(n[k].length?n[k]:n));b.C.push(...c);}}
 function quad(b,A,B1,C1,D,c,o){const u=[C1[0]-A[0],C1[1]-A[1],C1[2]-A[2]],v=[D[0]-B1[0],D[1]-B1[1],D[2]-B1[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(e=>e/l);const f=n[0]*o[0]+n[1]*o[1]+n[2]*o[2]<0;if(f)n=n.map(e=>-e);const k=typeof c==='string'?col(c):c;for(const p of f?[A,C1,B1,A,D,C1]:[A,B1,C1,A,C1,D]){b.P.push(...p);b.N.push(...n);b.C.push(...k);}}
 const geo=(b,color=true)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(b.N),3));if(color)g.setAttribute('color',new T.BufferAttribute(new Float32Array(b.C),3));g.computeBoundingSphere();return g;};
 // 단면을 이어 만든 매끈한 몸통 : S = [[z,반폭,아래,위], …] · R = 단면 모양 [[가로비,세로비], …] (아래 → 위, 한쪽) · paint(띠, 토막) → 색
 function loft(b,S,R,paint){const n=R.length,m=2*n-1,ring=s=>{const[z,w,lo,hi]=s,o=[];for(let i=0;i<n;i++)o.push([R[i][0]*w,lo+R[i][1]*(hi-lo),z]);for(let i=n-2;i>=0;i--)o.push([-R[i][0]*w,lo+R[i][1]*(hi-lo),z]);return o;},G=S.map(ring),NV=G.map(r=>r.map(()=>[0,0,0]));
  const fn=(a,p,q)=>{const u=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],v=[q[0]-a[0],q[1]-a[1],q[2]-a[2]];return[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];},F=[];
  for(let i=0;i<S.length-1;i++)for(let k=0;k<m-1;k++)for(const t of[[[i,k],[i,k+1],[i+1,k+1]],[[i,k],[i+1,k+1],[i+1,k]]]){const w=t.map(([a,e])=>G[a][e]),f=fn(...w);for(const[a,e]of t)for(let q=0;q<3;q++)NV[a][e][q]+=f[q];F.push([t,i,k<n-1?k:m-2-k]);}
  for(const r of NV)for(const v of r){const l=Math.hypot(...v)||1;v[0]/=l;v[1]/=l;v[2]/=l;}
  const mid=G[0][n-1],up=NV[0][n-1][1]<0?-1:1;   // 바깥을 보게
  for(const[t,i,k]of F){const c=col(paint(k,i));let q=t;if(up<0)q=[t[0],t[2],t[1]];for(const[a,e]of q){b.P.push(...G[a][e]);b.N.push(...NV[a][e].map(v=>v*up));b.C.push(...c);}}
  return{G,ring,cap(i,c,d){const r=G[i];for(let k=1;k<m-1;k++){const p=[r[0],r[k],r[k+1]],f=fn(...p);tri(b,(f[2]*d>0)?p:[p[0],p[2],p[1]],[0,0,d],col(c));}}};}
 const arch=(w,h,n=8)=>Array.from({length:n+1},(_,k)=>{const a=k/n*PI/2;return[Math.cos(a)*w,Math.sin(a)*h];});   // 둥근 지붕 단면

 // ── 고속열차 : 앞코가 긴 유선형 · 흰 몸통에 남색 띠와 주황 줄 ──
 const WHT='#f4f6f8',NAVY='#2b558f',ORG='#f0843a',GLSS='#1c2836',ROOF='#c2cad2',SKRT='#48525f';
 const KR=[[.78,0],[.93,.05],[1,.15],[1,.285],[1,.325],[.996,.40],[.978,.685],[.95,.765],[.86,.872],[.67,.952],[.36,.99],[0,1]];
 const kPaint=k=>k<2?SKRT:k===2?NAVY:k===3?ORG:k===4?WHT:k===5?GLSS:k<8?WHT:ROOF;
 const CACHE={};
 function ktxHead(){const A=bag(),W=bag(),L=bag(),H=2.88,B=.26,f=(z,w,t,b=0)=>[z,1.17*w,B+b,B+t*(H-B)];
  const S=[f(-3.45,1,1),f(.55,1,1),f(.72,1,1),f(1.35,.995,.985),f(1.95,.975,.935),f(2.5,.935,.845),f(3.0,.87,.73),f(3.45,.775,.60),f(3.85,.645,.475),f(4.18,.47,.355,.02),f(4.4,.27,.26,.05),f(4.5,.10,.20,.09)];
  const q=loft(A,S,KR,(k,i)=>{if(i>=4&&i<6&&k>=8)return GLSS;if(i>=1&&k===5)return i<2?WHT:i>7?GLSS:GLSS;if(i>=6&&k>=6)return WHT;if(i>=9&&k>=2)return WHT;return kPaint(k);});q.cap(0,'#39424d',-1);q.cap(S.length-1,WHT,1);
  // 앞유리 가운데 살 · 전조등
  for(const e of[-1,1]){const g=(i,k,t,u)=>{const r=q.ring(S[i].map((v,m)=>v+(S[i+1][m]-v)*u)),a=r[k],c=r[k+1],x=a[0]+(c[0]-a[0])*t,y=a[1]+(c[1]-a[1])*t;return[(x+.014)*e,y+.006,a[2]+.012];};quad(L,g(6,5,.35,.1),g(8,5,.35,.35),g(8,5,.85,.2),g(6,5,.85,.0),'#fff6dc',[e*.5,.2,.8]);}
  side(A,W,[-2.35,-1.45,-.55],[.18],1);under(A,[-2.2,1.5]);bx(A,1.15,.12,1.9,'#aeb7bf',0,2.9,-1.6);return[geo(A),geo(W,false),geo(L,false)];}
 function wq(b,e,z,l,h0,h1,c,o=.012){const p=(h,z2)=>{let k=0;while(k<KR.length-2&&KR[k+1][1]<h)k++;const t=(h-KR[k][1])/(KR[k+1][1]-KR[k][1]||1),w=KR[k][0]+(KR[k+1][0]-KR[k][0])*t;return[e*(1.17*w+o),.26+h*2.62,z2];};quad(b,p(h0,z-l/2),p(h0,z+l/2),p(h1,z+l/2),p(h1,z-l/2),c,[e,.05,0]);}
 function side(A,W,win,door){for(const e of[-1,1]){for(const z of win)wq(W,e,z,.66,.435,.65,'#fff');for(const z of door){wq(A,e,z,.62,.12,.75,'#dde3e9');wq(A,e,z,.035,.12,.75,'#9aa5b0',.02);for(const s of[-1,1])wq(W,e,z+s*.15,.17,.46,.66,'#fff',.02);}}}
 function under(A,L){bx(A,1.7,.3,6.4,'#2c333b',0,.42,0);for(const z of L)for(const o of[-.45,.45])for(const e of[-1,1]){cx_(A,.27,.12,'#5b646d',e*.7,RAILY+.27,z+o,14);cx_(A,.13,.14,'#aeb6bd',e*.7,RAILY+.27,z+o,10);}}
 function ktxMid(pan){const A=bag(),W=bag(),H=2.88;const q=loft(A,[[-3.45,1.17,.26,H],[3.45,1.17,.26,H]],KR,k=>kPaint(k));q.cap(0,'#39424d',-1);q.cap(1,'#39424d',1);side(A,W,[-1.95,-1.17,-.39,.39,1.17,1.95],[-2.92,2.92]);under(A,[-2.3,2.3]);
  loft(A,[[3.45,.98,.45,2.62],[3.88,.98,.45,2.62]],KR,()=>'#2e353d');
  if(pan){bx(A,1.1,.1,2.2,'#8f99a3',0,2.93,0);for(const e of[-1,1]){bx(A,.05,.05,1.15,'#4a545e',e*.22,3.18,.12,-.55);bx(A,.05,.05,1.05,'#4a545e',e*.16,3.62,.18,.6);}bx(A,1.35,.05,.09,'#39424d',0,3.88,-.22);for(const e of[-1,1])bx(A,.3,.05,.09,'#39424d',e*.78,3.82,-.22,0,0,-e*.45);}
  else{bx(A,1.2,.13,1.5,'#aeb7bf',0,2.9,-1.5);bx(A,1.2,.13,1.5,'#aeb7bf',0,2.9,1.5);}return[geo(A),geo(W,false)];}

 // ── 증기기관차 : 초록 보일러 · 놋쇠 띠 · 빨간 바퀴 · 굴뚝 / 뒤에 석탄차 ──
 const GRN='#2f6150',GRN2='#24493d',BLK='#2b2f35',BRS='#d2a546',RED='#b23a2e',CRM='#f3e6c8';
 const DR=.5,DZ=[1.72,.68,-.36],PX=.95,CR_=.22;   // 큰 바퀴 반지름 · 자리
 function wheel(b,x,y,z,r,c,rim,s=20){const e=Math.sign(x);cx_(b,r,.09,'#4b5158',x,y,z,s);cx_(b,r*.86,.11,rim,x,y,z,s);cx_(b,r*.74,.115,'#3a2a26',x,y,z,s);for(let k=0;k<5;k++)bx(b,.13,r*1.5,.055,c,x,y,z,k*PI/5);cx_(b,r*.24,.16,rim,x+e*.01,y,z,10);}
 function steamLoco(){const A=bag(),W=bag(),L=bag(),y0=1.80;
  bx(A,1.35,.24,4.9,BLK,0,.80,1.15);bx(A,2.12,.07,3.75,GRN2,0,1.13,1.5);for(const e of[-1,1])bx(A,.03,.09,3.75,RED,e*1.065,1.12,1.5);
  cz(A,.70,2.75,GRN,0,y0,1.33,18);cz(A,.745,.80,BLK,0,y0,3.06,18);for(const z of[.16,.95,1.74,2.60])cz(A,.722,.065,BRS,0,y0,z,18);
  cz(A,.66,.08,'#3b4148',0,y0,3.48,18);cz(A,.52,.10,'#4a5159',0,y0,3.50,16);cz(A,.12,.16,BRS,0,y0,3.52,10);for(let k=0;k<6;k++){const a=k*PI/3;cz(A,.045,.1,BRS,Math.cos(a)*.59,y0+Math.sin(a)*.59,3.5,6);}bx(A,.07,.07,.09,BRS,.0,y0+.3,3.54);bx(A,.5,.05,.06,'#6b737b',0,y0,3.56,0,0,.5);
  cy(A,.20,.17,.42,BLK,0,2.62,3.05,14);cy(A,.17,.28,.36,BLK,0,2.98,3.05,14);cy(A,.30,.30,.07,BRS,0,3.17,3.05,14);cy(A,.22,.22,.02,'#111',0,3.212,3.05,12);
  sp(A,.34,BRS,0,2.50,1.78,1.05);cy(A,.36,.34,.14,BRS,0,2.44,1.78,14);sp(A,.27,GRN2,0,2.46,.95,1.0);cy(A,.06,.06,.18,BRS,.0,2.62,.42,8);sp(A,.09,BRS,0,2.76,.42);bx(A,.3,.04,.04,BRS,0,2.86,.42);
  for(const e of[-1,1]){bx(A,.035,.035,3.1,BRS,e*.76,2.06,1.55);cz(A,.27,.86,BLK,e*PX,.70,2.82,14);cz(A,.285,.06,BRS,e*PX,.70,3.24,14);cz(A,.285,.06,BRS,e*PX,.70,2.42,14);bx(A,.2,.4,.7,BLK,e*.72,.95,2.8);bx(A,.06,.09,1.1,'#7b838b',e*PX,.86,1.98);}
  bx(A,2.1,.27,.16,RED,0,.86,3.62);for(const e of[-1,1]){cz(A,.13,.2,'#565d65',e*.72,.87,3.78,12);cz(A,.17,.05,'#7b838b',e*.72,.87,3.9,12);}
  for(let k=-3;k<=3;k++){const x=k*.27;bx(A,.075,.06,.86,k%2?CRM:RED,x*.84,.46,3.98-.09*Math.abs(k),.72,x*.45);}bx(A,1.5,.09,.12,RED,0,.24,4.14-.1);
  cy(A,.05,.05,.18,BLK,0,2.62,3.36,6);cz(A,.19,.26,BRS,0,2.80,3.42,14);cz(L,.155,.03,'#fff',0,2.80,3.56,14);
  // 운전실
  bx(A,2.12,.98,1.25,GRN,0,1.62,-.62);for(const e of[-1,1]){bx(A,.02,.05,1.05,BRS,e*1.07,1.98,-.62);bx(A,.02,.05,1.05,BRS,e*1.07,1.28,-.62);for(const z of[-1.2,-.05])bx(A,.09,.92,.09,GRN,e*1.015,2.52,z);bx(A,.09,.07,1.25,GRN,e*1.015,2.94,-.62);bx(A,.05,.86,.05,CRM,e*1.03,2.52,-.62);bx(A,.03,.36,.42,CRM,e*1.075,1.64,-.62);bx(A,.03,.28,.34,GRN2,e*1.08,1.64,-.62);}
  bx(A,2.0,.9,.05,'#4a3b33',0,2.5,-.02);for(const e of[-1,1]){const x=e*.86;quad(W,[x-.13,2.3,.012],[x+.13,2.3,.012],[x+.13,2.78,.012],[x-.13,2.78,.012],'#fff',[0,0,1]);}
  {const R=arch(1.26,.42);loft(A,[[-1.42,1,2.96,3.96],[.26,1,2.96,3.96]],R,()=>BLK).cap(0,GRN2,-1);const B2=bag();loft(A,[[-.08,.98,2.94,3.94],[.27,1.02,2.965,3.965]],R,()=>BRS).cap(1,GRN2,1);}
  // 작은 바퀴
  for(const e of[-1,1])wheel(A,e*.74,RAILY+.26,3.32,.26,'#8d2f26',RED,14);
  // 석탄차
  bx(A,1.4,.22,2.25,BLK,0,.80,-2.62);bx(A,2.06,.98,2.05,GRN,0,1.45,-2.6);for(const e of[-1,1]){bx(A,.02,.05,1.85,BRS,e*1.04,1.80,-2.6);bx(A,.02,.05,1.85,BRS,e*1.04,1.12,-2.6);}for(const[w,d,x,z]of[[2.14,.08,0,-1.55],[2.14,.08,0,-3.65],[.08,2.1,-1.04,-2.6],[.08,2.1,1.04,-2.6]])bx(A,w,.12,d,GRN2,x,1.98,z);
  {let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let k=0;k<26;k++){const x=(r()-.5)*1.6,z=-2.6+(r()-.5)*1.7,h=.36*(1-Math.abs(x)/1.1)*(1-Math.abs(z+2.6)/1.4);add(A,new T.IcosahedronGeometry(.17+.12*r(),0),r()<.5?'#26282c':'#3a3d43',x,1.98+h,z,r()*3,r()*3);}bx(A,1.9,.1,1.95,'#1f2124',0,1.96,-2.6);}
  for(const z of[-3.2,-2.0])for(const e of[-1,1])wheel(A,e*.74,RAILY+.3,z,.3,'#8d2f26',RED,16);bx(A,.3,.1,.5,BLK,0,.78,-1.35);
  return[geo(A),geo(W,false),geo(L,false)];}
 function axle(){const b=bag();for(const e of[-1,1]){wheel(b,e*.76,0,0,DR,RED,'#cf4a3b',22);bx(b,.1,.26,.18,'#6d2a22',e*.84,.0,-.0+CR_*0,0);cx_(b,.06,.16,'#aeb6bd',e*.88,CR_*(e>0?1:0),CR_*(e>0?0:1),8);bx(b,.125,.2,.42,'#7a2f27',e*.765,CR_*(e>0?-1.35:0),CR_*(e>0?0:-1.35),e>0?PI/2*0:PI/2);}return geo(b);}
 function rod(l,w){const b=bag();bx(b,.05,w,l,'#c9d0d6',0,0,0);for(const e of[-1,1])cx_(b,w*.9,.07,'#e0e5e9',0,0,e*l/2,10);return geo(b);}
 function coach(last){const A=bag(),W=bag(),MAR='#8c3b30',MAR2='#6d2c25',ln=2.95;
  bx(A,1.5,.24,6.7,BLK,0,.80,0);bx(A,2.16,.10,6.9,'#5b4636',0,.95,0);
  bx(A,2.14,.78,2*ln,MAR,0,1.38,0);bx(A,2.10,.74,2*ln,CRM,0,2.12,0);for(const e of[-1,1]){bx(A,.03,.045,2*ln,BRS,e*1.075,1.70,0);bx(A,.03,.045,2*ln,BRS,e*1.075,1.12,0);bx(A,.03,.10,2*ln,MAR2,e*1.06,2.47,0);
   for(let k=-2;k<=2;k++){const z=k*1.08;bx(A,.03,.62,.80,'#7a4a30',e*1.058,2.10,z);quad(W,[e*1.08,1.85,z-.32],[e*1.08,1.85,z+.32],[e*1.08,2.35,z+.32],[e*1.08,2.35,z-.32],'#fff',[e,0,0]);if(k<2)bx(A,.02,.46,.035,MAR2,e*1.075,1.41,z+.54);}}
  {const R=arch(1.24,.40);const q=loft(A,[[-3.42,1,2.50,3.50],[3.42,1,2.50,3.50]],R,()=>'#4a4f57');q.cap(0,CRM,-1);q.cap(1,CRM,1);bx(A,.86,.24,5.3,CRM,0,2.98,0);const r2=arch(.56,.16,5);const p=loft(A,[[-2.78,1,3.08,4.08],[2.78,1,3.08,4.08]],r2,()=>'#3b4047');p.cap(0,CRM,-1);p.cap(1,CRM,1);for(const e of[-1,1])for(let k=-3;k<=3;k++)quad(W,[e*.436,2.92,k*.72-.24],[e*.436,2.92,k*.72+.24],[e*.436,3.05,k*.72+.24],[e*.436,3.05,k*.72-.24],'#fff',[e,0,0]);}
  for(const s of[-1,1]){const z=s*3.42;bx(A,.7,1.36,.03,'#6b3f29',0,1.72,s*(ln+.012));quad(W,[-.18,1.75,s*(ln+.035)],[.18,1.75,s*(ln+.035)],[.18,2.25,s*(ln+.035)],[-.18,2.25,s*(ln+.035)],'#fff',[0,0,s]);for(const e of[-1,1]){bx(A,.07,1.5,.07,MAR2,e*1.0,1.75,z);bx(A,.05,.05,.42,BRS,e*1.0,1.55,z-s*.2);bx(A,.62,.05,.05,BRS,e*.72,1.55,z);for(let k=0;k<3;k++)bx(A,.03,.52,.03,BRS,e*(.5+k*.2),1.27,z);bx(A,.34,.05,.3,'#5b4636',e*1.02,.62,z-s*.18);}
   if(!last||s>0){bx(A,.18,.12,.55,BLK,0,.80,s*3.62);}}
  if(last)for(const e of[-1,1]){cz(A,.10,.12,BRS,e*.86,2.44,-3.5,10);cz(A,.075,.13,'#e0483a',e*.86,2.44,-3.51,10);}
  for(const z of[-2.25,2.25]){bx(A,1.6,.16,1.5,BLK,0,.62,z);for(const o of[-.46,.46])for(const e of[-1,1])wheel(A,e*.74,RAILY+.26,z+o,.26,'#7a2f27','#a8443a',14);}
  return[geo(A),geo(W,false)];}

 // ── 칸 만들기 : 고품질 원본에서 구운 모형 (그림 한 장 · 재질 하나) · 그림을 못 받으면 위의 색칠한 모형 ──
 const TIM=(window.MINI_IMG||{}).trains,BK=TIM&&typeof TRAIN_DATA!=='undefined'?TRAIN_DATA:null,S0=1/(2.4*2000);let TM=null,TN=null;const BG={};
 function tmat(){if(TM)return TM;const t=new T.Texture(TIM);t.needsUpdate=true;if(SOFT_ON)t.minFilter=T.LinearMipmapNearestFilter;t.anisotropy=SOFT_ON?1:4;TM=new T.MeshStandardMaterial({map:t,roughness:.8});TN=new T.MeshBasicMaterial({map:t,color:new T.Color(1.6,1.25,.80),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});return TM;}
 // side : 0 양쪽 · 1 오른쪽만 · -1 왼쪽만 / turn : 왼쪽 바퀴는 90도 앞서게
 function bgeo(k,part,side=0,turn=0){const id=k+part+side;if(BG[id])return BG[id];const d=BK[k][part],u8=Uint8Array.from(atob(d.b),c=>c.charCodeAt(0)),n=d.n,P0=new Int16Array(u8.buffer,0,n*3),U0=new Uint16Array(u8.buffer,n*6,n*2),N0=new Int8Array(u8.buffer,n*10,n*3),L=side?[side]:[1,-1],m=n*L.length,P=new Float32Array(m*3),N=new Float32Array(m*3),U=new Float32Array(m*2);let o=0;
  for(const s of L)for(let i=0;i<n;i++){const j=s<0?i-i%3+(2-i%3):i;let y=P0[j*3+1]*S0,z=P0[j*3+2]*S0,ny=N0[j*3+1]/127,nz=N0[j*3+2]/127;if(s<0&&turn){[y,z]=[-z,y];[ny,nz]=[-nz,ny];}P[o*3]=P0[j*3]*S0*s;P[o*3+1]=y;P[o*3+2]=z;N[o*3]=N0[j*3]/127*s;N[o*3+1]=ny;N[o*3+2]=nz;U[o*2]=U0[j*2]/65535;U[o*2+1]=U0[j*2+1]/65535;o++;}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.computeBoundingSphere();return BG[id]=g;}
 function ngeo(k){const id=k+'~n';if(BG[id]!==undefined)return BG[id];const w=BK[k].W,P=[],U=[];for(let i=0;i<w.length;i+=20)for(const s of[1,-1])for(const q of s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){const e=i+q*5;P.push(w[e]/2.4*s,w[e+1]/2.4,w[e+2]/2.4);U.push(w[e+3],w[e+4]);}if(!P.length)return BG[id]=null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return BG[id]=g;}
 const parts=id=>CACHE[id]||(CACHE[id]=id==='kh'?ktxHead():id==='km'?ktxMid(0):id==='kp'?ktxMid(1):id==='sl'?steamLoco():id==='cl'?coach(1):coach(0));
 const mesh=(g,m)=>{const q=new T.Mesh(g,m);q.castShadow=true;q.raycast=()=>{};return q;},NW=new Set();
 const BN={kh:'ktxh',km:'ktxm',kp:'ktxm',sl:'steam',co:'coach',cl:'coach'};
 // 지붕 위 집전 장치 (고속열차)
 let PG=null;function panto(){if(PG)return PG;const A=bag();bx(A,.9,.10,1.5,'#8f99a3',0,3.0,0);for(const e of[-1,1]){bx(A,.05,.05,1.05,'#3d464f',e*.22,3.26,.12,-.55);bx(A,.045,.045,.95,'#3d464f',e*.15,3.72,.18,.62);cy(A,.06,.05,.14,'#c9d0d6',e*.38,3.1,.5,8);cy(A,.06,.05,.14,'#c9d0d6',e*.38,3.1,-.5,8);}bx(A,1.25,.045,.08,'#2b3138',0,4.02,-.18);for(const e of[-1,1])bx(A,.28,.045,.08,'#2b3138',e*.74,3.96,-.18,0,0,-e*.45);return PG=geo(A);}
 function lens(L){const b=bag();for(const[x,y,z,r]of L)cz(b,r,.012,'#fff',x,y,z,12);return geo(b,false);}let LS=null,LK=null;
 function car(id){const g=new T.Group();g.rotation.order='YXZ';g.userData.face=1;
  if(BK){const k=BN[id];g.add(mesh(bgeo(k,'body'),tmat()));const n=ngeo(k),w=new T.Group();w.visible=false;if(n){const q=mesh(n,TN);q.castShadow=false;w.add(q);}if(id==='sl')w.add(mesh(LS||(LS=lens([[0,2.80,3.555,.165],[.82,1.12,3.76,.075],[-.82,1.12,3.76,.075]])),lampBulbM));if(id==='kh')w.add(mesh(LK||(LK=lens([[.83,1.32,3.32,.07],[-.83,1.32,3.32,.07],[.70,1.36,3.52,.06],[-.70,1.36,3.52,.06]])),lampBulbM));g.add(w);g.userData.nw=w;NW.add(g);if(id==='kp')g.add(mesh(panto(),VCM));return g;}
  const[a,w,l]=parts(id);g.add(mesh(a,VCM),mesh(w,winM));if(l)g.add(mesh(l,lampBulbM));return g;}
 let nOn=null;function nights(){const on=!!lastNight;for(const g of NW){if(!g.parent){NW.delete(g);continue;}if(g.userData.nw.visible!==on)g.userData.nw.visible=on;}if(nOn!==on){nOn=on;smoke.material.color.set(on?'#6f7684':'#e9e6e0');smoke.material.emissive.set(on?'#1c1f28':'#3a3835');}}
 const LOCO=[];let AX=null,R1=null,R2=null;
 function wheelset(){const A=bgeo('steam','wheel',1),B2=bgeo('steam','wheel',-1,1),g=new T.BufferGeometry();for(const k of['position','normal','uv']){const a=A.attributes[k],b=B2.attributes[k],c=new Float32Array(a.array.length*2);c.set(a.array);c.set(b.array,a.array.length);g.setAttribute(k,new T.BufferAttribute(c,a.itemSize));}g.computeBoundingSphere();return g;}
 function rig(g){const M=BK?tmat():VCM;AX=AX||(BK?wheelset():axle());const rd=(p,l,w)=>BK?[bgeo('steam',p,1),bgeo('steam',p,-1)]:(q=>[q,q])(rod(l,w));R1=R1||rd('rod',DZ[0]-DZ[2],.085);R2=R2||rd('main',1.5,.07);const o={g,ax:DZ.map(z=>{const m=mesh(AX,M);m.position.set(0,RAILY+DR,z);g.add(m);return m;}),cr:[0,1].map(i=>{const m=mesh(R1[i],M);g.add(m);return m;}),mr:[0,1].map(i=>{const m=mesh(R2[i],M);g.add(m);return m;}),a:0,x:null,z:0,puff:0};LOCO.push(o);pose(o);}
 function pose(o){const bx0=BK?0:.93,bx1=BK?.055:.99;for(const m of o.ax)m.rotation.x=o.a;[1,-1].forEach((e,i)=>{const y=(e>0?Math.cos(o.a):-Math.sin(o.a))*CR_,z=(e>0?Math.sin(o.a):Math.cos(o.a))*CR_;o.cr[i].position.set(e*bx0,RAILY+DR+y,(DZ[0]+DZ[2])/2+z);const pz=DZ[1]+z,py=RAILY+DR+y,h=.72-py,dz=Math.sqrt(1.5*1.5-h*h);o.mr[i].position.set(e*bx1,py+h/2,pz+dz/2);o.mr[i].rotation.x=-Math.atan2(h,dz);});}
 function set(kind,n){const o=[];if(kind==='steam'){const L=car('sl');L.userData.loco=1;rig(L);o.push(L);for(let k=1;k<n;k++)o.push(car(k===n-1?'cl':'co'));}
  else for(let k=0;k<n;k++){const e=k===0||k===n-1,g=car(e?'kh':k===1||k===n-2&&n>4?'kp':'km');if(k===n-1)g.userData.face=-1;o.push(g);}
  return o;}

 // ── 연기 : 공 모양 구름이 굴뚝에서 몽글몽글 (한 번에 그리기) ──
 const SN=96,smoke=new T.InstancedMesh(new T.IcosahedronGeometry(.5,2),new T.MeshStandardMaterial({color:'#e9e6e0',roughness:1,emissive:'#3a3835'}),SN),SM=[];smoke.count=0;smoke.frustumCulled=false;smoke.instanceMatrix.setUsage(T.DynamicDrawUsage);smoke.raycast=()=>{};{const p=smoke.geometry.attributes.position,n=smoke.geometry.attributes.normal;for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i).normalize();n.setXYZ(i,V.x,V.y,V.z);}}
 scene.add(smoke);const mq=new T.Quaternion(),ms=new T.Vector3(),mp=new T.Vector3();
 let nt=0;function tick(dt){nt-=dt;if(nt<=0){nt=.5;nights();}for(let i=LOCO.length-1;i>=0;i--){const o=LOCO[i],g=o.g;if(!g.parent){LOCO.splice(i,1);continue;}if(!g.visible){o.x=null;continue;}const h=g.rotation.y,fx=Math.sin(h),fz=Math.cos(h);if(o.x===null){o.x=g.position.x;o.z=g.position.z;continue;}
   const d=(g.position.x-o.x)*fx+(g.position.z-o.z)*fz;o.x=g.position.x;o.z=g.position.z;if(Math.abs(d)>4)continue;if(d){o.a+=d/DR;pose(o);}
   o.puff+=Math.abs(d)*.62+dt*speed*.5;if(o.puff>=1){o.puff%=1;if(SM.length<SN&&groundAt(o.x,o.z)<g.position.y+1.5&&camera.position.distanceToSquared(g.position)<260*260){const r=Math.random;SM.push({x:o.x+fx*3.05*Math.cos(g.rotation.x),y:g.position.y+3.25-Math.sin(g.rotation.x)*3.05,z:o.z+fz*3.05,t:0,l:2.3+r()*1.1,s:.75+r()*.55,vx:fx*d/dt*.10/Math.max(.2,speed||1)+(r()-.5)*.5+.35,vz:fz*d/dt*.10/Math.max(.2,speed||1)+(r()-.5)*.5,vy:2.0+r()*.7,r:r()*6});}}}
  if(!SM.length&&!smoke.count)return;const k=dt*Math.min(2,speed);let n=0;for(let i=SM.length-1;i>=0;i--){const q=SM[i];q.t+=k;if(q.t>=q.l){SM.splice(i,1);continue;}const u=q.t/q.l;q.vy*=1-.55*k;q.x+=q.vx*k;q.y+=q.vy*k;q.z+=q.vz*k;const s=q.s*(.35+1.5*Math.pow(u,.6))*(u>.62?Math.cos((u-.62)/.38*PI/2):1);mp.set(q.x,q.y,q.z);mq.setFromAxisAngle(V.set(.3,1,.2).normalize(),q.r+u);ms.setScalar(Math.max(.01,s));M4.compose(mp,mq,ms);smoke.setMatrixAt(n++,M4);}smoke.count=n;smoke.instanceMatrix.needsUpdate=true;}
 // ── 정해진 길을 돌거나 오가기 : 역 앞에서 부드럽게 서고 천천히 떠남 (도시 순환선 · 내가 놓은 철길) ──
 //   t : {L,closed,n,vmax,acc,stops:[자리…],dist,v,wait,left} · at(s) → {x,y,z}
 const CARL=7.3;
 function run(t,k,at){const half=(t.n-1)/2*CARL,end=half+4,period=t.closed?t.L:2*(t.L-2*end);if(period<4)return;
  if(t.wait>0){t.wait-=k;if(t.wait<=0){t.wait=0;t.left=t.dist;}}
  else{let near=1e9;const d=(t.dist%period+period)%period,S=t.closed?t.stops:t.stops.filter(s=>s>end+3&&s<t.L-end-3).concat([end,t.L-end]);for(const c0 of S)for(const c of t.closed?[c0]:[c0-end,period-(c0-end)]){let g=((c-d)%period+period)%period;if(g>period-1.5)g-=period;if(t.left!==undefined&&Math.abs(((t.dist-t.left)%period+period)%period)<3&&(g<4||g>period-4))continue;if(g<near)near=g;}
   const v=Math.min(t.vmax,Math.sqrt(2*t.acc*Math.max(0,near-.05))+.1);t.v+=Math.max(-t.acc*1.6*k,Math.min(t.acc*.6*k,v-t.v));if(t.v>v)t.v=v;if(near<.15){t.dist+=near;t.v=0;t.wait=5;t.lastStop=0;}else t.dist+=t.v*k;}
  let d=(t.dist%period+period)%period,rev=!t.closed&&d>period/2;if(rev)d=period-d;const mid=t.closed?d:d+end;if(!!t.rev!==rev){t.rev=rev;t.cars.reverse();for(const g of t.cars)g.userData.face*=-1;}
  const u=rev?-1:1;for(let i=0;i<t.n;i++){const s=mid+u*(half-i*CARL),a=at(s+2.3*u),b=at(s-2.3*u),g=t.cars[i],fc=g.userData.face,dx=a.x-b.x,dz=a.z-b.z;g.visible=true;g.position.set((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);g.rotation.y=Math.atan2(dx,dz)+(fc<0?PI:0);g.rotation.x=-Math.atan2(a.y-b.y,Math.hypot(dx,dz))*fc;}}
 return{KIND,set,tick,run,CARL,_p:parts};
})();
