import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  isRainbowMode,
  resolveActiveHex,
  type LedStudioVisualProps,
  type StudioSceneId,
} from './ledStudioTypes';

interface LedStudio3DProps extends LedStudioVisualProps {
  onHintInteract?: () => void;
  zoomCommand?: { id: number; action: 'in' | 'out' | 'reset' } | null;
}

type FixtureKind = 'linear' | 'panel' | 'lamp';

interface EmitterSegment {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  u: number;
  phaseOffset: number;
  kind?: FixtureKind;
}

interface SceneRig {
  group: THREE.Group;
  fixtureGroups: {
    linear: THREE.Group;
    panel: THREE.Group;
    lamp: THREE.Group;
  };
  emitters: EmitterSegment[];
  lights: Array<{ light: THREE.PointLight; baseIntensity: number; u: number }>;
  washMeshes: Array<{
    mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
    baseOpacity: number;
    u: number;
    kind?: FixtureKind;
  }>;
  cameraPos: [number, number, number];
  target: [number, number, number];
  minDistance: number;
  maxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
  background: number;
  fog?: [number, number];
  baseHemi: number;
  onHemi: number;
  baseFill: number;
  onFill: number;
}

interface ArtPack {
  livingArt: THREE.Texture;
  bathArt: THREE.Texture;
  kitchenArt: THREE.Texture;
  facadeSky: THREE.Texture;
  woodTex: THREE.CanvasTexture;
  slateTex: THREE.CanvasTexture;
  marbleTex: THREE.CanvasTexture;
  rugTex: THREE.CanvasTexture;
  linearWashTex: THREE.CanvasTexture;
  radialWashTex: THREE.CanvasTexture;
}

const BASE = import.meta.env.BASE_URL;

const ART_PATHS = {
  livingArt: `${BASE}src/assets/images/art_modern_living_1798837848310.jpg`,
  bathArt: `${BASE}src/assets/images/art_minimal_bath_1798837849252.jpg`,
  kitchenArt: `${BASE}src/assets/images/art_kitchen_frame_1798837867860.jpg`,
  facadeSky: `${BASE}src/assets/images/art_facade_sky_1798837865120.jpg`,
} as const;

function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg
      ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
      : '';
    const isSoft = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return isSoft;
  } catch {
    return false;
  }
}

// Rich architectural dark-mid textures so furniture and surfaces read clearly while LED wash pops cleanly
function makeWoodTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#4a3728';
    ctx.fillRect(0, 0, 512, 512);
    const plankCount = 8;
    const plankW = 512 / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const shade = 68 + ((i * 7) % 24);
      ctx.fillStyle = `rgb(${shade + 18}, ${shade + 2}, ${Math.max(26, shade - 16)})`;
      ctx.fillRect(i * plankW + 1, 0, plankW - 2, 512);
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(i * plankW, 0, 2, 512);
      ctx.fillStyle = 'rgba(255,232,205,0.08)';
      for (let g = 0; g < 12; g++) {
        ctx.fillRect(i * plankW + 3 + ((g * 19 + i * 7) % (plankW - 6)), 0, 1.5, 512);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeSlateTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#3b424d';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 85; i++) {
      const y = (i * 11) % 512;
      const alpha = 0.03 + ((i * 7) % 10) * 0.005;
      ctx.fillStyle = i % 2 === 0 ? `rgba(210,222,238,${alpha})` : `rgba(0,0,0,${alpha * 1.4})`;
      ctx.fillRect(0, y, 512, 2 + (i % 5));
    }
    ctx.strokeStyle = 'rgba(12,16,22,0.58)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 256);
    ctx.lineTo(512, 256);
    ctx.moveTo(256, 0);
    ctx.lineTo(256, 512);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function makeMarbleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#484f5a';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(226,232,242,0.22)';
    for (let v = 0; v < 12; v++) {
      ctx.lineWidth = 1 + (v % 3);
      ctx.beginPath();
      let x = (v * 48) % 512;
      ctx.moveTo(x, 0);
      for (let y = 32; y <= 512; y += 32) {
        x += Math.sin(y * 0.02 + v) * 24;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function makeRugTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#383d46';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(215,210,200,0.14)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 512; i += 24) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(195,185,168,0.2)';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, 464, 464);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// TRUE uniform architectural LINEAR LED light curtain — bright flat line at top, smooth even fade reaching all the way down
function makeLinearWashTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, 'rgba(255,255,255,0.96)');
    grad.addColorStop(0.08, 'rgba(255,255,255,0.82)');
    grad.addColorStop(0.24, 'rgba(255,255,255,0.58)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.34)');
    grad.addColorStop(0.78, 'rgba(255,255,255,0.16)');
    grad.addColorStop(1.0, 'rgba(255,255,255,0.04)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSoftRadialTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, 'rgba(255,255,255,0.28)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.12)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addFramedArt(
  group: THREE.Group,
  texture: THREE.Texture,
  width: number,
  height: number,
  pos: [number, number, number],
  rotY: number,
  frameColor = 0x0b0e13
) {
  const frameGroup = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: frameColor,
    roughness: 0.65,
    metalness: 0.35,
  });
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.045),
    frameMat
  );
  backing.position.set(0, 0, -0.01);
  frameGroup.add(backing);

  const canvasMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.85,
      metalness: 0.0,
    })
  );
  canvasMesh.position.set(0, 0, 0.014);
  frameGroup.add(canvasMesh);

  frameGroup.position.set(pos[0], pos[1], pos[2]);
  frameGroup.rotation.y = rotY;
  group.add(frameGroup);
}

function addPottedPlant(group: THREE.Group, pos: [number, number, number], scale = 1) {
  const plant = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: 0x3b3835, roughness: 0.84 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x241d17, roughness: 0.96 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f5434, roughness: 0.8 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x4b3b2e, roughness: 0.9 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.38, 16), potMat);
  pot.position.y = 0.19;
  plant.add(pot);

  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.165, 16), soilMat);
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.375;
  plant.add(soil);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.025, 0.72, 8), stemMat);
  trunk.position.y = 0.68;
  plant.add(trunk);

  const foliageCoords: Array<[number, number, number, number]> = [
    [0, 1.12, 0, 0.18],
    [-0.14, 0.96, 0.08, 0.15],
    [0.14, 0.92, -0.06, 0.15],
    [-0.08, 0.84, -0.14, 0.13],
    [0.1, 1.04, 0.12, 0.13],
    [0.02, 1.24, -0.04, 0.12],
  ];
  for (const [lx, ly, lz, r] of foliageCoords) {
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMat);
    leaf.position.set(lx, ly, lz);
    leaf.scale.set(1.1, 0.78, 1.0);
    plant.add(leaf);
  }

  plant.position.set(pos[0], pos[1], pos[2]);
  plant.scale.setScalar(scale);
  group.add(plant);
}

function makeSegmentedRun(
  start: THREE.Vector3,
  end: THREE.Vector3,
  thickness: number,
  height: number,
  segments: number,
  uStart: number,
  uEnd: number,
  targetGroup: THREE.Group,
  emitters: EmitterSegment[],
  kind: FixtureKind = 'linear'
) {
  const dir = new THREE.Vector3().subVectors(end, start);
  const totalLen = dir.length();
  const segLen = totalLen / segments;
  const unit = dir.clone().normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), unit);

  for (let i = 0; i < segments; i++) {
    const t0 = (i + 0.5) / segments;
    const pos = start.clone().lerp(end, t0);
    const geom = new THREE.BoxGeometry(segLen * 1.01, height, thickness);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffe9c4,
      emissiveIntensity: 2.2,
      roughness: 0.25,
      metalness: 0.0,
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.copy(pos);
    mesh.quaternion.copy(quat);
    targetGroup.add(mesh);
    emitters.push({
      mesh,
      u: uStart + (uEnd - uStart) * t0,
      phaseOffset: (uStart + (uEnd - uStart) * t0) * Math.PI * 2,
      kind,
    });
  }
}

function addLinearWallWash(
  width: number,
  height: number,
  pos: [number, number, number],
  rot: [number, number, number],
  baseOpacity: number,
  u: number,
  group: THREE.Group,
  washMeshes: SceneRig['washMeshes'],
  linearTex: THREE.CanvasTexture,
  kind: FixtureKind = 'linear'
) {
  const geom = new THREE.PlaneGeometry(width, height);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffe9c4,
    map: linearTex,
    transparent: true,
    opacity: baseOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  group.add(mesh);
  washMeshes.push({ mesh, baseOpacity, u, kind });
}

function createFixtureGroups(parent: THREE.Group): SceneRig['fixtureGroups'] {
  const linear = new THREE.Group();
  const panel = new THREE.Group();
  const lamp = new THREE.Group();
  panel.visible = false;
  lamp.visible = false;
  parent.add(linear, panel, lamp);
  return { linear, panel, lamp };
}

