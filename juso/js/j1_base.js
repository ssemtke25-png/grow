// 도로명주소 게임 : 밑바탕 — 도구 · 시군 이름표 · 모형 받기 · 그림 만들기 · 소리
const JV='0.3.0',T=THREE,PI=Math.PI,QS=new URLSearchParams(location.search),$=id=>document.getElementById(id);
const {sin,cos,min,max,abs,floor,round,hypot,atan2,sqrt,random}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,u)=>a+(b-a)*u,S01=u=>{u=clamp(u,0,1);return u*u*(3-2*u);},wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a;},V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const pick=L=>L[floor(random()*L.length)],mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;},rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// 받침이 있는지에 따라 조사 고르기
const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1);if(/[0-9]/.test(w.slice(-1)))return'013678'.includes(w.slice(-1))?a:b;return c>=0xac00&&c<=0xd7a3&&(c-0xac00)%28?a:b;},uro=w=>{const c=w.charCodeAt(w.length-1),k=(c-0xac00)%28;return k&&k!==8?'으로':'로';};

// 시군 (경상북도 직제순) : [이름, 청사 앞 길, 청사 번호, 만날 명소, 가는 방법]. 길과 번호는 도로명주소게임_시군별_이름표.xlsx 와 같음
const SG=[['경상북도청','도청대로',455,'하회마을','버스'],['포항시','시청로',1,'호미곶 등대','기차'],['경주시','양정로',260,'황룡사 구층목탑','기차'],['김천시','시청1길',1,'연화지','기차'],['안동시','퇴계로',115,'도산서원','기차'],['구미시','송정대로',55,'금오산','기차'],['영주시','시청로',1,'부석사 무량수전','기차'],['영천시','시청로',16,'보현산 천문대','기차'],['상주시','상산로',223,'경천대','기차'],['문경시','당교로',225,'문경새재 주흘관','기차'],['경산시','남매로',159,'삼성현공원','기차'],['의성군','군청길',31,'제오리 공룡 발자국','기차'],['청송군','군청로',51,'주산지','버스'],['영양군','군청길',37,'산해리 오층모전석탑','버스'],['영덕군','군청길',116,'풍력발전단지','기차'],['청도군','청화로',70,'석빙고','기차'],['고령군','왕릉로',55,'지산동 고분군','버스'],['성주군','성주로',3200,'세종대왕자 태실','버스'],['칠곡군','군청1길',80,'호국의 다리','기차'],['예천군','충효로',111,'회룡포','기차'],['봉화군','봉화로',1111,'분천역 산타마을','기차'],['울진군','울진중앙로',121,'성류굴','기차'],['울릉군','도동2길',66,'독도','배']]
 .map(([n,road,no,mark,by],i)=>({i,n,s:i?n.slice(0,-1):'도청',road,no,mark,by,hall:i?(n.endsWith('군')?'군청':'시청'):'도청',school:i===18?'왜관초등학교':i?n.slice(0,-1)+'초등학교':'도청초등학교'}));
// 편지 보내는 친구 : 흔한 이름을 섞어 씀 (실제 아이가 아님)
const KIDS=[['하준',0],['서준',0],['도윤',0],['시우',0],['은우',0],['서아',1],['하윤',1],['지안',1],['서윤',1],['이서',1]],FAM=['김','이','박','최','정'];
// 옆길 이름 : 놀이용으로 지은 이름
const LANES=['새싹길','별빛길','무지개길','솔바람길','햇살길','달님길'];

// ── 받기 ──
const U=f=>f+(f.includes('?')?'&':'?')+'v='+JV,wait=ms=>new Promise(r=>setTimeout(r,ms));
const get=(f,k='arrayBuffer',n=0)=>fetch(U(f)).then(q=>{if(!q.ok)throw new Error(f+' '+q.status);return q[k]();}).catch(e=>n>1?Promise.reject(e):wait(n?2000:700).then(()=>get(f,k,n+1)));
const texOf=(f,o={})=>get(f,'blob').then(b=>createImageBitmap(b,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(i=>{const t=new T.Texture(i);t.flipY=false;t.anisotropy=2;t.minFilter=T.LinearMipmapLinearFilter;if(o.rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t;});
const M={},TX={},MD={};let MT=null,MB=null,CT=null,CB=null;
// 지피티가 만든 모형 조각 (세 친구 · 황룡사 구층목탑)
function part(k){if(MD[k])return MD[k];const d=CT[k],n=d.n,p=new Int16Array(CB,d.at,n*3),u=new Uint16Array(CB,d.at+n*6,n*2),w=new Int8Array(CB,d.at+n*10,n*3),g=new T.BufferGeometry(),P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=p[i]/d.k;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(w,3,true));g.setAttribute('uv',new T.BufferAttribute(u,2,true));g.computeBoundingSphere();return MD[k]=g;}
// 모형 하나의 자리 · 그림 자리 · 법선 (MD 에 풀어 둠)
function model(k){if(MD[k])return MD[k];const d=MT[k],n=d.n,p=new Int16Array(MB,d.at,n*3),u=new Uint16Array(MB,d.at+n*6,n*2),w=new Int8Array(MB,d.at+n*10,n*3),g=new T.BufferGeometry(),P=new Float32Array(n*3),N=new Float32Array(n*3),W=new Float32Array(n*2);for(let i=0;i<n*3;i++){P[i]=p[i]/2000;N[i]=w[i]/127;}for(let i=0;i<n*2;i++)W[i]=u[i]/65535;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(W,2));g.computeBoundingSphere();return MD[k]=g;}
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t;};
const FT='Jua,sans-serif',fitT=(g,s,x,y,px,mw,f=FT)=>{g.font=`${px}px ${f}`;while(px>10&&g.measureText(s).width>mw)g.font=`${--px}px ${f}`;g.fillText(s,x,y);};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
// 여러 조각을 한 덩이로 : 그림 하나에 메시 하나 (그리는 횟수를 줄임)
class Bag{constructor(col){this.P=[];this.N=[];this.U=[];this.C=[];this.col=col;}
 add(g,m,c){const a=g.index?g.toNonIndexed():g,p=a.attributes.position,n=a.attributes.normal,u=a.attributes.uv,v=Bag.v,k=Bag.n.getNormalMatrix(m),q=c?Bag.c.set(c):null,flip=m.determinant()<0;for(let i=0;i<p.count;i++){const j=flip?i-i%3+[0,2,1][i%3]:i;v.fromBufferAttribute(p,j).applyMatrix4(m);this.P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,j).applyMatrix3(k).normalize();this.N.push(v.x,v.y,v.z);if(u)this.U.push(u.getX(j),u.getY(j));else this.U.push(0,0);if(this.col)q?this.C.push(q.r,q.g,q.b):this.C.push(1,1,1);}return this;}
 quad(a,b,c,d,nx,ny,nz,uv,col){const q=col?Bag.c.set(col):null,W=uv||[0,0,1,0,1,1,0,1],L=[a,b,c,d];for(const i of[0,1,2,0,2,3]){this.P.push(...L[i]);this.N.push(nx,ny,nz);this.U.push(W[i*2],W[i*2+1]);if(this.col)q?this.C.push(q.r,q.g,q.b):this.C.push(1,1,1);}return this;}
 mesh(mat,par){if(!this.P.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.N,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.U,2));if(this.col)g.setAttribute('color',new T.Float32BufferAttribute(this.C,3));g.computeBoundingSphere();const m=new T.Mesh(g,mat);if(par)par.add(m);return m;}}
