// ════════════════════════════════════════════════════════════════
// 63. 배경음악 (0.9.8) — 시간과 날씨에 맞춰 곡이 바뀜 · 9.2.7 부터 지은 곡 다섯(data/game/ost), 못 받으면 코드로 연주
//   아침(6~10시) 오르골 · 낮(10~17시) 마림바 · 저녁(17~20시) 칼림바 · 밤(20~6시) 오르골 자장가 · 비 오는 낮 = 마림바 빗방울
//   곡이 바뀔 때는 마디가 끝나는 곳에서 2초 동안 줄였다가 새 곡으로 · 「🎵 배경음악」 단추(저장 창)로 켜고 끔
//   가락은 모두 새로 지은 것 (도·레·미·솔·라 오음계)
// ════════════════════════════════════════════════════════════════
const MUSIC=(()=>{
  let MV=1,HV=1,bus=null,dry,wet,cur=null,fading=0,want=null;
  const mtof=m=>440*Math.pow(2,(m-69)/12),NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11},rnd=a=>(Math.random()*2-1)*a;
  const midi=s=>{const m=s.match(/^([A-G])(#|b)?(\d)$/);return 12*(+m[3]+1)+NN[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);};
  function init(){if(bus||!audio())return;bus=AC.createGain();bus.gain.value=0;bus.connect(master);
    const len=AC.sampleRate*2.6,ir=AC.createBuffer(2,len,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.4);}
    const cv=AC.createConvolver();cv.buffer=ir;dry=AC.createGain();dry.gain.value=.8;wet=AC.createGain();wet.gain.value=.38;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;
    dry.connect(bus);wet.connect(lp);lp.connect(cv);cv.connect(bus);}
  function out(n,w=1){n.connect(dry);const g=AC.createGain();g.gain.value=w;n.connect(g);g.connect(wet);}
  function env(g,t,a,p,d){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);}
  function partials(f,t,v,list,w,pan){const sum=AC.createGain();for(const[mul,amp,dec,det]of list){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f*mul*(1+(det||0));env(g,t,.003,v*amp,dec);o.connect(g);g.connect(sum);o.start(t);o.stop(t+dec+.06);}
    if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan||0;sum.connect(p);out(p,w);}else out(sum,w);}
  let NB=null;const noise=()=>{if(NB)return NB;const n=AC.sampleRate*2;NB=AC.createBuffer(1,n,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NB;};
  const INST={
    musicbox(f,t,v,pan){partials(f,t,v*1.9,[[1,.55,1.9],[2,.18,1.1,.0015],[3.01,.08,.6],[4.2,.05,.25],[6.3,.03,.12]],1.1,pan);const n=AC.createBufferSource(),g=AC.createGain(),hp=AC.createBiquadFilter();n.buffer=noise();hp.type='highpass';hp.frequency.value=5000;env(g,t,.001,v*.04,.02);n.connect(hp);hp.connect(g);out(g,.5);n.start(t);n.stop(t+.05);},
    kalimba(f,t,v,pan){partials(f,t,v,[[1,.6,1.4],[2,.06,.5],[5.93,.12,.08],[12.1,.03,.03]],.9,pan);},
    marimba(f,t,v,pan){partials(f,t,v*1.5,[[1,.62,.9],[3.99,.22,.14],[9.9,.05,.04]],1,pan);}};
  function pad(ns,t,dur,v,cut){for(const n of ns){const f=mtof(n);for(const det of[-.004,0,.005]){const o=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter();o.type='triangle';o.frequency.value=f*(1+det);lp.type='lowpass';lp.frequency.value=cut;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/3,t+dur*.35);g.gain.setValueAtTime(v/3,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur+.6);o.connect(lp);lp.connect(g);out(g,1.2);o.start(t);o.stop(t+dur+.7);}}}
  function shaker(t,v){const n=AC.createBufferSource(),g=AC.createGain(),hp=AC.createBiquadFilter();n.buffer=noise();hp.type='highpass';hp.frequency.value=7000;env(g,t,.004,v,.05);n.connect(hp);hp.connect(g);out(g,.3);n.start(t,Math.random());n.stop(t+.1);}
  function drip(t){const o=AC.createOscillator(),g=AC.createGain(),f=1800+Math.random()*1600;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.6,t+.05);env(g,t,.002,.03+Math.random()*.03,.07);o.connect(g);out(g,.8);o.start(t);o.stop(t+.12);}
  const CH={C:['C3','E3','G3'],Am:['A2','C3','E3'],F:['F2','A2','C3'],G:['G2','B2','D3'],Em:['E2','G2','B2'],D:['D3','F#3','A3'],Dm:['D3','F3','A3'],Bb:['Bb2','D3','F3']},cm=c=>CH[c].map(midi);
  const parse=s=>s.trim().split(/\s+/).map(x=>{const[n,d]=x.split(':');return{n:n==='r'?null:midi(n),d:+d};});
  const T={
    morning:{name:'오르골 아침',bpm:96,unit:2,bar:8,inst:'musicbox',chords:['C','Am','F','G','C','Am','F','C'],
      mel:'E5:2 G5:2 A5:2 G5:2 E5:4 C5:2 D5:2 C5:2 D5:2 E5:2 G5:2 D5:6 r:2 E5:2 G5:2 A5:2 C6:2 A5:4 G5:2 E5:2 D5:2 E5:2 G5:2 D5:2 C5:6 r:2',
      bar_(b,t,spb){const c=cm(this.chords[b%8]);pad(c.map(x=>x+12),t,spb*4,.05,1100);for(let k=0;k<4;k++)INST.musicbox(mtof(c[k%3]+24),t+k*spb+spb*.5+rnd(.006),.12,-.3);}},
    day:{name:'마림바 낮',bpm:104,unit:2,bar:8,inst:'marimba',chords:['G','Em','C','D','G','Em','D','G'],
      mel:'D5:2 E5:2 G5:2 E5:2 D5:2 B4:2 A4:4 B4:2 D5:2 E5:2 G5:2 A5:6 r:2 G5:2 A5:2 B5:2 A5:2 G5:2 E5:2 D5:4 E5:2 D5:2 B4:2 A4:2 G4:6 r:2',
      bar_(b,t,spb){const c=cm(this.chords[b%8]),u=spb/2;pad(c.map(x=>x+12),t,spb*4,.035,1000);INST.marimba(mtof(c[0]),t+rnd(.006),.2,-.2);INST.marimba(mtof(c[0]+7),t+spb*2+rnd(.006),.14,-.2);
        for(let k=1;k<8;k+=2)INST.kalimba(mtof(c[(k>>1)%3]+12),t+k*u+rnd(.008),.11,.35);for(let k=0;k<16;k++)shaker(t+k*u/2+rnd(.004),k%4===2?.05:.025);}},
    evening:{name:'칼림바 저녁',bpm:80,unit:2,bar:8,inst:'kalimba',chords:['F','Dm','Bb','C','F','Dm','Bb','F'],
      mel:'A5:4 C6:4 D6:6 C6:2 A5:4 G5:4 F5:8 G5:4 A5:4 C6:4 A5:4 G5:6 D5:2 F5:8',
      bar_(b,t,spb){const c=cm(this.chords[b%8]),u=spb/2,pat=[0,2,1,2,0,2,1,2];pad(c.map(x=>x+12),t,spb*4,.04,800);for(let k=0;k<8;k++)INST.kalimba(mtof(c[pat[k]]+12+(k===3||k===7?12:0)),t+k*u+rnd(.008),.16+Math.random()*.06,k%2?.35:-.35);}},
    rain:{name:'비 오는 날',bpm:66,unit:2,bar:8,inst:'marimba',chords:['Am','F','C','G','Am','F','G','Am'],
      mel:'E5:4 D5:2 C5:2 A4:8 C5:4 D5:4 E5:8 G5:4 E5:2 D5:2 C5:6 D5:2 A4:4 G4:4 A4:8',
      bar_(b,t,spb){const c=cm(this.chords[b%8]);pad(c.map(x=>x+12),t,spb*4,.06,700);INST.marimba(mtof(c[0]),t+rnd(.01),.22,0);INST.marimba(mtof(c[2]),t+spb*2+rnd(.01),.14,.2);for(let k=0;k<3;k++)if(Math.random()<.6)drip(t+Math.random()*spb*4);}},
    night:{name:'오르골 밤',bpm:58,unit:2,bar:8,inst:'musicbox',chords:['C','Am','F','C','C','Am','G','C'],
      mel:'G5:4 E5:4 D5:6 C5:2 E5:4 G5:4 A5:8 G5:4 E5:4 D5:4 C5:4 D5:8 r:8',
      bar_(b,t,spb){const c=cm(this.chords[b%8]);pad(c.map(x=>x+12),t,spb*4,.045,650);INST.musicbox(mtof(c[0]+12),t+rnd(.008),.1,-.4);INST.musicbox(mtof(c[2]+12),t+spb*2+rnd(.008),.08,.4);}}};
  for(const k in T){const s=T[k],ev=parse(s.mel),u=60/s.bpm/s.unit;let tot=0;for(const e of ev){e.t=tot;tot+=e.d*u;}s.ev=ev;s.u=u;s.spb=60/s.bpm;s.barLen=s.bar*u;s.bars=Math.round(tot/s.barLen);}
  function pick(){const h=(gameMin/60)%24,d=Math.floor(gameMin/1440),w=WX(d),m=GD(d).m,snow=(m===12||m<=2)&&w.rain;
    if(h<6||h>=20)return'night';if(w.rain&&!snow)return'rain';if(h<10)return'morning';if(h<17)return'day';return'evening';}
  // 9.2.7 : 지은 곡 파일이 있는 때는 그 곡을 이어 틂 (관장님이 지피티와 지은 곡). 못 받으면 예전처럼 코드로 연주
  const FILE={morning:'morning.mp3',day:'day.mp3',evening:'evening.mp3',night:'night.mp3',rain:'rain.mp3'},FN={morning:'우리 마을 아침',day:'우리 마을 낮',evening:'우리 마을 저녁',night:'우리 마을 밤',rain:'비 오는 우리 마을'},FB={};
  function song(k){if(FB[k])return FB[k];return FB[k]=fetch(`data/game/ost/${FILE[k]}?v=${GAME_V}`).then(q=>{if(!q.ok)throw new Error(q.status);return q.arrayBuffer();}).then(b=>new Promise((y,n)=>AC.decodeAudioData(b,y,n))).then(b=>{const d=b.getChannelData(0),R=b.sampleRate;let i=0;while(i<R&&Math.abs(d[i])<.003)i++;b.s0=Math.max(0,i/R-.026);return b;}).catch(e=>{console.warn('배경음악',e);delete FILE[k];return null;});}
  function playFile(k){cur={k,file:1};const c=cur;song(k).then(b=>{if(cur!==c)return;if(!b){cur=null;return;}const n=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+1.5);n.buffer=b;n.loop=true;n.loopStart=b.s0;n.loopEnd=Math.min(b.duration,b.s0+60);n.connect(g);g.connect(bus);bus.gain.cancelScheduledValues(t);bus.gain.setTargetAtTime(.55*MV*HV,t,.3);const G=typeof GBGM!=='undefined'?GBGM:null,w=G&&(G.pos()||(first?G.last():null)),p=w&&w.k===k?w.p+(G.now?.02:0):0;first=0;if(G){G.put(null);G.stop(1.2);}c.len=n.loopEnd-b.s0;c.at=p;c.t=t;n.start(t,b.s0+p%c.len);c.n=n;c.g=g;});}
  function endFile(d=2){const c=cur;if(!c||!c.file)return;const t=AC.currentTime;if(c.n){c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.g.gain.value,t);c.g.gain.linearRampToValueAtTime(0,t+d);try{c.n.stop(t+d+.1);}catch(e){}}delete FB[c.k];cur=null;}
  // 연주회·영화·오락실처럼 제 소리가 있는 곳에서는 비켜 줌 : 부르는 쪽이 계속 알리는 동안만 줄고, 그치면 저절로 돌아옴
  const HS={};let first=1;function duck(){const n=performance.now();let v=1;for(const k in HS){if(n>HS[k].t)delete HS[k];else v=Math.min(v,HS[k].v);}if(v===HV)return;const up=v>HV;HV=v;if(cur&&bus){bus.gain.cancelScheduledValues(AC.currentTime);bus.gain.setTargetAtTime(.55*MV*HV,AC.currentTime,up?.9:.28);}}
  function hush(k,v=0,ms=900){HS[k]={v,t:performance.now()+ms};duck();}
  addEventListener('pagehide',()=>{if(cur&&cur.file&&cur.n&&typeof GBGM!=='undefined')GBGM.put({k:cur.k,p:(cur.at+AC.currentTime-cur.t)%cur.len,t:Date.now()});});
  function start(k){if(FILE[k]){playFile(k);return;}const s=T[k];cur={k,s,t0:AC.currentTime+.1,loop:0,bar:0,next:0};bus.gain.cancelScheduledValues(AC.currentTime);bus.gain.setValueAtTime(bus.gain.value,AC.currentTime);bus.gain.linearRampToValueAtTime(.55*MV*HV,AC.currentTime+1.5);}
  function sched(){const c=cur,s=c.s,ahead=AC.currentTime+.3;
    while(true){const L=c.t0+c.loop*s.bars*s.barLen,bt=L+c.bar*s.barLen;
      if(c.bar<s.bars&&bt<ahead){if(fading&&bt>fading-.05)break;if(want!==c.k&&!fading){fading=bt+2;bus.gain.setValueAtTime(.55*MV*HV,bt);bus.gain.linearRampToValueAtTime(0,bt+2);break;}s.bar_(c.bar,bt,s.spb);c.bar++;continue;}
      const e=s.ev[c.next];if(e){const t=L+e.t;if(t>=ahead)break;if(e.n!=null&&!(fading&&t>fading)){INST[s.inst](mtof(e.n),t+rnd(.007),(.3+Math.random()*.08)*(e.d>=6?1.1:1),rnd(.15));if(c.loop%2&&s.inst==='musicbox'&&e.d>=4)INST.musicbox(mtof(e.n+12),t+.01,.08,.3);}c.next++;continue;}
      if(c.bar>=s.bars){c.loop++;c.bar=0;c.next=0;continue;}break;}}
  setInterval(()=>{duck();if(BGM)MUSIC.tick();},300);
  return{hush,get hv(){return HV;},tick(){if(typeof gameMin!=='number'||AWAY()||BGM&&audio()&&AC.state!=='running')return;if(!BGM||!audio()){if(cur&&cur.file)endFile(.6);if(cur&&bus&&!BGM){bus.gain.setTargetAtTime(0,AC.currentTime,.3);cur=null;fading=0;}return;}
      init();want=pick();if(cur&&cur.file){if(want===cur.k)return;endFile(2);fading=AC.currentTime+1.6;return;}if(!cur&&!fading){start(want);}if(fading&&AC.currentTime>fading){fading=0;start(want);}if(cur&&!cur.file)sched();},
    vol(v){MV=v;if(cur&&bus)bus.gain.setTargetAtTime(.55*MV*HV,AC.currentTime,.1);},now:()=>cur?cur.file?FN[cur.k]:T[cur.k].name:'',get cur(){return cur;}};})();
bgmTick=function(dt){MUSIC.tick();};
// 아래 오른쪽 단추 : 2.9.8 부터 라디오 (79_radio298.js 가 그림과 누름을 맡음) · 9.2.8 : 라디오의 음악이 이 노래 · 처음부터 켜져 있음
{const tl=document.getElementById('tools'),b=document.createElement('button');b.id='bMus';b.type='button';tl.insertBefore(b,tl.firstChild);}
