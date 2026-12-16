'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { SpaceArchetype } from '@/features/business-setup/data/space-floorplan-catalog';
import {
  createAsphaltOrEpoxyTexture,
  createCeramicTileTexture,
  createWoodParquetTexture,
} from './three-space-textures';

export interface ThreeSpaceSceneProps {
  archetype: SpaceArchetype;
  m2: number;
  actualUnitCount: number;
  hasWc: boolean;
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

function buildPlant(x: number, z: number, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: 0xdfd8cf, roughness: 0.75 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x4b3b2c, roughness: 0.9 });
  const leafDark = new THREE.MeshStandardMaterial({ color: 0x2f6b3c, roughness: 0.65 });
  const leafLight = new THREE.MeshStandardMaterial({ color: 0x458b4e, roughness: 0.6 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.18 * scale, 0.36 * scale, 12), potMat);
  pot.position.y = 0.18 * scale;
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.21 * scale, 0.21 * scale, 0.04 * scale, 12), soilMat);
  soil.position.y = 0.35 * scale;
  g.add(soil);

  const blobs: [number, number, number, number, boolean][] = [
    [0, 0.66, 0, 0.24, true],
    [-0.14, 0.54, 0.08, 0.18, false],
    [0.15, 0.56, -0.07, 0.19, true],
    [0.06, 0.78, 0.1, 0.16, false],
    [-0.08, 0.72, -0.12, 0.17, false],
  ];
  for (const [bx, by, bz, br, isLight] of blobs) {
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(br * scale, 10, 8), isLight ? leafLight : leafDark);
    sphere.position.set(bx * scale, by * scale, bz * scale);
    sphere.castShadow = true;
    g.add(sphere);
  }
  g.position.set(x, 0, z);
  return g;
}

function buildCafeTable(x: number, z: number, isRound: boolean, seats: 2 | 4, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xc29263, roughness: 0.55 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.45, metalness: 0.4 });
  const chairFabric = new THREE.MeshStandardMaterial({ color: 0x6f8f72, roughness: 0.8 });
  const chairWood = new THREE.MeshStandardMaterial({ color: 0x9c6e44, roughness: 0.65 });

  // Masa ayağı & tablası
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * scale, 0.05 * scale, 0.7 * scale, 8), darkMetal);
  leg.position.y = 0.35 * scale;
  leg.castShadow = true;
  g.add(leg);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.24 * scale, 0.04 * scale, 12), darkMetal);
  base.position.y = 0.02 * scale;
  g.add(base);

  if (isRound) {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * scale, 0.42 * scale, 0.05 * scale, 16), marbleMat);
    top.position.y = 0.72 * scale;
    top.castShadow = true;
    top.receiveShadow = true;
    g.add(top);
  } else {
    addBox(g, 0.82 * scale, 0.055 * scale, 0.76 * scale, woodMat, 0, 0.72 * scale, 0, true, true);
  }

  // Masa üstü küçük fincan/vazo
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * scale, 0.035 * scale, 0.07 * scale, 8), marbleMat);
  cup.position.set(0.08 * scale, 0.78 * scale, -0.05 * scale);
  g.add(cup);

  // Sandalyeler
  const offsets: [number, number, number][] =
    seats === 4
      ? [
          [0, -0.56, 0],
          [0, 0.56, Math.PI],
          [-0.58, 0, Math.PI / 2],
          [0.58, 0, -Math.PI / 2],
        ]
      : [
          [-0.54, 0, Math.PI / 2],
          [0.54, 0, -Math.PI / 2],
        ];

  for (const [ox, oz, rotY] of offsets) {
    const ch = new THREE.Group();
    addBox(ch, 0.38 * scale, 0.07 * scale, 0.38 * scale, chairFabric, 0, 0.43 * scale, 0);
    addBox(ch, 0.38 * scale, 0.34 * scale, 0.065 * scale, chairFabric, 0, 0.62 * scale, -0.16 * scale);
    for (const [lx, lz] of [
      [-0.14, -0.14],
      [0.14, -0.14],
      [-0.14, 0.14],
      [0.14, 0.14],
    ]) {
      addBox(ch, 0.04 * scale, 0.42 * scale, 0.04 * scale, chairWood, lx * scale, 0.21 * scale, lz * scale, false, true);
    }
    ch.position.set(ox * scale, 0, oz * scale);
    ch.rotation.y = rotY;
    g.add(ch);
  }

  g.position.set(x, 0, z);
  return g;
}