// Recessed frameless architectural LED panels with soft uniform downward wash (zero PointLights)
function addCeilingPanels(
  targetGroup: THREE.Group,
  positions: Array<[number, number, number, number, number]>, // [x, y, z, w, d]
  emitters: EmitterSegment[],
  washMeshes: SceneRig['washMeshes'],
  radialTex: THREE.CanvasTexture
) {
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x1a1f28,
    roughness: 0.55,
    metalness: 0.35,
  });
  const count = Math.max(1, positions.length);
  positions.forEach(([x, y, z, w, d], idx) => {
    const u = count === 1 ? 0.5 : idx / (count - 1);
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.036, d + 0.08), bezelMat);
    bezel.position.set(x, y, z);
    targetGroup.add(bezel);

    const diffuserMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffe9c4,
      emissiveIntensity: 2.2,
      roughness: 0.32,
      metalness: 0.0,
    });
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(w, 0.024, d), diffuserMat);
    diffuser.position.set(x, y - 0.014, z);
    targetGroup.add(diffuser);
    emitters.push({
      mesh: diffuser,
      u,
      phaseOffset: u * Math.PI * 2,
      kind: 'panel',
    });

    // Soft downward ambient aura right below the panel diffuser
    addLinearWallWash(
      w * 2.15,
      d * 2.15,
      [x, y - 0.055, z],
      [Math.PI / 2, 0, 0],
      0.42,
      u,
      targetGroup,
      washMeshes,
      radialTex,
      'panel'
    );
  });
}

// Modern architectural pendant LED globe lamps (canopy + slender cord + brushed socket + glowing frosted globe)
function addPendantLamps(
  targetGroup: THREE.Group,
  configs: Array<[number, number, number, number, number]>, // [x, ceilingY, z, cordLen, radius]
  emitters: EmitterSegment[],
  washMeshes: SceneRig['washMeshes'],
  radialTex: THREE.CanvasTexture
) {
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x1e242f,
    roughness: 0.42,
    metalness: 0.65,
  });
  const count = Math.max(1, configs.length);
  configs.forEach(([x, ceilingY, z, cordLen, radius], idx) => {
    const u = count === 1 ? 0.5 : idx / (count - 1);
    const pendant = new THREE.Group();
    pendant.position.set(x, ceilingY, z);

    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.032, 16), metalMat);
    canopy.position.y = -0.016;
    pendant.add(canopy);

    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, cordLen, 8), metalMat);
    cord.position.y = -cordLen / 2 - 0.02;
    pendant.add(cord);

    const socketY = -cordLen - 0.035;
    const socket = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.34, radius * 0.46, 0.078, 16),
      metalMat
    );
    socket.position.y = socketY;
    pendant.add(socket);

    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffe9c4,
      emissiveIntensity: 2.3,
      roughness: 0.28,
      metalness: 0.0,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(radius, 22, 16), bulbMat);
    const bulbY = socketY - radius * 0.85;
    bulb.position.y = bulbY;
    pendant.add(bulb);
    emitters.push({
      mesh: bulb,
      u,
      phaseOffset: u * Math.PI * 2,
      kind: 'lamp',
    });

    // Subtle soft horizontal halo around the pendant globe
    const halo = new THREE.Mesh(
      new THREE.PlaneGeometry(radius * 4.8, radius * 4.8),
      new THREE.MeshBasicMaterial({
        color: 0xffe9c4,
        map: radialTex,
        transparent: true,
        opacity: 0.32,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = bulbY;
    pendant.add(halo);
    washMeshes.push({ mesh: halo, baseOpacity: 0.32, u, kind: 'lamp' });

    targetGroup.add(pendant);
  });
}

function addRoomShell(
  group: THREE.Group,
  halfW: number,
  halfD: number,
  height: number,
  wallMat: THREE.Material,
  floorMat: THREE.Material,
  upperCeilingMat: THREE.Material,
  trimMat?: THREE.Material
) {
  const w = halfW * 2;
  const d = halfD * 2;

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.4, d + 0.4), floorMat);
  floor.rotation.x = -Math.PI / 2;
  group.add(floor);

  const upper = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.4, d + 0.4), upperCeilingMat);
  upper.rotation.x = Math.PI / 2;
  upper.position.y = height;
  group.add(upper);

  const north = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, height + 0.1, 0.2), wallMat);
  north.position.set(0, height / 2, -halfD - 0.1);
  group.add(north);

  const south = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, height + 0.1, 0.2), wallMat);
  south.position.set(0, height / 2, halfD + 0.1);
  group.add(south);

  const west = new THREE.Mesh(new THREE.BoxGeometry(0.2, height + 0.1, d + 0.3), wallMat);
  west.position.set(-halfW - 0.1, height / 2, 0);
  group.add(west);

  const east = new THREE.Mesh(new THREE.BoxGeometry(0.2, height + 0.1, d + 0.3), wallMat);
  east.position.set(halfW + 0.1, height / 2, 0);
  group.add(east);

  if (trimMat) {
    const bNorth = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.03), trimMat);
    bNorth.position.set(0, 0.04, -halfD + 0.015);
    group.add(bNorth);
    const bSouth = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.03), trimMat);
    bSouth.position.set(0, 0.04, halfD - 0.015);
    group.add(bSouth);
    const bWest = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, d), trimMat);
    bWest.position.set(-halfW + 0.015, 0.04, 0);
    group.add(bWest);
    const bEast = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, d), trimMat);
    bEast.position.set(halfW - 0.015, 0.04, 0);
    group.add(bEast);
  }
}

// Continuous perimeter floating ceiling LED + UNIFORM EVEN WALL-GRAZING CURTAIN ALL THE WAY DOWN
function addFullCeilingCove(
  group: THREE.Group,
  linearGroup: THREE.Group,
  panelGroup: THREE.Group,
  lampGroup: THREE.Group,
  halfW: number,
  halfD: number,
  height: number,
  ceilingMat: THREE.Material,
  emitters: EmitterSegment[],
  washMeshes: SceneRig['washMeshes'],
  linearTex: THREE.CanvasTexture,
  radialTex: THREE.CanvasTexture
) {
  const islandY = height - 0.22;
  const island = new THREE.Mesh(
    new THREE.BoxGeometry(halfW * 2 - 0.62, 0.14, halfD * 2 - 0.62),
    ceilingMat
  );
  island.position.set(0, islandY, 0);
  group.add(island);

  // Visible sleek continuous LED ribbon tucked right along outer edge of ceiling slot
  const rx = halfW - 0.16;
  const rz = halfD - 0.16;
  const ly = height - 0.14;
  makeSegmentedRun(new THREE.Vector3(-rx, ly, rz), new THREE.Vector3(-rx, ly, -rz), 0.048, 0.036, 14, 0.0, 0.25, linearGroup, emitters, 'linear');
  makeSegmentedRun(new THREE.Vector3(-rx, ly, -rz), new THREE.Vector3(rx, ly, -rz), 0.048, 0.036, 14, 0.25, 0.5, linearGroup, emitters, 'linear');
  makeSegmentedRun(new THREE.Vector3(rx, ly, -rz), new THREE.Vector3(rx, ly, rz), 0.048, 0.036, 14, 0.5, 0.75, linearGroup, emitters, 'linear');
  makeSegmentedRun(new THREE.Vector3(rx, ly, rz), new THREE.Vector3(-rx, ly, rz), 0.048, 0.036, 14, 0.75, 1.0, linearGroup, emitters, 'linear');

  // Full-height uniform linear LED light curtain grazing straight down EVERY slate wall from top to floor!
  const washH = height - 0.12;
  const washCenterY = washH / 2;
  addLinearWallWash(halfW * 2 - 0.02, washH, [0, washCenterY, -halfD + 0.02], [0, 0, 0], 0.68, 0.37, linearGroup, washMeshes, linearTex, 'linear');
  addLinearWallWash(halfW * 2 - 0.02, washH, [0, washCenterY, halfD - 0.02], [0, Math.PI, 0], 0.68, 0.87, linearGroup, washMeshes, linearTex, 'linear');
  addLinearWallWash(halfD * 2 - 0.02, washH, [-halfW + 0.02, washCenterY, 0], [0, Math.PI / 2, 0], 0.66, 0.12, linearGroup, washMeshes, linearTex, 'linear');
  addLinearWallWash(halfD * 2 - 0.02, washH, [halfW - 0.02, washCenterY, 0], [0, -Math.PI / 2, 0], 0.66, 0.62, linearGroup, washMeshes, linearTex, 'linear');

  // Even linear bounce on all 4 ceiling rims (NO point light blobs!)
  addLinearWallWash(halfW * 1.92, 1.05, [0, height - 0.015, -halfD + 0.5], [Math.PI / 2, 0, 0], 0.4, 0.37, linearGroup, washMeshes, linearTex, 'linear');
  addLinearWallWash(halfW * 1.92, 1.05, [0, height - 0.015, halfD - 0.5], [-Math.PI / 2, 0, 0], 0.4, 0.87, linearGroup, washMeshes, linearTex, 'linear');
  addLinearWallWash(halfD * 1.92, 1.05, [-halfW + 0.5, height - 0.015, 0], [Math.PI / 2, 0, Math.PI / 2], 0.36, 0.12, linearGroup, washMeshes, linearTex, 'linear');
  addLinearWallWash(halfD * 1.92, 1.05, [halfW - 0.5, height - 0.015, 0], [Math.PI / 2, 0, -Math.PI / 2], 0.36, 0.62, linearGroup, washMeshes, linearTex, 'linear');
  // Subtle even wide floor reflection tinted by the LED
  addLinearWallWash(halfW * 1.85, halfD * 1.85, [0, 0.025, 0], [-Math.PI / 2, 0, 0], 0.18, 0.5, linearGroup, washMeshes, radialTex, 'linear');

  // Gentle uniform wall tint for Panel & Lamp modes so walls remain cleanly lit with zero hotspots
  for (const [k, grp, op] of [
    ['panel', panelGroup, 0.28],
    ['lamp', lampGroup, 0.22],
  ] as const) {
    addLinearWallWash(halfW * 2 - 0.02, washH, [0, washCenterY, -halfD + 0.02], [0, 0, 0], op, 0.37, grp, washMeshes, linearTex, k);
    addLinearWallWash(halfW * 2 - 0.02, washH, [0, washCenterY, halfD - 0.02], [0, Math.PI, 0], op, 0.87, grp, washMeshes, linearTex, k);
    addLinearWallWash(halfD * 2 - 0.02, washH, [-halfW + 0.02, washCenterY, 0], [0, Math.PI / 2, 0], op * 0.96, 0.12, grp, washMeshes, linearTex, k);
    addLinearWallWash(halfD * 2 - 0.02, washH, [halfW - 0.02, washCenterY, 0], [0, -Math.PI / 2, 0], op * 0.96, 0.62, grp, washMeshes, linearTex, k);
    addLinearWallWash(halfW * 1.85, halfD * 1.85, [0, 0.025, 0], [-Math.PI / 2, 0, 0], op * 0.62, 0.5, grp, washMeshes, radialTex, k);
  }
}

