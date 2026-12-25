// 3.7.0 : 그림 주인공의 자세 — 여덟 방향(대각선 넷 포함) 몸 + 따로 움직이는 두 팔. 손은 정해 준 자리(낚싯대·물고기)에 꼭 붙음
//   · 대각선 모습은 가지고 있던 앞·옆·뒤 그림에서 만들어 냄 (data/game/hero/pose.webp 한 장) · 못 받으면 예전 그림 그대로
const POSE370=(()=>{const P=window.growPaint,T=THREE;if(!P)return null;
 const A=[{v:[[0,305,152],[311,299,151],[616,300,150],[922,301,151],[1229,298,149]],a:[[1533,103.7],[1619,104.4]],sx:[68,63],y:308},{v:[[0,327,198],[333,262,132],[601,357,132],[964,309,126],[1279,300,128]],a:[[1585,92.8],[1671,92.3]],sx:[57,64],y:308}];
 const PX=512/7.5,K=466/520,{abs,sin,cos,max,min,hypot,PI,round,atan2}=Math;let im=null,ok=false,ld=0;
 function load(){if(ld)return;ld=1;const i=new Image();i.onload=()=>{im=i;ok=true;};i.onerror=()=>{ld=0;};i.src=`data/game/hero/pose.webp?v=${GAME_V}`;}
 if(document.readyState==='complete')setTimeout(load,4000);else addEventListener('load',()=>setTimeout(load,4000));
 // 물고기를 안은 두 팔을 한 번 더 그리는 판 (팔이 물고기 앞으로 와서 꼭 안음)
 const c2=document.createElement('canvas');c2.width=640;c2.height=512;const x2=c2.getContext('2d'),t2=new T.CanvasTexture(c2);t2.encoding=T.sRGBEncoding;let S2=null,key='',psi=null;
 function front(on){if(!hero||!on){if(S2)S2.visible=false;return;}if(!S2){S2=new T.Sprite(new T.SpriteMaterial({map:t2,transparent:true,depthWrite:false,depthTest:false}));S2.center.set(.5,0);S2.renderOrder=6;S2.raycast=()=>{};}if(S2.parent!==hero){S2.scale.set(7.5*640/512,7.5,1);hero.add(S2);}S2.visible=true;}
 // 세상 자리 → 그림 안 자리 (발 가운데에서 오른쪽·위, 그림 점) · w 카메라 쪽이면 +
 const d=new T.Vector3(),f=new T.Vector3(),C0=new T.Vector3();
 function proj(p,o){const e=camera.matrixWorld.elements,H=hero.position,s=hero.scale.x;C0.setFromMatrixPosition(camera.matrixWorld);f.set(-e[8],-e[9],-e[10]);const dp=d.copy(p).sub(C0).dot(f),dh=d.copy(H).sub(C0).dot(f),k=dp>.05?dh/dp:1;d.copy(p).sub(C0).multiplyScalar(k).add(C0).sub(H);o.x=(d.x*e[0]+d.y*e[1]+d.z*e[2])/s*PX/K;o.y=(d.x*e[4]+d.y*e[5]+d.z*e[6])/s*PX/K-14/K;o.w=dh-dp;return o;}
 function arm(c,g,back,sx,sy,hx,hy,only){const Z=A[g],[ax,L]=Z.a[back],o=g*528,l=hypot(hx-sx,hy-sy),cut=30+L*.70,k=max(.18,(l-L*.30)/(L*.70));c.save();c.translate(sx,sy);c.rotate(-atan2(hx-sx,hy-sy));if(sx<0)c.scale(-1,1);if(!only)c.drawImage(im,ax,o,80,cut,-40,-30*min(1,max(.8,k)),80,30*min(1,max(.8,k))+(cut-30)*k+1);const y=l-L*.30;c.drawImage(im,ax,o+cut,80,176-cut,-40,y,80,176-cut);c.restore();}
 // 팔꿈치를 굽힌 팔 : 어깨 → 팔꿈치 → 손 (hand 1 이면 물고기 앞으로 나오는 손만)
 function arm2(c,g,back,h,hand){const Z=A[g],[ax,L]=Z.a[back],o=g*528,cut=30+L*.70,fl=h.sx<0;if(!hand){const l=hypot(h.ex-h.sx,h.ey-h.sy);c.save();c.translate(h.sx,h.sy);c.rotate(-atan2(h.ex-h.sx,h.ey-h.sy));if(fl)c.scale(-1,1);c.beginPath();c.rect(-40,-34,80,34+l);c.moveTo(21,l);c.arc(0,l,21,0,PI*2);c.clip();c.drawImage(im,ax,o,80,30+L*.62,-34,-30,68,30+l+24);c.restore();}
  const l=hypot(h.hx-h.ex,h.hy-h.ey),y=max(6,l-L*.30);c.save();c.translate(h.ex,h.ey);c.rotate(-atan2(h.hx-h.ex,h.hy-h.ey));c.scale(fl?.86:-.86,1);if(!hand){c.save();c.beginPath();c.rect(-40,0,80,y+3);c.moveTo(23,0);c.arc(0,0,23,0,PI*2);c.clip();c.drawImage(im,ax,o+30+L*.28,80,L*.42,-36,-24,72,y+25);c.restore();}c.drawImage(im,ax,o+cut,80,176-cut,-40,y,80,176-cut);c.restore();}
 const R={x:0,y:0,w:0},E1={x:0,y:0,w:0},E2={x:0,y:0,w:0},Lh={x:0,y:0,w:0};
 // o : {rel 보는 방향, R·L 오른손·왼손 세상 자리, lean 몸 기울기, hold 물고기를 쥔 손을 앞에 한 번 더}
 function paint(o){const rel=atan2(sin(o.rel),cos(o.rel)),a=abs(rel);let q=round(a/(PI/4));if(psi!==null&&abs(a-psi*PI/4)<PI/8+.07)q=psi;psi=q;const g=P.gender(),mir=q>0&&q<4&&rel>0,sg=mir?-1:1,ps=q*PI/4,cs=cos(ps),sn=sin(ps),Z=A[g],back=q>2?1:0,ov=!!o.hold;proj(o.R,R);proj(o.L,Lh);const bend=o.eR&&(q<1||q===1);if(bend){proj(o.eR,E1);proj(o.eL,E2);}
  const le=round((o.lean||0)*max(.3,abs(sin(q*PI/4)))*80)/80,k=[g,q,mir,round(R.x),round(R.y),round(Lh.x),round(Lh.y),le,ov,bend?round(E1.x)+','+round(E1.y):0].join('|');front(ov);if(k===key&&P.mine())return;key=k;P.own();
  const c=P.ctx,[vx,vw,ax]=Z.v[q],oy=g*528;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,640,512);c.save();c.translate(320,498);c.scale(sg,1);c.rotate(le);c.scale(K,K);
  // 어깨 : 몸 기준 좌우 ±sx 를 보는 방향만큼 돌림 (그림은 왼쪽을 보고 있고, 오른쪽을 볼 때는 통째로 뒤집음)
  const cl=cos(le),sl=sin(le),X=Z.sx[back],H=[];for(const[h,s0]of[[R,-1],[Lh,1]]){const side=s0*sg,u=side*X*(q===2?0:cs),w=side*X*sn,hx=h.x*sg,hy=-h.y;const e=s0<0?E1:E2,ex=e.x*sg,ey=-e.y;H.push({ex:ex*cl+ey*sl,ey:-ex*sl+ey*cl,sx:q===2?(side>0?6:-6):u||.01,sy:Z.y-520,hx:hx*cl+hy*sl,hy:-hx*sl+hy*cl,w:abs(h.w)>.05?h.w*1e3:w+(q<2?40:q>2?-40:side*30),n:side});}
  H.sort((a,b)=>a.w-b.w);const dr=(c,h,only)=>bend?arm2(c,g,back,h,only):arm(c,g,back,h.sx,h.sy,h.hx,h.hy,only);
  for(const h of H)if(h.w<0)dr(c,h);c.drawImage(im,vx,oy,vw,520,-ax,-520,vw,520);for(const h of H)if(h.w>=0)dr(c,h);c.restore();P.tex.needsUpdate=true;
  if(ov){x2.setTransform(1,0,0,1,0,0);x2.clearRect(0,0,640,512);x2.save();x2.translate(320,498);x2.scale(sg,1);x2.rotate(le);x2.scale(K,K);for(const h of H)dr(x2,h,bend?1:0);x2.restore();t2.needsUpdate=true;}}
 return{get ready(){return ok;},load,paint,front,reset(){psi=null;key='';front(false);},proj};})();