function buildCar3D(x: number, z: number, colorHex: number, rotY = 0, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.28, metalness: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.6 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.7 });
  const headlightMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 0.4 });

  // Gövde
  addBox(g, 1.48 * scale, 0.46 * scale, 3.1 * scale, bodyMat, 0, 0.44 * scale, 0);
  // Kabin
  addBox(g, 1.24 * scale, 0.44 * scale, 1.55 * scale, glassMat, 0, 0.86 * scale, -0.1 * scale);
  // Tavan
  addBox(g, 1.2 * scale, 0.07 * scale, 1.22 * scale, bodyMat, 0, 1.09 * scale, -0.12 * scale);
  // Farlar
  addBox(g, 0.24 * scale, 0.12 * scale, 0.06 * scale, headlightMat, -0.48 * scale, 0.48 * scale, 1.54 * scale, false, false);
  addBox(g, 0.24 * scale, 0.12 * scale, 0.06 * scale, headlightMat, 0.48 * scale, 0.48 * scale, 1.54 * scale, false, false);

  // 4 Tekerlek
  for (const [wx, wz] of [
    [-0.74, 0.94],
    [0.74, 0.94],
    [-0.74, -0.94],
    [0.74, -0.94],
  ]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * scale, 0.26 * scale, 0.18 * scale, 14), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx * scale, 0.26 * scale, wz * scale);
    wheel.castShadow = true;
    g.add(wheel);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.14 * scale, 0.19 * scale, 10), rimMat);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(wx * scale, 0.26 * scale, wz * scale);
    g.add(rim);
  }

  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return g;
}

function buildRestroom(
  parent: THREE.Object3D,
  roomW: number,
  roomD: number,
  wallH: number,
  wallMat: THREE.Material,
  tileTex: THREE.Texture,
) {
  const wcW = Math.min(2.3, roomW * 0.34);
  const wcD = Math.min(2.1, roomD * 0.34);
  const cx = roomW / 2 - wcW / 2 - 0.08;
  const cz = -roomD / 2 + wcD / 2 + 0.08;

  // Seramik WC Zemini
  const tileMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.55 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wcW, wcD), tileMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(cx, 0.015, cz);
  floor.receiveShadow = true;
  parent.add(floor);

  // Sol bölme duvarı
  addBox(parent, 0.14, wallH * 0.92, wcD, wallMat, roomW / 2 - wcW - 0.08, (wallH * 0.92) / 2, cz);
  // Ön bölme duvarı (kapı açıklığıyla)
  const frontZ = -roomD / 2 + wcD + 0.08;
  addBox(parent, wcW * 0.34, wallH * 0.92, 0.14, wallMat, roomW / 2 - wcW * 0.83 - 0.08, (wallH * 0.92) / 2, frontZ);
  addBox(parent, wcW * 0.28, wallH * 0.92, 0.14, wallMat, roomW / 2 - wcW * 0.14 - 0.08, (wallH * 0.92) / 2, frontZ);
  // Kapı üstü lento
  addBox(parent, wcW * 0.38, wallH * 0.22, 0.14, wallMat, roomW / 2 - wcW * 0.47 - 0.08, wallH * 0.81, frontZ);

  // Klozet
  const porcelain = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  addBox(parent, 0.38, 0.72, 0.2, porcelain, cx - wcW * 0.22, 0.36, -roomD / 2 + 0.24);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.42, 12), porcelain);
  bowl.position.set(cx - wcW * 0.22, 0.21, -roomD / 2 + 0.48);
  bowl.castShadow = true;
  parent.add(bowl);

  // Ahşap Lavabo Dolabı & Ayna
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb88655, roughness: 0.55 });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.1, metalness: 0.65 });
  addBox(parent, 0.64, 0.74, 0.42, oakMat, cx + wcW * 0.18, 0.37, -roomD / 2 + 0.32);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.12, 12), porcelain);
  basin.position.set(cx + wcW * 0.18, 0.78, -roomD / 2 + 0.32);
  parent.add(basin);
  addBox(parent, 0.54, 0.72, 0.04, mirrorMat, cx + wcW * 0.18, 1.48, -roomD / 2 + 0.12, false, false);
}

