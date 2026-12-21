import * as THREE from 'three';

function buildStreetCarMesh() {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.72, 4.6),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.25 })
  );
  body.position.y = 0.62;
  group.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.52, 2.2),
    new THREE.MeshBasicMaterial({ color: 0x060410 })
  );
  cabin.position.set(0, 1.15, -0.25);
  group.add(cabin);

  // Neon cyan underglow & trim
  const underglow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 4.2),
    new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.5 })
  );
  underglow.rotation.x = -Math.PI / 2;
  underglow.position.y = 0.08;
  group.add(underglow);

  // Headlights & Taillights
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.16, 0.14),
    new THREE.MeshBasicMaterial({ color: 0x00f5ff })
  );
  head.position.set(0, 0.62, 2.32);

  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.18, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xff2266 })
  );
  tail.position.set(0, 0.62, -2.32);

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111118, roughness: 0.6 });
  [
    [-1.08, 0.36, 1.4],
    [1.08, 0.36, 1.4],
    [-1.08, 0.36, -1.4],
    [1.08, 0.36, -1.4]
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, wy, wz);
    group.add(w);
  });

  group.add(head, tail);
  return { group, tailMat: tail.material };
}

function buildHoverSpinnerMesh() {
  const group = new THREE.Group();

  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.65, 4.4),
    new THREE.MeshStandardMaterial({ color: 0x181028, metalness: 0.85, roughness: 0.2 })
  );
  hull.position.y = 0.7;
  group.add(hull);

  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.5, 2.0),
    new THREE.MeshBasicMaterial({ color: 0x091624 })
  );
  canopy.position.set(0, 1.18, -0.1);
  group.add(canopy);

  // Glowing side thruster pods
  const thrusterMat = new THREE.MeshBasicMaterial({ color: 0x00ff9f });
  [-1.28, 1.28].forEach((tx) => {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 3.0), thrusterMat);
    pod.position.set(tx, 0.65, -0.2);
    group.add(pod);
  });

  // Rear afterburner glow
  const burner = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.22, 0.16),
    new THREE.MeshBasicMaterial({ color: 0xffbe0b })
  );
  burner.position.set(0, 0.68, -2.25);
  group.add(burner);

  const nose = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.16, 0.16),
    new THREE.MeshBasicMaterial({ color: 0x00ff9f })
  );
  nose.position.set(0, 0.68, 2.25);
  group.add(nose);

  return { group, thrusterMat, burnerMat: burner.material };
}

export function initVehicles(scene) {
  const streetCarVisual = buildStreetCarMesh();
  streetCarVisual.group.position.set(5.5, 0, 10);
  streetCarVisual.group.rotation.y = Math.PI;
  scene.add(streetCarVisual.group);

  const spinnerVisual = buildHoverSpinnerMesh();
  spinnerVisual.group.position.set(-6.0, 0.35, 11);
  spinnerVisual.group.rotation.y = Math.PI;
  scene.add(spinnerVisual.group);

  return [
    {
      id: 'vectra',
      name: 'VECTRA GT',
      type: 'ground',
      mesh: streetCarVisual.group,
      tailMat: streetCarVisual.tailMat,
      heading: Math.PI,
      speed: 0,
      maxSpeed: 34,
      boostSpeed: 52,
      accel: 22,
      turnRate: 2.1,
      radius: 4.0
    },
    {
      id: 'skyviper',
      name: 'SKY-VIPER',
      type: 'flying',
      mesh: spinnerVisual.group,
      thrusterMat: spinnerVisual.thrusterMat,
      burnerMat: spinnerVisual.burnerMat,
      heading: Math.PI,
      speed: 0,
      verticalSpeed: 0,
      maxSpeed: 38,
      boostSpeed: 64,
      accel: 26,
      turnRate: 2.2,
      radius: 4.4
    }
  ];
}

export function updateVehicleControl(v, keys, dt, bounds, canMoveGround) {
  const boost = keys['ShiftLeft'] || keys['ShiftRight'];
  const maxSpd = boost ? v.boostSpeed : v.maxSpeed;

  // Throttle / Brake
  if (keys['KeyW']) {
    v.speed = Math.min(maxSpd, v.speed + v.accel * dt);
  } else if (keys['KeyS']) {
    v.speed = Math.max(-14, v.speed - v.accel * 1.1 * dt);
  } else {
    // Natural drag
    v.speed *= Math.max(0, 1 - 2.6 * dt);
    if (Math.abs(v.speed) < 0.08) v.speed = 0;
  }

  // Brake / Handbrake for ground car
  if (v.type === 'ground' && keys['Space']) {
    v.speed *= Math.max(0, 1 - 6.5 * dt);
  }

  // Steering
  const steerFactor = v.type === 'flying' ? 1 : Math.min(1, Math.abs(v.speed) / 4);
  const reverseFlip = v.type === 'ground' && v.speed < -0.5 ? -1 : 1;
  if (keys['KeyA']) v.heading += v.turnRate * steerFactor * reverseFlip * dt;
  if (keys['KeyD']) v.heading -= v.turnRate * steerFactor * reverseFlip * dt;

  const dx = Math.sin(v.heading) * v.speed * dt;
  const dz = Math.cos(v.heading) * v.speed * dt;

  const nextX = v.mesh.position.x + dx;
  const nextZ = v.mesh.position.z + dz;

  if (v.type === 'ground') {
    if (nextX > bounds.minX && nextX < bounds.maxX && canMoveGround(nextX, v.mesh.position.z)) {
      v.mesh.position.x = nextX;
    } else {
      v.speed *= 0.25;
    }
    if (nextZ > bounds.minZ && nextZ < bounds.maxZ && canMoveGround(v.mesh.position.x, nextZ)) {
      v.mesh.position.z = nextZ;
    } else {
      v.speed *= 0.25;
    }
    if (v.tailMat) {
      v.tailMat.color.setHex(keys['Space'] || keys['KeyS'] ? 0xff0044 : 0xaa1144);
    }
  } else {
    // Flying vehicle moves freely above city bounds
    v.mesh.position.x = THREE.MathUtils.clamp(nextX, bounds.minX, bounds.maxX);
    v.mesh.position.z = THREE.MathUtils.clamp(nextZ, bounds.minZ, bounds.maxZ);

    let targetVy = 0;
    if (keys['Space']) targetVy = boost ? 26 : 16;
    if (keys['ControlLeft'] || keys['ControlRight'] || keys['KeyC']) targetVy = -15;
    v.verticalSpeed = THREE.MathUtils.lerp(v.verticalSpeed, targetVy, dt * 6);
    v.mesh.position.y = THREE.MathUtils.clamp(v.mesh.position.y + v.verticalSpeed * dt, 0.35, 130);

    // Subtle banking tilt when turning
    const bank = keys['KeyA'] ? -0.18 : keys['KeyD'] ? 0.18 : 0;
    v.mesh.rotation.z = THREE.MathUtils.lerp(v.mesh.rotation.z, bank, dt * 6);
    if (v.burnerMat) {
      v.burnerMat.color.setHex(boost ? 0x00f5ff : 0xffbe0b);
    }
  }

  v.mesh.rotation.y = v.heading;
}
