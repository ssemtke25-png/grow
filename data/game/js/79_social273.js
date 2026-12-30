// 7.0.1 : 주민 생활 대화 — 이미 있는 주민 정보(집·가족·일터·학교·일정·기분)를 그때그때 읽어서 말함 (새로 저장하거나 매 장면 도는 것 없음)
//   취미와 성격은 주민 번호로 정해져서 늘 같음
const GROWResidentLife=(()=>{
 const bat=w=>{const c=String(w).charCodeAt(String(w).length-1)-0xAC00;return c>=0&&c<11172&&c%28>0;},ye=w=>w+(bat(w)?'이에요':'예요'),ga=w=>w+(bat(w)?'이':'가'),rang=w=>w+(bat(w)?'이랑':'랑'),ro=w=>{const c=String(w).charCodeAt(String(w).length-1)-0xAC00;return w+(c>=0&&c<11172&&c%28&&c%28!==8?'으로':'로');};   // 받침에 맞는 말끝
 const pick=L=>L[Math.floor(Math.random()*L.length)];
 const hash=s=>hashStr(String(s))>>>0;
 const real=r=>r&&r.home&&typeof RES_ID!=='undefined'?RES_ID.get(r.id)||null:null;
 const today=()=>GD(Math.floor(gameMin/1440));
 const hour=()=>Math.floor(gameMin/60)%24;
 const placeName=o=>o&&o.k&&B[o.k]?String(grow270.name(o)||B[o.k].n):'';
 const addr=o=>{if(!o||!o.g)return '';const a=addressOf(o);return a&&a.name&&a.no!=null?a.name+' '+a.no:'';};
 const hobbyGroups={
  child:['그림 그리기','종이접기','동화책 읽기','공놀이','나뭇잎 모으기','숨바꼭질','동물 구경','블록 쌓기'],
  teen:['사진 찍기','책 읽기','그림 그리기','자전거 타기','음악 듣기','친구와 걷기','공놀이','별자리 찾기'],
  adult:['산책','사진 찍기','텃밭 가꾸기','책 읽기','요리','커피 마시기','별 보기','기차 여행','그림 그리기','음악 듣기','자전거 타기','꽃 가꾸기'],
  old:['꽃 가꾸기','산책','옛날 이야기','바둑','새 구경','텃밭 가꾸기','차 마시기','사진 찍기']
 };
 const group=r=>r.age<13?'child':r.age<18?'teen':r.age>=65?'old':'adult';
 const hobby=r=>{const a=hobbyGroups[group(r)];return a[hash(r.id+'life:hobby')%a.length];};
 const type=r=>['다정한','차분한','활발한','수줍은'][hash(r.id+'p')%4];
 const interests={
  '그림 그리기':['작은 스케치북을 채우는 게 좋아요.','나무와 지붕을 그리는 게 재미있어요.'],
  '산책':['천천히 걸으면 못 보던 풍경이 보여요.','익숙한 길도 매일 조금씩 달라요.'],
  '사진 찍기':['빛이 달라질 때 사진을 찍고 싶어요.','노을 사진을 모으는 게 좋아요.'],
  '텃밭 가꾸기':['씨앗에서 싹이 나면 참 신기해요.','작은 화분부터 가꾸는 게 좋아요.'],
  '책 읽기':['조용한 곳에서 책 한 권 읽고 싶어요.','마음에 드는 문장은 오래 기억해요.'],
  '동화책 읽기':['동물 나오는 이야기가 좋아요!','그림이 많은 책이 좋아요.'],
  '기차 여행':['창가에서 풍경을 보는 걸 좋아해요.','천천히 달리는 기차도 좋아요.'],
  '새 구경':['작은 새를 만나면 기분이 좋아요.','새가 어디로 가는지 가만히 보고 싶어요.'],
  '꽃 가꾸기':['꽃봉오리가 피길 기다리는 게 좋아요.','계절마다 다른 꽃을 보고 싶어요.']
 };
 const general={
 child:['오늘은 재미있는 걸 찾아보고 싶어요!','구름이 솜사탕처럼 보일 때가 있어요.','멀리 있는 산까지 걸어 보고 싶어요!','친구랑 재미있는 이야기를 하고 싶어요.','작은 돌멩이도 보물 같아요.','반짝이는 불빛을 보면 신나요.','나는 우리 동네가 더 궁금해요.','다음엔 새로운 길도 찾아볼래요.'],
 teen:['가끔은 아무 생각 없이 걷는 것도 좋아요.','새로운 취미를 찾아보고 있어요.','혼자만의 조용한 시간도 필요해요.','지도를 보며 모르는 길을 찾아보고 싶어요.','노을이 예쁜 날엔 사진을 찍고 싶어요.','작은 목표부터 하나씩 이루고 싶어요.'],
 adult:['바쁜 날도 잠깐 쉬어 가면 좋더라고요.','작은 인사가 하루를 기분 좋게 만들어요.','천천히 둘러보는 것도 여행 같아요.','좋은 풍경은 오래 기억에 남아요.','동네에 정든 길이 하나씩 생기는 게 좋아요.','서로 배려하는 동네였으면 좋겠어요.','새로운 골목을 발견하는 재미가 있어요.','가끔은 시계 없이 걷고 싶어요.'],
 old:['서두르지 않아도 좋은 하루예요.','걷다가 만난 이웃과 인사하는 게 좋아요.','계절이 바뀌는 모습을 보는 재미가 있지요.','작은 웃음 하나가 큰 힘이 돼요.','마을의 옛 모습을 상상해 봐요.','차분하게 하루를 보내는 게 좋아요.']
 };
 const weather=()=>typeof WEATHER==='undefined'?{}:WEATHER;
 function weatherLines(){const W=weather(),h=hour(),m=today().m;
  if(W.snow)return ['눈이 내리네요. 발밑 조심하세요!','하얀 지붕을 보면 동화 같아요.','눈 오는 날은 따뜻한 곳에서 쉬고 싶어요.','눈송이를 천천히 바라봐요.'];
  if(W.rain)return ['비 소리도 가만히 들으면 좋네요.','미끄러운 길은 조심하세요.','비가 그치면 공기가 맑았으면 좋겠어요.','오늘은 따뜻한 차가 생각나요.'];
  if(h>=21||h<5)return ['조용한 밤이네요. 조심히 다니세요.','밤하늘을 천천히 올려다봐요.','하루를 마무리할 시간이에요.'];
  if(h>=18)return ['하루가 저물고 있네요.','저녁에는 불빛이 참 따뜻해 보여요.','오늘 하루도 수고하셨어요.'];
  if(h<10)return ['좋은 아침이에요!','아침 공기는 기분을 좋게 해요.','오늘은 어떤 일이 생길까요?'];
  return m<=2||m===12?['따뜻하게 입고 나왔나요?','겨울에도 가끔 햇살이 포근해요.']:m<=5?['봄에는 꽃을 찾아보고 싶어요.','봄바람이 기분을 좋게 하네요.']:m<=8?['한낮에는 시원한 그늘이 좋아요.','물을 잘 챙겨 마셔요.']:['가을에는 천천히 길을 걷고 싶어요.','가을 하늘을 오래 바라보고 싶어요.'];
 }
 function smallTalk(r,last='',more=null){if(r.age<3)return pick(cute);if(more&&Math.random()<.5){const M=more.filter(s=>s!==last);if(M.length)return pick(M);}const q=real(r),L=[...general[group(r)]];
  if(r.place){const p=r.place;if(/한옥|서원|역사|전통/.test(p))L.push('기와지붕의 곡선이 참 멋져요.','돌담을 따라 천천히 걷고 싶어요.','옛날 집의 이야기가 궁금해요.');
   if(/호민|공원|숲|산책|호수/.test(p))L.push('나무 사이로 걷는 기분이 좋아요.','물결을 가만히 보고 싶어요.','고요한 곳에서 잠깐 쉬어 가요.');
   if(/놀이터|학교|어린이/.test(p))L.push('친구와 같이 놀면 더 즐거워요.','안전하게 놀아야 오래 놀 수 있어요.');
   if(/기차|철도|역/.test(p))L.push('창밖 풍경이 궁금해요.','여행은 천천히 즐기고 싶어요.');
   if(/도청|시청|군청|광장/.test(p))L.push('광장은 이웃에게 인사하기 좋은 곳이에요.','이렇게 탁 트인 곳이 좋아요.');}
  L.push(...weatherLines());if(q&&q.why?.length)L.push(...q.why);if(interests[hobby(r)])L.push(...interests[hobby(r)]);
  const clean=L.filter(s=>s!==last);return pick(clean.length?clean:L);
 }
 function family(q){if(!q)return '가족 이야기는 다음에 천천히 할게요.';const household=q.home.people;if(!Array.isArray(household)||q.hh==null)return '가족 정보는 아직 정리 중이에요.';
  const fam=household.filter(x=>x.hh===q.hh&&x.id!==q.id);if(!fam.length)return '저는 혼자 살아요. 이웃과 인사하는 시간이 좋아요.';
  const sample=fam.slice(0,3).map(x=>x.name+'('+x.age+'세)').join(', ');return '저까지 '+(fam.length+1)+'명이 한집에 살아요. 함께 사는 식구는 '+sample+(fam.length>3?' 등이에요.':'예요.');}
 function job(r,q){if(!q){if(/^teacher@/.test(r.id))return '아이들과 함께하는 선생님이에요.';return '오늘은 이곳에서 시간을 보내고 있어요. 제 직장이나 학교를 따로 소개하기는 어려워요.';}
  if(q.work)return '저는 '+placeName(q.work)+'에서 일해요. 맡은 일은 '+ye(q.role||'직원')+'.';
  if(q.school)return placeName(q.school)+'에 다녀요. '+(q.kind==='baby'?'친구들과 노는 시간이 좋아요.':'배우는 게 하나씩 늘면 재미있어요.');
  if(q.kind==='work')return '지금은 일자리를 찾는 중이에요. 가까운 곳에 일터가 생기면 좋겠어요.';
  if(q.kind==='care')return '집에서 가족을 돌보며 지내요.';
  if(q.kind==='old')return '은퇴하고 여유롭게 지내요. '+hobby(q)+'도 좋아해요.';
  if(['elem','middle','high'].includes(q.kind))return '아직 다닐 학교가 없어요. 가까운 곳에 학교가 생기면 좋겠어요.';
  return '아직 어려요. 주변에 새로운 것들이 참 많아요!';}
 function schedule(r,q){if(!q)return r.place?'지금은 '+r.place+'에서 시간을 보내고 있어요.':'오늘은 천천히 이곳저곳 둘러보고 싶어요.';
  const m=((gameMin%1440)+1440)%1440,s=stateOf(q,m),L=q.trips||[];
  if(s.T)return going(s.T,q)+'.';
  const p=s.place,n=placeName(p),next=L.find(t=>t.t>m&&t.to!==p);
  const at=p===q.home?'지금은 집에서 쉬고 있어요.':n&&p===q.work?'지금은 '+n+'에서 일하는 중이에요.':n&&p===q.school?'지금은 '+n+(q.kind==='baby'?'에서 놀고 있어요.':'에서 공부하는 중이에요.'):n?'지금은 '+n+'에 와 있어요.':'잠깐 쉬고 있어요.';
  return next?at+' '+clock(next.t)+'쯤 '+plan(next,q)+'.':at;}
 // 시각은 사람 말처럼 (10분 단위) · 이동 이유는 문장으로
 const clock=t=>{const v=Math.round(t/10)*10,h=Math.floor(v/60)%24,mi=v%60;return (h<5?'새벽 ':h<12?'오전 ':h<18?'오후 ':'저녁 ')+((h+11)%12+1)+'시'+(mi===30?' 반':mi?' '+mi+'분':'');};
 const LOOP={'강아지 산책':'강아지랑 산책','식구와 산책':'식구랑 산책','저녁 산책':'저녁 산책'};
 // 가는 곳과 이유가 어울리지 않으면 (놀이터에 장 보러) 이유는 빼고 말함
 const SHOP=/^(conv|mart|hmart|market|bakery|bookShop|flowerShop|pharm|mall|department|farmshop|coop|heritage(Bread|Book|Clay|Dress))/,EAT1=/^(rest|cafe|bakery|conv|mall|market|department|hmart|hanokCafe|shoreCafe|candyShop|heritage(Food|Coffee|Tea|Bread))/,PLAY1=/^(play|park|pond|pool|tennis|jokgu|field|forest|amuse|mega|arcade|madang|picnic|camp|lake|shore|stadium|museum|hall|cinema|library)/;
 const why=t=>{const w=t.why||'',k=t.to&&t.to.k||'';return w==='장 보러'&&!SHOP.test(k)||w==='점심 먹으러'&&!EAT1.test(k)?PLAY1.test(k)?'놀러':'들르기':w==='볼일 보러'&&PLAY1.test(k)?'놀러':w;};
 function going(t,q){const w=why(t),n=placeName(t.to),to=n&&t.to!==q.home?ro(n)+' ':'';
  if(t.loop||t.to===q.home&&/산책|한 바퀴/.test(w))return w==='동네 한 바퀴'?'동네를 한 바퀴 도는 중이에요':(LOOP[w]||'산책')+'하는 중이에요';
  if(w==='집으로'||t.to===q.home)return w==='퇴근'?'일 마치고 집에 가는 길이에요':w==='하교'?'학교 마치고 집에 가는 길이에요':'집에 가는 길이에요';
  if(w==='버스 타러')return '버스 타러 정류장에 가는 길이에요';if(w==='출근'||w==='일터로')return (n?ro(n)+' ':'')+'일하러 가는 길이에요';if(w==='등교')return '학교 가는 길이에요';if(w==='어린이집 가기')return (n||'어린이집')+'에 가는 길이에요';if(w==='산책')return to+'산책하러 가는 길이에요';if(/러$/.test(w))return to+w+' 가는 길이에요';
  return n?n+'에 가는 길이에요':'어디 좀 가는 길이에요';}
 function plan(t,q){const w=why(t),n=placeName(t.to);if(t.to===q.home&&!/산책|바퀴/.test(w))return w==='퇴근'?'일을 마치고 집에 가요':'집에 가요';if(w==='버스 타러')return '버스를 타러 가요';if(w==='출근'||w==='일터로')return '일하러 가요';if(w==='동네 한 바퀴')return '동네를 한 바퀴 돌 거예요';if(t.loop||t.to===q.home)return (LOOP[w]||'산책')+'을 할 거예요';if(/러$/.test(w)&&n)return ro(n)+' '+w+' 갈 거예요';if(w==='산책'&&n)return ro(n)+' 산책하러 갈 거예요';return n?n+'에 갈 거예요':'잠깐 나갈 거예요';}
 function intent(t){const s=t.replace(/\s+/g,'');
  if(/가는길|길안내|찾아줘|찾아주세요/.test(s))return null;
  if(/좋아(해|하세|하니|하나|하는편)/.test(s)&&!/뭐|무엇|뭘/.test(s))return 'like';
  if(/건물|빌딩|상점|가게|센터|병원|공원|호수|호민지|천년숲|도청|시청|군청|한옥마을|도서관|은행|마트|빵집|카페|놀이터/.test(s)&&/어디|주소|찾아|이름/.test(s))return null;
  if(/우리집/.test(s)||/^(안녕|반가워|하이|hello)[!?.~요]*$/i.test(s))return null;
  if(/(밥|아침|점심|저녁|간식|뭐|뭘)(은|을|도)?먹었|먹었어|배고/.test(s))return 'eat';
  if(/몇살/.test(s)||/(^|[\s은는네])나이(가|는|를|좀|몇|어떻|[?？]|$|\s)|연세/.test(t))return 'age';
  if(/이름(이|은)?(뭐|무엇|알려|어떻)|성함|누구(세요|야|니|예요|시)|자기소개|네이름|당신이름|^이름[?？]?$/.test(s))return 'intro';
  if(/가족|식구|부모님|형제|자매|동생|언니|누나|오빠|엄마|아빠|혼자살|누구랑살|아이(가|는)?몇|자녀|아들|따님|딸(이|은|있)/.test(s))return 'family';
  if(/(너|네|당신|주민)?(집|댁)(은|이|주소|이어디|어디|위치)|어디(에)?(살아|사세요|살아요)|사는곳|어디서살|어디사|^집주소/.test(s))return 'home';
  if(/학교/.test(s)&&/있/.test(s))return null;
  if(/어디(서)?일|어디(에)?다녀(요|\?|$)|직업|직장|무슨일|일자리|학교.*다녀|어느학교|학교는어디|출근어디/.test(s))return 'job';
  if(/취미|무엇을좋아|뭐좋아|뭘좋아|좋아하는|잘하는|쉬는날/.test(s))return 'hobby';
  if(/고마|감사|수고했|수고많/.test(s))return 'thanks';
  if(/날씨|비(가)?(오|와|많이)|눈(이)?(오|와|내)|계절|추워|춥|더워|덥|바람(이)?(많이|세|시원|차|불)/.test(s))return 'weather';
  if(/소원|바람(이|은)|바라는|필요한|원하는|있으면좋|희망/.test(s))return 'wish';
  if(/기분|행복|만족|어떻게지내|잘지내|불편|걱정/.test(s))return 'mood';
  if(/뭐해|뭐하|무엇을해|어디(로)?가(세요|시나|시는|요|니|는|나)?(중|길)?(이야|이에요|예요)?[?？!]*$|일과|일정|오늘뭐|지금하는/.test(s))return 'schedule';
  if(/사랑해|예쁘|예뻐|멋지|멋있|귀여|귀엽|최고|잘했|대단/.test(s))return 'nice';
  if(/친구|우리사이|친해|기억해/.test(s))return 'friend';
  if(/잘가|안녕히|다음에봐|또봐|잘자/.test(s))return 'bye';
  return null;
 }
 const cute=['까르르!','헤헤, 안녕!','빠이빠이!','같이 놀자아!','멍멍이다!','우와아!'];
 function reply(r,k,h={}){const q=real(r),n=r.name||'이웃',f=h.n||0;
  if(r.age<3&&/^(chat|hobby|mood|wish|life|schedule|friend|like|eat|weather)$/.test(k))return pick(cute);
  switch(k){
   case 'like':return pick(['네, 저도 좋아해요!','좋아하지요! 다음에 같이 해요.','저도 좋아해요. '+hobby(r)+'만큼이나요!']);
   case 'eat':{const h2=hour();return h2<10?pick(['아침 든든하게 먹었어요!','아침은 간단히 먹었어요.']):h2<14?pick(['점심 맛있게 먹었어요. 드셨어요?','이제 점심 먹을 시간이네요!']):h2<18?pick(['간식 생각이 나네요.','저녁에는 뭘 먹을까 고민 중이에요.']):pick(['저녁 맛있게 먹었어요. 드셨어요?','따뜻한 국이 생각나는 저녁이에요.']);}
   case 'nice':return pick(['고마워요! 오늘 기분 최고예요.','헤헤, 쑥스럽네요. 고마워요!','그 말 들으니 힘이 나요!']);
   case 'age':return '저는 '+r.age+'세예요.';
   case 'intro':return '제 이름은 '+n+'이고 '+r.age+'세예요. '+type(r)+' 편이고 '+hobby(r)+'에 관심이 있어요.'+(q?' '+job(r,q):'');
   case 'family':return family(q);
   case 'home':{const a=q&&addr(q.home);return a?'제 집 주소는 '+a+'예요.':q?'집은 있지만 주소가 아직 등록되지 않았어요.':'저는 이곳을 들른 주민이라 집 주소는 따로 알려 드리기 어려워요.';}
   case 'job':return job(r,q);
   case 'hobby':return '저는 '+hobby(r)+'에 관심이 있어요. '+pick(interests[hobby(r)]||['틈이 나면 조금씩 해 보고 싶어요.','그 이야기를 나누면 즐거워요.','시간이 날 때 천천히 즐기고 싶어요.']);
   case 'mood':{if(!q||!Number.isFinite(q.mood))return pick(['이렇게 인사하니 기분이 좋네요.','잠깐 쉬고 있어요.','천천히 좋은 하루를 보내고 싶어요.']);
    // 기분과 까닭이 어긋나지 않게 : 좋은 까닭과 아쉬운 까닭을 나눠서 말함
    const w=q.why||[],bad=w.filter(x=>/멀어|찾고|없어요|못 자|있으면/.test(x)),good=w.filter(x=>!bad.includes(x)),G=good.length?' '+pick(good)+'.':'',D=bad.length?pick(bad):'';return q.mood>=65?'요즘 기분이 좋아요.'+G:q.mood>=50?'그럭저럭 잘 지내요.'+(D?' 그런데 '+D+'.':G):'조금 아쉬운 점이 있어요.'+(D?' '+D+'.':' 그래도 힘내 볼게요.');}
   case 'wish':{const W=(q?.wants||[]).slice(0,2).map(x=>x.replace(/^[^가-힣]+/,'').replace('·','이나 '));return W.length?'우리 동네에 '+ga(W.length>1?rang(W[0])+' '+W[1]:W[0])+' 있으면 좋겠어요.':q?'큰 바람은 없어요. 지금처럼 이웃과 잘 지내고 싶어요.':'서로 인사하고 배려하는 마을이면 좋겠어요.';}
   case 'weather':return pick(weatherLines());
   case 'schedule':return schedule(r,q);
   case 'thanks':return pick(['제가 더 고마워요!','따뜻한 말 고마워요.','덕분에 기분이 좋아졌어요.','별말씀을요. 좋은 하루 보내세요.']);
   case 'friend':return f>=6?'우리는 이야기를 여러 번 나눴네요. 만나면 반가운 이웃이에요!':f>=2?'조금씩 서로 알아 가고 있어요. 반가워요!':'이제 서로 알아 가면 좋겠어요.';
   case 'bye':return pick(['다음에 또 이야기해요!','조심히 가세요.','오늘도 좋은 하루 보내세요.','또 만나면 인사해요.']);
   case 'life':return job(r,q)+' '+schedule(r,q);
   default:return smallTalk(r,h.lines?.at(-1));
  }
 }
 const pairs={
 children:[
 ['저기 구름 봤어?','솜사탕 같아!','우리 다른 모양도 찾아보자!'],
 ['뭘 그려 볼까?','우리 동네를 그려 보자!','좋아, 색깔도 넣자!'],
 ['오늘 뭘 하고 놀까?','같이 걸으면서 생각하자!','좋아!'],
 ['너는 어떤 동물이 좋아?','나는 작은 새가 좋아.','나는 강아지가 좋아!'],
 ['새로운 길도 가 보고 싶어.','어른이랑 같이 가자.','응, 안전하게 가자!'],
 ['내가 재미있는 얘기 해 줄까?','응! 듣고 싶어.','그럼 잘 들어 봐!']],
 mixed:[
 ['안녕하세요!','그래, 반가워!','좋은 하루 보내세요!'],
 ['오늘은 뭐 하고 싶니?','재미있는 걸 찾아보고 싶어요!','차 조심하고 다녀!'],
 ['이웃끼리 인사하니 좋네요.','맞아요! 저도 좋아요.','다음에 또 인사해요.'],
 ['길은 천천히 건너야 해.','네, 잘 살펴볼게요!','그래, 조심해.']],
 adult:[
 ['잠깐 쉬어 가시겠어요?','좋아요. 서두를 필요 없죠.','오늘은 여유롭게 지내요.'],
 ['요즘 어떻게 지내세요?','하루하루 즐겁게 지내려고요.','그게 제일 좋죠.'],
 ['새로운 길을 찾아볼까요?','천천히 걸어 보면 좋겠네요.','같이 둘러봐요.'],
 ['요즘 무슨 취미 하세요?','좋아하는 걸 조금씩 해 보려고요.','저도 찾아봐야겠어요.'],
 ['이렇게 인사할 수 있어 좋네요.','그러게요. 반가워요.','다음에 또 만나요.'],
 ['가끔은 쉬는 날도 필요해요.','맞아요, 건강이 먼저죠.','여유롭게 보내세요.'],
 ['주소를 알면 집 찾기 쉽죠.','네, 도로명과 번호를 보면 돼요.','처음 오는 사람도 편하겠어요.'],
 ['저녁에 하늘을 보셨나요?','오늘은 한번 바라봐야겠어요.','잠깐 쉬는 시간도 좋죠.']]
 };
 function pair(a,b){const qa=real(a),qb=real(b),ac=a.age<13,bc=b.age<13,L=[...pairs[ac&&bc?'children':ac!==bc?'mixed':'adult']];
  if(qa&&qb&&qa.home===qb.home&&qa.hh===qb.hh)L.push(['나중에 집에서 봐요.','네, 조심히 다녀요.','이따 또 봐요!']);
  if(!ac&&!bc&&qa&&qb&&qa.work&&qa.work===qb.work)L.push(['오늘도 수고 많으세요.','고마워요, 같이 힘내요.','일터에서 또 봐요.']);
  if(ac&&bc&&qa?.school&&qa.school===qb?.school)L.push(['학교에서 또 만나자!','응! 쉬는 시간에 놀자.','좋아, 내일 봐!']);
  if(!ac&&!bc&&qa?.wants?.length&&qb?.wants?.includes(qa.wants[0]))L.push([ga(qa.wants[0].replace(/^[^가-힣]+/,''))+' 있으면 좋겠어요.','저도 같은 생각이에요.','조금씩 좋아지겠죠.']);
  if(a.place&&b.place&&a.place===b.place){if(/한옥|전통|서원|역사/.test(a.place))L.push(['기와 지붕이 멋지네요.','옛날 이야기가 궁금해요.','돌담길도 둘러봐요.']);
   if(/호민|공원|숲|호수/.test(a.place))L.push(['여기서 천천히 걸어요.','네, 풍경을 보고 싶어요.','잠깐 쉬어 가도 좋겠어요.']);
   if(/역|기차|철도/.test(a.place))L.push(['창가 풍경이 보고 싶네요.','저도 여행이 좋아요.','즐거운 여행 되세요.']);}
  const W=weather();if(W.snow)L.push(['눈이 내려요!','길이 미끄러울 수 있어요.','같이 조심해서 가요.']);else if(W.rain)L.push(['비가 오네요.','발밑을 조심해요.','따뜻하게 지내세요.']);
  return pick(L);
 }
 return {intent,reply,smallTalk,pair,hobby,real};
})();

