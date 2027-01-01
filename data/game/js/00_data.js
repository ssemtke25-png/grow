// 내 땅 키우기 · 판 번호 · 시설 목록 · 공통 (가장 먼저 불러옴)
// 0.7 게임 달력 : 한 달 = 7일 (1년 84일) · 1월 1일(금)부터 · 며칠째인지 셈
// 3.8.0 : 날짜 바꾸기 — 지난 날수(gameMin)는 그대로 두고 달력만 CALSH 날만큼 옮김 (밭·축제가 흐트러지지 않음)
let CALSH=0;try{if(!/[?&]demo/.test(location.search))CALSH=Math.round(+localStorage.getItem('grow_cal'))||0;}catch(e){}
const GD=d0=>{const d=Math.max(0,d0+CALSH);return{y:2027+Math.floor(d/84),m:Math.floor((d%84)/7)+1,dd:d%7+1,dow:(5+d)%7,n:d0+1};};
const GAME_V='9.2.9';
addEventListener('keydown',e=>{if(typeof SCREEN890!=='undefined')SCREEN890.key(e);},{capture:true});   // 8.9.0 : Esc 메뉴 · Tab 감상 (다른 단축키보다 먼저 살펴봄)
// 본보기 마을 : 주소 뒤에 ?demo → data/game/sample_docheong.json 을 열어 보여 줌 (내 마을 저장과 따로 · 본보기는 저장 안 함)
const DEMO=new URLSearchParams(location.search).has('demo');   // 판 번호 : 바꾸면 index.html 의 00_data.js?v= 도 같이 바꾸기
const GAME_FILES=['09_landpaint','10_world','10_touch','12_cityhall','20_models','30_roads','30_roadkind','31_roaddraw','32_curves','40_buildings','50_people','51_moves','55_life','57_town','33_net','58_nature','60_tools','70_ui','75_save','59_gov','61_fx','62_ost','62_farm','63_music','64_zone','65_start','67_kit','67_home','66_skin','68_water','69_play','71_test','72_batch','73_look','74_graphics','76_diag','79_native222','79_city230','79_park252','79_leisure255','79_residents256','79_ui252','79_railway297','79_train_data','79_train297','79_rail257','79_scale264','79_waterfront267','79_city268','79_living272','79_experience270','79_social273','79_heritage274','79_stroll278','79_rail290','77_maps','79_travel290','79_ship290','79_join290','79_radio298','79_light275','79_soft275','79_forest299','79_mini_data','79_rides_data','79_mini','79_hdx731','79_hd700','79_rides313','79_people314','79_lake315','79_voyage316','79_myhome319','79_inside380','79_inside381','79_inside382','79_inside383','79_hero320','79_pose370','79_fish330','79_date380','79_dokdo340','79_nature390','79_school400','79_school401','79_school402','79_gamepin404','79_village405','79_arcade500','79_arcade501','79_chess860','79_capy710','79_pool510','79_court510','79_trad510','79_alley510','79_green520','79_lake520','79_station520','79_camp600','79_tent710','79_fly610','79_cable710','79_art720','79_his730','79_vault760','79_ext770','79_nat770','79_aer770','79_wld790','79_muse830','79_concert850','79_screen890','79_keeper910','79_room841','79_room840','79_railcar350','79_cars310','79_ost929','80_main'];   // 불러오는 순서
// 2.8.0 : 어느 맵인지 (주소 뒤 map=andong 처럼 · 없으면 도청신도시) · GP 그곳 자료(01_places.js) · PN 마을 이름
const PLACE=(k=>GROW.place(k)?k:'docheong')(new URLSearchParams(location.search).get('map')),GP=GROW.place(PLACE),PN=GP.n,DC=PLACE==='docheong',SAVE_KEY=GROW.key(PLACE),DEMO_DC=DEMO&&DC,DEMO_MAPS=['docheong','andong','ulleung'],HN=DC?'도청':GP.o.slice(-2),WN=DC?'호민지':(GP.f&&GP.f.water&&GP.f.water[0])||'호수',msg=document.getElementById('msg');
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
const CATS=[['road','🛣 길'],['home','🏠 집'],['shop','🏪 가게·일터'],['trans','🚌 교통'],['pub','🏛 공공'],['edu','🏫 교육'],['fun','🌳 여가'],['deco','🌸 꾸미기'],['heritage','🏯 전통문화']];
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
  parkS:{cat:'fun',noPlate:1,n:'작은 공원',ic:'🌳',w:2,d:2,svc:6},
  park:{cat:'fun',noPlate:1,n:'근린공원',ic:'🏞',w:4,d:4,svc:12},
  play:{cat:'fun',noPlate:1,n:'놀이터',ic:'🛝',w:2,d:2,svc:8},
  pavil:{cat:'fun',noPlate:1,n:'정자',ic:'⛩',w:1,d:1,svc:5},
  field:{cat:'fun',noPlate:1,n:'운동장',ic:'🏟',w:5,d:4,svc:14},
  // 꾸미기
  tree:{cat:'deco',n:'나무',ic:'🌳',w:1,d:1,deco:1},
  pine:{cat:'deco',n:'소나무',ic:'🌲',w:1,d:1,deco:1},
  bush:{cat:'deco',n:'덤불',ic:'🌿',w:1,d:1,deco:1},
  rock:{cat:'deco',n:'바위',ic:'🪨',w:1,d:1,deco:1},
  hydrant:{cat:'deco',n:'소화전',ic:'🧯',w:1,d:1,deco:1},
  flower:{cat:'deco',n:'꽃밭',ic:'🌷',w:1,d:1,deco:1},
  bench:{cat:'deco',n:'벤치',ic:'🪑',w:1,d:1,deco:1}
};
// 0.4 새 시설 (카카오맵 도청 신도시에 있는 것들 참고) · lv : 마을 등급이 이만큼 돼야 열림 (0 리 · 1 면 · 2 읍 · 3 시)
Object.assign(B,{
  roundC:{cat:'road',n:'모서리 둥글게',ic:'◜',tool:'round',info:'ㄱ자로 꺾인 곳을 누르기 · 크기 고르기'},
  freeS:{cat:'road',n:'손으로 그리는 길',ic:'✍',tool:'free',base:'street',info:'누른 채 끌면 매끈한 곡선길'},
  freeB:{cat:'road',n:'손으로 그리는 대로',ic:'✍',tool:'free',base:'blvd',info:'누른 채 끌면 매끈한 곡선 대로',lv:1},
  curveA:{cat:'road',n:'곡선 골목길',ic:'〰',tool:'curve',base:'alley',info:'시작과 끝을 누르기 · 계속 누르면 이어져요'},
  curveS:{cat:'road',n:'곡선 도로',ic:'↪',tool:'curve',base:'street',info:'시작과 끝을 누르기 · 계속 누르면 이어져요'},
  curveB:{cat:'road',n:'곡선 대로',ic:'⤴',tool:'curve',base:'blvd',info:'시작과 끝을 누르기 · 계속 누르면 이어져요',lv:1},
  ring:{cat:'road',n:'회전교차로',ic:'⭕',tool:'curve',ring:1,base:'street',info:'가운데를 누르기 · 크기는 위쪽 단추로',lv:1},
  officetel:{cat:'home',n:'오피스텔',ic:'🏢',w:3,d:3,pop:50,job:8,lv:2},
  bank:{cat:'shop',n:'은행',ic:'🏦',w:2,d:2,job:10,lv:1},
  hair:{cat:'shop',n:'미용실',ic:'💈',w:1,d:1,job:3,lv:1},
  mart:{cat:'shop',n:'마트',ic:'🛒',w:4,d:3,job:25,lv:2},
  hotel:{cat:'shop',n:'한옥호텔',ic:'🏨',w:4,d:3,job:20,lv:2},
  busstop:{cat:'trans',noPlate:1,n:'버스정류장',ic:'🚏',w:1,d:1,svc:12,lv:1,info:'1칸 · 차고지와 이어지면 버스가 옴'},
  busdepot:{cat:'trans',n:'버스 차고지',ic:'🚌',w:4,d:3,job:20,lv:1,info:'4×3칸 · 정류장을 돌며 버스 운행'},
  parking:{cat:'trans',noPlate:1,n:'주차장',ic:'🅿',w:3,d:2,job:1},
  gas:{cat:'trans',n:'주유소',ic:'⛽',w:3,d:2,job:4,lv:1},
  evcharge:{cat:'trans',n:'전기차 충전소',ic:'🔌',w:2,d:1,job:1,lv:1},
  terminal:{cat:'trans',n:'시외버스터미널',ic:'🚍',w:5,d:3,job:15,lv:2},
  library:{cat:'pub',n:'도서관',ic:'📚',w:3,d:3,job:8,svc:16,lv:2},
  welfare:{cat:'pub',n:'사회복지관',ic:'🤝',w:3,d:3,job:15,svc:16,lv:2},
  hospital:{cat:'pub',n:'종합병원',ic:'🏥',w:4,d:3,job:40,svc:25,lv:3},
  council:{cat:'pub',n:'도의회',ic:'🏛',w:5,d:4,job:30,lv:3},
  kinder:{cat:'edu',n:'유치원',ic:'🎈',w:2,d:2,job:8,svc:10,lv:1},
  high:{cat:'edu',n:'고등학교',ic:'🎓',w:6,d:4,job:40,svc:20,lv:2},
  pond:{cat:'fun',noPlate:1,n:'연못',ic:'🪷',w:4,d:4,svc:10,lv:1},
  tennis:{cat:'fun',noPlate:1,n:'테니스장',ic:'🎾',w:3,d:2,svc:8,lv:1},
  jokgu:{cat:'fun',noPlate:1,n:'족구장',ic:'⚽',w:2,d:2,svc:6,lv:1},
  hall:{cat:'fun',n:'공연장',ic:'🎭',w:4,d:3,job:10,svc:20,lv:2},
  forest:{cat:'fun',noPlate:1,n:'숲',ic:'🌲',w:3,d:3,svc:8}
});
for(const[k,l]of Object.entries({blvd:1,aptL:1,mall:1,admin:1,police:1,clinic:1,post:1,elem:1,park:1,field:1,aptH:2,market:2,fire:2,middle:2}))B[k].lv=l;
const SVC_KIND={police:'치안',fire:'소방',clinic:'보건',hospital:'보건',admin:'행정',elem:'교육',middle:'교육',high:'교육',daycare:'돌봄',kinder:'돌봄',
  parkS:'쉼터',park:'쉼터',play:'쉼터',pavil:'쉼터',field:'쉼터',pond:'쉼터',tennis:'쉼터',jokgu:'쉼터',forest:'쉼터',library:'문화',hall:'문화',welfare:'복지',busstop:'교통'};
