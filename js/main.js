import * as THREE from 'three';
import { WORLD_BOUNDS, worldState, getDistrictAt } from './state.js';
import { buildCity } from './world/city.js';
import { initLivingCity, updateLivingCity } from './world/npcs.js';
import { initInteriors } from './world/interiors.js';
import { initVehicles, updateVehicleControl } from './world/vehicles.js';
import { createPlayerCharacter, updatePlayerAnimation } from './world/player.js';
import { createGameplayState, completeMission, renderGameplayPanel } from './systems/gameplay.js';
import { createHackingUI } from './systems/hacking.js';
import { createAudioEngine } from './systems/audio.js';

const SAVE_KEY = 'neon_drift_save_v1';
const GFX_KEY = 'neon_drift_gfx_v1';
const GROUND_Y = 0; // Matches city road plane (y = 0) and interior floors (y = 0)

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d1018);
scene.fog = new THREE.FogExp2(0x10131d, 0.0042);

const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.1, 520);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

// --- Balanced Cinematic Nighttime Lighting ---
scene.add(new THREE.AmbientLight(0x3a3e4d, 0.72));
scene.add(new THREE.HemisphereLight(0x9ab0d4, 0x262228, 0.55));

const moonLight = new THREE.DirectionalLight(0xdbe4ff, 0.72);
moonLight.position.set(60, 120, 80);
scene.add(moonLight);

const warmFill = new THREE.DirectionalLight(0xffb478, 0.28);
warmFill.position.set(-70, 40, -50);
scene.add(warmFill);

// Build world systems
const city = buildCity(scene);
const living = initLivingCity(scene);
const interiors = initInteriors(scene);
const vehicles = initVehicles(scene);
const game = createGameplayState();
const audio = createAudioEngine();

// --- Articulated Cyberpunk Player Character ---
const playerObj = createPlayerCharacter();
scene.add(playerObj.group);

// Dedicated grounded player physics state (SEPARATE from camera)
const playerPos = new THREE.Vector3(0, GROUND_Y, 16);
let playerVelY = 0;
let isGrounded = true;
const GRAVITY = -26;
const JUMP_FORCE = 9.5;

// --- Graphics Settings ---
const gfxDefaults = { brightness: 1.05, fog: 0.0042, rain: 0.7, quality: 'medium', fx: true };
let gfx = { ...gfxDefaults };
try {
  const rawGfx = localStorage.getItem(GFX_KEY);
  if (rawGfx) gfx = { ...gfxDefaults, ...JSON.parse(rawGfx) };
} catch (_) {}

const overlayFx = document.getElementById('overlay-fx');
const gfxBrightEl = document.getElementById('gfx-brightness');
const gfxFogEl = document.getElementById('gfx-fog');
const gfxRainEl = document.getElementById('gfx-rain');
const gfxQualEl = document.getElementById('gfx-quality');
const gfxFxEl = document.getElementById('gfx-fx');

function applyGraphicsSettings() {
  renderer.toneMappingExposure = gfx.brightness;
  if (!currentInterior) scene.fog.density = gfx.fog;
  city.rainMat.opacity = gfx.rain * 0.55;
  city.rain.visible = !currentInterior && gfx.rain > 0.02;
  overlayFx.style.display = gfx.fx ? 'block' : 'none';
  const dpr = gfx.quality === 'high' ? Math.min(window.devicePixelRatio, 2) : gfx.quality === 'medium' ? 1.25 : 0.85;
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  try { localStorage.setItem(GFX_KEY, JSON.stringify(gfx)); } catch (_) {}
}

gfxBrightEl.value = gfx.brightness;
gfxFogEl.value = gfx.fog;
gfxRainEl.value = gfx.rain;
gfxQualEl.value = gfx.quality;
gfxFxEl.checked = gfx.fx;

