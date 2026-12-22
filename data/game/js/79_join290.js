// ════════════════════════════════════════════════════════════════
// 79. 예전부터 키우던 마을 잇기 (2.9.0) — 아직 없는 쪽 길과 철길을 빈자리로 놓아 줌
//   지은 건물과 깐 길은 하나도 안 건드림 · 자리가 없는 쪽은 그대로 두고 소식으로 알려 줌 · 한 번만 함 (저장에 적어 둠)
// ════════════════════════════════════════════════════════════════
const JOIN290=(()=>{
 const hy=Math.hypot,abs=Math.abs,max=Math.max,min=Math.min,KO={N:'북쪽',E:'동쪽',S:'남쪽',W:'서쪽'},SD=['W','E','S','N'];let mark=null,hint=null;   // hint : 본보기에서 가져온 마을에 맞춰 미리 찾아 둔 철길 자리
 // ── 1. 새 길이 갈라져 나올 자리 : 큰길의 끝이나 옆구리 · 앞이 비어 있는 곳 ──
 function starts(s){const e=NET.out(s),L=[],w=B.street.road,mid=[dX,dZ+3];
  for(const[k,r]of roads){if(r.tn||r.br)continue;const R=RR[r.id];if(!R||CV(R).some(c=>c.ring))continue;const c=k.indexOf(','),i=+k.slice(0,c),j=+k.slice(c+1);if(roads.has(key(i+e[0],j+e[1])))continue;if((e[0]?j:i)%2)continue;
   let ok=true;for(let t=1;t<=9&&ok;t++)for(let o=-2;o<=2;o++){const a=i+e[0]*t+(e[0]?0:o),b=j+e[1]*t+(e[0]?o:0),q=key(a,b),x=cx(a),z=cz(b);if(roads.has(q)&&(t>1||abs(o)<2)||occ.has(q)||isWater(x,z)||nearDocheong(x,z)||abs(x)>HX-20||abs(z)>HZ-20){ok=false;break;}}if(!ok)continue;
   const side=(r.dir==='h')===(e[0]===0),x=cx(i),z=cz(j),fwd=(x-mid[0])*e[0]+(z-mid[1])*e[1],lat=abs((x-mid[0])*e[1])+abs((z-mid[1])*e[0]),g0=groundAt(x,z),g1=groundAt(x+e[0]*8,z+e[1]*8);
   L.push({x:x+(e[0]?0:1),z:z+(e[0]?1:0),i,j,c:-fwd+lat*.35+(R.type==='alley'?55:0)+(side?18:0)+abs(g1-g0)*14+(r.cv?12:0)});}
  L.sort((a,b)=>a.c-b.c);const o=[];for(const p of L){if(o.every(q=>hy(q.x-p.x,q.z-p.z)>34))o.push(p);if(o.length>=7)break;}return o;}
 const roadName=s=>{const used=new Set(Object.values(RR).map(R=>R.name));for(const k of(DC&&s==='W'?['yecheon']:[]).concat((GP.nb||{})[s]||[])){const n=GROW.place(k).s+'로';if(!used.has(n))return n;}const n=(GATE_NAME[s]||'').split(/[·\s]/)[0]+'로';return n&&!used.has(n)?n:KO[s]+'길';};
 function roadTo(s){NET.reset();NET.avoid(1);const F=NET.field();for(const k of roads.keys()){const c=k.indexOf(','),a=Math.round(cx(+k.slice(0,c))/NET.U)+NET.NX,b=Math.round(cz(+k.slice(c+1))/NET.U)+NET.NZ;if(a>=0&&b>=0&&a<NET.W1&&b<NET.H1)F.ex[b*NET.W1+a]=max(F.ex[b*NET.W1+a],16);}
  const w=B.street.road;let best=null;for(const p of starts(s)){const e=NET.out(s),r=NET.armTo(p.x,p.z,s,{w,far:(x,z)=>hy(x-p.x,z-p.z)<20?.1:1});if(!r)continue;const c=r.c+p.c*.6;if(!best||c<best.c)best={c,r,p};if(best&&c<900)break;}
  if(!best)return null;const st=CVT.stroke(CVT.fit(NET.dense(NET.thin(best.r.p))),w);if(checkStroke(st))return null;const n=roadName(s),{id,added}=addStroke('street',st,{noJoin:true,name:n});if(!added)return null;RR[id].gate=2;return n;}
 // ── 2. 철길 : 미리 찾아 둔 자리가 비어 있으면 그대로, 아니면 마을을 비켜서 새로 찾음 ──
 function fits(p){if(!p)return false;if(check('cityStation',p.i0,p.j0,p.rot).bad)return false;const f=FRONT[p.rot],e=p.ac[1];let road=false;for(let t=1;t<=2;t++)if(roads.has(key(e[0]+f[0]*t,e[1]+f[1]*t)))road=true;if(!road||checkStroke(strokeCells(p.ac[0],p.ac[1],B.street.road)))return false;
  const h=p.ax==='h';for(let u=-46;u<=46;u+=2)for(let v=-9;v<=9;v+=2)if(occ.has(key(...cellOf(p.t[0]+(h?u:v),p.t[1]+(h?v:u)))))return false;
  for(const n of['A','B'])for(const q of['a','b'])if(p[n]&&p[n][q]&&NET.touch(p[n][q],3.3).length)return false;return true;}
 function rails(){for(const p of[META.net&&META.net.rail,hint])if(fits(p))return RAIL290.setup(p);const v=NET.railPlan(null,{r1:430,best:150,tries:9,first:1});return v?RAIL290.setup(v):false;}
 // ── 3. 한 번 하기 ──
 function run(){if(DEMO||PLACE==='ulleung'||mark||!roads.size||RAIL290.plan)return false;const have=new Set(gateEnds().map(g=>g.sd)),want=SD.filter(s=>!(GP.sea&&s==='E')&&!have.has(s)),made=[],no=[];const t0=performance.now();
  const town=built.length>0;for(const s of want){let n=null;try{n=roadTo(s);}catch(e){console.warn('길 잇기',s,e);}if(n)made.push([s,n]);else no.push(s);}
  let rail=false;try{rail=rails();}catch(e){console.warn('철길 잇기',e);}mark={v:GAME_V,no:no.join(''),rail:rail?1:0};NET.reset();rebuildRoads();
  console.info('마을 잇기',JSON.stringify({made,no,rail:!!rail,ms:Math.round(performance.now()-t0)}));
  if(town)setTimeout(()=>{if(made.length)news(made.map(([s,n])=>KO[s]+' '+n).join(' · ')+' 길이 이웃 시군까지 이어졌어요','🛣');if(rail)news(RAIL290.STN()+'이 문을 열었어요. 역을 누르면 기차를 타고 다른 시군에 갈 수 있어요','🚉');if(no.length)news(no.map(s=>KO[s]).join('·')+'은 빈자리가 없어 길을 내지 못했어요','🛣');if(!rail)news('빈자리가 없어 철길을 놓지 못했어요','🚉');},2600);
  return true;}
 return{run,fits,starts,roadTo,rails,get mark(){return mark;},set mark(v){mark=v;},set hint(v){hint=v;}};
})();
