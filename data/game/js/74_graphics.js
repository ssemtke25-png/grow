// GROW 1.2.0 — original procedural Korean miniature art; no external assets.
// Existing facility keys, footprints, simulation and address signs remain intact.
(function(){
 const cache=new Map(), nightM=new Set();
 function facade(kind,rows,cols,accent){const key=[kind,rows,cols,accent].join('|');if(cache.has(key))return cache.get(key);
 const cv=document.createElement('canvas');cv.width=256;cv.height=512;const c=cv.getContext('2d'),w=cv.width,h=cv.height;
 c.fillStyle=kind==='glass'?'#c4d4d6':'#e8d9c4';c.fillRect(0,0,w,h);
 const cw=w/cols,fh=h/rows;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=i*cw,y=j*fh; c.fillStyle='#b5a99b';c.fillRect(x+3,y+3,cw-6,fh-6);const gr=c.createLinearGradient(x,y,x+cw,y+fh);gr.addColorStop(0,'#c5e2e5');gr.addColorStop(.45,'#80acbc');gr.addColorStop(1,'#41697e');c.fillStyle=gr;c.fillRect(x+5,y+5,cw-10,fh-10);c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(x+6,y+6);c.lineTo(x+cw*.68,y+6);c.lineTo(x+6,y+fh*.72);c.fill();c.fillStyle='#e8e4da';c.fillRect(x+cw*.49,y+5,2,fh-10);c.fillStyle=accent;c.fillRect(x,y+fh-4,cw,4);}
 const map=new THREE.CanvasTexture(cv);map.encoding=THREE.sRGBEncoding;map.anisotropy=4;
 const m=new THREE.MeshStandardMaterial({map,roughness:.72,emissiveMap:map,emissive:0x000000});m.userData.growSurface=1;cache.set(key,m);nightM.add(m);return m;}
 function panel(g,w,h,x,y,z,ry,m){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.rotation.y=ry;p.castShadow=false;p.receiveShadow=true;g.add(p);}
 function wrap(g,w,d,y,h,rows,cols,accent,kind='glass',z0=0){const m=facade(kind,rows,cols,accent),s=facade(kind,rows,Math.max(2,Math.round(cols*d/w)),accent);panel(g,w,h,0,y+h/2,z0+d/2+.018,0,m);panel(g,w,h,0,y+h/2,z0-d/2-.018,Math.PI,m);panel(g,d,h,w/2+.018,y+h/2,z0,Math.PI/2,s);panel(g,d,h,-w/2-.018,y+h/2,z0,-Math.PI/2,s);}
 function planter(g,x,z){box(g,.48,.18,.42,'#c8b59d',x,.09,z);sph(g,.22,'#83a75d',x,.28,z,1,.8,1);sph(g,.075,'#efb0a8',x+.07,.44,z);}
 function tower(k,h,w,d,rows,accent){MAKE[k]=()=>{const g=new THREE.Group();box(g,w,h,d,'#e6e0d5',0,h/2,0);wrap(g,w,d,1.65,h-2,rows,4,accent);box(g,w+.14,.22,d+.14,accent,0,h+.1,0);box(g,w*.58,.55,d*.55,'#87999e',0,h+.48,0);for(const x of[-w/2+.09,w/2-.09])box(g,.15,h,.15,'#f0e7d7',x,h/2,d/2+.035);box(g,w+.16,.18,d+.18,'#697d86',0,1.58,0);box(g,w*.66,1.25,.06,'#547c8b',0,.75,d/2+.04);box(g,.08,1.25,.08,'#f3e6d4',0,.75,d/2+.08);txtPlane(g,B[k].n,w*.68,.32,accent,'#ffffff',0,1.39,d/2+.08);planter(g,-w*.37,d/2+.24);planter(g,w*.37,d/2+.24);return g;};}
 tower('office',13,3.3,3.15,9,'#587b8b');tower('hq',24,5,4.55,17,'#536b83');tower('officetel',14,4.9,4.7,9,'#748d91');tower('mall',6.4,3.35,3.15,4,'#a47d68');tower('villa',5.4,3.2,3.05,3,'#b49a7d');
 const shops={conv:['#f3eee1','#5e9b85','편의점'],cafe:['#d6b49a','#9b735b','카페'],rest:['#f0e1c8','#b56f58','식당'],pharm:['#f1eee4','#5b9c86','약국'],hair:['#e9dce2','#967d9f','미용실'],bank:['#e6e2d8','#527f87','은행'],mart:['#eee4d1','#71965f','새싹마트']};
 for(const [k,[wall,accent,name]] of Object.entries(shops)){MAKE[k]=()=>{const g=new THREE.Group(),w=B[k].w*CS-.24,d=B[k].d*CS-.32,h=k==='bank'?3.2:k==='mart'?2.8:1.85,z=d/2-.18;box(g,w,h,d-.3,wall,0,h/2,-.18);box(g,w+.08,.18,d-.18,accent,0,h+.04,-.18);box(g,w*.82,h*.48,.06,'#6e9ba8',0,h*.39,z-.14);for(let i=0;i<3;i++)box(g,.045,h*.48,.07,'#f8f0df',(i-1)*w*.27,h*.39,z-.10);box(g,w*.28,h*.52,.08,'#4e7788',w*.22,h*.28,z-.09);box(g,w*.94,.22,.38,accent,0,h*.72,z+.01);for(let i=0;i<7;i++)if(i%2===0)box(g,w*.94/7,.025,.39,'#f8edda',(i-3)*w*.94/7,h*.72+.12,z+.01);txtPlane(g,name,w*.78,.29,accent,'#ffffff',0,h*.87,z-.10);box(g,w,.09,.29,'#cfc1ad',0,.045,z+.04);return g;};}
 // Add ribbed industrial cladding without replacing chimney metadata or loading doors.
 for(const k of ['factoryS','factoryL','factoryX','warehouse']){const old=MAKE[k];if(!old)continue;MAKE[k]=()=>{const g=old(),w={factoryS:3.4,factoryL:5.4,factoryX:8.6,warehouse:5.4}[k],d={factoryS:3.2,factoryL:5,factoryX:6,warehouse:3.4}[k],h={factoryS:1.8,factoryL:3,factoryX:4,warehouse:2}[k],z=k==='factoryX'?-1.2:0;for(const s of[-1,1]){for(let i=0;i<Math.floor(d/.45);i++)box(g,.035,h*.72,.035,'#a5b3b6',s*(w/2+.018),h*.48,z-d/2+.25+i*.45);box(g,.055,.32,d*.84,'#7194a0',s*(w/2+.025),h*.73,z);}return g;};}
 // Existing civic architecture and nameplates stay; add facade mullions to original window bands.
 const civic=['admin','police','clinic','post','elem','middle','high','hospital','library','welfare','terminal','hall','daycare','kinder'];
 for(const k of civic){const old=MAKE[k];if(!old)continue;MAKE[k]=()=>{const g=old(),bands=[];g.traverse(o=>{if(o.isMesh&&o.material===winM&&o.geometry.parameters&&o.geometry.parameters.width)bands.push(o);});for(const o of bands){const p=o.geometry.parameters,n=Math.max(2,Math.round(p.width/.75));for(let i=1;i<n;i++)for(const s of[-1,1])box(g,.055,p.height,.045,'#e8e2d5',o.position.x-p.width/2+i*p.width/n,o.position.y,o.position.z+s*(p.depth/2+.02));}return g;};}
 const oldNight=window.growFacadeNight;window.growFacadeNight=function(n){if(oldNight)oldNight(n);for(const m of nightM){m.emissive.set(n?'#e0b77a':'#000000');m.emissiveIntensity=n?.22:0;}};
 // Color-only changes to existing materials; retain address/sign materials and geometry.
 const palette={'#5f9a4a':'#83a965','#3f8f3f':'#67995e','#6a4a32':'#9b795b','#ff6f91':'#e99cab','#f2c400':'#e7c66b'};
 for(const [a,b] of Object.entries(palette))if(Mc[a])Mc[a].color.set(b);
 ROADCOL.alley=[.62,.63,.62];ROADCOL.street=[.43,.46,.49];ROADCOL.blvd=[.43,.46,.49];SIDECOL[0]=.83;SIDECOL[1]=.80;SIDECOL[2]=.75;
})();
