import * as THREE from 'three';

/**
 * Detailed, articulated procedural human cyberpunk character.
 * Feet rest at y = 0 so it stays perfectly grounded on the road and interior floors.
 */
export function createPlayerCharacter() {
  const root = new THREE.Group();
  const geometryCache = new Map();
  const getGeometry = (key, create) => {
    if (!geometryCache.has(key)) geometryCache.set(key, create());
    return geometryCache.get(key);
  };
  const boxGeo = (w, h, d) => getGeometry(`box:${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
  const sphereGeo = getGeometry('sphere', () => new THREE.SphereGeometry(1, 16, 12));
  const capsuleGeo = (radius, length) =>
    getGeometry(`capsule:${radius},${length}`, () => new THREE.CapsuleGeometry(radius, length, 4, 10));
  const cylinderGeo = (top, bottom, height, segments = 16, open = false) =>
    getGeometry(
      `cylinder:${top},${bottom},${height},${segments},${open}`,
      () => new THREE.CylinderGeometry(top, bottom, height, segments, 1, open)
    );
  const torusGeo = (radius, tube) =>
    getGeometry(`torus:${radius},${tube}`, () => new THREE.TorusGeometry(radius, tube, 6, 20));
  const addMesh = (parent, geometry, material, position, scale, rotation) => {
    const mesh = new THREE.Mesh(geometry, material);
    if (position) mesh.position.set(position[0], position[1], position[2]);
    if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
    if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
    parent.add(mesh);
    return mesh;
  };

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd6ac98, roughness: 0.68 });
  const skinShadeMat = new THREE.MeshStandardMaterial({ color: 0x9a6d63, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x11151e, roughness: 0.78 });
  const hairHighlightMat = new THREE.MeshStandardMaterial({ color: 0x293345, roughness: 0.62, metalness: 0.12 });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: 0x3b4e67,
    emissive: 0x16233a,
    emissiveIntensity: 0.48,
    roughness: 0.72,
    metalness: 0.12
  });
  const jacketPanelMat = new THREE.MeshStandardMaterial({
    color: 0x5c7088,
    emissive: 0x15243a,
    emissiveIntensity: 0.28,
    roughness: 0.62,
    metalness: 0.18
  });
  const jacketDarkMat = new THREE.MeshStandardMaterial({ color: 0x17202d, roughness: 0.82 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x171d29, roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x303a49,
    emissive: 0x0c1421,
    emissiveIntensity: 0.2,
    roughness: 0.82
  });
  const pantsPanelMat = new THREE.MeshStandardMaterial({ color: 0x3b4555, roughness: 0.7 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x171d27, roughness: 0.5, metalness: 0.22 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x202936, roughness: 0.62, metalness: 0.12 });
  const armorMat = new THREE.MeshStandardMaterial({ color: 0x52647b, roughness: 0.42, metalness: 0.48 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x8995a4, roughness: 0.34, metalness: 0.72 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xe9e5db, roughness: 0.3 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x248e9b, roughness: 0.28, metalness: 0.18 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x10131b });
  const cyanGlow = new THREE.MeshStandardMaterial({
    color: 0x123b43,
    emissive: 0x00aab8,
    emissiveIntensity: 0.72,
    roughness: 0.34,
    metalness: 0.28
  });
  const magentaGlow = new THREE.MeshStandardMaterial({
    color: 0x451b38,
    emissive: 0xa51c68,
    emissiveIntensity: 0.48,
    roughness: 0.4,
    metalness: 0.2
  });

  const hips = new THREE.Group();
  hips.position.y = 0.94;
  root.add(hips);

  addMesh(hips, cylinderGeo(0.16, 0.145, 0.2, 18), pantsMat, [0, 0, 0], [1.12, 1, 0.88]);
  addMesh(hips, cylinderGeo(0.17, 0.165, 0.055, 18), armorMat, [0, 0.075, 0], [1.12, 1, 0.88]);
  addMesh(hips, boxGeo(0.078, 0.048, 0.024), cyanGlow, [0, 0.075, 0.154]);
  addMesh(hips, boxGeo(0.038, 0.052, 0.026), metalMat, [-0.145, 0.075, 0.07]);
  addMesh(hips, boxGeo(0.038, 0.052, 0.026), metalMat, [0.145, 0.075, 0.07]);

  const torso = new THREE.Group();
  torso.position.y = 0.08;
  hips.add(torso);

  addMesh(torso, cylinderGeo(0.158, 0.145, 0.27, 18), shirtMat, [0, 0.15, 0], [1, 1, 0.82]);
  addMesh(torso, cylinderGeo(0.218, 0.165, 0.42, 20), jacketMat, [0, 0.365, 0], [1, 1, 0.8]);

  // Layered front panels, pockets, seams, and a restrained illuminated zipper.
  addMesh(torso, boxGeo(0.115, 0.29, 0.022), jacketPanelMat, [-0.067, 0.36, 0.145], null, [0, 0, -0.035]);
  addMesh(torso, boxGeo(0.115, 0.29, 0.022), jacketPanelMat, [0.067, 0.36, 0.145], null, [0, 0, 0.035]);
  addMesh(torso, boxGeo(0.012, 0.29, 0.012), metalMat, [0, 0.35, 0.159]);
  addMesh(torso, boxGeo(0.025, 0.045, 0.014), cyanGlow, [0.009, 0.46, 0.162]);
  addMesh(torso, boxGeo(0.083, 0.075, 0.025), jacketDarkMat, [-0.125, 0.31, 0.116]);
  addMesh(torso, boxGeo(0.083, 0.075, 0.025), jacketDarkMat, [0.125, 0.31, 0.116]);
  addMesh(torso, boxGeo(0.052, 0.008, 0.01), metalMat, [-0.125, 0.35, 0.133]);
  addMesh(torso, boxGeo(0.052, 0.008, 0.01), metalMat, [0.125, 0.35, 0.133]);
  addMesh(torso, boxGeo(0.014, 0.19, 0.012), magentaGlow, [0, 0.34, -0.16]);

  addMesh(torso, boxGeo(0.13, 0.24, 0.09), jacketMat, [-0.105, 0.08, -0.015], null, [0, 0, -0.035]);
  addMesh(torso, boxGeo(0.13, 0.24, 0.09), jacketMat, [0.105, 0.08, -0.015], null, [0, 0, 0.035]);
  addMesh(torso, cylinderGeo(0.12, 0.14, 0.12, 18, true), jacketDarkMat, [0, 0.57, -0.005]);
  addMesh(torso, torusGeo(0.12, 0.012), cyanGlow, [0, 0.625, -0.005], null, [Math.PI / 2, 0, 0]);
  addMesh(torso, boxGeo(0.115, 0.018, 0.018), cyanGlow, [-0.15, 0.49, 0.035], null, [0, 0, -0.08]);
  addMesh(torso, boxGeo(0.115, 0.018, 0.018), cyanGlow, [0.15, 0.49, 0.035], null, [0, 0, 0.08]);

  // Neck and subtle collarbone detail.
  addMesh(torso, cylinderGeo(0.058, 0.068, 0.13, 14), skinMat, [0, 0.575, 0]);
  addMesh(torso, boxGeo(0.18, 0.025, 0.018), shirtMat, [0, 0.525, 0.095]);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.705;
  torso.add(headGroup);

  addMesh(headGroup, sphereGeo, skinMat, [0, 0, 0], [0.108, 0.133, 0.105]);
  addMesh(headGroup, sphereGeo, skinShadeMat, [0, -0.078, 0.036], [0.067, 0.025, 0.063]);
  addMesh(headGroup, sphereGeo, skinMat, [-0.112, -0.005, 0], [0.026, 0.043, 0.032]);
  addMesh(headGroup, sphereGeo, skinMat, [0.112, -0.005, 0], [0.026, 0.043, 0.032]);

  // Hair cap and swept-back locks leave the face visible.
  const hairCapGeo = getGeometry(
    'hair-cap',
    () => new THREE.SphereGeometry(1, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58)
  );
  addMesh(headGroup, hairCapGeo, hairMat, [0, 0.025, -0.012], [0.114, 0.128, 0.108], [-0.15, 0, 0]);
  addMesh(headGroup, sphereGeo, hairMat, [0, -0.005, -0.075], [0.096, 0.095, 0.07]);
  addMesh(headGroup, capsuleGeo(0.034, 0.075), hairHighlightMat, [0, 0.073, -0.045], [1, 0.75, 1], [Math.PI / 2, 0, 0]);
  addMesh(headGroup, capsuleGeo(0.026, 0.07), hairMat, [-0.085, 0.012, -0.025], [1, 1, 0.8], [0, 0, -0.12]);
  addMesh(headGroup, capsuleGeo(0.026, 0.07), hairMat, [0.085, 0.012, -0.025], [1, 1, 0.8], [0, 0, 0.12]);

  // Small eyes, brows, nose, and mouth give the face readable features at close range.
  for (const side of [-1, 1]) {
    addMesh(headGroup, sphereGeo, skinShadeMat, [side * 0.043, 0.018, 0.092], [0.026, 0.018, 0.012]);
    addMesh(headGroup, sphereGeo, eyeMat, [side * 0.043, 0.018, 0.101], [0.018, 0.010, 0.008]);
    addMesh(headGroup, sphereGeo, irisMat, [side * 0.043, 0.018, 0.108], [0.007, 0.008, 0.004]);
    addMesh(headGroup, sphereGeo, pupilMat, [side * 0.043, 0.018, 0.111], [0.0035, 0.005, 0.002]);
    addMesh(headGroup, boxGeo(0.042, 0.008, 0.008), hairMat, [side * 0.043, 0.043, 0.098], null, [0, 0, side * -0.08]);
  }
  addMesh(headGroup, sphereGeo, skinMat, [0, -0.018, 0.103], [0.015, 0.03, 0.022]);
  addMesh(headGroup, boxGeo(0.035, 0.006, 0.006), skinShadeMat, [0, -0.061, 0.097]);
  addMesh(headGroup, boxGeo(0.022, 0.035, 0.018), armorMat, [-0.132, 0.005, 0], null, [0, 0, 0.12]);
  addMesh(headGroup, boxGeo(0.026, 0.014, 0.014), cyanGlow, [-0.145, 0.005, 0]);

  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.255, 0.455, 0);
    torso.add(shoulder);

    addMesh(shoulder, sphereGeo, jacketPanelMat, [0, 0, 0], [0.085, 0.075, 0.08]);
    addMesh(shoulder, capsuleGeo(0.052, 0.2), jacketMat, [0, -0.15, 0]);
    addMesh(shoulder, boxGeo(0.105, 0.035, 0.09), armorMat, [side * 0.008, -0.005, 0.015], null, [0, 0, side * 0.1]);
    addMesh(shoulder, boxGeo(0.055, 0.012, 0.012), cyanGlow, [0, -0.003, 0.064]);

    const elbow = new THREE.Group();
    elbow.position.y = -0.29;
    shoulder.add(elbow);

    addMesh(elbow, capsuleGeo(0.045, 0.18), jacketMat, [0, -0.12, 0]);
    addMesh(elbow, boxGeo(0.09, 0.045, 0.074), armorMat, [0, -0.225, 0]);
    addMesh(elbow, boxGeo(0.052, 0.025, 0.008), cyanGlow, [0, -0.224, 0.041]);

    if (side === -1) {
      addMesh(elbow, boxGeo(0.09, 0.07, 0.075), jacketDarkMat, [0, -0.205, -0.018]);
      addMesh(elbow, boxGeo(0.058, 0.043, 0.012), cyanGlow, [0, -0.205, 0.023]);
    }

    addMesh(elbow, sphereGeo, gloveMat, [0, -0.28, 0], [0.052, 0.061, 0.04]);
    const fingerGeo = capsuleGeo(0.009, 0.038);
    for (let i = 0; i < 4; i++) {
      const fingerX = (i - 1.5) * 0.022;
      addMesh(elbow, fingerGeo, gloveMat, [fingerX, -0.337, 0.006], [1, 1, 0.9]);
    }
    addMesh(elbow, capsuleGeo(0.01, 0.035), gloveMat, [side * 0.055, -0.292, 0.012], null, [0, 0, side * 0.72]);

    return { shoulder, elbow };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // --- Helper: Articulated Leg ---
  function buildLeg(side) {
    const hipJoint = new THREE.Group();
    hipJoint.position.set(side * 0.105, -0.055, 0);
    hips.add(hipJoint);

    addMesh(hipJoint, capsuleGeo(0.073, 0.29), pantsMat, [0, -0.205, 0]);
    addMesh(hipJoint, boxGeo(0.055, 0.16, 0.018), pantsPanelMat, [side * -0.045, -0.22, 0.063]);

    const kneeJoint = new THREE.Group();
    kneeJoint.position.y = -0.41;
    hipJoint.add(kneeJoint);

    addMesh(kneeJoint, sphereGeo, armorMat, [0, 0, 0.055], [0.067, 0.07, 0.035]);
    addMesh(kneeJoint, boxGeo(0.035, 0.012, 0.012), cyanGlow, [0, 0, 0.09]);
    addMesh(kneeJoint, capsuleGeo(0.057, 0.27), pantsMat, [0, -0.18, 0]);
    addMesh(kneeJoint, boxGeo(0.025, 0.17, 0.014), pantsPanelMat, [side * -0.035, -0.19, 0.047]);

    addMesh(kneeJoint, capsuleGeo(0.075, 0.105), bootMat, [0, -0.39, 0.065], [1, 1.2, 0.9], [Math.PI / 2, 0, 0]);
    addMesh(kneeJoint, boxGeo(0.14, 0.026, 0.285), jacketDarkMat, [0, -0.451, 0.075]);
    addMesh(kneeJoint, boxGeo(0.11, 0.018, 0.19), cyanGlow, [0, -0.431, 0.09]);
    addMesh(kneeJoint, boxGeo(0.045, 0.012, 0.07), metalMat, [0, -0.365, 0.12]);

    return { hipJoint, kneeJoint };
  }

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  return {
    group: root,
    hips,
    torso,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    phase: 0,
    moveBlend: 0
  };
}

/**
 * Smoothly animates Idle, Walk, Run, and Jump states without sliding or snapping.
 */
export function updatePlayerAnimation(player, speed, isSprinting, isGrounded, dt, elapsed) {
  const isMoving = speed > 0.2;
  const targetBlend = isMoving ? 1 : 0;
  player.moveBlend = THREE.MathUtils.lerp(player.moveBlend, targetBlend, Math.min(1, dt * 10));

  if (isMoving && isGrounded) {
    const cycleRate = isSprinting ? 13.5 : 8.5;
    player.phase += dt * cycleRate;
  }

  const strideAmp = isSprinting ? 0.72 : 0.44;
  const armAmp = isSprinting ? 0.78 : 0.42;
  const swing = Math.sin(player.phase) * player.moveBlend;

  const breathe = Math.sin(elapsed * 2.1) * 0.014;
  const bob = Math.abs(Math.cos(player.phase)) * (isSprinting ? 0.065 : 0.032) * player.moveBlend;

  if (!isGrounded) {
    player.hips.position.y = 0.94;
    player.torso.rotation.x = 0.14;
    player.leftLeg.hipJoint.rotation.x = -0.35;
    player.leftLeg.kneeJoint.rotation.x = 0.55;
    player.rightLeg.hipJoint.rotation.x = 0.15;
    player.rightLeg.kneeJoint.rotation.x = 0.35;
    player.leftArm.shoulder.rotation.x = -0.5;
    player.rightArm.shoulder.rotation.x = -0.5;
    return;
  }

  player.hips.position.y = 0.94 + bob + breathe * 0.4;
  player.torso.rotation.x = (isSprinting ? 0.18 : 0.06) * player.moveBlend;
  player.torso.rotation.y = swing * 0.09;
  player.headGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.08 * (1 - player.moveBlend);

  player.leftLeg.hipJoint.rotation.x = swing * strideAmp;
  player.rightLeg.hipJoint.rotation.x = -swing * strideAmp;
  player.leftLeg.kneeJoint.rotation.x = Math.max(0, -swing) * (isSprinting ? 0.85 : 0.45) + 0.05;
  player.rightLeg.kneeJoint.rotation.x = Math.max(0, swing) * (isSprinting ? 0.85 : 0.45) + 0.05;

  player.leftArm.shoulder.rotation.x = -swing * armAmp;
  player.rightArm.shoulder.rotation.x = swing * armAmp;
  player.leftArm.shoulder.rotation.z = -0.06 - breathe * 0.5;
  player.rightArm.shoulder.rotation.z = 0.06 + breathe * 0.5;

  const elbowIdle = -0.18;
  player.leftArm.elbow.rotation.x = elbowIdle - Math.max(0, swing) * (isSprinting ? 0.8 : 0.35);
  player.rightArm.elbow.rotation.x = elbowIdle - Math.max(0, -swing) * (isSprinting ? 0.8 : 0.35);
}
