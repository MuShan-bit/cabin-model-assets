import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const SCENE_URL = new URL("../assets/scene/cabin-web.glb", document.baseURI).href;
const FOV = 32;
const VIEW_DIRECTION = new THREE.Vector3(1, 0.72, 1.25).normalize();
const SELECTION_COLOR = 0xc4622d;

let renderer;
let scene;
let camera;
let controls;
let stage;
let canvas;
let loaderEl;
let fallbackEl;
let resizeObserver;
let keyLight;
let root = null;
let floor = null;
let assetMap = null;
let gltfPromise = null;
let slots = [];
let selectionBox = null;
let session = 0;
let running = false;
let userMoved = false;
let selectedIndex = -1;
let onSelect = null;
let exploded = false;
let explodeTarget = 0;
let explodeProgress = 0;
let maxExplodeOffset = 0;
let blindsRig = null;
let blindsCurrent = 0;
let blindsTarget = 0;
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function getElements() {
  canvas = document.getElementById("combo-canvas");
  stage = canvas ? canvas.parentElement : null;
  loaderEl = document.getElementById("combo-loader");
  fallbackEl = document.getElementById("combo-fallback");
}

function init() {
  if (renderer) return;
  getElements();
  if (!canvas || !stage) throw new Error("Assembly stage is missing.");
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = new RoomEnvironment();
  scene.environment = pmrem.fromScene(environment, 0.04).texture;
  scene.environmentIntensity = 0.9;
  environment.dispose();
  pmrem.dispose();

  camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 120);
  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minPolarAngle = 0.58;
  controls.maxPolarAngle = 1.45;
  controls.rotateSpeed = 0.65;
  controls.zoomSpeed = 0.8;
  controls.addEventListener("start", function () {
    userMoved = true;
  });

  scene.add(new THREE.HemisphereLight(0xfff3e0, 0x2a2420, 0.95));
  keyLight = new THREE.DirectionalLight(0xffe4bd, 2.4);
  keyLight.position.set(4.5, 9, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -8;
  keyLight.shadow.camera.right = 8;
  keyLight.shadow.camera.top = 8;
  keyLight.shadow.camera.bottom = -8;
  keyLight.shadow.camera.near = 0.2;
  keyLight.shadow.camera.far = 30;
  keyLight.shadow.normalBias = 0.012;
  scene.add(keyLight);
  const fill = new THREE.DirectionalLight(0xbcd8ff, 0.7);
  fill.position.set(-6, 4, -5);
  scene.add(fill);

  resizeObserver = new ResizeObserver(function () {
    resize();
  });
  resizeObserver.observe(stage);

  let downX = 0;
  let downY = 0;
  canvas.addEventListener("pointerdown", function (event) {
    if (event.button !== 0) return;
    downX = event.clientX;
    downY = event.clientY;
  });
  canvas.addEventListener("pointerup", function (event) {
    if (event.button !== 0) return;
    if (Math.hypot(event.clientX - downX, event.clientY - downY) > 6) return;
    pick(event);
  });
}

function pick(event) {
  if (!root || !onSelect) return;
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObject(root, true);
  if (!hits.length) {
    onSelect(-1);
    return;
  }
  let node = hits[0].object;
  while (node && node.userData.slotIndex === undefined) node = node.parent;
  if (node) onSelect(node.userData.slotIndex);
}

function collectAssets(sceneRoot) {
  const map = new Map();
  sceneRoot.updateMatrixWorld(true);
  const roots = [];
  sceneRoot.traverse(function (object) {
    const match = /^E(\d{3})/.exec(object.name || "");
    if (!match) return;
    const id = "E" + match[1];
    let parent = object.parent;
    while (parent) {
      if ((parent.name || "").indexOf(id) === 0) return;
      parent = parent.parent;
    }
    roots.push({ object: object, id: id });
  });
  for (const rootEntry of roots) {
    const rootMatrix = rootEntry.object.matrixWorld.clone();
    const inverse = rootMatrix.clone().invert();
    const parts = [];
    rootEntry.object.traverse(function (object) {
      if (!object.isMesh) return;
      let ancestor = object;
      let assetId = null;
      while (ancestor) {
        const match = /^E(\d{3})/.exec(ancestor.name || "");
        if (match) {
          assetId = "E" + match[1];
          break;
        }
        ancestor = ancestor.parent;
      }
      if (assetId !== rootEntry.id) return;
      object.updateWorldMatrix(true, false);
      parts.push({
        geometry: object.geometry,
        material: object.material,
        localMatrix: new THREE.Matrix4().multiplyMatrices(inverse, object.matrixWorld)
      });
    });
    if (parts.length) {
      map.set(rootEntry.id, { id: rootEntry.id, rootMatrix: rootMatrix, parts: parts });
    }
  }
  return map;
}

