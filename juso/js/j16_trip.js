// 도로명주소 게임 : 한 고장 나들이 — 마을에서 그림엽서를 받고, 가게 한 곳에 들렀다가, 내비를 따라 역(터미널)으로 가서 명소로 떠남. 돌아오면 우표와 선물
//   걸어 들어가는 명소가 있는 고장(WALK)만. 나머지 고장은 예전 이야기(친구네 집 · 낚시 · 명소 깨우기) 그대로
const TRIP={
 0:{pic:'hahoe',at:'하회마을',job:0,learn:'건물번호',msg:'우리 마을에 하회탈 다섯 개가 숨었어. 같이 찾아 줄래? 저녁엔 하늘에서 불꽃이 내려!',hint:'길 이름과 건물번호를 잘 보면 찾을 수 있어.'},
 4:{pic:'woryeong',at:'월영교',job:1,learn:'기초번호',msg:'큰일이야! 달이 조각나서 다리 위에 떨어졌어. 달을 다시 맞춰 줄래?',hint:'다리에는 건물이 없어서, 다른 번호를 봐야 해!'},
 19:{pic:'samgang',at:'삼강주막',job:0,learn:'상세주소',msg:'주막에 손님이 가득해서 할머니가 바쁘셔. 같이 도와드리자!',hint:'방이 여러 개면 몇 호인지 알아야 해.'},
 6:{pic:'seonbi',at:'선비촌',job:1,learn:'주소 쓰는 차례',msg:'나랑 붓글씨 배울래? 과거 시험도 본대! 장원급제하면 머리에 꽃을 꽂아 준다더라.',hint:'네 주소를 바르게 쓸 줄 아는지 볼 거래.'},
 2:{pic:'hwangnyong',at:'황룡사',job:1,learn:'몇 층',msg:'아주 옛날에 있던 높은 탑을 상상으로 쌓아 보자. 꼭대기에서 기다릴게!',hint:'높은 건물에서는 몇 층인지도 알려 줘야 해.'},
 3:{pic:'gimcheon',at:'연화지',job:0,learn:'사물주소',msg:'벚꽃이 활짝 피었어! 꽃등 다섯 개를 켜면 밤에 꽃비가 내린대. 같이 켜러 가자!',hint:'버스정류장이나 우체통에도 주소가 있다는 거 알아?'},
 18:{pic:'chilgok',at:'가산산성',job:1,learn:'국가지점번호',msg:'산속 친구들이 길을 잃었대. 우리가 찾아 주자! 밤에는 산꼭대기에서 등불 잔치도 해.',hint:'산에는 건물이 없어서, 노란 판에 적힌 번호를 봐야 해.'},
 10:{pic:'gyeongsan',at:'삼성현공원',job:1,learn:'대로와 로와 길',msg:'큰일 났어! 삼국유사 책에서 옛이야기 여섯 개가 날아가 버렸어. 같이 찾아 줄래? 다 모으면 밤하늘에 용이 나타난대!',hint:'넓은 길과 좁은 길은 이름 끝 글자가 다르다는 거, 알고 있었어?'},
 22:{pic:'dokdo',at:'독도',job:0,learn:'우리 땅 끝 주소',msg:'해 뜨기 전에 독도 등대에서 만나자. 꼭 할 일이 있어!',hint:'독도에도 도로명주소가 있다는 거, 알고 있었어?'}};
