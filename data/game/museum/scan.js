// 진짜 유물 스캔 (국립중앙박물관 3D 데이터, 공공누리 1유형) : scan/<id>.bin (모양) + scan/<id>.webp (표면 사진)
(()=>{const M=window.GROW_MUSEUM=window.GROW_MUSEUM||{},S=M.scan={},C={};
// 받아 둔 것은 마지막에 본 넷까지 남겨 둠 (받는 중인 것은 지우지 않음 : 가까이 서서 부르는 것과 눌러서 부르는 것이 겹쳐도 괜찮게) · 못 받으면 잠깐 쉬고 한 번 더
const R=new Map(),one=(id,U)=>Promise.all([fetch(U(`scan/${id}.bin`)).then(r=>{if(!r.ok)throw id;return r.arrayBuffer();}),new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=U(`scan/${id}.webp`);})]);
const keep=(id,r)=>{R.delete(id);R.set(id,r);S.drop();return r;};
S.load=(id,U)=>{if(R.has(id))return Promise.resolve(keep(id,R.get(id)));return C[id]||(C[id]=one(id,U).catch(()=>new Promise(ok=>setTimeout(ok,900)).then(()=>one(id,U))).then(r=>{delete C[id];return keep(id,r);},e=>{delete C[id];throw e;}));};
S.drop=()=>{while(R.size>4)R.delete(R.keys().next().value);};
S.make=(id,T,o1={})=>{const[b,im]=R.get(id),h=new DataView(b),n=h.getUint32(0,true),m=h.getUint32(4,true),s=h.getFloat32(8,true),g=new T.BufferGeometry();let o=16;const I=new Uint16Array(b,o,m);o+=m*2+(m%2?2:0);const uv=new Uint16Array(b,o,n*2);o+=n*4;const N=new Int8Array(b,o,n*4);o+=n*4;const P=new Int16Array(b,o,n*3);
g.setIndex(new T.BufferAttribute(I,1));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(N,4),3,0,true));const Q=new Float32Array(n*3);for(let i=0;i<Q.length;i++)Q[i]=P[i]*s;g.setAttribute('position',new T.BufferAttribute(Q,3));
const t=new T.Texture(im);t.anisotropy=4;t.needsUpdate=true;const k=new T.ShaderMaterial({uniforms:{t:{value:t},c:{value:new T.Color(o1.tn||'#ffffff')}},side:T.DoubleSide,vertexShader:'varying vec2 u;varying vec3 N,V;void main(){u=uv;N=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);V=-q.xyz;gl_Position=projectionMatrix*q;}',
fragmentShader:'varying vec2 u;varying vec3 N,V;uniform sampler2D t;uniform vec3 c;void main(){vec3 n=normalize(N),v=normalize(V);if(dot(n,v)<0.)n=-n;vec3 k=pow(texture2D(t,u).rgb*c,vec3(.70))*1.22;vec3 l=normalize(vec3(-.58,.78,.72));float d=max(0.,dot(n,l)),e=max(0.,dot(n,normalize(vec3(.80,.18,.50)))),f=pow(1.-max(0.,dot(n,v)),3.);vec3 r=reflect(-v,n);gl_FragColor=vec4(clamp(k*(.50+.72*d+.24*e)+vec3(.20,.17,.13)*f*.5+vec3(1.,.95,.85)*pow(max(0.,dot(r,l)),18.)*.16,0.,1.),1.);}'});
const G=new T.Group();G.add(new T.Mesh(g,k));G.userData.bottom=h.getFloat32(12,true);G.userData.dispose=()=>{g.dispose();t.dispose();k.dispose();};return G;};
})();
