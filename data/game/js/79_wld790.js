// ════════════════════════════════════════════════════════════════
// 79. 세계박물관 (7.9.0) — 열 층, 유물 208점. 전시실 틀은 79_his730 의 HALL770, 바깥 건물 도구는 79_nat770 의 MUSB770
//   · 목록과 이야기 data/game/museum/wld.json, 그림판 w0~w9.webp (만드는 도구 : museumkit/wldtext.py · hallmk.py)
//   · 모형은 수장고(grow-museum2)에서 그때 받음. 모두 자유 이용(CC0) 자료이고 유물마다 소장처를 적음
//   · 길가메시 점토판은 스캔이 아니라 사진을 보고 만든 모형이라고 따로 적음
// ════════════════════════════════════════════════════════════════
const WLD790=typeof HALL770==='undefined'?null:HALL770({id:'wldmus',key:'wldMus',css:'wld790',json:'wld.json',at:'w',ls:'grow_wld1',w:'본 유물',quiz:{no:[31]},dig:1,digL:['egy_160b5a18','egy_7300d219','egy_3c65b1b7','meso_105cf696','classic_5f95983e','europe_ebd08135','classic_58b2ee67','grc_11e31180','china_aaacea98','india_6865dfe0','america_98b8bb56','america_c401f8de'],
 hi:'세계박물관이에요. 열 층을 돌면 세계를 한 바퀴 돌아요. 유물이 208점 있어요',all:'유물을 모두 봤어요! 이제 세계 여행 박사예요',
 src:'모형은 클리블랜드 미술관, 미니애폴리스 미술관, 네덜란드 국립고대박물관, 폴란드 마워폴스카 가상박물관을 비롯한 여러 나라 박물관이 자유 이용(CC0)으로 개방한 3D 자료를 썼어요. 유물마다 소장처를 적어 두었어요.',
 FL:[{n:'나일강의 나라 이집트',c:'#8a6a3a',c2:'#574122',f:'f3',m:7},{n:'두 강 사이의 나라',c:'#2f5a78',c2:'#1d3a4e',f:'f3',m:1},{n:'신화의 나라 그리스',c:'#3f6f8f',c2:'#28475c',f:'f3',m:4},{n:'길을 놓은 나라 로마',c:'#7a3f38',c2:'#4c2722',f:'f3',m:8},{n:'성과 기사의 시대',c:'#4c4a63',c2:'#2e2d3e',f:'f2',m:8},{n:'용과 청동의 나라 중국',c:'#6a2f2f',c2:'#421d1d',f:'f3',m:2},{n:'인도와 동남아시아',c:'#8a5530',c2:'#56341d',f:'f3',m:5},{n:'잉카와 마야의 땅',c:'#6f5a2e',c2:'#45381c',f:'f3',m:7},{n:'아프리카와 큰 바다',c:'#2f6a62',c2:'#1d433e',f:'f3',m:4},{n:'재고 보고 만든 것들',c:'#4a4038',c2:'#2d2722',f:'f2',m:3}]});
if(WLD790){const{T,PI,box,cyl,sculpt,hall,done,place}=MUSB770,STP=STATION520.plate,P=place('wldMus','세계길',[0,0]);WLD790.init=P.init;WLD790.spot=P.rep;
 B.wldMus={cat:'fun',n:'세계박물관',ic:'🌍',w:5,d:5,job:14,svc:30,lv:0,img:'data/game/mini/tr_wld.jpg',info:'이집트부터 잉카까지, 열 층의 유물 208점을 돌려 봐요'};SVC_KIND.wldMus='문화';ROLES.wldMus=[['박물관장'],['학예연구사',3],['문화해설사',4],['관람 안내원',6]];
 MAKE.wldMus=()=>{const g=new T.Group();hall(g,{wall:'#eadfc9',trim:'#a5835c',glass:'#6b7f86',roof:'#a0563f'});
  cyl(g,'#a5835c',0,3.69,-1.35,1.25,.26);cyl(g,'#c9ab7c',0,3.95,-1.35,.95,.14);sculpt(g,'glo',0,4.06,-1.35,1.05,0);
  for(const e of[-1,1]){box(g,'#c9b99a',e*2.65,.18,2.7,1.45,.62,1.75);box(g,'#a5835c',e*2.65,.80,2.7,1.6,.08,1.9);sculpt(g,'lio',e*2.65,.88,2.7,.86,0);}
  STP(g,'세계박물관',2.3,.36,0,3.02,.50,0,'#4c2722','#fff0cf');return done(g,'wld790');};
 if(typeof GAMEPIN!=='undefined')GAMEPIN.add('wldmus',{n:'세계박물관',hi:1,c:'#a0563f',p:'M12 3a9 9 0 100 18 9 9 0 000-18zm0 2c1.500 1.500 2.500 4 2.500 7S13.500 17.500 12 19c-1.500-1.500-2.500-4-2.500-7S10.500 6.500 12 5zM4.500 11h15v2h-15z'});}