function buildGlassStorefront(
  parent: THREE.Object3D,
  roomW: number,
  roomD: number,
  wallH: number,
  wallMat: THREE.Material,
  isIndustrial = false,
) {
  const frontZ = roomD / 2;
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.28,
    roughness: 0.1,
    metalness: 0.1,
  });

  if (isIndustrial) {
    // Sanayi/Oto servis: Sol-sağ taşıyıcı kolonlar + açık garaj girişi
    addBox(parent, 0.34, wallH * 0.75, 0.22, wallMat, -roomW / 2 + 0.17, (wallH * 0.75) / 2, frontZ);
    addBox(parent, 0.34, wallH * 0.75, 0.22, wallMat, roomW / 2 - 0.17, (wallH * 0.75) / 2, frontZ);
    // Üst kepenk kasası
    addBox(parent, roomW, 0.36, 0.26, frameMat, 0, wallH * 0.75, frontZ);
    return;
  }

  // Siyah alüminyum doğramalı cam vitrin + kapalı giriş kapısı
  const glassH = wallH * 0.84;
  addBox(parent, roomW - 0.4, glassH, 0.04, glassMat, 0, glassH / 2 + 0.06, frontZ, false, false);
  // Alt ve üst yatay kayıt
  addBox(parent, roomW, 0.1, 0.1, frameMat, 0, 0.05, frontZ);
  addBox(parent, roomW, 0.1, 0.1, frameMat, 0, glassH + 0.06, frontZ);
  addBox(parent, roomW, 0.06, 0.08, frameMat, 0, glassH * 0.74, frontZ);

  // Dikey doğrama çıtaları
  const panes = Math.max(4, Math.min(9, Math.round(roomW / 1.45)));
  for (let i = 0; i <= panes; i++) {
    const px = -roomW / 2 + (roomW / panes) * i;
    addBox(parent, 0.08, glassH + 0.06, 0.1, frameMat, px, (glassH + 0.06) / 2, frontZ);
  }
}

