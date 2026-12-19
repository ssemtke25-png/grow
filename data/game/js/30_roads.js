// ── 1.1.2+ 도로·다리 미니어처 디테일 패치 (30_roads.js 끝부분에 추가) ──
(function enhanceRoadsAndBridges(){
  // 1) 단색 도로에 아주 은은한 모형 입자 텍스처 입히기
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) {
    const x = (i * 37) % 128, y = (i * 73) % 128;
    const v = i % 2 ? 235 : 255;
    ctx.fillStyle = `rgba(${v},${v},${v},0.14)`;
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  roadMatA.map = tex;
  roadMatB.map = tex;
  roadMatA.roughness = 0.9;
  roadMatB.roughness = 0.9;
  roadMatA.needsUpdate = roadMatB.needsUpdate = true;

  // 2) 다리 상판 두께·교각·양쪽 아기자기한 난간 보강
  const _rebuildRoads = rebuildRoads;
  rebuildRoads = function(){
    _rebuildRoads();
    const extra = new THREE.Group();
    extra.name = 'bridgeToyDetail';
    const deckMat = M('#d9d4c7');
    const railMat = M('#f4efe4');
    const pierMat = M('#8d95a0');

    for (const [k, r] of roads) {
      if (r.tn || !r.br || r.cv) continue;
      const [i, j] = k.split(',').map(Number);
      if (!cellBridge(i, j)) continue;
      const x = cx(i), z = cz(j);
      const y = roadY(i, j, x, z);
      const gy = Math.min(groundAt(x, z), ground0(x, z) - 0.8);

      // 상판 아래 턱(장난감 블록 두께감)
      const slabH = Math.max(0.28, Math.min(0.9, (y - gy) * 0.45));
      const slab = new THREE.Mesh(new THREE.BoxGeometry(CS * 0.98, slabH, CS * 0.98), deckMat);
      slab.position.set(x, y - slabH * 0.5 - 0.04, z);
      slab.castShadow = slab.receiveShadow = true;
      extra.add(slab);

      // 물속까지 내려가는 교각(2열)
      if ((i + j) % 2 === 0 && y - gy > 0.4) {
        const h = y - gy;
        for (const sx of [-CS * 0.28, CS * 0.28]) {
          const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, h, 8), pierMat);
          pier.position.set(x + sx, gy + h * 0.5, z);
          pier.castShadow = true;
          extra.add(pier);
        }
      }

      // 길과 이어지지 않은 바깥쪽 변에 난간 레일 + 기둥
      const edgeCheck = [
        [1, 0, 0, CS * 0.48, 0.16, CS],
        [-1, 0, 0, -CS * 0.48, 0.16, CS],
        [0, 1, CS, 0, CS * 0.48, 0.16],
        [0, -1, CS, 0, -CS * 0.48, 0.16],
      ];
      for (let e = 0; e < edgeCheck.length; e++) {
        const [di, dj, w, d] = edgeCheck[e];
        if (roads.has(key(i + di, j + dj))) continue;
        const rx = x + di * (CS * 0.47);
        const rz = z + dj * (CS * 0.47);
        const ry = roadY(i, j, rx, rz);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(di ? 0.18 : CS * 0.96, 0.14, dj ? 0.18 : CS * 0.96), railMat);
        rail.position.set(rx, ry + 0.55, rz);
        extra.add(rail);
        for (const t of [-0.35, 0, 0.35]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.14), railMat);
          post.position.set(rx + (di ? 0 : t * CS), ry + 0.29, rz + (dj ? 0 : t * CS));
          extra.add(post);
        }
      }
    }
    if (extra.children.length) {
      bakeDeco(extra);
      roadGroup.add(extra);
    }
  };
})();