// 마을 등급 (사는 사람 수) : 오르면 새 시설이 열림 · 내려가지는 않음
const LEVELS=[{n:'리',to:'리로',pop:0,ic:'🌱'},{n:'면',to:'면으로',pop:100,ic:'🏡'},{n:'읍',to:'읍으로',pop:400,ic:'🏘'},{n:'시',to:'시로',pop:1500,ic:'🏙'}];
let TOWN_LV=0,LOADING=false;
const CS=2;
// 3.1 : 시설 그림 묶음마다 들어 있는 시설 — 이 마을에 있는 것의 그림만 미리 받음 (index.html) · 나머지는 그 시설을 처음 고를 때
const MINI_SHEETS={hf:['house','hanok'],wood:['heritagePine2','heritageBlossom2'],city:['office','bamboo','market','department'],big:['hotel','cinema','museum','factoryL'],gov:['hospital','fire','police','library'],hist:['heritageTea','heritageDress','pond','elem','middle','high','heritageBread','heritageFood','heritageBook','heritageClay','heritageInn','heritageHouse','heritageChoga','heritageSchool','heritagePavilion','heritagePine','heritageCoffee2','heritageBread2','heritageBook2','heritageClay2','heritageFood2','heritageTea2','heritageDress2','heritageInn2','heritageHouse2','heritageChoga2','heritageSchool2','heritagePond2','heritagePine2','heritageBush2'],han:['heritageCoffee','heritageBread','heritageFood','heritageBook','heritageClay','heritageInn','heritageHouse','heritageChoga','heritageSchool','heritagePavilion','heritageWalk','heritageWall','heritageGate','heritageLamp','heritageJar','heritageCoffee2','heritageBread2','heritageBook2','heritageClay2','heritageFood2','heritageTea2','heritageDress2','heritageInn2','heritageHouse2','heritageChoga2','heritageSchool2','heritagePond2','heritageBlossom2'],wide:['stadium','amuse'],mega:['megaPark'],duty:['bank','officetel','mart','hmart','admin','council','clinic','post','welfare','addr','hq','tower','busstop','daycare','kinder','factoryS'],duty2:['terminal','busdepot','gas','evcharge','warehouse','factoryX','tv','soBuilding','hall'],duty3:['play','park','field','tennis','jokgu','pool','candyShop','picnicLawn'],duty4:['farmshop','coop','dairy','pigpen','sheepfold','goatpen','duckpen','apiary','greenhouse','orchard','farmland','paddy'],duty5:['ferrisPark','carouselPark','coasterPark','wdeck','lakeLED','lakeGarden','shoreView'],duty6:['boatDock','shoreCafe','wdock','wduck','wcanoe','wleisure','wfish','wfount','wsplash'],duty7:['muryang','seokga','dabo','cheom','saejae','dokdo'],duty8:['arcade'],duty9:['madang'],duty10:['playTree','playYard','playway','playway2'],nat:['millenniumForest','shoreWalk','wduck','wcanoe','wdock','wleisure','boatDock'],camp1:['campSite'],fly1:['flyTop'],fly2:['flyLand'],stn1:['railStation'],stn2:['railHalt'],stn3:['cityStation'],stn4:['cityStation'],stn5:['railFreight'],nat2:['wduck','wcanoe','wdock','wleisure','wfish','wdeck'],tree:['millenniumForest','shoreWalk']};


