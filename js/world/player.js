import * as THREE from 'three';

/**
 * Detailed, articulated procedural human cyberpunk character.
 * Feet rest at y = 0 so it stays perfectly grounded on the road and interior floors.
 */
export function createPlayerCharacter() {
  const root = new THREE.Group();

  // --- Shared Materials (tuned to stay readable at night) ---
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd8b8a6, roughness: 0.65, metalness: 0.05 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x16171d, roughness: 0.75 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x2e3546, roughness: 0.52, metalness: 0.25 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x1b1f29, roughness: 0.7 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x20242e, roughness: 0.75, metalness: 0.1 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x16181f, roughness: 0.5, metalness: 0.3 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x191c24, roughness: 0.6, metalness: 0.2 });
  const armorMat = new THREE.MeshStandardMaterial({ color: 0x3b4459, roughness: 0.4, metalness: 0.45 });

  const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x00f5ff });
  const magentaGlow = new THREE.MeshBasicMaterial({ color: 0xff2ea6 });

  // --- Hips / Pelvis (Animation Root) ---
  const hips = new THREE.Group();
  hips.position.y = 0.94;
  root.add(hips);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.145, 0.18, 12), pantsMat);
  pelvis.scale.set(1.15, 1, 0.85);
  hips.add(pelvis);

  // Futuristic Belt + Glowing Buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.162, 0.055, 14), armorMat);
  belt.scale.set(1.15, 1, 0.88);
  belt.position.y = 0.07;
  hips.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.045, 0.03), cyanGlow);
  buckle.position.set(0, 0.07, 0.148);
  hips.add(buckle);

  // --- Torso & Techwear Jacket ---
  const torso = new THREE.Group();
  torso.position.y = 0.09;
  hips.add(torso);

  // Inner shirt core
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.145, 0.26, 12), shirtMat);
  waist.scale.set(1.1, 1, 0.78);
  waist.position.y = 0.13;
  torso.add(waist);

  // Upper chest / jacket body
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.175, 0.34, 14), jacketMat);
  chest.scale.set(1.12, 1, 0.76);
  chest.position.y = 0.36;
  torso.add(chest);

  // Jacket lower coat flaps
  const flapL = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.26, 0.18), jacketMat);
  flapL.position.set(-0.11, 0.04, -0.02);
  flapL.rotation.z = -0.06;
  const flapR = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.26, 0.18), jacketMat);
  flapR.position.set(0.11, 0.04, -0.02);
  flapR.rotation.z = 0.06;
  torso.add(flapL, flapR);

  // Raised Cyberpunk Collar
  const collarMat = jacketMat.clone();
  collarMat.side = THREE.DoubleSide;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.135, 0.11, 14, 1, true), collarMat);
  collar.position.set(0, 0.56, -0.01);
  torso.add(collar);

  const collarTrim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.01, 6, 18), cyanGlow);
  collarTrim.rotation.x = Math.PI / 2;
  collarTrim.position.set(0, 0.61, -0.01);
  torso.add(collarTrim);

  // Back neon spine strip (visible from third-person camera)
  const backStrip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.02), magentaGlow);
  backStrip.position.set(0, 0.34, -0.158);
  torso.add(backStrip);

  const shoulderTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.06), cyanGlow);
  shoulderTrimL.position.set(-0.16, 0.51, -0.02);
  const shoulderTrimR = shoulderTrimL.clone();
  shoulderTrimR.position.x = 0.16;
  torso.add(shoulderTrimL, shoulderTrimR);

  // --- Neck & Head ---
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.12, 10), skinMat);
  neck.position.y = 0.58;
  torso.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.72;
  torso.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.118, 16, 14), skinMat);
  cranium.scale.set(0.92, 1.08, 0.98);
  headGroup.add(cranium);

  // Stylized swept-back hair
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.124, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairTop.position.set(0, 0.02, -0.015);
  hairTop.rotation.x = -0.22;
  headGroup.add(hairTop);

  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.11), hairMat);
  hairBack.position.set(0, -0.01, -0.075);
  headGroup.add(hairBack);

  // Glowing Cyberpunk Visor
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.042, 0.065), cyanGlow);
  visor.position.set(0, 0.01, 0.092);
  headGroup.add(visor);

  // --- Helper: Articulated Arm ---
  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.255, 0.48, 0);
    torso.add(shoulder);

    const shoulderPad = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), jacketMat);
    shoulder.add(shoulderPad);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.2, 6, 10), jacketMat);
    upperArm.position.y = -0.15;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.29;
    shoulder.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.18, 6, 10), jacketMat);
    forearm.position.y = -0.13;
    elbow.add(forearm);

    // Wrist cyberdeck device on left arm
    if (side === -1) {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.06, 0.082), armorMat);
      deck.position.y = -0.21;
      elbow.add(deck);
      const deckScreen = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.01), cyanGlow);
      deckScreen.position.set(0, -0.21, 0.044);
      elbow.add(deckScreen);
    }

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), gloveMat);
    hand.scale.set(0.9, 1.1, 0.75);
    hand.position.y = -0.265;
    elbow.add(hand);

    return { shoulder, elbow };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // --- Helper: Articulated Leg ---
  function buildLeg(side) {
    const hipJoint = new THREE.Group();
    hipJoint.position.set(side * 0.105, -0.05, 0);
    hips.add(hipJoint);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.29, 6, 10), pantsMat);
    thigh.position.y = -0.21;
    hipJoint.add(thigh);

    const kneeJoint = new THREE.Group();
    kneeJoint.position.y = -0.43;
    hipJoint.add(kneeJoint);

    const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.095, 0.05), armorMat);
    kneePad.position.set(0, 0.0, 0.062);
    kneeJoint.add(kneePad);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.28, 6, 10), pantsMat);
    shin.position.y = -0.2;
    kneeJoint.add(shin);

    // Boot / Sneaker positioned so bottom of sole sits at y = 0
    const bootUpper = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.095, 0.24), bootMat);
    bootUpper.position.set(0, -0.405, 0.045);
    kneeJoint.add(bootUpper);

    const bootSole = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.024, 0.25), cyanGlow);
    bootSole.position.set(0, -0.452, 0.045);
    kneeJoint.add(bootSole);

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
