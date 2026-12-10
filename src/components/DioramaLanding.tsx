import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  FileJson,
  FileText,
  Footprints,
  Pause,
  RotateCcw,
  Shirt,
  User,
  Volume2,
  X,
} from 'lucide-react';
import {
  AVATAR_ACCESSORIES,
  AVATAR_HATS,
  AVATAR_OUTFITS,
  GROUP_META,
  LANDMARKS,
  VOICE_INTRO_TEXT,
} from '../data/guishanData';
import type {
  AvatarAccessoryId,
  AvatarConfig,
  AvatarHatId,
  AvatarOutfitId,
  GroupId,
  GroupState,
  LandmarkId,
} from '../types/project';
import { exportGroupsA4Html, exportGroupsJson } from '../utils/exportHelpers';
import { SvgHorizonBackdrop } from './SvgHorizonBackdrop';

interface DioramaLandingProps {
  groups: Record<GroupId, GroupState>;
  activeGroupId: GroupId;
  explorerName: string;
  avatarConfig: AvatarConfig;
  onUpdateExplorerName: (name: string) => void;
  onUpdateAvatar: (config: AvatarConfig) => void;
  onSelectGroup: (groupId: GroupId) => void;
  onGoToOutpost: () => void;
  onQuickEnterMap: (landmark?: LandmarkId) => void;
}

const SUB_ISLAND_META: {
  id: LandmarkId;
  shortLabel: string;
  label: string;
  desc: string;
  pos: [number, number, number];
  color: number;
}[] = [
  {
    id: 'school',
    shortLabel: '學校',
    label: '龜山學校',
    desc: '龜尾潭畔知識殿堂 · 可愛雙翼防風教室',
    pos: [-8.6, 0, -5.8],
    color: 0x2e8bc0, // 海水藍 Seawater Blue
  },
  {
    id: 'temple',
    shortLabel: '軍事要地',
    label: '軍事要地・拱蘭宮',
    desc: '海防碉堡與漁村廟埕 · 跨時空記憶基地',
    pos: [-8.6, 0, 5.8],
    color: 0x52b788, // 草綠色 Grass Green
  },
  {
    id: 'lighthouse',
    shortLabel: '燈塔',
    label: '沙洲燈塔',
    desc: '神龜擺尾礫石沙洲 · 粉色系彩虹航標',
    pos: [8.6, 0, -5.8],
    color: 0x52b788, // 草綠色 Grass Green
  },
  {
    id: 'stonehouse',
    shortLabel: '涼亭',
    label: '海景涼亭・石屋聚落',
    desc: '六角觀海涼亭與安山岩小屋 · 微氣候廊道',
    pos: [8.6, 0, 5.8],
    color: 0x2e8bc0, // 海水藍 Seawater Blue
  },
];

// Reusable math scratchpad (Zero GC in render loop)
const _tmpVec = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function applyVerticalGradient(
  geo: THREE.BufferGeometry,
  bottomHex: number,
  topHex: number
): THREE.BufferGeometry {
  geo.computeBoundingBox();
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const minY = geo.boundingBox?.min.y ?? -0.5;
  const maxY = geo.boundingBox?.max.y ?? 0.5;
  const span = maxY - minY || 1;
  const colors = new Float32Array(pos.count * 3);
  const cBot = new THREE.Color(bottomHex);
  const cTop = new THREE.Color(topHex);
  const cTmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = Math.max(0, Math.min(1, (pos.getY(i) - minY) / span));
    cTmp.copy(cBot).lerp(cTop, t);
    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

function buildHexPrism(radius: number, height: number, color: number, roughness = 0.78) {
  const geo = new THREE.CylinderGeometry(radius, radius * 1.04, height, 6);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.04,
    flatShading: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildGradientHexPrism(
  radius: number,
  height: number,
  bottomHex: number,
  topHex: number,
  roughness = 0.74
) {
  const geo = applyVerticalGradient(
    new THREE.CylinderGeometry(radius, radius * 1.04, height, 6),
    bottomHex,
    topHex
  );
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness,
    metalness: 0.04,
    flatShading: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildCuteTree(scale = 1, variant = 0): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08 * scale, 0.13 * scale, 0.52 * scale, 6),
    new THREE.MeshStandardMaterial({ color: 0x8d6346, roughness: 0.9 })
  );
  trunk.position.y = 0.26 * scale;
  trunk.castShadow = true;

  const foliageColors = [0x2a9d8f, 0x52b788, 0x74c69d];
  const baseColor = foliageColors[variant % foliageColors.length];
  const topColor = foliageColors[(variant + 1) % foliageColors.length];

  if (variant % 2 === 0) {
    // Tiered playful pine toy tree (4 parts)
    const crown1 = new THREE.Mesh(
      new THREE.ConeGeometry(0.46 * scale, 0.7 * scale, 7),
      new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.65, flatShading: true })
    );
    crown1.position.y = 0.72 * scale;
    crown1.castShadow = true;

    const crown2 = new THREE.Mesh(
      new THREE.ConeGeometry(0.32 * scale, 0.54 * scale, 7),
      new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.62, flatShading: true })
    );
    crown2.position.y = 1.12 * scale;
    crown2.castShadow = true;

    const blossom = new THREE.Mesh(
      new THREE.SphereGeometry(0.08 * scale, 6, 6),
      new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.5 })
    );
    blossom.position.set(0.18 * scale, 0.78 * scale, 0.22 * scale);
    tree.add(trunk, crown1, crown2, blossom);
  } else {
    // Rounded fluffy clay-toy broadleaf tree (4 parts)
    const puff1 = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.36 * scale, 1),
      new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.68, flatShading: true })
    );
    puff1.position.y = 0.72 * scale;
    puff1.castShadow = true;

    const puff2 = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.24 * scale, 1),
      new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.65, flatShading: true })
    );
    puff2.position.set(0.16 * scale, 0.92 * scale, 0.08 * scale);
    puff2.castShadow = true;

    const puff3 = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.2 * scale, 1),
      new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.65, flatShading: true })
    );
    puff3.position.set(-0.16 * scale, 0.85 * scale, -0.06 * scale);
    tree.add(trunk, puff1, puff2, puff3);
  }
  return tree;
}

function buildCuteHouse(wallColor = 0xfffaf2, roofColor = 0xf4a261, scale = 1): THREE.Group {
  const house = new THREE.Group();
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(0.94 * scale, 0.1 * scale, 0.78 * scale),
    new THREE.MeshStandardMaterial({ color: 0x4a5568, roughness: 0.85 })
  );
  plinth.position.y = 0.05 * scale;
  plinth.receiveShadow = true;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.84 * scale, 0.54 * scale, 0.68 * scale),
    new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.72 })
  );
  body.position.y = 0.37 * scale;
  body.castShadow = true;
  body.receiveShadow = true;

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(0.68 * scale, 0.44 * scale, 4),
    new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.55, flatShading: true })
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.86 * scale;
  roof.castShadow = true;

  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.12 * scale, 0.24 * scale, 0.12 * scale),
    new THREE.MeshStandardMaterial({ color: 0xe76f51, roughness: 0.7 })
  );
  chimney.position.set(0.2 * scale, 0.92 * scale, -0.14 * scale);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.18 * scale, 0.3 * scale, 0.05 * scale),
    new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.75 })
  );
  door.position.set(0, 0.25 * scale, 0.35 * scale);

  const windowMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.18 * scale, 0.16 * scale, 0.05 * scale),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf4a261,
      emissiveIntensity: 0.28,
      roughness: 0.25,
    })
  );
  windowMesh.position.set(0.24 * scale, 0.42 * scale, 0.35 * scale);

  house.add(plinth, body, roof, chimney, door, windowMesh);
  return house;
}

function buildSailboat(hullColor: number, sailColor: number): THREE.Group {
  const boat = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.24, 0.44),
    new THREE.MeshStandardMaterial({ color: hullColor, roughness: 0.68 })
  );
  hull.position.y = 0.06;
  hull.castShadow = true;

  const bow = new THREE.Mesh(
    new THREE.ConeGeometry(0.25, 0.44, 4),
    new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.65 })
  );
  bow.rotation.z = -Math.PI / 2;
  bow.rotation.x = Math.PI / 4;
  bow.position.set(0.62, 0.08, 0);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.18, 0.28),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 })
  );
  cabin.position.set(-0.18, 0.24, 0);

  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.032, 1.25, 6),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
  );
  mast.position.set(0.08, 0.68, 0);

  const sail = new THREE.Mesh(
    new THREE.ConeGeometry(0.46, 0.98, 3),
    new THREE.MeshStandardMaterial({ color: sailColor, roughness: 0.42, flatShading: true })
  );
  sail.position.set(-0.06, 0.76, 0);
  sail.scale.set(0.26, 1, 1);
  sail.castShadow = true;

  const pennant = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.09, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xe76f51, roughness: 0.5 })
  );
  pennant.position.set(0.18, 1.28, 0);

  boat.add(hull, bow, cabin, mast, sail, pennant);
  return boat;
}

