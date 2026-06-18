import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

let photoData = [
  {
    id: "bench-front",
    title: "Bench front",
    file: "./assets/photos/oil-pan-bench-front.jpeg",
    caption: "Removed oil pan, exterior side and sump depth visible.",
  },
  {
    id: "bench-rear",
    title: "Bench rear",
    file: "./assets/photos/oil-pan-bench-rear.jpeg",
    caption: "Removed oil pan, rear flange and cast internal shape visible.",
  },
  {
    id: "top-down",
    title: "Top down",
    file: "./assets/photos/oil-pan-top-down.jpeg",
    caption: "Best reference for perimeter flange, bolt pattern, ribs, and internal pockets.",
  },
  {
    id: "installed-side",
    title: "Installed side",
    file: "./assets/photos/installed-side-view.jpeg",
    caption: "Installed pan near oil filter, front subframe, and drain fitting.",
  },
  {
    id: "installed-bottom",
    title: "Installed bottom",
    file: "./assets/photos/installed-bottom-view.jpeg",
    caption: "Installed underside view with pan circled in blue.",
  },
  {
    id: "open-engine",
    title: "Open pan area",
    file: "./assets/photos/lower-engine-open-pan.jpeg",
    caption: "Lower engine exposed after pan removal, pickup area and exhaust context visible.",
  },
  {
    id: "flexplate",
    title: "Flexplate window",
    file: "./assets/photos/flexplate-window.jpeg",
    caption: "Lower bellhousing opening and flexplate/ring gear area.",
  },
  {
    id: "removed-context",
    title: "Removed context",
    file: "./assets/photos/removed-pan-under-car.jpeg",
    caption: "Removed oil pan held below car, sealant bead visible around flange.",
  },
  {
    id: "flange-a",
    title: "Flange detail",
    file: "./assets/photos/flange-corner-detail-a.jpeg",
    caption: "Close reference for machined flange edge and bolt holes.",
  },
  {
    id: "sump-detail",
    title: "Sump detail",
    file: "./assets/photos/internal-sump-detail.jpeg",
    caption: "Internal sump pocket and threaded standoff detail.",
  },
];

const components = [
  {
    id: "oil-pan",
    name: "Oil pan assembly",
    tag: "cast lower pan",
    confidence: "high",
    evidence: "8 photos",
    photo: "top-down",
    description:
      "Cast aluminum lower oil pan shown removed and installed. Overall shape, sump bulge, bolt flange, and ribs are approximated from the supplied photos.",
    label: new THREE.Vector3(0, -0.24, 0.12),
  },
  {
    id: "rtv-flange",
    name: "RTV sealing flange",
    tag: "machined perimeter",
    confidence: "high",
    evidence: "6 photos",
    photo: "removed-context",
    description:
      "Machined perimeter where RTV silicone sealant is applied. The dark/black bead visible on the removed pan is old sealant.",
    label: new THREE.Vector3(-1.85, 0.08, -0.95),
  },
  {
    id: "drain-fitting",
    name: "Drain fitting",
    tag: "brass fitting",
    confidence: "high",
    evidence: "2 photos",
    photo: "installed-side",
    description:
      "Brass drain fitting visible on the installed pan. In the model it is represented as a small valve-like fitting on the lower side of the sump.",
    label: new THREE.Vector3(1.35, -0.62, 0.75),
  },
  {
    id: "oil-filter",
    name: "Oil filter",
    tag: "spin-on filter",
    confidence: "high",
    evidence: "3 photos",
    photo: "installed-side",
    description:
      "White/blue spin-on oil filter next to the pan. It is included for orientation and service access context.",
    label: new THREE.Vector3(-2.65, -0.08, 0.2),
  },
  {
    id: "front-subframe",
    name: "Front subframe",
    tag: "black crossmember",
    confidence: "medium",
    evidence: "4 photos",
    photo: "installed-side",
    description:
      "Black structural crossmember visible below the engine. Its exact bends are simplified, but placement is based on the under-car photos.",
    label: new THREE.Vector3(0.0, -1.28, 1.42),
  },
  {
    id: "exhaust-pipe",
    name: "Exhaust/front pipe",
    tag: "rust-colored pipe",
    confidence: "medium",
    evidence: "3 photos",
    photo: "open-engine",
    description:
      "Rust-colored front exhaust pipe running near the oil pan area. Shape and route are contextual rather than dimensionally exact.",
    label: new THREE.Vector3(2.38, -0.38, -0.18),
  },
  {
    id: "bellhousing",
    name: "Bellhousing / flexplate window",
    tag: "lower opening",
    confidence: "medium",
    evidence: "2 photos",
    photo: "flexplate",
    description:
      "Lower bellhousing opening where the flexplate/ring gear can be seen with the pan removed. Placement is inferred from the open underside images.",
    label: new THREE.Vector3(0.05, 0.58, -1.74),
  },
  {
    id: "oil-pickup",
    name: "Oil pickup area",
    tag: "internal engine context",
    confidence: "low",
    evidence: "2 photos",
    photo: "open-engine",
    description:
      "Internal lower-engine pickup/oil-pump area visible after pan removal. The model uses a simplified gold bracket and pickup tube to mark the area only.",
    label: new THREE.Vector3(-0.85, 0.52, -0.78),
  },
];

