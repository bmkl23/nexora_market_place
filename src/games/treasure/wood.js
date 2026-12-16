import * as THREE from 'three';

// Wood textures drawn on a canvas, so there is nothing to download.
const PALETTES = {
  oak: { base: '#c58f4f', dark: '#7a4a1c', light: '#e3b679' },
  walnut: { base: '#5d3517', dark: '#2a1607', light: '#82502a' },
  slab: { base: '#3b2310', dark: '#1b0f05', light: '#52331a' },
};

const cache = new Map();

// vertical: grain runs along the other axis. repeat: how often it tiles over a long beam.
export function wood(kind, variant = 0, { vertical = false, repeat = [1, 1] } = {}) {
  const key = `${kind}-${variant}-${vertical}-${repeat}`;
  if (cache.has(key)) return cache.get(key);

  const p = PALETTES[kind];
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');

  let seed = 1234 + variant * 7919 + kind.length * 31;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  if (vertical) {
    g.translate(size, 0);
    g.rotate(Math.PI / 2);
  }
  g.fillStyle = p.base;
  g.fillRect(0, 0, size, size);
  const shade = g.createLinearGradient(0, 0, 0, size);
  shade.addColorStop(0, p.light);
  shade.addColorStop(1, p.base);
  g.globalAlpha = 0.4;
  g.fillStyle = shade;
  g.fillRect(0, 0, size, size);

  for (let i = 0; i < 70; i++) {
    const y = rnd() * size;
    const amp = 1 + rnd() * 5;
    const freq = 0.01 + rnd() * 0.03;
    const phase = rnd() * 6.28;
    g.strokeStyle = rnd() > 0.45 ? p.dark : p.light;
    g.globalAlpha = 0.08 + rnd() * 0.22;
    g.lineWidth = 0.5 + rnd() * 1.8;
    g.beginPath();
    for (let x = 0; x <= size; x += 4) {
      const yy = y + Math.sin(x * freq + phase) * amp;
      if (x) g.lineTo(x, yy);
      else g.moveTo(x, yy);
    }
    g.stroke();
  }
  if (variant % 2 === 0) {
    const kx = 40 + rnd() * (size - 80);
    const ky = 40 + rnd() * (size - 80);
    g.strokeStyle = p.dark;
    g.lineWidth = 1.4;
    for (let r = 14; r > 2; r -= 3) {
      g.globalAlpha = 0.14;
      g.beginPath();
      g.ellipse(kx, ky, r * 1.8, r, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat[0], repeat[1]);
  texture.anisotropy = 4;
  cache.set(key, texture);
  return texture;
}