// ==================== 1. FULL 360° DARK LIVING ROOM (NO WINDOWS) ====================
function buildCeilingScene(art: ArtPack): SceneRig {
  const group = new THREE.Group();
  const fixtureGroups = createFixtureGroups(group);
  const emitters: EmitterSegment[] = [];
  const lights: SceneRig['lights'] = [];
  const washMeshes: SceneRig['washMeshes'] = [];

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x323946, roughness: 0.96, metalness: 0.0 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x363d4a, roughness: 0.95, metalness: 0.0 });
  const recessMat = new THREE.MeshStandardMaterial({ color: 0x1c212b, roughness: 0.96, metalness: 0.0 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e232e, roughness: 0.82 });
  const floorMat = new THREE.MeshStandardMaterial({ map: art.woodTex, roughness: 0.78, metalness: 0.0 });

  addRoomShell(group, 4.1, 4.1, 3.2, wallMat, floorMat, recessMat, trimMat);
  addFullCeilingCove(group, fixtureGroups.linear, fixtureGroups.panel, fixtureGroups.lamp, 4.1, 4.1, 3.2, ceilingMat, emitters, washMeshes, art.linearWashTex, art.radialWashTex);

  // Recessed LED ceiling panels (2x2 architectural layout)
  const panelY = 3.2 - 0.292;
  addCeilingPanels(
    fixtureGroups.panel,
    [
      [-1.55, panelY, -1.45, 1.35, 0.85],
      [1.55, panelY, -1.45, 1.35, 0.85],
      [-1.55, panelY, 1.45, 1.35, 0.85],
      [1.55, panelY, 1.45, 1.35, 0.85],
    ],
    emitters,
    washMeshes,
    art.radialWashTex
  );

  // Modern architectural pendant lamps above the coffee table & sofa zone
  const lampCeilingY = 3.2 - 0.29;
  addPendantLamps(
    fixtureGroups.lamp,
    [
      [-1.45, lampCeilingY, 0.25, 0.78, 0.145],
      [0, lampCeilingY, 0.25, 0.64, 0.175],
      [1.45, lampCeilingY, 0.25, 0.78, 0.145],
      [0, lampCeilingY, -1.65, 0.56, 0.14],
    ],
    emitters,
    washMeshes,
    art.radialWashTex
  );

  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.024, 3.0),
    new THREE.MeshStandardMaterial({ map: art.rugTex, roughness: 0.98 })
  );
  rug.position.set(0, 0.012, 0);
  group.add(rug);

  // North wall (-Z): Solid matte slate wall + framed abstract art (NO window)
  addFramedArt(group, art.livingArt, 1.65, 2.05, [0, 1.65, -4.04], 0);

  // South wall (+Z): Ultra-matte TV screen (NO glossy bulb reflection!) + floating credenza + uniform under-glow
  const tvFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.25, 1.32, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x0c0f15, roughness: 0.92, metalness: 0.02 })
  );
  tvFrame.position.set(0, 1.66, 4.04);
  group.add(tvFrame);

  const credenza = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.34, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x29303d, roughness: 0.82 })
  );
  credenza.position.set(0, 0.5, 3.84);
  group.add(credenza);

  makeSegmentedRun(new THREE.Vector3(-1.54, 0.32, 3.82), new THREE.Vector3(1.54, 0.32, 3.82), 0.032, 0.02, 14, 0.2, 0.8, fixtureGroups.linear, emitters, 'linear');
  addLinearWallWash(3.15, 0.34, [0, 0.16, 3.96], [0, Math.PI, 0], 0.55, 0.5, fixtureGroups.linear, washMeshes, art.linearWashTex, 'linear');

  // East wall (+X): Acoustic warm walnut wood slats + framed botanical print
  const slatMat = new THREE.MeshStandardMaterial({ color: 0x5e4532, roughness: 0.84 });
  for (let i = 0; i < 16; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.8, 0.06), slatMat);
    slat.position.set(4.06, 1.48, -1.6 + i * 0.14);
    group.add(slat);
  }
  addFramedArt(group, art.kitchenArt, 1.5, 1.12, [4.04, 1.62, 1.65], -Math.PI / 2);

  // West wall (-X): Framed spa art + low warm oak console
  addFramedArt(group, art.bathArt, 1.25, 1.62, [-4.04, 1.62, 0], Math.PI / 2);
  const consoleTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.72, 1.85),
    new THREE.MeshStandardMaterial({ color: 0x553e2d, roughness: 0.82 })
  );
  consoleTop.position.set(-3.84, 0.36, 0);
  group.add(consoleTop);

  // Central sofa facing South TV wall
  const sofa = new THREE.Group();
  const fabricMat = new THREE.MeshStandardMaterial({ color: 0x3a414f, roughness: 0.96 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0x6b5f52, roughness: 0.96 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.26, 0.98), fabricMat);
  base.position.set(0, 0.22, 0);
  sofa.add(base);
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.54, 0.22), fabricMat);
  backrest.position.set(0, 0.6, -0.38);
  sofa.add(backrest);
  for (const ax of [-1.24, 1.24]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, 0.98), fabricMat);
    arm.position.set(ax, 0.42, 0);
    sofa.add(arm);
  }
  for (const px of [-0.88, 0.88]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.11), pillowMat);
    p.position.set(px, 0.62, -0.2);
    sofa.add(p);
  }
  sofa.position.set(0, 0, -1.35);
  group.add(sofa);

  // Coffee table with sleek matte black legs
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1a1f28, roughness: 0.78 });
  const coffee = new THREE.Group();
  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 0.06, 0.76),
    new THREE.MeshStandardMaterial({ map: art.marbleTex, roughness: 0.66, metalness: 0.05 })
  );
  tableTop.position.y = 0.34;
  coffee.add(tableTop);
  for (const [lx, lz] of [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 8), legMat);
    leg.position.set(lx, 0.16, lz);
    coffee.add(leg);
  }
  coffee.position.set(0, 0, 0.25);
  group.add(coffee);

  addPottedPlant(group, [-3.3, 0, -3.25], 1.15);
  addPottedPlant(group, [3.3, 0, 3.25], 1.05);

  // Zero PointLights — illumination comes purely from uniform linear LED washes + diffuse HemisphereLight + top-down fill!
  return {
    group,
    fixtureGroups,
    emitters,
    lights,
    washMeshes,
    cameraPos: [0, 1.56, 2.85],
    target: [0, 1.48, 0],
    minDistance: 0.7,
    maxDistance: 3.35,
    minPolarAngle: 0.45,
    maxPolarAngle: 2.3,
    background: 0x0a0e18,
    baseHemi: 0.46,
    onHemi: 1.22,
    baseFill: 0.22,
    onFill: 0.56,
  };
}

