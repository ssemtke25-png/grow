// ════════════════════════════════════════════════════════════════
// 79. 항공우주박물관 (7.8.0) — 네 층, 전시물 88점. 전시실 틀은 79_his730 의 HALL770, 바깥 건물 도구는 79_nat770 의 MUSB770
//   · 목록과 이야기 data/game/museum/aer.json, 그림판 a0~a3.webp (만드는 도구 : museumkit/aertext.py · hallmk.py)
//   · 모형은 수장고(grow-museum)에서 그때 받음 : 스미스소니언 국립항공우주박물관 (CC0), NASA 공개 3D 자료 (NASA 표장은 쓰지 않음)
//   · 전시물마다 「진짜를 스캔한 것 / NASA가 만든 모형 / 관측으로 그린 모습」을 나누어 적음
// ════════════════════════════════════════════════════════════════
const AER770=typeof HALL770==='undefined'?null:HALL770({id:'aermus',key:'aerMus',css:'aer770',json:'aer.json',at:'a',ls:'grow_aer1',w:'본 전시물',quiz:{no:[10,11,12,31,32]},orbit:{f:1,L:["aero_nasa_mercury", "aero_nasa_venus", "aero_nasa_earth_with_clouds", "aero_nasa_planet_mars", "aero_nasa_jupiter", "aero_nasa_saturn", "aero_nasa_uranus", "aero_nasa_neptune"]},
 hi:'항공우주박물관이에요. 네 층에 비행기와 우주선, 행성과 달 돌까지 88점이 있어요',job:'전시물 앞에 가만히 서면 천천히 돌아요. 2층에서는 행성 줄 세우기도 할 수 있답니다!',all:'전시물을 모두 봤어요! 이제 우리 동네 우주 박사예요',
 src:'모형은 스미스소니언 국립항공우주박물관이 자유 이용(CC0)으로 개방한 3D 스캔과, NASA가 공개한 3D 자료를 썼어요. 모형의 출처를 적은 것이며, NASA가 이 게임을 만들거나 추천한 것은 아니에요. 행성의 크기와 거리는 전시에 맞춘 것이에요.',
 FL:[{n:'하늘에서 우주로',c:'#3d5a78',c2:'#26394e',f:'f3',m:3},{n:'태양계',c:'#262c50',c2:'#171b34',f:'f3',m:3},{n:'우주로 보낸 친구들',c:'#2f4a5e',c2:'#1d303f',f:'f3',m:3},{n:'별과 돌',c:'#3a2f52',c2:'#241d35',f:'f3',m:3}]});
if(AER770){const{T,PI,box,cyl,sculpt,hall,done,place}=MUSB770,STP=STATION520.plate,P=place('aerMus','우주길',[0,0]);AER770.init=P.init;AER770.spot=P.rep;
 B.aerMus={cat:'fun',n:'항공우주박물관',ic:'🚀',w:5,d:5,job:14,svc:30,lv:0,img:'data/game/mini/tr_aer.jpg',info:'비행기와 우주선, 행성과 달 돌까지 88점을 봐요'};SVC_KIND.aerMus='문화';ROLES.aerMus=[['박물관장'],['우주 연구사',3],['해설사',4],['관람 안내원',6]];
 MAKE.aerMus=()=>{const g=new T.Group();hall(g,{wall:'#dfe3e6',trim:'#8797a5',glass:'#3f6a8c',roof:'#4f6f8f'});
  cyl(g,'#8797a5',0,3.69,-1.35,1.60,.22);const d=new T.Mesh(new T.SphereGeometry(1.48,32,14,0,PI*2,0,PI/2),M('#c9d3da'));d.position.set(0,3.91,-1.35);g.add(d);const s=new T.Mesh(new T.SphereGeometry(1.50,6,14,PI*.42,PI*.16,0,PI/2),M('#33475c'));s.position.copy(d.position);g.add(s);
  cyl(g,'#c9c4b8',-3.1,.18,2.9,1.30,.18,1.24);cyl(g,'#8d9298',-3.1,.36,2.9,1.05,.06);sculpt(g,'sat',-3.1,.42,2.9,1.6,0);
  cyl(g,'#c9c4b8',2.5,.18,2.9,1.80,.18,1.74);cyl(g,'#8d9298',2.5,.36,2.9,1.55,.06);cyl(g,'#8797a5',2.5,.42,2.9,.10,.62,.07);sculpt(g,'shu',2.5,.95,2.9,1.25,-PI*.28);
  STP(g,'항공우주박물관',2.7,.36,0,3.02,.50,0,'#22364c','#f4ecd2');return done(g,'aer770');};
 if(typeof GAMEPIN!=='undefined')GAMEPIN.add('aermus',{n:'항공우주박물관',hi:1,c:'#4a6fa5',p:'M12 2c3 2.500 4 6 4 9l2.500 3v4L15 16.500h-6L5.500 18v-4L8 11c0-3 1-6.500 4-9zM10.500 18h3L12 22z'});}