const oneDrivePhotoTargets = {
  "oil-pan": "IMG_7800-jpeg",
  "rtv-flange": "IMG_7803-jpeg",
  "drain-fitting": "IMG_7570-jpeg",
  "oil-filter": "IMG_7490-jpeg",
  "front-subframe": "IMG_7820-jpeg",
  "exhaust-pipe": "IMG_7803-jpeg",
  bellhousing: "IMG_7799-png",
  "oil-pickup": "IMG_7806-jpeg",
};

const componentById = new Map(components.map((component) => [component.id, component]));
let photoById = new Map(photoData.map((photo) => [photo.id, photo]));
const root = document.querySelector("#viewer");
const labelLayer = document.querySelector("#labels");
const componentList = document.querySelector("#componentList");
const titleEl = document.querySelector("#componentTitle");
const descriptionEl = document.querySelector("#componentDescription");
const confidenceEl = document.querySelector("#componentConfidence");
const evidenceEl = document.querySelector("#componentEvidence");
const viewerTitleEl = document.querySelector("#viewerTitle");
const viewerSubtitleEl = document.querySelector("#viewerSubtitle");
const viewerStatsEl = document.querySelector(".viewer-stats");
const photoStrip = document.querySelector("#photoStrip");
const photoCaption = document.querySelector("#photoCaption");
const photoOverlay = document.querySelector("#photoOverlay");
const photoFilters = document.querySelector("#photoFilters");

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.physicallyCorrectLights = true;
root.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x0b0c0e, 8, 18);
const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(4.7, 3.3, 5.4);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, -0.15, 0);
controls.maxDistance = 11;
controls.minDistance = 2.4;

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const pickables = [];
const meshesByComponent = new Map();
const labelEls = new Map();
const originalMaterials = new Map();
const state = {
  selectedId: "oil-pan",
  labels: true,
  scan: true,
  xray: false,
  exploded: false,
  photo: false,
  panel: true,
  selectedPhotoId: "top-down",
  photoCategory: "All",
};

const maxRenderedThumbnails = 240;
const geometryDetailMultiplier = 4;
const boxDetailSegments = 6;

function detailedSegments(value) {
  return Math.max(value, Math.round(value * geometryDetailMultiplier));
}

function detailedBevelSegments(value) {
  return Math.max(value, Math.round(value * 6));
}

function makeBoxGeometry(width, height, depth) {
  return new THREE.BoxGeometry(width, height, depth, boxDetailSegments, boxDetailSegments, boxDetailSegments);
}

function makeCylinderGeometry(radiusTop, radiusBottom, height, radialSegments = 24, heightSegments = 4, openEnded = false) {
  return new THREE.CylinderGeometry(
    radiusTop,
    radiusBottom,
    height,
    detailedSegments(radialSegments),
    heightSegments,
    openEnded,
  );
}

function makeTorusGeometry(radius, tube, radialSegments = 8, tubularSegments = 32) {
  return new THREE.TorusGeometry(radius, tube, detailedSegments(radialSegments), detailedSegments(tubularSegments));
}

function makeCircleGeometry(radius, segments = 32) {
  return new THREE.CircleGeometry(radius, detailedSegments(segments));
}