const STN={기차:'역',버스:' 버스 터미널',배:' 여객선 터미널'},stnName=()=>S.sg.s+STN[S.sg.by];
// 우리 마을 : 어디로 떠나든 늘 같은 마을, 같은 집에서 시작 (안동시 도청 옆 마을로 삼음 · 집 자리와 번호는 놀이용)
const HSEED=5,HOMESG=by=>({...SG[0],n:'안동시',s:'우리 마을',by:by==='배'?'버스':by}),HOMEAD={n:'안동시',road:'무지개길',no:5};
const picURL=k=>U(`data/story/${k}.webp`),giftImg=(()=>{let im=null;return()=>{if(!im){im=new Image();im.src=U('data/story/gifts.webp');}return im;};})();
// 마을 차리기 : 옆길 안쪽 집 한 채를 우리 집으로 삼음
async function trip(i){S.enter=null;S.was=1;const d=TRIP[i];await fade(1,400);$('title').hidden=true;$('again').hidden=true;await wait(30);giftImg();const im=new Image();im.src=picURL(d.pic);prepare(HOMESG(SG[i].by),HSEED);if(IN)IN.G.visible=false;S.free3=0;TW.root.visible=true;delete SV.d.run;
 const hm=TW.key.filter(q=>q.home&&q.lane<2&&q.no>3&&q.no<9),L=(hm.length?hm:TW.key.filter(q=>q.home))[0],l=TW.lanes[L.lane],b=TW.lots.filter(q=>q.k===(d.job?'bakery':'post')&&q.lane===undefined).sort((a,b)=>abs(a.x-l.x)-abs(b.x-l.x))[0];
 S.trip={i,d,home:L,g:SG[i]};S.myad={n:S.sg.n,road:L.road,no:L.no};S.jobs=[{t:'shop',L:b,n:b.name,chev:1,w:d.job?'juso':'myeong'},{t:'stn',n:stnName()}];S.ji=0;S.job=null;S.tgt=L;stnSign();{const e=TW.hb.find(e=>e.L===L);if(e){e.k='myhome';e.hi=-1;e.b.material=bmat('myhome');e.w.material=bmat('myhome','w');}}
 // 집 앞에 섬
 const fx=sin(L.face),fz=cos(L.face);H.x=L.px+fx*3.0;H.z=L.pz+fz*3.0;H.h=atan2(L.px-H.x,L.pz-H.z);H.v=0;H.sp=0;H.y=.15;H.sit=0;KD.on=0;TR.length=0;const od=-l.dir;FRS.forEach((f,k)=>{f.at=[H.x+fx*(.3+k*.25),H.z-od*(1.7+k*1.2)];f.x=f.at[0];f.z=f.at[1];f.look=[L.px,L.pz];});
 bars(1);await Promise.all([goInNo(),im.decode?im.decode().catch(()=>{}):0]);cine([H.x+fx*9,4.6,H.z+od*8],[L.px,2.2,L.pz],[H.x+fx*4.4,2.5,H.z+od*4.8],[L.px-fx*.4,1.6,L.pz],4,{hold:1});await fade(0,600);await step(1100);FX.one('mailbox',.8);SFX.seq([79,84],.14,.4);say('juso',`${myName()} 대장! 우체통에 그림엽서가 와 있어요!`,3.4);await step(2500);H.wave=1.4;SFX.seq([72,76,79],.1);await step(700);postcard();}
const goInNo=()=>wait(60);
// 그림엽서 : 앞은 그림, 뒤집으면 편지
function postcard(){const d=S.trip.d,g=S.trip.g,k=kidS(),L=S.trip.home;const back=()=>{FX.one('paper',.9)||SFX.pop();card(`<div class="pc bk"><div class="l"><p>${myName()}에게</p><p>${d.msg}</p><p class="h">${d.hint}</p><p class="fr">${g.n} ${d.at}에서 ${k}${josa(k,'이가','가')}</p></div><div class="r"><canvas id="pst" width="220" height="260"></canvas><p>받는 사람</p><p class="ad">${S.sg.n}<br>${L.road} ${L.no}</p><p>${myName()}</p></div></div>`,[['그림 다시 보기',front],['출발!',()=>{S.enter=null;setOff();},1]],'post');stampArt($('pst'),g);},front=()=>{FX.one('paper',.9,.94)||SFX.pop();card(`<div class="pc"><img src="${picURL(d.pic)}" alt="${d.at}"><h2>${g.s} ${d.at}</h2></div>`,[['뒤집어서 읽기',back,1]],'post');};front();}
async function setOff(){cardOff();await fade(1,350);bars(0);C.cin=null;C.wy=undefined;const l=TW.lanes[S.trip.home.lane];H.h=l.dir>0?PI:0;C.yaw=H.h;C.pit=.30;C.d=12.5;C.x=H.x;C.z=H.z;FRS.forEach(f=>{f.at=null;f.look=null;});TR.length=0;$('again').hidden=false;await fade(0,400);S.lock=false;tripGo(0);}
function tripGo(i,quiet){S.ji=i;H.face=1;const J=S.job=S.jobs[i];S.ph='go';S.path=null;S.rt=0;S.jt=S.t;S.nav=true;goal();if(quiet)return;const d=S.trip.d,j=S.jobs[0];
 if(i===0)say('juso',`먼저 ${j.n}에 들러요. 주소는 ${j.L.road} ${j.L.no}번! ${UPK()} 꾹 누르면 노란 화살표를 따라가요.`,7);
 else say('myeong',`이제 ${stnName()}${josa(stnName(),'으로','로')} 가요! ${S.sg.by}${josa(S.sg.by,'을','를')} 타고 ${d.at}${uro(d.at)} 떠나요.`.replace('터미널로로','터미널로'),6);}
