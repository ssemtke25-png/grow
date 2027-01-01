// 8.9.0 : 오락실 (3) — 체스
//   · 규칙은 모두 진짜 그대로(성 옮기기 · 앙파상 · 말 바꾸기 · 체크메이트 · 비김 다섯 가지). 움직일 수 있는 수를 다 세어 널리 쓰는 정답 수와 맞춰 봄
//   · 상대 두뇌는 화면과 따로 일하는 일꾼(Worker)이 맡아, 생각하는 동안에도 화면이 멈추지 않음
//   · 말 모양은 새로 빚은 것 (data/game/chess)
const CHESS860=(()=>{
 // ════ 1. 규칙과 상대 두뇌 ════ (이 함수 하나만으로 혼자 돌아감 : 화면과 따로 일하는 일꾼에게도 그대로 넘김)
 function ENGINE(){
  // 판은 0x88 (칸 = 줄*16+칸). 흰 쪽 + · 검은 쪽 −. 1 폰 2 나이트 3 비숍 4 룩 5 퀸 6 킹
  const N=[31,33,14,18,-31,-33,-14,-18],B=[15,17,-15,-17],R=[1,16,-1,-16],K=[...B,...R],SL={3:B,4:R,5:K},abs=Math.abs;
  const VAL=[0,100,320,330,500,900,0];
  const T0=[null,
   [0,0,0,0,0,0,0,0, 5,10,10,-22,-22,10,10,5, 5,-4,-8,2,2,-8,-4,5, 0,0,4,24,24,4,0,0, 5,6,12,28,28,12,6,5, 12,14,22,34,34,22,14,12, 50,52,54,58,58,54,52,50, 0,0,0,0,0,0,0,0],
   [-50,-38,-30,-30,-30,-30,-38,-50, -40,-20,0,5,5,0,-20,-40, -30,5,12,15,15,12,5,-30, -30,0,16,22,22,16,0,-30, -30,5,16,22,22,16,5,-30, -30,2,12,16,16,12,2,-30, -40,-20,0,0,0,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
   [-20,-10,-14,-10,-10,-14,-10,-20, -10,8,0,2,2,0,8,-10, -10,10,10,10,10,10,10,-10, -10,0,14,12,12,14,0,-10, -10,6,6,12,12,6,6,-10, -10,0,6,10,10,6,0,-10, -10,0,0,0,0,0,0,-10, -20,-10,-10,-10,-10,-10,-10,-20],
   [0,0,4,8,8,4,0,0, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 8,12,12,12,12,12,12,8, 2,4,4,6,6,4,4,2],
   [-20,-10,-10,-3,-3,-10,-10,-20, -10,0,4,2,2,0,0,-10, -10,4,4,4,4,4,0,-10, -3,0,4,5,5,4,0,-3, -5,0,4,5,5,4,0,-5, -10,0,4,4,4,4,0,-10, -10,0,0,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
   [22,34,10,-6,-6,6,34,22, 18,16,-6,-14,-14,-6,16,18, -12,-22,-24,-26,-26,-24,-22,-12, -22,-32,-34,-42,-42,-34,-32,-22, -30,-40,-42,-50,-50,-42,-40,-30, -30,-40,-42,-50,-50,-42,-40,-30, -30,-40,-42,-50,-50,-42,-40,-30, -30,-40,-42,-50,-50,-42,-40,-30]],
   KE=[-50,-30,-30,-30,-30,-30,-30,-50, -30,-22,0,0,0,0,-22,-30, -30,-8,20,30,30,20,-8,-30, -30,-8,30,40,40,30,-8,-30, -30,-8,30,40,40,30,-8,-30, -30,-8,20,30,30,20,-8,-30, -30,-18,-8,0,0,-8,-18,-30, -50,-38,-28,-18,-18,-28,-38,-50];
  const FEN='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',CH=' PNBRQK',CR=new Int8Array(128).fill(15);CR[4]=12;CR[0]=13;CR[7]=14;CR[116]=3;CR[112]=7;CR[119]=11;   // 성 옮기기 : 1 흰 짧은 · 2 흰 긴 · 4 검은 짧은 · 8 검은 긴
  function parse(f){const a=f.split(' '),b=new Int8Array(128),k=[0,0];let r=7,c=0;for(const x of a[0]){if(x==='/'){r--;c=0;}else if(x>='1'&&x<='8')c+=+x;else{const p=CH.indexOf(x.toUpperCase()),w=x===x.toUpperCase();b[r*16+c]=w?p:-p;if(p===6)k[w?0:1]=r*16+c;c++;}}
   return{b,s:a[1]==='w'?1:-1,c:(a[2].includes('K')?1:0)|(a[2].includes('Q')?2:0)|(a[2].includes('k')?4:0)|(a[2].includes('q')?8:0),e:a[3]==='-'?-1:(a[3].charCodeAt(1)-49)*16+a[3].charCodeAt(0)-97,h:+a[4]||0,k};}
  function fen(g){let s='';for(let r=7;r>=0;r--){let n=0;for(let c=0;c<8;c++){const p=g.b[r*16+c];if(!p){n++;continue;}if(n){s+=n;n=0;}s+=p>0?CH[p]:CH[-p].toLowerCase();}if(n)s+=n;if(r)s+='/';}return s+' '+(g.s>0?'w':'b')+' '+((g.c&1?'K':'')+(g.c&2?'Q':'')+(g.c&4?'k':'')+(g.c&8?'q':'')||'-')+' '+(g.e<0?'-':String.fromCharCode(97+(g.e&7))+((g.e>>4)+1))+' '+g.h+' 1';}
  const copy=g=>({b:g.b.slice(),s:g.s,c:g.c,e:g.e,h:g.h,k:g.k.slice()});
  function hit(g,q,s){const b=g.b;let t=q-15*s;if(!(t&136)&&b[t]===s)return true;t=q-17*s;if(!(t&136)&&b[t]===s)return true;for(const d of N){t=q+d;if(!(t&136)&&b[t]===2*s)return true;}for(const d of K){t=q+d;if(!(t&136)&&b[t]===6*s)return true;}
   for(const d of B){for(t=q+d;!(t&136);t+=d){const p=b[t];if(p){if(p===3*s||p===5*s)return true;break;}}}for(const d of R){for(t=q+d;!(t&136);t+=d){const p=b[t];if(p){if(p===4*s||p===5*s)return true;break;}}}return false;}
  const check=(g,s=g.s)=>hit(g,g.k[s>0?0:1],-s);
  // 수 하나 = 떠난 칸 | 닿는 칸<<7 | 바뀌는 말<<14 | 표시<<17 (1 앙파상 · 2 성 옮기기)
  function gen(g,cap){const b=g.b,s=g.s,L=[];for(let q=0;q<120;q++){if(q&136){q+=7;continue;}const p=b[q]*s;if(p<=0)continue;
    if(p===1){const u=q+16*s,r=q>>4,pr=(s>0?6:1)===r;if(!b[u]&&(!cap||pr)){if(pr)for(const z of cap?[5]:[5,2,4,3])L.push(q|u<<7|z<<14);else{L.push(q|u<<7);const v=u+16*s;if(r===(s>0?1:6)&&!b[v])L.push(q|v<<7);}}
     for(const d of[15*s,17*s]){const t=q+d;if(t&136)continue;if(b[t]*s<0){if(pr)for(const z of cap?[5]:[5,2,4,3])L.push(q|t<<7|z<<14);else L.push(q|t<<7);}else if(t===g.e)L.push(q|t<<7|1<<17);}}
    else if(p===2||p===6){for(const d of p===2?N:K){const t=q+d;if(t&136)continue;const z=b[t]*s;if(z<0||(!z&&!cap))L.push(q|t<<7);}
     if(p===6&&!cap){const o=s>0?0:112,f=s>0?g.c&3:g.c>>2;if(q===o+4&&f&&!hit(g,q,-s)){if(f&1&&!b[o+5]&&!b[o+6]&&!hit(g,o+5,-s))L.push(q|(o+6)<<7|2<<17);if(f&2&&!b[o+3]&&!b[o+2]&&!b[o+1]&&!hit(g,o+3,-s))L.push(q|(o+2)<<7|2<<17);}}}
    else for(const d of SL[p])for(let t=q+d;!(t&136);t+=d){const z=b[t]*s;if(z>0)break;if(z<0||!cap)L.push(q|t<<7);if(z)break;}}return L;}
  function make(g,m){const b=g.b,f=m&127,t=m>>7&127,z=m>>14&7,k=m>>17,s=g.s,p=b[f],u={x:b[t],c:g.c,e:g.e,h:g.h,p};b[f]=0;b[t]=z?z*s:p;if(k===1){u.x=-s;b[t-16*s]=0;}else if(k===2){const o=f&112;if((t&7)===6){b[o+7]=0;b[o+5]=4*s;}else{b[o]=0;b[o+3]=4*s;}}if(p===6*s)g.k[s>0?0:1]=t;g.c&=CR[f]&CR[t];g.e=p===s&&abs(t-f)===32?(f+t)>>1:-1;g.h=u.x||p===s?0:g.h+1;g.s=-s;return u;}
  function undo(g,m,u){const b=g.b,f=m&127,t=m>>7&127,k=m>>17,s=-g.s;g.s=s;b[f]=u.p;if(k===1){b[t]=0;b[t-16*s]=-s;}else b[t]=u.x;if(k===2){const o=f&112;if((t&7)===6){b[o+5]=0;b[o+7]=4*s;}else{b[o+3]=0;b[o]=4*s;}}if(u.p===6*s)g.k[s>0?0:1]=f;g.c=u.c;g.e=u.e;g.h=u.h;}
  const legal=g=>gen(g).filter(m=>{const u=make(g,m),ok=!check(g,-g.s);undo(g,m,u);return ok;});
  const perft=(g,d)=>{if(!d)return 1;let n=0;for(const m of gen(g)){const u=make(g,m);if(!check(g,-g.s))n+=perft(g,d-1);undo(g,m,u);}return n;};
  // 남은 말로는 아무도 이길 수 없는가
  function dead(g){let n=0,bi=[],o=0;for(let q=0;q<120;q++){if(q&136)continue;const p=abs(g.b[q]);if(!p||p===6)continue;if(p===2)n++;else if(p===3)bi.push((q>>4)+q&1);else o=1;}if(o)return false;if(n+bi.length<2)return true;return!n&&bi.every(c=>c===bi[0]);}
  // 같은 자리인지 가리는 이름표 (앙파상은 정말 잡을 수 있을 때만)
  function key(g){let e=-1;if(g.e>=0)for(const m of legal(g))if(m>>17===1){e=g.e;break;}let s='';for(let q=0;q<120;q++)if(!(q&136))s+=String.fromCharCode(g.b[q]+72);return s+g.s+','+g.c+','+e;}
  function over(g,rep){const L=legal(g);if(!L.length)return check(g)?'mate':'stale';if(dead(g))return'dead';if(g.h>=100)return'fifty';if(rep>=3)return'three';return'';}
  function val(g){let v=0,m=0;const b=g.b;let wb=0,bb=0;for(let q=0;q<120;q++){if(q&136){q+=7;continue;}const p=b[q];if(!p)continue;const a=abs(p);if(a!==6&&a!==1)m+=VAL[a];if(a===3)p>0?wb++:bb++;}
   const eg=m<2700;for(let q=0;q<120;q++){if(q&136){q+=7;continue;}const p=b[q];if(!p)continue;const a=abs(p),c=q&7,r=p>0?q>>4:7-(q>>4);v+=(p>0?1:-1)*(VAL[a]+(a===6&&eg?KE:T0[a])[r*8+c]);
     if(a===1){let o=1;for(let k=-1;k<=1&&o;k++)if(c+k>=0&&c+k<8)for(let t=q+k+(p>0?16:-16);!(t&136);t+=p>0?16:-16)if(b[t]===-p){o=0;break;}if(o)v+=(p>0?1:-1)*[0,8,12,22,40,70,110,0][r];}
     else if(a===4){let o=1;for(let t=c;t<120;t+=16)if(b[t]===(p>0?1:-1)){o=0;break;}if(o)v+=p>0?14:-14;}}
   if(wb>1)v+=28;if(bb>1)v-=28;
   if(eg){const A=g.k[0],Z=g.k[1],cd=q=>{const x=(q&7)-3.5,y=(q>>4)-3.5;return abs(x)+abs(y);},kd=abs((A&7)-(Z&7))+abs((A>>4)-(Z>>4));if(v>380)v+=cd(Z)*9+(14-kd)*5;else if(v<-380)v-=cd(A)*9+(14-kd)*5;}
   return v*g.s;}
  // 고르기 : 깊이를 하나씩 늘리며 살핌. cap 까지만 세므로 느린 PC 에서도 같은 솜씨
  function best(f,o,seen){const g=parse(f),cap=o.cap,H=new Int32Array(128*128),KM=[],cnt={};for(const k of seen||[])cnt[k]=(cnt[k]||0)+1;let n=0,stop=0;
   const sc=(m,pv,d)=>{if(m===pv)return 1e9;const t=m>>7&127,x=abs(g.b[t])||(m>>17===1?1:0);if(x)return 1e7+x*100-abs(g.b[m&127]);if(m>>14&7)return 9e6;if(KM[d]&&(KM[d][0]===m||KM[d][1]===m))return 8e6;return H[m&16383];};
   const order=(L,pv,d)=>{const S=L.map(m=>sc(m,pv,d));for(let i=1;i<L.length;i++){const m=L[i],s=S[i];let j=i-1;while(j>=0&&S[j]<s){L[j+1]=L[j];S[j+1]=S[j];j--;}L[j+1]=m;S[j+1]=s;}return L;};
   function quiet(a,b,d){if(++n>cap){stop=1;return 0;}const v=val(g);if(v>=b)return v;if(v>a)a=v;if(d>7)return v;let hi=v;for(const m of order(gen(g,1),0,63)){const x=abs(g.b[m>>7&127])||1;if(v+VAL[x]+(m>>14&7?800:0)+180<a)continue;const u=make(g,m);if(check(g,-g.s)){undo(g,m,u);continue;}const w=-quiet(-b,-a,d+1);undo(g,m,u);if(stop)return 0;if(w>hi){hi=w;if(w>a)a=w;if(a>=b)break;}}return hi;}
   function go(d,a,b,p,nl){const ck=check(g);if(ck)d++;if(d<=0)return quiet(a,b,0);if(++n>cap){stop=1;return 0;}if(g.h>=100||dead(g))return 0;
    if(!ck&&!nl&&d>=3&&val(g)>=b){let big=0;for(let q=0;q<120&&!big;q++)if(!(q&136)&&g.b[q]*g.s>1&&g.b[q]*g.s<6)big=1;if(big){const e=g.e;g.e=-1;g.s=-g.s;const v=-go(d-3,-b,-b+1,p+1,1);g.s=-g.s;g.e=e;if(stop)return 0;if(v>=b)return v;}}
    let hi=-1e6,any=0,i=0;for(const m of order(gen(g),0,p)){const cp=g.b[m>>7&127]||m>>14;const u=make(g,m);if(check(g,-g.s)){undo(g,m,u);continue;}any=1;let v;if(i>3&&d>2&&!cp&&!ck&&!check(g)){v=-go(d-2,-a-1,-a,p+1);if(v>a&&!stop)v=-go(d-1,-b,-a,p+1);}else v=-go(d-1,-b,-a,p+1);undo(g,m,u);i++;if(stop)return 0;if(v>hi){hi=v;if(v>a)a=v;if(a>=b){if(!cp){const k=KM[p]||(KM[p]=[0,0]);if(k[0]!==m){k[1]=k[0];k[0]=m;}H[m&16383]+=d*d;}break;}}}
    if(!any)return ck?-90000+p:0;return hi;}
   let L=legal(g).map(m=>({m,v:0,z:(Math.random()-.5)*2*(o.z||0)}));if(!L.length)return null;if(L.length>1)order2(L);function order2(L){L.sort((a,b)=>sc(b.m,0,0)-sc(a.m,0,0));}
   let R0=L[0],dd=0;for(let d=1;d<=o.d;d++){let a=-1e6,bm=null;const V=[];for(const c of L){const u=make(g,c.m);let v;const rp=seen?cnt[key(g)]||0:0;if(rp>=2)v=0;else{v=-go(d-1,-1e6,-(a-(o.z||0)*2),1);if(rp===1)v-=18;}undo(g,c.m,u);if(stop)break;v+=abs(v)>80000?0:c.z;V.push([c,v]);if(v>a){a=v;bm=c;}}
    if(bm&&(!stop||V.length>1&&V[0][0]===R0)){R0=bm;R0.v=a;}if(stop)break;dd=d;for(const[c,v]of V)c.v=v;L.sort((x,y)=>y.v-x.v);if(abs(a)>80000)break;}
   return{m:R0.m,v:R0.v,d:dd,n};}
  return{FEN,parse,fen,copy,legal,make,undo,check,over,key,perft,best,dead,hit,VAL};}
 // ════ 2. 준비 ════
 const E=ENGINE(),C=SCHOOL400,Q=ARCADE500,{I8,A,T,R,wrap,ez,clamp,hud,big,bub,hipKid,S,X,PL,stop,run,first}=C,{SFX,begin,float,folk,look,tall,onY,rayOf,ST,save,note,G,ROLE,cheer,two,shade,free}=Q,{openCard,shut,say,pick,V}=I8,{HE,el,btn}=A,PI=Math.PI,{sin,min,max,abs,floor,hypot,random}=Math;
 const TX=-5,TZ=-.95,U=.135,TY=.80,BY=TY+.045,SC=U*.93,SEAT=1.02,HW=.86,HD=.64,NAME=['','폰','나이트','비숍','룩','퀸','킹'];
 const TIP=['','앞으로 한 칸 (처음에는 두 칸). 잡을 때는 비스듬히','ㄱ자로 폴짝. 다른 말을 뛰어넘어요','비스듬히 끝까지','앞뒤 · 양옆으로 끝까지','어느 쪽으로든 끝까지','어느 쪽으로든 한 칸. 꼭 지켜야 해요'];
 const LV=[{n:'쉬움',d:1,cap:4000,z:130,o:.22,who:p=>p.age<14},{n:'보통',d:2,cap:20000,z:30,o:0,who:p=>p.age>=19&&p.age<60},{n:'어려움',d:9,cap:120000,z:6,o:0,who:p=>p.age>=60}];
 if(!ST.chess)ST.chess={};
 {const e=el('style');e.textContent='@media(min-width:760px) and (min-aspect-ratio:1/1){body.chessplay .mh-say{left:16px;top:122px;transform:none;max-width:270px;white-space:normal;text-align:left}body.chessplay.arcface .sc-hud{left:16px;bottom:18px;top:auto;transform:none}body.chessplay.arcface .mh-say{top:auto;bottom:74px}}';document.head.append(e);}
 const fx=q=>TX+((q&7)-3.5)*U,fz=q=>TZ+(3.5-(q>>4))*U;
 // 상대에게 묻기 : 따로 일하는 일꾼. 안 되는 곳에서는 조금만 살피고 바로 대답
 let W=null,wid=0,wcb=null,wno=0;
 function ask(f,o,seen,cb){const id=++wid,near=()=>setTimeout(()=>{if(id===wid)cb(E.best(f,{...o,cap:min(o.cap,9000)},seen));},30);if(o.o&&random()<o.o){const L=E.legal(E.parse(f));setTimeout(()=>{if(id===wid)cb({m:pick(L)});},30);return;}
  if(!W&&!wno)try{const u=URL.createObjectURL(new Blob([`const E=(${ENGINE})();onmessage=e=>{const d=e.data;postMessage({id:d.id,r:E.best(d.f,d.o,d.s)});}`],{type:'text/javascript'}));W=new Worker(u);W.onmessage=e=>{if(e.data.id===wid&&wcb){const c=wcb.cb;wcb=null;c(e.data.r);}};W.onerror=()=>{wno=1;W=null;if(wcb){const c=wcb;wcb=null;c.near();}};}catch(e){wno=1;W=null;}
  if(!W)return near();wcb={cb,near};W.postMessage({id,f,o:{d:o.d,cap:o.cap,z:o.z},s:seen});}
 const hush=()=>{wid++;wcb=null;};

 // ════ 3. 탁자 · 판 · 말 ════
 let GEO=null,ld=0;function loadG(){if(GEO||ld)return;ld=1;Promise.all([fetch(`data/game/chess/chess.json?v=${GAME_V}`).then(r=>r.json()),fetch(`data/game/chess/chess.bin?v=${GAME_V}`).then(r=>r.arrayBuffer())]).then(([J,B])=>{const g=[null];for(const k of'pnbrqk'){const[o,n,m]=J[k],P=new Int16Array(B,o,n*3),N=new Int8Array(B,o+n*6,n*4),I=new Uint16Array(B,o+n*10,m),p=new Float32Array(n*3),q=new Float32Array(n*3),c=new Float32Array(n*3);for(let i=0;i<n;i++)for(let j=0;j<3;j++){p[i*3+j]=P[i*3+j]/12000;q[i*3+j]=N[i*4+j]/127;c[i*3+j]=N[i*4+3]/127;}const e=new T.BufferGeometry();e.setAttribute('position',new T.BufferAttribute(p,3));e.setAttribute('normal',new T.BufferAttribute(q,3));e.setAttribute('color',new T.BufferAttribute(c,3));e.setIndex(new T.BufferAttribute(I.slice(),1));e.hi=J[k][3];e.keep=1;g.push(e);}GEO=g;if(P)dress();}).catch(e=>{ld=0;console.warn('체스',e);});}
 const MT=[new T.MeshLambertMaterial({color:'#fff1d6',emissive:'#4a3f2a',vertexColors:true}),new T.MeshLambertMaterial({color:'#7a4630',emissive:'#1c0c06',vertexColors:true})];
 let BT=null;const boardT=()=>BT||(BT=(()=>{const n=1024,t=A.canvasTex(n,n,(g,w)=>{const rn=I8.rng(77),m=62,s=(w-2*m)/8,grain=(x,y,W1,H1,c,k)=>{g.save();g.beginPath();g.rect(x,y,W1,H1);g.clip();g.fillStyle=c;g.fillRect(x,y,W1,H1);const o=rn()*50;for(let i=0;i<k;i++){const v=y+rn()*H1;g.strokeStyle=rn()<.5?`rgba(70,34,10,${.05+rn()*.10})`:`rgba(255,238,200,${.05+rn()*.11})`;g.lineWidth=1+rn()*4;g.beginPath();g.moveTo(x,v);for(let a=0;a<=W1;a+=16)g.lineTo(x+a,v+sin((x+a)*.02+o)*4);g.stroke();}g.restore();};
   grain(0,0,w,w,'#6b4128',120);g.strokeStyle='#e8c48a';g.lineWidth=4;g.strokeRect(m-9,m-9,w-2*m+18,w-2*m+18);for(let r=0;r<8;r++)for(let c=0;c<8;c++)grain(m+c*s,m+r*s,s,s,(r+c)%2?'#a8693f':'#f0d5a2',9);
   g.fillStyle='#f3dcb0';g.font='30px Jua,JuaFull,sans-serif';g.textAlign='center';g.textBaseline='middle';for(let i=0;i<8;i++){const c=m+(i+.5)*s;for(const e of[0,1]){g.save();g.translate(c,e?25:w-25);if(e)g.rotate(PI);g.fillText('abcdefgh'[i],0,2);g.restore();g.save();g.translate(e?w-25:25,c);if(e)g.rotate(PI);g.fillText(8-i,0,2);g.restore();}}});t.anisotropy=SOFT_GL?1:8;return t;})());
 // P : 지금 방의 체스판. pc = 말 서른두 개, 자리(q)가 -1 이면 잡혀서 옆에 놓인 말
 let P=null;
 function slab(w,d,h,r,m){const s=new T.Shape(),a=w-r,b=d-r;s.moveTo(-a,-d);s.lineTo(a,-d);s.quadraticCurveTo(w,-d,w,-b);s.lineTo(w,b);s.quadraticCurveTo(w,d,a,d);s.lineTo(-a,d);s.quadraticCurveTo(-w,d,-w,b);s.lineTo(-w,-b);s.quadraticCurveTo(-w,-d,-a,-d);const e=.014,g=new T.ExtrudeGeometry(s,{depth:h-2*e,bevelEnabled:true,bevelThickness:e,bevelSize:e,bevelOffset:-e,bevelSegments:2,curveSegments:5});g.rotateX(-PI/2);g.translate(0,e,0);return new T.Mesh(g,m);}
 G.build.push(()=>{const g=new T.Group();A.O().root.add(g);P={g,pc:[],on:0};const wd=new T.MeshLambertMaterial({color:'#b57a4a'}),dk=new T.MeshLambertMaterial({color:'#7a4a2e'}),top=slab(HW,HD,.055,.09,wd);top.position.set(TX,TY-.055,TZ);const L=[[.36,0],[.37,.03],[.30,.06],[.13,.10],[.075,.20],[.068,.40],[.085,.56],[.17,.68],[.24,.745]].map(([x,y])=>new T.Vector2(x,y)),leg=new T.Mesh(new T.LatheGeometry(L,18),dk);leg.position.set(TX,0,TZ);const bd=U*4+U*.55,b=slab(bd,bd,.045,.02,dk);b.position.set(TX,TY,TZ);const f=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:boardT(),color:'#f6f1e8'}));{const k=U*8/(1-2*62/1024);f.scale.set(k,1,k);}f.position.set(TX,BY+.0015,TZ);const fs=shade(.62);fs.scale.set(1.25,1,1);fs.position.set(TX,.006,TZ);g.add(top,leg,b,f,fs);
   // 말 밑 그늘은 한 장으로 묶어 한 번에 그림
   {const n=32,e=new T.BufferGeometry(),uv=new Float32Array(n*8),ix=[];for(let i=0;i<n;i++){uv.set([0,0,1,0,1,1,0,1],i*8);const a=i*4;ix.push(a,a+2,a+1,a,a+3,a+2);}P.sp=new Float32Array(n*12);e.setAttribute('position',new T.BufferAttribute(P.sp,3));e.setAttribute('uv',new T.BufferAttribute(uv,2));e.setIndex(ix);P.sh=new T.Mesh(e,shade(.1).material);P.sh.frustumCulled=false;P.sh.renderOrder=2;g.add(P.sh);}
   loadG();P.st=E.parse(E.FEN);P.keys=[E.key(P.st)];P.w=5;if(GEO)dress();});
 G.plan.push(p=>{p.put('arcstool',TX,TZ-SEAT,0,3);p.put('arcstool',TX,TZ+SEAT,0,1);(p.t.obs||(p.t.obs=[])).push([TX-HW,TZ-HD,TX+HW,TZ+HD,.16]);});
 function dress(){for(let i=0;i<32;i++){const m=new T.Mesh(GEO[1],MT[0]);m.scale.setScalar(SC);P.g.add(m);P.pc.push({m,q:-1,p:1,x:0,y:0,z:0,a:null});}lay();}
 const tray=(s,i)=>{const c=floor(i/8),r=i%8;return[TX+s*(U*4+.145+c*.10),TZ+s*(.50-r*.125)];};   // 잡은 말은 잡은 사람 오른쪽에 (s : 1 흰 쪽이 잡음)
 // 판 그대로 말 놓기
 function lay(){if(!P.pc.length)return;let i=0;const b=P.st.b,cnt=[0,0];for(let q=0;q<120;q++)if(!(q&136)&&b[q])put(P.pc[i++],b[q],q);const cp=P.cap||(P.cap=[]);for(const p of cp){const s=p>0?-1:1,k=s>0?0:1,[x,z]=tray(s,cnt[k]++),o=P.pc[i++];put(o,p,-1);o.x=x;o.z=z;o.k=.82;o.y=TY+.002;}for(;i<32;i++){P.pc[i].q=-2;P.pc[i].m.visible=false;}show();}
 function put(o,p,q){o.p=p;o.q=q;o.a=null;o.k=1;const t=abs(p);o.m.geometry=GEO[t];o.m.material=MT[p>0?0:1];o.m.rotation.y=(p>0?PI:0)+(t===2?.35:0);o.m.visible=true;if(q>=0){o.x=fx(q);o.z=fz(q);o.y=BY+.002;}}
 function show(){const s=P.sp;let i=0;for(const o of P.pc){const r=o.q===-2?0:.40*SC*1.36*o.k,h=max(0,o.y-(o.a?BY:o.y)),e=r*(1+h*1.2),y=(o.q===-1&&!o.a?TY:BY)+.004;o.m.position.set(o.x,o.y,o.z);o.m.scale.setScalar(SC*o.k);const x=o.x+.006+h*.12,z=o.z+.008+h*.16;s.set([x-e,y,z+e,x+e,y,z+e,x+e,y,z-e,x-e,y,z-e],i);i+=12;}P.sh.geometry.attributes.position.needsUpdate=true;}
 const at=q=>P.pc.find(o=>o.q===q);
 const tok=v=>{if(OST.play('chess_move',.9*Math.min(1,v)))return;SFX.modal(0,.30*v,[[640,.075,1],[1130,.055,.6],[2050,.035,.35]]);SFX.nz(0,.022,.26*v,2600,1500,.8);SFX.tn(0,.09,.26*v,190,120);};
 // 한 수 두기 : 셈은 바로, 말은 천천히 움직임. v 소리 크기, fast 끌어다 놓았을 때
 function move(m,v,fast){const b=P.st.b,f=m&127,t=m>>7&127,z=m>>14&7,k=m>>17,s=P.st.s,o=at(f),cq=k===1?t-16*s:t,x=b[cq]&&(k===1||b[t])?at(cq):null,cp=x?x.p:0;(P.hs||(P.hs=[])).push({f:E.fen(P.st),cap:(P.cap||[]).slice(),n:P.keys.length,l:P.last});E.make(P.st,m);P.keys.push(E.key(P.st));P.last=[f,t];
  if(x){const n=P.cap.filter(p=>p*cp>0).length;P.cap.push(cp);const[a,c]=tray(s,n);x.q=-1;x.a={t:fast?0:-.26,d:.52,x0:x.x,z0:x.z,y0:BY+.002,x1:a,z1:c,y1:TY+.002,h:.24,k1:.82,s:.5*v};}
  if(o){o.q=t;const kn=abs(o.p)===2;o.a={t:0,d:fast?.10:.34+.04*hypot(fx(t)-o.x,fz(t)-o.z)/U,x0:o.x,z0:o.z,y0:o.y,x1:fx(t),z1:fz(t),y1:BY+.002,h:fast?0:kn||x?.17:.055,s:v,pr:z?z*s:0};}
  if(k===2){const r=f&112,q=(t&7)===6?[r+7,r+5]:[r,r+3],w=at(q[0]);if(w){w.q=q[1];w.a={t:-.30,d:.36,x0:w.x,z0:w.z,y0:w.y,x1:fx(q[1]),z1:fz(q[1]),y1:BY+.002,h:.15,s:v};}}
  return{x:cp,z,k,p:o?o.p:0};}
 function anim(dt){let r=0;for(const o of P.pc){const a=o.a;if(!a)continue;r=1;a.t+=dt;const u=ez(0,a.d,a.t),w=clamp(a.t/a.d,0,1);o.x=a.x0+(a.x1-a.x0)*u;o.z=a.z0+(a.z1-a.z0)*u;o.y=a.y0+(a.y1-a.y0)*u+sin(PI*w)*a.h;if(a.k1)o.k=1+(a.k1-1)*u;if(a.t>=a.d){o.a=null;o.x=a.x1;o.z=a.z1;o.y=a.y1;if(a.s>.02)tok(a.s);if(a.pr){const q=o.q;put(o,a.pr,q);if(a.s>.02)SFX.gold();}}}if(r)show();return r;}

 // ════ 4. 차림표 ════
 function chessMenu(){const b=el('div');b.innerHTML='<p>말을 누르면 갈 수 있는 칸이 보여요. 상대 킹이 도망갈 곳이 없으면 이겨요!</p>';const d=el('div','in-quiz');d.append(el('small','','내 말 '));[['흰 말 (먼저)',1],['검은 말',-1]].forEach(([n,v])=>{const e=btn(d,n,()=>{ST.chess.me=v;save();for(const c of d.querySelectorAll('button'))c.classList.toggle('m',c===e);SFX.tap();},(ST.chess.me||1)===v?'m':'');});b.append(d);
  openCard('체스',b,[...LV.map((l,i)=>[`${['꼬마','아저씨 · 아주머니','할아버지 · 할머니'][i]}와 (${l.n})`,()=>{shut();chess({lv:i});},i===0]),['둘이서 마주 앉아',()=>{shut();chess({two:1});},1],['둘이서 나란히',()=>{shut();chess({two:2});}],['말 움직이는 법',how],['닫기',shut]]);}
 function how(){const b=el('div');for(const i of[6,5,4,3,2,1]){const p=el('p');const n=el('b','',NAME[i]);n.style.cssText='font-weight:400;color:#b4552f;margin-right:8px';p.append(n,document.createTextNode(TIP[i]));b.append(p);}b.append(el('p','','체크 : 킹이 잡힐 뻔한 것. 꼭 피하거나 막아야 해요'),el('p','','성 옮기기 : 킹과 룩이 한 번도 안 움직였으면, 킹을 룩 쪽으로 두 칸 옮겨 한꺼번에 자리를 바꿔요'),el('p','','폰이 끝까지 가면 퀸처럼 센 말로 바꿀 수 있어요'));openCard('말 움직이는 법',b,[['체스 하러 가기',chessMenu,1],['닫기',shut]]);}

 // ════ 5. 한 판 ════
 function fresh(){P.st=E.parse(E.FEN);P.keys=[E.key(P.st)];P.cap=[];P.hs=[];P.last=null;lay();}
 {const st=document.createElement('style');st.textContent='.in-card.chpro{bottom:auto;top:50%;transform:translate(-50%,-50%);width:min(620px,92vw)}.in-card.chpro.up{transform:translate(-50%,-50%) rotate(180deg)}.in-card.chpro h4{font-size:30px}.in-card.chpro p{font-size:21px}#myHome .in-card.chpro .in-quiz button{font-size:24px;padding:13px 24px}';document.head.append(st);}
 function chess(md){if(!P||!P.pc.length){say('체스 말을 꺼내고 있어요. 잠깐만요!');return;}if(PL())stop(1);hush();fresh();P.on=1;document.body.classList.add('chessplay');const tw=md.two||0,me=tw?1:(ST.chess.me||1),lv=LV[md.lv];let op=null,nm='';
  for(const q of folk())if(q.at9||hypot(q.x-TX,q.z-TZ)<1.5){free(q);q.busy=1;q.op=1;let g=0;q.ctl=(p,dt)=>{if(g)return;if(run(p,TX+2.0,TZ+(p.age<14?.9:-.9),2.4,dt)){g=1;p.h=-PI/2;p.sw=0;}};}
  if(!tw){op=folk().filter(p=>lv.who(p)).sort((a,b)=>(a.hard?1:0)-(b.hard?1:0))[0]||folk()[0];if(op){free(op);op.busy=1;op.op=1;op.hard=1;op.ctl=(p,dt)=>{const z=TZ-me*SEAT;if(!p.at5){if(run(p,TX+.55,z,3.4,dt))p.at5=1;return;}hipKid(p,TX,.60,z,me>0?0:PI,ph==='think'?.16:.05);p.sw=p.up5>0?6+sin(X().t*12)*.4:0;if(p.up5>0)p.up5-=dt;};nm=first(op)+(op.age>=60?(op.kind==='grandma'?' 할머니':' 할아버지'):op.age>=19?' 님':'');}}
  let ph='wait',t=0,sel=-1,legal=[],tg=[],pr=null,res='',rep=0,ans=null,hint=null,nh=0,cy=me>0?0:PI,drag=null,pid=null,fin=null,sx=0,sy=0,chk=-1,frst=1;
  // 칸 빛깔 : 고른 칸 · 갈 수 있는 칸 · 방금 둔 자리 · 체크
  const M=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}),GS=new T.PlaneGeometry(U*.98,U*.98).rotateX(-PI/2),GD=new T.CircleGeometry(U*.17,20).rotateX(-PI/2),GR=new T.RingGeometry(U*.40,U*.49,28).rotateX(-PI/2),mat={l:M('#ffe45e',.42),s:M('#ffd21f',.72),d:M('#2f9e6b',.88),r:M('#e2503c',.92),c:M('#ff3b2f',.62),h:M('#3a9bff',.62)},hl=[];
  const mark=(q,g,m,y=.003)=>{let o=hl.find(o=>!o.visible);if(!o){o=new T.Mesh(g,m);o.renderOrder=3;hl.push(o);P.g.add(o);}o.geometry=g;o.material=m;o.position.set(fx(q),BY+y,fz(q));o.visible=true;};
  const paint=()=>{for(const o of hl)o.visible=false;if(P.last)for(const q of P.last)mark(q,GS,mat.l);if(chk>=0)mark(chk,GS,mat.c,.0034);if(hint)for(const q of hint)mark(q,GS,mat.h,.0038);if(sel>=0){mark(sel,GS,mat.s,.0040);for(const m of tg){const q=m>>7&127;if(P.st.b[q]||m>>17===1)mark(q,GR,mat.r,.0046);else mark(q,GD,mat.d,.0046);}}};
  const mine=()=>tw||P.st.s===me,who=s=>tw?(s>0?'흰 말':'검은 말'):s===me?'나':nm;
  const choose=q=>{sel=q;tg=q<0?[]:legal.filter(m=>(m&127)===q&&(!(m>>14&7)||(m>>14&7)===5));if(q>=0)SFX.tap();paint();A.key();};
  const turn=()=>{ph='wait';t=0;sel=-1;tg=[];hint=null;legal=E.legal(P.st);rep=P.keys.filter(k=>k===P.keys[P.keys.length-1]).length;res=E.over(P.st,rep);chk=E.check(P.st)?P.st.k[P.st.s>0?0:1]:-1;paint();A.key();};
  const go=(m,fast)=>{const s=P.st.s,r=move(m,1,fast);sel=-1;tg=[];pr=null;hint=null;turn();ph='move';
    if(res==='mate')big('체크메이트!',2);else if(chk>=0){big('체크!',1);SFX.tn(.30,.18,.10,784,undefined,'triangle');SFX.tn(.42,.24,.10,1047,undefined,'triangle');}
    if(r.k===2)float('성 옮기기!',fx(m>>7&127),BY+.3,fz(m>>7&127),'#fff6d8',.8);else if(r.k===1)float('지나가는 폰 잡기!',fx(m>>7&127),BY+.3,fz(m>>7&127),'#fff6d8',.75);
    if(op&&!res){if(s===me){if(r.z)bub(op,pick(['우와, 퀸이 또 생겼네!','끝까지 왔구나!']));else if(abs(r.x)===5)bub(op,pick(['으악, 내 퀸!','아이고, 퀸을 놓쳤네!']));else if(r.x&&abs(r.x)>1&&random()<.6)bub(op,pick(['앗, 못 봤다!','제법인데요?','이런!']));else if(chk>=0)bub(op,pick(['어이쿠, 체크!','킹이 도망가야겠네.']));}else{if(chk>=0){bub(op,'체크!');op.up5=1;}else if(abs(r.x)===5){op.up5=1.4;bub(op,pick(['퀸을 잡았어요!','하하, 퀸이다!']));}else if(r.x&&random()<.35)bub(op,pick(['이 말은 제가 가져갈게요.','잡았다!','좋았어!']));}}
    if(s===me&&r.x&&abs(r.x)>2)cheer(1.2);};
  // 9.2.6 : 폰이 끝까지 가면 판 한가운데에 크게 물어봄 (마주 앉은 검은 말 차례에는 그쪽에서 바로 보이게 돌림)
  const promo=(L,f,q,fast)=>{pr={L,fast};ph='promo';SFX.gold();const o=at(f),x=P.st.b[q]?at(q):null;if(x)x.k=0;if(o)o.a={t:0,d:.22,x0:o.x,z0:o.z,y0:o.y,x1:fx(q),z1:fz(q),y1:BY+.002,h:.05,s:.6};for(const h of hl)h.visible=false;mark(q,GS,mat.s,.0040);A.key();
   openCard('폰이 끝까지 왔어요!','<p>무엇으로 바꿀까요? 퀸이 가장 세요.</p>',[...[5,4,3,2].map(k=>[NAME[k],()=>pickP(k),k===5]),['다시 둘래요',()=>{shut();pr=null;ph='aim';lay();choose(-1);}]],'in-card chpro'+(tw===1&&P.st.s<0?' up':''));};
  const pickP=k=>{const p=pr;if(!p)return;shut();go(p.L.find(m=>(m>>14&7)===k),p.fast||1);};
  const tryGo=(f,q,fast)=>{const L=legal.filter(m=>(m&127)===f&&(m>>7&127)===q);if(!L.length)return false;if(L[0]>>14&7){promo(L,f,q,fast);return true;}go(L[0],fast);return true;};
  // 눈에 보이는 말 먼저, 없으면 판의 칸
  const seeP=e=>{const r=rayOf(e);let b=-1,bd=1e9;for(const o of P.pc){if(o.q<0||o.a)continue;const h=GEO[abs(o.p)].hi*SC,rk=SC*(e.pointerType==='touch'?1.2:1);for(let i=0;i<=5;i++){const rd=rk*(abs(o.p)===1?(i>3?.22:.36-.05*i):.40-.042*i),y=o.y+h*i/5*.94,dx=o.x-r.origin.x,dy=y-r.origin.y,dz=o.z-r.origin.z,k=dx*r.direction.x+dy*r.direction.y+dz*r.direction.z,d=dx*dx+dy*dy+dz*dz-k*k;if(d<rd*rd&&k<bd-.02){bd=k;b=o.q;}}}return b;};
  const seeQ=e=>{const h=onY(e,BY);if(!h)return-1;const c=floor((h.x-TX)/U+4),r=floor(4-(h.z-TZ)/U);return c<0||c>7||r<0||r>7?-1:r*16+c;};
  const back=()=>{if(!P.hs.length||ph==='move')return;hush();ans=null;let n=tw||P.st.s!==me?1:2;n=min(n,P.hs.length);if(!tw&&me<0&&P.hs.length<=1)return;let h;while(n--)h=P.hs.pop();P.st=E.parse(h.f);P.cap=h.cap;P.keys.length=h.n;P.last=h.l;lay();SFX.tn(0,.14,.10,620,380,'triangle');turn();t=.4;};
  const tell=()=>{if(ph!=='aim'||hint)return;say('좋은 수를 찾아볼게요…');const f=E.fen(P.st);ask(f,{d:7,cap:60000,z:0},P.keys,r=>{if(!r||ph!=='aim'||E.fen(P.st)!==f)return;nh++;choose(-1);hint=[r.m&127,r.m>>7&127];paint();const p=abs(P.st.b[hint[0]]);say(`파란 칸을 보세요. ${NAME[p]}${p===1||p===4||p===5||p===6?'':''} 옮기면 어떨까요?`.replace('폰 옮','폰을 옮').replace('룩 옮','룩을 옮').replace('퀸 옮','퀸을 옮').replace('킹 옮','킹을 옮').replace('나이트 옮','나이트를 옮').replace('비숍 옮','비숍을 옮'));});};
  begin({k:'chess',bg:.20,at:[TX+HW+.55,TZ+me*.35,-PI/2],see:[[TX+1.7,TZ+.5,TX,TZ],[TX+1.75,TZ-.45,TX,TZ],[TX-1.6,TZ+.4,TX,TZ]],
   off(){hush();P.on=0;document.body.classList.remove('chessplay');for(const o of hl)P.g.remove(o);for(const k in mat)mat[k].dispose();GS.dispose();GD.dispose();GR.dispose();for(const o of P.pc)o.a=null;lay();P.w=7;P.gone=1;if(op){op.x=TX+.6;op.z=TZ-me*SEAT;op.y=0;}},
   tick(dt){t+=dt;const mv=anim(dt),s=P.st.s;
    const nw=ph==='promo'?'무엇으로 바꿀까요?':res?'':frst&&!tw?'곧 시작해요':tw?`${who(s)} 차례`:s===me?'내 차례':`${nm} 생각 중`;const info=sel>=0&&ph!=='promo'?`<span>${NAME[abs(P.st.b[sel])]} : ${TIP[abs(P.st.b[sel])]}</span>`:'';
    if(tw===1){hud(`<span>흰 말${s>0&&ph!=='end'?` <b>${ph==='promo'?'무엇으로 바꿀까요?':'내 차례!'}</b>`:''}</span>`);two(`검은 말${s<0&&ph!=='end'?' · <b style="color:#ffe6a0;font-weight:400">내 차례!</b>':''}`);}else hud(nw||info?`<span>${nw}</span>${info}`:'');
    if(tw===2)cy+=wrap((s<0&&ph!=='end'?PI:0)-cy)*min(1,dt*4);
    if(ph==='move'){if(!mv){ph='wait';t=0;}}
    else if(ph==='wait'){if(res){ph='end';t=0;fin=null;return;}if(op&&!op.at5&&t<6)return;if(t>(frst?.7:.12)){frst=0;if(mine()){ph='aim';}else{ph='think';t=0;ans=null;ask(E.fen(P.st),lv,P.keys,r=>{ans=r;});}A.key();}}
    else if(ph==='think'){if(ans&&t>.95){const m=ans.m;ans=null;go(m);}}
    else if(ph==='end'&&t>1.5&&!fin){fin=1;over();}
    if(drag&&drag.on){const o=at(sel);if(o){o.x+=(drag.x-o.x)*min(1,dt*22);o.z+=(drag.z-o.z)*min(1,dt*22);o.y+=(BY+.07-o.y)*min(1,dt*18);show();}}
    const w=.5+.5*sin(this.t*4.5);mat.d.opacity=.70+.22*w;mat.h.opacity=.42+.34*w;mat.c.opacity=.50+.22*w;},
   ptr:{down(e){if(ph!=='aim'||pid!==null)return;const a=seeP(e),q=seeQ(e),ok=x=>x>=0&&sel>=0&&tg.some(m=>(m>>7&127)===x),own=x=>x>=0&&P.st.b[x]*P.st.s>0;pid=e.pointerId;sx=e.clientX;sy=e.clientY;drag=null;if(ok(a))return void tryGo(sel,a);if(ok(q)){const g=onY(e,BY);if(!own(a)||hypot(g.x-fx(q),g.z-fz(q))<U*.36)return void tryGo(sel,q);}const o=own(a)?a:own(q)?q:-1;if(o>=0){hint=null;if(o===sel)drag={x:0,z:0,on:0,re:1};else{choose(o);drag={x:0,z:0,on:0};if(!tg.length)say(chk>=0?'지금은 체크예요! 킹을 지킬 수 있는 말만 움직일 수 있어요':'이 말은 지금 갈 수 있는 칸이 없어요');}}else choose(-1);},
    move(e){if(e.pointerId!==pid||!drag||ph!=='aim'||sel<0)return;if(!drag.on&&hypot(e.clientX-sx,e.clientY-sy)<9)return;const h=onY(e,BY+.05);if(!h)return;drag.on=1;drag.x=clamp(h.x,TX-HW,TX+HW);drag.z=clamp(h.z,TZ-HD,TZ+HD);},
    up(e,c){if(e.pointerId!==pid)return;pid=null;const d=drag;drag=null;if(!d||sel<0||ph!=='aim')return;if(!d.on){if(d.re)choose(-1);return;}const o=at(sel),q=seeQ({clientX:e.clientX,clientY:e.clientY}),h=onY(e,BY+.05),q2=h?(()=>{const a=floor((h.x-TX)/U+4),r=floor(4-(h.z-TZ)/U);return a<0||a>7||r<0||r>7?-1:r*16+a;})():q;if(!c&&q2>=0&&q2!==sel&&tryGo(sel,q2,1))return;if(o)o.a={t:0,d:.18,x0:o.x,z0:o.z,y0:o.y,x1:fx(sel),z1:fz(sel),y1:BY+.002,h:0,s:.4};}},
   pose(){return{x:TX+1.9,y:-6,z:TZ,h:0};},
   btns(){if(ph==='promo')return[5,4,3,2].map(k=>[NAME[k],()=>pickP(k)]);const L=[];if(ph==='aim'&&P.hs.length>(!tw&&me<0?1:0))L.push(['무르기',back]);if(ph==='aim'&&!tw)L.push(['한 수 알려줘',tell]);L.push(C.stopB());return L;},
   cam(a,b){const f=tw===1,v=tall();look(a,b,TX,BY+.03,TZ-(op&&!v?.05*me:0),v?U*4.75:HW*.98,U*(f?4.7:5.0),f?1.32:v?1.16:1.03,cy,f?1.05:1.07,f?0:.02);if(tw===2)a.y+=abs(sin(cy))*.35;}});
  function over(){const w=res==='mate'?-P.st.s:0,why={stale:'둘 곳이 없는데 체크는 아니에요 (스테일메이트)',dead:'남은 말로는 아무도 이길 수 없어요',fifty:'쉰 수 동안 잡은 말도, 움직인 폰도 없어요',three:'똑같은 모습이 세 번 나왔어요'}[res]||'';const n=(P.keys.length)>>1;stop(1);
   if(tw){SFX.win();cheer(3);openCard(w?`${w>0?'흰 말':'검은 말'} 승리!`:'비겼어요!',`<p>${w?`${n}수 만에 체크메이트! 멋진 한 판이었어요.`:why}</p>`,[['한 판 더',()=>{shut();chess(md);},1],['바꾸기',()=>{shut();chessMenu();}],['그만할래요',shut]]);note('체스');return;}
   const win=w===me,i=md.lv;if(win){SFX.win();I8.gest('cheer');cheer(3);ST.chess['w'+i]=(ST.chess['w'+i]||0)+1;}else if(w){SFX.lose();I8.gest('clap');if(op)op.up5=2.4;}else SFX.tune([67,71,74],.12,.3,.10);save();note('체스',op&&op.res?{rid:op.id,w:win?1:0}:{});
   openCard(win?'체크메이트! 이겼어요!':w?`${nm} 승리`:'비겼어요!',`<p>${op?`${nm} : 「${win?pick(['졌다! 정말 잘 두네요.','와, 그 수는 못 봤어요!','대단해요. 한 수 배웠어요!']):w?pick(['재미있었어요. 한 판 더 할래요?','조금만 더 하면 이기겠는데요?','좋은 수가 많았어요!']):pick(['막상막하였네요!','아슬아슬했어요!'])}」`:''}</p><p>${win?`${LV[i].n} 상대를 ${ST.chess['w'+i]}번 이겼어요`:w?'어려우면 「한 수 알려줘」와 「무르기」를 써 보세요':why}</p>`,[['한 판 더',()=>{shut();chess(md);},1],...(win&&i<2?[['더 센 상대와',()=>{shut();chess({lv:i+1});}]]:[]),['바꾸기',()=>{shut();chessMenu();}],['그만할래요',shut]]);}
  turn();P._={get ph(){return ph;},get sel(){return sel;},get res(){return res;},get op(){return op;},go,back,tell,turn,at,seeP,seeQ,get hint(){return hint;},get tg(){return tg;}};say(tw===1?'태블릿을 가운데 놓고 마주 앉아요. 흰 말부터!':'움직일 말을 눌러 보세요. 갈 수 있는 칸이 보여요');}
 G.menu.push(['체스',chessMenu]);G.mr.push((X1,L)=>{if(hypot(HE.x-TX,HE.z-TZ)<1.95)L.push(['체스 두기',chessMenu]);});G.off.push(()=>{hush();if(W){W.terminate();W=null;}});
 // 아무도 안 쓸 때는 주민 둘이 천천히 한 수씩
 ROLE.chess=i=>(p,dt)=>{const z=TZ+(i?1:-1)*SEAT;if(P&&P.on){if(p.at9)free(p);if(run(p,TX+2.0,TZ+(i?.9:-.9),2.4,dt)){p.h=-PI/2;p.sw=0;}return;}if(!p.at9){if(run(p,TX+.55,z,2.2,dt))p.at9=1;return;}hipKid(p,TX,.60,z,i?PI:0,.05);p.sw=p.up5>0?6+sin(X().t*12)*.3:0;if(p.up5>0)p.up5-=dt;};
 G.tick.push((X1,s,dt)=>{if(!P||P.on||!P.pc.length)return;anim(dt);P.w-=dt;if(P.w>0)return;const L=folk().filter(p=>p.at9);if(L.length<2){P.w=2;return;}if(P.gone){P.gone=0;fresh();P.w=4;return;}const nr=!PL()&&hypot(HE.x-TX,HE.z-TZ)<5,o=E.over(P.st,P.keys.filter(k=>k===P.keys[P.keys.length-1]).length);if(o||P.keys.length>120){if(o==='mate'){const w=-P.st.s,q=L.find(p=>(p.z>TZ?1:-1)===w);if(q){q.up5=2;q.sm=2;if(nr)bub(q,'체크메이트!');}}P.gone=1;P.w=5;return;}const b=E.best(E.fen(P.st),{d:1,cap:500,z:40},P.keys);P.hs=[];move(b.m,nr?.4:0);P.w=R(4,8);});
 return{E,ask,chess,chessMenu,get P(){return P;},LV,fx,fz,BY,TX,TZ,get W(){return W;}};
})();