function makeNoiseTexture(size = 128, contrast = 32, base = 150) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  const image = context.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const value = Math.max(0, Math.min(255, base + (Math.random() - 0.5) * contrast));
    image.data[i] = value;
    image.data[i + 1] = value;
    image.data[i + 2] = value;
    image.data[i + 3] = 255;
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeStripeTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  const gradient = context.createLinearGradient(0, 0, 256, 0);
  gradient.addColorStop(0, "#c7cdd2");
  gradient.addColorStop(0.35, "#eef2f5");
  gradient.addColorStop(0.55, "#9ca4ad");
  gradient.addColorStop(1, "#d5dae0");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 64);
  for (let x = 0; x < 256; x += 12) {
    context.fillStyle = "rgba(255,255,255,0.14)";
    context.fillRect(x, 0, 2, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const castTexture = makeNoiseTexture(192, 38, 178);
const roughTexture = makeNoiseTexture(128, 70, 166);
const machinedTexture = makeStripeTexture();

const materials = {
  pan: new THREE.MeshStandardMaterial({
    color: 0xd5d9dd,
    map: castTexture,
    roughnessMap: roughTexture,
    bumpMap: roughTexture,
    bumpScale: 0.025,
    roughness: 0.54,
    metalness: 0.82,
    envMapIntensity: 1.45,
  }),
  panDark: new THREE.MeshStandardMaterial({
    color: 0xb9c0c7,
    map: machinedTexture,
    roughness: 0.42,
    metalness: 0.88,
    envMapIntensity: 1.35,
  }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x0b0d0f, roughness: 0.86, metalness: 0.06 }),
  black: new THREE.MeshStandardMaterial({ color: 0x070809, roughness: 0.62, metalness: 0.28, envMapIntensity: 0.8 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xd1a23f, roughness: 0.28, metalness: 0.92, envMapIntensity: 1.5 }),
  exhaust: new THREE.MeshStandardMaterial({ color: 0x8d4e31, roughness: 0.9, metalness: 0.42, bumpMap: roughTexture, bumpScale: 0.018 }),
  oilGold: new THREE.MeshStandardMaterial({ color: 0xb99545, roughness: 0.5, metalness: 0.68 }),
  blueMark: new THREE.MeshStandardMaterial({ color: 0x0f58c8, roughness: 0.28, metalness: 0.25 }),
  sealant: new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.93, metalness: 0.02 }),
  grime: new THREE.MeshStandardMaterial({ color: 0x16110d, roughness: 1, metalness: 0.02, transparent: true, opacity: 0.62 }),
  highlight: new THREE.MeshStandardMaterial({
    color: 0x2ca7ff,
    roughness: 0.25,
    metalness: 0.15,
    transparent: true,
    opacity: 0.34,
    emissive: 0x0d4b76,
    emissiveIntensity: 0.4,
  }),
};

function register(mesh, id) {
  mesh.userData.componentId = id;
  pickables.push(mesh);
  if (!meshesByComponent.has(id)) meshesByComponent.set(id, []);
  meshesByComponent.get(id).push(mesh);
  return mesh;
}

function makeShape(points) {
  const shape = new THREE.Shape();
  points.forEach(([x, y], index) => {
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();
  return shape;
}

function makeExtrudedPlate(points, depth, material, bevelSize = 0.035) {
  const geometry = new THREE.ExtrudeGeometry(makeShape(points), {
    depth,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: detailedBevelSegments(3),
  });
  geometry.rotateX(Math.PI / 2);
  geometry.center();
  return new THREE.Mesh(geometry, material);
}

function makeCylinderBetween(start, end, radius, material, radialSegments = 24) {
  const direction = new THREE.Vector3().subVectors(end, start);
  const length = direction.length();
  const geometry = makeCylinderGeometry(radius, radius, length, radialSegments);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

function makeTriangularFin(width, height, depth, material) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(-width / 2, height);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.01,
    bevelThickness: 0.01,
    bevelSegments: detailedBevelSegments(1),
  });
  geometry.center();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.y = Math.PI / 2;
  return mesh;
}

const vehicleGroup = new THREE.Group();
const panGroup = new THREE.Group();
const contextGroup = new THREE.Group();
const internalsGroup = new THREE.Group();
const scanGroup = new THREE.Group();
vehicleGroup.add(contextGroup, panGroup, internalsGroup);
scene.add(vehicleGroup);
scene.add(scanGroup);

const selectionMarker = new THREE.Mesh(
  makeTorusGeometry(0.34, 0.012, 10, 72),
  materials.highlight,
);
selectionMarker.rotation.x = Math.PI / 2;
selectionMarker.renderOrder = 3;
scene.add(selectionMarker);