function buildDolphin(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.12, 0.46, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.3, metalness: 0.12 })
  );
  body.rotation.z = Math.PI / 2;
  const belly = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.09, 0.34, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.4 })
  );
  belly.rotation.z = Math.PI / 2;
  belly.position.set(0.02, -0.04, 0);
  const fin = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.22, 4),
    new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.38 })
  );
  fin.position.set(0, 0.15, 0);
  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.04, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.38 })
  );
  tail.position.set(-0.36, 0, 0);
  g.add(body, belly, fin, tail);
  return g;
}

function buildRainbowLighthouse(
  scale = 1,
  withBeacon = false
): { group: THREE.Group; beacon: THREE.PointLight | null } {
  const group = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56 * scale, 0.68 * scale, 0.36 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
  );
  base.position.y = 0.18 * scale;
  base.castShadow = true;
  group.add(base);

  // Six stacked pink-toned pastel rainbow stripes (粉色系彩虹色)
  const rainbowColors = [0xff5d8f, 0xff85a1, 0xffb3c6, 0xffd6e0, 0xe0aaff, 0xb8c0ff];
  const segH = 0.31 * scale;
  rainbowColors.forEach((col, idx) => {
    const rBot = (0.44 - idx * 0.025) * scale;
    const rTop = (0.44 - (idx + 1) * 0.025) * scale;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, segH, 8),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
    );
    seg.position.y = 0.36 * scale + (idx + 0.5) * segH;
    seg.castShadow = true;
    group.add(seg);
  });

  const topY = 0.36 * scale + rainbowColors.length * segH;

  const gallery = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36 * scale, 0.32 * scale, 0.09 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 })
  );
  gallery.position.y = topY + 0.04 * scale;
  group.add(gallery);

  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26 * scale, 0.26 * scale, 0.32 * scale, 8),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf4a261,
      emissiveIntensity: 0.95,
      roughness: 0.2,
    })
  );
  lantern.position.y = topY + 0.24 * scale;
  group.add(lantern);

  const dome = new THREE.Mesh(
    new THREE.ConeGeometry(0.34 * scale, 0.32 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.4 })
  );
  dome.position.y = topY + 0.54 * scale;
  group.add(dome);

  let beacon: THREE.PointLight | null = null;
  if (withBeacon) {
    beacon = new THREE.PointLight(0xf4a261, 1.9, 9);
    beacon.position.y = topY + 0.26 * scale;
    group.add(beacon);
  }

  return { group, beacon };
}

function buildCuteCloud(scale = 1): THREE.Group {
  const cloud = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    flatShading: true,
  });
  const puffs: [number, number, number, number][] = [
    [0, 0.1, 0, 0.78],
    [-0.68, -0.04, 0.08, 0.56],
    [0.66, -0.05, -0.06, 0.58],
    [-0.32, 0.26, -0.14, 0.52],
    [0.34, 0.22, 0.16, 0.48],
  ];
  puffs.forEach(([x, y, z, r]) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), mat);
    m.position.set(x * scale, y * scale, z * scale);
    cloud.add(m);
  });
  return cloud;
}

interface BirdRig {
  root: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  angle: number;
  radius: number;
  speed: number;
  baseY: number;
  phase: number;
}

function buildSkyBird(colorHex = 0xffffff): {
  root: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
} {
  const root = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.05, 0.16, 4, 6),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.5 })
  );
  body.rotation.x = Math.PI / 2;
  root.add(body);

  const wingGeo = new THREE.BoxGeometry(0.32, 0.025, 0.12);
  const wingMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 });

  const leftWing = new THREE.Group();
  const leftMesh = new THREE.Mesh(wingGeo, wingMat);
  leftMesh.position.x = -0.16;
  leftWing.add(leftMesh);

  const rightWing = new THREE.Group();
  const rightMesh = new THREE.Mesh(wingGeo, wingMat);
  rightMesh.position.x = 0.16;
  rightWing.add(rightMesh);

  root.add(leftWing, rightWing);
  return { root, leftWing, rightWing };
}

function buildConnectedCForestIsland(): THREE.Group {
  const cIsland = new THREE.Group();
  const greenShades = [0x2d8a4e, 0x3ba55d, 0x52b788, 0x1f6f43];
  const landMat = new THREE.MeshStandardMaterial({
    color: 0x3ba55d,
    roughness: 0.82,
    flatShading: true,
  });
  const sandMat = new THREE.MeshStandardMaterial({
    color: 0xf6e3ba,
    roughness: 0.88,
    flatShading: true,
  });

  // Continuous C-shaped arc wrapping back, left, and front (~280 deg), open toward +X sea
  const segments = 32;
  const startAng = 0.62;
  const endAng = Math.PI * 2 - 0.78;
  const radius = 20.5;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const ang = startAng + (endAng - startAng) * t;
    const radialWobble = Math.sin(t * Math.PI * 5) * 0.65;
    const r = radius + radialWobble;
    const cx = Math.cos(ang) * r;
    const cz = Math.sin(ang) * r;

    // Connected sand shoreline shelf
    const shore = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 3.1, 0.36, 8), sandMat);
    shore.position.set(cx, -0.34, cz);
    shore.receiveShadow = true;
    cIsland.add(shore);

    // Connected grassy ridge terrain overlapping seamlessly with neighbors
    const ground = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.65, 0.54, 8), landMat);
    ground.position.set(cx, -0.04, cz);
    ground.castShadow = true;
    ground.receiveShadow = true;
    cIsland.add(ground);

    // Alternating verdant mountain peaks along the connected C-ridge
    const taper = Math.sin(t * Math.PI); // taller in the curve, gentle taper at C tips
    const peakH = (1.6 + (i % 3) * 0.62) * (0.55 + taper * 0.65);
    const peakR = 1.25 + (i % 2) * 0.35;
    const col = greenShades[i % greenShades.length];
    const peak = new THREE.Mesh(
      new THREE.ConeGeometry(peakR, peakH, 6),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.76, flatShading: true })
    );
    peak.position.set(
      cx + Math.cos(ang) * 0.35,
      0.2 + peakH * 0.5,
      cz + Math.sin(ang) * 0.35
    );
    peak.rotation.y = i * 0.45;
    peak.castShadow = true;
    peak.receiveShadow = true;
    cIsland.add(peak);

    // Connected dense forest trees lining both inner & outer flanks of the C-shaped ridge
    const treeInner = buildCuteTree(0.75 + (i % 3) * 0.1, i);
    treeInner.position.set(
      cx - Math.cos(ang) * 1.15,
      0.22,
      cz - Math.sin(ang) * 1.15
    );
    cIsland.add(treeInner);

    if (i % 2 === 0) {
      const treeOuter = buildCuteTree(0.72 + (i % 2) * 0.14, i + 1);
      treeOuter.position.set(
        cx + Math.cos(ang) * 1.1,
        0.22,
        cz + Math.sin(ang) * 1.1
      );
      cIsland.add(treeOuter);
    }
  }

  return cIsland;
}

function createNameTagSprite(text: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Pill background
    ctx.fillStyle = 'rgba(15, 41, 66, 0.92)';
    ctx.strokeStyle = '#F4A261';
    ctx.lineWidth = 4;
    const x = 16;
    const y = 14;
    const w = 328;
    const h = 64;
    const r = 32;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 34px "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = (text || '登島探索員').slice(0, 10);
    ctx.fillText(label, canvas.width / 2, 47);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.65, 0.44, 1);
  sprite.position.set(0, 1.32, 0);
  sprite.renderOrder = 20;
  return sprite;
}

interface ExplorerRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  nameSprite: THREE.Sprite;
}