function buildUnitForArchetype(
  archetype: SpaceArchetype,
  x: number,
  z: number,
  idx: number,
  scale: number,
): THREE.Group {
  const g = new THREE.Group();

  if (archetype === 'cafe') {
    return buildCafeTable(x, z, idx % 3 === 2, 2, scale);
  }
  if (archetype === 'restaurant') {
    return buildCafeTable(x, z, false, 4, scale * 0.94);
  }
  if (archetype === 'auto_workshop' || archetype === 'auto_wash') {
    const carPalette = [0xf8fafc, 0x334155, 0x2563eb, 0xfacc15, 0x94a3b8, 0xdc2626];
    const car = buildCar3D(x, z, carPalette[idx % carPalette.length], 0, scale * 0.76);
    if (archetype === 'auto_workshop') {
      // 2-direkli sarı hidrolik lift kolonları
      const liftMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.4, metalness: 0.4 });
      addBox(car, 0.12 * scale, 1.7 * scale, 0.14 * scale, liftMat, -0.88 * scale, 0.85 * scale, 0);
      addBox(car, 0.12 * scale, 1.7 * scale, 0.14 * scale, liftMat, 0.88 * scale, 0.85 * scale, 0);
    }
    return car;
  }
  if (archetype === 'clinic_health') {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const skyMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.6 });
    // Muayene / Diş üniti
    addBox(g, 0.56 * scale, 0.25 * scale, 0.7 * scale, whiteMat, 0, 0.13 * scale, 0);
    addBox(g, 0.62 * scale, 0.14 * scale, 1.45 * scale, skyMat, 0, 0.44 * scale, 0.05 * scale);
    addBox(g, 0.6 * scale, 0.46 * scale, 0.14 * scale, skyMat, 0, 0.68 * scale, -0.58 * scale);
    // Yan alet sehpası
    addBox(g, 0.34 * scale, 0.62 * scale, 0.34 * scale, whiteMat, 0.58 * scale, 0.31 * scale, -0.1 * scale);
    // Muayene lambası direği
    addBox(g, 0.05 * scale, 1.4 * scale, 0.05 * scale, metalMat, -0.45 * scale, 0.7 * scale, -0.2 * scale);
    g.position.set(x, 0, z);
    return g;
  }
  if (archetype === 'salon_care') {
    const oakMat = new THREE.MeshStandardMaterial({ color: 0xb88655, roughness: 0.55 });
    const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.1, metalness: 0.7 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.5 });
    // Ayna konsolu
    addBox(g, 0.82 * scale, 1.55 * scale, 0.1 * scale, oakMat, 0, 0.78 * scale, -0.42 * scale);
    addBox(g, 0.68 * scale, 1.15 * scale, 0.04 * scale, mirrorMat, 0, 0.96 * scale, -0.35 * scale, false, false);
    addBox(g, 0.8 * scale, 0.07 * scale, 0.32 * scale, oakMat, 0, 0.72 * scale, -0.24 * scale);
    // Kuaför koltuğu
    addBox(g, 0.46 * scale, 0.1 * scale, 0.46 * scale, seatMat, 0, 0.48 * scale, 0.25 * scale);
    addBox(g, 0.46 * scale, 0.42 * scale, 0.1 * scale, seatMat, 0, 0.72 * scale, 0.46 * scale);
    g.position.set(x, 0, z);
    return g;
  }
  if (archetype === 'fitness_studio') {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xc29263, roughness: 0.55 });
    const padMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.75 });
    addBox(g, 0.68 * scale, 0.34 * scale, 1.85 * scale, woodMat, 0, 0.17 * scale, 0);
    addBox(g, 0.56 * scale, 0.08 * scale, 0.85 * scale, padMat, 0, 0.38 * scale, -0.15 * scale);
    g.position.set(x, 0, z);
    return g;
  }
  if (archetype === 'retail_boutique' || archetype === 'pharmacy_optic' || archetype === 'market_grocery') {
    const shelfMat = new THREE.MeshStandardMaterial({
      color: archetype === 'pharmacy_optic' ? 0xffffff : 0xc29263,
      roughness: 0.45,
    });
    const prodA = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 });
    const prodB = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });
    const prodC = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.5 });
    // Orta reyon gondolu
    addBox(g, 1.25 * scale, 1.2 * scale, 0.48 * scale, shelfMat, 0, 0.6 * scale, 0);
    addBox(g, 0.26 * scale, 0.18 * scale, 0.22 * scale, prodA, -0.34 * scale, 1.29 * scale, 0);
    addBox(g, 0.26 * scale, 0.22 * scale, 0.22 * scale, prodB, 0, 1.31 * scale, 0);
    addBox(g, 0.26 * scale, 0.16 * scale, 0.22 * scale, prodC, 0.34 * scale, 1.28 * scale, 0);
    g.position.set(x, 0, z);
    return g;
  }

  // Ofis / Eğitim / Atölye: Çift monitörlü çalışma masası + ergonomik koltuk
  const deskMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.4 });
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25 });
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });

  addBox(g, 1.22 * scale, 0.06 * scale, 0.64 * scale, deskMat, 0, 0.72 * scale, 0);
  addBox(g, 0.06 * scale, 0.7 * scale, 0.56 * scale, legMat, -0.54 * scale, 0.35 * scale, 0);
  addBox(g, 0.06 * scale, 0.7 * scale, 0.56 * scale, legMat, 0.54 * scale, 0.35 * scale, 0);
  // Çift monitör
  addBox(g, 0.42 * scale, 0.28 * scale, 0.04 * scale, screenMat, -0.24 * scale, 0.96 * scale, -0.16 * scale);
  addBox(g, 0.42 * scale, 0.28 * scale, 0.04 * scale, screenMat, 0.24 * scale, 0.96 * scale, -0.16 * scale);
  // Ergonomik koltuk
  addBox(g, 0.44 * scale, 0.08 * scale, 0.44 * scale, chairMat, 0, 0.44 * scale, 0.54 * scale);
  addBox(g, 0.44 * scale, 0.46 * scale, 0.08 * scale, chairMat, 0, 0.7 * scale, 0.74 * scale);

  g.position.set(x, 0, z);
  return g;
}