gfxBrightEl.addEventListener('input', (e) => { gfx.brightness = parseFloat(e.target.value); applyGraphicsSettings(); });
gfxFogEl.addEventListener('input', (e) => { gfx.fog = parseFloat(e.target.value); applyGraphicsSettings(); });
gfxRainEl.addEventListener('input', (e) => { gfx.rain = parseFloat(e.target.value); applyGraphicsSettings(); });
gfxQualEl.addEventListener('change', (e) => { gfx.quality = e.target.value; applyGraphicsSettings(); });
gfxFxEl.addEventListener('change', (e) => { gfx.fx = e.target.checked; applyGraphicsSettings(); });

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (typeof saved.credits === 'number') game.credits = saved.credits;
    if (Array.isArray(saved.inventory)) game.inventory = saved.inventory;
    if (Array.isArray(saved.doneMissions)) {
      game.missions.forEach((m) => {
        if (saved.doneMissions.includes(m.id)) m.done = true;
      });
    }
    if (saved.pos && typeof saved.pos.x === 'number' && typeof saved.pos.z === 'number') {
      playerPos.set(saved.pos.x, GROUND_Y, saved.pos.z);
    }
  } catch (e) {
    console.warn('Could not load save:', e);
  }
}

function writeSave() {
  try {
    const payload = {
      credits: game.credits,
      inventory: game.inventory,
      doneMissions: game.missions.filter((m) => m.done).map((m) => m.id),
      pos: !currentInterior && !currentVehicle
        ? { x: playerPos.x, z: playerPos.z }
        : undefined
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn('Could not save:', e);
  }
}

// DOM References
const blocker = document.getElementById('blocker');
const startBtn = document.getElementById('start-btn');
const hud = document.getElementById('hud');
const zoneEl = document.getElementById('zone-name');
const descEl = document.getElementById('zone-desc');
const coordsEl = document.getElementById('coords');
const creditsEl = document.getElementById('credits');
const fpsEl = document.getElementById('fps');
const promptEl = document.getElementById('interact-prompt');
const toastEl = document.getElementById('toast');
const minimapCanvas = document.getElementById('minimap');
const mmCtx = minimapCanvas.getContext('2d');

const vehHud = document.getElementById('vehicle-hud');
const vehNameEl = document.getElementById('veh-name');
const vehSpeedEl = document.getElementById('veh-speed');
const vehAltEl = document.getElementById('veh-alt');

const dlgBox = document.getElementById('dialogue-box');
const dlgName = document.getElementById('dlg-name');
const dlgRole = document.getElementById('dlg-role');
const dlgText = document.getElementById('dlg-text');
const dlgOptions = document.getElementById('dlg-options');

const missionPanel = document.getElementById('mission-panel');
const panelContent = document.getElementById('panel-content');
const closePanelBtn = document.getElementById('close-panel-btn');

let isLocked = false;
let inUI = false;
let currentInterior = null;
let currentVehicle = null;
let activeVehiclePrompt = null;
let yaw = 0;
let pitch = 0.22;
let activeInteractable = null;
let activeNPC = null;
const keys = {};

function updateCreditsHUD() {
  creditsEl.textContent = `CREDITS: ₵${game.credits}`;
}

loadSave();
playerObj.group.position.copy(playerPos);
updateCreditsHUD();
applyGraphicsSettings();

function triggerMission(id) {
  completeMission(game, id, (m) => {
    updateCreditsHUD();
    writeSave();
    audio.playSuccess();
    showToast(`MISSION COMPLETE: ${m.title} (+₵${m.reward})`);
  });
}

const hacker = createHackingUI(
  {
    overlay: document.getElementById('hack-overlay'),
    timer: document.getElementById('hack-timer'),
    target: document.getElementById('hack-target'),
    grid: document.getElementById('hack-grid'),
    abortBtn: document.getElementById('hack-abort-btn')
  },
  () => {
    inUI = false;
    game.credits += 150;
    updateCreditsHUD();
    const wasMission = completeMission(game, 'lost_memory');
    writeSave();
    audio.playSuccess();
    showToast(wasMission ? 'BREACH SUCCESS! THE LOST MEMORY COMPLETE (+₵600)' : 'BREACH SUCCESS! +₵150');
    document.body.requestPointerLock();
  },
  (msg) => {
    inUI = false;
    audio.playBeep(220, 0.25, 'sawtooth', 0.22);
    showToast(msg || 'BREACH FAILED — Connection traced.');
    document.body.requestPointerLock();
  }
);

function openHack() {
  inUI = true;
  if (document.pointerLockElement) document.exitPointerLock();
  promptEl.style.display = 'none';
  audio.playBeep(880, 0.08, 'square', 0.14);
  hacker.start();
}

function toggleMissionPanel() {
  if (missionPanel.style.display === 'block') {
    missionPanel.style.display = 'none';
    inUI = false;
    document.body.requestPointerLock();
  } else {
    inUI = true;
    if (document.pointerLockElement) document.exitPointerLock();
    renderGameplayPanel(game, panelContent);
    missionPanel.style.display = 'block';
    audio.playBeep(700, 0.06, 'sine', 0.12);
  }
}

closePanelBtn.addEventListener('click', toggleMissionPanel);

startBtn.addEventListener('click', () => {
  audio.init();
  if (!inUI) document.body.requestPointerLock();
});

document.addEventListener('pointerlockchange', () => {
  isLocked = document.pointerLockElement === document.body;
  if (inUI) {
    blocker.style.display = 'none';
    hud.style.display = 'block';
    return;
  }
  blocker.style.display = isLocked ? 'none' : 'flex';
  hud.style.display = isLocked ? 'block' : 'none';
  if (!isLocked) writeSave();
});

document.addEventListener('mousemove', (e) => {
  if (!isLocked || inUI || currentVehicle) return;
  yaw -= e.movementX * 0.0022;
  pitch = Math.max(-0.25, Math.min(0.85, pitch + e.movementY * 0.0022));
});

function enterInterior(id) {
  const room = interiors[id];
  if (!room) return;
  currentInterior = room;
  playerPos.set(room.spawn.x, GROUND_Y, room.spawn.z);
  playerVelY = 0;
  isGrounded = true;
  yaw = 0;
  pitch = 0.2;
  scene.fog.density = 0.0015;
  city.rain.visible = false;
  audio.setIndoorMode(true);
  audio.playBeep(440, 0.1, 'triangle', 0.16);
  showToast(`Entered ${room.name}`);
  if (id === 'bar') triggerMission('afterglow_drop');
}

function exitInterior() {
  if (!currentInterior) return;
  const ret = currentInterior.returnPos;
  const prevName = currentInterior.name;
  currentInterior = null;
  playerPos.set(ret.x, GROUND_Y, ret.z);
  playerVelY = 0;
  isGrounded = true;
  scene.fog.density = gfx.fog;
  city.rain.visible = gfx.rain > 0.02;
  audio.setIndoorMode(false);
  audio.playBeep(330, 0.1, 'triangle', 0.15);
  showToast(`Exited ${prevName}`);
}

function enterVehicle(v) {
  currentVehicle = v;
  playerObj.group.visible = false;
  vehHud.style.display = 'block';
  vehNameEl.textContent = `${v.name} // ${v.type === 'flying' ? 'FLIGHT' : 'DRIVE'}`;
  promptEl.style.display = 'none';
  audio.playBeep(280, 0.15, 'sawtooth', 0.16);
  showToast(
    v.type === 'flying'
      ? 'SKY-VIPER online: SPACE ascend, C descend, SHIFT boost'
      : 'VECTRA GT online: WASD drive, SPACE brake, SHIFT boost'
  );
}

function exitVehicle() {
  if (!currentVehicle) return;
  const v = currentVehicle;
  const sideX = v.mesh.position.x + Math.cos(v.heading) * 2.6;
  const sideZ = v.mesh.position.z - Math.sin(v.heading) * 2.6;
  playerPos.set(sideX, Math.max(GROUND_Y, v.mesh.position.y), sideZ);
  playerVelY = 0;
  isGrounded = v.mesh.position.y <= GROUND_Y + 0.1;
  playerObj.group.visible = true;
  yaw = v.heading + Math.PI;
  pitch = 0.22;
  v.speed = 0;
  currentVehicle = null;
  vehHud.style.display = 'none';
  writeSave();
}

function openDialogue(npc, nodeKey = 'start') {
  const node = npc.dialogue[nodeKey];
  if (!node) {
    closeDialogue();
    return;
  }
  inUI = true;
  if (document.pointerLockElement) document.exitPointerLock();
  promptEl.style.display = 'none';
  dlgBox.style.display = 'block';
  dlgName.textContent = npc.name;
  dlgRole.textContent = npc.role;
  dlgText.textContent = node.text;
  dlgOptions.innerHTML = '';

  node.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.className = 'dlg-opt-btn';
    btn.textContent = `> ${opt.label}`;
    btn.addEventListener('click', () => {
      audio.playBeep(620, 0.05, 'sine', 0.12);
      if (opt.next) openDialogue(npc, opt.next);
      else closeDialogue();
    });
    dlgOptions.appendChild(btn);
  });
}