// ==================== 2. FULL 360° DARK KITCHEN WITH ISLAND ====================
function buildKitchenScene(art: ArtPack): SceneRig {
  const group = new THREE.Group();
  const fixtureGroups = createFixtureGroups(group);
  const emitters: EmitterSegment[] = [];
  const lights: SceneRig['lights'] = [];
  const washMeshes: SceneRig['washMeshes'] = [];

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x323946, roughness: 0.96 });
  const cabMat = new THREE.MeshStandardMaterial({ color: 0x29303d, roughness: 0.84, metalness: 0.05 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x363d4a, roughness: 0.95 });
  const recessMat = new THREE.MeshStandardMaterial({ color: 0x1c212b, roughness: 0.96 });
  const marbleMat = new THREE.MeshStandardMaterial({ map: art.marbleTex, roughness: 0.64, metalness: 0.05 });
  const floorMat = new THREE.MeshStandardMaterial({ map: art.slateTex, roughness: 0.78 });
  const oakMat = new THREE.MeshStandardMaterial({ color: 0x624936, roughness: 0.82 });

  addRoomShell(group, 3.85, 3.75, 3.15, wallMat, floorMat, recessMat);
  addFullCeilingCove(group, fixtureGroups.linear, fixtureGroups.panel, fixtureGroups.lamp, 3.85, 3.75, 3.15, ceilingMat, emitters, washMeshes, art.linearWashTex, art.radialWashTex);

  const panelY = 3.15 - 0.292;
  addCeilingPanels(
    fixtureGroups.panel,
    [
      [-1.4, panelY, -1.9, 1.35, 0.78],
      [1.4, panelY, -1.9, 1.35, 0.78],
      [0, panelY, -0.35, 1.9, 0.76],
      [0, panelY, 1.75, 1.6, 0.78],
    ],
    emitters,
    washMeshes,
    art.radialWashTex
  );

  const lampCeilingY = 3.15 - 0.29;
  addPendantLamps(
    fixtureGroups.lamp,
    [
      [-0.95, lampCeilingY, -0.35, 0.98, 0.13],
      [0, lampCeilingY, -0.35, 0.98, 0.145],
      [0.95, lampCeilingY, -0.35, 0.98, 0.13],
      [0, lampCeilingY, -2.55, 0.54, 0.135],
    ],
    emitters,
    washMeshes,
    art.radialWashTex
  );

  const lower = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.86, 0.64), cabMat);
  lower.position.set(0, 0.43, -3.4);
  group.add(lower);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(5.26, 0.05, 0.68), marbleMat);
  counter.position.set(0, 0.885, -3.38);
  group.add(counter);

  const backsplash = new THREE.Mesh(new THREE.BoxGeometry(5.24, 0.7, 0.04), marbleMat);
  backsplash.position.set(0, 1.26, -3.7);
  group.add(backsplash);

  const chromeMat = new THREE.MeshStandardMaterial({ color: 0x9aa4b2, roughness: 0.3, metalness: 0.82 });
  const faucetPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.91, -3.56),
    new THREE.Vector3(0, 1.22, -3.56),
    new THREE.Vector3(0, 1.28, -3.47),
    new THREE.Vector3(0, 1.19, -3.39),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(faucetPath, 16, 0.016, 10, false), chromeMat));

  const upper = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.88, 0.38), cabMat);
  upper.position.set(0, 2.04, -3.52);
  group.add(upper);

  // Full-width even linear under-cabinet & toe-kick LED bars + smooth downward light sheet
  makeSegmentedRun(new THREE.Vector3(-2.54, 1.59, -3.52), new THREE.Vector3(2.54, 1.59, -3.52), 0.036, 0.022, 22, 0.0, 0.5, fixtureGroups.linear, emitters, 'linear');
  makeSegmentedRun(new THREE.Vector3(-2.54, 0.09, -3.14), new THREE.Vector3(2.54, 0.09, -3.14), 0.024, 0.016, 16, 0.0, 0.5, fixtureGroups.linear, emitters, 'linear');
  addLinearWallWash(5.2, 0.74, [0, 1.25, -3.66], [0, 0, 0], 0.82, 0.3, fixtureGroups.linear, washMeshes, art.linearWashTex, 'linear');

  // Central stone island + barstools + smooth downward LED strip
  const islandBody = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.88, 1.05), cabMat);
  islandBody.position.set(0, 0.44, -0.35);
  group.add(islandBody);
  const islandTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, 1.2), marbleMat);
  islandTop.position.set(0, 0.91, -0.35);
  group.add(islandTop);
  makeSegmentedRun(new THREE.Vector3(-1.3, 0.87, 0.24), new THREE.Vector3(1.3, 0.87, 0.24), 0.03, 0.02, 12, 0.3, 0.7, fixtureGroups.linear, emitters, 'linear');
  addLinearWallWash(2.6, 0.78, [0, 0.46, 0.2], [0, 0, 0], 0.6, 0.5, fixtureGroups.linear, washMeshes, art.linearWashTex, 'linear');

  const stoolLegMat = new THREE.MeshStandardMaterial({ color: 0x1a1f28, roughness: 0.74 });
  for (const sx of [-0.62, 0.62]) {
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 18), oakMat);
    seat.position.set(sx, 0.66, 0.42);
    group.add(seat);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.65, 10), stoolLegMat);
    pole.position.set(sx, 0.325, 0.42);
    group.add(pole);
  }

  // East wall (+X): Tall matte fridge/oven tower
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.64, 2.55, 3.2), cabMat);
  tower.position.set(3.52, 1.275, -0.5);
  group.add(tower);
  for (const oy of [0.95, 1.52]) {
    const ovenGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.48, 0.56),
      new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.75, metalness: 0.12 })
    );
    ovenGlass.position.set(3.19, oy, -0.5);
    group.add(ovenGlass);
  }

  // West wall (-X): Framed culinary still life + floating oak shelves
  addFramedArt(group, art.kitchenArt, 1.45, 1.08, [-3.82, 1.62, 0.85], Math.PI / 2);
  for (const sy of [1.48, 1.98]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 1.85), oakMat);
    shelf.position.set(-3.68, sy, -1.05);
    group.add(shelf);
  }

  // South wall (+Z): Warm dining door + framed art
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 2.3, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x4c3728, roughness: 0.82 })
  );
  door.position.set(1.55, 1.15, 3.7);
  group.add(door);
  addFramedArt(group, art.livingArt, 1.25, 1.58, [-1.2, 1.62, 3.72], Math.PI);

  addPottedPlant(group, [-3.2, 0, -2.9], 0.95);

  // Zero PointLights — illumination comes purely from uniform linear LED washes + diffuse HemisphereLight + top-down fill!
  return {
    group,
    fixtureGroups,
    emitters,
    lights,
    washMeshes,
    cameraPos: [0.35, 1.52, 2.75],
    target: [0, 1.38, -0.2],
    minDistance: 0.7,
    maxDistance: 3.15,
    minPolarAngle: 0.45,
    maxPolarAngle: 2.3,
    background: 0x0a0e18,
    baseHemi: 0.46,
    onHemi: 1.24,
    baseFill: 0.22,
    onFill: 0.58,
  };
}

