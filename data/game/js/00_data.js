// 내 땅 키우기 · 판 번호 · 시설 목록 · 공통 (가장 먼저 불러옴)
const GAME_V='0.3.1';   // 판 번호 : 바꾸면 index.html 의 00_data.js?v= 도 같이 바꾸기
const GAME_FILES=['10_world','20_models','30_roads','40_buildings','50_people','60_tools','70_ui','80_main'];   // 불러오는 순서
const PLACE='docheong',msg=document.getElementById('msg');
const loadImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u;});
const glbCache={};   // 모형(.glb) 받아 둔 것 (시작 단계에서 채움)

// ════════════════════════════════════════════════════════════════
//  모형 목록 : 나중에 다른 도구로 만든 모형(.glb)으로 바꿀 때는 glb 에 파일 경로만 적으면 됨
//   예) MODELS.juso = {glb:'data/game/models/juso.glb'} · 걷기 동작 이름은 anim.walk
// ════════════════════════════════════════════════════════════════
const MODELS={};
const CH={
  juso:  {name:'주소',  desc:'파란 도로명주소판을 든 꼬마. 짓는 걸 제일 좋아해요'},
  myeong:{name:'명판이',desc:'도로명판 모자를 쓴 꼬마. 길이라면 자신 있어요'},
  jijeom:{name:'지점이',desc:'노란 국가지점번호판 꼬마. 산과 들도 척척 달려요'}
};
// 분류 · 시설 (칸 1 = 20m) · pop 사는 사람 · job 일자리 · svc 서비스 범위(칸)
const CATS=[['road','🛣 길'],['home','🏠 집'],['shop','🏪 가게·일터'],['pub','🏛 공공'],['edu','🏫 교육'],['fun','🌳 여가'],['deco','🌸 꾸미기']];
const B={
  // 길 (끌어서 그리기)
  alley:{cat:'road',n:'골목길',ic:'▫',road:1,info:'1칸 · 집 앞 길'},
  street:{cat:'road',n:'도로',ic:'▭',road:2,info:'2칸 · 동네 큰길'},
  blvd:{cat:'road',n:'대로',ic:'🛣',road:4,info:'4칸 · 가운데 화단'},
  cross:{cat:'road',n:'횡단보도',ic:'🦓',tool:'cross',info:'길 위를 누르기'},
  lamp:{cat:'road',also:'deco',n:'가로등',ic:'💡',w:1,d:1,deco:1,info:'1칸 · 밤에 켜짐'},
  // 집
  house:{cat:'home',n:'단독주택',ic:'🏠',w:2,d:2,pop:4},
  hanok:{cat:'home',n:'한옥',ic:'🏯',w:2,d:2,pop:4},
  villa:{cat:'home',n:'빌라',ic:'🏘',w:2,d:2,pop:12},
  aptL:{cat:'home',n:'저층 아파트',ic:'🏬',w:3,d:3,pop:40},
  aptH:{cat:'home',n:'고층 아파트',ic:'🏢',w:3,d:3,pop:90},
  // 가게·일터
  conv:{cat:'shop',n:'편의점',ic:'🏪',w:1,d:1,job:3},
  cafe:{cat:'shop',n:'카페',ic:'☕',w:1,d:1,job:4},
  rest:{cat:'shop',n:'식당',ic:'🍚',w:2,d:1,job:6},
  pharm:{cat:'shop',n:'약국',ic:'💊',w:1,d:1,job:3},
  mall:{cat:'shop',n:'상가건물',ic:'🏙',w:2,d:2,job:20},
  market:{cat:'shop',n:'전통시장',ic:'🧺',w:4,d:3,job:30},
  // 공공
  admin:{cat:'pub',n:'행정복지센터',ic:'🏛',w:3,d:2,job:15,svc:20},
  police:{cat:'pub',n:'경찰서',ic:'🚓',w:3,d:2,job:12,svc:18},
  fire:{cat:'pub',n:'소방서',ic:'🚒',w:3,d:3,job:15,svc:20},
  clinic:{cat:'pub',n:'보건소',ic:'🏥',w:2,d:2,job:10,svc:18},
  post:{cat:'pub',n:'우체국',ic:'📮',w:2,d:2,job:8},
  addr:{cat:'pub',n:'도로명주소 안내소',ic:'🪧',w:1,d:1,job:3},
  // 교육
  daycare:{cat:'edu',n:'어린이집',ic:'🧸',w:2,d:2,job:8,svc:10},
  elem:{cat:'edu',n:'초등학교',ic:'🏫',w:6,d:4,job:30,svc:15},
  middle:{cat:'edu',n:'중학교',ic:'🎒',w:6,d:4,job:35,svc:20},
  // 여가
  parkS:{cat:'fun',n:'작은 공원',ic:'🌳',w:2,d:2,svc:6},
  park:{cat:'fun',n:'근린공원',ic:'🏞',w:4,d:4,svc:12},
  play:{cat:'fun',n:'놀이터',ic:'🛝',w:2,d:2,svc:8},
  pavil:{cat:'fun',n:'정자',ic:'⛩',w:1,d:1,svc:5},
  field:{cat:'fun',n:'운동장',ic:'🏟',w:5,d:4,svc:14},
  // 꾸미기
  tree:{cat:'deco',n:'나무',ic:'🌲',w:1,d:1,deco:1},
  flower:{cat:'deco',n:'꽃밭',ic:'🌷',w:1,d:1,deco:1},
  bench:{cat:'deco',n:'벤치',ic:'🪑',w:1,d:1,deco:1}
};
const SVC_KIND={police:'치안',fire:'소방',clinic:'보건',admin:'행정',elem:'교육',middle:'교육',daycare:'돌봄',parkS:'쉼터',park:'쉼터',play:'쉼터',pavil:'쉼터',field:'쉼터'};
const CS=2;


// 일터별 하는 일 : 첫 줄은 대표 1명, 나머지는 비율대로 나눔
const ROLES={conv:[['점장'],['점원',1]],cafe:[['사장'],['바리스타',1]],rest:[['사장'],['요리사',1],['종업원',1]],pharm:[['대표 약사'],['약사',1],['직원',1]],
  mall:[['건물 관리인'],['가게 주인',2],['점원',3],['미용사',1]],market:[['상인회장'],['상인',4],['점원',2],['배달원',1]],
  admin:[['동장'],['주무관',4],['사회복지사',2],['민원 안내',1]],police:[['서장'],['경찰관',5],['행정 직원',1]],fire:[['서장'],['소방관',4],['구급대원',2],['행정 직원',1]],
  clinic:[['보건소장'],['의사',1],['간호사',3],['행정 직원',1]],post:[['국장'],['집배원',3],['창구 직원',2]],addr:[['안내소장'],['안내원',1]],
  daycare:[['원장'],['보육교사',4],['조리사',1]],elem:[['교장'],['교사',12],['행정실 직원',2],['급식 조리사',2],['돌봄 전담사',1],['배움터 지킴이',.5]],
  middle:[['교장'],['교사',13],['행정실 직원',2],['급식 조리사',2],['배움터 지킴이',.5]]};