// 역 앞 길 안내 : 번호가 작아지는 쪽이 길의 시작
function stnTick(){const X=-43,Z=0;if(S.t>(S.rt||0)||!S.path){S.rt=S.t+.6;S.path=route(H.x,H.z,X,Z);}const d=S.path?plen(S.path):hypot(H.x-X,H.z-Z);S.nav=d>4;const p=ahead(9),w=p?wrap(atan2(p[0]-H.x,p[1]-H.z)-C.yaw):0,on=abs(H.z)<SW;nav(abs(w)<.9?'up':abs(w)>2.3?'back':w>0?'left':'right',`${stnName()}${uro(stnName())} 가요`,`${round(max(10,d)/10)*10} m${on&&H.x>4?` · 지금 ${TW.base+clamp(floor(H.x/20),0,14)*2+1}번쯤`:''}`);if(!S.trip.mid&&on&&H.x<TW.lanes[S.trip.home.lane].x-24&&H.x>40){S.trip.mid=1;say('jijeom','번호가 점점 작아지지요? 길이 시작하는 쪽으로 가고 있는 거예요!',4.6);}}
const stnNear=()=>S.job&&S.job.t==='stn'&&hypot(H.x+43,H.z)<9;
async function depart(){S.lock=true;S.nav=false;H.go=null;act();nav();ui.here.className='';ui.say.className='';ui.goal.className='';$('again').hidden=true;const v=S.sg.by;await fade(1,300);
 // 역 앞에 한 줄로 : 서로 겹치지 않게 자리를 정해 두고, 손을 흔든 다음 문 쪽으로 걸어감
 const X0=-44.6,ZZ=[-3.5,1.5,4.0];H.x=X0;H.z=-1.0;H.h=PI/2-.15;H.v=0;H.mv=0;TR.length=0;FRS.forEach((f,i)=>{f.x=X0-.2;f.z=ZZ[i];f.at=[f.x,f.z];f.h=PI/2-.15;f.look=[f.x+6,f.z+.9];});bars(1);cine([-30.5,3.5,2.6],[-47,2.9,0],[-31.5,3.6,2.4],[-48,3.0,0],3.6,{hold:1});await fade(0,350);say('myeong',S.trip.g.by==='배'?'버스를 타고 바닷가로 가서 배로 갈아타요!':`${S.trip.d.at} 가는 ${v}가 곧 떠나요!`,2.8);SFX.seq([64,67,72],.16,.6);H.wave=1.7;FRS.forEach(f=>f.sm=1.6);await step(1800);
 H.h=-PI/2;H.fw=1;S.dep=.01;FRS.forEach((f,i)=>{f.look=null;f.at=[X0-5,ZZ[i]*.9];});await step(1500);S.dep=0;H.fw=0;await fade(1,350);FRS.forEach(f=>f.at=null);const I=intro();I.G.visible=true;I.env.visible=false;TW.root.visible=false;S.free3=1;S.trip.go=1;await ride();}
