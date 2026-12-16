import * as THREE from 'three';

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/**
 * Sıcak meşe balıksırtı / parke ahşap zemin dokusu (Kafe, Restoran, Pilates)
 */
export function createWoodParquetTexture(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size);

  ctx.fillStyle = '#d4b28c';
  ctx.fillRect(0, 0, size, size);

  const plankW = 64;
  const plankH = 16;
  const shades = ['#d7b48a', '#cfa97e', '#dcb992', '#c8a074', '#d2ae84'];

  for (let row = 0; row < size / plankH; row++) {
    const offset = (row % 2) * (plankW / 2);
    for (let col = -1; col <= size / plankW; col++) {
      const x = col * plankW + offset;
      const y = row * plankH;
      const shade = shades[(row * 7 + col * 13 + 100) % shades.length];
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, plankW - 1, plankH - 1);

      // Hafif ahşap damar çizgisi
      ctx.fillStyle = 'rgba(120, 75, 35, 0.06)';
      ctx.fillRect(x + 2, y + 4, plankW - 5, 2);
      ctx.fillRect(x + 6, y + 10, plankW - 10, 1.5);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Seramik karo zemin dokusu (WC, Klinik, Eczane, Kuaför)
 */
export function createCeramicTileTexture(
  baseHex = '#f1f5f9',
  groutHex = '#cbd5e1',
  tilesPerSide = 8,
  repeatX = 3,
  repeatY = 3,
): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const step = size / tilesPerSide;
  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 2;

  for (let i = 0; i <= tilesPerSide; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  // Çok hafif karo ton farkı
  for (let r = 0; r < tilesPerSide; r++) {
    for (let c = 0; c < tilesPerSide; c++) {
      if ((r + c) % 2 === 0) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.018)';
        ctx.fillRect(c * step + 1, r * step + 1, step - 2, step - 2);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Endüstriyel epoksi / asfalt zemin dokusu (Oto Yıkama, Oto Servis, Ofis)
 */
export function createAsphaltOrEpoxyTexture(
  baseHex = '#525b68',
  speckleAlpha = 0.08,
  repeatX = 3,
  repeatY = 3,
): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Deterministik mikro doku (asfalt / beton taneciği)
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 1600; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const light = rand() > 0.5;
    ctx.fillStyle = light ? `rgba(255,255,255,${speckleAlpha})` : `rgba(15,23,42,${speckleAlpha})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  return tex;
}
