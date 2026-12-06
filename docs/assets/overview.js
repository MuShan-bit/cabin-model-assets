import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const I = window.CABIN_I18N;
const t = (s) => (I ? I.t(s) : s);
const lang = () => (I ? I.lang : "en");
const params = new URLSearchParams(window.location.search);

/* ------------------------------------------------------------------ hero */
(function hero() {
  const link = document.querySelector("[data-cabin-link]");
  if (!link) return;
  const target = link.getAttribute("href");
  link.addEventListener("click", function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.location.href = target;
      return;
    }
    const img = link.querySelector("img");
    if (!img) { window.location.href = target; return; }
    const rect = img.getBoundingClientRect();
    const overlay = document.createElement("div");
    overlay.className = "expand-overlay";
    const clone = img.cloneNode(false);
    clone.className = "expand-img";
    clone.style.left = rect.left + "px";
    clone.style.top = rect.top + "px";
    clone.style.width = rect.width + "px";
    clone.style.height = rect.height + "px";
    const label = document.createElement("span");
    label.className = "expand-label";
    label.textContent = t("Step inside the cabin");
    overlay.appendChild(clone);
    overlay.appendChild(label);
    document.body.appendChild(overlay);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        overlay.classList.add("go");
        clone.style.left = "0px";
        clone.style.top = "0px";
        clone.style.width = "100vw";
        clone.style.height = "100vh";
        clone.style.borderRadius = "0px";
      });
    });
    setTimeout(function () { window.location.href = target; }, 720);
  });
})();