// 명소 놀이가 끝난 뒤 : 우표와 선물
async function gain(i){const g=SG[i],nw=!SV.has(i);SV.stamp(i);SV.d.gift=SV.d.gift||{};SV.d.gift[i]=1;SV.put();S.trip=null;SFX.seq([[72,76],[76,79],[79,84]],.13,.8);FX.one('stamp',1,1,.55);const n=GIFT[i];const md=TRIP[i]?MEDAL.indexOf(TRIP[i].pic):-1,all=Object.keys(TRIP).every(k=>SV.has(k))&&!SV.d.master;card(`<div class="sp gn">${md<0?'<canvas id="stp" width="220" height="260"></canvas>':`<i class="md" style="background-position:${md*100/(MEDAL.length-1)}% 0"></i>`}<div id="gf"></div><div><h2>${i?`${g.s} ${md<0?'우표':'훈장'}${md<0?'와':'과'} ${n}${josa(n,'을','를')} 받았어요!`:'하회마을 훈장과 경북 선물 꾸러미를 받았어요!'}</h2><p>${TRIP[i]?`${TRIP[i].at}에서 <b>${TRIP[i].learn}</b>${josa(TRIP[i].learn,'을','를')} 배웠어요.`:''}</p><p class="gd">${nw?`${myName()} 대장, 정말 잘했어요!`:'또 놀러 와 줘서 고마워요!'} 모은 우표 ${SV.n()}장</p></div></div>`,[['다른 고장 가기',()=>{cardOff();if(all)master();else toMap();},1]],'low');if($('stp'))stampArt($('stp'),g);$('gf').append(giftArt(i));}
// 엔딩 뒤 더 구경할 때 : 「지도로 가기」를 누르면 선물부터 받음
function leave(){const i=S.due;S.due=undefined;if(i!==undefined&&VL){$('again').hidden=true;gain(i);}else toMap();}
// 명소 아홉 곳을 모두 다녀오면 한 번만
const MEDAL=['hahoe','woryeong','samgang','hwangnyong','dokdo','seonbi','gimcheon','chilgok','master'];
function master(){SV.d.master=1;SV.put();SFX.seq([[57,64,69],[60,67,72],[64,69,76],[69,76,81]],.25,1.8,.12);card(`<div class="sp gn"><i class="md" style="background-position:100% 0"></i><div><h2>${myName()} 대장, 으뜸 훈장!</h2><p>명소 아홉 곳을 모두 다녀왔어요. 이제 도로명주소라면 누구에게든 알려 줄 수 있어요!</p></div></div>`,[['고마워요!',()=>{cardOff();toMap();},1]],'low');}
// 역 이름판 : 광장 쪽에 세움
function stnSign(){const n=stnName().replace(/^\S+ /,m=>m),t=canvasTex(768,192,(g,w,h)=>{g.fillStyle='#fffdf4';rr(g,4,4,w-8,h-8,26);g.fill();g.fillStyle='#1d4fa0';rr(g,14,14,w-28,h-28,20);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';fitT(g,n,w/2,h/2+4,104,w-90);}),G=new T.Group(),m=new T.Mesh(new T.PlaneGeometry(7.2,1.8),new T.MeshLambertMaterial({map:t,transparent:true,alphaTest:.4,emissive:new T.Color('#ffffff'),emissiveMap:t,emissiveIntensity:.16}));m.position.set(0,4.2,.08);G.add(m);const b=new Bag(1);for(const e of[-2.9,2.9])b.add(new T.CylinderGeometry(.13,.16,4.2,10),mat4(e,2.1,0),'#6b7f86');b.add(new T.BoxGeometry(7.3,1.9,.12),mat4(0,4.2,0),'#e9e2cf');b.mesh(M.c,G);G.position.set(-47.5,.15,-9.5);G.rotation.y=PI/2-.25;if(S.sg.by==='기차')TW.root.add(G);
 if(S.sg.by==='버스')for(const z of[-6.9,6.9]){const o=busMake(9);o.position.set(-56.6,.3,z);o.rotation.y=PI/2;TW.root.add(o);}}
