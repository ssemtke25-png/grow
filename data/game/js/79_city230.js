// Spatial traffic guard: stable previous positions plus current reservations. No global pairwise scan.
const GT={prev:new Map(),grid:new Map(),frame:0,blocked:0,invalid:0,accepted:0};
const GT_CELL=5;
const gtKey=(x,z)=>Math.floor(x/GT_CELL)+','+Math.floor(z/GT_CELL);
function gtInsert(o){const k=gtKey(o.x,o.z);let L=GT.grid.get(k);if(!L)GT.grid.set(k,L=[]);L.push(o);}
function gtOverlap(q,o,rad){
 const dx=q.x-o.x,dz=q.z-o.z;if(dx*dx+dz*dz>=(rad+o.rad+.36)**2)return false;
 const A=q.toySize,B=o.q?.toySize;if(!A||!B||!Number.isFinite(q.dx)||!Number.isFinite(o.q.dx))return true;
 const ax=q.dx,az=q.dz,bx=o.q.dx,bz=o.q.dz;
 for(const [x,z] of [[ax,az],[-az,ax],[bx,bz],[-bz,bx]]){
  const a=Math.abs(x*ax+z*az)*(A.hl+.15)+Math.abs(-x*az+z*ax)*(A.hw+.065);
  const b=Math.abs(x*bx+z*bz)*(B.hl+.15)+Math.abs(-x*bz+z*bx)*(B.hw+.065);
  if(Math.abs(dx*x+dz*z)>=a+b)return false;
 }
 return true;
}
function gtFree(q,id,rad=1.05){const ix=Math.floor(q.x/GT_CELL),iz=Math.floor(q.z/GT_CELL);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=GT.grid.get((ix+a)+','+(iz+b));if(!L)continue;for(const o of L)if(o.id!==id&&o.live&&gtOverlap(q,o,rad))return false;}return true;}
// The original route generator remains in charge of the right-hand lane. Reject positions outside the actual carriageway.
function gtLane(q){const r=roads.get(key(...cellOf(q.x,q.z)));if(!r||ISL.has(key(...cellOf(q.x,q.z))))return false;if(r.tn)return true;
 const R=RR[r.id];if(!R)return false;
 if(r.cv){let d=Infinity;for(const l of cvChains(r.id)){const p=projL(l,q.x,q.z);if(p)d=Math.min(d,p.d);}if(d<=R.w*CS/2-SIDEW-.22)return true;}
 else{const p=R.path[r.idx];if(p){const v=r.dir==='v',center=(p[v?0:1]+R.w/2)*CS,d=Math.abs((v?q.x:q.z)-center);if(d<=R.w*CS/2-SIDEW-.20)return true;}}
 // At a road junction the road surface is shared; avoid the outside edge.
 const [i,j]=cellOf(q.x,q.z);let join=false;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=roads.get(key(i+a,j+b));if(n&&n.id!==r.id)join=true;}
 return join&&onRoad(q.x+.34,q.z)&&onRoad(q.x-.34,q.z)&&onRoad(q.x,q.z+.34)&&onRoad(q.x,q.z-.34);
}
function gtClaim(q,id,rad=1.05){const old=GT.prev.get(id);if(old)old.live=false;const o={id,x:q.x,z:q.z,rad,live:true,frame:GT.frame,q};GT.prev.set(id,o);gtInsert(o);return q;}
function growVehicleSize(q,K){
 const r=roads.get(key(...cellOf(q.x,q.z))),R=r&&RR[r.id],w=R?.w||1;
 if(!K)return {x:.86,y:.86,z:.86,rad:1.05,hw:.43,hl:.85};
 if(!K.toyBounds){const a=K.a.geometry,b=K.b.geometry;a.computeBoundingBox();b.computeBoundingBox();K.toyBounds=a.boundingBox.clone().union(b.boundingBox).getSize(new THREE.Vector3());}
 const b=K.toyBounds;
 // Lane width is determined by the original network. Keep a small margin next to curbs.
 const lane=Math.max(.46,(w*CS/2-SIDEW)*(w>=4?.56:1)-.12);
 const x=Math.min(1.32,lane/Math.max(.01,b.x)),z=Math.min(w>=4?1.30:w>=2?1.13:.94,3.75/Math.max(.01,b.z));
 return {x,y:1.18,z,hw:b.x*x/2,hl:b.z*z/2,rad:Math.max(1.05,Math.hypot(b.x*x,b.z*z)/2)};
}
function growTrafficPose(T,v,dd,dG,K){
 let prev=GT.prev.get(T),q=polyAt(v,dd,0);
 if(prev){const last=T.growDist??dd,limit=dG>0?Math.max(.22,Math.min(1.25,dG*8)):0;dd=Math.max(last,Math.min(dd,last+limit));q=polyAt(v,dd,0);}
 const size=growVehicleSize(q,K);q.toySize=size;
 let sweep=true;if(prev&&Math.hypot(q.x-prev.x,q.z-prev.z)>.35){const mid=polyAt(v,((T.growDist??dd)+dd)/2,0);mid.toySize=size;sweep=gtLane(mid)&&gtFree(mid,T,size.rad)&&(!dG||!carStop(mid));}
 const blocked=!sweep||(dG>0&&(carStop(q)||(prev&&carStop(prev.q))))||!gtFree(q,T,size.rad)||!gtLane(q);
 if(blocked){if(!gtLane(q))GT.invalid++;else GT.blocked++;
  if(dG>0)T.dl=(T.dl||0)+dG;
  if(prev&&gtLane(prev.q)){prev.frame=GT.frame;return prev.q;}return null;
 }
 if(dG>0&&inZone(q.x,q.z))T.dl+=dG*.45;
 T.growDist=dd;GT.accepted++;return gtClaim(q,T,size.rad);
}
const gtDraw=drawWalkers;drawWalkers=function(now){GT.frame++;GT.grid.clear();for(const [id,o] of GT.prev){if(GT.frame-o.frame>2)GT.prev.delete(id);else gtInsert(o);}for(const p of drawn){if(p.r&&gtLane({x:p.x,z:p.z}))gtInsert({id:p.r,x:p.x,z:p.z,rad:.40,live:true,ped:true});}gtDraw(now);};
const gtBus=driveBuses;driveBuses=function(){gtBus();for(const b of BUSES){if(!b.m.visible)continue;const q={x:b.m.position.x,z:b.m.position.z,dx:Math.sin(b.m.rotation.y),dz:Math.cos(b.m.rotation.y)};const prev=GT.prev.get(b);if(gtLane(q)&&gtFree(q,b,1.55)){gtClaim(q,b,1.55);}else if(prev&&gtLane(prev.q)){b.m.position.set(prev.x,surfY(prev.x,prev.z),prev.z);b.m.rotation.y=Math.atan2(prev.q.dx,prev.q.dz);prev.frame=GT.frame;}else b.m.visible=false;}};
const gtMover=moverTick;moverTick=function(){gtMover();for(const a of MOVERS){const q={x:a.m.position.x,z:a.m.position.z,dx:Math.sin(a.m.rotation.y),dz:Math.cos(a.m.rotation.y)};const prev=GT.prev.get(a);if(gtLane(q)&&gtFree(q,a,1.35)){a.m.visible=true;gtClaim(q,a,1.35);}else if(prev){a.m.position.set(prev.x,surfY(prev.x,prev.z),prev.z);prev.frame=GT.frame;}else a.m.visible=false;}};
window.growTrafficStats=()=>({accepted:GT.accepted,blocked:GT.blocked,invalid:GT.invalid});

function growWalkSafe(x,z,r){const q={x,z},k=key(...cellOf(x,z)),road=roads.get(k);if(!road||!gtLane(q))return true;
 if(!road.cw&&!SIGCELL.has(k)&&!MIDCW.some(s=>Math.hypot(s.x-x,s.z-z)<2.5))return false;
 const ix=Math.floor(x/GT_CELL),iz=Math.floor(z/GT_CELL);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=GT.grid.get((ix+a)+','+(iz+b))||[];for(const o of L)if(o.live&&!o.ped&&Math.hypot(x-o.x,z-o.z)<o.rad+.50)return false;}gtInsert({id:r,x,z,rad:.40,live:true,ped:true});return true;
}