async function loadFolderPhotoData() {
  try {
    const response = await fetch("./assets/vehicle-folder/manifest.json", { cache: "no-store" });
    if (!response.ok) return;
    const manifest = await response.json();
    if (!Array.isArray(manifest.items) || manifest.items.length === 0) return;
    photoData = manifest.items.map((item) => ({
      id: item.id,
      title: item.title,
      file: item.file,
      thumb: item.thumb,
      caption: `${item.category}: ${item.sourceName}. ${item.caption}`,
      category: item.category,
      number: item.number,
    }));
    photoById = new Map(photoData.map((photo) => [photo.id, photo]));
    viewerStatsEl.innerHTML = `
      <span>High-detail procedural mesh</span>
      <span>${manifest.count.toLocaleString()} photo references</span>
      <span>${manifest.categories["Underside / oil pan removed"].toLocaleString()} underside frames</span>
      <span id="scanStatus">Scan layer loading</span>
      <span id="polyStatus">Polycount loading</span>
    `;
    components.forEach((component) => {
      if (oneDrivePhotoTargets[component.id] && photoById.has(oneDrivePhotoTargets[component.id])) {
        component.photo = oneDrivePhotoTargets[component.id];
      }
    });
    state.photoCategory = "Underside / oil pan removed";
    state.selectedPhotoId = oneDrivePhotoTargets["oil-pan"];
  } catch (error) {
    console.warn("Vehicle folder manifest unavailable; using starter photo set.", error);
  }
}

function setScanStatus(text) {
  const status = document.querySelector("#scanStatus");
  if (status) status.textContent = text;
}

function setPolyStatus() {
  const triangles = renderer.info.render.triangles;
  const status = document.querySelector("#polyStatus");
  if (status) status.textContent = `${triangles.toLocaleString()} triangles`;
  document.documentElement.dataset.triangles = String(triangles);
}

