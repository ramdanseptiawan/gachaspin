import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Dices, FolderOpen, GripVertical, Plus, Save, Sparkles, X, Video, Square, Download, Share2, Trash2, Shuffle, ArrowDownAZ, Play, Heart } from 'lucide-react';
import qrisImage from './qris.jpeg';

const DEFAULT_ITEMS = [
];

const PALETTE = [0xff5d52, 0x4d8cff, 0xffc934, 0x43d68f, 0xa779ff, 0xff8a49];
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const smoothstep = (t) => {
  const value = clamp(t, 0, 1);
  return value * value * (3 - 2 * value);
};
const colorToCss = (color) => `#${color.toString(16).padStart(6, '0')}`;

function seededRandom(seed = 1) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function makeCanvasTexture(draw, { color = false, repeat = [1, 1], anisotropy = 1, size = [256, 256] } = {}) {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = size;
  const context = canvas.getContext('2d');
  draw(context, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(...repeat);
  texture.anisotropy = anisotropy;
  if (color) texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeMaterialLibrary(anisotropy) {
  const textures = [];
  const texture = (draw, options) => {
    const next = makeCanvasTexture(draw, { anisotropy, ...options });
    textures.push(next);
    return next;
  };
  const paintColor = texture((context, width, height) => {
    const random = seededRandom(14);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    for (let index = 0; index < 1750; index += 1) {
      const shade = 220 + Math.floor(random() * 35);
      context.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${0.02 + random() * 0.055})`;
      const size = random() < 0.9 ? 1 : 2;
      context.fillRect(random() * width, random() * height, size, size);
    }
  }, { color: true, repeat: [2.4, 2.4] });
  const paintRoughness = texture((context, width, height) => {
    const random = seededRandom(53);
    context.fillStyle = '#d6d6d6';
    context.fillRect(0, 0, width, height);
    for (let index = 0; index < 750; index += 1) {
      const value = 184 + Math.floor(random() * 50);
      context.fillStyle = `rgb(${value}, ${value}, ${value})`;
      context.fillRect(random() * width, random() * height, 1, 1);
    }
  }, { repeat: [2.4, 2.4] });
  const microBump = texture((context, width, height) => {
    const random = seededRandom(91);
    context.fillStyle = '#808080';
    context.fillRect(0, 0, width, height);
    for (let index = 0; index < 3800; index += 1) {
      const value = 104 + Math.floor(random() * 48);
      context.fillStyle = `rgb(${value}, ${value}, ${value})`;
      context.fillRect(random() * width, random() * height, 1, 1);
    }
  }, { repeat: [3.4, 3.4] });
  const brushedMetal = texture((context, width, height) => {
    const random = seededRandom(208);
    const gradient = context.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, '#a5b3be');
    gradient.addColorStop(0.26, '#f3f7f7');
    gradient.addColorStop(0.54, '#99aab8');
    gradient.addColorStop(0.78, '#e4edf0');
    gradient.addColorStop(1, '#a1b0bb');
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
    for (let index = 0; index < 720; index += 1) {
      const value = 120 + Math.floor(random() * 110);
      context.fillStyle = `rgba(${value}, ${value + 8}, ${Math.min(value + 14, 255)}, ${0.05 + random() * 0.16})`;
      context.fillRect(0, random() * height, width, 1);
    }
  }, { color: true, repeat: [1.2, 2.8] });
  const metalRoughness = texture((context, width, height) => {
    const random = seededRandom(451);
    context.fillStyle = '#b6b6b6';
    context.fillRect(0, 0, width, height);
    for (let index = 0; index < 420; index += 1) {
      const value = 137 + Math.floor(random() * 68);
      context.fillStyle = `rgb(${value}, ${value}, ${value})`;
      context.fillRect(0, random() * height, width, 1);
    }
  }, { repeat: [1.2, 2.8] });
  const label = texture((context, width, height) => {
    const random = seededRandom(827);
    context.fillStyle = '#f7e7b1';
    context.fillRect(0, 0, width, height);
    for (let index = 0; index < 580; index += 1) {
      const value = 152 + Math.floor(random() * 58);
      context.fillStyle = `rgba(${value}, ${value - 16}, ${Math.max(value - 57, 0)}, ${0.055 + random() * 0.08})`;
      context.fillRect(random() * width, random() * height, 1, 1);
    }
    context.fillStyle = '#21304a';
    context.font = '700 56px Arial, sans-serif';
    context.textAlign = 'center';
    context.fillText('GACHA', width / 2, 78);
    context.font = '600 19px Arial, sans-serif';
    context.letterSpacing = '3px';
    context.fillText('RANDOM  /  03', width / 2, 116);
    context.strokeStyle = 'rgba(33, 48, 74, 0.5)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(72, 143);
    context.lineTo(width - 72, 143);
    context.stroke();
  }, { color: true, size: [512, 192] });

  const lacquer = (color, roughness = 0.28) => new THREE.MeshPhysicalMaterial({
    color,
    map: paintColor,
    roughnessMap: paintRoughness,
    bumpMap: microBump,
    bumpScale: 0.012,
    roughness,
    metalness: 0.06,
    clearcoat: 0.68,
    clearcoatRoughness: 0.2,
  });
  const capsulePlastic = (color) => new THREE.MeshPhysicalMaterial({
    color,
    map: paintColor,
    roughnessMap: paintRoughness,
    bumpMap: microBump,
    bumpScale: 0.008,
    roughness: 0.25,
    metalness: 0,
    clearcoat: 0.72,
    clearcoatRoughness: 0.13,
  });
  const chrome = new THREE.MeshStandardMaterial({
    color: 0xe5edf1,
    map: brushedMetal,
    roughnessMap: metalRoughness,
    bumpMap: microBump,
    bumpScale: 0.007,
    roughness: 0.26,
    metalness: 0.92,
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x27343f,
    map: brushedMetal,
    roughnessMap: metalRoughness,
    bumpMap: microBump,
    bumpScale: 0.008,
    roughness: 0.31,
    metalness: 0.76,
  });

  return { lacquer, capsulePlastic, chrome, darkMetal, label, textures };
}

function capsule(color, scale = 1, materials) {
  const group = new THREE.Group();
  const radius = 0.24 * scale;
  const top = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    materials.capsulePlastic(color),
  );
  top.position.y = radius * 0.16;
  const lower = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 22, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    materials.capsulePlastic(color),
  );
  lower.position.y = -radius * 0.16;
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.005, 0.018 * scale, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xf9f9f4, roughness: 0.3, metalness: 0.08 }),
  );
  band.rotation.x = Math.PI / 2;
  group.add(top, lower, band);
  group.userData.radius = radius;
  return group;
}

function setCapsuleColor(group, color) {
  group.children.slice(0, 2).forEach((part) => part.material.color.setHex(color));
}

function addRoundedBox(parent, size, position, color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(size[0], size[1], size[2]),
    new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.12 }),
  );
  mesh.position.set(...position);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeBallSet(count, materials) {
  const group = new THREE.Group();
  const ballData = [];
  const levels = Math.ceil(count / 8);
  const baseScale = clamp(0.87 - Math.max(0, count - 16) * 0.012, 0.48, 0.87);

  for (let i = 0; i < count; i += 1) {
    const layer = Math.floor(i / 8);
    const slot = i % 8;
    const angle = slot * (Math.PI / 4) + (layer % 2) * (Math.PI / 8);
    const ringRadius = count === 1 ? 0 : (count <= 4 ? 0.42 : 0.68);
    const scale = baseScale * (0.92 + (i % 3) * 0.04);
    const ball = capsule(PALETTE[i % PALETTE.length], scale, materials);
    const y = levels <= 1 ? -0.6 : THREE.MathUtils.lerp(-0.68, 0.9, layer / (levels - 1));
    ball.position.set(Math.cos(angle) * ringRadius, y, Math.sin(angle) * ringRadius);
    ball.rotation.set((i * 0.71) % Math.PI, i * 0.88, (i * 0.39) % Math.PI);
    group.add(ball);
    ballData.push({ mesh: ball, base: ball.position.clone(), phase: i * 0.58, rot: ball.rotation.clone() });
  }
  return { group, ballData };
}

function makeMachine(ballCount, materials) {
  const root = new THREE.Group();
  const chrome = materials.chrome;
  const red = materials.lacquer(0xf25239, 0.3);
  const redDark = materials.lacquer(0xaa2e2d, 0.37);
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xb9e9ff,
    transparent: true,
    opacity: 0.2,
    transmission: 0.76,
    roughness: 0.06,
    metalness: 0.02,
    ior: 1.45,
    thickness: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const capRed = materials.lacquer(0xf25b43, 0.25);
  const capRedDark = materials.lacquer(0xa92f2d, 0.32);

  const base = addRoundedBox(root, [3.35, 1.24, 1.85], [0, -1.72, 0], 0xf25239);
  base.material = red;
  const lowerLip = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.82, 0.18, 48), chrome);
  lowerLip.scale.z = 0.57;
  lowerLip.position.y = -2.34;
  root.add(lowerLip);
  const topPlate = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.48, 0.18, 48), redDark);
  topPlate.scale.z = 0.59;
  topPlate.position.y = -1.04;
  root.add(topPlate);

  const chamber = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 2.32, 48, 1, true), glass);
  chamber.position.y = 0.2;
  root.add(chamber);
  const chamberFloor = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.08, 48), chrome);
  chamberFloor.position.y = -0.95;
  root.add(chamberFloor);
  // Jar-like neck and a stepped screw-top cap. The rings are horizontal
  // (rather than facing forward) so they stay natural from every rotation.
  const glassNeck = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.36, 0.24, 48, 1, true), glass);
  glassNeck.position.y = 1.42;
  root.add(glassNeck);
  const glassCollar = new THREE.Mesh(new THREE.TorusGeometry(1.29, 0.035, 8, 48), chrome);
  glassCollar.rotation.x = Math.PI / 2;
  glassCollar.position.y = 1.5;
  root.add(glassCollar);
  const capSeal = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.1, 48), capRedDark);
  capSeal.position.y = 1.51;
  root.add(capSeal);
  const capSkirt = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.52, 0.17, 48), capRed);
  capSkirt.position.y = 1.59;
  root.add(capSkirt);
  const capLip = new THREE.Mesh(new THREE.TorusGeometry(1.51, 0.045, 10, 48), capRedDark);
  capLip.rotation.x = Math.PI / 2;
  capLip.position.y = 1.52;
  root.add(capLip);
  const capShoulder = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.48, 0.18, 48), capRed);
  capShoulder.position.y = 1.76;
  root.add(capShoulder);
  const capCrown = new THREE.Mesh(
    new THREE.SphereGeometry(1.25, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    capRed,
  );
  capCrown.scale.y = 0.22;
  capCrown.position.y = 1.84;
  root.add(capCrown);
  const capTopRidge = new THREE.Mesh(new THREE.TorusGeometry(1.19, 0.025, 8, 48), capRedDark);
  capTopRidge.rotation.x = Math.PI / 2;
  capTopRidge.position.y = 1.88;
  root.add(capTopRidge);

  const { group: balls, ballData } = makeBallSet(ballCount, materials);
  root.add(balls);

  const lever = new THREE.Group();
  lever.position.set(0.78, -1.59, 1.03);
  const leverBack = addRoundedBox(lever, [1.18, 0.7, 0.16], [0, 0, 0], 0x9f2b2a);
  leverBack.material = materials.lacquer(0xb83831, 0.35);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 36), chrome);
  dial.rotation.x = Math.PI / 2;
  dial.position.set(-0.15, 0, 0.12);
  lever.add(dial);
  const crank = new THREE.Group();
  crank.position.set(-0.15, 0, 0.2);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.09), chrome);
  arm.position.x = 0.3;
  const grip = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 18), red);
  grip.position.x = 0.62;
  crank.add(arm, grip);
  lever.add(crank);
  root.add(lever);

  const chute = new THREE.Group();
  chute.position.set(-0.73, -1.65, 1.02);
  const slot = addRoundedBox(chute, [1.04, 0.42, 0.14], [0, 0.13, 0], 0x1b2933);
  slot.material = materials.darkMetal;
  // A recessed opening gives the dispensed capsule a clear place to emerge
  // from before it drops onto the tray.
  const hole = new THREE.Mesh(
    new THREE.CircleGeometry(0.3, 32),
    new THREE.MeshStandardMaterial({ color: 0x060b12, roughness: 0.86, metalness: 0.04 }),
  );
  hole.scale.y = 0.68;
  hole.position.set(0, 0.13, 0.076);
  chute.add(hole);
  const holeRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.305, 0.034, 8, 32),
    chrome,
  );
  holeRim.scale.y = 0.68;
  holeRim.position.set(0, 0.13, 0.084);
  chute.add(holeRim);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.1, 0.2), chrome);
  lip.position.set(0, -0.12, 0.1);
  chute.add(lip);
  root.add(chute);

  const label = addRoundedBox(root, [0.92, 0.42, 0.05], [0, -2.1, 1.0], 0xffefc1);
  label.material = new THREE.MeshStandardMaterial({ color: 0xffefc1, roughness: 0.7, metalness: 0 });
  const labelPrint = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.3),
    new THREE.MeshStandardMaterial({ map: materials.label, roughness: 0.84, metalness: 0 }),
  );
  labelPrint.position.set(0, -2.1, 1.028);
  root.add(labelPrint);
  const winner = capsule(PALETTE[0], 1.05, materials);
  winner.visible = false;
  root.add(winner);
  root.scale.setScalar(0.7);
  return { root, balls, ballData, lever, crank, winner, materials };
}

function createCapsuleBody(rapier, world, entry) {
  const body = world.createRigidBody(
    rapier.RigidBodyDesc.dynamic()
      .setTranslation(entry.base.x, entry.base.y, entry.base.z)
      .setRotation(entry.mesh.quaternion)
      .setLinearDamping(2.15)
      .setAngularDamping(2.8)
      .setCcdEnabled(true)
      .setCanSleep(true),
  );
  world.createCollider(
    rapier.ColliderDesc.ball(entry.mesh.userData.radius * 0.84)
      .setMass(0.35)
      .setFriction(0.82)
      .setRestitution(0.18),
    body,
  );
  return body;
}

function createCapsulePhysics(rapier, machine) {
  const world = new rapier.World({ x: 0, y: -8.8, z: 0 });
  const fixedBody = world.createRigidBody(rapier.RigidBodyDesc.fixed());
  const addCollider = (desc, position, angle = 0) => {
    desc.setTranslation(position.x, position.y, position.z);
    if (angle) desc.setRotation({ x: 0, y: Math.sin(angle / 2), z: 0, w: Math.cos(angle / 2) });
    world.createCollider(desc, fixedBody);
  };

  addCollider(
    rapier.ColliderDesc.cuboid(1.28, 0.07, 1.28).setFriction(0.88).setRestitution(0.16),
    { x: 0, y: -0.89, z: 0 },
  );
  // It sits behind the visual lid. Without this ceiling, repeated upward impulses
  // can launch capsules through the open top of the simulated container.
  addCollider(rapier.ColliderDesc.cuboid(1.25, 0.08, 1.25).setRestitution(0.04), { x: 0, y: 1.32, z: 0 });
  for (let index = 0; index < 20; index += 1) {
    const angle = (index / 20) * Math.PI * 2;
    const radius = 1.23;
    addCollider(
      rapier.ColliderDesc.cuboid(0.075, 1.15, 0.23).setFriction(0.74).setRestitution(0.12),
      { x: Math.cos(angle) * radius, y: 0.2, z: Math.sin(angle) * radius },
      -angle,
    );
  }

  const bodies = machine.ballData.map((entry) => createCapsuleBody(rapier, world, entry));
  return { rapier, world, bodies, accumulator: 0 };
}

function agitateCapsules(physics, now, mixProgress) {
  const time = now * 0.001;
  const intensity = 1 - mixProgress * 0.26;

  physics.bodies.forEach((body, index) => {
    const phase = index * 1.73;
    const position = body.translation();
    const radius = Math.hypot(position.x, position.z) || 1;
    const tangentX = -position.z / radius;
    const tangentZ = position.x / radius;
    const sideToSide = Math.sin(time * 13.6 + phase) + Math.sin(time * 21.4 - phase * 0.7) * 0.42;
    const frontToBack = Math.cos(time * 12.1 - phase * 1.18) + Math.sin(time * 18.8 + phase) * 0.36;
    const floorBoost = clamp((-0.25 - position.y) / 0.62, 0, 1);
    const liftPulse = Math.max(0, Math.sin(time * 17.4 + phase * 1.31));

    // This approximates a hand-shaken drum: varying sideways acceleration,
    // a gentle circulating current, and upward pulses from the base. Gravity
    // handles the downward phase, while the colliders create the rebounds.
    const impulse = {
      x: (sideToSide * 0.16 + tangentX * 0.12 + Math.sin(time * 8.7 + phase) * 0.05) * intensity,
      y: (0.07 + liftPulse * 0.22 + floorBoost * 0.1) * intensity,
      z: (frontToBack * 0.16 + tangentZ * 0.12 + Math.cos(time * 9.3 - phase) * 0.05) * intensity,
    };
    body.applyImpulse(impulse, true);
    body.applyTorqueImpulse({
      x: (frontToBack * 0.035 + tangentX * 0.022) * intensity,
      y: (sideToSide * 0.052 + tangentZ * 0.026) * intensity,
      z: (sideToSide * 0.035 - tangentX * 0.022) * intensity,
    }, true);
  });
}

function replaceCapsules(machine, physics, count) {
  if (machine.ballData.length === count) return;
  machine.root.remove(machine.balls);
  machine.balls.traverse((child) => {
    if (!child.isMesh) return;
    child.geometry.dispose();
    const meshMaterials = Array.isArray(child.material) ? child.material : [child.material];
    meshMaterials.forEach((material) => material.dispose());
  });
  const next = makeBallSet(count, machine.materials);
  machine.balls = next.group;
  machine.ballData = next.ballData;
  machine.root.add(machine.balls);
  if (!physics) return;
  physics.bodies.forEach((body) => physics.world.removeRigidBody(body));
  physics.bodies = machine.ballData.map((entry) => createCapsuleBody(physics.rapier, physics.world, entry));
}

export default function GachaSpinMachine() {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const physicsRef = useRef(null);
  const spinRef = useRef({ active: false, start: 0, duration: 3900, index: 0 });
  const [itemsText, setItemsText] = useState(DEFAULT_ITEMS.join('\n'));
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [resultColor, setResultColor] = useState(colorToCss(PALETTE[0]));
  const [history, setHistory] = useState([]);
  const [showQris, setShowQris] = useState(false);
  
  // Screen Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  const items = useMemo(() => itemsText.split('\n').map((item) => item.trim()).filter(Boolean), [itemsText]);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const handleSave = () => {
    const data = JSON.stringify({ items: itemsRef.current }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    
    const timeStr = new Date().toISOString().replace(/[:.]/g, '-');
    a.download = `gachaspin-list-${timeStr}.json`;
    
    a.click();
    URL.revokeObjectURL(url);
  };

  const removeItemAndClose = () => {
    setItemsText((current) => {
      let activeIndex = -1;
      return current
        .split('\n')
        .filter((line) => {
          if (!line.trim()) return false;
          activeIndex += 1;
          return activeIndex !== spinRef.current.index;
        })
        .join('\n');
    });
    setResult(null);
  };

  const handleLoad = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.items && Array.isArray(data.items)) {
          setItemsText(data.items.join('\n'));
        }
      } catch (err) {
        console.error('Gagal membaca file JSON', err);
      }
    };
    reader.readAsText(file);
    event.target.value = null;
  };

  const handleSort = () => {
    setItemsText((current) => {
      const lines = current.split('\n');
      const nonEmpty = lines.filter((line) => line.trim());
      nonEmpty.sort((a, b) => a.localeCompare(b));
      return nonEmpty.join('\n') + (current.endsWith('\n') ? '\n' : '');
    });
  };

  const handleShuffle = () => {
    setItemsText((current) => {
      const lines = current.split('\n');
      const nonEmpty = lines.filter((line) => line.trim());
      for (let i = nonEmpty.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [nonEmpty[i], nonEmpty[j]] = [nonEmpty[j], nonEmpty[i]];
      }
      return nonEmpty.join('\n') + (current.endsWith('\n') ? '\n' : '');
    });
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'browser' },
        audio: false,
      });
      
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      mediaRecorderRef.current = mediaRecorder;
      recordedChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedVideoUrl(url);
        setIsRecording(false);
        stream.getTracks().forEach((track) => track.stop());
        
        // Otomatis download setelah selesai
        const a = document.createElement('a');
        a.href = url;
        a.download = `gachaspin-result-${new Date().toISOString().replace(/[:.]/g, '-')}.webm`;
        a.click();
      };
      
      stream.getVideoTracks()[0].onended = () => {
        if (mediaRecorder.state !== 'inactive') {
          mediaRecorder.stop();
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordedVideoUrl(null);
    } catch (err) {
      console.error('Error starting screen record:', err);
      alert(`Gagal memulai rekaman: ${err.message}. Pastikan Anda memberikan izin dan browser Anda mendukung fitur ini.`);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
  };

  const downloadVideo = () => {
    if (!recordedVideoUrl) return;
    const a = document.createElement('a');
    a.href = recordedVideoUrl;
    a.download = `gachaspin-result-${new Date().toISOString().replace(/[:.]/g, '-')}.webm`;
    a.click();
  };

  const shareVideo = async () => {
    if (!recordedChunksRef.current.length) return;
    const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
    const file = new File([blob], 'gachaspin-result.webm', { type: 'video/webm' });
    
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Hasil Tarikan GachaSpin',
          text: 'Ini hasil tarikan gachaspin saya!',
          files: [file]
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      alert('Browser Anda tidak mendukung fitur share file video secara langsung. Silakan gunakan tombol Download.');
    }
  };

  const beginSpin = () => {
    const activeItems = itemsRef.current;
    if (spinRef.current.active || !activeItems.length) return;
    const index = Math.floor(Math.random() * activeItems.length);
    const color = PALETTE[(activeItems.length - 1) % PALETTE.length];
    if (sceneRef.current) setCapsuleColor(sceneRef.current.winner, color);
    spinRef.current = {
      active: true,
      start: performance.now(),
      duration: 4200,
      index,
      item: activeItems[index],
      color,
      nextImpulseAt: 0,
      dispensed: false,
    };
    setResult(null);
    setIsSpinning(true);
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0.05, 8.9);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    mount.appendChild(renderer.domElement);

    // A small studio environment gives the metal, lacquer, and glass real
    // reflections without relying on a large external HDR download.
    const textureLibrary = makeMaterialLibrary(renderer.capabilities.getMaxAnisotropy());
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnvironment = new RoomEnvironment();
    const environmentTarget = pmremGenerator.fromScene(roomEnvironment, 0.04);
    scene.environment = environmentTarget.texture;

    scene.add(new THREE.HemisphereLight(0xfff0d2, 0x1d3154, 2.2));
    const key = new THREE.DirectionalLight(0xffe2b7, 3.4);
    key.position.set(4, 6, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const rim = new THREE.PointLight(0x7bb2ff, 18, 10, 2);
    rim.position.set(-3, 1.8, -2);
    scene.add(rim);
    const warm = new THREE.PointLight(0xff7449, 12, 8, 2);
    warm.position.set(2, -1, 3);
    scene.add(warm);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(4.7, 64), new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.34 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.48;
    floor.receiveShadow = true;
    scene.add(floor);

    const machine = makeMachine(itemsRef.current.length, textureLibrary);
    scene.add(machine.root);
    sceneRef.current = machine;
    let physics = null;
    let disposed = false;
    import('@dimforge/rapier3d-compat')
      .then(({ default: rapier }) => rapier.init().then(() => rapier))
      .then((rapier) => {
        if (!disposed) {
          physics = createCapsulePhysics(rapier, machine);
          physicsRef.current = physics;
        }
      })
      .catch(() => {
        // The visual animation still works if WebAssembly cannot initialize.
        physics = null;
      });
    let raf = 0;
    let last = performance.now();
    let rotY = 0;
    let targetY = 0;
    let pointerDown = false;
    let lastX = 0;
    let moved = false;

    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      const isCompactViewport = width <= 540;
      // A narrower canvas needs a little more breathing room around the
      // machine; otherwise the large desktop framing can be cropped on phones.
      machine.root.scale.setScalar(isCompactViewport ? 0.61 : 0.7);
      camera.fov = isCompactViewport ? 35 : 32;
      camera.position.set(0, isCompactViewport ? -0.03 : 0.05, isCompactViewport ? 9.4 : 8.9);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isCompactViewport ? 1.5 : 2));
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const onDown = (event) => { pointerDown = true; moved = false; lastX = event.clientX; mount.setPointerCapture?.(event.pointerId); };
    const onMove = (event) => {
      if (!pointerDown) return;
      const delta = event.clientX - lastX;
      if (Math.abs(delta) > 2) moved = true;
      targetY += delta * 0.012;
      lastX = event.clientX;
    };
    const onUp = () => {
      // The listener lives on window so a drag can finish outside the canvas.
      // Only dispense when this interaction actually began on the 3D machine.
      if (!pointerDown) return;
      pointerDown = false;
      if (!moved) beginSpin();
    };
    mount.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('resize', resize);
    resize();

    const animate = (now) => {
      const elapsed = Math.min(0.04, (now - last) / 1000);
      last = now;
      const spinning = spinRef.current;
      const t = spinning.active ? clamp((now - spinning.start) / spinning.duration, 0, 1) : 0;
      const mixProgress = clamp(t / 0.68, 0, 1);
      const shake = spinning.active ? Math.sin(now * 0.021) * (1 - mixProgress * 0.7) * 0.1 : 0;
      rotY += (targetY - rotY) * Math.min(1, elapsed * 7);
      machine.root.rotation.y = rotY + shake;
      machine.root.rotation.x = Math.sin(now * 0.00075) * 0.008 + (spinning.active ? Math.cos(now * 0.026) * 0.025 * (1 - mixProgress) : 0);
      machine.crank.rotation.z = spinning.active ? -mixProgress * Math.PI * 8.2 : Math.sin(now * 0.0012) * 0.045;
      machine.lever.rotation.z = spinning.active ? Math.sin(mixProgress * Math.PI * 8.2) * 0.075 : 0;

      if (physics) {
        try {
          physics.accumulator = Math.min(physics.accumulator + elapsed, 0.1);
          while (physics.accumulator >= 1 / 60) {
            physics.world.timestep = 1 / 60;
            physics.world.step();
            physics.accumulator -= 1 / 60;
          }
          physics.bodies.forEach((body) => {
            const velocity = body.linvel();
            const horizontalSpeed = Math.hypot(velocity.x, velocity.z);
            const horizontalScale = horizontalSpeed > 2.7 ? 2.7 / horizontalSpeed : 1;
            const verticalSpeed = clamp(velocity.y, -3.2, 2.65);
            if (horizontalScale !== 1 || verticalSpeed !== velocity.y) {
              body.setLinvel({
                x: velocity.x * horizontalScale,
                y: verticalSpeed,
                z: velocity.z * horizontalScale,
              }, true);
            }
          });
          if (spinning.active && t < 0.68 && now >= spinning.nextImpulseAt) {
            agitateCapsules(physics, now, mixProgress);
            spinning.nextImpulseAt = now + 72;
          }
          machine.ballData.forEach((entry, index) => {
            const position = physics.bodies[index].translation();
            const rotation = physics.bodies[index].rotation();
            entry.mesh.position.set(position.x, position.y, position.z);
            entry.mesh.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
          });
        } catch (error) {
          console.error("Physics engine crashed, falling back to basic animation.", error);
          physics = null;
          if (physicsRef) physicsRef.current = null;
        }
      }
      
      if (!physics) {
        machine.ballData.forEach((entry, i) => {
          const orbit = now * 0.001 + entry.phase;
          entry.mesh.position.y = entry.base.y + Math.sin(orbit + i) * 0.013;
        });
      }
      if (spinning.active && t > 0.68) {
        const fly = smoothstep((t - 0.68) / 0.32);
        // The capsule first bursts upward from the opening, falls onto the
        // tray, and then does one smaller rebound before coming to rest.
        const landingAt = 0.7;
        const launchProgress = clamp(fly / landingAt, 0, 1);
        const bounceProgress = clamp((fly - landingAt) / (1 - landingAt), 0, 1);
        const launchY = -1.52 - launchProgress * 1.38
          + Math.sin(launchProgress * Math.PI) * 0.72;
        const exitY = fly < landingAt
          ? launchY
          : -2.9 + Math.sin(bounceProgress * Math.PI) * 0.28;
        machine.winner.visible = true;
        machine.winner.position.set(-0.72 + fly * 0.68, exitY, 1.08 + fly * 1);
        machine.winner.rotation.set(fly * Math.PI * 3.3, fly * Math.PI * 1.7, fly * Math.PI * 1.4);
        machine.winner.scale.setScalar(0.9 + fly * 0.24);

        // Remove the selected ball logic is now handled in the result card.
        if (fly >= 0.3 && !spinning.dispensed) {
          spinning.dispensed = true;
        }
      } else if (!spinning.active) {
        machine.winner.visible = false;
      }
      if (spinning.active && t >= 1) {
        const selected = spinning.item || 'Pilihan rahasia';
        spinning.active = false;
        machine.winner.visible = false;
        setIsSpinning(false);
        setResult(selected);
        setResultColor(colorToCss(spinning.color));
        setHistory((old) => [...old, { text: selected, colorCss: colorToCss(spinning.color) }].slice(-6));
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(raf);
      mount.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', resize);
      disposed = true;
      try {
        physics?.world.free();
      } catch (err) {
        console.error("Error freeing physics world:", err);
      }
      physicsRef.current = null;
      const geometries = new Set();
      const sceneMaterials = new Set();
      scene.traverse((child) => {
        if (!child.isMesh) return;
        if (child.geometry && !geometries.has(child.geometry)) {
          geometries.add(child.geometry);
          child.geometry.dispose();
        }
        const meshMaterials = Array.isArray(child.material) ? child.material : [child.material];
        meshMaterials.forEach((material) => {
          if (!sceneMaterials.has(material)) {
            sceneMaterials.add(material);
            material.dispose();
          }
        });
      });
      textureLibrary.textures.forEach((texture) => texture.dispose());
      environmentTarget.dispose();
      pmremGenerator.dispose();
      roomEnvironment.traverse((child) => {
        if (!child.isMesh) return;
        child.geometry.dispose();
        const meshMaterials = Array.isArray(child.material) ? child.material : [child.material];
        meshMaterials.forEach((material) => material.dispose());
      });
      renderer.dispose();
      mount.replaceChildren();
    };
  }, []);

  useEffect(() => {
    if (sceneRef.current) replaceCapsules(sceneRef.current, physicsRef.current, items.length);
  }, [items.length]);

  return (
    <main className="gachaspin-app">
      <header className="g-header">
        <a className="g-logo" href="#top" aria-label="Gasha Studio"><span>G</span> GACHASPIN</a>
        <p>RANDOMIZER / 03</p>
        <div className="g-status">
          {isRecording ? (
            <button className="record-btn is-recording" onClick={stopRecording}>
              <Square size={12} fill="currentColor" /> HENTIKAN REKAMAN
            </button>
          ) : (
            <button className="record-btn" onClick={startRecording}>
              <Video size={12} /> REKAM LAYAR
            </button>
          )}
          <button className="record-btn" onClick={() => setShowQris(true)}>
            <Heart size={12} /> KONTRIBUSI
          </button>
        </div>
      </header>
      <section className="g-layout" id="top">
        <section className="g-copy">
          <p className="kicker"><Sparkles size={13} /> PLAYFUL DECISION MAKER</p>
          <h1>Biarkan kapsul<br /><em>memilih untukmu.</em></h1>
          <p className="description">Masukkan ide, putar mesin, dan biarkan sedikit kejutan memutuskan langkah berikutnya.</p>
          <div className="stats"><span><b>{items.length}</b> PILIHAN</span><span><b>{history.length}</b> KAPSUL KELUAR</span></div>
        </section>
        <section className="machine-stage" aria-label="Mesin gachaspin interaktif">
          <div className="stage-orbit orbit-one" /><div className="stage-orbit orbit-two" />
          <div className="stage-chip"><GripVertical size={13} /> DRAG TO LOOK AROUND</div>
          <div className="three-mount" ref={mountRef} />
          <button className="lever-hint" type="button" onClick={beginSpin} disabled={isSpinning || !items.length}><Play size={17} fill="currentColor" /> {isSpinning ? 'MENGACAK...' : 'PUTAR TUAS'}</button>
        </section>
        <aside className="control-card">
          <div className="control-heading"><span>01 / ISI KAPSUL</span><small>{items.length} item aktif</small></div>
          <div className="list-actions">
            <button type="button" onClick={handleSave} className="secondary-btn" disabled={isSpinning}><Save size={12} /> SIMPAN</button>
            <label className={`secondary-btn ${isSpinning ? 'disabled' : ''}`}>
              <FolderOpen size={12} /> MUAT
              <input type="file" accept=".json" onChange={handleLoad} style={{ display: 'none' }} disabled={isSpinning} />
            </label>
            <button type="button" onClick={handleSort} className="secondary-btn" disabled={isSpinning}><ArrowDownAZ size={12} /> URUTKAN</button>
            <button type="button" onClick={handleShuffle} className="secondary-btn" disabled={isSpinning}><Shuffle size={12} /> ACAK</button>
          </div>
          <label htmlFor="ideas">Satu pilihan di setiap baris</label>
          <textarea id="ideas" value={itemsText} onChange={(event) => setItemsText(event.target.value)} placeholder="Tulis pilihanmu di sini..." spellCheck="false" disabled={isSpinning} />
          <button className="spin-button" type="button" onClick={beginSpin} disabled={isSpinning || !items.length}>
            <Dices size={20} /><span>{isSpinning ? 'KAPSUL SEDANG DIACAK' : 'PUTAR & PILIH SATU'}</span><b>↗</b>
          </button>
          <p className="control-note"><Plus size={12} /> Kapsul yang keluar otomatis dihapus dari pilihan aktif dan ditandai di bawah.</p>
          {history.length > 0 && <div className="history"><span>SUDAH KELUAR</span>{history.map((entry, index) => <p key={`${entry.text}-${index}`}><i style={{ background: entry.colorCss }} />✓ {entry.text}</p>)}</div>}
        </aside>
      </section>
      <footer>MADE FOR SMALL, DELIGHTFUL DECISIONS <span>✦</span> CLICK THE MACHINE OR THE BUTTON TO PLAY</footer>
      <div className={`result-overlay ${result ? 'is-open' : ''}`} role="dialog" aria-modal="true" aria-hidden={!result}>
        <div className="result-card" style={{ '--capsule-color': resultColor }}>
          <button className="close-result" type="button" onClick={() => setResult(null)} aria-label="Tutup hasil"><X size={18} /></button>
          <div className="result-capsule"><span /><span /></div>
          <p>KAPSULMU BERKATA</p>
          <h2>{result}</h2>
          
          {isRecording && (
            <button className="action-btn stop-record-btn" type="button" onClick={stopRecording}>
              <Square size={16} fill="currentColor" /> HENTIKAN REKAMAN
            </button>
          )}

          {recordedVideoUrl && !isRecording && (
            <div className="video-actions">
              <button className="action-btn download-btn" type="button" onClick={downloadVideo}>
                <Download size={16} /> DOWNLOAD BUKTI
              </button>
              <button className="action-btn share-btn" type="button" onClick={shareVideo}>
                <Share2 size={16} /> SHARE BUKTI
              </button>
            </div>
          )}

          <div className="result-actions">
            <button className="action-btn remove-btn" type="button" onClick={removeItemAndClose}>
              <Trash2 size={16} /> HAPUS
            </button>
            <button className="action-btn ok-btn" type="button" onClick={() => setResult(null)}>
              <X size={16} /> TUTUP
            </button>
          </div>
        </div>
      </div>

      <div className={`result-overlay ${showQris ? 'is-open' : ''}`} role="dialog" aria-modal="true" aria-hidden={!showQris}>
        <div className="result-card" style={{ '--capsule-color': '#4CAF50', maxWidth: '320px' }}>
          <button className="close-result" type="button" onClick={() => setShowQris(false)} aria-label="Tutup"><X size={18} /></button>
          <p>TERIMA KASIH ATAS DUKUNGANMU</p>
          <h2>Kontribusi</h2>
          <img src={qrisImage} alt="QRIS Kontribusi" style={{ width: '100%', borderRadius: '12px', marginTop: '16px', border: '2px solid rgba(255,255,255,0.1)' }} />
          <div className="result-actions" style={{ marginTop: '24px' }}>
            <button className="action-btn ok-btn" type="button" onClick={() => setShowQris(false)} style={{ width: '100%' }}>
              <X size={16} /> TUTUP
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