function buildAutoWashCompound(
  root: THREE.Group,
  roomW: number,
  roomD: number,
  actualUnitCount: number,
  asphaltTex: THREE.Texture,
  tileTex: THREE.Texture,
) {
  // Asfalt zemin + taban plakası
  const slabMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
  addBox(root, roomW + 0.4, 0.24, roomD + 0.4, slabMat, 0, -0.12, 0, false, true);

  const asphaltMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.92 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), asphaltMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.01;
  floor.receiveShadow = true;
  root.add(floor);

  // Çevre alçak beton + yeşil çim şeridi
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 });
  addBox(root, roomW, 0.9, 0.16, wallMat, 0, 0.45, -roomD / 2);
  addBox(root, 0.16, 0.9, roomD, wallMat, -roomW / 2, 0.45, 0);
  addBox(root, roomW * 0.98, 0.04, 0.45, grassMat, 0, 0.02, -roomD / 2 + 0.35, false, true);

  // Arka-sol: Mavi çelik çerçeveli Yıkama Peronları (beyaz seramik zeminli)
  const bayW = Math.min(roomW * 0.62, Math.max(4.4, roomW * 0.56));
  const bayD = Math.min(roomD * 0.42, 4.0);
  const bayX = -roomW / 2 + bayW / 2 + 0.35;
  const bayZ = -roomD / 2 + bayD / 2 + 0.55;

  const tileMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.45 });
  const bayFloor = new THREE.Mesh(new THREE.PlaneGeometry(bayW, bayD), tileMat);
  bayFloor.rotation.x = -Math.PI / 2;
  bayFloor.position.set(bayX, 0.02, bayZ);
  bayFloor.receiveShadow = true;
  root.add(bayFloor);

  const blueSteel = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4, metalness: 0.5 });
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.62,
    roughness: 0.2,
  });
  const bayCols = Math.max(2, Math.min(4, actualUnitCount));
  for (let i = 0; i <= bayCols; i++) {
    const px = bayX - bayW / 2 + (bayW / bayCols) * i;
    addBox(root, 0.12, 2.35, 0.12, blueSteel, px, 1.18, bayZ - bayD / 2);
    addBox(root, 0.12, 2.35, 0.12, blueSteel, px, 1.18, bayZ + bayD / 2);
    addBox(root, 0.12, 0.12, bayD, blueSteel, px, 2.35, bayZ);
  }
  addBox(root, bayW, 0.12, 0.12, blueSteel, bayX, 2.35, bayZ + bayD / 2);
  addBox(root, bayW, 0.08, bayD, canopyMat, bayX, 2.42, bayZ, false, false);

  // Sağ-arka: Modern Cam Müşteri Bekleme & Kafe Kabini (m2 >= 75)
  if (roomW * roomD >= 75) {
    const cabW = Math.min(3.4, roomW * 0.28);
    const cabD = Math.min(2.6, roomD * 0.3);
    const cabX = roomW / 2 - cabW / 2 - 0.35;
    const cabZ = -roomD / 2 + cabD / 2 + 0.55;
    const darkRoof = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45, roughness: 0.1 });
    addBox(root, cabW, 2.1, cabD, glassMat, cabX, 1.05, cabZ, false, false);
    addBox(root, cabW + 0.25, 0.26, cabD + 0.25, darkRoof, cabX, 2.22, cabZ);
    root.add(buildPlant(cabX - cabW / 2 - 0.35, cabZ + cabD / 2, 0.95));
  }

  // Sarı yönlendirme & park çizgileri
  const yellowLine = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 });
  addBox(root, roomW * 0.7, 0.02, 0.08, yellowLine, 0, 0.02, roomD * 0.38, false, false);

  // Dinamik 3D Araçlar (actualUnitCount adet — yıkama peronları + kurulama/vakum alanı)
  const carColors = [0xf8fafc, 0x1e293b, 0x3b82f6, 0xfacc15, 0xdc2626, 0x94a3b8];
  const inBayCount = Math.min(bayCols, actualUnitCount);
  const carScale = Math.min(0.88, Math.max(0.55, bayW / (bayCols * 2.1)));
  for (let i = 0; i < inBayCount; i++) {
    const cx = bayX - bayW / 2 + (bayW / inBayCount) * (i + 0.5);
    root.add(buildCar3D(cx, bayZ + 0.15, carColors[i % carColors.length], 0, carScale));
  }

  // Kalan araçlar açık kurulama / vakum alanında gölgelik altında
  const extraCount = Math.min(10, actualUnitCount - inBayCount);
  if (extraCount > 0) {
    const dryZ = roomD * 0.18;
    const dryW = roomW * 0.76;
    const dryScale = Math.min(0.84, Math.max(0.52, dryW / (extraCount * 2.2)));
    // Beyaz gölgelik tente (kurulama & vakum)
    addBox(root, Math.min(dryW, extraCount * 2.2), 0.06, 2.6, canopyMat, 0, 2.15, dryZ, false, false);
    for (let i = 0; i < extraCount; i++) {
      const cx = -dryW / 2 + (dryW / extraCount) * (i + 0.5);
      root.add(buildCar3D(cx, dryZ, carColors[(inBayCount + i) % carColors.length], Math.PI / 10, dryScale));
    }
  }
}