/* ------------------------------------------------------------------ room */
const canvas = document.getElementById("room-canvas");
if (canvas) {
  const shell = canvas.parentElement;
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.95;

  const hemi = new THREE.HemisphereLight(0xfff3e0, 0x2a2420, 0.75);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffe4bd, 2.0);
  key.position.set(-4, 9, 7);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xbcd8ff, 0.65);
  fill.position.set(7, 4, -6);
  scene.add(fill);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);
  camera.position.set(7.5, 7.5, 9.5);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.enablePan = false;
  controls.minPolarAngle = 0.66;
  controls.maxPolarAngle = 1.34;
  controls.minDistance = 7;
  controls.maxDistance = 20;
  controls.target.set(0, 1.2, 0);

  const groups = [];
  let roomRoot = null;
  let baseCamera = camera.position.clone();
  let baseTarget = controls.target.clone();
  let targetExplode = 0;
  let explode = 0;
  let ledOn = true;
  let bookStyle = ["original", "warm", "cool"].indexOf(params.get("book")) >= 0 ? params.get("book") : "original";
  let ledMaterials = [];
  let bookMaterials = [];
  const bookTints = {
    original: new THREE.Color(1, 1, 1),
    warm: new THREE.Color(1.0, 0.80, 0.58),
    cool: new THREE.Color(0.70, 0.84, 1.0)
  };

  function groupDefs() {
    return [
      ["bed", ["Bed_Assembly", "E022"], new THREE.Vector3(-0.72, 0.18, 0.62)],
      ["desk", ["E024", "E025", "E026", "E027", "E028", "Workstation", "WallDecor"], new THREE.Vector3(0.72, 0.22, 0.55)],
      ["shelf", ["E016", "E023"], new THREE.Vector3(-0.10, 0.62, -0.28)],
      ["plants", ["Plants"], new THREE.Vector3(0.38, 0.72, 0.05)]
    ];
  }

  function collectMaterials(mesh, list) {
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach(function (mat) {
      if (!mat) return;
      const mat2 = mat.clone();
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(function (m) { return m === mat ? mat2 : m; }) : mat2;
      list.push({ mat: mat2, base: mat2.color ? mat2.color.clone() : null });
    });
  }

  function applyBooks() {
    const tint = bookTints[bookStyle] || bookTints.original;
    bookMaterials.forEach(function (entry) {
      if (entry.base && entry.mat.color) entry.mat.color.copy(entry.base).multiply(tint);
    });
    document.querySelectorAll("[data-book-style]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-book-style") === bookStyle);
    });
  }

  function applyLED() {
    ledMaterials.forEach(function (entry) {
      if (entry.mat.emissiveIntensity !== undefined) {
        entry.mat.emissiveIntensity = ledOn ? (entry.baseIntensity || 1.4) : 0;
      }
    });
  }

  function setLED(on) {
    ledOn = on;
    const sw = document.getElementById("led-toggle");
    const lab = document.getElementById("led-label");
    if (sw) sw.classList.toggle("on", ledOn);
    if (lab) lab.textContent = t(ledOn ? "On" : "Off");
    applyLED();
    document.querySelectorAll("[data-toggle-led]").forEach(function (b) { b.setAttribute("aria-pressed", String(ledOn)); });
  }

  function setExplode(on) {
    targetExplode = on ? 1 : 0;
    const btn = document.getElementById("explode-btn");
    if (btn) {
      btn.textContent = t(targetExplode > 0.5 ? "Reassemble" : "Explode");
      btn.classList.toggle("active", targetExplode > 0.5);
    }
  }

  function resetView() {
    camera.position.copy(baseCamera);
    controls.target.copy(baseTarget);
    controls.update();
  }

  function fitView() {
    if (!roomRoot) return;
    const box = new THREE.Box3().setFromObject(roomRoot);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const target = center.clone();
    target.y -= 0.22;
    const dir = new THREE.Vector3(0.72, 0.62, 0.86).normalize();
    const corners = [];
    [box.min.x, box.max.x].forEach(function (x) {
      [box.min.y, box.max.y].forEach(function (y) {
        [box.min.z, box.max.z].forEach(function (z) {
          corners.push(new THREE.Vector3(x, y, z));
        });
      });
    });
    let dist = Math.max(5, size.length() * 1.15);
    for (let i = 0; i < 18; i++) {
      camera.position.copy(target).addScaledVector(dir, dist);
      camera.lookAt(target);
      camera.updateMatrixWorld(true);
      camera.updateProjectionMatrix();
      let max = 0;
      corners.forEach(function (c) {
        const p = c.clone().project(camera);
        max = Math.max(max, Math.abs(p.x), Math.abs(p.y));
      });
      if (max < 0.90) break;
      dist *= 1.09;
    }
    camera.position.copy(target).addScaledVector(dir, dist);
    controls.target.copy(target);
    controls.maxDistance = Math.max(30, dist * 1.4);
    controls.update();
    baseCamera = camera.position.clone();
    baseTarget = controls.target.clone();
  }

  function loop() {
    explode += (targetExplode - explode) * 0.10;
    const e = explode < 0.001 ? 0 : explode > 0.999 ? 1 : explode * explode * (3 - 2 * explode);
    groups.forEach(function (g) {
      if (!g.obj || !g.base) return;
      g.obj.position.copy(g.base).addScaledVector(g.offset, e);
    });
    controls.update();
    renderer.render(scene, camera);
  }

  function resize() {
    const r = shell.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
    if (roomRoot) fitView();
  }

  new ResizeObserver(resize).observe(shell);
  resize();
  renderer.setAnimationLoop(loop);

  new GLTFLoader().load("../assets/scene/cabin-web.glb", function (gltf) {
    roomRoot = gltf.scene;
    scene.add(roomRoot);
    const defs = groupDefs();
    defs.forEach(function (def) {
      const root = new THREE.Group();
      root.name = "collection_" + def[0];
      roomRoot.add(root);
      roomRoot.children.slice().forEach(function (child) {
        if (child === root) return;
        const n = child.name || "";
        const matched = def[1].some(function (prefix) { return n === prefix || n.indexOf(prefix) === 0; });
        if (matched) root.attach(child);
      });
      if (root.children.length) groups.push({ key: def[0], obj: root, base: root.position.clone(), offset: def[2] });
    });

    // book materials
    roomRoot.traverse(function (o) {
      if (!o.isMesh) return;
      if (/^E0(5[3-9]|6[0-9]|7[0-7])_/.test(o.name)) {
        const list = [];
        collectMaterials(o, list);
        bookMaterials = bookMaterials.concat(list);
      }
      if (/^E0(4[7-9]|5[0-2])_/.test(o.name)) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach(function (m) {
          if (m && m.emissive) ledMaterials.push({ mat: m, baseIntensity: m.emissiveIntensity || 1.4 });
        });
      }
    });
    applyBooks();
    applyLED();
    fitView();
    const loading = document.getElementById("room-loading");
    if (loading) { loading.classList.add("hidden"); loading.style.display = "none"; }
    window.__cabinRoomReady = true;
  }, function (ev) {
    const loading = document.getElementById("room-loading");
    if (loading && ev.total) loading.textContent = t("Loading the room…") + " " + Math.round(ev.loaded / ev.total * 100) + "%";
  }, function () {
    const loading = document.getElementById("room-loading");
    if (loading) loading.textContent = t("Could not load the room model.");
  });

  document.querySelectorAll("[data-book-style]").forEach(function (b) {
    b.addEventListener("click", function () {
      bookStyle = b.getAttribute("data-book-style");
      applyBooks();
    });
  });
  const ledBtn = document.getElementById("led-toggle");
  if (ledBtn) ledBtn.addEventListener("click", function () { setLED(!ledOn); });
  const explodeBtn = document.getElementById("explode-btn");
  if (explodeBtn) explodeBtn.addEventListener("click", function () { setExplode(targetExplode < 0.5); });
  const resetBtn = document.getElementById("reset-btn");
  if (resetBtn) resetBtn.addEventListener("click", resetView);
  document.querySelectorAll("[data-toggle-led]").forEach(function (b) {
    b.addEventListener("click", function () { setLED(!ledOn); });
  });

  setExplode(params.get("explode") === "1");
  setLED(ledOn);
  applyBooks();
  document.addEventListener("cabin:lang", function () {
    setLED(ledOn);
    setExplode(targetExplode > 0.5);
  });
}