async function loadSparsePointCloud() {
  try {
    const response = await fetch("./assets/reconstruction/underbody-fast/sparse/underbody-sparse.ply", { cache: "no-store" });
    if (!response.ok) {
      setScanStatus("Scan unavailable");
      return;
    }
    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const marker = "end_header\n";
    const headerProbe = new TextDecoder("ascii").decode(bytes.slice(0, Math.min(bytes.length, 2048)));
    const headerOffset = headerProbe.indexOf(marker);
    if (headerOffset < 0) throw new Error("PLY header not found");
    const headerLength = headerOffset + marker.length;
    const header = headerProbe.slice(0, headerLength);
    const vertexLine = header.split("\n").find((line) => line.startsWith("element vertex"));
    const vertexCount = Number(vertexLine?.split(/\s+/).at(-1));
    if (!Number.isFinite(vertexCount) || vertexCount <= 0) throw new Error("PLY vertex count missing");

    const view = new DataView(buffer, headerLength);
    const stride = 15;
    const raw = [];
    const mins = [Infinity, Infinity, Infinity];
    const maxs = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < vertexCount; i += 1) {
      const offset = i * stride;
      const x = view.getFloat32(offset, true);
      const y = view.getFloat32(offset + 4, true);
      const z = view.getFloat32(offset + 8, true);
      const r = view.getUint8(offset + 12) / 255;
      const g = view.getUint8(offset + 13) / 255;
      const b = view.getUint8(offset + 14) / 255;
      raw.push({ x, y, z, r, g, b });
      [x, y, z].forEach((value, axis) => {
        mins[axis] = Math.min(mins[axis], value);
        maxs[axis] = Math.max(maxs[axis], value);
      });
    }

    const center = mins.map((min, axis) => (min + maxs[axis]) / 2);
    const size = Math.max(...mins.map((min, axis) => maxs[axis] - min));
    const scale = 4.7 / size;
    const positions = new Float32Array(vertexCount * 3);
    const colors = new Float32Array(vertexCount * 3);
    raw.forEach((point, index) => {
      const target = index * 3;
      positions[target] = (point.x - center[0]) * scale;
      positions[target + 1] = (point.z - center[2]) * scale - 0.2;
      positions[target + 2] = -(point.y - center[1]) * scale;
      colors[target] = point.r;
      colors[target + 1] = point.g;
      colors[target + 2] = point.b;
    });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.computeBoundingSphere();
    const material = new THREE.PointsMaterial({
      size: 0.026,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const points = new THREE.Points(geometry, material);
    points.name = "COLMAP sparse photo scan";
    points.renderOrder = 2;
    scanGroup.add(points);
    scanGroup.position.set(0, 0.08, 0.05);
    scanGroup.rotation.y = -0.12;
    setScanStatus(`${vertexCount.toLocaleString()} scan points`);
  } catch (error) {
    console.warn("Sparse point cloud unavailable", error);
    setScanStatus("Scan unavailable");
  }
}

function buildOilPan() {
  const flangePoints = [
    [-2.0, -1.24],
    [-1.42, -1.42],
    [-0.35, -1.38],
    [0.82, -1.46],
    [1.82, -1.18],
    [2.04, -0.42],
    [1.88, 0.55],
    [2.15, 1.18],
    [1.42, 1.42],
    [0.28, 1.34],
    [-0.58, 1.46],
    [-1.76, 1.26],
    [-2.1, 0.44],
    [-1.92, -0.34],
  ];
  const bowlPoints = [
    [-1.58, -0.95],
    [-0.74, -1.12],
    [0.75, -1.1],
    [1.5, -0.84],
    [1.56, 0.62],
    [0.92, 1.02],
    [-0.3, 1.1],
    [-1.42, 0.82],
    [-1.56, -0.2],
  ];
  const sumpPoints = [
    [0.18, -0.88],
    [1.45, -0.76],
    [1.56, 0.62],
    [0.88, 0.96],
    [0.2, 0.72],
  ];

  const flange = register(makeExtrudedPlate(flangePoints, 0.16, materials.panDark, 0.018), "rtv-flange");
  flange.position.y = 0.02;
  flange.castShadow = true;
  flange.receiveShadow = true;
  panGroup.add(flange);

  const sealantCurve = new THREE.CatmullRomCurve3(
    flangePoints.map(([x, z]) => new THREE.Vector3(x * 0.92, 0.145, z * 0.9)),
    true,
    "catmullrom",
    0.16,
  );
  const sealant = register(
    new THREE.Mesh(new THREE.TubeGeometry(sealantCurve, detailedSegments(128), 0.022, detailedSegments(8), true), materials.sealant),
    "rtv-flange",
  );
  sealant.castShadow = true;
  panGroup.add(sealant);

  const bowl = register(makeExtrudedPlate(bowlPoints, 0.62, materials.pan, 0.06), "oil-pan");
  bowl.position.y = -0.22;
  bowl.scale.set(0.96, 1, 0.96);
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  panGroup.add(bowl);

  const sump = register(makeExtrudedPlate(sumpPoints, 0.52, materials.pan, 0.05), "oil-pan");
  sump.position.y = -0.54;
  sump.scale.set(0.93, 1, 0.9);
  sump.castShadow = true;
  sump.receiveShadow = true;
  panGroup.add(sump);

  const boltPositions = [
    [-1.82, -1.08],
    [-1.22, -1.25],
    [-0.28, -1.23],
    [0.7, -1.28],
    [1.54, -1.0],
    [1.78, -0.28],
    [1.72, 0.52],
    [1.78, 1.04],
    [1.02, 1.2],
    [0.02, 1.18],
    [-0.84, 1.26],
    [-1.6, 0.98],
    [-1.82, 0.3],
    [-1.72, -0.42],
  ];
  boltPositions.forEach(([x, z]) => {
    const hole = new THREE.Mesh(makeCylinderGeometry(0.08, 0.08, 0.19, 24), materials.rubber);
    hole.position.set(x, 0.11, z);
    hole.castShadow = false;
    register(hole, "rtv-flange");
    panGroup.add(hole);

    const ring = register(new THREE.Mesh(makeTorusGeometry(0.104, 0.012, 8, 32), materials.panDark), "rtv-flange");
    ring.position.set(x, 0.18, z);
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = true;
    panGroup.add(ring);
  });

  const ribSpecs = [
    [0.25, -0.05, 0.07, 0.92, 0.13, 0.06],
    [0.65, -0.1, 0.07, 0.82, 0.13, 0.04],
    [-0.55, 0.08, 0.1, 0.76, 0.12, -0.05],
    [-0.96, -0.18, 0.08, 0.58, 0.11, 0.1],
    [1.12, -0.46, 0.08, 0.42, 0.13, 0.2],
  ];
  ribSpecs.forEach(([x, z, width, depth, height, rotation]) => {
    const rib = register(new THREE.Mesh(makeBoxGeometry(width, height, depth), materials.panDark), "oil-pan");
    rib.position.set(x, 0.16, z);
    rib.rotation.y = rotation;
    rib.castShadow = true;
    rib.receiveShadow = true;
    panGroup.add(rib);
  });

  [
    [-0.95, 0.58, 0.12],
    [-0.2, 0.62, 0.1],
    [0.78, 0.46, 0.11],
    [1.18, -0.1, 0.09],
    [-1.18, -0.46, 0.1],
  ].forEach(([x, z, radius]) => {
    const boss = register(new THREE.Mesh(makeCylinderGeometry(radius, radius * 1.15, 0.18, 32), materials.pan), "oil-pan");
    boss.position.set(x, 0.2, z);
    boss.castShadow = true;
    panGroup.add(boss);

    const bossHole = register(new THREE.Mesh(makeCylinderGeometry(radius * 0.36, radius * 0.36, 0.19, 24), materials.rubber), "oil-pan");
    bossHole.position.set(x, 0.3, z);
    panGroup.add(bossHole);
  });

  [
    [-0.68, -0.5, 0.22],
    [-0.2, -0.58, 0.2],
    [0.34, -0.62, 0.22],
    [0.88, -0.62, 0.18],
  ].forEach(([x, z, height], index) => {
    const fin = register(makeTriangularFin(0.42, height, 0.08, materials.panDark), "oil-pan");
    fin.position.set(x, 0.23, z);
    fin.rotation.y += index * 0.22 - 0.18;
    fin.castShadow = true;
    panGroup.add(fin);
  });

  for (let index = 0; index < 56; index += 1) {
    const x = -1.45 + Math.random() * 2.9;
    const z = -0.92 + Math.random() * 1.84;
    const spot = new THREE.Mesh(makeCircleGeometry(0.012 + Math.random() * 0.025, 10), materials.grime);
    spot.position.set(x, 0.315 + Math.random() * 0.01, z);
    spot.rotation.x = -Math.PI / 2;
    spot.rotation.z = Math.random() * Math.PI;
    panGroup.add(spot);
  }

  const drainStem = register(
    makeCylinderBetween(new THREE.Vector3(1.28, -0.68, 0.82), new THREE.Vector3(1.72, -0.68, 0.82), 0.065, materials.brass),
    "drain-fitting",
  );
  const drainCap = register(new THREE.Mesh(makeBoxGeometry(0.18, 0.16, 0.18), materials.brass), "drain-fitting");
  drainCap.position.set(1.8, -0.68, 0.82);
  drainCap.rotation.y = 0.2;
  const drainHandle = register(new THREE.Mesh(makeBoxGeometry(0.42, 0.04, 0.08), materials.brass), "drain-fitting");
  drainHandle.position.set(1.67, -0.52, 0.82);
  drainHandle.rotation.z = 0.45;
  panGroup.add(drainStem, drainCap, drainHandle);
}

function buildContext() {
  const filter = register(new THREE.Mesh(makeCylinderGeometry(0.34, 0.34, 0.92, 48), new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.42,
    metalness: 0.12,
  })), "oil-filter");
  filter.rotation.z = Math.PI / 2;
  filter.position.set(-2.45, -0.22, 0.1);
  filter.castShadow = true;
  contextGroup.add(filter);

  const filterBand = register(new THREE.Mesh(makeCylinderGeometry(0.345, 0.345, 0.08, 48), materials.blueMark), "oil-filter");
  filterBand.rotation.z = Math.PI / 2;
  filterBand.position.set(-2.23, -0.22, 0.1);
  contextGroup.add(filterBand);

  const subframe = register(new THREE.Mesh(makeBoxGeometry(4.8, 0.18, 0.32), materials.black), "front-subframe");
  subframe.position.set(0, -1.28, 1.42);
  subframe.rotation.y = -0.08;
  subframe.castShadow = true;
  subframe.receiveShadow = true;
  contextGroup.add(subframe);

  const subframe2 = register(new THREE.Mesh(makeBoxGeometry(0.28, 0.16, 3.2), materials.black), "front-subframe");
  subframe2.position.set(-1.96, -1.23, 0.26);
  subframe2.rotation.y = 0.16;
  contextGroup.add(subframe2);

  const exhaust = register(
    makeCylinderBetween(new THREE.Vector3(2.6, -0.35, -1.4), new THREE.Vector3(2.05, -0.45, 1.55), 0.12, materials.exhaust),
    "exhaust-pipe",
  );
  exhaust.castShadow = true;
  contextGroup.add(exhaust);

  const exhaustClamp = register(new THREE.Mesh(makeTorusGeometry(0.17, 0.025, 12, 32), materials.panDark), "exhaust-pipe");
  exhaustClamp.position.set(2.32, -0.4, -0.08);
  exhaustClamp.rotation.x = Math.PI / 2.1;
  contextGroup.add(exhaustClamp);

  const bell = register(new THREE.Mesh(makeCylinderGeometry(0.75, 0.9, 0.32, 56, 4, true), materials.panDark), "bellhousing");
  bell.position.set(0.05, 0.5, -1.82);
  bell.rotation.x = Math.PI / 2;
  bell.scale.set(1.25, 0.55, 1);
  contextGroup.add(bell);

  const ring = register(new THREE.Mesh(makeTorusGeometry(0.58, 0.035, 10, 80), materials.black), "bellhousing");
  ring.position.set(0.05, 0.5, -1.98);
  ring.rotation.x = Math.PI / 2;
  ring.scale.set(1.28, 0.68, 1);
  contextGroup.add(ring);

  const pickup = register(
    makeCylinderBetween(new THREE.Vector3(-1.18, 0.36, -0.85), new THREE.Vector3(-0.18, 0.28, -0.58), 0.045, materials.oilGold, 16),
    "oil-pickup",
  );
  const pickupBox = register(new THREE.Mesh(makeBoxGeometry(0.42, 0.16, 0.28), materials.oilGold), "oil-pickup");
  pickupBox.position.set(-1.25, 0.34, -0.88);
  pickupBox.rotation.y = 0.22;
  internalsGroup.add(pickup, pickupBox);
}

