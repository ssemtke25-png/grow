// 02. 메인 화면과 여는 화면의 배경음악 (9.2.8) — menu.html · index.html 이 함께 씀
//   게임이 열리면 63_music.js 가 같은 자리에서 이어받음 (화면이 바뀌어도 하던 데서 이어짐)
//   브라우저는 한 번 누르기 전에는 소리를 막을 수 있음 → 막혔으면 ready() 가 false
// 창을 내렸거나 다른 창·다른 탭을 보고 있으면 참 → 소리를 모두 멈춤. 돌아오면 하던 데서 이어짐
const AWAY=()=>document.hidden||!document.hasFocus();
const onAway=f=>{let w=false,t=0;const go=()=>{clearTimeout(t);t=setTimeout(()=>{const v=AWAY();if(v!==w){w=v;f(v);}},v0()?150:0);},v0=()=>AWAY();for(const e of['blur','focus'])addEventListener(e,go);document.addEventListener('visibilitychange',go);};
const GBGM=(()=>{let C=null,cur=null,seq=0;const V=()=>typeof GAME_V!=='undefined'?GAME_V:GROW.ver;
  const get=(k,d)=>{try{return localStorage.getItem(k)??d;}catch(e){return d;}},on=()=>get('grow_music','1')!=='0';
  const vol=()=>{let v=.7;try{const o=JSON.parse(get('grow_radio','{}'));if(typeof o.vol==='number')v=o.vol;}catch(e){}return .275*v/.7;};
  const ctx=()=>{if(!C)try{C=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}return C;};
  const pos=()=>{if(!cur||!cur.n||C.state!=='running')return null;return{k:cur.k,p:(cur.at+C.currentTime-cur.t)%cur.len,t:Date.now()};};
  const put=o=>{try{o?sessionStorage.setItem('grow_bgm_go',JSON.stringify(o)):sessionStorage.removeItem('grow_bgm_go');}catch(e){}};
  const last=()=>{try{const o=JSON.parse(sessionStorage.getItem('grow_bgm_go')||'null');return o&&Date.now()-o.t<60000?o:null;}catch(e){return null;}};
  function stop(d=1){seq++;const c=cur;cur=null;if(!c||!c.n)return;const t=C.currentTime;c.g.gain.cancelScheduledValues(t);c.g.gain.setTargetAtTime(0,t,d/3);try{c.n.stop(t+d*1.6);}catch(e){}}
  function play(k,at=0){if(!on()||!ctx())return;if(cur&&cur.k===k)return;const old=cur,my=++seq;const c=cur={k,at,len:60};
    fetch(`data/game/ost/${k}.mp3?v=${V()}`).then(q=>{if(!q.ok)throw new Error(q.status);return q.arrayBuffer();}).then(b=>new Promise((y,n)=>C.decodeAudioData(b,y,n))).then(b=>{if(my!==seq)return;const d=b.getChannelData(0),R=b.sampleRate;let i=0;while(i<R&&Math.abs(d[i])<.003)i++;const s=Math.max(0,i/R-.026);c.len=Math.min(60,b.duration-s);
      const n=C.createBufferSource(),g=C.createGain(),t=C.currentTime;n.buffer=b;n.loop=true;n.loopStart=s;n.loopEnd=s+c.len;g.gain.setValueAtTime(0,t);g.gain.setTargetAtTime(vol(),t,.35);n.connect(g);g.connect(C.destination);n.start(t,s+at%c.len);c.n=n;c.g=g;c.t=t;if(old&&old.n){old.g.gain.cancelScheduledValues(t);old.g.gain.setTargetAtTime(0,t,.4);try{old.n.stop(t+2.4);}catch(e){}}}).catch(e=>{console.warn('배경음악',e);if(cur===c)cur=null;});}
  const level=()=>{if(cur&&cur.g)cur.g.gain.setTargetAtTime(vol(),C.currentTime,.25);};onAway(v=>{if(C)(v?C.suspend():C.resume()).catch(()=>{});});
  // 소리를 낼 수 있는 화면인지 (0.3초까지 기다려 봄)
  const ready=()=>new Promise(r=>{if(!on()||!ctx())return r(true);if(C.state==='running')return r(true);C.resume().catch(()=>{});let n=0;const t=setInterval(()=>{if(C.state==='running'||++n>6){clearInterval(t);r(C.state==='running');}},50);});
  addEventListener('pagehide',()=>{if(cur)put(pos());stop(.1);});
  return{on,ready,play,stop,level,pos,last,put,wake(){const c=ctx();return c?c.resume().catch(()=>{}):Promise.resolve();},
    set(v,k){try{localStorage.setItem('grow_music',v?'1':'0');}catch(e){}if(v){this.wake();play(k||'morning');}else stop(.6);},get ctx(){return C;},get now(){return cur&&cur.n?cur.k:null;}};})();