// ==================== 3. FULL 360° DARK BATHROOM (CEILING COVE + TUB + SHOWER) ====================
function buildBathScene(art: ArtPack): SceneRig {
  const group = new THREE.Group();
  const fixtureGroups = createFixtureGroups(group);
  const emitters: EmitterSegment[] = [];
  const lights: SceneRig['lights'] = [];
  const washMeshes: SceneRig['washMeshes'] = [];

  const slateMat = new THREE.MeshStandardMaterial({ map: art.slateTex, roughness: 0.9, metalness: 0.0 });
  const floorMat = new THREE.MeshStandardMaterial({ map: art.marbleTex, roughness: 0.76, metalness: 0.0 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x363d4a, roughness: 0.95 });
  const recessMat = new THREE.MeshStandardMaterial({ color: 0x1c212b, roughness: 0.96 });

  addRoomShell(group, 3.45, 3.45, 3.15, slateMat, floorMat, recessMat);
  addFullCeilingCove(group, fixtureGroups.linear, fixtureGroups.panel, fixtureGroups.lamp, 3.45, 3.45, 3.15, ceilingMat, emitters, washMeshes, art.linearWashTex, art.radialWashTex);

  const panelY = 3.15 - 0.292;
  addCeilingPanels(
    fixtureGroups.panel,
    [
      [0, panelY, -1.75, 1.45, 0.8],
      [-1.35, panelY, 0.45, 1.1, 0.85],
      [1.35, panelY, 0.45, 1.1, 0.85],
    ],
    emitters,
    washMeshes,
    art.radialWashTex
  );

  const lampCeilingY = 3.15 - 0.29;
  addPendantLamps(
    fixtureGroups.lamp,
    [
      [-0.95, lampCeilingY, -2.55, 0.72, 0.125],
      [0.95, lampCeilingY, -2.55, 0.72, 0.125],
      [0, lampCeilingY, 0.2, 0.56, 0.17],
    ],
    emitters,
    washMeshes,
    art.radialWashTex
  );

  // North wall (-Z): Vanity + smooth downward under-vanity LED wash + backlit mirror
  const vanity = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.46, 0.56),
    new THREE.MeshStandardMaterial({ color: 0x29303d, roughness: 0.82 })
  );
  vanity.position.set(0, 0.68, -3.12);
  group.add(vanity);
  makeSegmentedRun(new THREE.Vector3(-1.04, 0.44, -3.12), new THREE.Vector3(1.04, 0.44, -3.12), 0.026, 0.018, 12, 0.3, 0.7, fixtureGroups.linear, emitters, 'linear');
  addLinearWallWash(2.15, 0.44, [0, 0.22, -3.38], [0, 0, 0], 0.66, 0.5, fixtureGroups.linear, washMeshes, art.linearWashTex, 'linear');

  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.18, 0.16, 22),
    new THREE.MeshStandardMaterial({ color: 0x9099a6, roughness: 0.55 })
  );
  basin.position.set(0, 0.99, -3.1);
  group.add(basin);

  const mirror = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 1.06, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x1c2a3a, roughness: 0.28, metalness: 0.55 })
  );
  mirror.position.set(0, 1.98, -3.34);
  group.add(mirror);
  makeSegmentedRun(new THREE.Vector3(-1.08, 2.52, -3.38), new THREE.Vector3(1.08, 2.52, -3.38), 0.04, 0.04, 12, 0.0, 0.25, fixtureGroups.linear, emitters, 'linear');
  makeSegmentedRun(new THREE.Vector3(1.08, 2.52, -3.38), new THREE.Vector3(1.08, 1.44, -3.38), 0.04, 0.04, 8, 0.25, 0.5, fixtureGroups.linear, emitters, 'linear');
  makeSegmentedRun(new THREE.Vector3(1.08, 1.44, -3.38), new THREE.Vector3(-1.08, 1.44, -3.38), 0.04, 0.04, 12, 0.5, 0.75, fixtureGroups.linear, emitters, 'linear');
  makeSegmentedRun(new THREE.Vector3(-1.08, 1.44, -3.38), new THREE.Vector3(-1.08, 2.52, -3.38), 0.04, 0.04, 8, 0.75, 1.0, fixtureGroups.linear, emitters, 'linear');
  addLinearWallWash(2.6, 0.55, [0, 2.75, -3.41], [0, 0, Math.PI], 0.55, 0.25, fixtureGroups.linear, washMeshes, art.linearWashTex, 'linear');
  addLinearWallWash(2.6, 0.55, [0, 1.2, -3.41], [0, 0, 0], 0.55, 0.75, fixtureGroups.linear, washMeshes, art.linearWashTex, 'linear');

  // West wall (-X): Freestanding soaking tub + framed spa art + plant
  const tub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.36, 0.62, 24),
    new THREE.MeshStandardMaterial({ color: 0x6c7582, roughness: 0.6 })
  );
  tub.scale.set(1.0, 1.0, 2.15);
  tub.position.set(-2.58, 0.31, -0.35);
  group.add(tub);
  addFramedArt(group, art.bathArt, 1.05, 1.38, [-3.41, 1.72, -0.35], Math.PI / 2);
  addPottedPlant(group, [-2.75, 0, -2.55], 0.92);

  // East wall (+X): Glass walk-in shower + rain showerhead + lit recessed niche + bench
  const glassPane = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 2.4, 1.9),
    new THREE.MeshStandardMaterial({
      color: 0xaad0e2,
      transparent: true,
      opacity: 0.2,
      roughness: 0.2,
      metalness: 0.25,
    })
  );
  glassPane.position.set(1.65, 1.2, -1.6);
  group.add(glassPane);

  const showerHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.03, 18),
    new THREE.MeshStandardMaterial({ color: 0x8993a0, roughness: 0.35, metalness: 0.75 })
  );
  showerHead.position.set(2.55, 2.52, -1.65);
  group.add(showerHead);

  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.45, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x5d4433, roughness: 0.82 })
  );
  bench.position.set(3.12, 0.225, -1.65);
  group.add(bench);

  makeSegmentedRun(new THREE.Vector3(3.38, 1.92, -1.2), new THREE.Vector3(3.38, 1.92, -2.1), 0.025, 0.02, 6, 0.3, 0.7, fixtureGroups.linear, emitters, 'linear');
  addLinearWallWash(0.92, 0.65, [3.4, 1.58, -1.65], [0, -Math.PI / 2, 0], 0.6, 0.5, fixtureGroups.linear, washMeshes, art.linearWashTex, 'linear');

  // South wall (+Z): Matte dark bathroom door + heated towel rack + folded linen towel
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 2.26, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x2a313e, roughness: 0.82 })
  );
  door.position.set(-0.95, 1.13, 3.4);
  group.add(door);

  const railMat = new THREE.MeshStandardMaterial({ color: 0x252c36, roughness: 0.5, metalness: 0.6 });
  for (const ry of [1.1, 1.44, 1.78]) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.62, 10), railMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(1.2, ry, 3.32);
    group.add(bar);
  }
  const towel = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.54, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x8c847a, roughness: 0.96 })
  );
  towel.position.set(1.2, 1.16, 3.29);
  group.add(towel);

  // Zero PointLights — illumination comes purely from uniform linear LED washes + diffuse HemisphereLight + top-down fill!
  return {
    group,
    fixtureGroups,
    emitters,
    lights,
    washMeshes,
    cameraPos: [0.25, 1.54, 2.5],
    target: [0, 1.48, 0],
    minDistance: 0.7,
    maxDistance: 2.95,
    minPolarAngle: 0.45,
    maxPolarAngle: 2.3,
    background: 0x0a0e18,
    baseHemi: 0.46,
    onHemi: 1.22,
    baseFill: 0.22,
    onFill: 0.56,
  };
}

