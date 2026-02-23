import * as THREE from 'three';

// 角度转弧度
export function degToRad(degrees) {
  return degrees * (Math.PI / 180);
}

// 弧度转角度
export function radToDeg(radians) {
  return radians * (180 / Math.PI);
}

// 创建渐变材质
export function createGradientMaterial(color1, color2) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, color1);
  gradient.addColorStop(1, color2);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  return new THREE.MeshStandardMaterial({
    map: texture,
    metalness: 0.3,
    roughness: 0.7
  });
}

// 创建发光材质
export function createGlowMaterial(color, intensity = 1) {
  return new THREE.MeshStandardMaterial({
    color: color,
    emissive: color,
    emissiveIntensity: intensity,
    metalness: 0.8,
    roughness: 0.2
  });
}

// 限制值在范围内
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// 线性插值
export function lerp(start, end, t) {
  return start + (end - start) * t;
}

// 随机范围值
export function randomRange(min, max) {
  return Math.random() * (max - min) + min;
}

// 创建简单的文字精灵
export function createTextSprite(text, options = {}) {
  const {
    fontSize = 48,
    fontFamily = 'Arial',
    color = '#ffffff',
    backgroundColor = 'transparent'
  } = options;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  ctx.font = `${fontSize}px ${fontFamily}`;
  const metrics = ctx.measureText(text);

  canvas.width = metrics.width + 20;
  canvas.height = fontSize + 20;

  if (backgroundColor !== 'transparent') {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.font = `${fontSize}px ${fontFamily}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture });
  const sprite = new THREE.Sprite(material);

  sprite.scale.set(canvas.width / 100, canvas.height / 100, 1);

  return sprite;
}
