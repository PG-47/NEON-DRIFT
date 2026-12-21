import * as THREE from 'three';

// Named, persistent characters with branching dialogue trees
const NAMED_CHARACTERS = [
  {
    id: 'vex',
    name: 'VEX',
    role: 'Bartender // Afterglow',
    x: 15.5,
    z: -9.5,
    suitColor: 0xff2ea6,
    accentColor: 0x00f5ff,
    dialogue: {
      start: {
        text: "Rain's thicker tonight. Keeps the corpos inside and the weirdos out. Looking for a drink, or looking for work?",
        options: [
          { label: "Tell me about Sector 04.", next: 'lore' },
          { label: "Heard any rumors lately?", next: 'rumor' },
          { label: "Just passing through.", next: null }
        ]
      },
      lore: {
        text: "Neon District's the heart, Downtown's the brain, and the Lower Slums are where they dump the leftovers. Stay clear of Industrial after midnight unless you've got iron.",
        options: [
          { label: "Any rumors going around?", next: 'rumor' },
          { label: "Good to know. Thanks.", next: null }
        ]
      },
      rumor: {
        text: "A memory chip went missing near the north alley. Someone's paying big credits for whoever finds it first—talk to Kira-9 by the cyan terminal if you're brave.",
        options: [
          { label: "I'll check her out.", next: null }
        ]
      }
    }
  },
  {
    id: 'kira',
    name: 'KIRA-9',
    role: 'Netrunner // Freelance',
    x: -8.2,
    z: -6.2,
    suitColor: 0x00f5ff,
    accentColor: 0x9d4edd,
    dialogue: {
      start: {
        text: "Don't block the signal. I'm trying to ghost a corporate relay before the drones sweep this block.",
        options: [
          { label: "Need a hand with the relay?", next: 'job' },
          { label: "What's on that terminal?", next: 'term' },
          { label: "I'll leave you to it.", next: null }
        ]
      },
      job: {
        text: "Not yet—wait till my deck warms up in Stage 5. Once I unlock the local grid, I'll have real hacking contracts for you.",
        options: [
          { label: "Count me in.", next: null }
        ]
      },
      term: {
        text: "Old Nexus Corp subnet. Half the locks are rusted shut, the other half can fry your brain if you miss a sequence.",
        options: [
          { label: "Sounds fun.", next: null }
        ]
      }
    }
  },
  {
    id: 'drift',
    name: 'DRIFT',
    role: 'Street Racer // Nightlife Ward',
    x: 48,
    z: 6,
    suitColor: 0xffbe0b,
    accentColor: 0xff2ea6,
    dialogue: {
      start: {
        text: "You walk too slow, runner. When the neon turns wet, this strip belongs to wheels and thrusters.",
        options: [
          { label: "When can I get a ride?", next: 'cars' },
          { label: "Where's the best view?", next: 'view' },
          { label: "See you around.", next: null }
        ]
      },
      cars: {
        text: "My crew's tuning the hover-frames and street rigs right now. Stage 4, I'll toss you the keys and we'll see if you can hold a corner.",
        options: [
          { label: "I'll be ready.", next: null }
        ]
      },
      view: {
        text: "Downtown rooftops. Once you get a flyer, hit the green landing pads up top—best skyline in the city.",
        options: [
          { label: "Thanks for the tip.", next: null }
        ]
      }
    }
  },
  {
    id: 'solis',
    name: 'SOLIS',
    role: 'Mechanic // Industrial Edge',
    x: -24,
    z: 36,
    suitColor: 0x00ff9f,
    accentColor: 0xffbe0b,
    dialogue: {
      start: {
        text: "Got a cracked chassis, burnt thruster, or fried optic? No? Then watch your step—lots of live traffic on this grid.",
        options: [
          { label: "What do you build here?", next: 'build' },
          { label: "Just exploring.", next: null }
        ]
      },
      build: {
        text: "Custom neon underglow, overdrive chips, and stealth plating. Once garages open up, bring your ride by.",
        options: [
          { label: "Will do.", next: null }
        ]
      }
    }
  }
];