function closeDialogue() {
  inUI = false;
  dlgBox.style.display = 'none';
  document.body.requestPointerLock();
}

document.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'Space' && isLocked && !inUI && !currentVehicle && isGrounded) {
    playerVelY = JUMP_FORCE;
    isGrounded = false;
  }
  if (e.code === 'KeyU') {
    const isMuted = audio.toggleMute();
    showToast(isMuted ? 'AUDIO: MUTED' : 'AUDIO: ON');
    return;
  }
  if (e.code === 'Tab') {
    e.preventDefault();
    if (isLocked || missionPanel.style.display === 'block') toggleMissionPanel();
    return;
  }
  if (e.code === 'Escape' && inUI) {
    if (dlgBox.style.display === 'block') closeDialogue();
    if (missionPanel.style.display === 'block') toggleMissionPanel();
    return;
  }
  if (e.code === 'KeyE' && isLocked && !inUI) {
    if (currentVehicle) {
      exitVehicle();
      return;
    }
    if (currentInterior) {
      const ex = currentInterior.exitDoor;
      if (Math.hypot(playerPos.x - ex.x, playerPos.z - ex.z) < ex.radius) {
        exitInterior();
        return;
      }
    }
    if (activeVehiclePrompt) {
      enterVehicle(activeVehiclePrompt);
    } else if (activeNPC) {
      openDialogue(activeNPC);
    } else if (activeInteractable) {
      if (activeInteractable.enterInterior) enterInterior(activeInteractable.enterInterior);
      else if (activeInteractable.label.includes('TERMINAL')) openHack();
      else if (activeInteractable.message) showToast(activeInteractable.message);
    }
  }
  if (e.code === 'KeyM' && isLocked) {
    minimapCanvas.style.display = minimapCanvas.style.display === 'none' ? 'block' : 'none';
  }
});