// 일터별 하는 일 : 첫 줄은 대표 1명, 나머지는 비율대로 나눔
const ROLES={conv:[['점장'],['매장 직원',1]],cafe:[['대표'],['바리스타',1]],rest:[['대표'],['요리사',1],['식당 직원',1]],pharm:[['대표 약사'],['약사',1],['직원',1]],
  mall:[['건물 관리인'],['가게 주인',2],['매장 직원',3],['미용사',1]],market:[['상인회장'],['상인',4],['매장 직원',2],['배달 기사',1]],
  admin:[['동장'],['주무관',4],['사회복지사',2],['민원 안내',1]],police:[['서장'],['경찰관',5],['행정 직원',1]],fire:[['서장'],['소방관',4],['구급대원',2],['행정 직원',1]],
  clinic:[['보건소장'],['의사',1],['간호사',3],['행정 직원',1]],post:[['국장'],['집배원',3],['창구 직원',2]],addr:[['안내소장'],['안내 직원',1]],
  daycare:[['원장'],['보육교사',4],['조리사',1]],elem:[['교장'],['교사',12],['행정실 직원',2],['급식 조리사',2],['돌봄 전담사',1],['배움터 지킴이',.5]],
  middle:[['교장'],['교사',13],['행정실 직원',2],['급식 조리사',2],['배움터 지킴이',.5]],
  high:[['교장'],['교사',15],['행정실 직원',3],['급식 조리사',2],['진로 상담교사',1],['배움터 지킴이',.5]],kinder:[['원장'],['유치원 교사',4],['조리사',1]],
  bank:[['지점장'],['은행원',4],['청원경찰',1]],hair:[['원장'],['미용사',1]],mart:[['점장'],['계산 직원',3],['진열 직원',3],['정육·수산 직원',1],['배송 기사',1]],
  hotel:[['총지배인'],['안내 직원',2],['객실 관리',3],['요리사',1]],officetel:[['관리소장'],['경비원',1],['환경미화원',1]],
  busdepot:[['운수회사 대표'],['버스 기사',6],['정비사',1],['배차 직원',1]],parking:[['주차 관리 직원']],gas:[['대표'],['주유소 직원',1]],evcharge:[['충전소 직원']],
  cityStation:[['역장'],['기관사',2],['승무원',2],['매표 직원',2],['역무원',4],['청소 직원',1],['빵집 직원',1],['편의점 직원',1]],terminal:[['터미널 소장'],['매표 직원',2],['버스 기사',3],['안내 직원',1]],library:[['관장'],['사서',3],['행정 직원',1]],welfare:[['관장'],['사회복지사',4],['요양보호사',2],['조리사',1]],
  hospital:[['병원장'],['의사',3],['간호사',6],['약사',1],['방사선사',1],['행정 직원',2]],council:[['의장'],['도의원',3],['의회 사무처 직원',3],['방호원',1]],
  hall:[['관장'],['무대 감독',1],['공연 기획자',2],['안내 직원',1]]};