// ==================== 4. FULL 360° HOUSE EXTERIOR (PITCH MIDNIGHT) ====================
function buildFacadeScene(art: ArtPack): SceneRig {
  const group = new THREE.Group();
  const fixtureGroups = createFixtureGroups(group);
  const emitters: EmitterSegment[] = [];
  const lights: SceneRig['lights'] = [];
  const washMeshes: SceneRig['washMeshes'] = [];

  const skyDome = new THREE.Mesh(
    new THREE.CylinderGeometry(30, 30, 20, 48, 1, true, 0, Math.PI * 2),
    new THREE.MeshBasicMaterial({ map: art.facadeSky, color: 0x1c283b, side: THREE.BackSide, fog: false })
  );
  skyDome.position.set(0, 6.5, 0);
  group.add(skyDome);

  const lawn = new THREE.Mesh(
    new THREE.PlaneGeometry(66, 66),
    new THREE.MeshStandardMaterial({ color: 0x142016, roughness: 0.96 })
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = -0.18;
  group.add(lawn);

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 0.2, 8.8),
    new THREE.MeshStandardMaterial({ map: art.woodTex, roughness: 0.82 })
  );
  deck.position.set(0, -0.08, 0);
  group.add(deck);

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x434b59, roughness: 0.92 });
  const houseBody = new THREE.Mesh(new THREE.BoxGeometry(8.4, 3.0, 5.2), concreteMat);
  houseBody.position.set(0, 1.5, 0);
  group.add(houseBody);

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x111a26,
    roughness: 0.65,
    metalness: 0.18,
  });
  for (const gz of [2.62, -2.62]) {
    const w1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 0.06), glassMat);
    w1.position.set(-1.6, 1.12, gz);
    group.add(w1);
    const w2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.65, 0.06), glassMat);
    w2.position.set(1.85, 1.45, gz);
    group.add(w2);
  }
  for (const gx of [4.22, -4.22]) {
    const ws = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 2.4), glassMat);
    ws.position.set(gx, 1.12, 0);
    group.add(ws);
  }

  const eave = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 0.28, 8.2),
    new THREE.MeshStandardMaterial({ color: 0x2a313e, roughness: 0.9 })
  );
  eave.position.set(0, 3.08, 0);
  group.add(eave);

  const soffitWood = new THREE.Mesh(
    new THREE.PlaneGeometry(11.2, 8.0),
    new THREE.MeshStandardMaterial({ map: art.woodTex, roughness: 0.82 })
  );
  soffitWood.rotation.x = Math.PI / 2;
  soffitWood.position.set(0, 2.935, 0);
  group.add(soffitWood);

  // Full 4-sided continuous soffit LED run around ENTIRE roofline
  const ex = 5.3;
  const ez = 3.7;
  makeSegmentedRun(new THREE.Vector3(-ex, 2.92, ez), new THREE.Vector3(ex, 2.92, ez), 0.06, 0.04, 18, 0.0, 0.28, fixtureGroups.linear, emitters, 'linear');
  makeSegmentedRun(new THREE.Vector3(ex, 2.92, ez), new THREE.Vector3(ex, 2.92, -ez), 0.06, 0.04, 14, 0.28, 0.5, fixtureGroups.linear, emitters, 'linear');
  makeSegmentedRun(new THREE.Vector3(ex, 2.92, -ez), new THREE.Vector3(-ex, 2.92, -ez), 0.06, 0.04, 18, 0.5, 0.78, fixtureGroups.linear, emitters, 'linear');
  makeSegmentedRun(new THREE.Vector3(-ex, 2.92, -ez), new THREE.Vector3(-ex, 2.92, ez), 0.06, 0.04, 14, 0.78, 1.0, fixtureGroups.linear, emitters, 'linear');

  makeSegmentedRun(new THREE.Vector3(-5.9, -0.02, 4.38), new THREE.Vector3(5.9, -0.02, 4.38), 0.03, 0.02, 16, 0.0, 0.5, fixtureGroups.linear, emitters, 'linear');
  makeSegmentedRun(new THREE.Vector3(-5.9, -0.02, -4.38), new THREE.Vector3(5.9, -0.02, -4.38), 0.03, 0.02, 16, 0.5, 1.0, fixtureGroups.linear, emitters, 'linear');

  // Smooth uniform downward linear facade light curtains on ALL 4 walls (zero bulb spots!)
  addLinearWallWash(8.46, 2.92, [0, 1.48, 2.66], [0, 0, 0], 0.74, 0.14, fixtureGroups.linear, washMeshes, art.linearWashTex, 'linear');
  addLinearWallWash(8.46, 2.92, [0, 1.48, -2.66], [0, Math.PI, 0], 0.74, 0.64, fixtureGroups.linear, washMeshes, art.linearWashTex, 'linear');
  addLinearWallWash(5.26, 2.92, [4.26, 1.48, 0], [0, Math.PI / 2, 0], 0.7, 0.39, fixtureGroups.linear, washMeshes, art.linearWashTex, 'linear');
  addLinearWallWash(5.26, 2.92, [-4.26, 1.48, 0], [0, -Math.PI / 2, 0], 0.7, 0.89, fixtureGroups.linear, washMeshes, art.linearWashTex, 'linear');

  // Exterior recessed soffit LED panels (all 4 sides)
  addCeilingPanels(
    fixtureGroups.panel,
    [
      [-3.1, 2.92, 3.35, 1.5, 0.65],
      [0, 2.92, 3.35, 1.5, 0.65],
      [3.1, 2.92, 3.35, 1.5, 0.65],
      [-2.2, 2.92, -3.35, 1.6, 0.65],
      [2.2, 2.92, -3.35, 1.6, 0.65],
      [4.95, 2.92, 0, 0.65, 1.8],
      [-4.95, 2.92, 0, 0.65, 1.8],
    ],
    emitters,
    washMeshes,
    art.radialWashTex
  );

  // Exterior modern porch soffit pendant globes (visible from 360°)
  addPendantLamps(
    fixtureGroups.lamp,
    [
      [-3.1, 2.935, 3.35, 0.38, 0.16],
      [0, 2.935, 3.35, 0.44, 0.18],
      [3.1, 2.935, 3.35, 0.38, 0.16],
      [-2.2, 2.935, -3.35, 0.38, 0.16],
      [2.2, 2.935, -3.35, 0.38, 0.16],
      [4.95, 2.935, 0, 0.4, 0.16],
      [-4.95, 2.935, 0, 0.4, 0.16],
    ],
    emitters,
    washMeshes,
    art.radialWashTex
  );

  // Subtle facade wash for Panel & Lamp modes so architecture stays cleanly illuminated
  for (const [k, grp, op] of [
    ['panel', fixtureGroups.panel, 0.34],
    ['lamp', fixtureGroups.lamp, 0.28],
  ] as const) {
    addLinearWallWash(8.46, 2.92, [0, 1.48, 2.66], [0, 0, 0], op, 0.14, grp, washMeshes, art.linearWashTex, k);
    addLinearWallWash(8.46, 2.92, [0, 1.48, -2.66], [0, Math.PI, 0], op, 0.64, grp, washMeshes, art.linearWashTex, k);
    addLinearWallWash(5.26, 2.92, [4.26, 1.48, 0], [0, Math.PI / 2, 0], op * 0.94, 0.39, grp, washMeshes, art.linearWashTex, k);
    addLinearWallWash(5.26, 2.92, [-4.26, 1.48, 0], [0, -Math.PI / 2, 0], op * 0.94, 0.89, grp, washMeshes, art.linearWashTex, k);
  }

  const bushMat = new THREE.MeshStandardMaterial({ color: 0x223d28, roughness: 0.92 });
  for (const [bx, bz] of [
    [-6.6, 3.2],
    [-6.8, -1.5],
    [6.6, 2.6],
    [6.8, -2.2],
    [-2.5, 5.1],
    [3.2, -5.0],
  ] as const) {
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), bushMat);
    bush.position.set(bx, 0.2, bz);
    bush.scale.set(1.2, 0.72, 1.1);
    group.add(bush);
  }

  return {
    group,
    fixtureGroups,
    emitters,
    lights,
    washMeshes,
    cameraPos: [-8.2, 2.8, 8.6],
    target: [0, 1.35, 0],
    minDistance: 4.5,
    maxDistance: 17.5,
    minPolarAngle: 0.35,
    maxPolarAngle: 1.54,
    background: 0x070a12,
    fog: [0x070a12, 0.016],
    baseHemi: 0.38,
    onHemi: 0.78,
    baseFill: 0.16,
    onFill: 0.36,
  };
}

