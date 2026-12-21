import * as THREE from 'three';
import { worldState } from '../state.js';

// Each interior sits at an isolated X offset so the exterior city stays untouched.
const ROOM_OFFSET_X = 1000;

function createBox(w, h, d, color, emissive = 0x000000, emissiveIntensity = 0) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity,
    roughness: 0.45,
    metalness: 0.35
  });
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
}

function buildShell(group, w, h, d, floorColor, wallColor, trimColor) {
  // Floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.3, metalness: 0.5 })
  );
  floor.rotation.x = -Math.PI / 2;
  group.add(floor);

  // Ceiling
  const ceil = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ color: 0x090510, roughness: 0.8 })
  );
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = h;
  group.add(ceil);

  // 4 Walls
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.65, metalness: 0.2 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.3), wallMat);
  backWall.position.set(0, h / 2, -d / 2);
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.3), wallMat);
  frontWall.position.set(0, h / 2, d / 2);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, d), wallMat);
  leftWall.position.set(-w / 2, h / 2, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, d), wallMat);
  rightWall.position.set(w / 2, h / 2, 0);
  group.add(backWall, frontWall, leftWall, rightWall);

  // Neon baseboard trim
  const trimMat = new THREE.MeshBasicMaterial({ color: trimColor });
  const trimBack = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.14, 0.35), trimMat);
  trimBack.position.set(0, 0.12, -d / 2 + 0.05);
  const trimTop = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.14, 0.35), trimMat);
  trimTop.position.set(0, h - 0.15, -d / 2 + 0.05);
  group.add(trimBack, trimTop);

  // Glowing exit door on front wall
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 2.8, 0.2),
    new THREE.MeshBasicMaterial({ color: 0x00ff9f })
  );
  door.position.set(0, 1.4, d / 2 - 0.18);
  group.add(door);
}