// 마을을 바둑판으로 나눠 담음 → 안 보이는 덩이는 그리지 않음
class Grid{constructor(col,s=64){this.col=col;this.s=s;this.B=new Map();}_(x,z){const k=floor(x/this.s)*1000+floor(z/this.s);let b=this.B.get(k);if(!b)this.B.set(k,b=new Bag(this.col));return b;}
 add(g,m,c){this._(m.elements[12],m.elements[14]).add(g,m,c);return this;}quad(a,b,c,...o){this._((a[0]+c[0])/2,(a[2]+c[2])/2).quad(a,b,c,...o);return this;}mesh(mat,par){for(const b of this.B.values())b.mesh(mat,par);}}
Bag.v=V3();Bag.n=new T.Matrix3();Bag.c=new T.Color();
const mat4=(x,y,z,ry=0,s=1,sy=s,sz=s,rx=0,rz=0)=>new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V3(s,sy,sz));
async function loadAll(tick){const st=['lane','slab','verge','stone','edge'];let n=0;const L=[get('data/town.json','json').then(j=>MT=j),get('data/town.bin').then(b=>MB=b),get('data/cast.json','json').then(j=>CT=j),get('data/cast.bin').then(b=>CB=b),texOf('data/hw.jpg').then(t=>TX.hw=t),texOf('data/stamps.webp').then(t=>TX.stamps=t),...['juso','myeong','jijeom'].flatMap(k=>[0,1,2].map(i=>texOf(`data/f_${k}${i}.jpg`).then(t=>TX['f_'+k+i]=t))),texOf('data/town.jpg').then(t=>TX.town=t),texOf('../data/game/mini/fac_tree_summer.jpg').then(t=>TX.tree=t),texOf('../data/game/mini/fac_nat.jpg').then(t=>TX.nat=t),texOf('../data/game/mini/fac_stn1.jpg').then(t=>TX.stn=t),texOf('../data/game/mini/trains.jpg').then(t=>TX.train=t),texOf('../data/game/mini/fac_cars.jpg').then(t=>TX.cars=t),...st.map(k=>texOf(`../data/game/road/${k}.jpg`,{rep:1}).then(t=>TX[k]=t)),HERO.loading,KID.loading,document.fonts?Promise.race([document.fonts.load('40px Jua','가나다'),wait(3000)]):null];for(const p of L)Promise.resolve(p).then(()=>tick(++n/L.length));await Promise.all(L);
 for(const k in TX)M[k]=new T.MeshLambertMaterial({map:TX[k]});M.c=new T.MeshLambertMaterial({vertexColors:true});M.cb=new T.MeshBasicMaterial({vertexColors:true});}

// ── 소리 ── 짧은 음만 만들어 씀
const SFX=(()=>{let a=null,on=true;const ctx=()=>{if(!a)try{a=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}if(a&&a.state==='suspended')a.resume();return a;},hz=n=>440*Math.pow(2,(n-69)/12);
 const note=(n,t=0,d=.3,g=.12,ty='triangle')=>{const c=on&&ctx();if(!c)return;const o=c.createOscillator(),v=c.createGain(),s=c.currentTime+t;o.type=ty;o.frequency.value=hz(n);v.gain.setValueAtTime(0,s);v.gain.linearRampToValueAtTime(g,s+.012);v.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(v);v.connect(c.destination);o.start(s);o.stop(s+d+.05);};
 return{note,seq:(L,st=.12,d=.35,g=.11)=>L.forEach((n,i)=>[].concat(n).forEach(q=>note(q,i*st,d,g))),step:()=>note(38+random()*3,0,.07,.05,'sine'),pop:()=>note(79,0,.12,.08,'sine'),get on(){return on;},set on(v){on=v;}};})();