function createNPCMesh(suitColor, accentColor, heightScale = 1) {
  const group = new THREE.Group();

  // Legs
  const legMat = new THREE.MeshStandardMaterial({ color: 0x10101a, roughness: 0.7 });
  const legGeo = new THREE.BoxGeometry(0.18, 0.78 * heightScale, 0.18);
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.13, 0.39 * heightScale, 0);
  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.13, 0.39 * heightScale, 0);
  group.add(leftLeg, rightLeg);

  // Torso (jacket)
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.68 * heightScale, 0.28),
    new THREE.MeshStandardMaterial({ color: suitColor, emissive: suitColor, emissiveIntensity: 0.18, roughness: 0.5 })
  );
  torso.position.set(0, 1.12 * heightScale, 0);
  group.add(torso);

  // Neon collar/strip accent
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.08, 0.3),
    new THREE.MeshBasicMaterial({ color: accentColor })
  );
  strip.position.set(0, 1.38 * heightScale, 0);
  group.add(strip);

  // Head
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.28, 0.28),
    new THREE.MeshStandardMaterial({ color: 0xd8c3b8, roughness: 0.6 })
  );
  head.position.set(0, 1.62 * heightScale, 0);
  group.add(head);

  // Visor / cyberpunk shades
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.29, 0.07, 0.08),
    new THREE.MeshBasicMaterial({ color: accentColor })
  );
  visor.position.set(0, 1.64 * heightScale, 0.13);
  group.add(visor);

  return { group, leftLeg, rightLeg };
}

export function initLivingCity(scene) {
  const pedestrians = [];
  const namedNPCs = [];
  const groundTraffic = [];

  // --- Spawn Named Persistent Characters ---
  for (const data of NAMED_CHARACTERS) {
    const npcObj = createNPCMesh(data.suitColor, data.accentColor, 1.02);
    npcObj.group.position.set(data.x, 0, data.z);
    scene.add(npcObj.group);

    // Floating marker diamond above named NPCs
    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18),
      new THREE.MeshBasicMaterial({ color: data.accentColor })
    );
    marker.position.set(0, 2.25, 0);
    npcObj.group.add(marker);

    namedNPCs.push({
      ...data,
      mesh: npcObj.group,
      marker,
      radius: 3.6
    });
  }

  // --- Spawn Walking Pedestrians Along Grid Sidewalks ---
  const outfitPalette = [0x2a2a40, 0x1b3a4b, 0x3c1642, 0x283618, 0x4a1942, 0x1f2421];
  const neonPalette = [0x00f5ff, 0xff2ea6, 0x9d4edd, 0xffbe0b, 0x00ff9f];
  const roadCoords = [-112, -56, 0, 56, 112];

  for (let i = 0; i < 48; i++) {
    const axis = Math.random() > 0.5 ? 'z' : 'x';
    const dir = Math.random() > 0.5 ? 1 : -1;
    const roadLine = roadCoords[Math.floor(Math.random() * roadCoords.length)];
    const sidewalkOffset = (Math.random() > 0.5 ? 1 : -1) * 5.2;

    const suit = outfitPalette[Math.floor(Math.random() * outfitPalette.length)];
    const accent = neonPalette[Math.floor(Math.random() * neonPalette.length)];
    const hScale = 0.92 + Math.random() * 0.16;

    const p = createNPCMesh(suit, accent, hScale);
    const posAlong = (Math.random() - 0.5) * 280;

    if (axis === 'z') {
      p.group.position.set(roadLine + sidewalkOffset, 0, posAlong);
      p.group.rotation.y = dir > 0 ? 0 : Math.PI;
    } else {
      p.group.position.set(posAlong, 0, roadLine + sidewalkOffset);
      p.group.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    }
    scene.add(p.group);

    pedestrians.push({
      mesh: p.group,
      leftLeg: p.leftLeg,
      rightLeg: p.rightLeg,
      axis,
      dir,
      speed: 1.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      paused: false
    });
  }

  // --- Spawn Moving Ground Traffic on Avenues ---
  const carColors = [0x121222, 0x1b0b24, 0x0a1e2e, 0x241010];
  const underglowColors = [0x00f5ff, 0xff2ea6, 0x9d4edd, 0x00ff9f];

  for (let i = 0; i < 20; i++) {
    const axis = Math.random() > 0.5 ? 'z' : 'x';
    const dir = Math.random() > 0.5 ? 1 : -1;
    const roadLine = roadCoords[Math.floor(Math.random() * roadCoords.length)];
    const laneOffset = dir * 2.1;

    const car = new THREE.Group();
    const bodyColor = carColors[Math.floor(Math.random() * carColors.length)];
    const glowColor = underglowColors[Math.floor(Math.random() * underglowColors.length)];

    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.65, 4.2),
      new THREE.MeshStandardMaterial({ color: bodyColor, metalness: 0.7, roughness: 0.3 })
    );
    chassis.position.y = 0.55;
    car.add(chassis);

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.45, 2.0),
      new THREE.MeshBasicMaterial({ color: 0x080412 })
    );
    cabin.position.set(0, 1.0, -0.2);
    car.add(cabin);

    const underglow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 3.8),
      new THREE.MeshBasicMaterial({ color: glowColor, transparent: true, opacity: 0.45 })
    );
    underglow.rotation.x = -Math.PI / 2;
    underglow.position.y = 0.08;
    car.add(underglow);

    const head = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.15), new THREE.MeshBasicMaterial({ color: 0x00f5ff }));
    head.position.set(0, 0.55, 2.12);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.15), new THREE.MeshBasicMaterial({ color: 0xff2266 }));
    tail.position.set(0, 0.55, -2.12);
    car.add(head, tail);

    const startAlong = (Math.random() - 0.5) * 300;
    if (axis === 'z') {
      car.position.set(roadLine + laneOffset, 0, startAlong);
      car.rotation.y = dir > 0 ? 0 : Math.PI;
    } else {
      car.position.set(startAlong, 0, roadLine + laneOffset);
      car.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    }

    scene.add(car);
    groundTraffic.push({
      mesh: car,
      axis,
      speed: dir * (10 + Math.random() * 10)
    });
  }

  return { pedestrians, namedNPCs, groundTraffic };
}

