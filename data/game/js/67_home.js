// GROW residential visual refresh. Original procedural geometry; no external assets.
// Existing building keys, footprints, economy and construction logic remain unchanged.
(function(){
 const colors=['#87a99c','#d6a77e','#8199b2','#b5a0ae'];
 const roofs=['#586d78','#8d6354','#536b65','#686174'];
 const walls=['#f4e9d6','#f2e5df','#e9efeb','#f0e6d1'];
 function glass(g,w,h,d,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),winM);m.position.set(x,y,z);g.add(m);}
 // Low-poly gable/hip roof with a gently curved eave profile for hanok.
 function ridge(g,w,d,y,h,c,curved){
   const p=[],idx=[], rows=curved?4:1;
   for(let j=0;j<=rows*2;j++){const t=(j-rows)/rows,a=Math.abs(t),z=t*d/2,yy=y+h*(curved?Math.pow(1-a,1.65):1-a),half=w/2-(1-a)*w*.15;
     p.push(-half,yy,z,half,yy,z);if(j){const k=j*2;idx.push(k-2,k,k-1,k-1,k,k+1);}}
   // Double-sided by explicitly adding reverse faces; compatible with existing geometry batching.
   // Close both sloping end walls beneath the roof.
   for(let j=0;j<rows*2;j++){for(const side of [0,1]){const a=j*2+side,b=a+2,k=p.length/3;p.push(p[a*3],y,p[a*3+2],p[b*3],y,p[b*3+2]);idx.push(a,b,k,b,k+1,k);}}
   const both=idx.concat(idx.flatMap((_,i)=>i%3===0?[idx[i],idx[i+2],idx[i+1]]:[]));
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(both);geo.computeVertexNormals();
   // Use non-indexed flat normals to avoid cancellation between opposite faces.
   const flat=geo.toNonIndexed();flat.computeVertexNormals();geo.dispose();const m=new THREE.Mesh(flat,M(c));m.castShadow=m.receiveShadow=true;g.add(m);
   box(g,w*.72,.13,.18,c,0,y+h,0);
 }
 function apt(g,k,h){const hi=k==='aptH',F=hi?12:5,H=hi?17.9:7.7,W=5.15,D=3.65,a=colors[h%4],wall=walls[(h>>>3)%4],base=1.15,fh=(H-base-.55)/F;
   box(g,W,H,D,wall,0,H/2,0);box(g,W+.16,.35,D+.16,'#c9c6bc',0,.175,0);
   box(g,.62,H-.55,D+.08,a,-W*.36,(H-.55)/2,0);box(g,.32,H-.55,D+.08,'#d7d6ce',W*.39,(H-.55)/2,0);
   for(let f=0;f<F;f++){const y=base+(f+.5)*fh;for(const x of[-.95,.85])glass(g,1.36,fh*.57,D+.035,x,y,0);}
   box(g,W+.12,.36,D+.12,a,0,H+.18,0);box(g,1.45,.8,1.3,'#d6d4cb',-.55,H+.75,-.45);
   box(g,1.3,1.05,.08,'#637b82',.3,.72,D/2+.05);box(g,1.65,.16,.66,a,.3,1.35,D/2+.24);
   const no=String(101+(h>>>5)%12);txtPlane(g,no,1.05,.55,wall,'#45565a',W/2+.04,H-1.25,0,Math.PI/2);
 }
 function house(g,h){const a=colors[h%4],w=walls[(h>>>3)%4],r=roofs[(h>>>5)%4],two=!!(h&1),H=two?2.65:2.05;
   box(g,3.1,.18,3.05,'#c6bda9',0,.09,0);box(g,2.85,H,2.45,w,0,H/2+.18,-.15);
   ridge(g,3.35,2.95,H+.18,.82,r,false);box(g,.72,1.05,.08,'#826c59',.7,.7,1.11);
   glass(g,1.15,.75,.08,-.6,1.1,1.11);glass(g,.08,.65,1.05,1.44,1.15,-.25);
   if(two){glass(g,1.45,.65,.08,0,2.25,1.11);box(g,1.65,.13,.48,a,0,1.88,1.28);}
   box(g,.95,.14,.55,a,.7,1.38,1.25);box(g,.75,.12,.45,'#b4a794',.7,.08,1.45);
   box(g,1.05,.26,.35,'#a58d70',-.65,.22,1.38);box(g,.96,.12,.28,'#88a56b',-.65,.4,1.38);
 }
 function hanok(g,h){const wood='#806047',wall='#f1e5cd',r=roofs[h%4];
   box(g,3.45,.28,3.1,'#b9b1a0',0,.14,0);box(g,2.95,1.55,2.15,wall,0,1.055,-.15);
   for(const x of[-1.38,-.46,.46,1.38])box(g,.13,1.55,.13,wood,x,1.055,.95);
   box(g,2.98,.16,.16,wood,0,1.8,.96);box(g,2.98,.14,.16,wood,0,.42,.96);
   for(const x of[-.92,0,.92]){box(g,.65,1.04,.06,'#d9c7a2',x,.99,.96);box(g,.045,1.04,.075,wood,x,.99,1.0);box(g,.65,.045,.075,wood,x,.99,1.0);}
   ridge(g,3.85,3.35,1.87,.94,r,true);box(g,3.65,.11,.12,r,0,1.88,1.67);box(g,3.65,.11,.12,r,0,1.88,-1.67);
   box(g,1.15,.13,.52,'#a69b88',0,.065,1.53);
 }
 const makers={house,hanok,aptL:(g,h)=>apt(g,'aptL',h),aptH:(g,h)=>apt(g,'aptH',h)};
 for(const k of Object.keys(makers))MAKE[k]=function(){const g=new THREE.Group();g.userData.growHome=k;makers[k](g,0);return g;};
 const prev=varyModel;varyModel=function(m,k,i,j){if(m.userData.growHome===k){for(const c of m.children.slice()){m.remove(c);if(c.geometry)c.geometry.dispose();}m.userData.bn=0;makers[k](m,hashStr(k+'v'+i+','+j)>>>0);return;}prev(m,k,i,j);};
})();