// 길 이름 거르기 : 욕설·비하·성적인 말·특정 지역 낮추는 말은 막음 (띄어쓰기·숫자·기호 끼워도 잡음)
//  · 고칠 때는 아래 낱말만 더하거나 빼면 됨 · 공공 화면이라 걸리면 이유 대신 「다른 이름」만 안내
const BAD_WORDS=['시발','씨발','씨팔','시팔','ㅅㅂ','ㅆㅂ','병신','븅신','ㅂㅅ','개새','개색','새끼','ㅅㄲ','좆','존나','졸라','ㅈㄴ','지랄','ㅈㄹ','염병','엠창','니미','느금','니애미','애미','애비',
  '미친놈','미친년','미친새','또라이','등신','찐따','장애인새','꺼져','닥쳐','죽어','자살','살인','엿먹','sex','fuck','shit','bitch',
  '섹스','야동','보지','자지','강간','변태','창녀','걸레',
  '전라디언','홍어족','경상디언','과메기족','멍청도','개쌍도','조선족새','짱깨','쪽바리','깜둥','틀딱','한남충','김치녀','맘충'];
function checkRoadName(v){if(!v)return '';
  if(!/^[가-힣A-Za-z0-9 ·.-]+$/.test(v))return '한글·영문·숫자로만 지어 주세요';
  const t=v.toLowerCase().replace(/[^가-힣ㄱ-ㅎa-z]/g,'');
  if(BAD_WORDS.some(w=>t.includes(w)))return '이 이름은 쓸 수 없어요. 다른 이름으로 지어 주세요';
  return '';}