function addLights() {
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x1a1410, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 3.2);
  key.position.set(-3.5, 5.5, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 18;
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x8eb6ff, 1.35);
  rim.position.set(4, 2.5, -5);
  scene.add(rim);

  const warm = new THREE.PointLight(0xffd1a1, 22, 9, 2);
  warm.position.set(2.8, 2.2, 2.2);
  scene.add(warm);

  const floor = new THREE.Mesh(
    makeCircleGeometry(4.2, 96),
    new THREE.MeshStandardMaterial({
      color: 0x17191b,
      roughness: 0.72,
      metalness: 0.18,
      envMapIntensity: 0.55,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.55;
  floor.receiveShadow = true;
  scene.add(floor);

  const floorLine = new THREE.Mesh(
    makeTorusGeometry(4.18, 0.006, 8, 160),
    new THREE.MeshBasicMaterial({ color: 0x30353a, transparent: true, opacity: 0.9 }),
  );
  floorLine.rotation.x = Math.PI / 2;
  floorLine.position.y = -1.545;
  scene.add(floorLine);
}

function buildUi() {
  components.forEach((component) => {
    const button = document.createElement("button");
    button.className = `component-button ${component.confidence}`;
    button.type = "button";
    button.dataset.component = component.id;
    button.innerHTML = `
      <span class="confidence-dot"></span>
      <span class="component-name">${component.name}</span>
      <span class="component-tag">${component.tag}</span>
    `;
    button.addEventListener("click", () => selectComponent(component.id));
    componentList.appendChild(button);

    const label = document.createElement("button");
    label.className = `label-pin ${component.confidence}`;
    label.type = "button";
    label.dataset.component = component.id;
    label.innerHTML = `<span class="label-dot"></span><span class="label-text">${component.name}</span>`;
    label.addEventListener("click", () => selectComponent(component.id));
    labelLayer.appendChild(label);
    labelEls.set(component.id, label);
  });

  renderPhotoFilters();
  renderPhotoStrip();

  document.querySelectorAll(".tool[data-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.toggle;
      state[key] = !state[key];
      button.classList.toggle("active", state[key]);
      applyModeState();
    });
  });
}

