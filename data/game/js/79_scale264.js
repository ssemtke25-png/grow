// GROW 2.6.5: static model proportions, independent of gameplay footprint.
(function(){
 const eligible=new Set(['hanok','bank','market','clinic','post','addr','middle','high','welfare','hq','office','factory','workshop','pavil','tree','pine','bush','rock','bench']);
 const previous=getModel;
 getModel=function(k){
  const m=previous(k),b=B[k];
  if(!b||!eligible.has(k)||m.userData.native222||m.userData.mixer||m.userData.growStudio||m.userData.kitH||m.userData.kitA||m.userData.kitN||m.scale.x!==1||m.scale.y!==1||m.scale.z!==1)return m;
  const bb=new THREE.Box3().setFromObject(m);
  if(bb.isEmpty())return m;
  const axis=(a,z,span)=>Math.max(1,Math.min(1.45,(span-.12)/(2*Math.max(Math.abs(a),Math.abs(z),.01))));
  const sx=axis(bb.min.x,bb.max.x,b.w*CS),sz=axis(bb.min.z,bb.max.z,b.d*CS),sy=b.deco?1.35:k==='hq'?1.20:1.52;
  const group=new THREE.Group();for(const child of m.children.slice())group.add(child);
  group.scale.set(sx,sy,sz);group.position.y=bb.min.y*(1-sy);m.add(group);return m;
 };
})();