function buildCustomExplorer(config: AvatarConfig, name: string): ExplorerRig {
  const outfit = AVATAR_OUTFITS.find((o) => o.id === config.outfit) || AVATAR_OUTFITS[0];
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Cute articulated legs
  const legGeo = new THREE.CapsuleGeometry(0.065, 0.14, 4, 8);
  const legMat = new THREE.MeshStandardMaterial({ color: outfit.pantsHex, roughness: 0.7 });
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.08, 0.14, 0);
  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.08, 0.14, 0);

  // Cute shoes
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.55 });
  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.16), shoeMat);
  leftShoe.position.set(0, -0.1, 0.03);
  leftLeg.add(leftShoe);
  const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.16), shoeMat);
  rightShoe.position.set(0, -0.1, 0.03);
  rightLeg.add(rightShoe);

  // Torso (Outfit)
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.18, 0.34, 8),
    new THREE.MeshStandardMaterial({ color: outfit.torsoHex, roughness: 0.58 })
  );
  torso.position.y = 0.42;

  // Outfit Collar / Trim Accent
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.135, 0.032, 6, 12),
    new THREE.MeshStandardMaterial({ color: outfit.accentHex, roughness: 0.45 })
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.57;

  // Cute Arms
  const armGeo = new THREE.CapsuleGeometry(0.052, 0.16, 4, 8);
  const armMat = new THREE.MeshStandardMaterial({ color: outfit.torsoHex, roughness: 0.58 });
  const leftArm = new THREE.Mesh(armGeo, armMat);
  leftArm.position.set(-0.21, 0.42, 0);
  const rightArm = new THREE.Mesh(armGeo, armMat);
  rightArm.position.set(0.21, 0.42, 0);

  // Cute Chibi Head + Eyes + Rosy Cheeks
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xffd7ba, roughness: 0.62 })
  );
  head.position.y = 0.74;

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.25 });
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), eyeMat);
  leftEye.position.set(-0.065, 0.75, 0.17);
  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), eyeMat);
  rightEye.position.set(0.065, 0.75, 0.17);

  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xf48c7b, roughness: 0.75 });
  const leftCheek = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), cheekMat);
  leftCheek.position.set(-0.11, 0.71, 0.14);
  const rightCheek = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), cheekMat);
  rightCheek.position.set(0.11, 0.71, 0.14);

  bodyGroup.add(leftLeg, rightLeg, torso, collar, leftArm, rightArm, head, leftEye, rightEye, leftCheek, rightCheek);

  // Selectable Hats
  if (config.hat === 'straw_hat') {
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.34, 0.04, 12),
      new THREE.MeshStandardMaterial({ color: 0xf6d38b, roughness: 0.75 })
    );
    brim.position.y = 0.89;
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.19, 0.14, 10),
      new THREE.MeshStandardMaterial({ color: 0xf6d38b, roughness: 0.75 })
    );
    crown.position.y = 0.97;
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.195, 0.195, 0.04, 10),
      new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.5 })
    );
    ribbon.position.y = 0.92;
    bodyGroup.add(brim, crown, ribbon);
  } else if (config.hat === 'sailor_cap') {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.18, 0.14, 10),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
    );
    cap.position.y = 0.92;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.185, 0.185, 0.04, 10),
      new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.5 })
    );
    band.position.y = 0.87;
    bodyGroup.add(cap, band);
  } else if (config.hat === 'hard_hat') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.35 })
    );
    dome.position.y = 0.85;
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.03, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.35 })
    );
    visor.position.set(0, 0.86, 0.17);
    bodyGroup.add(dome, visor);
  } else if (config.hat === 'bunny_ears') {
    const earMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 });
    const innerMat = new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.65 });
    [-0.08, 0.08].forEach((ex, i) => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.18, 4, 8), earMat);
      ear.position.set(ex, 1.03, 0);
      ear.rotation.z = i === 0 ? 0.15 : -0.15;
      const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.12, 4, 6), innerMat);
      inner.position.set(0, 0, 0.025);
      ear.add(inner);
      bodyGroup.add(ear);
    });
  } else {
    // Cute hair cap
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.195, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
      new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.8 })
    );
    hair.position.y = 0.76;
    bodyGroup.add(hair);
  }

  // Selectable Accessories
  if (config.accessory === 'backpack') {
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.28, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.65 })
    );
    pack.position.set(0, 0.44, -0.2);
    const roll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.26, 8),
      new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.6 })
    );
    roll.rotation.z = Math.PI / 2;
    roll.position.set(0, 0.6, -0.2);
    bodyGroup.add(pack, roll);
  } else if (config.accessory === 'camera') {
    const camBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.1, 0.07),
      new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.45 })
    );
    camBody.position.set(0, 0.41, 0.19);
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.06, 8),
      new THREE.MeshStandardMaterial({ color: 0xf4a261, metalness: 0.6, roughness: 0.25 })
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.41, 0.24);
    bodyGroup.add(camBody, lens);
  } else if (config.accessory === 'telescope') {
    const scope = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.045, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0xf4a261, metalness: 0.7, roughness: 0.25 })
    );
    scope.rotation.x = Math.PI / 3;
    scope.position.set(0.24, 0.48, 0.14);
    bodyGroup.add(scope);
  } else if (config.accessory === 'blueprint') {
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.45 })
    );
    tube.rotation.x = Math.PI / 4;
    tube.position.set(-0.24, 0.42, 0.1);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.04, 8),
      new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.4 })
    );
    cap.position.y = 0.16;
    tube.add(cap);
    bodyGroup.add(tube);
  }

  bodyGroup.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = true;
  });

  const nameSprite = createNameTagSprite(name);
  root.add(nameSprite);

  return { root, bodyGroup, leftLeg, rightLeg, leftArm, rightArm, nameSprite };
}

// Helper: clamp/snap explorer position onto walkable main island, 4 long bridges, or 4 sub-islands
function projectWalkablePoint(x: number, z: number): { x: number; y: number; z: number; inside: boolean } {
  // Check main island
  const distMain = Math.hypot(x, z);
  if (distMain <= 4.0) {
    return { x, y: 0.46, z, inside: true };
  }

  // Check 4 sub-islands
  for (const sub of SUB_ISLAND_META) {
    const dSub = Math.hypot(x - sub.pos[0], z - sub.pos[2]);
    if (dSub <= 1.95) {
      return { x, y: 0.42, z, inside: true };
    }
  }

  // Check 4 long bridges (line segments from (0,0) to sub.pos)
  for (const sub of SUB_ISLAND_META) {
    const bx = sub.pos[0];
    const bz = sub.pos[2];
    const lenSq = bx * bx + bz * bz;
    const t = Math.max(0, Math.min(1, (x * bx + z * bz) / lenSq));
    const px = t * bx;
    const pz = t * bz;
    const distToAxis = Math.hypot(x - px, z - pz);
    if (distToAxis <= 0.45) {
      return { x, y: 0.44, z, inside: true };
    }
  }

  return { x, y: 0.46, z, inside: false };
}