/* --------------------------------------------------------- plant modal */
const plantModal = document.getElementById("plant-modal");
if (plantModal) {
  const plants = [
    { id: "E037", label: "Shelf trailing pothos", thumb: "../assets/thumbs/E037.webp", file: "../assets/models/E037/E037.glb" },
    { id: "E039", label: "Bookcase trailing pothos", thumb: "../assets/thumbs/E039.webp", file: "../assets/models/E039/E039.glb" },
    { id: "E041", label: "Desk rosette", thumb: "../assets/thumbs/E041.webp", file: "../assets/models/E041/E041.glb" }
  ];
  const pots = [
    { id: "E038", label: "Light grey planter", thumb: "../assets/thumbs/E038.webp", file: "../assets/models/E038/E038.glb", h: 0.25 },
    { id: "E040", label: "Charcoal planter", thumb: "../assets/thumbs/E040.webp", file: "../assets/models/E040/E040.glb", h: 0.20 },
    { id: "E042", label: "White square planter", thumb: "../assets/thumbs/E042.webp", file: "../assets/models/E042/E042.glb", h: 0.22 }
  ];
  let selectedPlant = 0;
  let selectedPot = 0;
  var _qp = parseInt(params.get("plant"), 10);
  var _qo = parseInt(params.get("pot"), 10);
  if (_qp >= 0 && _qp < 3) selectedPlant = _qp;
  if (_qo >= 0 && _qo < 3) selectedPot = _qo;
  let scene = null, camera = null, renderer = null, controls = null, stage = null;
  let models = { plant: [], pot: [] };
  let loaded = false;
  let open = false;
  let restoreFocus = null;

  function buildOptions(container, items, type) {
    if (!container) return;
    container.innerHTML = "";
    items.forEach(function (item, i) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "plant-opt" + ((type === "plant" ? selectedPlant : selectedPot) === i ? " active" : "");
      const img = document.createElement("img");
      img.src = item.thumb;
      img.alt = "";
      img.loading = "lazy";
      const span = document.createElement("span");
      span.textContent = t(item.label);
      b.appendChild(img);
      b.appendChild(span);
      b.addEventListener("click", function () {
        if (type === "plant") selectedPlant = i; else selectedPot = i;
        buildOptions(container, items, type);
        updatePlant();
      });
      container.appendChild(b);
    });
  }

  function placeModel(obj, targetH) {
    obj.scale.set(1, 1, 1);
    obj.position.set(0, 0, 0);
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const k = targetH / Math.max(0.0001, size.y);
    obj.scale.setScalar(k);
    box.setFromObject(obj);
    const center = box.getCenter(new THREE.Vector3());
    obj.position.x -= center.x;
    obj.position.z -= center.z;
    obj.position.y -= box.min.y;
    obj.updateMatrixWorld(true);
    return box;
  }

  function updatePlant() {
    if (!scene) return;
    models.plant.forEach(function (o) { o.visible = false; });
    models.pot.forEach(function (o) { o.visible = false; });
    if (!models.plant[selectedPlant] || !models.pot[selectedPot]) return;
    const plant = models.plant[selectedPlant];
    const pot = models.pot[selectedPot];
    pot.visible = true;
    plant.visible = true;
    const potTop = pots[selectedPot].h;
    plant.position.y = potTop - 0.015;
    const caption = document.getElementById("plant-caption");
    if (caption) caption.textContent = t(plants[selectedPlant].label) + " · " + t(pots[selectedPot].label);
  }

  function init() {
    if (loaded) return;
    loaded = true;
    const canvas = document.getElementById("plant-canvas");
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 1.0;
    scene.add(new THREE.HemisphereLight(0xfff3e0, 0x2a2420, 1.0));
    const key = new THREE.DirectionalLight(0xffe4bd, 2.4);
    key.position.set(-2, 4, 3);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xbcd8ff, 0.7);
    fill.position.set(3, 2, -2);
    scene.add(fill);
    camera = new THREE.PerspectiveCamera(32, 1, 0.05, 20);
    camera.position.set(1.05, 0.95, 1.28);
    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.target.set(0, 0.33, 0);
    controls.minDistance = 1.15;
    controls.maxDistance = 3.0;
    controls.minPolarAngle = 0.55;
    controls.maxPolarAngle = 1.45;
    stage = canvas.parentElement;
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.29, 0.025, 48),
      new THREE.MeshStandardMaterial({ color: 0x6b5d4c, roughness: 0.92, metalness: 0.0 })
    );
    plinth.position.y = -0.016;
    scene.add(plinth);
    new ResizeObserver(function () {
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
    }).observe(stage);
    renderer.setAnimationLoop(function () {
      if (!open) return;
      controls.update();
      renderer.render(scene, camera);
    });
    const loader = new GLTFLoader();
    Promise.all(plants.map(function (p) { return loader.loadAsync(p.file); })).then(function (gltfs) {
      models.plant = gltfs.map(function (g, i) {
        const obj = g.scene;
        obj.visible = false;
        scene.add(obj);
        placeModel(obj, 0.48);
        return obj;
      });
      return Promise.all(pots.map(function (p) { return loader.loadAsync(p.file); }));
    }).then(function (gltfs) {
      models.pot = gltfs.map(function (g, i) {
        const obj = g.scene;
        obj.visible = false;
        scene.add(obj);
        placeModel(obj, pots[i].h);
        return obj;
      });
      updatePlant();
    }).catch(function () {
      const stageEl = document.querySelector(".plant-stage");
      if (stageEl) stageEl.setAttribute("data-error", "1");
    });
  }

  function openPlant() {
    init();
    restoreFocus = document.activeElement;
    plantModal.classList.add("open");
    plantModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("has-modal");
    open = true;
    const r = document.querySelector(".plant-stage").getBoundingClientRect();
    if (renderer && r.width) {
      renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
    }
    buildOptions(document.getElementById("plant-opts"), plants, "plant");
    buildOptions(document.getElementById("pot-opts"), pots, "pot");
    updatePlant();
    const close = plantModal.querySelector(".plant-close");
    if (close) close.focus({ preventScroll: true });
  }
  function closePlant() {
    open = false;
    plantModal.classList.remove("open");
    plantModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("has-modal");
    if (restoreFocus) restoreFocus.focus({ preventScroll: true });
  }
  document.querySelectorAll("[data-open-plants]").forEach(function (b) { b.addEventListener("click", openPlant); });
  const openBtn = document.getElementById("plants-btn");
  if (openBtn) openBtn.addEventListener("click", openPlant);
  plantModal.querySelectorAll("[data-close-plant]").forEach(function (b) { b.addEventListener("click", closePlant); });
  document.addEventListener("keydown", function (e) {
    if (plantModal.classList.contains("open") && e.key === "Escape") closePlant();
  });
  document.addEventListener("cabin:lang", function () {
    buildOptions(document.getElementById("plant-opts"), plants, "plant");
    buildOptions(document.getElementById("pot-opts"), pots, "pot");
    updatePlant();
  });
  if (params.get("plants") === "1") setTimeout(openPlant, 250);
}