export function initInteriors(scene) {
  const interiors = {};

  // ==========================================
  // 1. AFTERGLOW BAR
  // ==========================================
  const barGroup = new THREE.Group();
  const barOrigin = new THREE.Vector3(ROOM_OFFSET_X, 0, 0);
  barGroup.position.copy(barOrigin);
  buildShell(barGroup, 16, 5.2, 16, 0x100818, 0x180a26, 0xff2ea6);

  const barLight = new THREE.PointLight(0xff2ea6, 45, 22, 1.4);
  barLight.position.set(0, 4.2, -3);
  barGroup.add(barLight);

  const barAccent = new THREE.PointLight(0x00f5ff, 30, 18, 1.5);
  barAccent.position.set(-4, 3.8, 3);
  barGroup.add(barAccent);

  // Bar counter
  const counter = createBox(9, 1.15, 1.2, 0x1b0f2a, 0xff2ea6, 0.3);
  counter.position.set(0, 0.58, -4.5);
  barGroup.add(counter);

  // Glowing bottle rack behind bar
  const rack = createBox(7.5, 2.2, 0.4, 0x0c0614, 0x00f5ff, 0.45);
  rack.position.set(0, 2.2, -7.4);
  barGroup.add(rack);

  // Bar stools
  for (let i = -3; i <= 3; i += 2) {
    const stool = createBox(0.55, 0.72, 0.55, 0x2a1438, 0xff2ea6, 0.25);
    stool.position.set(i, 0.36, -3.1);
    barGroup.add(stool);
  }

  // Booth tables on left & right
  [-5.2, 5.2].forEach((tx) => {
    const table = createBox(2.0, 0.8, 2.0, 0x140d24, 0x00f5ff, 0.2);
    table.position.set(tx, 0.4, 1.5);
    barGroup.add(table);
  });

  // Glowing dance floor center tile
  const danceTile = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 4.2),
    new THREE.MeshBasicMaterial({ color: 0xff2ea6, transparent: true, opacity: 0.25 })
  );
  danceTile.rotation.x = -Math.PI / 2;
  danceTile.position.set(0, 0.03, 1.8);
  barGroup.add(danceTile);

  scene.add(barGroup);
  interiors.bar = {
    id: 'bar',
    name: 'AFTERGLOW BAR',
    desc: 'Synth Lounge // Interior',
    color: '#ff2ea6',
    origin: barOrigin,
    spawn: new THREE.Vector3(barOrigin.x, 1.75, 5.2),
    exitDoor: { x: barOrigin.x, z: 7.1, radius: 2.6 },
    bounds: { minX: barOrigin.x - 6.8, maxX: barOrigin.x + 6.8, minZ: -6.8, maxZ: 6.8 },
    returnPos: new THREE.Vector3(18, 1.75, -8.5),
    danceTile
  };

  // ==========================================
  // 2. CYBER SHOP ("CHROME & CODE")
  // ==========================================
  const shopGroup = new THREE.Group();
  const shopOrigin = new THREE.Vector3(ROOM_OFFSET_X + 60, 0, 0);
  shopGroup.position.copy(shopOrigin);
  buildShell(shopGroup, 14, 4.6, 12, 0x0b1220, 0x101c30, 0x00f5ff);

  const shopLight = new THREE.PointLight(0x00f5ff, 42, 20, 1.4);
  shopLight.position.set(0, 3.8, 0);
  shopGroup.add(shopLight);

  // Display shelves
  [-4.2, 4.2].forEach((sx) => {
    const shelf = createBox(1.1, 2.5, 5.5, 0x0e1e36, 0x00f5ff, 0.35);
    shelf.position.set(sx, 1.25, -1.5);
    shopGroup.add(shelf);
  });

  // Checkout counter
  const shopCounter = createBox(5.2, 1.1, 1.1, 0x10223d, 0x00ff9f, 0.35);
  shopCounter.position.set(0, 0.55, -3.4);
  shopGroup.add(shopCounter);

  scene.add(shopGroup);
  interiors.shop = {
    id: 'shop',
    name: 'CHROME & CODE',
    desc: 'Tech & Cyberware Shop',
    color: '#00f5ff',
    origin: shopOrigin,
    spawn: new THREE.Vector3(shopOrigin.x, 1.75, 4.0),
    exitDoor: { x: shopOrigin.x, z: 5.2, radius: 2.5 },
    bounds: { minX: shopOrigin.x - 5.8, maxX: shopOrigin.x + 5.8, minZ: -5.0, maxZ: 5.0 },
    returnPos: new THREE.Vector3(-12, 1.75, 4)
  };

  // ==========================================
  // 3. PERSONAL APARTMENT ("UNIT 404")
  // ==========================================
  const aptGroup = new THREE.Group();
  const aptOrigin = new THREE.Vector3(ROOM_OFFSET_X + 120, 0, 0);
  aptGroup.position.copy(aptOrigin);
  buildShell(aptGroup, 12, 4.2, 12, 0x14101c, 0x1f192b, 0xffbe0b);

  const aptLight = new THREE.PointLight(0xffbe0b, 32, 18, 1.4);
  aptLight.position.set(0, 3.6, 0);
  aptGroup.add(aptLight);

  // Bed
  const bed = createBox(3.0, 0.65, 2.2, 0x2d1f44, 0x9d4edd, 0.18);
  bed.position.set(-3.8, 0.32, -3.4);
  aptGroup.add(bed);

  // Desk & Dual Monitors
  const desk = createBox(3.2, 0.85, 1.0, 0x171422, 0x00f5ff, 0.25);
  desk.position.set(3.2, 0.42, -4.6);
  aptGroup.add(desk);
  const mon1 = createBox(1.1, 0.65, 0.1, 0x0a1628, 0x00f5ff, 0.85);
  mon1.position.set(2.6, 1.25, -4.7);
  const mon2 = createBox(1.1, 0.65, 0.1, 0x0a1628, 0xff2ea6, 0.75);
  mon2.position.set(3.8, 1.25, -4.7);
  aptGroup.add(mon1, mon2);

  // Couch
  const couch = createBox(3.6, 0.85, 1.2, 0x261d33, 0xffbe0b, 0.12);
  couch.position.set(0, 0.42, 0.8);
  aptGroup.add(couch);

  scene.add(aptGroup);
  interiors.apartment = {
    id: 'apartment',
    name: 'UNIT 404 // APARTMENT',
    desc: 'Personal Safehouse',
    color: '#ffbe0b',
    origin: aptOrigin,
    spawn: new THREE.Vector3(aptOrigin.x, 1.75, 4.0),
    exitDoor: { x: aptOrigin.x, z: 5.2, radius: 2.5 },
    bounds: { minX: aptOrigin.x - 4.9, maxX: aptOrigin.x + 4.9, minZ: -4.9, maxZ: 4.9 },
    returnPos: new THREE.Vector3(-12, 1.75, -18)
  };

  // --- Wire up exterior door triggers in Neon District Plaza ---
  // Upgrade existing Afterglow Bar interactable to actually enter
  const barTrigger = worldState.interactables.find((i) => i.label.includes('AFTERGLOW'));
  if (barTrigger) {
    barTrigger.enterInterior = 'bar';
  }

  // Add Cyber Shop exterior kiosk door
  const shopDoor = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 3.0, 0.4),
    new THREE.MeshBasicMaterial({ color: 0x00f5ff })
  );
  shopDoor.position.set(-14, 1.5, 4);
  scene.add(shopDoor);
  worldState.interactables.push({
    x: -12.5,
    z: 4,
    radius: 3.8,
    label: '[E] ENTER CHROME & CODE SHOP',
    enterInterior: 'shop'
  });

  // Add Apartment exterior door
  const aptDoor = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 3.0, 0.4),
    new THREE.MeshBasicMaterial({ color: 0xffbe0b })
  );
  aptDoor.position.set(-14, 1.5, -18);
  scene.add(aptDoor);
  worldState.interactables.push({
    x: -12.5,
    z: -18,
    radius: 3.8,
    label: '[E] ENTER UNIT 404 (APARTMENT)',
    enterInterior: 'apartment'
  });

  return interiors;
}