function loadAssets() {
  if (assetMap) return Promise.resolve(assetMap);
  if (!gltfPromise) {
    gltfPromise = new GLTFLoader()
      .loadAsync(SCENE_URL)
      .then(function (gltf) {
        assetMap = collectAssets(gltf.scene);
        return assetMap;
      })
      .catch(function (error) {
        gltfPromise = null;
        throw error;
      });
  }
  return gltfPromise;
}

function cloneMaterial(material) {
  const source = Array.isArray(material) ? material : [material];
  const cloned = source.map(function (item) {
    if (!item) return item;
    const copy = item.clone();
    // The web export bakes room-scale AO; keep standalone previews free of carried shadows.
    copy.aoMap = null;
    copy.aoMapIntensity = 0;
    copy.needsUpdate = true;
    return copy;
  });
  return Array.isArray(material) ? cloned : cloned[0];
}

function createHolder(entry, targetMatrix) {
  const holder = new THREE.Group();
  holder.matrixAutoUpdate = false;
  holder.matrix.copy(targetMatrix);
  for (const part of entry.parts) {
    const mesh = new THREE.Mesh(part.geometry, cloneMaterial(part.material));
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(part.localMatrix);
    mesh.name = entry.id;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const transparent = materials.some(function (material) { return material && (material.transparent || material.opacity < 1); });
    mesh.castShadow = !transparent;
    mesh.receiveShadow = true;
    holder.add(mesh);
  }
  holder.updateMatrixWorld(true);
  return holder;
}

function build(combo, map) {
  root = new THREE.Group();
  slots = [];
  for (const id of combo.assets) {
    const entry = map.get(id);
    if (!entry) continue;
    const targetMatrix = entry.rootMatrix.clone();
    const holder = createHolder(entry, targetMatrix);
    const wrapper = new THREE.Group();
    wrapper.userData.slotIndex = slots.length;
    wrapper.add(holder);
    root.add(wrapper);
    slots.push({
      assetId: id,
      entry: entry,
      targetMatrix: targetMatrix,
      holder: holder,
      wrapper: wrapper,
      explodeOffset: new THREE.Vector3()
    });
  }
  root.updateMatrixWorld(true);
  scene.add(root);
  addFloor();
  setupBlinds();
  computeExplodeOffsets();
}

function addFloor() {
  if (!root) return;
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) return;
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const extent = Math.max(size.x, size.z, 1);
  const geometry = new THREE.PlaneGeometry(extent * 2.6, extent * 2.6);
  const material = new THREE.ShadowMaterial({ opacity: 0.3 });
  floor = new THREE.Mesh(geometry, material);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(center.x, box.min.y - 0.01, center.z);
  floor.receiveShadow = true;
  scene.add(floor);
}

function woodSection(source, inside) {
  const input = source.index ? source.toNonIndexed() : source;
  const geometry = new THREE.BufferGeometry();
  const position = input.getAttribute("position");
  const vertices = [];
  for (let i = 0; i < position.count; i += 3) {
    if (inside((position.getY(i) + position.getY(i + 1) + position.getY(i + 2)) / 3)) {
      vertices.push(i, i + 1, i + 2);
    }
  }
  for (const name of ["position", "normal", "uv"]) {
    const attribute = input.getAttribute(name);
    if (!attribute) continue;
    const values = [];
    for (const i of vertices) {
      values.push(attribute.getX(i), attribute.getY(i));
      if (attribute.itemSize === 3) values.push(attribute.getZ(i));
    }
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, attribute.itemSize));
  }
  if (input !== source) input.dispose();
  geometry.computeBoundingBox();
  return geometry;
}