document.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.style.display = 'none'; }, 3400);
}

function canMoveTo(x, z) {
  if (currentInterior) {
    const b = currentInterior.bounds;
    return x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ;
  }
  if (x < WORLD_BOUNDS.minX || x > WORLD_BOUNDS.maxX || z < WORLD_BOUNDS.minZ || z > WORLD_BOUNDS.maxZ) {
    return false;
  }
  for (const b of worldState.colliders) {
    if (x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ) return false;
  }
  return true;
}

function drawMinimap() {
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  const r = w / 2;
  const scale = 0.68;
  const ref = currentVehicle ? currentVehicle.mesh.position : playerPos;

  mmCtx.clearRect(0, 0, w, h);
  mmCtx.save();
  mmCtx.beginPath();
  mmCtx.arc(r, r, r - 2, 0, Math.PI * 2);
  mmCtx.clip();

  mmCtx.fillStyle = 'rgba(10, 12, 18, 0.9)';
  mmCtx.fillRect(0, 0, w, h);

  if (currentInterior) {
    mmCtx.fillStyle = currentInterior.color;
    mmCtx.globalAlpha = 0.3;
    mmCtx.fillRect(r - 36, r - 36, 72, 72);
    mmCtx.globalAlpha = 1;
    mmCtx.fillStyle = '#00ff9f';
    mmCtx.font = 'bold 10px sans-serif';
    mmCtx.textAlign = 'center';
    mmCtx.fillText('INDOOR', r, r + 52);
  } else {
    for (const b of worldState.buildings) {
      const dx = (b.x - ref.x) * scale;
      const dz = (b.z - ref.z) * scale;
      if (Math.abs(dx) > r + 20 || Math.abs(dz) > r + 20) continue;
      mmCtx.fillStyle = b.color;
      mmCtx.globalAlpha = 0.38;
      mmCtx.fillRect(r + dx - (b.w * scale) / 2, r + dz - (b.d * scale) / 2, b.w * scale, b.d * scale);
    }
    mmCtx.globalAlpha = 1;

    mmCtx.fillStyle = '#ff2ea6';
    for (const car of living.groundTraffic) {
      const dx = (car.mesh.position.x - ref.x) * scale;
      const dz = (car.mesh.position.z - ref.z) * scale;
      if (Math.hypot(dx, dz) > r) continue;
      mmCtx.fillRect(r + dx - 1.5, r + dz - 1.5, 3, 3);
    }

    for (const v of vehicles) {
      const dx = (v.mesh.position.x - ref.x) * scale;
      const dz = (v.mesh.position.z - ref.z) * scale;
      if (Math.hypot(dx, dz) > r) continue;
      mmCtx.fillStyle = v.type === 'flying' ? '#00ff9f' : '#00f5ff';
      mmCtx.fillRect(r + dx - 3, r + dz - 3, 6, 6);
    }

    for (const npc of living.namedNPCs) {
      const dx = (npc.mesh.position.x - ref.x) * scale;
      const dz = (npc.mesh.position.z - ref.z) * scale;
      if (Math.hypot(dx, dz) > r) continue;
      mmCtx.fillStyle = '#ffbe0b';
      mmCtx.beginPath();
      mmCtx.arc(r + dx, r + dz, 3.2, 0, Math.PI * 2);
      mmCtx.fill();
    }
  }

  mmCtx.translate(r, r);
  mmCtx.rotate(-(currentVehicle ? currentVehicle.heading + Math.PI : yaw));
  mmCtx.fillStyle = '#00f5ff';
  mmCtx.beginPath();
  mmCtx.moveTo(0, -6);
  mmCtx.lineTo(-4, 5);
  mmCtx.lineTo(4, 5);
  mmCtx.closePath();
  mmCtx.fill();
  mmCtx.restore();
}