// ==================== 5. FULL 360° MODERN DARK STAIRCASE (STEP-BY-STEP LED) ====================
function buildStairsScene(art: ArtPack): SceneRig {
  const group = new THREE.Group();
  const fixtureGroups = createFixtureGroups(group);
  const emitters: EmitterSegment[] = [];
  const lights: SceneRig['lights'] = [];
  const washMeshes: SceneRig['washMeshes'] = [];

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x323946, roughness: 0.96, metalness: 0.0 });
  const recessMat = new THREE.MeshStandardMaterial({ color: 0x1c212b, roughness: 0.96, metalness: 0.0 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e232e, roughness: 0.82 });
  const floorMat = new THREE.MeshStandardMaterial({ map: art.slateTex, roughness: 0.78 });
  const treadMat = new THREE.MeshStandardMaterial({ map: art.woodTex, roughness: 0.74 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x191e27, roughness: 0.56, metalness: 0.45 });

  const halfW = 3.5;
  const halfD = 4.5;
  const height = 4.3;
  addRoomShell(group, halfW, halfD, height, wallMat, floorMat, recessMat, trimMat);

  // Subtle decorative framed art on left stairwell wall & back upper landing
  addFramedArt(group, art.bathArt, 1.35, 1.75, [-3.44, 2.25, 0.2], Math.PI / 2);
  addFramedArt(group, art.livingArt, 1.45, 1.25, [0, 3.25, -4.44], 0);
  addPottedPlant(group, [-2.55, 0, 2.55], 1.15);

  // Upper landing platform at the top of the stairs
  const landingY = 2.28;
  const landing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 2.5), floorMat);
  landing.position.set(0, landingY - 0.08, -3.22);
  group.add(landing);

  // 10 wide floating walnut steps rising straight up from +Z toward -Z
  const stepCount = 10;
  const stepW = 2.25;
  const stepD = 0.42;
  const stepH = 0.075;
  const zStart = 2.2;
  const zStep = -0.44;
  const yStart = 0.22;
  const yStep = 0.22;

  // Dual steel stringers tucked cleanly underneath the floating treads
  const pBot = new THREE.Vector3(0, yStart - 0.14, zStart + 0.18);
  const pTop = new THREE.Vector3(0, yStart + (stepCount - 1) * yStep - 0.14, zStart + (stepCount - 1) * zStep - 0.18);
  const stringerLen = pBot.distanceTo(pTop);
  const stringerMid = pBot.clone().add(pTop).multiplyScalar(0.5);
  const stringerDir = pTop.clone().sub(pBot).normalize();
  const stringerQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), stringerDir);
  for (const sx of [-0.62, 0.62]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.1, stringerLen, 0.16), steelMat);
    beam.position.set(sx, stringerMid.y, stringerMid.z);
    beam.quaternion.copy(stringerQuat);
    group.add(beam);
  }

  for (let i = 0; i < stepCount; i++) {
    const y = yStart + i * yStep;
    const z = zStart + i * zStep;
    const u0 = i / stepCount;
    const u1 = (i + 1) / stepCount;
    const uMid = (u0 + u1) * 0.5;

    const tread = new THREE.Mesh(new THREE.BoxGeometry(stepW, stepH, stepD), treadMat);
    tread.position.set(0, y, z);
    group.add(tread);

    // Sleek recessed LED strip tucked under the front nosing of every step
    makeSegmentedRun(
      new THREE.Vector3(-stepW / 2 + 0.08, y - stepH / 2 - 0.01, z + stepD / 2 - 0.03),
      new THREE.Vector3(stepW / 2 - 0.08, y - stepH / 2 - 0.01, z + stepD / 2 - 0.03),
      0.028,
      0.02,
      8,
      u0,
      u1,
      fixtureGroups.linear,
      emitters,
      'linear'
    );

    // Soft downward linear riser wash (zero circular spotlight blobs)
    addLinearWallWash(
      stepW - 0.06,
      0.26,
      [0, y - 0.15, z + stepD / 2 - 0.05],
      [0, 0, 0],
      0.66,
      uMid,
      fixtureGroups.linear,
      washMeshes,
      art.linearWashTex,
      'linear'
    );
  }

  // Right-side wall-mounted dark steel handrail + matching LED strip ascending up the stairs
  const railStart = new THREE.Vector3(stepW / 2 + 0.22, yStart + 0.92, zStart + 0.24);
  const railEnd = new THREE.Vector3(stepW / 2 + 0.22, landingY + 0.92, -1.96);
  const railLen = railStart.distanceTo(railEnd);
  const railMid = railStart.clone().add(railEnd).multiplyScalar(0.5);
  const railDir = railEnd.clone().sub(railStart).normalize();
  const railQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), railDir);
  const railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, railLen, 12), steelMat);
  railBar.position.copy(railMid);
  railBar.quaternion.copy(railQuat);
  group.add(railBar);

  makeSegmentedRun(
    railStart.clone().add(new THREE.Vector3(0, -0.04, 0)),
    railEnd.clone().add(new THREE.Vector3(0, -0.04, 0)),
    0.026,
    0.018,
    20,
    0.0,
    1.0,
    fixtureGroups.linear,
    emitters,
    'linear'
  );

  // Left-side frameless glass balustrade along ascending steps
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xaad0e2,
    transparent: true,
    opacity: 0.18,
    roughness: 0.18,
    metalness: 0.22,
  });
  const glassStart = new THREE.Vector3(-stepW / 2 - 0.02, yStart + 0.56, zStart + 0.16);
  const glassEnd = new THREE.Vector3(-stepW / 2 - 0.02, landingY + 0.56, -1.98);
  const glassMid = glassStart.clone().add(glassEnd).multiplyScalar(0.5);
  const glassDir = glassEnd.clone().sub(glassStart).normalize();
  const glassLen = glassStart.distanceTo(glassEnd);
  const glassSlope = Math.atan2(glassDir.y, -glassDir.z);
  const glassPane = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.92, glassLen), glassMat);
  glassPane.position.copy(glassMid);
  glassPane.rotation.x = glassSlope;
  group.add(glassPane);

  // Gentle linear wall wash on side walls so stairwell architecture reads crisply in all modes
  for (const [k, grp, op] of [
    ['linear', fixtureGroups.linear, 0.36],
    ['panel', fixtureGroups.panel, 0.28],
    ['lamp', fixtureGroups.lamp, 0.24],
  ] as const) {
    addLinearWallWash(halfD * 2 - 0.1, height - 0.2, [-halfW + 0.04, height / 2, 0], [0, Math.PI / 2, 0], op, 0.4, grp, washMeshes, art.linearWashTex, k);
    addLinearWallWash(halfD * 2 - 0.1, height - 0.2, [halfW - 0.04, height / 2, 0], [0, -Math.PI / 2, 0], op, 0.6, grp, washMeshes, art.linearWashTex, k);
    addLinearWallWash(halfW * 2 - 0.1, height - 0.2, [0, height / 2, -halfD + 0.04], [0, 0, 0], op * 0.9, 0.85, grp, washMeshes, art.linearWashTex, k);
    addLinearWallWash(halfW * 2 - 0.1, height - 0.2, [0, height / 2, halfD - 0.04], [0, Math.PI, 0], op * 0.85, 0.15, grp, washMeshes, art.linearWashTex, k);
  }

  // Ceiling + recessed step guide LED panels
  addCeilingPanels(
    fixtureGroups.panel,
    [
      [0, height - 0.03, 1.4, 1.6, 0.72],
      [0, height - 0.03, -1.6, 1.6, 0.72],
      [stepW / 2 + 0.26, 0.68, 1.65, 0.08, 0.32],
      [stepW / 2 + 0.26, 1.32, 0.35, 0.08, 0.32],
      [stepW / 2 + 0.26, 1.98, -0.95, 0.08, 0.32],
    ],
    emitters,
    washMeshes,
    art.radialWashTex
  );

  // Cascading modern stairwell pendant globe lamps (staggered sculptural heights)
  addPendantLamps(
    fixtureGroups.lamp,
    [
      [-0.55, height - 0.02, 1.25, 1.55, 0.16],
      [0.45, height - 0.02, 0.2, 1.15, 0.18],
      [-0.35, height - 0.02, -0.95, 0.82, 0.165],
      [0.5, height - 0.02, -2.15, 0.56, 0.15],
    ],
    emitters,
    washMeshes,
    art.radialWashTex
  );

  return {
    group,
    fixtureGroups,
    emitters,
    lights,
    washMeshes,
    cameraPos: [0.65, 1.52, 3.85],
    target: [0, 1.38, -0.25],
    minDistance: 0.9,
    maxDistance: 4.35,
    minPolarAngle: 0.4,
    maxPolarAngle: 2.15,
    background: 0x0a0e18,
    baseHemi: 0.46,
    onHemi: 1.22,
    baseFill: 0.22,
    onFill: 0.56,
  };
}