export function DioramaLanding({
  groups,
  activeGroupId,
  explorerName,
  avatarConfig,
  onUpdateExplorerName,
  onUpdateAvatar,
  onSelectGroup,
  onGoToOutpost,
  onQuickEnterMap,
}: DioramaLandingProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [focusedIsland, setFocusedIsland] = useState<LandmarkId | 'main' | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [exportScope, setExportScope] = useState<'all' | GroupId>('all');
  const [dockOpen, setDockOpen] = useState(true);
  const [customizerOpen, setCustomizerOpen] = useState(true);
  const [autoPatrol, setAutoPatrol] = useState(true);
  const [walkDestLabel, setWalkDestLabel] = useState<string>('自動巡島漫步中');

  const autoPatrolRef = useRef(true);
  const walkQueueRef = useRef<THREE.Vector3[]>([]);
  const explorerPosRef = useRef(new THREE.Vector3(1.8, 0.46, 1.6));
  const explorerRotRef = useRef(0);
  const keysPressedRef = useRef<Record<string, boolean>>({});
  const explorerRootContainerRef = useRef<THREE.Group | null>(null);
  const explorerRigRef = useRef<ExplorerRig | null>(null);

  const focusTargetRef = useRef<{
    camPos: THREE.Vector3;
    lookAt: THREE.Vector3;
    active: boolean;
  }>({
    camPos: new THREE.Vector3(18.5, 16.5, 19.5),
    lookAt: new THREE.Vector3(0, 0.4, 0),
    active: false,
  });

  useEffect(() => {
    autoPatrolRef.current = autoPatrol;
  }, [autoPatrol]);

  // Rebuild explorer 3D character whenever name, outfit, hat, or accessory changes
  useEffect(() => {
    const containerGroup = explorerRootContainerRef.current;
    if (!containerGroup) return;
    while (containerGroup.children.length > 0) {
      const child = containerGroup.children[0];
      containerGroup.remove(child);
    }
    const rig = buildCustomExplorer(avatarConfig, explorerName);
    rig.root.position.copy(explorerPosRef.current);
    rig.root.rotation.y = explorerRotRef.current;
    containerGroup.add(rig.root);
    explorerRigRef.current = rig;
  }, [avatarConfig, explorerName]);

  const sendExplorerTo = (targetId: LandmarkId | 'main') => {
    setAutoPatrol(false);
    if (targetId === 'main') {
      walkQueueRef.current = [new THREE.Vector3(0, 0.46, 0), new THREE.Vector3(1.8, 0.46, 1.5)];
      setWalkDestLabel('步行返回主島廣場');
      return;
    }
    const sub = SUB_ISLAND_META.find((s) => s.id === targetId);
    if (!sub) return;
    // Walk via central hub -> bridge -> sub-island edge so character follows the long bridge
    const destVec = new THREE.Vector3(sub.pos[0], 0.42, sub.pos[2]);
    const arrival = destVec.clone().addScaledVector(destVec.clone().normalize().negate(), 1.15);
    arrival.y = 0.42;
    walkQueueRef.current = [new THREE.Vector3(0, 0.46, 0), arrival];
    setWalkDestLabel(`過長橋前往「${sub.label}」`);
  };

  const resetCamera = () => {
    focusTargetRef.current = {
      camPos: new THREE.Vector3(18.5, 16.5, 19.5),
      lookAt: new THREE.Vector3(0, 0.4, 0),
      active: true,
    };
    setFocusedIsland(null);
    setDrawerOpen(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keysPressedRef.current[k] = true;
        autoPatrolRef.current = false;
        setAutoPatrol(false);
        walkQueueRef.current = [];
        setWalkDestLabel('鍵盤手動漫步中');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0f2942, 0.0042);

    // Narrow FOV 28 gives crisp isometric miniature diorama feel
    const camera = new THREE.PerspectiveCamera(28, width / height, 0.5, 160);
    camera.position.set(18.5, 16.5, 19.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.25;
    controls.minPolarAngle = Math.PI / 8;
    controls.minDistance = 10;
    controls.maxDistance = 42;
    controls.target.set(0, 0.4, 0);

    controls.addEventListener('start', () => {
      focusTargetRef.current.active = false;
    });

    // Warm/cool cheerful studio lighting
    const hemiLight = new THREE.HemisphereLight(0xf3f8fb, 0x2a9d8f, 0.98);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff2dc, 1.5);
    // Sun placed on opposite side (-X, -Z) matching left-side horizon sun
    sunLight.position.set(-15, 22, -10);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -16;
    sunLight.shadow.camera.right = 16;
    sunLight.shadow.camera.top = 16;
    sunLight.shadow.camera.bottom = -16;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x2a9d8f, 0.65);
    rimLight.position.set(14, 8, 12);
    scene.add(rimLight);

    // Low-poly animated ocean with dynamic rolling whitecap wave crests
    const oceanGeo = new THREE.PlaneGeometry(92, 92, 48, 48);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanPosAttr = oceanGeo.attributes.position as THREE.BufferAttribute;
    const baseOceanY = new Float32Array(oceanPosAttr.count);
    const oceanColors = new Float32Array(oceanPosAttr.count * 3);
    const cOceanDeep = new THREE.Color(0x259699);
    const cOceanMid = new THREE.Color(0x43bdb0);
    const cOceanFoam = new THREE.Color(0xffffff);
    const cWaveTmp = new THREE.Color();
    for (let i = 0; i < oceanPosAttr.count; i++) {
      baseOceanY[i] = oceanPosAttr.getY(i);
      oceanColors[i * 3] = cOceanDeep.r;
      oceanColors[i * 3 + 1] = cOceanDeep.g;
      oceanColors[i * 3 + 2] = cOceanDeep.b;
    }
    const oceanColorAttr = new THREE.BufferAttribute(oceanColors, 3);
    oceanGeo.setAttribute('color', oceanColorAttr);

    const oceanMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.22,
      metalness: 0.12,
      flatShading: true,
      transparent: true,
      opacity: 0.9,
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.y = -0.58;
    ocean.receiveShadow = true;
    scene.add(ocean);

    // Rolling white sea-foam wave ribbons (白色浪花一波又一波)
    const foamCrests: {
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      baseZ: number;
      phase: number;
      speed: number;
      spanX: number;
    }[] = [];
    const foamGeo = new THREE.CapsuleGeometry(0.09, 2.4, 4, 6);
    foamGeo.rotateZ(Math.PI / 2);
    for (let i = 0; i < 16; i++) {
      const fMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.78,
      });
      const fMesh = new THREE.Mesh(foamGeo, fMat);
      const baseZ = -14 + (i % 8) * 3.8;
      const phase = i * 0.9;
      fMesh.scale.set(0.85 + (i % 3) * 0.3, 0.55, 1);
      fMesh.rotation.y = -0.35;
      scene.add(fMesh);
      foamCrests.push({
        mesh: fMesh,
        mat: fMat,
        baseZ,
        phase,
        speed: 1.55 + (i % 3) * 0.2,
        spanX: 17.5,
      });
    }

    // Pulsing white surf rings lapping around main & sub-island shorelines
    const surfRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; baseScale: number; phase: number }[] = [];
    const addSurfRing = (x: number, z: number, radius: number, phase: number) => {
      const rGeo = new THREE.RingGeometry(radius, radius + 0.22, 6);
      rGeo.rotateX(-Math.PI / 2);
      const rMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      });
      const rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.position.set(x, -0.41, z);
      scene.add(rMesh);
      surfRings.push({ mesh: rMesh, mat: rMat, baseScale: 1, phase });
    };
    addSurfRing(0, 0, 5.05, 0);
    SUB_ISLAND_META.forEach((sub, idx) => {
      addSurfRing(sub.pos[0], sub.pos[2], 2.45, idx * 0.8 + 0.4);
    });

    const clickableGroups: THREE.Group[] = [];
    const islandVisualMap = new Map<
      THREE.Group,
      { baseY: number; id: LandmarkId | 'main'; label: string; mats: THREE.MeshStandardMaterial[] }
    >();

    // 1. Main Central Hexagonal Island (深藍漸層到山錐天藍) with Surrounding Outer Plains, Trees & Houses
    const mainIsland = new THREE.Group();
    const mainSand = buildHexPrism(4.85, 0.56, 0xf6e3ba, 0.88);
    mainSand.position.y = -0.26;
    const mainPlain = buildGradientHexPrism(4.35, 0.52, 0x0f2942, 0x1b4c7a, 0.74);
    mainPlain.position.y = 0.18;
    const mainHill = buildGradientHexPrism(1.95, 0.85, 0x1b4c7a, 0x3686c9, 0.7);
    mainHill.position.set(-0.35, 0.72, -0.35);
    const mainPeakGeo = applyVerticalGradient(
      new THREE.ConeGeometry(1.18, 1.15, 6),
      0x3686c9,
      0x87ceeb
    );
    const mainPeak = new THREE.Mesh(
      mainPeakGeo,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.66, flatShading: true })
    );
    mainPeak.position.set(-0.35, 1.66, -0.35);
    mainPeak.castShadow = true;
    mainIsland.add(mainSand, mainPlain, mainHill, mainPeak);

    // Surrounding ring of cute houses around main island plains (圍繞房舍)
    const ringHouseCount = 8;
    for (let i = 0; i < ringHouseCount; i++) {
      const ang = (i / ringHouseCount) * Math.PI * 2 + 0.32;
      const r = 2.85 + (i % 2) * 0.35;
      const roofPalette = [0xf4a261, 0x0f2942, 0xe76f51, 0x2a9d8f];
      const wallPalette = [0xfffaf2, 0xf1f5f9, 0xfef3c7];
      const h = buildCuteHouse(
        wallPalette[i % wallPalette.length],
        roofPalette[i % roofPalette.length],
        0.74
      );
      h.position.set(Math.cos(ang) * r, 0.44, Math.sin(ang) * r);
      h.rotation.y = -ang + Math.PI / 2;
      mainIsland.add(h);
    }

    // Surrounding ring of cute trees around main island plains (圍繞樹木)
    const ringTreeCount = 14;
    for (let i = 0; i < ringTreeCount; i++) {
      const ang = (i / ringTreeCount) * Math.PI * 2 + 0.12;
      const r = 3.55 + (i % 3) * 0.15;
      const t = buildCuteTree(0.68 + (i % 3) * 0.12, i);
      t.position.set(Math.cos(ang) * r, 0.44, Math.sin(ang) * r);
      mainIsland.add(t);
    }
    // Extra hillside trees
    [
      [-0.9, 1.15, 0.4, 0.65],
      [0.4, 1.15, -0.8, 0.68],
    ].forEach(([tx, ty, tz, ts], idx) => {
      const t = buildCuteTree(ts, idx + 1);
      t.position.set(tx, ty, tz);
      mainIsland.add(t);
    });

    // Main Island Central Cute Rainbow Lighthouse
    const mainRainbowLh = buildRainbowLighthouse(0.68, false);
    mainRainbowLh.group.position.set(1.35, 0.44, -1.35);
    mainIsland.add(mainRainbowLh.group);

    scene.add(mainIsland);
    clickableGroups.push(mainIsland);
    const mainMats: THREE.MeshStandardMaterial[] = [];
    mainIsland.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (m) mainMats.push(m);
      }
    });
    islandVisualMap.set(mainIsland, {
      baseY: 0,
      id: 'main',
      label: '龜山島主聚落（點擊開啟導覽與白皮書卡片）',
      mats: mainMats,
    });

    // 2. Four Connected Hexagonal Sub-Islands + Long Bridges (長橋串聯四座島)
    let lighthouseBeaconLight: THREE.PointLight | null = null;
    SUB_ISLAND_META.forEach((sub) => {
      const subGroup = new THREE.Group();
      subGroup.position.set(sub.pos[0], sub.pos[1], sub.pos[2]);

      const sand = buildHexPrism(2.3, 0.52, 0xf6e3ba, 0.88);
      sand.position.y = -0.25;
      const top = buildHexPrism(2.0, 0.44, sub.color, 0.76);
      top.position.y = 0.14;
      subGroup.add(sand, top);

      // Unique cute architecture per sub-island
      if (sub.id === 'school') {
        const hall = buildCuteHouse(0xfffaf2, 0x0f2942, 1.12);
        hall.position.set(-0.2, 0.36, 0);
        const wing = buildCuteHouse(0xf1f5f9, 0x2a9d8f, 0.78);
        wing.position.set(0.7, 0.36, 0.46);
        const flagPole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 1.4, 6),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.5, roughness: 0.3 })
        );
        flagPole.position.set(-0.92, 1.05, 0.62);
        const flag = new THREE.Mesh(
          new THREE.BoxGeometry(0.4, 0.24, 0.03),
          new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.45 })
        );
        flag.position.set(-0.72, 1.6, 0.62);
        subGroup.add(hall, wing, flagPole, flag);
      } else if (sub.id === 'temple') {
        // Military Outpost Bastion & Temple Archway
        const bunker = new THREE.Mesh(
          new THREE.CylinderGeometry(0.68, 0.86, 0.52, 6),
          new THREE.MeshStandardMaterial({ color: 0x4a5568, roughness: 0.82, flatShading: true })
        );
        bunker.position.set(-0.45, 0.6, -0.35);
        bunker.castShadow = true;
        const turret = new THREE.Mesh(
          new THREE.CylinderGeometry(0.26, 0.32, 0.3, 6),
          new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.6 })
        );
        turret.position.set(-0.45, 0.96, -0.35);
        const temple = buildCuteHouse(0xfff7ed, 0xe76f51, 1.02);
        temple.position.set(0.45, 0.36, 0.35);
        subGroup.add(bunker, turret, temple);
      } else if (sub.id === 'lighthouse') {
        const rainbowLh = buildRainbowLighthouse(1.0, true);
        rainbowLh.group.position.set(0, 0.36, 0);
        lighthouseBeaconLight = rainbowLh.beacon;
        subGroup.add(rainbowLh.group);
      } else {
        // Coastal Pavilion (涼亭) & Cute Stone Houses
        const platform = new THREE.Mesh(
          new THREE.CylinderGeometry(0.74, 0.82, 0.22, 6),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 })
        );
        platform.position.set(0.15, 0.45, 0.15);
        for (let p = 0; p < 6; p++) {
          const ang = (p / 6) * Math.PI * 2;
          const pillar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.05, 0.78, 6),
            new THREE.MeshStandardMaterial({ color: 0xe76f51, roughness: 0.6 })
          );
          pillar.position.set(0.15 + Math.cos(ang) * 0.5, 0.9, 0.15 + Math.sin(ang) * 0.5);
          subGroup.add(pillar);
        }
        const pavilionRoof = new THREE.Mesh(
          new THREE.ConeGeometry(0.92, 0.54, 6),
          new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.5, flatShading: true })
        );
        pavilionRoof.position.set(0.15, 1.52, 0.15);
        pavilionRoof.castShadow = true;
        const finial = new THREE.Mesh(
          new THREE.SphereGeometry(0.1, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0x0f2942, metalness: 0.4, roughness: 0.3 })
        );
        finial.position.set(0.15, 1.82, 0.15);
        const stoneHouse = buildCuteHouse(0xf1f5f9, 0x4a5568, 0.7);
        stoneHouse.position.set(-0.92, 0.36, -0.58);
        subGroup.add(platform, pavilionRoof, finial, stoneHouse);
      }

      // Trees on sub-island
      const subTree1 = buildCuteTree(0.72, 0);
      subTree1.position.set(1.08, 0.36, -0.78);
      const subTree2 = buildCuteTree(0.62, 1);
      subTree2.position.set(-1.05, 0.36, 0.75);
      subGroup.add(subTree1, subTree2);

      scene.add(subGroup);
      clickableGroups.push(subGroup);

      const subMats: THREE.MeshStandardMaterial[] = [];
      subGroup.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
          if (m) subMats.push(m);
        }
      });
      islandVisualMap.set(subGroup, {
        baseY: sub.pos[1],
        id: sub.id,
        label: `${sub.label} — ${sub.desc}`,
        mats: subMats,
      });

      // Long Connecting Bridge (長橋) from Main Island to Sub-Island
      const start = new THREE.Vector3(0, 0.28, 0);
      const end = new THREE.Vector3(sub.pos[0], 0.28, sub.pos[2]);
      const dir = end.clone().sub(start);
      const len = dir.length();
      const mid = start.clone().addScaledVector(dir, 0.5);

      const bridgeGroup = new THREE.Group();
      bridgeGroup.position.copy(mid);
      bridgeGroup.lookAt(end);

      const spanLen = Math.max(2.0, len - 5.9);
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.13, spanLen),
        new THREE.MeshStandardMaterial({ color: 0xf6e3ba, roughness: 0.75 })
      );
      deck.castShadow = true;
      deck.receiveShadow = true;
      bridgeGroup.add(deck);

      const railLeft = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.25, spanLen),
        new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.75 })
      );
      railLeft.position.set(-0.35, 0.14, 0);
      const railRight = railLeft.clone();
      railRight.position.x = 0.35;
      bridgeGroup.add(railLeft, railRight);

      // Support piers + cute warm bridge lanterns along the long bridge
      for (let k = -2; k <= 2; k++) {
        const zPos = k * (spanLen * 0.21);
        const pier = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.15, 0.95, 6),
          new THREE.MeshStandardMaterial({ color: 0x4a5568, roughness: 0.88 })
        );
        pier.position.set(0, -0.45, zPos);
        bridgeGroup.add(pier);

        if (k % 2 === 0) {
          [-0.35, 0.35].forEach((lx) => {
            const post = new THREE.Mesh(
              new THREE.CylinderGeometry(0.03, 0.03, 0.26, 6),
              new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.6 })
            );
            post.position.set(lx, 0.34, zPos);
            const globe = new THREE.Mesh(
              new THREE.SphereGeometry(0.065, 8, 8),
              new THREE.MeshStandardMaterial({
                color: 0xfef08a,
                emissive: 0xf4a261,
                emissiveIntensity: 0.65,
                roughness: 0.25,
              })
            );
            globe.position.set(lx, 0.49, zPos);
            bridgeGroup.add(post, globe);
          });
        }
      }

      scene.add(bridgeGroup);
    });

    // 3. Controllable & Customizable Explorer Character Container
    const explorerRootContainer = new THREE.Group();
    explorerRootContainerRef.current = explorerRootContainer;
    const initialRig = buildCustomExplorer(avatarConfig, explorerName);
    initialRig.root.position.copy(explorerPosRef.current);
    explorerRootContainer.add(initialRig.root);
    explorerRigRef.current = initialRig;
    scene.add(explorerRootContainer);

    // 4. Three Colorful Sailboats moving around the archipelago
    const sailboats = [
      { group: buildSailboat(0x0f2942, 0xffffff), radius: 13.5, speed: 0.18, offset: 0 },
      { group: buildSailboat(0x2a9d8f, 0xf4a261), radius: 15.2, speed: -0.15, offset: 2.1 },
      { group: buildSailboat(0x4a5568, 0xe0f2fe), radius: 12.6, speed: 0.21, offset: 4.3 },
    ];
    sailboats.forEach((b) => scene.add(b.group));

    // 5. Five Jumping Dolphins
    const dolphins = Array.from({ length: 5 }, (_, i) => ({
      group: buildDolphin(),
      angle: (i / 5) * Math.PI * 2 + 0.4,
      radius: 6.4 + (i % 2) * 1.5,
      phase: i * 1.25,
    }));
    dolphins.forEach((d) => scene.add(d.group));

    // 6. Connected C-Shaped Lush Green Forest Island Across the Sea (四周森林島連一起呈現C字)
    const connectedCForest = buildConnectedCForestIsland();
    scene.add(connectedCForest);

    // 7. Three Fluffy 3D Clouds Floating in the Sky (天空三朵雲朵)
    const skyClouds = [
      { group: buildCuteCloud(1.15), baseX: -7.2, baseY: 7.4, baseZ: -6.4, speed: 0.28, amp: 0.85, phase: 0 },
      { group: buildCuteCloud(1.3), baseX: 6.4, baseY: 8.1, baseZ: -7.0, speed: 0.22, amp: 1.0, phase: 2.1 },
      { group: buildCuteCloud(1.05), baseX: 1.2, baseY: 8.6, baseZ: 5.4, speed: 0.25, amp: 0.9, phase: 4.2 },
    ];
    skyClouds.forEach((c) => {
      c.group.position.set(c.baseX, c.baseY, c.baseZ);
      scene.add(c.group);
    });

    // 8. Flocks of 3D Soaring Birds in the Sky (天空群鳥)
    const skyBirds: BirdRig[] = [];
    const birdSpecs: [number, number, number, number, number, number][] = [
      // Flock 1
      [0.0, 7.5, 5.2, 0.36, 0.0, 0xffffff],
      [0.14, 8.2, 5.45, 0.36, 0.8, 0xfef3c7],
      [-0.14, 8.2, 5.35, 0.36, 1.5, 0xffffff],
      [0.28, 8.9, 5.6, 0.36, 2.2, 0xe0f2fe],
      [-0.28, 8.9, 5.5, 0.36, 2.9, 0xffffff],
      // Flock 2
      [3.1, 9.2, 6.2, 0.28, 0.5, 0xffffff],
      [3.25, 9.9, 6.4, 0.28, 1.2, 0xfef3c7],
      [2.95, 9.9, 6.3, 0.28, 2.0, 0xffffff],
      [3.4, 10.6, 6.5, 0.28, 2.7, 0xe0f2fe],
      [2.8, 10.6, 6.45, 0.28, 3.4, 0xffffff],
    ];
    birdSpecs.forEach(([angle, radius, baseY, speed, phase, col]) => {
      const rig = buildSkyBird(col);
      scene.add(rig.root);
      skyBirds.push({ ...rig, angle, radius, speed, baseY, phase });
    });

    // Interaction: Hover + Click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredIsland: THREE.Group | null = null;
    let lastHoverTime = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const findIslandRoot = (obj: THREE.Object3D | null): THREE.Group | null => {
      let curr: THREE.Object3D | null = obj;
      while (curr) {
        if (islandVisualMap.has(curr as THREE.Group)) {
          return curr as THREE.Group;
        }
        curr = curr.parent;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTime < 45) return;
      lastHoverTime = now;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableGroups, true);
      const hitRoot = hits.length > 0 ? findIslandRoot(hits[0].object) : null;
      hoveredIsland = hitRoot;

      if (hitRoot) {
        renderer.domElement.style.cursor = 'pointer';
        const meta = islandVisualMap.get(hitRoot);
        setHoveredLabel(meta ? meta.label : null);
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredLabel(null);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableGroups, true);
      const hitRoot = hits.length > 0 ? findIslandRoot(hits[0].object) : null;
      if (hitRoot) {
        const meta = islandVisualMap.get(hitRoot);
        if (meta) {
          setFocusedIsland(meta.id);
          setDrawerOpen(true);
          const worldTarget = hitRoot.position.clone();
          focusTargetRef.current = {
            camPos: worldTarget.clone().add(new THREE.Vector3(10.5, 9.5, 11.5)),
            lookAt: worldTarget.clone().add(new THREE.Vector3(0, 0.6, 0)),
            active: true,
          };
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // WebGL context loss safety
    const onContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    // Patrol waypoints across main island & 4 long bridges to sub-islands
    const patrolWaypoints: [number, number, number][] = [
      [1.9, 0.46, 1.5],
      [0, 0.46, 0],
      [-7.4, 0.42, -5.0],
      [0, 0.46, 0],
      [7.4, 0.42, -5.0],
      [0, 0.46, 0],
      [7.4, 0.42, 5.0],
      [0, 0.46, 0],
      [-7.4, 0.42, 5.0],
      [0, 0.46, 0],
    ];
    let patrolIdx = 1;

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      // Rolling ocean wave swells + white foam crests (白色浪花一波又一波)
      for (let i = 0; i < oceanPosAttr.count; i++) {
        const vx = oceanPosAttr.getX(i);
        const vz = oceanPosAttr.getZ(i);
        const primarySwell = Math.sin(vx * 0.36 + vz * 0.22 - elapsed * 2.15) * 0.18;
        const secondarySwell = Math.cos(vx * 0.22 - vz * 0.34 + elapsed * 1.35) * 0.11;
        const wave = primarySwell + secondarySwell;
        oceanPosAttr.setY(i, baseOceanY[i] + wave);

        if (wave > 0.13) {
          const foamT = Math.min(1, (wave - 0.13) / 0.14);
          cWaveTmp.copy(cOceanMid).lerp(cOceanFoam, foamT);
        } else {
          const midT = Math.max(0, Math.min(1, (wave + 0.25) / 0.38));
          cWaveTmp.copy(cOceanDeep).lerp(cOceanMid, midT);
        }
        oceanColorAttr.setXYZ(i, cWaveTmp.r, cWaveTmp.g, cWaveTmp.b);
      }
      oceanPosAttr.needsUpdate = true;
      oceanColorAttr.needsUpdate = true;

      // Traveling white foam wave ribbons rolling across the ocean
      foamCrests.forEach((f) => {
        const cycle = ((elapsed * f.speed + f.phase) % 10) / 10; // 0..1 repeating wave train
        const xPos = -f.spanX + cycle * f.spanX * 2;
        const zPos = f.baseZ + Math.sin(elapsed * 0.8 + f.phase) * 0.45;
        f.mesh.position.set(xPos, -0.34 + Math.sin(cycle * Math.PI) * 0.08, zPos);
        f.mat.opacity = Math.sin(cycle * Math.PI) * 0.82;
      });

      // Pulsing shoreline white surf rings
      surfRings.forEach((sr) => {
        const pulse = (elapsed * 0.48 + sr.phase) % 1;
        const s = sr.baseScale + pulse * 0.09;
        sr.mesh.scale.set(s, 1, s);
        sr.mat.opacity = (1 - pulse) * 0.72;
      });

      // Explorer movement: Keyboard WASD/Arrows OR Waypoint Queue OR Auto-Patrol
      const rig = explorerRigRef.current;
      if (rig) {
        const keys = keysPressedRef.current;
        let moveX = 0;
        let moveZ = 0;
        if (keys['w'] || keys['arrowup']) {
          moveX -= 1;
          moveZ -= 1;
        }
        if (keys['s'] || keys['arrowdown']) {
          moveX += 1;
          moveZ += 1;
        }
        if (keys['a'] || keys['arrowleft']) {
          moveX -= 1;
          moveZ += 1;
        }
        if (keys['d'] || keys['arrowright']) {
          moveX += 1;
          moveZ -= 1;
        }

        let isMoving = false;
        const speed = 2.8;

        if (moveX !== 0 || moveZ !== 0) {
          _tmpVec.set(moveX, 0, moveZ).normalize();
          const candX = explorerPosRef.current.x + _tmpVec.x * speed * delta;
          const candZ = explorerPosRef.current.z + _tmpVec.z * speed * delta;
          const proj = projectWalkablePoint(candX, candZ);
          if (proj.inside) {
            explorerPosRef.current.set(proj.x, proj.y, proj.z);
          }
          explorerRotRef.current = Math.atan2(_tmpVec.x, _tmpVec.z);
          isMoving = true;
        } else if (walkQueueRef.current.length > 0) {
          const nextWp = walkQueueRef.current[0];
          _tmpTarget.copy(nextWp).sub(explorerPosRef.current);
          _tmpTarget.y = 0;
          const dist = _tmpTarget.length();
          if (dist < 0.18) {
            walkQueueRef.current.shift();
            if (walkQueueRef.current.length === 0) {
              setWalkDestLabel('已抵達目的地（可用 WASD 或方向鍵自由移動）');
            }
          } else {
            _tmpTarget.normalize();
            explorerPosRef.current.x += _tmpTarget.x * speed * delta;
            explorerPosRef.current.z += _tmpTarget.z * speed * delta;
            explorerPosRef.current.y = THREE.MathUtils.damp(
              explorerPosRef.current.y,
              nextWp.y,
              8,
              delta
            );
            explorerRotRef.current = Math.atan2(_tmpTarget.x, _tmpTarget.z);
            isMoving = true;
          }
        } else if (autoPatrolRef.current) {
          const wp = patrolWaypoints[patrolIdx];
          _tmpTarget.set(wp[0] - explorerPosRef.current.x, 0, wp[2] - explorerPosRef.current.z);
          const dist = _tmpTarget.length();
          if (dist < 0.22) {
            patrolIdx = (patrolIdx + 1) % patrolWaypoints.length;
          } else {
            _tmpTarget.normalize();
            const patrolSpeed = 1.95;
            explorerPosRef.current.x += _tmpTarget.x * patrolSpeed * delta;
            explorerPosRef.current.z += _tmpTarget.z * patrolSpeed * delta;
            explorerPosRef.current.y = THREE.MathUtils.damp(
              explorerPosRef.current.y,
              wp[1],
              8,
              delta
            );
            explorerRotRef.current = Math.atan2(_tmpTarget.x, _tmpTarget.z);
            isMoving = true;
          }
        }

        rig.root.position.copy(explorerPosRef.current);
        rig.root.rotation.y = explorerRotRef.current;

        if (isMoving) {
          const stride = Math.sin(elapsed * 10);
          rig.leftLeg.rotation.x = stride * 0.55;
          rig.rightLeg.rotation.x = -stride * 0.55;
          rig.leftArm.rotation.x = -stride * 0.45;
          rig.rightArm.rotation.x = stride * 0.45;
          rig.bodyGroup.position.y = Math.abs(Math.sin(elapsed * 10)) * 0.06;
        } else {
          rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, 0, 10, delta);
          rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, 0, 10, delta);
          rig.leftArm.rotation.x = THREE.MathUtils.damp(rig.leftArm.rotation.x, 0, 10, delta);
          rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, 0, 10, delta);
          rig.bodyGroup.position.y = Math.sin(elapsed * 2.5) * 0.02;
        }
      }

      // Sailboats circling archipelago
      sailboats.forEach((b) => {
        const ang = elapsed * b.speed + b.offset;
        b.group.position.x = Math.cos(ang) * b.radius;
        b.group.position.z = Math.sin(ang) * b.radius;
        b.group.position.y = -0.35 + Math.sin(elapsed * 2 + b.offset) * 0.06;
        b.group.rotation.y = -ang + (b.speed > 0 ? Math.PI / 2 : -Math.PI / 2);
        b.group.rotation.z = Math.sin(elapsed * 1.7 + b.offset) * 0.05;
      });

      // Jumping dolphins
      dolphins.forEach((d) => {
        const cycle = (elapsed * 0.85 + d.phase) % (Math.PI * 2);
        const jumpHeight = Math.sin(cycle);
        const ang = d.angle + elapsed * 0.12;
        d.group.position.x = Math.cos(ang) * d.radius;
        d.group.position.z = Math.sin(ang) * d.radius;
        d.group.position.y = -0.7 + Math.max(-0.3, jumpHeight) * 1.3;
        d.group.rotation.y = -ang + Math.PI / 2;
        d.group.rotation.z = Math.cos(cycle) * 0.7;
      });

      // Three clouds drifting gently
      skyClouds.forEach((c) => {
        c.group.position.x = c.baseX + Math.sin(elapsed * c.speed + c.phase) * c.amp;
        c.group.position.y = c.baseY + Math.cos(elapsed * 0.55 + c.phase) * 0.18;
      });

      // Flocks of soaring birds flapping wings
      skyBirds.forEach((b) => {
        const ang = b.angle + elapsed * b.speed;
        b.root.position.x = Math.cos(ang) * b.radius;
        b.root.position.z = Math.sin(ang) * b.radius;
        b.root.position.y = b.baseY + Math.sin(elapsed * 2.2 + b.phase) * 0.22;
        b.root.rotation.y = -ang;
        const flap = Math.sin(elapsed * 9.5 + b.phase) * 0.52;
        b.leftWing.rotation.z = flap;
        b.rightWing.rotation.z = -flap;
      });

      if (lighthouseBeaconLight) {
        lighthouseBeaconLight.intensity = 1.5 + Math.sin(elapsed * 2.6) * 0.65;
      }

      // Hover levitation + subtle emissive highlight
      islandVisualMap.forEach((meta, grp) => {
        const isHovered = hoveredIsland === grp;
        const targetY = meta.baseY + (isHovered ? 0.28 : 0);
        grp.position.y = THREE.MathUtils.damp(grp.position.y, targetY, 7, delta);
        meta.mats.forEach((m) => {
          if (m.emissive && m.emissive.getHex() !== 0xf4a261) {
            const targetEmissive = isHovered ? 0.2 : 0;
            m.emissive.setHex(0x2a9d8f);
            m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, targetEmissive, 8, delta);
          }
        });
      });

      // Smooth damped camera focus
      if (focusTargetRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, focusTargetRef.current.camPos.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, focusTargetRef.current.camPos.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, focusTargetRef.current.camPos.z, 4.5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, focusTargetRef.current.lookAt.x, 4.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, focusTargetRef.current.lookAt.y, 4.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, focusTargetRef.current.lookAt.z, 4.5, delta);
        if (camera.position.distanceTo(focusTargetRef.current.camPos) < 0.08) {
          focusTargetRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      window.speechSynthesis?.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(VOICE_INTRO_TEXT);
    utterance.lang = 'zh-TW';
    utterance.rate = 0.94;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0F2942]">
      <SvgHorizonBackdrop />

      {/* Three.js Isolated Canvas Mount */}
      <div ref={mountRef} className="relative z-10 h-full w-full" />

      {/* Top Bar (上欄位：龜山朝日暖橘 #F4A261) */}
      <header className="absolute top-0 left-0 right-0 z-20 border-b border-[#0F2942]/20 bg-[#F4A261] px-6 py-3 shadow-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold tracking-wider text-[#0F2942]/80">
              宜蘭頭城 · 微縮玩具島嶼沙盤 × 海洋永續建築藍圖
            </p>
            <h1 className="font-display text-lg font-bold text-[#0F2942] md:text-2xl">
              重返龜山島：消逝聚落與 AR 未來建築實驗室
            </h1>
          </div>

          {/* Top-Right Compact Action Cluster */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={resetCamera}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F2942]/25 bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#0F2942] shadow-sm transition-colors hover:bg-white whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#2A9D8F]" />
              重置視角
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#193d61] whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5 text-[#F4A261]" />
              開啟島嶼導覽卡
            </button>
          </div>
        </div>
      </header>

      {/* Collapsible Ergonomic Bottom Dock (Explorer Name, Clothing, Accessories & Island Movement) */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 w-[min(940px,95vw)] -translate-x-1/2 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-xl border border-b-0 border-[#0F2942]/20 bg-white/95 px-4 py-1 text-[11px] font-semibold text-[#0F2942] shadow-sm hover:bg-white"
        >
          {dockOpen ? <ChevronDown className="h-3.5 w-3.5 text-[#2A9D8F]" /> : <ChevronUp className="h-3.5 w-3.5 text-[#2A9D8F]" />}
          {dockOpen ? '收合登島人偶與控制列' : '展開登島人偶與導覽控制列'}
        </button>

        {dockOpen && (
          <div className="pointer-events-auto w-full rounded-2xl border border-[#0F2942]/20 bg-white/95 px-4 py-3 shadow-xl space-y-2.5">
            {/* Top Row: Hover info / Movement shortcuts / Outpost CTA */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 font-semibold text-[#0F2942]">
                  <Footprints className="h-3.5 w-3.5 text-[#2A9D8F]" />
                  移動人偶：
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const next = !autoPatrol;
                    setAutoPatrol(next);
                    if (next) {
                      walkQueueRef.current = [];
                      setWalkDestLabel('自動巡島漫步中');
                    } else {
                      setWalkDestLabel('已暫停自動漫步（可用 WASD / 方向鍵移動）');
                    }
                  }}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                    autoPatrol
                      ? 'bg-[#2A9D8F] text-white'
                      : 'border border-[#0F2942]/20 bg-[#F3F8FB] text-[#0F2942]'
                  }`}
                >
                  {autoPatrol ? '自動巡島中' : '開啟巡島'}
                </button>
                <button
                  type="button"
                  onClick={() => sendExplorerTo('main')}
                  className="rounded-md border border-[#0F2942]/18 bg-white px-2 py-1 text-[11px] font-medium text-[#0F2942] hover:bg-[#F3F8FB]"
                >
                  主島
                </button>
                {SUB_ISLAND_META.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => sendExplorerTo(sub.id)}
                    className="rounded-md border border-[#0F2942]/18 bg-white px-2 py-1 text-[11px] font-medium text-[#0F2942] hover:bg-[#2A9D8F]/12"
                  >
                    {sub.shortLabel}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setCustomizerOpen((c) => !c)}
                  className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                    customizerOpen
                      ? 'border-[#0F2942] bg-[#0F2942] text-white'
                      : 'border-[#0F2942]/25 bg-white text-[#0F2942]'
                  }`}
                >
                  <Shirt className="h-3 w-3 text-[#F4A261]" />
                  換裝與命名
                </button>
                <button
                  type="button"
                  onClick={onGoToOutpost}
                  className="font-semibold text-[#2A9D8F] hover:text-[#0F2942] hover:underline whitespace-nowrap"
                >
                  前往登島前哨站 ➔
                </button>
              </div>
            </div>

            {/* Explorer Name, Clothing & Accessory Customizer */}
            {customizerOpen && (
              <div className="grid gap-2.5 border-t border-[#0F2942]/12 pt-2.5 sm:grid-cols-12 items-center text-xs">
                {/* Explorer Name */}
                <div className="sm:col-span-3 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-[#2A9D8F] shrink-0" />
                  <input
                    type="text"
                    maxLength={10}
                    value={explorerName}
                    onChange={(e) => onUpdateExplorerName(e.target.value)}
                    placeholder="輸入人偶名稱"
                    aria-label="登島人偶名稱"
                    className="w-full rounded-md border border-[#0F2942]/25 bg-white px-2.5 py-1 text-xs font-semibold text-[#0F2942] focus:border-[#2A9D8F] focus:outline-none"
                  />
                </div>

                {/* Outfit Swatches */}
                <div className="sm:col-span-4 flex flex-wrap items-center gap-1">
                  <span className="text-[11px] font-semibold text-[#4A5568] mr-0.5">服裝：</span>
                  {AVATAR_OUTFITS.map((o) => {
                    const active = avatarConfig.outfit === o.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() =>
                          onUpdateAvatar({ ...avatarConfig, outfit: o.id as AvatarOutfitId })
                        }
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-[#0F2942] bg-[#0F2942] text-white'
                            : 'border-[#0F2942]/15 bg-[#F3F8FB] text-[#0F2942] hover:bg-white'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-white/60"
                          style={{ backgroundColor: o.swatch }}
                        />
                        {o.label}
                      </button>
                    );
                  })}
                </div>

                {/* Hat & Accessory Selects */}
                <div className="sm:col-span-5 flex flex-wrap items-center justify-end gap-2">
                  <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A5568]">
                    頭飾：
                    <select
                      value={avatarConfig.hat}
                      onChange={(e) =>
                        onUpdateAvatar({ ...avatarConfig, hat: e.target.value as AvatarHatId })
                      }
                      className="rounded-md border border-[#0F2942]/20 bg-white px-2 py-1 text-[11px] font-semibold text-[#0F2942]"
                    >
                      {AVATAR_HATS.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A5568]">
                    配件：
                    <select
                      value={avatarConfig.accessory}
                      onChange={(e) =>
                        onUpdateAvatar({
                          ...avatarConfig,
                          accessory: e.target.value as AvatarAccessoryId,
                        })
                      }
                      className="rounded-md border border-[#0F2942]/20 bg-white px-2 py-1 text-[11px] font-semibold text-[#0F2942]"
                    >
                      {AVATAR_ACCESSORIES.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            )}

            {/* Status / Control Tip Line */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4A5568] border-t border-[#0F2942]/10 pt-1.5">
              <span>{hoveredLabel || walkDestLabel}</span>
              <span>操作提示：滑鼠拖曳旋轉與滾輪縮放 · 鍵盤 WASD / 方向鍵移動人偶 · 點擊任一小島開啟導覽卡</span>
            </div>
          </div>
        )}
      </div>

      {/* Right Slide-Out Glassmorphism Card */}
      <aside
        className={`fixed top-4 right-4 bottom-4 z-30 w-[min(450px,92vw)] overflow-y-auto gs-scroll-track rounded-2xl border border-[#0F2942]/18 bg-white/95 p-6 shadow-2xl transition-transform duration-300 ${
          drawerOpen ? 'translate-x-0' : 'translate-x-[115%]'
        }`}
        aria-hidden={!drawerOpen}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#0F2942]/15 pb-4">
          <div>
            <div className="text-xs font-semibold text-[#2A9D8F]">
              {focusedIsland && focusedIsland !== 'main'
                ? `已聚焦小島 · ${LANDMARKS[focusedIsland].name}`
                : '龜山島聚落記憶總覽'}
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-[#0F2942] leading-snug">
              《重返龜山島：消逝聚落與 AR 未來建築實驗室》
            </h2>
            <p className="mt-1 text-xs text-[#4A5568]">
              跨時空地景記憶 × 六大建築維度 × 實景 AR 提案沙盤 PBL 探究平台
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded-lg p-1.5 text-[#4A5568] hover:bg-[#F3F8FB] hover:text-[#0F2942]"
            aria-label="關閉資料卡片"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Emotional Voice Intro (~180 chars) */}
        <div className="mt-4 rounded-xl border border-[#2A9D8F]/30 bg-[#F3F8FB] p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-[#0F2942]">
              重返龜山島 · 登島感性語音導覽
            </span>
            <button
              type="button"
              onClick={toggleSpeech}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2A9D8F] px-3 py-1 text-xs font-medium text-white hover:bg-[#238276]"
            >
              {isSpeaking ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> 暫停朗讀
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" /> 語音播放
                </>
              )}
            </button>
          </div>
          <p className="text-xs leading-relaxed text-[#4A5568]">{VOICE_INTRO_TEXT}</p>
        </div>

        {/* Tag 1: Group Selector */}
        <div className="mt-5">
          <div className="mb-2 text-xs font-bold text-[#0F2942]">
            標籤 1 · 選擇探究組別
          </div>
          <div className="grid grid-cols-4 gap-2">
            {GROUP_META.map((g) => {
              const selected = activeGroupId === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onSelectGroup(g.id)}
                  className={`rounded-lg border py-2 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-[#0F2942] bg-[#0F2942] text-white'
                      : 'border-[#0F2942]/20 bg-white text-[#0F2942] hover:bg-[#F3F8FB]'
                  }`}
                >
                  {g.name}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs text-[#4A5568]">
            目前基地：
            <span className="font-semibold text-[#2A9D8F]">
              {LANDMARKS[groups[activeGroupId].selectedLandmark].name}
            </span>
          </p>
        </div>

        {/* Tag 2: Portfolio Whitepaper Export */}
        <div className="mt-5 rounded-xl border border-[#0F2942]/15 bg-[#F3F8FB] p-4">
          <div className="mb-2 text-xs font-bold text-[#0F2942]">
            標籤 2 · 匯出學習歷程（四組 AR 建築白皮書）
          </div>
          <p className="mb-3 text-xs text-[#4A5568]">
            完整彙整基地選址、美學筆記、六大維度規劃書與實景 AR 建築提案。
          </p>

          <div className="mb-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setExportScope('all')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                exportScope === 'all'
                  ? 'bg-[#2A9D8F] text-white'
                  : 'bg-white text-[#4A5568] border border-[#0F2942]/15'
              }`}
            >
              全班四組一次匯出
            </button>
            {GROUP_META.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setExportScope(g.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  exportScope === g.id
                    ? 'bg-[#2A9D8F] text-white'
                    : 'bg-white text-[#4A5568] border border-[#0F2942]/15'
                }`}
              >
                {g.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                exportGroupsA4Html(
                  groups,
                  exportScope === 'all' ? undefined : exportScope
                )
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0F2942]/25 bg-white px-3 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#2A9D8F]/10"
            >
              <FileText className="h-3.5 w-3.5 text-[#2A9D8F]" />
              A4 HTML 報告
            </button>
            <button
              type="button"
              onClick={() =>
                exportGroupsJson(
                  groups,
                  exportScope === 'all' ? undefined : exportScope
                )
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0F2942]/25 bg-white px-3 py-2 text-xs font-semibold text-[#0F2942] hover:bg-[#2A9D8F]/10"
            >
              <FileJson className="h-3.5 w-3.5 text-[#F4A261]" />
              JSON 備份
            </button>
          </div>
        </div>

        {/* Enter Outpost / Lab CTAs */}
        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={onGoToOutpost}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#193d61]"
          >
            <Compass className="h-4 w-4 text-[#F4A261]" />
            前往「登島前哨站」動物快測與報到
          </button>
          <button
            type="button"
            onClick={() =>
              onQuickEnterMap(
                focusedIsland && focusedIsland !== 'main' ? focusedIsland : undefined
              )
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#2A9D8F] bg-white px-5 py-2.5 text-xs font-semibold text-[#0F2942] transition-colors hover:bg-[#2A9D8F]/10"
          >
            <Download className="h-3.5 w-3.5 text-[#2A9D8F]" />
            直接進入 {groups[activeGroupId].groupName} 網頁地圖沙盤
          </button>
        </div>
      </aside>
    </div>
  );
}
