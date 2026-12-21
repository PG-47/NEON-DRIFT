import * as THREE from 'three';

const windowCache = new Map();
const signCache = new Map();

export function createRoadTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // True dark charcoal asphalt (neutral, not blue)
  ctx.fillStyle = '#1b1d22';
  ctx.fillRect(0, 0, 512, 512);

  // Fine mineral aggregate grain
  for (let i = 0; i < 11000; i++) {
    const v = 22 + Math.floor(Math.random() * 20);
    ctx.fillStyle = `rgb(${v}, ${v + 1}, ${v + 2})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Subtle darker tire-wear tracks & asphalt patches
  ctx.fillStyle = 'rgba(12, 13, 16, 0.38)';
  ctx.fillRect(110, 0, 58, 512);
  ctx.fillRect(344, 0, 58, 512);

  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = 'rgba(16, 18, 22, 0.5)';
    ctx.beginPath();
    ctx.ellipse(
      Math.random() * 512,
      Math.random() * 512,
      20 + Math.random() * 34,
      12 + Math.random() * 22,
      Math.random(),
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Fine hairline cracks
  ctx.strokeStyle = 'rgba(8, 9, 12, 0.75)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 10; i++) {
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (Math.random() - 0.5) * 30;
      y += (Math.random() - 0.5) * 30;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Subtle dark wet sheen puddles (realistic, NOT bright cyan blobs)
  for (let i = 0; i < 8; i++) {
    const px = (i * 89 + 40) % 512;
    const py = (i * 151 + 20) % 512;
    const grad = ctx.createRadialGradient(px, py, 2, px, py, 28 + (i % 3) * 14);
    grad.addColorStop(0, 'rgba(60, 70, 88, 0.16)');
    grad.addColorStop(1, 'rgba(27, 29, 34, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Cast-iron drain cover
  ctx.fillStyle = '#121417';
  ctx.fillRect(36, 210, 22, 54);
  ctx.strokeStyle = '#2d323a';
  ctx.lineWidth = 2;
  for (let gy = 218; gy < 258; gy += 8) {
    ctx.beginPath();
    ctx.moveTo(39, gy);
    ctx.lineTo(55, gy);
    ctx.stroke();
  }

  // Crisp white dashed center lane line
  ctx.strokeStyle = 'rgba(220, 225, 232, 0.62)';
  ctx.lineWidth = 5;
  ctx.setLineDash([32, 34]);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.stroke();
  ctx.setLineDash([]);

  // Muted amber road shoulder lines
  ctx.strokeStyle = 'rgba(225, 175, 65, 0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, 0);
  ctx.lineTo(12, 512);
  ctx.moveTo(500, 0);
  ctx.lineTo(500, 512);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(32, 32);
  return tex;
}

export function createWindowTexture(accentHex) {
  if (windowCache.has(accentHex)) return windowCache.get(accentHex);

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  // Dark neutral architectural concrete/glass base
  ctx.fillStyle = '#14161c';
  ctx.fillRect(0, 0, 256, 512);

  const cols = 8;
  const rows = 20;
  const w = 256 / cols;
  const h = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const lit = Math.random();
      if (lit > 0.68) {
        ctx.fillStyle = accentHex;
        ctx.globalAlpha = 0.55 + Math.random() * 0.4;
        ctx.fillRect(col * w + 5, r * h + 5, w - 10, h - 10);
      } else if (lit > 0.45) {
        // Warm interior apartment/office lights
        ctx.fillStyle = '#ffd584';
        ctx.globalAlpha = 0.42 + Math.random() * 0.38;
        ctx.fillRect(col * w + 5, r * h + 5, w - 10, h - 10);
      } else {
        ctx.fillStyle = '#1e222b';
        ctx.globalAlpha = 0.85;
        ctx.fillRect(col * w + 5, r * h + 5, w - 10, h - 10);
      }
    }
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  windowCache.set(accentHex, tex);
  return tex;
}

export function createSignTexture(text, subText, colorHex, bgHex = '#0d0e14') {
  const key = `${text}|${subText}|${colorHex}|${bgHex}`;
  if (signCache.has(key)) return signCache.get(key);

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = colorHex;
  ctx.font = 'bold 74px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = colorHex;
  ctx.shadowBlur = 18;
  ctx.fillText(text, 256, subText ? 80 : 98);

  if (subText) {
    ctx.font = 'bold 26px Segoe UI, sans-serif';
    ctx.fillStyle = '#eef4f8';
    ctx.shadowBlur = 6;
    ctx.fillText(subText, 256, 142);
  }
  const tex = new THREE.CanvasTexture(c);
  signCache.set(key, tex);
  return tex;
}

export function createLightPoolTexture(rgbaColor) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, rgbaColor);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