const clock = new THREE.Clock();
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const upAxis = new THREE.Vector3(0, 1, 0);

let frameCount = 0;
let fpsAccum = 0;
let elapsed = 0;

function updateThirdPersonCamera() {
  const camDist = 4.6;
  const targetLook = new THREE.Vector3(playerPos.x, playerPos.y + 1.55, playerPos.z);
  const offsetX = Math.sin(yaw) * Math.cos(pitch) * camDist;
  const offsetY = Math.sin(pitch) * camDist + 1.85;
  const offsetZ = Math.cos(yaw) * Math.cos(pitch) * camDist;
  camera.position.set(playerPos.x + offsetX, Math.max(GROUND_Y + 0.8, playerPos.y + offsetY), playerPos.z + offsetZ);
  camera.lookAt(targetLook);
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  frameCount++;
  fpsAccum += dt;
  if (fpsAccum >= 0.5) {
    fpsEl.textContent = `FPS: ${Math.round(frameCount / fpsAccum)}`;
    frameCount = 0;
    fpsAccum = 0;
  }

  if (isLocked && !inUI) {
    if (currentVehicle) {
      updateVehicleControl(currentVehicle, keys, dt, WORLD_BOUNDS, canMoveTo);

      const backDist = currentVehicle.type === 'flying' ? 10.5 : 8.2;
      const camHeight = currentVehicle.type === 'flying' ? 4.2 : 3.2;
      const targetCamPos = new THREE.Vector3(
        currentVehicle.mesh.position.x - Math.sin(currentVehicle.heading) * backDist,
        currentVehicle.mesh.position.y + camHeight,
        currentVehicle.mesh.position.z - Math.cos(currentVehicle.heading) * backDist
      );
      camera.position.lerp(targetCamPos, Math.min(1, dt * 8));
      camera.lookAt(
        currentVehicle.mesh.position.x,
        currentVehicle.mesh.position.y + 1.2,
        currentVehicle.mesh.position.z
      );

      vehSpeedEl.textContent = `${Math.round(Math.abs(currentVehicle.speed) * 4.2)} KM/H`;
      vehAltEl.textContent = `ALT: ${Math.round(currentVehicle.mesh.position.y)} M`;

      if (currentVehicle.type === 'flying' && currentVehicle.mesh.position.y >= 40) {
        triggerMission('skyline_recon');
      }
    } else {
      const isSprinting = Boolean(keys['ShiftLeft'] || keys['ShiftRight']);
      const speed = isSprinting ? 12.5 : 6.4;
      forward.set(0, 0, -1).applyAxisAngle(upAxis, yaw);
      right.set(1, 0, 0).applyAxisAngle(upAxis, yaw);

      let dx = 0;
      let dz = 0;
      if (keys['KeyW']) { dx += forward.x; dz += forward.z; }
      if (keys['KeyS']) { dx -= forward.x; dz -= forward.z; }
      if (keys['KeyA']) { dx -= right.x; dz -= right.z; }
      if (keys['KeyD']) { dx += right.x; dz += right.z; }

      const len = Math.hypot(dx, dz);
      let moveSpeed = 0;

      if (len > 0) {
        moveSpeed = speed;
        dx = (dx / len) * speed * dt;
        dz = (dz / len) * speed * dt;
        if (canMoveTo(playerPos.x + dx, playerPos.z)) playerPos.x += dx;
        if (canMoveTo(playerPos.x, playerPos.z + dz)) playerPos.z += dz;

        const targetAngle = Math.atan2(dx, dz);
        let diff = targetAngle - playerObj.group.rotation.y;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        playerObj.group.rotation.y += diff * Math.min(1, dt * 12);
      }

      // Gravity & reliable ground collision
      if (!isGrounded) {
        playerVelY += GRAVITY * dt;
        playerPos.y += playerVelY * dt;
        if (playerPos.y <= GROUND_Y) {
          playerPos.y = GROUND_Y;
          playerVelY = 0;
          isGrounded = true;
        }
      }

      playerObj.group.position.copy(playerPos);
      updatePlayerAnimation(playerObj, moveSpeed, isSprinting, isGrounded, dt, elapsed);
      updateThirdPersonCamera();
    }

    if (currentInterior) {
      zoneEl.textContent = currentInterior.name;
      zoneEl.style.color = currentInterior.color;
      descEl.textContent = currentInterior.desc;
      coordsEl.textContent = 'INDOOR // SAFE ZONE';

      const ex = currentInterior.exitDoor;
      if (Math.hypot(playerPos.x - ex.x, playerPos.z - ex.z) < ex.radius) {
        promptEl.textContent = '[E] EXIT TO CITY';
        promptEl.style.display = 'block';
      } else {
        promptEl.style.display = 'none';
      }
      activeNPC = null;
      activeInteractable = null;
      activeVehiclePrompt = null;
    } else {
      const refPos = currentVehicle ? currentVehicle.mesh.position : playerPos;
      const district = getDistrictAt(refPos.x, refPos.z);
      zoneEl.textContent = district.name;
      zoneEl.style.color = district.color;
      descEl.textContent = district.desc;
      coordsEl.textContent = `X: ${refPos.x.toFixed(0)} | Y: ${refPos.y.toFixed(1)} | Z: ${refPos.z.toFixed(0)}`;

      if (!currentVehicle) {
        activeVehiclePrompt = null;
        for (const v of vehicles) {
          if (Math.hypot(playerPos.x - v.mesh.position.x, playerPos.z - v.mesh.position.z) < v.radius) {
            activeVehiclePrompt = v;
            break;
          }
        }

        activeNPC = null;
        if (!activeVehiclePrompt) {
          for (const npc of living.namedNPCs) {
            if (Math.hypot(playerPos.x - npc.mesh.position.x, playerPos.z - npc.mesh.position.z) < npc.radius) {
              activeNPC = npc;
              break;
            }
          }
        }

        activeInteractable = null;
        if (!activeVehiclePrompt && !activeNPC) {
          for (const item of worldState.interactables) {
            if (Math.hypot(playerPos.x - item.x, playerPos.z - item.z) < item.radius) {
              activeInteractable = item;
              break;
            }
          }
        }

        if (activeVehiclePrompt) {
          promptEl.textContent = `[E] ENTER ${activeVehiclePrompt.name}`;
          promptEl.style.display = 'block';
        } else if (activeNPC) {
          promptEl.textContent = `[E] TALK TO ${activeNPC.name}`;
          promptEl.style.display = 'block';
        } else if (activeInteractable) {
          promptEl.textContent = activeInteractable.label;
          promptEl.style.display = 'block';
        } else {
          promptEl.style.display = 'none';
        }
      } else {
        promptEl.style.display = 'none';
      }
    }

    drawMinimap();
  } else if (!currentVehicle) {
    // Keep player breathing smoothly on Start/Pause screen
    playerObj.group.position.copy(playerPos);
    updatePlayerAnimation(playerObj, 0, false, true, dt, elapsed);
    updateThirdPersonCamera();
  }

  if (interiors.bar && interiors.bar.danceTile) {
    interiors.bar.danceTile.material.opacity = 0.18 + Math.sin(elapsed * 4.5) * 0.12;
  }

  if (!currentInterior) {
    updateLivingCity(living, playerPos, dt, elapsed);

    for (const car of city.flyingCars) {
      if (car.axis === 'z') {
        car.mesh.position.z += car.speed * dt;
        if (car.mesh.position.z > 210) car.mesh.position.z = -210;
        if (car.mesh.position.z < -210) car.mesh.position.z = 210;
      } else {
        car.mesh.position.x += car.speed * dt;
        if (car.mesh.position.x > 210) car.mesh.position.x = -210;
        if (car.mesh.position.x < -210) car.mesh.position.x = 210;
      }
    }

    const posArr = city.rainGeo.attributes.position.array;
    for (let i = 0; i < city.rainCount; i++) {
      posArr[i * 3 + 1] -= 34 * dt;
      if (posArr[i * 3 + 1] < 0) {
        posArr[i * 3] = playerPos.x + (Math.random() - 0.5) * 75;
        posArr[i * 3 + 1] = playerPos.y + 32 + Math.random() * 8;
        posArr[i * 3 + 2] = playerPos.z + (Math.random() - 0.5) * 75;
      }
    }
    city.rainGeo.attributes.position.needsUpdate = true;
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