function renderPhotoFilters() {
  const categories = ["All", ...new Set(photoData.map((photo) => photo.category).filter(Boolean))];
  photoFilters.innerHTML = "";
  categories.forEach((category) => {
    const button = document.createElement("button");
    button.className = "filter-button";
    button.type = "button";
    button.dataset.category = category;
    const count = category === "All" ? photoData.length : photoData.filter((photo) => photo.category === category).length;
    button.textContent = `${category} ${count}`;
    button.addEventListener("click", () => {
      state.photoCategory = category;
      renderPhotoFilters();
      renderPhotoStrip();
    });
    button.classList.toggle("active", state.photoCategory === category);
    photoFilters.appendChild(button);
  });
}

function renderPhotoStrip() {
  photoStrip.innerHTML = "";
  const visiblePhotos = photoData.filter((photo) => state.photoCategory === "All" || photo.category === state.photoCategory);
  const renderPhotos = visiblePhotos.slice(0, maxRenderedThumbnails);
  renderPhotos.forEach((photo) => {
    const button = document.createElement("button");
    button.className = "thumb";
    button.type = "button";
    button.dataset.photo = photo.id;
    button.innerHTML = `<img src="${photo.thumb ?? photo.file}" alt="${photo.title}" loading="lazy" /><span>${photo.title}</span>`;
    button.addEventListener("click", () => selectPhoto(photo.id));
    button.classList.toggle("selected", state.selectedPhotoId === photo.id);
    photoStrip.appendChild(button);
  });
  if (visiblePhotos.length > renderPhotos.length) {
    const more = document.createElement("div");
    more.className = "thumb thumb-more";
    more.innerHTML = `<strong>${renderPhotos.length}</strong><span>of ${visiblePhotos.length} shown<br />choose a narrower filter</span>`;
    photoStrip.appendChild(more);
  }
}

