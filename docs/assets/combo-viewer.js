import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const SCENE_URL = new URL("../assets/scene/cabin-web.glb", document.baseURI).href;
const FOV = 32;
const VIEW_DIRECTION = new THREE.Vector3(1, 0.72, 1.25).normalize();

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
let slots = [];
let assetMap = null;
let gltfPromise = null;
let session = 0;
let running = false;
let userMoved = false;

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
}

function collectAssets(sceneRoot) {
  const map = new Map();
  sceneRoot.updateMatrixWorld(true);
  const roots = [];
  sceneRoot.traverse(function (object) {
    const match = /^E(\d{3})/.exec(object.name || "");
    if (!match) return;
    let parent = object.parent;
    while (parent) {
      if (/^E\d{3}/.test(parent.name || "")) return;
      parent = parent.parent;
    }
    roots.push({ object: object, id: "E" + match[1] });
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
    if (parts.length) map.set(rootEntry.id, { rootMatrix: rootMatrix, parts: parts });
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
  if (Array.isArray(material)) return material.map(function (item) { return item.clone(); });
  return material ? material.clone() : material;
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
    wrapper.add(holder);
    root.add(wrapper);
    slots.push({ assetId: id, entry: entry, targetMatrix: targetMatrix, holder: holder, wrapper: wrapper });
  }
  root.updateMatrixWorld(true);
  scene.add(root);
  addFloor();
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

function frameCombo() {
  if (!root) return;
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) return;
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxSize = Math.max(size.x, size.y, size.z, 0.1);
  const fitHeight = maxSize / (2 * Math.tan((FOV * Math.PI) / 360));
  const distance = (fitHeight / Math.max(0.55, Math.min(1, camera.aspect))) * 1.22;
  camera.position.copy(center).addScaledVector(VIEW_DIRECTION, distance);
  camera.near = Math.max(0.02, distance / 120);
  camera.far = distance * 25;
  camera.updateProjectionMatrix();
  controls.target.copy(center);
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
}

export function mount(combo) {
  session += 1;
  const token = session;
  userMoved = false;
  running = true;
  try {
    init();
  } catch (error) {
    running = false;
    showFallback();
    return Promise.reject(error);
  }
  disposeModel();
  if (loaderEl) loaderEl.style.display = "";
  if (fallbackEl) fallbackEl.classList.remove("show");
  return loadAssets()
    .then(function (map) {
      if (token !== session || !running) return;
      build(combo, map);
      resize();
      frameCombo();
      renderer.setAnimationLoop(render);
      hideLoader();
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
}

export function reset() {
  userMoved = false;
  if (!renderer) return;
  resize();
  frameCombo();
}