function setupBlinds() {
  blindsRig = null;
  blindsCurrent = 0;
  blindsTarget = 0;
  const slot = slots.find(function (item) { return item.assetId === "E009"; });
  if (!slot) return;
  let wood = null;
  let cord = null;
  let bead = null;
  slot.holder.traverse(function (object) {
    if (!object.isMesh) return;
    const material = Array.isArray(object.material) ? object.material[0] : object.material;
    const name = material && material.name ? material.name : "";
    if (name === "E009 | Smoked walnut") wood = object;
    else if (name.indexOf("E009 | Waxed flax") !== -1) cord = object;
    else if (name.indexOf("E009 | Dark walnut control bead") !== -1) bead = object;
  });
  if (!wood) return;
  const source = wood.geometry.clone();
  const slatGeometry = woodSection(source, function (y) { return y < 0.15; });
  slatGeometry.translate(0, -0.118, -0.012);
  const headrail = woodSection(source, function (y) { return y > 0.455; });
  source.dispose();
  wood.geometry = headrail;
  const count = 28;
  const slats = new THREE.InstancedMesh(slatGeometry, wood.material, count);
  slats.name = "WindowSlats";
  slats.castShadow = true;
  slats.receiveShadow = true;
  wood.add(slats);
  if (cord) cord.matrixAutoUpdate = true;
  if (bead) bead.matrixAutoUpdate = true;
  const transform = new THREE.Object3D();
  function setClosure(closure) {
    const separation = 0.012 + 0.049 * closure;
    for (let i = 0; i < count; i += 1) {
      transform.position.set(0, 0.435 - i * separation, 0.013);
      transform.rotation.x = -0.44 + closure * 1.4;
      transform.updateMatrix();
      slats.setMatrixAt(i, transform.matrix);
    }
    slats.instanceMatrix.needsUpdate = true;
    slats.computeBoundingSphere();
    if (cord) {
      cord.scale.y = 1 + closure * 3;
      cord.position.y = 0.477 * (1 - cord.scale.y);
    }
    if (bead) bead.position.y = -closure * 1.34;
  }
  setClosure(0);
  blindsRig = { setClosure: setClosure };
}

function computeExplodeOffsets() {
  if (!root) return;
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) return;
  const center = box.getCenter(new THREE.Vector3());
  const magnitude = Math.max(0.28, Math.min(1.35, box.getSize(new THREE.Vector3()).length() * 0.2));
  slots.forEach(function (slot, index) {
    const slotBox = new THREE.Box3().setFromObject(slot.holder);
    const slotCenter = slotBox.getCenter(new THREE.Vector3());
    const direction = slotCenter.clone().sub(center);
    if (direction.lengthSq() < 0.00001) {
      const angle = index * 2.39996;
      direction.set(Math.cos(angle), 0.2, Math.sin(angle));
    }
    direction.normalize();
    slot.explodeOffset.copy(direction).multiplyScalar(magnitude);
  });
  maxExplodeOffset = magnitude;
  applyExplode();
}

function applyExplode() {
  for (const slot of slots) {
    slot.wrapper.position.copy(slot.explodeOffset).multiplyScalar(explodeProgress);
  }
}

function frameCombo() {
  if (!root) return;
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) return;
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const radius = sphere.radius + (exploded ? maxExplodeOffset * 1.05 : 0);
  const halfFov = (FOV * Math.PI) / 360;
  const vertical = radius / Math.sin(halfFov);
  const horizontal = radius / Math.sin(Math.atan(Math.tan(halfFov) * Math.max(0.1, camera.aspect)));
  const distance = Math.max(vertical, horizontal) * 1.08;
  camera.position.copy(sphere.center).addScaledVector(VIEW_DIRECTION, distance);
  camera.near = Math.max(0.02, distance / 120);
  camera.far = distance * 25;
  camera.updateProjectionMatrix();
  controls.target.copy(sphere.center);
  controls.minDistance = distance * 0.35;
  controls.maxDistance = distance * 2.8;
  controls.update();
}

function resize() {
  if (!renderer || !stage) return;
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  if (!userMoved) frameCombo();
}

function render() {
  if (!running) return;
  controls.update();
  if (Math.abs(explodeProgress - explodeTarget) > 0.001) {
    explodeProgress += (explodeTarget - explodeProgress) * 0.16;
    applyExplode();
  }
  if (blindsRig && Math.abs(blindsCurrent - blindsTarget) > 0.001) {
    blindsCurrent += (blindsTarget - blindsCurrent) * 0.12;
    blindsRig.setClosure(blindsCurrent);
  }
  if (selectionBox) selectionBox.update();
  renderer.render(scene, camera);
}

function hideLoader() {
  if (loaderEl) loaderEl.style.display = "none";
  if (fallbackEl) fallbackEl.classList.remove("show");
}

function showFallback() {
  if (loaderEl) loaderEl.style.display = "none";
  if (fallbackEl) fallbackEl.classList.add("show");
}

