// 2.7.8 : 차끼리 부딪히지 않게 하던 일은 51_moves.js 로 옮김 (전에는 막히면 그 자리에 서 있다가 시간이 지나 사라졌음)
// 여기에는 「함께 걷기」가 쓰는 길 안전 확인만 남김
// The original route generator remains in charge of the right-hand lane. Reject positions outside the actual carriageway.
function gtLane(q){const r=roads.get(key(...cellOf(q.x,q.z)));if(!r||ISL.has(key(...cellOf(q.x,q.z))))return false;if(r.tn)return true;
 const R=RR[r.id];if(!R)return false;
 if(r.cv){let d=Infinity;for(const l of cvChains(r.id)){const p=projL(l,q.x,q.z);if(p)d=Math.min(d,p.d);}if(d<=R.w*CS/2-SIDEW-.22)return true;}
 else{const p=R.path[r.idx];if(p){const v=r.dir==='v',center=(p[v?0:1]+R.w/2)*CS,d=Math.abs((v?q.x:q.z)-center);if(d<=R.w*CS/2-SIDEW-.20)return true;}}
 // At a road junction the road surface is shared; avoid the outside edge.
 const [i,j]=cellOf(q.x,q.z);let join=false;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=roads.get(key(i+a,j+b));if(n&&n.id!==r.id)join=true;}
 return join&&onRoad(q.x+.34,q.z)&&onRoad(q.x-.34,q.z)&&onRoad(q.x,q.z+.34)&&onRoad(q.x,q.z-.34);
}
// 걸어도 되는 자리 : 차도는 그려진 횡단보도와 신호 교차로에서만 · 차가 가까우면 안 됨
function growWalkSafe(x,z){const k=key(...cellOf(x,z)),road=roads.get(k);if(!road||!gtLane({x,z}))return true;
 if(!RD.onCross(x,z)&&!SIGCELL.has(k))return false;return !MV.near(x,z,2.4,o=>!o.ped&&!o.hid&&Math.hypot(o.x-x,o.z-z)<(o.hl||1)+.45);}
window.growTrafficStats=()=>({...MV.ST,cars:MV.CARS.size});