function confidenceLabel(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function selectComponent(id) {
  state.selectedId = id;
  const component = componentById.get(id);
  titleEl.textContent = component.name;
  descriptionEl.textContent = component.description;
  confidenceEl.textContent = confidenceLabel(component.confidence);
  evidenceEl.textContent = component.evidence;
  viewerTitleEl.textContent = component.name;
  viewerSubtitleEl.textContent = `${component.tag} · ${confidenceLabel(component.confidence)} confidence`;
  selectPhoto(component.photo);

  document.querySelectorAll(".component-button").forEach((button) => {
    button.classList.toggle("selected", button.dataset.component === id);
  });
  labelEls.forEach((label, labelId) => {
    label.classList.toggle("selected", labelId === id);
  });
  updateHighlights();
}

function selectPhoto(id) {
  const photo = photoById.get(id) ?? photoData[0];
  if (!photo) return;
  state.selectedPhotoId = photo.id;
  photoCaption.textContent = photo.caption;
  photoOverlay.style.backgroundImage = `url("${photo.file}")`;
  if (photo.category && state.photoCategory !== "All" && state.photoCategory !== photo.category) {
    state.photoCategory = photo.category;
    renderPhotoFilters();
    renderPhotoStrip();
  }
  document.querySelectorAll(".thumb").forEach((thumb) => {
    thumb.classList.toggle("selected", thumb.dataset.photo === photo.id);
  });
}

function updateHighlights() {
  const selectedMeshes = meshesByComponent.get(state.selectedId) ?? [];
  if (!selectedMeshes.length) {
    selectionMarker.visible = false;
    return;
  }
  const box = new THREE.Box3();
  selectedMeshes.forEach((mesh) => box.expandByObject(mesh));
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  selectionMarker.visible = true;
  selectionMarker.position.copy(center);
  selectionMarker.position.y += Math.max(size.y * 0.5, 0.12);
  const radius = Math.max(size.x, size.z, 0.5) * 0.52;
  selectionMarker.scale.setScalar(radius / 0.34);
}

function applyModeState() {
  labelLayer.style.display = state.labels ? "block" : "none";
  scanGroup.visible = state.scan;
  photoOverlay.classList.toggle("visible", state.photo);
  document.querySelector(".app-shell").classList.toggle("panel-hidden", !state.panel);

  const contextOpacity = state.xray ? 0.22 : 1;
  contextGroup.traverse((object) => {
    if (!object.isMesh) return;
    object.material.transparent = state.xray;
    object.material.opacity = contextOpacity;
  });

  const targetPanY = state.exploded ? -0.55 : 0;
  const targetContextY = state.exploded ? 0.34 : 0;
  panGroup.userData.targetY = targetPanY;
  contextGroup.userData.targetY = targetContextY;
  internalsGroup.userData.targetY = state.exploded ? 0.72 : 0;
}

function updateLabels() {
  const width = root.clientWidth;
  const height = root.clientHeight;
  components.forEach((component) => {
    const label = labelEls.get(component.id);
    const position = component.label.clone();
    vehicleGroup.localToWorld(position);
    position.project(camera);
    const visible = position.z < 1;
    label.style.display = visible ? "grid" : "none";
    label.style.left = `${(position.x * 0.5 + 0.5) * width}px`;
    label.style.top = `${(-position.y * 0.5 + 0.5) * height}px`;
  });
}

function resize() {
  const width = root.clientWidth;
  const height = root.clientHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function onPointerDown(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickables, true);
  if (hits[0]?.object?.userData?.componentId) {
    selectComponent(hits[0].object.userData.componentId);
  }
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();

  [panGroup, contextGroup, internalsGroup].forEach((group) => {
    const target = group.userData.targetY ?? 0;
    group.position.y += (target - group.position.y) * 0.08;
  });

  updateLabels();
  renderer.render(scene, camera);
  setPolyStatus();
}

window.fusionViewerDiagnostics = {
  getTriangles: () => renderer.info.render.triangles,
  getRenderInfo: () => ({
    triangles: renderer.info.render.triangles,
    calls: renderer.info.render.calls,
    points: renderer.info.render.points,
  }),
};

await loadFolderPhotoData();
buildOilPan();
buildContext();
addLights();
buildUi();
selectComponent("oil-pan");
applyModeState();
loadSparsePointCloud();
resize();
animate();

window.addEventListener("resize", resize);
renderer.domElement.addEventListener("pointerdown", onPointerDown);