function disposeHolder(holder) {
  holder.traverse(function (object) {
    if (!object.isMesh) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach(function (material) { if (material) material.dispose(); });
  });
}

function disposeModel() {
  if (root) {
    root.traverse(function (object) {
      if (!object.isMesh) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach(function (material) { if (material) material.dispose(); });
    });
    scene.remove(root);
    root = null;
  }
  if (floor) {
    scene.remove(floor);
    floor.geometry.dispose();
    floor.material.dispose();
    floor = null;
  }
  slots = [];
  blindsRig = null;
  if (selectionBox) selectionBox.visible = false;
}

function rebuildSlot(slot, entry) {
  disposeHolder(slot.holder);
  slot.wrapper.remove(slot.holder);
  slot.holder = createHolder(entry, slot.targetMatrix);
  slot.entry = entry;
  slot.assetId = entry.id;
  slot.wrapper.add(slot.holder);
}

export function mount(combo, handlers) {
  session += 1;
  const token = session;
  running = true;
  userMoved = false;
  selectedIndex = -1;
  onSelect = handlers && typeof handlers.onSelect === "function" ? handlers.onSelect : null;
  exploded = false;
  explodeTarget = 0;
  explodeProgress = 0;
  maxExplodeOffset = 0;
  blindsRig = null;
  blindsCurrent = 0;
  blindsTarget = 0;
  try {
    init();
  } catch (error) {
    running = false;
    showFallback();
    return Promise.reject(error);
  }
  disposeModel();
  if (selectionBox) selectionBox.visible = false;
  if (loaderEl) loaderEl.style.display = "";
  if (fallbackEl) fallbackEl.classList.remove("show");
  return loadAssets()
    .then(function (map) {
      if (token !== session || !running) return null;
      build(combo, map);
      resize();
      frameCombo();
      renderer.setAnimationLoop(render);
      hideLoader();
      return { assetIds: getAssetIds(), hasBlinds: Boolean(blindsRig) };
    })
    .catch(function (error) {
      if (token === session) {
        running = false;
        showFallback();
      }
      throw error;
    });
}

export function unmount() {
  session += 1;
  running = false;
  if (renderer) renderer.setAnimationLoop(null);
  if (scene) disposeModel();
  selectedIndex = -1;
  onSelect = null;
}

export function reset() {
  userMoved = false;
  if (!renderer) return;
  resize();
  frameCombo();
}

export function getAssetIds() {
  return slots.map(function (slot) { return slot.assetId; });
}

export function select(index) {
  selectedIndex = index;
  if (!scene) return;
  if (!selectionBox) {
    selectionBox = new THREE.BoxHelper(new THREE.Object3D(), SELECTION_COLOR);
    selectionBox.material.depthTest = false;
    selectionBox.material.transparent = true;
    selectionBox.material.opacity = 0.9;
    selectionBox.renderOrder = 10;
    scene.add(selectionBox);
  }
  const slot = slots[index];
  if (!slot) {
    selectionBox.visible = false;
    return;
  }
  selectionBox.setFromObject(slot.wrapper);
  selectionBox.visible = true;
  selectionBox.update();
}

export function clearSelection() {
  selectedIndex = -1;
  if (selectionBox) selectionBox.visible = false;
}

export function replace(index, assetId) {
  if (!assetMap) return null;
  const slot = slots[index];
  const entry = assetMap.get(assetId);
  if (!slot || !entry) return null;
  const other = slots.find(function (item, itemIndex) { return itemIndex !== index && item.assetId === assetId; });
  const oldId = slot.assetId;
  rebuildSlot(slot, entry);
  if (other) {
    const oldEntry = assetMap.get(oldId);
    if (oldEntry) rebuildSlot(other, oldEntry);
  }
  computeExplodeOffsets();
  if (selectionBox && selectedIndex >= 0) {
    const selectedSlot = slots[selectedIndex];
    if (selectedSlot) {
      selectionBox.setFromObject(selectedSlot.wrapper);
      selectionBox.visible = true;
      selectionBox.update();
    }
  }
  return getAssetIds();
}

export function toggleExplode() {
  exploded = !exploded;
  explodeTarget = exploded ? 1 : 0;
  frameCombo();
  return exploded;
}

export function isExploded() {
  return exploded;
}

export function hasBlinds() {
  return Boolean(blindsRig);
}

export function setBlinds(open) {
  if (!blindsRig) return;
  blindsTarget = open ? 0 : 1;
}

export function getBlindsOpen() {
  return blindsTarget < 0.5;
}