export function updateLivingCity(living, playerPos, dt, elapsed) {
  // Bob named NPC markers & gently turn them toward nearby player
  for (const npc of living.namedNPCs) {
    npc.marker.rotation.y += dt * 1.8;
    npc.marker.position.y = 2.25 + Math.sin(elapsed * 2.6) * 0.1;
    const dist = Math.hypot(playerPos.x - npc.mesh.position.x, playerPos.z - npc.mesh.position.z);
    if (dist < 10) {
      npc.mesh.lookAt(playerPos.x, 0, playerPos.z);
    }
  }

  // Animate walking pedestrians
  for (const p of living.pedestrians) {
    const dist = Math.hypot(playerPos.x - p.mesh.position.x, playerPos.z - p.mesh.position.z);
    p.paused = dist < 3.0;

    if (p.paused) {
      p.mesh.lookAt(playerPos.x, 0, playerPos.z);
      p.leftLeg.rotation.x = 0;
      p.rightLeg.rotation.x = 0;
      continue;
    }

    if (p.axis === 'z') {
      p.mesh.position.z += p.dir * p.speed * dt;
      if (p.mesh.position.z > 170) p.mesh.position.z = -170;
      if (p.mesh.position.z < -170) p.mesh.position.z = 170;
      p.mesh.rotation.y = p.dir > 0 ? 0 : Math.PI;
    } else {
      p.mesh.position.x += p.dir * p.speed * dt;
      if (p.mesh.position.x > 170) p.mesh.position.x = -170;
      if (p.mesh.position.x < -170) p.mesh.position.x = 170;
      p.mesh.rotation.y = p.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    }

    p.phase += dt * p.speed * 3.8;
    const swing = Math.sin(p.phase) * 0.45;
    p.leftLeg.rotation.x = swing;
    p.rightLeg.rotation.x = -swing;
  }

  // Animate ground traffic
  for (const car of living.groundTraffic) {
    if (car.axis === 'z') {
      car.mesh.position.z += car.speed * dt;
      if (car.mesh.position.z > 200) car.mesh.position.z = -200;
      if (car.mesh.position.z < -200) car.mesh.position.z = 200;
    } else {
      car.mesh.position.x += car.speed * dt;
      if (car.mesh.position.x > 200) car.mesh.position.x = -200;
      if (car.mesh.position.x < -200) car.mesh.position.x = 200;
    }
  }
}
