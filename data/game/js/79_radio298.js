// ════════════════════════════════════════════════════════════════
// 79. 라디오 (2.9.8) — 잔잔한 음악 · 클래식 · 마을 소식 · 오르골(예전 배경음악)
//   녹음한 음악 파일이 없음 : 악기 소리 하나(inst.mp3)를 음표(songs.json)대로 그때그때 연주 → 곡이 늘어도 용량은 거의 그대로
//   처음에는 꺼져 있음 · 한 번 켜면 그다음부터 기차·차·배를 탈 때 저절로 켜지고, 내리면 다시 조용해짐 · 켜기 전에는 아무것도 안 받음
// ════════════════════════════════════════════════════════════════
const RADIO=(()=>{
 const CH=[{k:'heal',n:'잔잔한 음악',s:'음악'},{k:'classic',n:'클래식',s:'클래식'},{k:'news',n:'마을 소식',s:'소식'},{k:'orgel',n:'오르골',s:'오르골'}];
 const S={on:false,ch:0,vol:.7,auto:true,used:false,cap:true};try{const o=JSON.parse(localStorage.getItem('grow_radio')||'{}');for(const k of['ch','vol','auto','used'])if(typeof o[k]===typeof S[k])S[k]=o[k];}catch(e){}
 S.ch=Math.max(0,Math.min(3,S.ch|0));S.vol=Math.max(0,Math.min(1,S.vol));
 const keep=()=>{try{localStorage.setItem('grow_radio',JSON.stringify({ch:S.ch,vol:S.vol,auto:S.auto,used:S.used}));}catch(e){}};
 let C=null,bus,duck,D=null,loading=null,P=null,rode=false,hist=[],shift=0;
 const REL={p:.35,h:.9,g:.8,b:1.2,f:.22,d:.24,s:.7,k:.1,c:.1,t:.1},ATT={s:.16,f:.02,d:.03},AMP={p:1,h:.95,g:.95,b:.9,f:.95,d:.9,s:.8,k:.9,c:.5,t:.5},level=()=>2*Math.pow(S.vol,1.5);

 // ── 1. 소리 준비 : 처음 켤 때 한 번만 받음 ──
 function ctx(){if(C)return C;try{const K=window.AudioContext||window.webkitAudioContext;try{C=new K({latencyHint:'playback',sampleRate:24000});}catch(e){C=new K();}bus=C.createGain();bus.gain.value=level();duck=C.createGain();const lim=C.createDynamicsCompressor();lim.threshold.value=-9;lim.ratio.value=8;lim.knee.value=6;lim.attack.value=.004;lim.release.value=.2;duck.connect(bus);bus.connect(lim);lim.connect(C.destination);}catch(e){C=null;}return C;}
 function get(){if(D)return Promise.resolve(D);if(loading)return loading;const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,u=f=>fetch(`data/game/radio/${f}?v=${GAME_V}`).then(r=>{if(!r.ok)throw new Error(f);return r;});
  loading=Promise.all([u('songs.json').then(r=>r.json()),u('inst.mp3').then(r=>r.arrayBuffer()).then(b=>new O(2,1,24000).decodeAudioData(b))]).then(([j,b])=>{const x=b.getChannelData(0),n=Math.min(x.length,b.sampleRate*.18|0);let m=0,at=0;for(let i=0;i<n;i++)if(Math.abs(x[i])>m){m=Math.abs(x[i]);at=i;}shift=at/b.sampleRate-.05;
   const inst={};for(const k in j.i)inst[k]={loop:j.i[k].loop,at:Array.from({length:128},(_,m)=>j.i[k].n.reduce((a,q)=>Math.abs(q[0]-m)<Math.abs(a[0]-m)?q:a))};return D={b,inst,songs:j.s,A:new Map([...j.a].map((c,i)=>[c,i])),N:j.a.length};}).catch(e=>{loading=null;throw e;});return loading;}
 function score(s){if(s.ev)return s.ev;const{A,N}=D,E=[],q=s.e;let t=0;for(let i=0;i+6<q.length;i+=7){t+=A.get(q[i])*N+A.get(q[i+1]);E.push([t/100,q[i+2],A.get(q[i+3])+21,(A.get(q[i+4])*N+A.get(q[i+5]))/100,(A.get(q[i+6])+.5)/N]);}return s.ev=E;}

 // ── 2. 연주 ──
 function note(e,t){const[,k,m,d,v]=e,I=D.inst[k],q=I.at[m],n=C.createBufferSource(),g=C.createGain(),r='kct'.includes(k)?1:Math.pow(2,(m-q[0])/12),a=q[1]+shift,p=AMP[k]*Math.pow(v,1.35),z=ATT[k]||0,rel=REL[k];n.buffer=D.b;n.playbackRate.value=r;
  if(z){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+z);}else g.gain.setValueAtTime(p,t);g.gain.setTargetAtTime(0,t+Math.max(d,z+.02),rel/4.6);n.connect(g);g.connect(P.g);
  if(I.loop){n.loop=true;n.loopStart=a+I.loop[0];n.loopEnd=a+I.loop[1];n.start(t,a);n.stop(t+d+rel*1.2);}else{n.start(t,a,q[2]);n.stop(t+Math.min(q[2]/r,d+rel*1.2));}
  P.live.add(n);n.onended=()=>{n.disconnect();g.disconnect();P&&P.live.delete(n);};}
 function play(s,off=0,fade=.05){hush(.4);const g=C.createGain();g.gain.setValueAtTime(0,C.currentTime);g.gain.linearRampToValueAtTime(s.g,C.currentTime+Math.max(.05,fade));g.connect(duck);const ev=score(s);let i=0;while(i<ev.length&&ev[i][0]<off)i++;P={s,g,ev,i,t0:C.currentTime+.35-off,live:new Set()};hist=hist.filter(x=>x!==s.id).concat(s.id).slice(-24);draw();}
 function hush(f=.6){const q=P;P=null;if(!q)return;const t=C.currentTime;q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,f/3);for(const n of q.live)try{n.stop(t+f+.1);}catch(e){}setTimeout(()=>q.g.disconnect(),f*1000+900);}
 const list=()=>{const k=CH[S.ch].k;return D.songs.filter(s=>k==='news'||s.c===k);};
 // 지금 시각에 어울리는 곡을 조금 더 자주 · 최근에 튼 곡은 뒤로
 function pick(){const L=list(),h=(gameMin/60)%24,m=GD(Math.floor(gameMin/1440)).m,w=h<6||h>=20?'밤':h<9?'아침':h<17?'낮':'저녁',old=hist.slice(-Math.max(1,L.length-3)),F=L.filter(s=>!old.includes(s.id)),B=[];for(const s of F.length?F:L)for(let q=(s.m===w?3:1)+(s.m==='겨울'&&(m===12||m<3)?2:0);q>0;q--)B.push(s);return B[Math.random()*B.length|0];}
 function next(){if(!S.on||!D||CH[S.ch].k==='orgel')return;play(pick(),0,.05);}
 function tick(){if(!S.on||!C||!D||!P)return;if(C.state!=='running')return;const now=C.currentTime,to=now+(document.hidden?3.2:1.6);while(P.i<P.ev.length){const e=P.ev[P.i],t=P.t0+e[0];if(t>to)break;P.i++;if(t>=now-.02||(D.inst[e[1]].loop&&t+e[3]>now+.5))note(e,Math.max(now,t));}
  if(P.i>=P.ev.length&&now>P.t0+P.s.s+1.4)next();else if(panel&&!panel.hidden)bar.style.width=Math.max(0,Math.min(100,(now-P.t0)/P.s.s*100))+'%';}
 setInterval(tick,400);
 function tune(){const n=C.sampleRate*.5|0,b=C.createBuffer(1,n,C.sampleRate),x=b.getChannelData(0);let y=0;for(let i=0;i<n;i++){y=y*.55+(Math.random()*2-1)*.45;x[i]=y*Math.sin(Math.PI*i/n)*(.6+.4*Math.sin(i/900));}const s=C.createBufferSource(),g=C.createGain();s.buffer=b;g.gain.value=.05;s.connect(g);g.connect(bus);s.start();}   // 채널 돌리는 소리 (치지직)

 // ── 3. 켜고 끄기 ──
 async function on(o={}){if(S.on)return;S.on=true;if(!o.auto){S.used=true;rode=false;}keep();const orgel=CH[S.ch].k==='orgel';draw();if(orgel){bgm(true);return;}if(!ctx()){S.on=false;toast('이 브라우저에서는 라디오 소리를 낼 수 없어요');draw();return;}if(C.state==='suspended')C.resume().catch(()=>{});
  try{await get();}catch(e){S.on=false;toast('라디오 소리를 받지 못했어요 · 잠시 뒤 다시 켜 주세요');draw();return;}if(!S.on||P||CH[S.ch].k==='orgel')return;const s=o.song&&D.songs.find(x=>x.id===o.song);if(s)play(s,o.at||0,2.5);else{if(!o.auto)tune();play(pick(),0,o.auto?2:.6);}talkStart();}
 function off(f=.7){if(!S.on)return;S.on=false;talkStop();hush(f);bgm(false);draw();}
 function bgm(v){if(BGM===v)return;BGM=v;localStorage.setItem('grow_bgm','0');if(v){audio();if(AC&&AC.state==='suspended')AC.resume();}}
 function channel(i){if(i===S.ch&&S.on)return;S.ch=i;keep();if(!S.on)return on();talkStop();const k=CH[i].k;if(k==='orgel'){hush(.5);bgm(true);draw();return;}bgm(false);if(!C||!D){S.on=false;return on();}tune();const L=list();if(!P||!L.includes(P.s))play(pick(),0,.6);talkStart();draw();}
 function volume(v){S.vol=v;keep();if(C)bus.gain.setTargetAtTime(level(),C.currentTime,.05);MUSIC.vol(v/.7);}
 for(const e of['pointerdown','keydown'])addEventListener(e,()=>{if(S.on&&C&&C.state==='suspended')C.resume().catch(()=>{});},{passive:true});

 // ── 4. 타고 내릴 때 · 다른 시군으로 넘어갈 때 ──
 const riding=()=>(PLAY.on&&!!PLAY.car)||(grow270.active()&&grow270.kind()!=='fireworks')||!!TRAVEL.sailing;let was=false;
 function rideTick(){const r=riding();if(r===was)return;was=r;if(r){rideBtn();if(S.used&&S.auto&&!S.on){rode=true;on({auto:1}).then(()=>{if(S.on&&rode)toast('📻 '+CH[S.ch].n+'을 틀었어요'.replace('을',josa(CH[S.ch].n,'을','를')));});}}else if(rode&&S.on&&!TRAVEL.leaving){rode=false;off(2.2);}draw();}
 setInterval(rideTick,500);
 addEventListener('pagehide',()=>{try{if(S.on)sessionStorage.setItem('grow_radio_go',JSON.stringify({t:Date.now(),ch:S.ch,rode,song:P&&P.s.id,at:P&&C?Math.max(0,C.currentTime-P.t0):0}));else sessionStorage.removeItem('grow_radio_go');}catch(e){}});
 function resume(){let o=null;try{o=JSON.parse(sessionStorage.getItem('grow_radio_go')||'null');sessionStorage.removeItem('grow_radio_go');}catch(e){}if(!o||Date.now()-o.t>90000)return;S.ch=o.ch|0;rode=!!o.rode;was=rode;const r=rode;on({auto:1,song:o.song,at:o.at});rode=r;}

 // ── 5. 마을 소식 : 게임에서 일어난 일을 읽어 줌 (목소리가 없으면 자막만) ──
 const josa=(w,a,b)=>{const c=(w||'').replace(/[^가-힣0-9]/g,'').slice(-1),n=c.charCodeAt(0);return /[0-9]/.test(c)?('013678'.includes(c)?a:b):n>=0xac00&&(n-0xac00)%28?a:b;};
 const clean=t=>String(t).replace(/[\p{Extended_Pictographic}\u200d\ufe0f\u20e3]/gu,'').replace(/<[^>]*>/g,'').replace(/^\s*\[[^\]]*\]\s*/,'').replace(/\s+·\s+/g,', ').replace(/\s{2,}/g,' ').trim();
 const read=new WeakSet(),made=[],arrive=[];let tok=0,said=[],cap=null,capT=0,voice=null;const mum=new Set();   // 소리가 안 나온 목소리 (인터넷 목소리가 막힌 곳) → 다음부터 다른 목소리로
 {const _a=addBuilt;addBuilt=function(k,i0,j0,rot,anim=true){const o=_a.apply(this,arguments);if(o&&anim&&!LOADING&&B[k]&&!B[k].deco){made.push(o);if(made.length>30)made.shift();}return o;};}
 const wait=new WeakMap();setInterval(()=>{if(!S.on||CH[S.ch].k!=='news'||document.hidden)return;for(const t of Rail257.trains()){const w=t.wait>0;if(w&&wait.get(t)===false){const K=TRAIN297.KIND[t.kind],n=t.ln?t.ln.my?(t.names&&t.names.length===1?t.names[0]:t.name+' 역'):RAIL290.STN():'경북도청역',x=K?K.n:'기차';if(n){arrive.push(`방금 ${n}에 ${x}${josa(x,'이','가')} 들어왔어요.`);if(arrive.length>3)arrive.shift();}}wait.set(t,w);}},900);
 const DOW=['일','월','화','수','목','금','토'],JUSO=['도로명주소는 도로 이름과 건물번호로 이루어져요. 도로 이름만 알아도 찾아가기가 한결 쉬워요.','도로는 넓은 차례로 대로, 로, 길이라고 불러요. 폭이 40미터 이상이거나 왕복 8차로 이상이면 대로예요.','건물번호는 도로가 시작되는 곳에서 끝나는 쪽으로 가면서 커져요. 왼쪽은 홀수, 오른쪽은 짝수예요.','건물번호에 10미터를 곱하면 도로가 시작된 곳에서 얼마나 왔는지 알 수 있어요. 50번이면 500미터쯤이에요.','도로는 서쪽에서 동쪽으로, 남쪽에서 북쪽으로 번호가 커지는 것이 기본이에요.','원룸이나 다가구주택도 동, 층, 호를 상세주소로 받을 수 있어요. 시청이나 군청에 신청하면 돼요.','버스 정류장이나 옥외 대피장소처럼 건물이 아닌 곳에도 주소가 있어요. 사물주소라고 불러요.','산이나 강가에서 길을 잃으면 노란 국가지점번호판을 찾아보세요. 그 번호를 알려 주면 구조대가 금방 찾아와요.','우편번호 다섯 자리는 국가기초구역 번호예요. 동네를 작은 구역으로 나누어 붙인 번호랍니다.','급할 때 여기가 어디인지 모르겠으면 가까운 건물번호판을 읽어 주세요. 도로 이름과 번호면 충분해요.','우리 마을 건물번호판은 위에 번호가, 아래에 도로 이름이 적혀 있어요.'];
 const spots=()=>built.filter(o=>o.t>=1&&o.road&&['공원','cafe','park','bakery','library','museum','play','hanokCafe','market'].some(k=>o.k===k||(B[o.k].cat==='fun'&&!B[o.k].deco)));
 function clock(){const d=GD(Math.floor(gameMin/1440)),h=Math.floor((gameMin/60)%24),m=Math.floor(gameMin%60);return `${d.m}월 ${d.dd}일 ${DOW[d.dow]}요일, ${h<12?'오전':'오후'} ${h%12||12}시${m>=10?' '+(m-m%10)+'분':''}`;}
 const snowy=d=>{const m=GD(d).m;return (m===12||m<=2)&&hashN(d*13+5)%3===0;};
 function sky(){const h=(gameMin/60)%24,late=h>=17,d=Math.floor(gameMin/1440)+(late?1:0),w=WX(d),n=late?'내일은':'오늘은',hr=x=>x===0?'자정':x<12?`오전 ${x}시`:x===12?'낮 12시':x>=24?'밤늦게':`오후 ${x-12}시`;if(snowy(d))return n+' 눈 소식이 있어요. 길이 미끄러우니 천천히 다니세요.';if(!w.rain)return n+' 맑아요. 산책하기 좋은 날이에요.';return w.h1-w.h0>=24?`${n} 하루 내내 비가 와요. 우산 꼭 챙기세요.`:`${n} ${hr(w.h0)}부터 ${hr(w.h1)}${w.h1>=24?'':'쯤'}까지 비가 와요. ${w.storm?'천둥도 칠 수 있으니 조심하세요.':'우산 챙기세요.'}`;}
 function fresh(){const L=[];while(arrive.length&&L.length<1)L.push(arrive.pop());arrive.length=0;const M=made.splice(0).filter(o=>built.includes(o)&&o.road);if(M.length){const o=M[M.length-1],n=B[o.k].n,a=addrText(o),q=a==='주소 없음'?'':a+'에 ';L.push(M.length>1?`${q}${n}${josa(n,'을','를')} 비롯해 새 건물 ${M.length}채가 들어섰어요.`:`${q}${n}${josa(n,'이','가')} 새로 들어섰어요.`);}
  for(const n of NEWS){if(L.length>=3)break;if(read.has(n))continue;read.add(n);const t=clean(n.t);if(t&&t.length<90)L.push(n.ic==='💬'?t.replace(/^(.*?) : 「(.*)」$/,'주민 $1님의 한마디예요. $2'):/[.!?요]$/.test(t)?t.replace(/요$/,'요.'):t+'.');}return L;}
 function extra(){const K=[()=>JUSO[Math.random()*JUSO.length|0],()=>JUSO[Math.random()*JUSO.length|0],()=>`지금 마을에는 ${POP.toLocaleString()}명이 살고 있어요.`+(HAP!=null&&HAP>=70?` 만족도는 ${HAP}점, 살기 좋다는 이야기가 많아요.`:''),sky,()=>{const L=spots(),o=L[Math.random()*L.length|0];if(!o)return'';const n=B[o.k].n,a=addrText(o);return a==='주소 없음'?'':`오늘의 나들이 추천은 ${a}, ${n}${josa(n,'이에요','예요')}. 한번 들러 보세요.`;}];
  for(let q=0;q<8;q++){const t=K[Math.random()*K.length|0]();if(t&&!said.includes(t))return t;}return JUSO[0];}
 const nap=(ms,my)=>new Promise(r=>{const t0=performance.now(),f=()=>my!==tok||performance.now()-t0>=ms?r():setTimeout(f,Math.min(250,ms));f();});
 function pickVoice(){try{const V=speechSynthesis.getVoices().filter(v=>/^ko/i.test(v.lang)&&!mum.has(v.voiceURI));voice=V.find(v=>/natural|neural|online|sunhi/i.test(v.name))||V.find(v=>v.localService)||V[0]||null;}catch(e){voice=null;}return voice;}
 if('speechSynthesis'in window)try{speechSynthesis.getVoices();speechSynthesis.addEventListener('voiceschanged',pickVoice);}catch(e){}
 function say(t,my){return new Promise(res=>{if(my!==tok)return res();said.push(t);if(said.length>10)said.shift();caption(t);const est=1100+t.length*165;let done=false,go=false;const end=()=>{if(done)return;done=true;res();};
  if(!('speechSynthesis'in window)||!pickVoice()||S.vol<.02){nap(est,my).then(end);return;}
  const u=new SpeechSynthesisUtterance(t);u.voice=voice;u.lang='ko-KR';u.rate=.98;u.pitch=1.02;u.volume=Math.min(1,.35+S.vol*.75);u.onstart=()=>{go=true;};u.onend=()=>nap(260,my).then(end);u.onerror=e=>{if(!go&&my===tok&&e.error!=='canceled'&&e.error!=='interrupted')mum.add(u.voice.voiceURI);nap(go?200:est,my).then(end);};say.u=u;try{speechSynthesis.speak(u);}catch(e){nap(est,my).then(end);return;}
  nap(3500,my).then(()=>{if(!go&&!done&&my===tok){mum.add(u.voice.voiceURI);try{speechSynthesis.cancel();}catch(e){}nap(Math.max(400,est-3500),my).then(end);}});nap(est*2.4+4000,my).then(end);});}
 async function talk(L,my){if(!L.length)return;duck.gain.setTargetAtTime(.26,C.currentTime,.35);await nap(700,my);for(const t of L){if(my!==tok)break;await say(t,my);}if(my===tok){caption('');duck.gain.setTargetAtTime(1,C.currentTime,.8);}}
 async function talkStart(){if(CH[S.ch].k!=='news')return;const my=++tok;said=[];const tv=built.some(o=>o.k==='tv'&&o.t>=1);await nap(2600,my);if(my!==tok)return;await talk([`${tv?'새싹방송, ':''}${PN} 마을 라디오예요. 지금은 ${clock()}${josa(clock(),'이에요','예요')}.`,sky(),...fresh().slice(0,2),'도로명주소 한마디. '+JUSO[Math.random()*JUSO.length|0]],my);
  while(my===tok&&S.on){const t0=performance.now();while(my===tok&&performance.now()-t0<(arrive.length||made.length?26000:46000))await nap(1500,my);if(my!==tok)break;if(document.hidden&&!voice)continue;const L=fresh();if(L.length<2)L.push(extra());await talk(L,my);}}
 function talkStop(){tok++;caption('');try{speechSynthesis.cancel();}catch(e){}if(C)duck.gain.setTargetAtTime(1,C.currentTime,.4);}
 function caption(t){if(!cap){cap=document.createElement('div');cap.id='radioCap';cap.setAttribute('role','status');document.body.append(cap);}clearTimeout(capT);if(t){cap.textContent=t;cap.classList.add('on');}else cap.classList.remove('on');}

 // ── 6. 모양 : 나무 라디오 하나 ──
 const st=document.createElement('style');st.textContent=`
#bMus svg{width:24px;height:24px;display:block}#bMus.play{color:#a4552b}#bMus .rw{opacity:.25}#bMus.play .rw{opacity:1}
#radioBox{position:fixed;right:12px;bottom:92px;width:324px;z-index:60;font-family:inherit;color:#4a3324;user-select:none;filter:drop-shadow(0 10px 18px rgba(60,38,20,.34))}#radioBox[hidden]{display:none}
#radioBox svg.bd{position:absolute;inset:0;width:100%;height:100%}#radioBox .in{position:relative;height:214px}
#radioBox .dial{position:absolute;left:112px;top:32px;width:188px;height:70px;padding:9px 12px 0;box-sizing:border-box;overflow:hidden;color:#6b4a2f;transition:color .4s}
#radioBox .dial b{display:block;font-size:15px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#radioBox .dial small{display:block;font-size:11.5px;margin-top:2px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#radioBox .pg{position:absolute;left:12px;right:12px;bottom:9px;height:2px;background:rgba(107,74,47,.22)}#radioBox .pg i{display:block;height:2px;width:0;background:#b8532c}
#radioBox .keys{position:absolute;left:112px;top:112px;width:188px;display:flex;gap:3px}#radioBox .keys button{flex:1;height:32px;border:0;padding:0;font:600 12px/1 inherit;font-family:inherit;color:#5b3c26;background:linear-gradient(#fff6e2,#ead4ad);box-shadow:0 3px 0 #a97a4c,0 4px 6px rgba(60,34,14,.35);border-radius:3px;cursor:pointer}
#radioBox .keys button[aria-pressed=true]{background:linear-gradient(#e0793f,#c95f2b);color:#fff;box-shadow:0 1px 0 #8a3f1c;transform:translateY(2px)}
#radioBox .low{position:absolute;left:20px;right:20px;top:153px;display:flex;align-items:center;gap:10px}#radioBox .low button{border:0;background:none;padding:4px 2px;font:600 12.5px/1 inherit;font-family:inherit;color:#fff3dc;cursor:pointer}
#radioBox .pw{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff2d6,#d9b27a 60%,#a97840)!important;box-shadow:0 2px 5px rgba(50,28,10,.5);color:#5b3c26!important;font-size:15px!important;flex:none}
#radioBox input[type=range]{flex:1;min-width:0;height:18px;accent-color:#e88a4a;cursor:pointer}#radioBox label{position:absolute;left:24px;bottom:11px;font-size:11.5px;color:#fbe6c6;display:flex;align-items:center;gap:5px;cursor:pointer}#radioBox label input{accent-color:#e88a4a;margin:0}
#radioBox .x{position:absolute;right:8px;top:2px;border:0;background:none;color:#fbe6c6;font-size:15px;padding:6px 8px;cursor:pointer}#radioBox .hd{position:absolute;left:22px;top:9px;font-size:12px;font-weight:700;color:#fbe6c6;letter-spacing:.04em}
#radioBox button:focus-visible,#radioBox input:focus-visible{outline:2px solid #fff;outline-offset:1px}#radioBox .cn{animation:none;transform-origin:62px 82px}#radioBox.lit .glass{fill:#ffedbd}#radioBox.lit .lamp{opacity:1}
#radioCap{position:fixed;left:50%;bottom:118px;transform:translateX(-50%);max-width:min(760px,86vw);padding:9px 18px;background:rgba(48,34,24,.84);color:#fff6e6;font-size:16px;line-height:1.5;text-align:center;border-radius:4px;opacity:0;transition:opacity .3s;pointer-events:none;z-index:58;word-break:keep-all}#radioCap.on{opacity:1}
body.grow270-travel #radioBox{bottom:auto;top:84px}body.grow270-travel #radioCap{bottom:214px}body.grow271-hide #radioCap{bottom:40px}
@media(max-width:640px){#radioBox{right:6px;transform:scale(.92);transform-origin:right bottom}#radioCap{font-size:14px}}`;document.head.append(st);
 const ICO='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11 21 5"/><rect x="4" y="11" width="24" height="16" rx="3" fill="#fff2d8"/><circle cx="11.5" cy="19" r="4.2" fill="#e8a25c"/><path d="M19 16h5M19 22h5"/><path class="rw" d="M24.5 3.5c1.6.8 2.7 2 3.2 3.8"/></svg>';
 let panel=null,bar=null,ti,by,keysEl,pw,vol,au,bRide=null;const b=document.getElementById('bMus');
 function build(){panel=document.createElement('div');panel.id='radioBox';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','라디오');let dots='';for(let r=0;r<6;r++)for(let a=0;a<(r?r*6:1);a++){const t=a/(r*6||1)*6.283;dots+=`<circle cx="${(62+Math.cos(t)*r*6.4).toFixed(1)}" cy="${(88+Math.sin(t)*r*6.4).toFixed(1)}" r="1.9"/>`;}
  panel.innerHTML=`<div class="in"><svg class="bd" viewBox="0 0 324 214" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="rdW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9763f"/><stop offset=".5" stop-color="#9c5d30"/><stop offset="1" stop-color="#7c4522"/></linearGradient><linearGradient id="rdF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e2bb"/><stop offset="1" stop-color="#e2c08a"/></linearGradient><radialGradient id="rdL"><stop offset="0" stop-color="#fff6cf" stop-opacity=".95"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>
<rect x="22" y="208" width="30" height="6" rx="2" fill="#4d2a14"/><rect x="272" y="208" width="30" height="6" rx="2" fill="#4d2a14"/><rect x="1" y="1" width="322" height="209" rx="20" fill="url(#rdW)"/><g stroke="#6d3b1b" stroke-opacity=".28" fill="none"><path d="M6 14c90-6 200 8 312-2M4 206c100-7 210 6 316-3M5 190c80 5 230-6 314 2M8 175c120-6 180 5 306-3"/></g><rect x="4" y="3.5" width="316" height="2" rx="1" fill="#ffdcae" opacity=".45"/>
<rect x="14" y="26" width="296" height="126" rx="9" fill="#5d3317"/><rect x="16" y="28" width="292" height="122" rx="8" fill="url(#rdF)"/><circle cx="62" cy="88" r="42" fill="#8b5a33"/><circle cx="62" cy="88" r="39.5" fill="#c99a5f"/><g fill="#6d4424">${dots}</g>
<rect x="110" y="30" width="192" height="74" rx="5" fill="#8b5a33"/><rect class="glass" x="112" y="32" width="188" height="70" rx="4" fill="#eadab8" style="transition:fill .5s"/><ellipse class="lamp" cx="206" cy="102" rx="110" ry="46" fill="url(#rdL)" opacity="0" style="transition:opacity .5s"/><path d="M116 34h120l-26 30h-94z" fill="#fff" opacity=".22"/></svg>
<span class="hd">라디오</span><button class="x" type="button" aria-label="라디오 창 닫기">✕</button><div class="dial"><b></b><small></small><div class="pg"><i></i></div></div><div class="keys" role="group" aria-label="채널"></div><div class="low"><button class="pw" type="button"></button><button class="nx" type="button">다음 곡</button><input type="range" min="0" max="100" aria-label="소리 크기"></div><label><input type="checkbox">기차나 차를 타면 저절로 켜기</label></div>`;document.body.append(panel);
  const q=s=>panel.querySelector(s);ti=q('.dial b');by=q('.dial small');bar=q('.pg i');keysEl=q('.keys');pw=q('.pw');vol=q('input[type=range]');au=q('label input');CH.forEach((c,i)=>{const k=document.createElement('button');k.type='button';k.textContent=c.s;k.title=c.n;k.onclick=()=>channel(i);keysEl.append(k);});
  q('.x').onclick=()=>{panel.hidden=true;};pw.onclick=()=>S.on?(rode=false,off()):on();q('.nx').onclick=()=>{if(!S.on)on();else if(CH[S.ch].k!=='orgel'&&D)play(pick(),0,.3);};vol.value=Math.round(S.vol*100);vol.oninput=()=>volume(vol.value/100);au.checked=S.auto;au.onchange=()=>{S.auto=au.checked;if(S.auto)S.used=true;keep();};
  panel.addEventListener('pointerdown',e=>e.stopPropagation());panel.addEventListener('keydown',e=>e.stopPropagation());}
 function open(v){if(!panel)build();panel.hidden=v===undefined?!panel.hidden:!v;draw();}
 function draw(){if(b){b.classList.toggle('play',S.on);b.classList.toggle('on',S.on);b.title=S.on?'라디오 : '+CH[S.ch].n+(P?' · '+P.s.n:''):'라디오';b.setAttribute('aria-label',b.title);}if(bRide)bRide.classList.toggle('on',S.on);if(!panel)return;panel.classList.toggle('lit',S.on);pw.textContent=S.on?'■':'▶';pw.setAttribute('aria-label',S.on?'라디오 끄기':'라디오 켜기');[...keysEl.children].forEach((k,i)=>k.setAttribute('aria-pressed',S.on&&i===S.ch));
  const g=CH[S.ch].k==='orgel';ti.textContent=!S.on?'꺼져 있어요':g?MUSIC.now()||'마을 오르골':P?P.s.n:'소리를 받고 있어요…';by.textContent=!S.on?CH[S.ch].n+' · 단추를 누르면 켜져요':g?'시간과 날씨에 맞춰 바뀌어요':P?(CH[S.ch].k==='news'?'마을 소식 · ':'')+(P.s.by==='GROW'?'우리 게임 음악':P.s.by):CH[S.ch].n;if(!P)bar.style.width='0';}
 if(b){b.innerHTML=ICO+'<small>라디오</small>';b.onclick=()=>open();}
 function rideBtn(){if(bRide)return;const t=document.getElementById('grow270travel');if(!t)return;bRide=document.createElement('button');bRide.type='button';bRide.textContent='📻 라디오';bRide.onclick=()=>open();t.insertBefore(bRide,[...t.children].find(x=>/사진/.test(x.textContent))||null);}
 MUSIC.vol(S.vol/.7);setInterval(()=>{if(S.on&&CH[S.ch].k==='orgel')draw();},3000);setTimeout(resume,600);
 return{on,off,open,channel,next,josa,get S(){return S;},get P(){return P;},get C(){return C;},get out(){return bus;},get D(){return D;},get shift(){return shift;},_say:()=>({fresh:fresh(),extra:extra(),sky:sky(),clock:clock()}),toggle:()=>S.on?off():on(),names:()=>D?D.songs.map(s=>s.n):[]};
})();
