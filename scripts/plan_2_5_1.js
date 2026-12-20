()=>{
 // Starting from the same terrain and game rules as a new game, no demo seed.
 roads.clear();for(const k of Object.keys(RR))delete RR[k];occ.clear();nextRoad=1;LOADING=true;
 const errors=[],created=[],counts={},out=[],Rng=rng(2512027);
 function add(name,type,a,b,gate=false){
   const st=strokeCells(a,b,B[type].road),bad=checkStroke(st)||(!gate&&tunnelProfile(st).len?'도시 내부 터널 회피':'');
   if(bad){errors.push({name,a,b,bad});return false;}
   const {id,added}=addStroke(type,st,{name,noJoin:true});
   if(!added){delete RR[id];errors.push({name,bad:'empty'});return false;}
   if(gate)RR[id].gate=1;created.push({name,id,added});return true;
 }
 // New hierarchy. No ring over a previously built street. All T and + junctions
 // share the native graph and tile surface; reserve the government courtyard.
 add('도청새빛대로','blvd',[-166,44],[44,44]);
 add('예천연결로','street',[edgeI('W',2),45],[-168,45],true);
 add('안동연결로','street',[48,45],[edgeI('E',2),45],true);
 add('검무산서로','street',[-149,-8],[-84,-8]);
 add('검무산동로','street',[-38,-8],[0,-8]);
 // West residential.
 for(const [x,n] of [[-148,'새봄로'],[-132,'솔향로'],[-116,'한울로'],[-100,'우리로'],[-84,'푸른숲로']])
   add(n,'street',[x,-8],[x,44]);
 for(const [j,n] of [[5,'하늘마을로'],[18,'햇살마을로'],[31,'호명생활로']])
   add(n,'street',[-148,j],[-84,j]);
 // East commercial/office and civic facilities.
 for(const [x,n] of [[-38,'행복로'],[-25,'문화로'],[-12,'미래로'],[0,'드림로']])
   add(n,'street',[x,-8],[x,44]);
 for(const [j,n] of [[5,'별빛로'],[18,'누리로'],[33,'새로로']])
   add(n,'street',[-38,j],[0,j]);
 add('중앙로','street',[25,33],[25,44]);
 add('도청동문로','street',[0,33],[25,33]);
 // Government frontage stays open: no through roads across its garden.
 add('청사앞길','alley',[-74,41],[-42,41]);
 add('청사서길','alley',[-74,41],[-74,44]);
 add('청사동길','alley',[-42,41],[-42,44]);
 // South of the arterial, new individual districts, leave the large lake intact.
 add('호민수변로','street',[-151,59],[-52,59]);
 add('상생산업로','street',[-151,77],[-86,77]);
 add('전원마을로','street',[-151,91],[-86,91]);
 for(const [x,n,j] of [[-148,'마루로',91],[-132,'산들로',91],[-116,'나래로',91],[-100,'초록로',91],[-86,'정원로',91],[-68,'물빛로',59],[-52,'호수길',59]])
   add(n,'street',[x,48],[x,j]);
 add('호민호수진입로','street',[-52,59],[-52,63]);
 add('물가산책로','alley',[-52,64],[-18,64]);
 // A second distinct south-east neighborhood on the far side of the lake.
 add('한옥마을로','street',[5,62],[44,62]);
 add('한옥문화로','street',[5,78],[44,78]);
 for(const [x,n] of [[5,'단풍로'],[20,'고운로'],[42,'보람로']])add(n,'street',[x,48],[x,78]);
 // Local access streets split selected blocks, leaving larger school/civic blocks intact.
 for(const [x,a,b,n] of [[-140,-8,18,'햇살1길'],[-108,-8,18,'한울1길'],[-92,-8,18,'푸른1길'],[-140,31,44,'새봄1길'],[-124,18,31,'솔향1길'],[-108,31,44,'우리1길'],[-92,31,44,'푸른2길'],[-32,-8,18,'행복1길'],[-19,5,33,'문화1길'],[-6,18,33,'미래1길'],[-141,59,77,'마루1길'],[-124,77,91,'산들1길'],[-108,59,77,'나래1길'],[13,62,78,'고운1길'],[31,62,78,'보람1길']])add(n,'alley',[x,a],[x,b]);
 // Optional curved peripheral road, only if dry and connected at ends.
 function arc(name,a,c,b){
   const st=curveCells({a,c,b},2),bad=checkStroke(st);
   if(bad||[...st.cells.values()].some(v=>cellBridge(v.i,v.j))){errors.push({name,bad:bad||'water'});return;}
   const r=addStroke('street',st,{name,noJoin:true});if(r.added)created.push({name,id:r.id,added:r.added});
 }
 // outer garden crescent connecting two intersections, not over existing carriageways
 arc('검무숲길',[-148*CS+2,-8*CS+2],[-116*CS,-21*CS],[-84*CS+2,-8*CS+2]);
 rebridgeAll();islandCells();
 // Ensure the entire actual graph is connected before parcels are assigned.
 const walk=new Set(),todo=[];const g=gateEnds()[0];if(g){walk.add(g.k);todo.push(g.k);}
 for(let n=0;n<todo.length;n++){const[i,j]=todo[n].split(',').map(Number);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let k=key(i+dx,j+dz);if(roads.has(k)&&!walk.has(k)&&!ISL.has(k)){walk.add(k);todo.push(k);}}}
 const candidates=[],seen=new Set();
 for(const [kk,r] of roads){if(!walk.has(kk)||r.tn||r.br||r.cv||ISL.has(kk))continue;const [i,j]=kk.split(',').map(Number);if(i<-166||i>45||j<-9||j>93)continue;
   // A candidate's lot faces the road. No tile of the building is over the carriageway.
   for(const [dx,dz,rot] of [[0,-1,0],[1,0,1],[0,1,2],[-1,0,3]])if(!roads.has(key(i+dx,j+dz)))candidates.push({i,j,dx,dz,rot});}
 const loc=(k,c)=>{const[w,d]=dims(k,c.rot);return [c.dx>0?c.i+1:c.dx<0?c.i-w:c.i-Math.floor(w/2),c.dz>0?c.j+1:c.dz<0?c.j-d:c.j-Math.floor(d/2),c.rot];};
 const cache=new Map();
 function get(k){if(cache.has(k))return cache.get(k);let L=[],seen=new Set();if(!B[k]?.w||!MAKE[k])return L;
  for(const c of candidates){const a=loc(k,c),id=a.join(',');if(seen.has(id))continue;seen.add(id);const[i,j,rot]=a;if(check(k,i,j,rot).bad)continue;
   const[w,d]=dims(k,rot);L.push({a,x:i+w/2,z:j+d/2,r:Rng()});}
  cache.set(k,L);return L;}
 function free(k,a){const[i,j,rot]=a;return !cellsOf(k,i,j,rot).some(([x,z])=>occ.has(key(x,z))||roads.has(key(x,z)))&&!check(k,i,j,rot).bad&&frontCells(k,i,j,rot).some(([x,z])=>walk.has(key(x,z))&&!roads.get(key(x,z)).br&&!roads.get(key(x,z)).tn);}
 function place(k,x,z,rad=12){let best=null,bd=rad*rad;for(const c of get(k)){let d=(c.x-x)**2+(c.z-z)**2+c.r*.25;if(d>=bd||!free(k,c.a))continue;best=c;bd=d;}
  if(!best)return false;const[i,j,rot]=best.a;out.push([k,i,j,rot]);for(const [a,b] of cellsOf(k,i,j,rot))occ.set(key(a,b),{k});counts[k]=(counts[k]||0)+1;return true;}
 function group(x,z,items,rad=14){let n=0;for(const k of items){const a=n++*2.39996,r=2.5*Math.sqrt(n);place(k,x+Math.cos(a)*r,z+Math.sin(a)*r,rad);}}
 // Public landmarks and larger footprints first.
 group(-42,33,['council','admin','hospital','library','hall','welfare','parking','parking','park','post','police','fire','addr'],12);
 group(-124,11,['elem','middle','field','pool','tennis','daycare','kinder','parking','park'],13);
 group(-91,25,['high','field','park','clinic','fire','admin','library','play'],12);
 group(12,11,['elem','high','field','park','hospital','daycare','jokgu','library','police','parking'],12);
 group(-16,32,['tower','tv','hmart','department','cinema','office','hq','officetel','mart','hotel','terminal','parking','parking','busdepot','park'],14);
 group(-96,49,['market','mart','bank','mall','busstop','parking','gas','evcharge','clinic','post','park'],10);
 group(-124,81,['factoryX','factoryL','factoryL','factoryS','warehouse','warehouse','coop','dairy','gas','parking','busdepot'],13);
 group(-96,82,['farmland','paddy','orchard','greenhouse','apiary','farmshop','forest','pavil','farmland','farmland','orchard'],11);
 group(22,72,['hotel','hanok','hanok','muryang','seokga','dabo','cheom','saejae','pavil','park','forest','parking'],15);
 group(-40,66,['wdock','wduck','wcanoe','wleisure','wfish','wdeck','wsplash','wfount'],21);
 group(-65,53,['pond','park','forest','play','parkS','parking','pavil','tennis','busstop'],12);
 // Residential groups, not single scattered houses.
 for(const [x,z] of [[-140,0],[-124,0],[-108,0],[-92,0],[-140,14],[-108,14],[-92,14],[-140,28],[-124,28],[-108,28],[-92,37],[-31,1],[-15,1],[1,1],[17,1],[-31,15],[-15,15],[17,25],[35,40]]){
  group(x,z,['aptH','aptH','aptL','aptL','villa','villa','parkS','play','parking','busstop'],8);}
 for(const[x,z] of [[-112,38],[-95,39],[-25,39],[-9,39],[7,39],[24,39],[-123,53],[-106,53],[-85,53],[-71,52],[19,55]]){
  group(x,z,['cafe','bakery','rest','flowerShop','bookShop','hair','conv','pharm','mall','bank','busstop','bench'],8);}
 // General infill by district, 3-cell interval along the connected street frontage.
 for(let j=-6;j<=91;j+=2)for(let i=-149;i<=43;i+=3){
  if(j<43&&i>-83&&i<-40)continue;
  if(j>=61&&i>-85&&i<4)continue;
  if(j>78&&i>0)continue;
  if(j>61&&i<-87){if(Rng()<.20)place(j>79?'tree':'warehouse',i,j,2.6);continue;}
  let v=Rng(),k;if(v>.86)continue;
  if(j>=36&&j<60)k=v<.15?'cafe':v<.28?'bakery':v<.40?'rest':v<.52?'mall':v<.60?'conv':v<.69?'tree':'house';
  else if(i>=-40&&j<36)k=v<.22?'officetel':v<.40?'mall':v<.54?'aptL':v<.65?'house':'tree';
  else if(i>4&&j>=60)k=v<.58?'hanok':v<.70?'house':'tree';
  else k=v<.32?'house':v<.49?'villa':v<.61?'aptL':v<.71?'tree':'parkS';
  place(k,i,j,2.8);
 }
 // Missing ordinary buildable types: fit in a suitable new district, not at an old position.
 const exclude=new Set(['gate','dokdo']);
 for(const k of Object.keys(B)){if(exclude.has(k)||counts[k]||!B[k]?.w||!MAKE[k])continue;const b=B[k];let pos=b.cat==='farm'?[-96,85]:b.cat==='deco'?[-130,12]:b.cat==='pub'?[-42,33]:b.cat==='edu'?[-124,12]:[-16,38];place(k,...pos,19);}
 const result={v:'2.5.1',R:Object.values(RR).map(r=>({...r,curves:CV(r)})),r:[...roads].map(([k,r])=>[k,r.id,r.idx,r.dir,r.cw?1:0,r.br||0,r.tn||0,r.cv?1:0]),b:out,t:9*60,lv:3,f:null,z:'',w:'',hero:[-115,88.35],cam:{t:[-112,groundAt(-112,63)+3,63],p:[-112,groundAt(-112,63)+200,311]},planningPreview:{layout:'새빛 신도시',counts,created,errors,connected:walk.size,cells:roads.size}};
 LOADING=false;return result;
}