// GROW 2.7.3 · 주민 교감. 로컬 규칙 대화, 실제 주소, 인스턴스 재사용, 저장 분리.
const growSocial273=(()=>{
 const T=THREE,KEY='grow_social273_demo',names=['하늘','서윤','도윤','하린','시우','지우','다온','가온','윤슬','하람','수아','민준','유진','은우','나래','새봄'],surnames=['김','이','박','최','정','한','임','윤','강','소'];
 const people=new Map(),visible=new Map(),M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3(),UP=new T.Vector3(0,1,0),project=new T.Vector3();
 const state={score:0,history:{},earned:{},request:null};let panel,heart,fill,percent,log,actions,input,title,detail,walkBar,travelBtn,pin,bubbles=[],selected=null,marker=null,comp=null,nowFrame=0,nextBubble=0,activeTalk=[],wave=new Map(),nextTick=0,lastTravel=null,tripTime=0,saveTimer=0,restoring=false;
 const mk=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
 function btn(parent,text,fn,cls){const b=mk('button',text,cls);b.type='button';b.onclick=fn;parent.append(b);return b;}
 function hash(s){return hashStr(String(s))>>>0;}
 function identity(base,id,place){let r=people.get(id);if(!r){r={...base,id,place,name:surnames[hash(id)%surnames.length]+names[hash(id+'name')%names.length]};people.set(id,r);}return r;}
 function name(r){return r.name||surnames[hash(r.id)%surnames.length]+names[hash(r.id+'name')%names.length];}
 function personality(r){return ['다정한','차분한','활발한','수줍은'][hash(r.id+'p')%4];}
 function address(o){if(!o||!o.g)return '';const a=addressOf(o);return a?a.name+' '+a.no:'';}
 function profile(r){if(r.home)return name(r)+' · '+r.age+'세 · '+personality(r)+' · '+(address(r.home)||'주소 미등록');return name(r)+' · '+r.age+'세 · '+personality(r)+(r.place?' · '+r.place:'');}
 const day=()=>Math.floor(gameMin/1440);
 function record(r){let h=state.history[r.id];if(!h){if(Object.keys(state.history).length>=400){const k=Object.keys(state.history).sort((a,b)=>state.history[a].at-state.history[b].at)[0];delete state.history[k];}h=state.history[r.id]={n:0,at:Date.now(),lines:[]};}return h;}
 function serialize(){return {score:state.score,history:state.history,earned:state.earned,request:state.request};}
 function restore(s){if(!s||typeof s!=='object')return;state.score=Math.max(state.score,Math.min(100,Math.max(0,Math.floor(Number(s.score)||0))));state.history=s.history&&typeof s.history==='object'?s.history:{};state.earned=s.earned&&typeof s.earned==='object'?s.earned:{};state.request=s.request||null;updateHeart();}
 function persist(){updateHeart();if(DEMO){try{localStorage.setItem(KEY,JSON.stringify(serialize()));}catch(e){}}else{clearTimeout(saveTimer);saveTimer=setTimeout(()=>save(),900);}}
 function earn(kind,id,n){const key=kind+'|'+id; if(state.earned[key]===day()||state.score>=100)return 0;state.earned[key]=day();const inc=Math.min(n,100-state.score);state.score+=inc; // only positive, never decay
  if(Object.keys(state.earned).length>500){for(const k of Object.keys(state.earned))if(state.earned[k]<day()-1)delete state.earned[k];}
  persist();toast('주민 교감 +'+inc+'% ♥');return inc;}
 function updateHeart(){if(!percent)return;percent.textContent=state.score+'%';fill.setAttribute('height',String(26*state.score/100));fill.setAttribute('y',String(28-26*state.score/100));heart.title='주민 교감도 '+state.score+'% · 감소하지 않아요';}
 function init(){if(DEMO)try{restore(JSON.parse(localStorage.getItem(KEY)||'null'));}catch(e){};addEventListener('pagehide',()=>{if(!DEMO&&saveTimer){clearTimeout(saveTimer);save();}});}
 function yAt(x,z){const c=roads.get(key(...cellOf(x,z)));const water=growWaterfront267.walkHeight(x,z),gov=Math.max(growCity268.surface(x,z),growHeritage274.height(x,z));{const o=occ.get(key(...cellOf(x,z)));if(o&&B[o.k].big2){const q=typeof MINI300!=='undefined'&&MINI300&&MINI300.lot(o,x,z);if(q&&q.in)return q.y;}const st=typeof MINI300!=='undefined'&&MINI300?MINI300.stair(x,z):null;if(st!=null)return Math.max(st,surfY(x,z));}if(c?.tn){const h=RD.foot(x,z),g=groundAt(x,z);return PLAY.on&&hero&&Math.abs(h-hero.position.y)<Math.abs(g-hero.position.y)?h:g;}let y=Math.max(surfY(x,z),Number.isFinite(water)?water+.02:-Infinity,gov);const o=occ.get(key(...cellOf(x,z)));if(o&&o.k==='millenniumForest'&&typeof GREEN520!=='undefined'&&GREEN520){const f=GREEN520.forestY(o,x,z);if(f!=null)return Math.max(y,f);}if(o&&o.k==='flyLand')y=Math.max(y,o.g.position.y+o.m.position.y+.19);if(o&&['millenniumForest','hanokSquare','picnicLawn','play','park'].includes(o.k))y=Math.max(y,o.g.position.y+o.m.position.y+.26);return y;}
 function safe(x,z){if(Math.abs(x)>HX-2||Math.abs(z)>HZ-2)return false;if(typeof DOKDO!=='undefined'&&DOKDO.at(x,z))return DOKDO.walk(x,z);const c=roads.get(key(...cellOf(x,z)));if(PLAY.on&&hero&&!RD.canStep(hero.position,x,z))return false;if(isWater(x,z)&&!c?.br&&!Number.isFinite(growWaterfront267.walkHeight(x,z)))return false;const o=occ.get(key(...cellOf(x,z)));if(o&&B[o.k].big2){const q=typeof MINI300!=='undefined'&&MINI300&&MINI300.lot(o,x,z);return!q||!q.hit;}if(o&&o.k==='flyLand'&&!c){const r=-o.rot*Math.PI/2,dx=x-o.g.position.x,dz=z-o.g.position.z,u=dx*Math.cos(r)-dz*Math.sin(r),v=dx*Math.sin(r)+dz*Math.cos(r);return !(Math.abs(u)>2.7&&Math.abs(v)>3.3);}return !o||!!c||['heritageWalk','flyLand','millenniumForest','hanokSquare','picnicLawn','play','park'].includes(o.k);}
 function frameStart(now){nowFrame=now;visible.clear();}
 function pose(r,sw,mat,manual=false){if(!r?.id)return {mat,sw};if(comp&&r.id===comp.r.id&&!manual)return null;const e=mat.elements;let x=e[12],y=e[13],z=e[14],sc=Math.hypot(e[0],e[1],e[2]),heading=Math.atan2(e[8],e[10]);const seated=sw>2&&sw<3.5,w=wave.get(r.id);
  if(w&&!manual&&!seated&&w.hold){const h=w.hold,elapsed=nowFrame-w.until;if(elapsed<1400){let f=elapsed<=0?0:Math.min(1,elapsed/1400);f=f*f*(3-2*f);const nx=h.x+(x-h.x)*f,nz=h.z+(z-h.z)*f;if(Math.hypot(x-h.x,z-h.z)<9&&safe(nx,nz)){x=nx;z=nz;y=h.y+(y-h.y)*f;const pos=w.face||hero?.position;const cu=w.from?(nowFrame-w.t0)/w.tr:1;if(cu<1){x=w.from.x+(h.x-w.from.x)*cu;z=w.from.z+(h.z-w.from.z)*cu;y=w.from.y+(h.y-w.from.y)*cu+Math.abs(Math.sin(nowFrame*.013))*.07;}if(pos&&elapsed<0)heading=Math.atan2(pos.x-x,pos.z-z);sw=cu<1?Math.sin(nowFrame*.013)*.85:elapsed<0?(w.mode==='wave'?4+Math.sin(nowFrame*.011)*.52:0):sw*f;Q.setFromAxisAngle(UP,heading);M.compose(V.set(x,y,z),Q,S.setScalar(sc));mat=M;}}}
  if(Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z)<110)visible.set(r.id,{r,x,y,z,sc,seated,heading});return {mat,sw};}
 function drawCompanion(poseFn){if(!comp)return;Q.setFromAxisAngle(UP,comp.heading);M.compose(V.set(comp.x,comp.y,comp.z),Q,S.setScalar(comp.sc*LANES.k(comp.x,comp.z)));poseFn(comp.r,comp.stride,M,true);}
 const projectAt=(x,y,z)=>{project.set(x,y,z).project(camera);if(project.z< -1||project.z>1||Math.abs(project.x)>.95||Math.abs(project.y)>.88)return null;return {x:(project.x+1)*innerWidth/2,y:(1-project.y)*innerHeight/2};};
 function hit(x,y){let best=null,d=22;for(const q of visible.values()){const p=projectAt(q.x,q.y+q.sc*(q.seated?1.1:1.32),q.z);if(!p)continue;const r=Math.hypot(p.x-x,p.y-y);if(r<d){d=r;best=q;}}return best;}
 function waveAt(r,phrase='안녕하세요! 👋',mode='wave',face=null,come=null){if(!r)return;const q=visible.get(r.id),old=wave.get(r.id),w={until:nowFrame+3200,mode,face:face?{x:face.x,z:face.z}:null,hold:old?.until>nowFrame?old.hold:q?{x:q.x,y:q.y,z:q.z}:null};if(come&&q&&!(old?.until>nowFrame)){const dx=q.x-come.x,dz=q.z-come.z,d=Math.hypot(dx,dz)||1,ex=come.x+dx/d*1.15,ez=come.z+dz/d*1.15;let ok=true;for(let i=1;i<=6;i++)if(!safe(q.x+(ex-q.x)*i/6,q.z+(ez-q.z)*i/6)){ok=false;break;}if(ok){w.from={x:q.x,y:q.y,z:q.z};w.hold={x:ex,y:yAt(ex,ez),z:ez};w.t0=nowFrame;w.tr=(d-1.15)*330+1;w.until+=w.tr;}}wave.set(r.id,w);activeTalk=activeTalk.filter(a=>a.id!==r.id);activeTalk.unshift({id:r.id,text:phrase,end:w.until});activeTalk=activeTalk.slice(0,3);}
 const dialogue={
 heritage:[['기와 지붕이 참 예쁘지요?','골목마다 이야기가 숨어 있는 것 같아요.','한옥 찻집에서 차 한 잔 어때요?','돌담길이 참 정겹네요.','서원에서 옛 이야기를 듣고 싶어요.','오늘은 한복을 입고 사진을 찍을까요?','공방에 예쁜 그릇이 있더라고요.','빵 냄새가 정말 좋네요.','저녁이면 처마 밑에 불이 켜져요.','다음에는 가족과 함께 올래요.'],['좋아요, 천천히 걸어요.','저도 그렇게 생각해요.','구경하고 싶네요!','오늘 사진 많이 찍어야겠어요.','좋은 추억이 되겠어요.']],
 park:[['나무 사이로 바람이 불어요.','새소리 들어 보셨어요?','한 바퀴 더 걸을까요?','벤치에서 잠깐 쉴까요?','호숫가가 정말 예뻐요.','저녁 산책도 참 좋아요.','오늘 하늘이 맑네요.','보트 타는 사람들 좀 봐요!','꽃이 많이 피었네요.','천천히 걷는 게 좋더라고요.'],['기분이 참 좋아요.','네, 같이 가요.','여기서 조금 쉬어요.','다음에 또 와요.','바람이 시원하네요.']],
 play:[['우리 그네 타자!','이번엔 내가 술래야!','미끄럼틀 같이 타자!','학교 끝나고 또 만나!','저기 새가 날아가!','우와! 재밌다!','손잡고 같이 가자!','오늘 간식 뭐 먹었어?'],['좋아!','하하하!','나도 할래!','같이 놀자!','조심해서 가!']],
 plaza:[['오늘 광장이 참 여유롭네요.','분수가 예쁘게 나와요.','점심 먹고 산책 중이에요.',HN+' 앞에서 잠깐 쉬어요.','오늘은 어디 다녀오셨어요?','다음에 '+WN+' 같이 가요.','도시가 점점 예뻐져요.','요즘 산책하기 좋아요.'],['네, 반가워요.','좋은 생각이에요.','천천히 가요.','저도 좋아하는 곳이에요.','좋은 하루 보내세요.']],
 rail:[['오늘 기차 여행 가요.','창밖 풍경이 멋지겠어요.','기차 타고 쉬는 게 좋아요.','역 앞에서 만나요.','다음 역에서 내려요.','여행 가는 날은 설레요.'],['즐거운 여행 되세요!','창가 자리도 좋겠네요.','조심히 다녀오세요.','좋아요!']],
 street:[['오늘 장 보러 가요.','빵집에서 좋은 냄새가 나요.','친구 만나러 가는 길이에요.','이 동네가 참 아늑해요.','저녁에 산책할까요?','날씨가 좋네요.','가게 구경하고 있어요.','오늘도 힘내요!','집에 꽃을 좀 심으려고요.','새로 생긴 가게 가 보셨어요?','이따 커피 한 잔 할까요?','퇴근하고 천천히 걷는 중이에요.'],['좋은 하루 보내요.','그럼요!','저도 가 보고 싶어요.','네, 다음에 또 봐요.','참 좋은 동네죠.','좋은 생각이에요.']]
 };
 function theme(r){const p=r.place||'';return /역사문화|한옥|서원/.test(p)?'heritage':/놀이터|학교|어린이/.test(p)||r.age<13?'play':/호민|공원|숲|산책로/.test(p)?'park':/도청|시청|군청/.test(p)?'plaza':/기차|철도|역/.test(p)?'rail':'street';}
 const choice=a=>a[Math.floor(Math.random()*a.length)];
 function chatLine(r){return GROWResidentLife.smallTalk(r,state.history[r.id]?.lines?.at(-1),dialogue[theme(r)][0]);}
 function line(text,who='resident'){const d=mk('div',text,'gs-line '+who);log.append(d);log.scrollTop=log.scrollHeight;}
 function say(text){if(!selected)return;line(text);const h=record(selected);h.lines.push(text.slice(0,160));h.lines=h.lines.slice(-5);h.at=Date.now();waveAt(selected,text.length>28?text.slice(0,26)+'…':text,/반가|안녕/.test(text)?'wave':'chat');persist();}
 function sayPlayer(text){line(text,'player');const h=record(selected);h.n++;h.at=Date.now();}
 const greetings=['반가워요! 오늘도 좋은 하루 보내세요.','만나서 반가워요. 같이 마을 구경할까요?','안녕하세요! 여긴 참 살기 좋아요.','어머, 반가워요! 천천히 쉬어 가세요.'];
 function respond(kind,text){if(!selected)return;const r=GROWResidentLife.real(selected)||selected,h=record(r);selected=r;
  if(kind==='greet'){sayPlayer(text||'안녕하세요!');earn('greet',r.id,1);say(h.n>1?'또 만나니 반가워요! 😊':greetings[hash(r.id)%greetings.length]);return;}
  if(kind==='chat'){sayPlayer(text||'오늘은 어때요?');earn('chat',r.id,2);say(chatLine(r));return;}
  if(['intro','life','family','hobby','job','home','mood','wish','schedule','age','weather','thanks','friend','bye','like','eat','nice'].includes(kind)){
   const labels={intro:'자기소개 해 주세요.',life:'평소에는 어떻게 지내요?',family:'가족 이야기를 들려주세요.',hobby:'취미가 뭐예요?',job:'어떤 일을 하세요?',home:'어디에 사세요?',mood:'기분이 어때요?',wish:'바라는 점이 있나요?',schedule:'지금 어디 가세요?'};
   sayPlayer(text||labels[kind]||'이야기해 주세요.');earn('chat',r.id,2);say(GROWResidentLife.reply(r,kind,h));return;}
  if(kind==='directions'){sayPlayer(text||'길 좀 알려주세요.');directions(text||'');return;}
  if(kind==='walk'){sayPlayer('같이 산책할까요?');startWalk(r);return;}
  if(kind==='request'){sayPlayer('도와드릴 일이 있나요?');request(r);return;}
  if(kind==='free'){const t=text.trim().slice(0,100);if(!t)return;const intent=GROWResidentLife.intent(t);if(intent)return respond(intent,t);if(/안녕|반가|하이|hello/i.test(t))return respond('greet',t);if(/산책|같이 걸|동행/.test(t))return respond('walk');if(/부탁|도와|도움/.test(t))return respond('request');if(/어디|가는 길|찾아|주소|도청|시청|군청|소씨빌딩|호민지|천년숲|역|한옥마을/.test(t))return respond('directions',t);
   sayPlayer(t);earn('chat',r.id,2);say(chatLine(r));}
 }
 function setMarker(label,p,o){marker={label,p:{x:p.x,y:p.y??yAt(p.x,p.z),z:p.z},o};pin.hidden=false;pin.textContent='📍 '+label;pin.onclick=()=>focusMarker();}
 function focusMarker(){if(!marker)return;if(grow270.active()||PLAY.on){toast('여행이나 주민 모드를 마치고 지도를 확인할 수 있어요');return;}lookAtPos(marker.p.x,marker.p.y+1,marker.p.z);if(marker.o)showInfo(marker.o);}
 function directions(text){let q=text.replace(/(어디에? ?있어요[?？]?|어디[야요]?|가는 길|찾아 ?줘|알려 ?줘|알려 ?주세요|주소|좀|[?？!])/g,'').trim();q=q.replace(/[은는이가을를]$/,'').trim();const special=growCity268.targets().filter(t=>q&&(q.includes(t[0])||t[0].includes(q)||q.includes(GP.o)&&t[0]===HN+' 광장'));
  if(!q||q==='길'){say('어느 곳으로 가시나요? '+HN+', 소씨빌딩, 천년숲처럼 이름을 적어 주세요.');return;}
  let found=grow270.search(q);if(!found.length&&q.includes('소씨'))found=grow270.search('소씨빌딩');
  if(found.length){say(found.length===1?'네! '+grow270.name(found[0])+'은 '+(address(found[0])||'주소가 아직 없는 곳')+'이에요.':'같은 이름의 장소가 있어요. 가고 싶은 곳을 골라 주세요.');for(const o of found.slice(0,6))btn(log,'📍 '+grow270.name(o)+' · '+(address(o)||'주소 미등록'),()=>{setMarker(grow270.name(o)+' '+address(o),o.g.position,o);focusMarker();});log.scrollTop=log.scrollHeight;return;}
  if(special.length){say('여기예요! '+special[0][0]+' 위치를 지도에 표시해 드릴게요.');for(const t of special.slice(0,5))btn(log,'📍 '+t[0],()=>{setMarker(t[0],t[1]);focusMarker();});log.scrollTop=log.scrollHeight;return;}
  say('그 이름은 찾지 못했어요. 정확한 건물 이름이나 도로명을 알려 주세요.');}
 function request(r){if(state.request&&!state.request.done){say('이미 부탁을 하나 받고 있어요. 천천히 해도 괜찮아요.');btn(log,'부탁 내려놓기',()=>{state.request=null;persist();say('괜찮아요! 편하게 즐겨요.');});return;}if(state.earned['request|'+r.id]===day()){say('오늘은 충분히 도와주셨어요. 고마워요!');return;}
  say('시간이 괜찮다면 저랑 잠깐 걸어 주실래요? 꼭 할 필요는 없어요.');btn(log,'부탁 수락 · 함께 15m 걷기',()=>{state.request={id:r.id,done:false};persist();startWalk(r);});}
 function open(r){if(!r?.id)return;closeInfo();selected=r;panel.hidden=false;title.textContent=name(r)+' 님';detail.textContent=profile(r);log.replaceChildren();actions.replaceChildren();const h=record(r);line(h.n?'다시 만나 반가워요! '+(h.lines.at(-1)?'지난번에도 이야기했죠.':''):'안녕하세요! 무엇을 이야기할까요?');const ab=typeof VILLAGE405!=='undefined'&&VILLAGE405.said(r);if(ab)line(ab);else if(h.lines.length)line('지난 이야기: '+h.lines.at(-1),'memory');
  for(const [label,k] of [['👋 인사하기','greet'],['💬 이야기하기','chat'],['👤 자기소개','intro'],['🏠 가족','family'],['🗓 일상','life'],['🌿 취미','hobby'],['🚶 같이 산책','walk'],['📍 길 물어보기','directions'],['♡ 작은 부탁','request']])btn(actions,label,()=>respond(k));
  if(comp?.r.id===r.id)btn(actions,'산책 마치기',()=>stopWalk());waveAt(r);}
 function openNearest(){const q=nearest();if(q)open(q.r);else toast('가까운 곳에 보이는 주민이 없어요. 주민 쪽으로 다가가 보세요.');}
 function nearest(){const p=grow270.stats().boat||hero?.position||controls.target;let best=null,d=Infinity;for(const q of visible.values()){if(!projectAt(q.x,q.y+q.sc,q.z))continue;const dd=Math.hypot(q.x-p.x,q.z-p.z);if(dd<d){d=dd;best=q;}}return best;}
 let baseEnd;
 function startWalk(r){if(comp){if(comp.r.id===r.id){say('지금 같이 걷고 있어요. '+TOUCH.t('방향키','조이스틱')+'로 움직여 보세요!');return;}stopWalk();}if(grow270.active()||PLAY.car&&PLAY.on){say('여행이나 운전을 마친 뒤에 같이 걸어요.');return;}const q=visible.get(r.id);if(!hero||!q||q.seated||r.place?.includes('학교')||r.place?.includes('기차')||r.place?.includes('놀이터')){say('지금은 산책할 수 없어요. 걸어 다니는 주민에게 말을 걸어 보세요.');return;}
  const offsets=[[.9,0],[-.9,0],[0,.9],[0,-.9],[1.4,1.4],[-1.4,-1.4]];let spawn=offsets.map(([x,z])=>({x:q.x+x,z:q.z+z})).find(p=>safe(p.x,p.z));if(!spawn){say('여기는 같이 걷기 어려워요. 조금 넓은 곳에서 만나요.');return;}
  const owned=!PLAY.on,old={off:camera.position.clone().sub(hero.position),target:controls.target.clone().sub(hero.position),follow,scale:hero.scale.clone()};
  if(owned){hero.position.set(spawn.x,yAt(spawn.x,spawn.z),spawn.z);hero.rotation.y=q.heading;playStart('walk');}else{const delta=new T.Vector3(spawn.x-hero.position.x,yAt(spawn.x,spawn.z)-hero.position.y,spawn.z-hero.position.z);hero.position.add(delta);camera.position.add(delta);controls.target.add(delta);PLAY.last.copy(hero.position);}
  if(!PLAY.on){say('산책을 시작하지 못했어요.');return;}
  hero.position.y=yAt(hero.position.x,hero.position.z);PLAY.last.copy(hero.position);comp={r,owned,old,x:q.x,y:q.y,z:q.z,sc:q.sc/LANES.k(q.x,q.z),heading:q.heading,stride:0,dist:0,lastX:hero.position.x,lastZ:hero.position.z,t:0};walkBar.hidden=false;panel.hidden=true;toast(name(r)+' 님과 산책해요 · '+TOUCH.t('방향키/WASD','조이스틱')+' · 언제든 마치기');}
 function stopWalk(fromEnd=false){if(!comp)return;const c=comp;comp=null;walkBar.hidden=true;if(c.owned&&PLAY.on){baseEnd();hero.scale.copy(c.old.scale);const h=hero.position;controls.target.copy(h).add(c.old.target);camera.position.copy(h).add(c.old.off);follow=c.old.follow;bFollow.classList.toggle('on',follow);controls.update();}else if(fromEnd&&PLAY.on)baseEnd();
  if(c.dist>=15)earn('walk',c.r.id,5);toast(name(c.r)+' 님과 산책을 마쳤어요');}
 function walkTick(dt){if(!comp)return;if(!PLAY.on||grow270.active()){stopWalk();return;}const c=comp,p=hero.position,dx=p.x-c.lastX,dz=p.z-c.lastZ,step=Math.hypot(dx,dz);c.lastX=p.x;c.lastZ=p.z;if(step>.006&&step<2&&Math.hypot(p.x-c.x,p.z-c.z)<3)c.dist+=step;
  const h=PLAY.h,tx=p.x-Math.cos(h)*.85-Math.sin(h)*.55,tz=p.z+Math.sin(h)*.85-Math.cos(h)*.55,d=Math.hypot(tx-c.x,tz-c.z);c.stride=0;
  if(d>.20&&step>.003){const f=Math.min(d,dt*4.5)/d,nx=c.x+(tx-c.x)*f,nz=c.z+(tz-c.z)*f;if(safe(nx,nz)&&growWalkSafe(nx,nz,c.r.id)){c.heading=Math.atan2(nx-c.x,nz-c.z);c.x=nx;c.z=nz;c.y=yAt(nx,nz);c.t+=dt*10;c.stride=Math.sin(c.t)*.67;}}
  if(c.dist>=15&&!c.earned){c.earned=true;earn('walk',c.r.id,5);if(state.request?.id===c.r.id&&!state.request.done){state.request.done=true;earn('request',c.r.id,10);persist();waveAt(c.r,'같이 걸어서 즐거웠어요! ♥');}}
  walkBar.querySelector('span').textContent=name(c.r)+' 님과 산책 · '+Math.floor(c.dist)+'m';}
 function pet(kind,x,z){earn('pet',kind+'@'+Math.round(x/8)+','+Math.round(z/8),2);toast(kind==='dog'?'멍멍! 반가워요 🐾':'야옹! 반가워요 🐾');}
 let nextAmbient=0,pendingReply=null;const greetTime=new Map();
 // 4.0.0 : 여러 마디 주고받기 · 듣는 사람도 멈춰서 마주 봄
 let TQ=[];function hush(r,f){const q=visible.get(r.id);if(!q||q.seated)return;wave.set(r.id,{until:nowFrame+3200,mode:'chat',face:{x:f.x,z:f.z},hold:{x:q.x,y:q.y,z:q.z}});}
 function meet(a,b){if(TQ.length||!visible.get(a.id)||!visible.get(b.id))return;const L=typeof VILLAGE405!=='undefined'?VILLAGE405.talk(a,b):[chatLine(a),choice(dialogue[theme(a)][1])];let t=nowFrame;L.forEach((s,i)=>{const[x,y]=i%2?[b,a]:[a,b];TQ.push({at:t,id:x.id,to:y.id,text:s,m:i===0&&/안녕|아침/.test(s)?'wave':'chat'});t+=Math.min(4600,1500+s.length*70);});nextBubble=Math.max(nextBubble,t+5000);}
 function around(x,z,r,all){const L=[];for(const q of visible.values()){if(q.r.id===comp?.r.id||!all&&wave.get(q.r.id)?.until>nowFrame)continue;const d=Math.hypot(q.x-x,q.z-z);if(d<r)L.push({r:q.r,d,seated:q.seated,see:!!projectAt(q.x,q.y+q.sc*1.4,q.z)});}return L;}
 function updateBubbles(now){const hidden=document.body.classList.contains('grow271-hide');while(TQ.length&&now>=TQ[0].at){const p=TQ.shift(),q=visible.get(p.id),o=visible.get(p.to);if(q&&o&&Math.hypot(q.x-o.x,q.z-o.z)<7){waveAt(q.r,p.text,p.m,{x:o.x,z:o.z});const w=wave.get(o.r.id);if(w)w.until=Math.max(w.until,now+3200);else hush(o.r,q);const next=TQ[0];if(next){const until=Math.max(now+3200,next.at+250);for(const id of [p.id,p.to]){const hold=wave.get(id);if(hold)hold.until=Math.max(hold.until,until);}const bubble=activeTalk.find(a=>a.id===p.id);if(bubble)bubble.end=Math.max(bubble.end,next.at);}}else TQ.length=0;}
 if(now>=nextBubble){nextBubble=now+6500+Math.random()*4700;const boat=grow270.stats().boat,p=boat||(PLAY.on?hero?.position:null),candidates=[];for(const q of visible.values()){if(q.seated||wave.get(q.r.id)?.until>now||q.r.id===comp?.r.id)continue;const a=projectAt(q.x,q.y+q.sc*2.8,q.z);if(!a||Math.hypot(q.x-camera.position.x,q.y-camera.position.y,q.z-camera.position.z)>60)continue;candidates.push(q);}
 const near=p?candidates.filter(q=>Math.hypot(p.x-q.x,p.z-q.z)<3.5&&(greetTime.get(q.r.id)||-1e8)<now-35000):[];
 if(near.length&&typeof VILLAGE405==='undefined'&&Math.random()<.35){const q=choice(near);greetTime.set(q.r.id,now);waveAt(q.r,choice(['안녕하세요! 👋','반가워요!','좋은 하루예요!','같이 구경해요!']),'wave',p);}
 else if(candidates.length){const q=choice(candidates),other=candidates.filter(v=>v!==q&&Math.hypot(v.x-q.x,v.z-q.z)<5&&Math.hypot(v.x-q.x,v.z-q.z)>.5);if(other.length){meet(q.r,choice(other).r);}else waveAt(q.r,chatLine(q.r),'chat');}
 for(const [id,w] of wave)if(w.until<now-6000)wave.delete(id);for(const [id,t] of greetTime)if(now-t>120000)greetTime.delete(id);}
 if(now>=nextAmbient){nextAmbient=now+16000+Math.random()*16000;if(!hidden&&SND&&AC?.state==='running'&&!grow270.active()&&camera.position.distanceTo(controls.target)<80){const p=controls.target,h=(gameMin/60)%24;const park=Math.hypot(p.x+113,p.z-208)<70||Math.hypot(p.x+42,p.z-151)<70; if(park&&h>=6&&h<19)grow270.fx('bird',.22);else if(!park&&Math.random()<.35)grow270.fx('car',.10);}}
  activeTalk=activeTalk.filter(a=>a.end>now);let count=0;const BP=[];for(const a of activeTalk){const q=visible.get(a.id);if(!q||hidden)continue;const p=projectAt(q.x,q.y+q.sc*2.85+.25,q.z);if(!p)continue;p.y=Math.max(p.y,112);const wd=a.text.length*6.5+16;for(const c of BP)if(Math.abs(c.x-p.x)<c.w+wd&&Math.abs(c.y-p.y)<34)p.y=c.y-36;BP.push({x:p.x,y:p.y,w:wd});const b=bubbles[count++];b.hidden=false;b.textContent=a.text;b.style.left=p.x+'px';b.style.top=p.y+'px';if(count===bubbles.length)break;}for(let i=count;i<bubbles.length;i++)bubbles[i].hidden=true;}
 function tick(dt,now){if(!panel)return;walkTick(dt);const tr=grow270.stats().travel;if(tr!==lastTravel){lastTravel=tr;tripTime=0;if(!tr)panel.hidden=true;}if(tr&&tr!=='fireworks'){tripTime+=dt;if(tripTime>=12){earn('trip',tr,5);tripTime=-1e6;}}if(travelBtn)travelBtn.hidden=tr==='fireworks';updateBubbles(now);
  if(marker){const p=projectAt(marker.p.x,marker.p.y+3,marker.p.z);pin.hidden=!p||document.body.classList.contains('grow271-hide');if(p){pin.style.left=p.x+'px';pin.style.top=p.y+'px';}}
 }
 function ui(){heart=mk('button',null,'gs-heart');heart.id='grow273heart';heart.type='button';heart.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><defs><clipPath id="gs-heart-clip"><path d="M16 28C12 24 2 17 2 10A7 7 0 0 1 16 7a7 7 0 0 1 14 3c0 7-10 14-14 18Z"/></clipPath></defs><path d="M16 28C12 24 2 17 2 10A7 7 0 0 1 16 7a7 7 0 0 1 14 3c0 7-10 14-14 18Z" fill="#fffdf6" stroke="#bd7776" stroke-width="1.5"/><rect clip-path="url(#gs-heart-clip)" x="0" y="28" width="32" height="0" fill="#ed6769"/></svg><span>주민 교감 <b>0%</b></span>';fill=heart.querySelector('rect');percent=heart.querySelector('b');heart.onclick=()=>{if(panel.hidden)openNearest();else panel.hidden=true;};const hap=document.getElementById('sHap').closest('.stat');hap.after(heart);
  panel=mk('section',null,'gs-panel');panel.id='grow273panel';panel.hidden=true;const head=mk('div',null,'gs-head');title=mk('strong','주민 대화');head.append(title);btn(head,'×',()=>panel.hidden=true,'gs-close');detail=mk('small');log=mk('div',null,'gs-log');actions=mk('div',null,'gs-actions');const form=mk('form',null,'gs-form');input=mk('input');input.placeholder='취미, 가족, 일과, 길을 물어보세요';input.maxLength=100;const send=mk('button','보내기');send.type='submit';form.append(input,send);form.onsubmit=e=>{e.preventDefault();respond('free',input.value);input.value='';input.focus();};panel.append(head,detail,log,actions,form,mk('small','대화는 게임 안에서만 처리돼요. 교감도는 줄지 않아요.','gs-foot'));document.body.append(panel);
  walkBar=mk('div',null,'gs-walk');walkBar.id='grow273walk';walkBar.hidden=true;walkBar.append(mk('span','함께 걷기'));btn(walkBar,'💬 대화',()=>comp&&open(comp.r));btn(walkBar,'산책 마치기',()=>stopWalk());document.body.append(walkBar);
  pin=mk('button',null,'gs-pin');pin.id='grow273pin';pin.hidden=true;document.body.append(pin);for(let i=0;i<3;i++){const b=mk('div',null,'gs-bubble');b.id='grow273bubble'+i;b.hidden=true;document.body.append(b);bubbles.push(b);}
  travelBtn=btn(document.getElementById('grow270travel'),'💬 주민과 대화',()=>{const s=grow270.stats();if(s.travel==='rail'){const ps=grow270.passenger?.();if(ps)open(ps);else toast('객실 시점에서 옆자리 주민에게 말을 걸어 보세요.');}else openNearest();});updateHeart();}
 baseEnd=playEnd;playEnd=function(){if(comp){stopWalk(true);return;}baseEnd();};
 const baseInfo=showInfo;showInfo=function(s){baseInfo(s);const r=s?.res||s?.visitor?.person;if(r){if(s.visitor)iT.textContent='🌿 '+name(r);btn(iA,'💬 대화하기',()=>open(r));}};
 return {greet:meet,around,where:id=>visible.get(id),waveAt,nameOf:name,init,ui,tick,identity,pose,frameStart,drawCompanion,hit,open,respond,serialize,restore,earn,pet,yAt,safe,stats:()=>({score:state.score,visible:visible.size,selected:selected?.id,companion:comp?{id:comp.r.id,dist:comp.dist,x:comp.x,y:comp.y,z:comp.z}:null,bubbles:activeTalk.length,travel:lastTravel}),stopWalk};
})();
