import * as THREE from 'three';
import { worldState, addCollider, getDistrictAt } from '../state.js';
import { createRoadTexture, createWindowTexture, createSignTexture, createLightPoolTexture } from '../textures.js';

const SIGN_POOL = [
  ['AFTERGLOW', 'BAR // SYNTH LOUNGE'],
  ['CYBER', 'TECH LABS'],
  ['RAMEN', 'OPEN 24/7'],
  ['KAIJU', 'ARCADE'],
  ['NEXUS', 'CORPO HUB'],
  ['BLACK', 'MARKET'],
  ['ORBIT', 'NIGHTCLUB'],
  ['MEDBAY', 'AUGMENTATIONS'],
  ['DRIFT', 'GARAGE'],
  ['NEON', 'ROOMS']
];

export function buildCity(scene) {
  // --- Dark Charcoal Wet Asphalt Ground (low metalness so it never turns glowing blue) ---
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(520, 520),
    new THREE.MeshStandardMaterial({
      map: createRoadTexture(),
      roughness: 0.72,
      metalness: 0.08
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  scene.add(ground);

  const crossMat = new THREE.MeshBasicMaterial({ color: 0xd0d6de, transparent: true, opacity: 0.48 });
  const blockStep = 56;
  const gridRange = 168;

  for (let i = -gridRange; i <= gridRange; i += blockStep) {
    worldState.roadLines.push({ type: 'h', pos: i });
    worldState.roadLines.push({ type: 'v', pos: i });
  }

  // Crosswalks at central intersections
  for (let ix = -56; ix <= 56; ix += 56) {
    for (let iz = -56; iz <= 56; iz += 56) {
      for (let s = -4; s <= 4; s += 2) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 3.8), crossMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(ix + s, 0.025, iz + 6.5);
        scene.add(stripe);
      }
    }
  }

  const trimMatCache = new Map();
  const getTrimMat = (color) => {
    if (!trimMatCache.has(color)) {
      trimMatCache.set(color, new THREE.MeshBasicMaterial({ color }));
    }
    return trimMatCache.get(color);
  };

  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x2a2d34, roughness: 0.85, metalness: 0.05 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x3b3f48, roughness: 0.8, metalness: 0.05 });
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: 0.6, metalness: 0.25 });
  const warmShopMat = new THREE.MeshBasicMaterial({ color: 0xffd28a, transparent: true, opacity: 0.82 });
  const antennaMat = new THREE.MeshStandardMaterial({ color: 0x353942, metalness: 0.6, roughness: 0.4 });
  const vendMat = new THREE.MeshStandardMaterial({ color: 0x1d222c, emissive: 0x00f5ff, emissiveIntensity: 0.35 });

  // --- Generate City Blocks across 5 Districts ---
  for (let bx = -gridRange; bx < gridRange; bx += blockStep) {
    for (let bz = -gridRange; bz < gridRange; bz += blockStep) {
      const cx = bx + blockStep / 2;
      const cz = bz + blockStep / 2;
      if (Math.hypot(cx, cz) < 42) continue;

      const district = getDistrictAt(cx, cz);
      const accent = district.accents[Math.floor(Math.random() * district.accents.length)];

      // Concrete sidewalk pad with subtle raised curb border
      const pad = new THREE.Mesh(new THREE.BoxGeometry(blockStep - 14, 0.24, blockStep - 14), sidewalkMat);
      pad.position.set(cx, 0.12, cz);
      scene.add(pad);

      const curb = new THREE.Mesh(new THREE.BoxGeometry(blockStep - 13.6, 0.16, blockStep - 13.6), curbMat);
      curb.position.set(cx, 0.08, cz);
      scene.add(curb);

      const subCount = Math.random() > 0.45 ? 2 : 1;
      for (let s = 0; s < subCount; s++) {
        const w = subCount === 2 ? 14 + Math.random() * 4 : 24 + Math.random() * 8;
        const d = subCount === 2 ? 16 + Math.random() * 8 : 22 + Math.random() * 8;
        const h = district.heightRange[0] + Math.random() * (district.heightRange[1] - district.heightRange[0]);
        const ox = subCount === 2 ? (s === 0 ? -9 : 9) : 0;
        const oz = (Math.random() - 0.5) * 4;
        const x = cx + ox;
        const z = cz + oz;

        const winTex = createWindowTexture(accent);
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, d),
          new THREE.MeshStandardMaterial({
            color: 0x1a1c22,
            emissiveMap: winTex,
            emissive: 0xffffff,
            emissiveIntensity: 0.78,
            roughness: 0.65,
            metalness: 0.18
          })
        );
        body.position.set(x, h / 2, z);
        scene.add(body);

        // Corner architectural ribs for depth (breaks up flat box silhouettes)
        const ribGeo = new THREE.BoxGeometry(0.65, h, 0.65);
        [
          [-w / 2, -d / 2],
          [w / 2, -d / 2],
          [-w / 2, d / 2],
          [w / 2, d / 2]
        ].forEach(([rx, rz]) => {
          const rib = new THREE.Mesh(ribGeo, pillarMat);
          rib.position.set(x + rx, h / 2, z + rz);
          scene.add(rib);
        });

        // Stepped upper crown + rooftop equipment / antenna
        if (Math.random() > 0.3) {
          const crownH = 3.5 + Math.random() * 6;
          const crown = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.66, crownH, d * 0.66),
            pillarMat
          );
          crown.position.set(x, h + crownH / 2, z);
          scene.add(crown);

          if (Math.random() > 0.4) {
            const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 11, 6), antennaMat);
            spire.position.set(x, h + crownH + 5.5, z);
            scene.add(spire);
          }
        }

        // Thin neon rooftop accent trim (accent only, not whole glowing building)
        const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.28, d + 0.25), getTrimMat(accent));
        trim.position.set(x, h + 0.1, z);
        scene.add(trim);

        // Street-level warm storefront glass band + overhang awning
        const shopGlass = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.72, 2.6), warmShopMat);
        shopGlass.position.set(x, 1.55, z + d / 2 + 0.04);
        scene.add(shopGlass);

        const awning = new THREE.Mesh(
          new THREE.BoxGeometry(w + 0.6, 0.24, 1.45),
          pillarMat
        );
        awning.position.set(x, 3.2, z + d / 2 + 0.72);
        scene.add(awning);

        const awningTrim = new THREE.Mesh(
          new THREE.BoxGeometry(w + 0.62, 0.12, 0.12),
          getTrimMat(accent)
        );
        awningTrim.position.set(x, 3.16, z + d / 2 + 1.42);
        scene.add(awningTrim);

        // Street-level vending machine
        if (Math.random() > 0.5) {
          const vend = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.7), vendMat);
          vend.position.set(x - w / 3, 1.12, z + d / 2 + 0.65);
          scene.add(vend);
        }

        // Skybridge between twin towers
        if (subCount === 2 && s === 1 && (district.id === 'downtown' || district.id === 'neon') && Math.random() > 0.5) {
          const bridgeY = 14 + Math.random() * 14;
          const bridge = new THREE.Mesh(
            new THREE.BoxGeometry(10, 2.2, 4),
            new THREE.MeshStandardMaterial({ color: 0x20242c, roughness: 0.5, metalness: 0.3 })
          );
          bridge.position.set(cx, bridgeY, cz);
          scene.add(bridge);
        }

        // Rooftop Landing Pad for flying vehicles
        if (h > 28 && Math.random() > 0.82) {
          const padRing = new THREE.Mesh(
            new THREE.RingGeometry(2.6, 3.2, 24),
            new THREE.MeshBasicMaterial({ color: 0x00ff9f, side: THREE.DoubleSide })
          );
          padRing.rotation.x = -Math.PI / 2;
          padRing.position.set(x, h + 0.36, z);
          scene.add(padRing);
          worldState.landingPads.push({ x, y: h + 0.36, z, district: district.id });
        }

        // Neon billboard sign
        if (Math.random() > 0.48) {
          const word = SIGN_POOL[Math.floor(Math.random() * SIGN_POOL.length)];
          const sign = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 3.2, 8.2),
            new THREE.MeshBasicMaterial({ map: createSignTexture(word[0], word[1], accent) })
          );
          sign.position.set(x + (ox >= 0 ? w / 2 + 0.35 : -w / 2 - 0.35), 7 + Math.random() * 10, z);
          scene.add(sign);
        }

        addCollider(x, z, w, d);
        worldState.buildings.push({ x, z, w, d, h, district: district.id, color: accent });
      }
    }
  }

  // --- Featured Landmark: AFTERGLOW BAR ---
  const barPos = { x: 18, z: -18 };
  const barMesh = new THREE.Mesh(
    new THREE.BoxGeometry(12, 14, 12),
    new THREE.MeshStandardMaterial({
      color: 0x1e1824,
      emissiveMap: createWindowTexture('#ff2ea6'),
      emissive: 0xffffff,
      emissiveIntensity: 0.72
    })
  );
  barMesh.position.set(barPos.x, 7, barPos.z);
  scene.add(barMesh);

  const barSign = new THREE.Mesh(
    new THREE.BoxGeometry(9.2, 3.0, 0.35),
    new THREE.MeshBasicMaterial({ map: createSignTexture('AFTERGLOW', 'BAR // SYNTH LOUNGE', '#ff2ea6', '#16021a') })
  );
  barSign.position.set(barPos.x, 5.2, barPos.z + 6.3);
  scene.add(barSign);

  const barLight = new THREE.PointLight(0xff2ea6, 38, 22, 1.5);
  barLight.position.set(barPos.x, 4.0, barPos.z + 8.0);
  scene.add(barLight);

  addCollider(barPos.x, barPos.z, 12, 12);
  worldState.buildings.push({ x: barPos.x, z: barPos.z, w: 12, d: 12, h: 14, district: 'neon', color: '#ff2ea6' });
  worldState.interactables.push({
    x: barPos.x,
    z: barPos.z + 8,
    radius: 4.5,
    label: '[E] ENTER AFTERGLOW BAR',
    message: 'Enterable Bar Interior & Bartender Dialogue'
  });

  // Hacking Terminal
  const term = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2.1, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x1c222b, emissive: 0x00f5ff, emissiveIntensity: 0.65 })
  );
  term.position.set(-10, 1.05, -8);
  scene.add(term);

  const termLight = new THREE.PointLight(0x00f5ff, 22, 14, 1.6);
  termLight.position.set(-10, 2.3, -6.5);
  scene.add(termLight);

  addCollider(-10, -8, 1.1, 0.7);
  worldState.interactables.push({
    x: -10,
    z: -6.8,
    radius: 3.4,
    label: '[E] JACK INTO TERMINAL',
    message: 'Hacking Terminal'
  });

  // --- Instanced White Streetlamps + Subtle Warm Light Pools ---
  const lampCount = 120;
  const poleGeo = new THREE.CylinderGeometry(0.09, 0.12, 5.8, 6);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x353942, metalness: 0.6, roughness: 0.4 });
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampCount);

  const bulbGeo = new THREE.SphereGeometry(0.24, 6, 6);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff1d6 });
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lampCount);

  const poolGeo = new THREE.PlaneGeometry(9.5, 9.5);
  poolGeo.rotateX(-Math.PI / 2);
  const poolMat = new THREE.MeshBasicMaterial({
    map: createLightPoolTexture('rgba(255, 232, 185, 0.22)'),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const pools = new THREE.InstancedMesh(poolGeo, poolMat, lampCount);

  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let z = -168; z <= 168 && idx < lampCount; z += 28) {
    for (let x = -112; x <= 112 && idx < lampCount; x += 56) {
      dummy.position.set(x - 6, 2.9, z);
      dummy.updateMatrix();
      poles.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x - 6, 5.8, z);
      dummy.updateMatrix();
      bulbs.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x - 6, 0.03, z);
      dummy.updateMatrix();
      pools.setMatrixAt(idx, dummy.matrix);
      idx++;
    }
  }
  scene.add(poles, bulbs, pools);

  // --- Flying Cars Traffic ---
  const flyingCars = [];
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff4d6 });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2266 });
  const carBodyMat = new THREE.MeshStandardMaterial({ color: 0x1e2028, metalness: 0.5, roughness: 0.35 });

  for (let i = 0; i < 42; i++) {
    const dir = Math.random() > 0.5 ? 1 : -1;
    const axis = Math.random() > 0.5 ? 'z' : 'x';
    const group = new THREE.Group();

    group.add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 3.8), carBodyMat));
    const front = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.2, 0.22), dir > 0 ? headMat : tailMat);
    front.position.set(0, 0, 1.95);
    group.add(front);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.2, 0.22), dir > 0 ? tailMat : headMat);
    back.position.set(0, 0, -1.95);
    group.add(back);

    if (axis === 'x') group.rotation.y = Math.PI / 2;
    group.position.set(
      (Math.random() - 0.5) * 320,
      20 + Math.random() * 52,
      (Math.random() - 0.5) * 320
    );
    scene.add(group);
    flyingCars.push({ mesh: group, axis, speed: dir * (22 + Math.random() * 28) });
  }

  // --- 3D Rain Particles ---
  const rainCount = 2600;
  const rainGeo = new THREE.BufferGeometry();
  const rainPos = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (Math.random() - 0.5) * 75;
    rainPos[i * 3 + 1] = Math.random() * 44;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * 75;
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.PointsMaterial({ color: 0xd0dce8, size: 0.14, transparent: true, opacity: 0.42 });
  const rain = new THREE.Points(rainGeo, rainMat);
  scene.add(rain);

  return { flyingCars, rain, rainGeo, rainMat, rainCount };
}