export function LedStudio3D({
  scene: sceneMode,
  isOn,
  brightness,
  color,
  rgbAccent,
  effect,
  ledType,
  hasVisibleDrop,
  onHintInteract,
  zoomCommand,
}: LedStudio3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const defaultCamRef = useRef<{ pos: [number, number, number]; target: [number, number, number] }>({
    pos: [0, 1.56, 2.85],
    target: [0, 1.48, 0],
  });
  const [contextLost, setContextLost] = useState(false);

  const paramsRef = useRef({
    isOn,
    brightness,
    color,
    rgbAccent,
    effect,
    ledType,
    hasVisibleDrop,
  });

  useEffect(() => {
    paramsRef.current = {
      isOn,
      brightness,
      color,
      rgbAccent,
      effect,
      ledType,
      hasVisibleDrop,
    };
  }, [isOn, brightness, color, rgbAccent, effect, ledType, hasVisibleDrop]);

  useEffect(() => {
    if (!zoomCommand || !cameraRef.current || !controlsRef.current) return;
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (zoomCommand.action === 'reset') {
      cam.position.set(...defaultCamRef.current.pos);
      ctrl.target.set(...defaultCamRef.current.target);
      ctrl.update();
      return;
    }
    const offset = cam.position.clone().sub(ctrl.target);
    const scale = zoomCommand.action === 'in' ? 0.8 : 1.24;
    const nextLen = THREE.MathUtils.clamp(offset.length() * scale, ctrl.minDistance, ctrl.maxDistance);
    offset.setLength(nextLen);
    cam.position.copy(ctrl.target).add(offset);
    ctrl.update();
  }, [zoomCommand]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoft = detectSoftwareGl();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoft,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.setPixelRatio(isSoft ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoft;
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 400);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleRestored);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.22; // Balanced ambient reflections without washing matte walls

    const hemi = new THREE.HemisphereLight(0x6e82a3, 0x1e2430, 0.45);
    scene.add(hemi);

    // Flat parallel top-down bounce fill (zero radial falloff, zero circular hotspots!)
    const softFill = new THREE.DirectionalLight(0xdce6f5, 0.22);
    softFill.position.set(0.5, 9.0, 1.4);
    scene.add(softFill);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const loader = new THREE.TextureLoader();
    const loadedTextures: THREE.Texture[] = [];
    const loadTex = (url: string, crop?: [number, number, number, number]) => {
      const tex = loader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      if (crop) {
        tex.repeat.set(crop[0], crop[1]);
        tex.offset.set(crop[2], crop[3]);
      }
      loadedTextures.push(tex);
      return tex;
    };

    const art: ArtPack = {
      livingArt: loadTex(ART_PATHS.livingArt, [0.74, 0.72, 0.13, 0.14]),
      bathArt: loadTex(ART_PATHS.bathArt, [0.74, 0.72, 0.13, 0.14]),
      kitchenArt: loadTex(ART_PATHS.kitchenArt),
      facadeSky: loadTex(ART_PATHS.facadeSky),
      woodTex: makeWoodTexture(),
      slateTex: makeSlateTexture(),
      marbleTex: makeMarbleTexture(),
      rugTex: makeRugTexture(),
      linearWashTex: makeLinearWashTexture(),
      radialWashTex: makeSoftRadialTexture(),
    };
    art.woodTex.anisotropy = maxAniso;
    art.slateTex.anisotropy = maxAniso;
    art.marbleTex.anisotropy = maxAniso;
    art.rugTex.anisotropy = maxAniso;

    const buildByMode = (mode: StudioSceneId): SceneRig => {
      if (mode === 'kitchen') return buildKitchenScene(art);
      if (mode === 'bath') return buildBathScene(art);
      if (mode === 'facade') return buildFacadeScene(art);
      if (mode === 'stairs') return buildStairsScene(art);
      return buildCeilingScene(art);
    };

    const rig = buildByMode(sceneMode);
    scene.background = new THREE.Color(rig.background);
    if (rig.fog) {
      scene.fog = new THREE.FogExp2(rig.fog[0], rig.fog[1]);
    }
    scene.add(rig.group);

    const camera = new THREE.PerspectiveCamera(
      56,
      (container.clientWidth || 640) / Math.max(1, container.clientHeight || 400),
      0.1,
      90
    );
    camera.position.set(...rig.cameraPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...rig.target);
    controls.enableDamping = !isSoft;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = rig.minDistance;
    controls.maxDistance = rig.maxDistance;
    controls.minPolarAngle = rig.minPolarAngle;
    controls.maxPolarAngle = rig.maxPolarAngle;
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    controls.update();

    cameraRef.current = camera;
    controlsRef.current = controls;
    defaultCamRef.current = { pos: [...rig.cameraPos], target: [...rig.target] };

    const handleControlStart = () => {
      onHintInteract?.();
    };
    controls.addEventListener('start', handleControlStart);

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const tmpColor = new THREE.Color();
    const whiteColor = new THREE.Color(0xffffff);
    const coolSkyColor = new THREE.Color(0x6e82a3);
    const baseGroundColor = new THREE.Color(0x1e2430);

    const gl = renderer.getContext() as WebGL2RenderingContext;
    const isWebGL2 =
      typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let disposed = false;
    let rafId = 0;
    let pollTimer = 0;
    const startTime = performance.now();

    const renderFrame = (now: number) => {
      const p = paramsRef.current;
      const t = prefersReduced ? 0 : (now - startTime) * 0.001;
      const level = p.isOn ? p.brightness / 100 : 0;
      const rainbow = isRainbowMode(p.color, p.rgbAccent);
      const hex = resolveActiveHex(p.color, p.rgbAccent);
      const breatheMul =
        p.isOn && p.effect === 'breathe' ? 0.72 + 0.28 * Math.sin(t * 2.1) : 1.0;

      if (p.isOn) {
        if (rainbow) {
          tmpColor.setHSL((t * 0.14) % 1, 0.75, 0.62);
        } else {
          tmpColor.set(hex);
        }
        hemi.color.copy(coolSkyColor).lerp(tmpColor, 0.78);
        hemi.groundColor.copy(baseGroundColor).lerp(tmpColor, 0.42);
        hemi.intensity = rig.baseHemi + (rig.onHemi - rig.baseHemi) * level * breatheMul;

        softFill.color.copy(whiteColor).lerp(tmpColor, 0.65);
        softFill.intensity = rig.baseFill + (rig.onFill - rig.baseFill) * level * breatheMul;
        scene.environmentIntensity = 0.14 + level * 0.1;
      } else {
        hemi.color.copy(coolSkyColor);
        hemi.groundColor.copy(baseGroundColor);
        hemi.intensity = rig.baseHemi;
        softFill.color.copy(whiteColor);
        softFill.intensity = rig.baseFill;
        scene.environmentIntensity = 0.14;
      }

      // Progressive forward-growth cycle (~4.4s): ignite at start -> grow solidly to end -> hold ON -> soft reset
      const chaseCycle = (t % 4.4) / 4.4;
      const rawFill = Math.min(1, chaseCycle / 0.52);
      const chaseFill = rawFill * rawFill * (3 - 2 * rawFill); // smoothstep 0..1
      const chaseMasterFade = chaseCycle > 0.86 ? Math.max(0, 1 - (chaseCycle - 0.86) / 0.14) : 1.0;

      if (p.isOn && p.effect === 'chase') {
        const roomFactor = 0.25 + 0.75 * chaseFill * chaseMasterFade;
        hemi.intensity = rig.baseHemi + (rig.onHemi - rig.baseHemi) * level * roomFactor;
        softFill.intensity = rig.baseFill + (rig.onFill - rig.baseFill) * level * roomFactor;
      }

      const activeKind: FixtureKind =
        p.ledType === 'panel' ? 'panel' : p.ledType === 'lamp' ? 'lamp' : 'linear';
      const isNeon = p.ledType === 'neon';
      rig.fixtureGroups.linear.visible = activeKind === 'linear';
      rig.fixtureGroups.panel.visible = activeKind === 'panel';
      rig.fixtureGroups.lamp.visible = activeKind === 'lamp';

      for (let i = 0; i < rig.emitters.length; i++) {
        const seg = rig.emitters[i];
        const segKind = seg.kind ?? 'linear';
        if (segKind !== activeKind) continue;

        if (segKind === 'linear') {
          if (isNeon) {
            seg.mesh.scale.set(1, 2.3, 2.3);
          } else {
            seg.mesh.scale.set(1, 1, 1);
          }
        }

        if (!p.isOn) {
          seg.mesh.material.color.setHex(0x1e2430);
          seg.mesh.material.emissive.setHex(0x000000);
          seg.mesh.material.emissiveIntensity = 0;
          continue;
        }
        if (rainbow) {
          tmpColor.setHSL((seg.u + t * 0.14) % 1, 0.92, 0.6);
        } else {
          tmpColor.set(hex);
        }
        let fxMul = 1.0;
        let tipBoost = 0;
        if (p.effect === 'wave') {
          fxMul = 0.68 + 0.32 * Math.sin(t * 3.0 - seg.phaseOffset);
        } else if (p.effect === 'chase') {
          const lit = Math.max(0, Math.min(1, (chaseFill - seg.u) * 14 + 0.4));
          const tipDist = Math.abs(chaseFill - seg.u);
          tipBoost = chaseCycle < 0.55 && tipDist < 0.08 ? (1 - tipDist / 0.08) * 0.6 : 0;
          fxMul = (0.04 + lit * 0.96 + tipBoost) * chaseMasterFade;
        }
        const dropMul = p.hasVisibleDrop ? Math.max(0.28, 1 - seg.u * 0.68) : 1.0;
        const smdGap = p.ledType === 'strip' && i % 2 === 1 ? 0.8 : 1.0;
        const power = level * breatheMul * fxMul * dropMul * smdGap;

        seg.mesh.material.color.copy(tmpColor).lerp(whiteColor, Math.min(0.92, 0.42 * power + tipBoost * 0.45));
        seg.mesh.material.emissive.copy(tmpColor);
        seg.mesh.material.emissiveIntensity = power * (isNeon ? 3.4 : 3.0);
      }

      for (let i = 0; i < rig.washMeshes.length; i++) {
        const wm = rig.washMeshes[i];
        const wmKind = wm.kind ?? 'linear';
        if (wmKind !== activeKind) continue;

        if (!p.isOn) {
          wm.mesh.material.opacity = 0;
          continue;
        }
        if (rainbow) {
          tmpColor.setHSL((wm.u + t * 0.14) % 1, 0.88, 0.6);
        } else {
          tmpColor.set(hex);
        }
        let fxWash = 1.0;
        if (p.effect === 'wave') {
          fxWash = 0.82 + 0.18 * Math.sin(t * 2.6 - wm.u * Math.PI * 2);
        } else if (p.effect === 'chase') {
          const lit = Math.max(0, Math.min(1, (chaseFill - wm.u) * 8 + 0.35));
          fxWash = lit * chaseMasterFade;
        }
        wm.mesh.material.color.copy(tmpColor);
        const neonBoost = isNeon && wmKind === 'linear' ? 1.18 : 1.0;
        wm.mesh.material.opacity = Math.min(1, wm.baseOpacity * neonBoost * level * breatheMul * fxWash);
      }

      for (let i = 0; i < rig.lights.length; i++) {
        const entry = rig.lights[i];
        if (!p.isOn) {
          entry.light.intensity = 0;
          continue;
        }
        if (rainbow) {
          tmpColor.setHSL((entry.u + t * 0.14) % 1, 0.85, 0.62);
        } else {
          tmpColor.set(hex);
        }
        entry.light.color.copy(tmpColor);
        entry.light.intensity = entry.baseIntensity * level * breatheMul;
      }

      if (!isSoft) controls.update();
      renderer.render(scene, camera);
    };

    const scheduleAfterDraw = () => {
      if (disposed) return;
      if (isWebGL2 && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.SIGNALED || status === gl.CONDITION_SATISFIED) {
            if (sync) gl.deleteSync(sync);
            pollTimer = window.setTimeout(() => {
              if (!disposed) tick(performance.now());
            }, 80);
          } else {
            pollTimer = window.setTimeout(poll, 16);
          }
        };
        pollTimer = window.setTimeout(poll, 16);
      } else {
        pollTimer = window.setTimeout(() => {
          if (!disposed) tick(performance.now());
        }, 80);
      }
    };

    const tick = (now: number) => {
      if (disposed) return;
      renderFrame(now);
      if (isSoft) {
        scheduleAfterDraw();
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick(performance.now());

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(pollTimer);
      ro.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });

      loadedTextures.forEach((t) => t.dispose());
      art.woodTex.dispose();
      art.slateTex.dispose();
      art.marbleTex.dispose();
      art.rugTex.dispose();
      art.linearWashTex.dispose();
      art.radialWashTex.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [sceneMode, onHintInteract]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0a0e18]">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      {contextLost && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0a0e18]/90 text-sm text-slate-300">
          WebGL paused
        </div>
      )}
    </div>
  );
}
