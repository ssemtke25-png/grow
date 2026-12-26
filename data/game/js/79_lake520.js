// ════════════════════════════════════════════════════════════════
// 79. 호민지의 새 배 (5.2.0) — 오리배 · 카약 · 노 젓는 배 · 모터보트 · 바나나보트 · 물고기
//   · 모형은 미리 구운 것 (79_mini 의 그림 한 장을 같이 씀) · 물들일 자리만 배마다 다른 색
//   · 배에 탄 사람은 마을 주민 모습 그대로 (79_people314) · 노와 노 젓는 손놀림
//   · 모터보트 뒤에는 하얀 물살 · 보트 타기에서도 같은 배에 지금 주인공이 앉음 (79_experience270)
//   · 배가 다니는 길과 쉬는 때는 79_lake315 그대로
// ════════════════════════════════════════════════════════════════
const LAKE520=(()=>{if(typeof LAKE315==='undefined'||!LAKE315||typeof MINI300==='undefined'||!MINI300||!MINI300.D.lkMotor)return null;
 const T=THREE,PI=Math.PI,{sin,cos,min,max,abs,hypot}=Math,D=MINI300.D,L=LAKE315,FM=L.fams;
 // ── 재질 : 그림 × 물들일 자리의 배 색 ──
 const mkM=sh=>{const M=new T.MeshLambertMaterial({map:MINI300.sheet(sh)});M.onBeforeCompile=s=>{s.vertexShader='attribute float tf;attribute vec3 tA;varying vec3 vTA;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vTA=mix(vec3(1.),tA,tf);');s.fragmentShader='varying vec3 vTA;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=vTA;');};M.customProgramCacheKey=()=>'lake520';return M;},M=mkM('nat'),MS={nat:M};
 const BIN=(window.MINI_IMG||{}).bin,G={};
 function geo(id,n){const a=MINI300.geo(id).attributes,g=new T.BufferGeometry(),c=a.position.count,d=D[id];g.setAttribute('position',a.position);g.setAttribute('normal',a.normal);g.setAttribute('uv',a.uv);
  let tf=G[id];if(!tf){const f=new Float32Array(c);if(d.ti===-1)f.fill(1);else if(d.ti)f.set(new Uint8Array(BIN,d.ti,c));tf=G[id]=new T.BufferAttribute(f,1);}g.setAttribute('tf',tf);const t=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);t.setUsage(T.DynamicDrawUsage);g.setAttribute('tA',t);g.computeBoundingSphere();return g;}
 const c1=new T.Color(),M4=new T.Matrix4(),M5=new T.Matrix4(),M6=new T.Matrix4(),QT=new T.Quaternion(),ET=new T.Euler(),V=new T.Vector3(),SC=new T.Vector3();
 const setM=(m,x,y,z,h,s,rx=0,rz=0)=>m.compose(V.set(x,y,z),QT.setFromEuler(ET.set(rx,h,rz,'YXZ')),SC.set(s,s,s));
 function fam(id,n){const g=geo(id,n),m=new T.InstancedMesh(g,M,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.visible=false;m.frustumCulled=false;m.castShadow=true;m.receiveShadow=false;m.raycast=()=>{};m.name='lake520';scene.add(m);const F={m,n:0,max:n,act:{},tA:g.attributes.tA,tB:{}};L.FAMS.push(F);
  F.at=(mt,col)=>{if(F.n>=n)return;const e=mt.elements,dx=e[12]-camera.position.x,dy=e[13]-camera.position.y,dz=e[14]-camera.position.z;if(dx*dx+dy*dy+dz*dz>240*240)return;const i=F.n++;m.setMatrixAt(i,mt);c1.set(col||'#ffffff');F.tA.setXYZ(i,c1.r,c1.g,c1.b);};return F;}
 const N={duck:fam('lkDuck',24),kayak:fam('lkKayak',24),row:fam('lkRow',40),motor:fam('lkMotor',12),banana:fam('lkBanana',12),fish:fam('lkFish',10),oar:fam('lkOar',32),paddle:fam('lkPaddle',24)};
 // ── 탄 사람 : 배마다 늘 같은 주민 (치마·도포 차림은 앉은 모습이 어색해서 뺌) ──
 const RD=new Map(),NS=r=>typeof PEOPLE314!=='undefined'&&PEOPLE314&&PEOPLE314.ready()&&PEOPLE314.noSit(r);let had=false;
 function who(k,age,role){let r=RD.get(k);const ok=typeof PEOPLE314!=='undefined'&&PEOPLE314&&PEOPLE314.ready();if(ok&&!had){had=true;RD.clear();r=null;}if(r)return r;for(let q=0;q<12;q++){r={id:'lk'+k+'·'+q,age,role:role||'',name:'',place:'',sc:age<8?.40:age<14?.45:.50};if(!ok||!NS(r))break;}RD.set(k,r);return r;}
 // x,y,z : 배 안의 자리 (y 는 앉는 면) · t : 돌아앉기
 function sit(mt,k,x,y,z,age,sw=3,t=0,role,PP){const P=PP||L.pose;if(!P)return;const r=who(k,age,role),s=r.sc;M5.compose(V.set(x,y-.40*s,z),QT.setFromEuler(ET.set(0,t,0)),SC.set(s,s,s));M6.multiplyMatrices(mt,M5);P(r,sw,M6,true);}
 const part=(F,mt,x,y,z,ry,rz,col)=>{M5.compose(V.set(x,y,z),QT.setFromEuler(ET.set(0,ry,rz,'YXZ')),SC.set(1,1,1));M6.multiplyMatrices(mt,M5);F.at(M6,col);};
 // 배 번호 : 같은 배는 늘 같은 사람 (배마다 색·자리로 구분)
 let cn={};const B0=new T.Matrix4(),num=k=>{cn[k]=(cn[k]||0)+1;return k+cn[k];};
 const DCOL={'#f7d045':'#ffd24f','#fffaf0':'#ffffff','#f7b3c4':'#ffb9cb','#a8e0d0':'#a9e6d6'},wave=(k,c)=>sin(c*.23+k)>.72;
 FM.duck.put=(x,y,z,h,s,o)=>{const k=num('d');setM(B0,x,y-.10,z,h,1,o.rx,o.rz);N.duck.at(B0,DCOL[o.A]||o.A);const q=k.length+k.charCodeAt(1),c=L.clk;sit(B0,k+'a',-.31,.43,-.17,q%2?34:70,wave(q,c)?8:3);sit(B0,k+'b',.31,.43,-.17,q%3?9:33,wave(q+3,c)?9:3);};
 FM.kayak.put=(x,y,z,h,s,o)=>{const k=num('k');setM(B0,x,y-.06,z,h,1,o.rx,o.rz);N.kayak.at(B0,o.A);sit(B0,k,0,.27,-.27,k.charCodeAt(1)%2?27:41);part(N.paddle,B0,0,.56,.13,0,o.a||0,o.A);};
 FM.row.put=(x,y,z,h,s,o)=>{const k=num('r');setM(B0,x,y-.08,z,h,1,o.rx,o.rz);N.row.at(B0,o.A);sit(B0,k+'a',0,.43,-.06,38,3,PI);sit(B0,k+'b',0,.43,-.78,k.charCodeAt(1)%2?36:8);const a=o.a||0,lift=.10*cos(L.clk*2);for(const e of[-1,1])part(N.oar,B0,e*.63,.62,-.02,(e>0?0:PI)+e*a*.75,-.34+lift);};
 FM.rowE.put=(x,y,z,h,s,o)=>{setM(B0,x,y-.08,z,h,1,o.rx,o.rz);N.row.at(B0,'#e9c86a');};
 FM.motor.put=(x,y,z,h,s,o)=>{const k=num('m');setM(B0,x,y-.12,z,h,1.02,o.rx*.7,o.rz);N.motor.at(B0,o.A);sit(B0,k+'a',-.32,.47,-.02,35);sit(B0,k+'b',.32,.47,-.02,10,wave(1,L.clk)?9:3);wk(k,x,y,z,h,min(1,abs(o.rx)/.13));};
 FM.banana.put=(x,y,z,h,s,o)=>{const k=num('b');setM(B0,x,y-.02,z,h,1,o.rx,o.rz);N.banana.at(B0,'#ffffff');const c=L.clk;[[.42,24],[-.18,11],[-.78,29]].forEach(([q,a],i)=>sit(B0,k+i,0,.57+.42*(q/1.55)**2,q,a,sin(c*.7+i*2)>.35?9:8));};
 FM.fish.put=(x,y,z,h,s,o)=>{setM(M4,x,y,z,h,s*1.15,o.rx||0,(o.a||0)*.35);N.fish.at(M4,o.A);};
 // 낚시꾼 : 밀짚모자를 쓴 주민과 낚싯대
 const rod=(()=>{const k=L.kit(),g=new T.BoxGeometry(1,1,1).toNonIndexed(),cy=new T.CylinderGeometry(1,1,1,10).toNonIndexed(),sp=new T.SphereGeometry(1,8,6).toNonIndexed();k.put(cy,'#c08a52',0,.27,0,.20,.05,.20);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])k.put(g,'#a8744a',a*.12,.13,b*.12,.045,.26,.045);k.put(cy,'#7fb0d8',.42,.14,-.05,.13,.26,.13).put(cy,'#5f93c0',.42,.27,-.05,.14,.03,.14);
  k.joint(.16,.52,.24,1,2).bar('#8a6b45',[.16,.50,.16],[.16,1.25,1.9],.018).put(sp,'#3f4a50',.16,.57,.30,.05,.06,.06).bar('#dfe8ea',[.16,1.25,1.9],[.16,-.1,1.95],.008).put(sp,'#ec5f56',.16,-.08,1.95,.055,.07,.055);return L.fam(k.geo(),36);})();
 FM.fisher.put=(x,y,z,h,s,o)=>{rod.put(x,y,z,h,s,{a:o.a});const k=num('f');setM(B0,x,y,z,h,1);sit(B0,k,0,.28,0,k.charCodeAt(1)%3?52:14,3,0,'농부');};
 // ── 배 뒤 물살 ──  WAKE() : 하얀 거품 두 줄기와 잔거품 (한 장짜리 그림)
 const wakeT=(()=>{const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');let s=7;const R=()=>{s=(s*16807)%2147483647;return s/2147483647;};for(let i=0;i<520;i++){const t=Math.pow(R(),.8),y=8+t*240,w=8+t*50,mid=R()<.42,x=64+(mid?(R()-.5)*w*1.1:(R()<.5?-1:1)*(w+(R()-.5)*(5+t*9))),r=(mid?2.0:2.6)+R()*3.4*(1-t*.35),a=(mid?.34:.62)*(1-t)*(.5+R()*.5)*min(1,y/26);const q=g.createRadialGradient(x,y,0,x,y,r*1.6);q.addColorStop(0,`rgba(255,255,255,${a})`);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-r*2,y-r*2,r*4,r*4);}const t=new T.CanvasTexture(c);return t;})();
 function WAKE(){const m=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2).translate(0,0,.5),new T.MeshBasicMaterial({map:wakeT,transparent:true,depthWrite:false,opacity:0}));m.renderOrder=2;m.raycast=()=>{};m.visible=false;scene.add(m);return{m,set(x,y,z,h,v,w=3.0,l=6.4,back=1.7){m.visible=v>.04;if(!m.visible)return;m.material.opacity=min(.95,v*1.15);m.position.set(x-sin(h)*back,y+.045,z-cos(h)*back);m.rotation.y=h+PI;m.scale.set(w*(.65+.35*v),1,l*(.35+.65*v));}};}
 const WK=new Map();let wkAt=0;function wk(k,x,y,z,h,v){let w=WK.get(k);if(!w)WK.set(k,w=WAKE());w.set(x,y,z,h,v);w.on=wkAt;
  if(v>.55)for(const e of[-1,1])for(let i=0;i<3;i++){const u=(L.clk*1.9+i/3+(e>0?.17:0))%1,f=.75-u*1.5,o=.62+u*.65;L.drip(x+sin(h)*f+cos(h)*e*o,y+.12+1.5*u*(1-u)*v,z+cos(h)*f-sin(h)*e*o,.045*(1-u*.5));}}
 {const f=L.step;L.step=function(now,pose){cn={};wkAt++;f(now,pose);for(const w of WK.values())if(w.on!==wkAt&&w.m.visible)w.m.visible=false;};}
 // ── 보트 타기에 쓰는 배 한 척 ──
 function model(id,col){const sh=D[id].s||'nat',g=geo(id,1),m=new T.InstancedMesh(g,MS[sh]||(MS[sh]=mkM(sh)),1);m.setMatrixAt(0,M4.identity());c1.set(col);g.attributes.tA.setXYZ(0,c1.r,c1.g,c1.b);m.castShadow=true;m.frustumCulled=false;m.raycast=()=>{};return m;}
 // ── 선착장 · 물 위 데크 · 낚시 좌대 (68_water 의 wPier 를 갈음 · 배 대는 자리와 앉는 자리는 전과 같음) ──
 function pier(g,o,side){if(typeof GREEN520==='undefined'||!GREEN520||!D.lkPier)return null;const k=o.k;if(k==='wfount')return null;const[w,d]=dims(k,o.rot),[a,b]=side,ex=a*w*CS/2,ez=b*d*CS/2,gy=g.position.y,gx=g.position.x,gz=g.position.z,top=.37,ry=Math.atan2(a,b),L=[],add=()=>{const m=GREEN520.bag(L,'nat2');g.add(m);};
  // u : 물 쪽으로 · v : 옆으로
  const at=(id,u,v,s=1,r=0,y=top)=>L.push([id,ex+a*u+b*v,y,ez+b*u-a*v,ry+r,s]);
  if(k==='wdeck'){const LL=(a?d:w)*CS,n=Math.max(1,Math.round(LL/2));for(let i=0;i<n;i++)at('lkDeck',CS*.65,-LL/2+LL*(i+.5)/n,1,PI/2);
   for(const s of[-1,1]){const lm=GREEN520.bag([['wfLamp',ex+a*(CS*.65+.62)+b*s*(LL/2-.2),top,ez+b*(CS*.65+.62)-a*s*(LL/2-.2),Math.atan2(b,-a),.7]],'nat');g.add(lm);const m=new T.Mesh(new T.BoxGeometry(.13,.15,.13),growGlowMaterial(0xffdf9d,'park'));m.position.set(ex+a*(CS*.65+.34)+b*s*(LL/2-.2),top+1.78,ez+b*(CS*.65+.34)-a*s*(LL/2-.2));g.add(m);}
   for(const s of[-1,1])at('lkPier',-.10,s*LL*.30,.62,0,top-.02);add();return{end:[gx+ex+a*CS*.65,gz+ez+b*CS*.65]};}
  if(k==='wfish'){const n=max(1,min(2,wReach(gx+ex,gz+ez,a,b,2))),l=n*CS;for(let i=0;i<n;i++)at('lkPier',1+i*2,0,1);at('lkHut',l+1.1,0,1,PI);add();const px=ex+a*l,pz=ez+b*l,s=[-.62,0,.62].map(q=>[gx+px+a*1.55+(b?q:0),gz+pz+b*1.55+(a?q:0)]);return{end:[gx+px+a*2.4,gz+pz+b*2.4],fish:{seats:s,y:gy+top+.01,a,b}};}
  const n=max(1,min(k==='wleisure'?3:2,wReach(gx+ex,gz+ez,a,b,3)));for(let i=0;i<n;i++)at('lkPier',1+i*2,0,1);add();return{end:[gx+ex+a*n*CS,gz+ez+b*n*CS],side:[a,b]};}
 // ── 지어 놓는 물가 시설 : 수변 산책 데크 · 물빛 쉼터 (새 난간·등·의자로) ──
 if(typeof GREEN520!=='undefined'&&GREEN520){const made={},lampM=growGlowMaterial(0xffdf9d,'park');for(const k of['shoreWalk','shorePavilion'])MAKE[k]=()=>{if(!made[k]){const g=new T.Group(),w=B[k].w*CS,d=B[k].d*CS,X=[],pv=k==='shorePavilion',bx=(c,x,y,z,a,b,e)=>{const m=new T.Mesh(new T.BoxGeometry(a,b,e),window.M?M(c):new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);m.receiveShadow=true;g.add(m);};
   bx('#d9c9a8',0,.10,0,w-.10,.20,d-.10);bx('#8f6242',0,.24,0,w-.30,.10,d-.30);{const q=new T.PlaneGeometry(w-.34,d-.34).rotateX(-PI/2),u=q.attributes.uv,p=q.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/1.5,p.getZ(i)/1.5);const m=new T.Mesh(q,MINI300.mat('@plank'));m.position.y=.30;m.receiveShadow=true;g.add(m);}
   const n=Math.round((w-.5)/1.9),l=(w-.5)/n;for(let i=0;i<n;i++)X.push(['wfRail',-(w-.5)/2+l*(i+.5),.30,-d/2+.27,0,1,1,l/2]);const n2=pv?2:1,l2=(pv?d-1.4:d-1.6)/n2;for(const s of[-1,1])for(let i=0;i<n2;i++)X.push(['wfRail',s*(w/2-.25),.30,-d/2+.27+l2*(i+.5),PI/2,1,1,l2/2]);
   for(const s of[-1,1]){X.push(['wfLamp',s*(w/2-.42),.30,-d/2+.62,s>0?PI:0,.84]);const m=new T.Mesh(new T.BoxGeometry(.155,.17,.155),lampM);m.position.set(s*(w/2-.42-.336),2.29,-d/2+.62);g.add(m);X.push(['wfPlant',s*(w/2-.85),.30,d/2-.45,0,.9]);}
   if(pv){X.push(['fsShelter',0,.30,-.5,0,.98]);for(const s of[-1,1])X.push(['wfBench',s*2.75,.30,-.6,0,.86]);}else for(const s of[-1,1])X.push(['wfBench',s*1.05,.30,-.75,0,.84]);
   g.add(GREEN520.bag(X,'nat'));g.userData.native222=k;made[k]=g;}const o=new T.Group();for(const m of made[k].children)o.add(m.clone());o.userData.native222=k;return o;};}
 {const st=document.createElement('style');st.textContent='body.boat520 #grow270travel{padding:8px 12px!important;width:max-content!important;max-width:calc(100vw - 24px)}body.boat520 #grow270travel strong{width:auto;flex:0 0 auto;margin:0 6px 0 2px}body.boat520 #grow271hint{order:9;overflow:hidden;max-height:40px;animation:h520 .6s 7s forwards}@keyframes h520{to{max-height:0;opacity:0;margin:0;padding:0}}';document.head.append(st);}
 return{model,WAKE,sit,N,pier};})();