export function ThreeSpaceScene({ archetype, m2, actualUnitCount, hasWc }: ThreeSpaceSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const yawRef = useRef<number>(Math.PI / 4); // 45° klasik izometrik kesit açısı

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(220, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Gerçekçi Stüdyo Işıklandırması
    const hemi = new THREE.HemisphereLight(0xfffdf9, 0xd8d0c5, 1.15);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff6e9, 1.45);
    sun.position.set(14, 24, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.bias = -0.0006;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0xe0f2fe, 0.35);
    fill.position.set(-12, 10, -8);
    scene.add(fill);

    // Fiziksel m² ölçülerine göre sahne boyutları
    const effectiveM2 = Math.max(20, Math.min(400, m2));
    const roomW = Math.round(Math.sqrt(effectiveM2 * 1.18) * 10) / 10;
    const roomD = Math.round((effectiveM2 / roomW) * 10) / 10;
    const wallH = 2.85;

    // Gölge kamerası sınırını oda boyutuna uyarla
    const shadowExtent = Math.max(roomW, roomD) * 0.85 + 3;
    sun.shadow.camera.left = -shadowExtent;
    sun.shadow.camera.right = shadowExtent;
    sun.shadow.camera.top = shadowExtent;
    sun.shadow.camera.bottom = -shadowExtent;
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 65;

    const textures: THREE.Texture[] = [];
    const root = new THREE.Group();
    scene.add(root);

    const woodTex = createWoodParquetTexture(Math.max(2, Math.round(roomW / 2)), Math.max(2, Math.round(roomD / 2)));
    const tileTex = createCeramicTileTexture('#f3f1ec', '#d6d3cd', 8, 2, 2);
    const clinicalTileTex = createCeramicTileTexture('#f0f7fa', '#d8e7ef', 8, Math.max(2, Math.round(roomW / 2.2)), Math.max(2, Math.round(roomD / 2.2)));
    const asphaltTex = createAsphaltOrEpoxyTexture('#4e5764', 0.08, Math.max(2, Math.round(roomW / 3)), Math.max(2, Math.round(roomD / 3)));
    const concreteTex = createAsphaltOrEpoxyTexture('#dde3ea', 0.04, Math.max(2, Math.round(roomW / 3)), Math.max(2, Math.round(roomD / 3)));
    textures.push(woodTex, tileTex, clinicalTileTex, asphaltTex, concreteTex);

    if (archetype === 'auto_wash') {
      buildAutoWashCompound(root, roomW, roomD, actualUnitCount, asphaltTex, tileTex);
    } else {
      // 1. Mimari Beton Plaka & Zemin
      const slabMat = new THREE.MeshStandardMaterial({ color: 0xd6d3ce, roughness: 0.85 });
      addBox(root, roomW + 0.55, 0.28, roomD + 0.55, slabMat, 0, -0.14, 0, false, true);

      const floorTex =
        archetype === 'cafe' || archetype === 'restaurant' || archetype === 'fitness_studio'
          ? woodTex
          : archetype === 'clinic_health' || archetype === 'pharmacy_optic' || archetype === 'salon_care'
          ? clinicalTileTex
          : concreteTex;
      const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.65 });
      const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.position.y = 0.005;
      floorMesh.receiveShadow = true;
      root.add(floorMesh);

      // 2. Kesit Mimari Duvarlar (Arka-Sol ve Arka-Sağ tam boy, Sağ-Ön alçak kesit, Ön-Sol cam vitrin)
      const wallMat = new THREE.MeshStandardMaterial({
        color: archetype === 'clinic_health' || archetype === 'office_agency' ? 0xf8fafc : 0xf2eee7,
        roughness: 0.82,
      });
      const wallThick = 0.22;
      // Arka duvar (z = -roomD/2)
      addBox(root, roomW + wallThick, wallH, wallThick, wallMat, 0, wallH / 2, -roomD / 2 - wallThick / 2);
      // Sol duvar (x = -roomW/2)
      addBox(root, wallThick, wallH, roomD + wallThick, wallMat, -roomW / 2 - wallThick / 2, wallH / 2, 0);
      // Sağ alçak kesit duvarı (iç mekan net görünsün)
      const cutH = 0.62;
      addBox(root, wallThick, cutH, roomD, wallMat, roomW / 2 + wallThick / 2, cutH / 2, 0);
      // Ön cam vitrin (veya sanayi girişi)
      buildGlassStorefront(root, roomW, roomD, wallH, wallMat, archetype === 'auto_workshop');

      // 3. WC / Özel Oda Bölmesi (m2 >= 45 şartıyla dinamik!)
      const isFood = archetype === 'cafe' || archetype === 'restaurant';
      const showBackRightRoom = hasWc && (isFood || archetype === 'salon_care' || archetype === 'fitness_studio' || archetype === 'clinic_health' || archetype === 'office_agency');
      if (showBackRightRoom) {
        if (archetype === 'office_agency') {
          // Cam bölmeli Toplantı Odası
          const mrW = Math.min(3.2, roomW * 0.36);
          const mrD = Math.min(2.6, roomD * 0.35);
          const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.34, roughness: 0.1 });
          const cx = roomW / 2 - mrW / 2 - 0.1;
          const cz = -roomD / 2 + mrD / 2 + 0.1;
          addBox(root, 0.08, wallH * 0.9, mrD, glassMat, roomW / 2 - mrW - 0.1, wallH * 0.45, cz, false, false);
          addBox(root, mrW, wallH * 0.9, 0.08, glassMat, cx, wallH * 0.45, -roomD / 2 + mrD + 0.1, false, false);
          addBox(root, mrW * 0.58, 0.72, mrD * 0.42, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }), cx, 0.36, cz);
        } else {
          buildRestroom(root, roomW, roomD, wallH, wallMat, tileTex);
        }
      }

      // 4. Sektöre Özgü Arka Tezgah / Barista Barı / Resepsiyon / Raflar
      const oakMat = new THREE.MeshStandardMaterial({ color: 0xb88655, roughness: 0.55 });
      const counterTopMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
      const steelMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.3, metalness: 0.65 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 });
      const counterW = showBackRightRoom ? Math.max(1.8, roomW * 0.52) : Math.max(1.8, roomW * 0.64);
      const counterX = -roomW / 2 + counterW / 2 + 0.32;

      if (isFood) {
        // Arka hazırlık tezgahı
        addBox(root, counterW, 0.88, 0.62, oakMat, counterX, 0.44, -roomD / 2 + 0.34);
        addBox(root, counterW + 0.04, 0.05, 0.66, counterTopMat, counterX, 0.9, -roomD / 2 + 0.34);
        // Ön L-Servis Bankosu
        const frontCounterZ = -roomD / 2 + 1.75;
        addBox(root, counterW * 0.88, 0.96, 0.62, oakMat, counterX - counterW * 0.05, 0.48, frontCounterZ);
        addBox(root, counterW * 0.88 + 0.04, 0.06, 0.68, counterTopMat, counterX - counterW * 0.05, 0.99, frontCounterZ);

        if (archetype === 'cafe') {
          // Espresso makinesi & değirmen + cam pasta vitrini
          addBox(root, 0.72, 0.48, 0.44, steelMat, counterX - counterW * 0.22, 1.15, -roomD / 2 + 0.34);
          addBox(root, 0.24, 0.4, 0.24, darkMat, counterX + counterW * 0.08, 1.12, -roomD / 2 + 0.34);
          const glassCase = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.4, roughness: 0.1 });
          addBox(root, 0.78, 0.46, 0.5, glassCase, counterX + counterW * 0.18, 1.24, frontCounterZ, false, false);
          // 3 Sıcak Küre Sarkıt Lamba + Duvar Rafları
          const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfbbf24, emissiveIntensity: 0.9 });
          for (let i = -1; i <= 1; i++) {
            const lx = counterX + i * Math.min(0.85, counterW * 0.26);
            addBox(root, 0.025, 0.85, 0.025, darkMat, lx, wallH - 0.42, frontCounterZ, false, false);
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), bulbMat);
            bulb.position.set(lx, wallH - 0.88, frontCounterZ);
            root.add(bulb);
          }
          addBox(root, counterW * 0.75, 0.05, 0.24, oakMat, counterX, 1.75, -roomD / 2 + 0.14);
          addBox(root, counterW * 0.75, 0.05, 0.24, oakMat, counterX, 2.15, -roomD / 2 + 0.14);
        } else {
          // Restoran paslanmaz davlumbaz
          addBox(root, counterW * 0.78, 0.48, 0.65, steelMat, counterX, 2.2, -roomD / 2 + 0.36);
        }
      } else if (archetype === 'auto_workshop') {
        const redTool = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
        addBox(root, Math.min(2.4, roomW * 0.35), 1.15, 0.65, redTool, -roomW / 2 + 1.5, 0.58, -roomD / 2 + 0.42);
      } else {
        // Diğer sektörler: Kompakt karşılama / kasa bankosu + arka raf/ayna
        const deskColor = archetype === 'clinic_health' || archetype === 'pharmacy_optic' ? counterTopMat : oakMat;
        addBox(root, Math.min(2.4, counterW * 0.75), 0.96, 0.58, deskColor, -roomW / 2 + 1.45, 0.48, -roomD / 2 + 1.15);
        addBox(root, 0.42, 0.3, 0.06, darkMat, -roomW / 2 + 1.45, 1.12, -roomD / 2 + 1.1);
        if (archetype === 'retail_boutique' || archetype === 'pharmacy_optic' || archetype === 'market_grocery') {
          addBox(root, counterW, 2.0, 0.36, counterTopMat, counterX, 1.0, -roomD / 2 + 0.22);
        }
      }

      // 5. DİNAMİK ZEMİN BİRİMLERİ (TAM OLARAK actualUnitCount ADET — 2 masa = 2 masa, 7 masa = 7 masa!)
      const usableMinX = -roomW / 2 + 0.65;
      const usableMaxX = roomW / 2 - 0.65;
      const usableMinZ = isFood ? -roomD / 2 + 2.55 : -roomD / 2 + 2.05;
      const usableMaxZ = roomD / 2 - 0.72;
      const spanX = Math.max(1.2, usableMaxX - usableMinX);
      const spanZ = Math.max(1.0, usableMaxZ - usableMinZ);

      const renderCount = Math.min(36, Math.max(1, actualUnitCount));
      const aspect = spanX / Math.max(0.8, spanZ);
      const cols = Math.max(1, Math.min(renderCount, Math.round(Math.sqrt(renderCount * aspect))));
      const rows = Math.max(1, Math.ceil(renderCount / cols));
      const cellW = spanX / cols;
      const cellD = spanZ / rows;
      const unitScale = Math.min(1.0, Math.max(0.54, Math.min(cellW / 1.55, cellD / 1.35)));

      for (let i = 0; i < renderCount; i++) {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const itemsInThisRow = row === rows - 1 ? renderCount - row * cols : cols;
        const rowOffset = ((cols - itemsInThisRow) * cellW) / 2;
        const ux = usableMinX + rowOffset + (col + 0.5) * cellW;
        const uz = usableMinZ + (row + 0.5) * cellD;
        root.add(buildUnitForArchetype(archetype, ux, uz, i, unitScale));
      }

      // 6. Köşe İç Mekan Bitkileri (Oto servis hariç)
      if (archetype !== 'auto_workshop') {
        root.add(buildPlant(-roomW / 2 + 0.42, roomD / 2 - 0.48, 0.92));
        root.add(buildPlant(roomW / 2 - 0.42, roomD / 2 - 0.48, 0.95));
        if (showBackRightRoom) {
          root.add(buildPlant(roomW / 2 - 0.5, -roomD / 2 + Math.min(2.1, roomD * 0.34) + 0.55, 0.85));
        }
      }
    }

    // İzometrik Ortografik Kamera (oda büyüdükçe tüm sahneyi üst köşe kesilmeden tam kadrajlar)
    const diag = Math.sqrt(roomW * roomW + roomD * roomD);
    const frustumH = Math.max(6.5, diag * 0.8 + 2.1);
    const aspectRatio = width / height;
    const camera = new THREE.OrthographicCamera(
      (-frustumH * aspectRatio) / 2,
      (frustumH * aspectRatio) / 2,
      frustumH / 2,
      -frustumH / 2,
      0.1,
      120,
    );

    const camRadius = Math.max(16, diag * 1.4);
    const updateCamera = () => {
      const yaw = yawRef.current;
      camera.position.set(Math.sin(yaw) * camRadius, camRadius * 0.78, Math.cos(yaw) * camRadius);
      camera.lookAt(0, 0.85, 0);
      renderer.render(scene, camera);
    };
    updateCamera();

    // Hafif sürükle-döndür etkileşimi (±24° arası güvenli izometrik açı)
    let dragging = false;
    let lastX = 0;
    const dom = renderer.domElement;
    dom.style.cursor = 'grab';

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      dom.style.cursor = 'grabbing';
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      yawRef.current = Math.max(Math.PI / 4 - 0.42, Math.min(Math.PI / 4 + 0.42, yawRef.current - dx * 0.005));
      updateCamera();
    };
    const onPointerUp = () => {
      dragging = false;
      dom.style.cursor = 'grab';
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const nw = Math.max(260, container.clientWidth);
      const nh = Math.max(200, container.clientHeight);
      const ar = nw / nh;
      camera.left = (-frustumH * ar) / 2;
      camera.right = (frustumH * ar) / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      textures.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [archetype, m2, actualUnitCount, hasWc]);

  return <div ref={containerRef} className="w-full h-full select-none" aria-hidden="true" />;
}
