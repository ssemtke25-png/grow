// 4.0.0 : 마을 주민이 나를 알아보고, 있었던 일을 기억함
//  · 내가 한 일(배달·낚시·놀이·여행·가게)을 적어 두고, 만난 주민이 그 이야기를 꺼냄
//  · 가까이 가면 손을 흔들고, 아이들은 달려와서 인사함 · 주인공도 손을 흔들어 줌
//  · 주민끼리 길에서 만나면 여러 마디 이야기를 주고받음
const VILLAGE405=(()=>{
 const {floor,hypot,min,max,random}=Math,KEY='grow_mem1',HERO='마을지킴이',pick=a=>a[floor(random()*a.length)];
 let M={d:[],p:{}};try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&Array.isArray(q.d)&&q.p)M=q;}catch(e){}
 let sv=0;function save1(){if(sv)return;sv=setTimeout(()=>{sv=0;try{localStorage.setItem(KEY,JSON.stringify(M));}catch(e){}},1500);}
 const day=()=>floor(gameMin/1440),bat=s=>{const c=s.charCodeAt(s.length-1)-0xAC00;return c>=0&&c<11172&&c%28>0;},jo=(s,a,b)=>s+(bat(s)?a:b);
 // k : deli 배달 · fish 낚시 · play 놀이 · trip 여행 · shop 가게 · dokdo
 function note(k,o={}){const d=day(),l=M.d[0];if(l&&l.k===k&&l.n===o.n&&l.d===d&&k!=='deli'&&!o.rid){if(o.cm>l.cm)l.cm=o.cm;save1();return;}M.d.unshift({k,d,...o});if(M.d.length>40)M.d.length=40;save1();}
 const when=q=>{const n=day()-q.d;return n===0?'아까':n===1?'어제':n>1&&n<8?'며칠 전에':'지난번에';},kid=r=>r.age<13;
 const vb=n=>/그네|시소|미끄럼틀|목마|뺑뺑이/.test(n)?'타는':n==='모래성'?'쌓는':n==='정글짐'?'오르는':n==='수업'?'듣는':/잡기|뽑기|까기/.test(n)?'하는':'하는';
 const P=r=>M.p[r.id];
 // 그 사람에게 있었던 일
 function mine(r){const g=M.d.find(q=>q.k==='play'&&q.rid===r.id&&q.w!==undefined);if(g&&random()<.6){const w=when(g),k=kid(r);return g.w?pick(k?[`${w} ${g.n} 졌지만 재밌었어! 또 하자!`,`다음엔 ${g.n} 내가 이길 거야!`]:[`${w} ${g.n} 정말 잘하시던데요!`,`${g.n} 한 판 더 해요. 이번엔 안 질 거예요!`]):pick(k?[`${w} 내가 ${g.n} 이겼지? 헤헤!`,`${g.n} 또 하자! 살살 해 줄게!`]:[`${w} ${g.n} 재밌었지요?`,`${g.n} 언제든 또 도전하세요!`]);}
  const q=M.d.find(q=>q.k==='deli'&&q.rid===r.id);if(!q)return null;const w=when(q),n=q.n||'물건';return pick(kid(r)?[`${w} 배달 고마웠어요!`,`${w} ${jo(n,'을','를')} 갖다줬죠? 최고!`]:[`${w} 배달 고마웠어요!`,`${w} 받은 ${n}, 정말 잘 쓰고 있어요!`]);}
 // 마을에 퍼진 소문
 function news1(r){const L=M.d.filter((q,i)=>i<14&&q.k!=='deli');if(!L.length)return null;const q=L[min(L.length-1,floor(random()*random()*L.length))],w=when(q),n=q.n,k=kid(r);
  if(q.k==='fish')return pick(k?[`${w} 진짜 ${jo(n,'을','를')} 잡았어요?`,`${n} ${q.cm}cm래! 엄청 크다!`]:[`${w} ${q.cm}cm ${jo(n,'을','를')} 잡으셨다면서요?`,`${n} 이야기 들었어요. 대단해요!`]);
  if(q.k==='play')return pick(k?[`${w} ${n} ${vb(n)} 거 봤어요! 나도 할래!`,`다음엔 나랑 ${n}!`]:[`${w} ${n} ${vb(n)} 거 봤어요. 재밌어 보이던데요?`,`아이들이 ${n} 이야기만 해요!`]);
  if(q.k==='trip')return pick(k?[`${n}에 다녀왔어요? 좋겠다!`,`${n} 가는 길, 멀어요?`]:[`${n}에 다녀오셨다면서요? 어땠어요?`,`저도 ${n}에 가 보고 싶어요.`]);
  if(q.k==='dokdo')return pick(['독도 꼭대기까지 올라갔다면서요?','독도 등대에서 본 바다, 어땠어요?']);
  if(q.k==='shop')return pick(k?[`${w} ${n}에서 봤어요!`]:[`${w} ${n}에 계셨죠? 저도 단골이에요.`,`${w} ${n}에서 뵌 것 같아요!`]);return null;}
 function hi(r){const h=gameMin/60%24,g=GD(day()),k=kid(r),W=typeof WEATHER!=='undefined'?WEATHER:{},p=P(r),L=[];
  if(g.m===12&&g.dd===7)L.push('메리 크리스마스!');if(g.m===1&&g.dd===1)L.push('새해 복 많이 받으세요!');
  if(W.rain)L.push(...(k?['비 온다! 웅덩이 조심!','나 우산 샀어요!']:['비 오는데 조심히 다니세요!','우산 챙기셨어요?']));else if(W.snow)L.push(...(k?['눈이다! 눈싸움해요!']:['눈길 미끄러우니 조심하세요!','눈 오는 날엔 붕어빵이죠!']));
  if(h<10&&h>=5)L.push('좋은 아침이에요!');else if(h>=18&&h<21)L.push('좋은 저녁이에요!','저녁은 드셨어요?');else if(h>=21||h<5)L.push(k?'졸려요… 안녕!':'늦었어요. 조심히 들어가세요!');
  {const t=typeof KEEPER910!=='undefined'?KEEPER910.title:'';if(t)L.push(k?`우와, ${jo(t,'이다','다')}!`:`${t}님 아니세요? 반가워요!`);}if(p&&p.n>0)L.push(...(k?[HERO+'다! 또 만났다!','안녕! 보고 싶었어요!']:['또 만났네요, 반가워요!',HERO+'님, 안녕하세요!','오늘도 마을을 돌아보시네요!']));else L.push(...(k?['우와, '+HERO+'다!','안녕하세요!']:['안녕하세요, '+HERO+'님!','처음 뵙네요. 반가워요!']));return pick(L);}
 // 내 이야기를 먼저, 없으면 인사
 function line(r){const p=P(r),a=mine(r);if(a&&(!p||p.th!==(M.d.find(q=>q.rid===r.id)||{}).d||random()<.35))return[a,1];if(random()<(p?.55:.35)){const b=news1(r);if(b)return[b,0];}return[hi(r),0];}
 function met(r,th){const p=M.p[r.id]||(M.p[r.id]={n:0});p.n++;p.d=day();if(th)p.th=(M.d.find(q=>q.rid===r.id)||{}).d;const K=Object.keys(M.p);if(K.length>240)for(const k of K.sort((a,b)=>(M.p[a].d||0)-(M.p[b].d||0)).slice(0,60))delete M.p[k];save1();}
 // ── 가까이 온 주민이 알아봄 ──
 let nx=0,wv=0,ck=0;const last=new Map();
 const quiet=()=>MYHOME.on||grow270.active()||VOYAGE.on||PLAY.on&&PLAY.car||!hero||!hero.visible||document.body.classList.contains('fish330')||document.body.classList.contains('grow271-hide');
 function tick(now){if(now<ck)return;ck=now+260;if(now<nx||quiet())return;const h=hero.position,L=growSocial273.around(h.x,h.z,4.2);let b=null,bs=1e9;for(const q of L){if(!q.see||(last.get(q.r.id)||-1e9)>now-75000)continue;const s=q.d-(mine(q.r)?3:0)-(P(q.r)?1.2:0);if(s<bs){bs=s;b=q;}}if(!b)return;
  const r=b.r,[t,th]=line(r),run=b.d>1.3&&!b.seated&&(kid(r)||th);last.set(r.id,now);nx=now+5200+random()*3800;growSocial273.waveAt(r,t,'wave',h,run?{x:h.x,z:h.z}:null);met(r,th);wv=now+2100;
  // 옆에 있던 친구도 한마디
  const o=L.find(q=>q!==b&&q.see&&!q.seated&&q.d<4&&(last.get(q.r.id)||-1e9)<now-75000);if(o&&random()<.4){last.set(o.r.id,now);setTimeout(()=>{if(!quiet())growSocial273.waveAt(o.r,kid(o.r)?pick(['나도 안녕!','같이 놀아요!']):pick(['저도 반가워요!','안녕하세요!']),'wave',hero.position);},1300);}}
 (function f(now){requestAnimationFrame(f);try{tick(now||0);}catch(e){}})(0);
 // ── 주민끼리 ──
 const call=r=>{const n=growSocial273.nameOf(r).slice(1);return kid(r)?jo(n,'아','야'):n+' 씨';};
 function talk(a,b){const h=gameMin/60%24,W=typeof WEATHER!=='undefined'?WEATHER:{},ka=kid(a),kb=kid(b),L=[],q=M.d[0];
  if(ka&&kb)L.push([call(b)+', 어디 가?','놀이터! 같이 갈래?','좋아! 누가 먼저 가나 시합!'],['이따 술래잡기 하자!','내가 술래 할래!','그럼 난 숨는다!'],['오늘 급식 뭐였어?','카레! 두 그릇 먹었어!','우와, 부럽다!'],['나 줄넘기 열 번 했다!','진짜? 난 열두 번!','내일은 이길 거야!']);
  else if(ka!==kb){const k=ka?0:1;L.push(k?[call(b)+', 학교 잘 다녀왔니?','네! 오늘 칭찬 스티커 받았어요!','아이고, 장하다!']:['안녕하세요!','그래, '+call(a)+'! 차 조심하고!','네! 손 들고 건널게요!']);}
  else L.push([call(b)+', 어디 가세요?','빵 사러 가요. 막 나왔대요!','어머, 저도 들러야겠네요.'],['요즘 어떻게 지내세요?','산책하는 재미로 지내요.','저도 좀 걸어야겠어요!'],['우리 동네 참 살기 좋죠?','그럼요. 길도 넓고 나무도 많고요.','오래오래 같이 살아요!'],['주말에 뭐 하세요?','기차 타고 바람 쐬러 가려고요.','창가 자리에 꼭 앉으세요!'],['이 길 이름 아세요?','그럼요. 길 이름만 알면 금방 찾죠.','번호까지 알면 더 쉽고요!']);
  if(W.rain)L.push(['비가 꽤 오네요.','우산 같이 쓰실래요?','고마워요, 살았어요!']);else if(W.snow)L.push(['눈이 소복소복 오네요.','집 앞을 같이 쓸까요?','좋아요, 금방 끝나겠어요!']);if(h<10)L.push(['좋은 아침이에요!','일찍 나오셨네요!','아침 공기가 참 좋아서요.']);if(h>18)L.push(['저녁은 드셨어요?','이제 먹으러 가요.','맛있게 드세요!']);
  if(q&&random()<.42){const n=q.n;const G=q.k==='fish'?[`${jo(HERO,'이','가')} ${q.cm}cm ${jo(n,'을','를')} 잡았대요!`,'우와, 정말요?','저도 낚시하러 가 볼까 봐요.']:q.k==='deli'?[`${jo(HERO,'이','가')} 배달도 해 준대요.`,'주소만 보고 찾아온다면서요?','참 고마운 분이에요.']:q.k==='play'?[`${jo(HERO,'이','가')} ${n} ${vb(n)} 거 봤어요?`,'네! 아주 신나 보이던데요?','다음엔 우리도 끼워 달라고 해요!']:q.k==='trip'?[`${jo(HERO,'이','가')} ${n}에 다녀왔대요.`,'좋겠다! 사진도 찍었을까요?','우리도 한번 가요!']:q.k==='dokdo'?[`${jo(HERO,'이','가')} 독도에 다녀왔대요!`,'꼭대기까지 올라갔대요?','네, 정말 멋지죠?']:null;if(G)return G;}
  return typeof GROWResidentLife!=='undefined'&&random()<.5?GROWResidentLife.pair(a,b):pick(L);}
 // ── 있었던 일 모으기 (다른 파일에서 note 를 부르거나, 여기서 지켜봄) ──
 {const f=VOYAGE.start;VOYAGE.start=function(o){const r=f.apply(this,arguments);if(r&&o&&!o.town&&o.to)note('trip',{n:String(o.to).replace(/(역|항)$/,'')});return r;};}
 {const f=MYHOME.visit;if(f)MYHOME.visit=function(o){const r=f.apply(this,arguments);if(o&&o.k&&B[o.k]&&!INSIDE380.isHome(o)&&!/play|field|elem|middle|high/.test(o.k))note('shop',{n:B[o.k].n});return r;};}
 return{note,talk,mine,get waving(){return performance.now()<wv&&!quiet();},get M(){return M;},said:r=>mine(r)||news1(r),kick(){nx=0;last.clear();}};
})();
