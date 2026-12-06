import { COMBOS, COMBOS_BY_ID } from "./combo-data.js";

const I = window.CABIN_I18N;
const t = (text) => (I ? I.t(text) : text);
const lang = () => (I ? I.lang : "en");
const catalog = window.CABIN_CATALOG || { assets: [] };
const assetsById = new Map(catalog.assets.map((asset) => [asset.id, asset]));

function comboName(combo) {
  return lang() === "zh" ? combo.name_zh : combo.name;
}
function comboIntro(combo) {
  return lang() === "zh" ? combo.intro_zh : combo.intro;
}
function assetName(asset) {
  return lang() === "zh" ? asset.name_zh : asset.name;
}
function assetCategory(asset) {
  return lang() === "zh" ? asset.category_zh : asset.category_en;
}

/* ------------------------------------------------------------ hero */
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
    if (!img) {
      window.location.href = target;
      return;
    }
    const rect = img.getBoundingClientRect();
    const overlay = document.createElement("div");
    overlay.className = "expand-overlay";
    const clone = img.cloneNode(false);
    clone.className = "expand-img";
    clone.removeAttribute("data-parallax");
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
    setTimeout(function () {
      window.location.href = target;
    }, 720);
  });
})();

/* ------------------------------------------------------------ grid */
const grid = document.getElementById("assembly-grid");

function renderGrid() {
  if (!grid) return;
  grid.textContent = "";
  const fragment = document.createDocumentFragment();
  for (const combo of COMBOS) {
    const cover = assetsById.get(combo.cover) || assetsById.get(combo.assets[0]);
    const link = document.createElement("a");
    link.className = "assembly-open";
    link.href = "#assembly-" + combo.id;
    link.dataset.assembly = combo.id;

    const media = document.createElement("span");
    media.className = "assembly-img";
    const image = document.createElement("img");
    image.src = combo.image ? combo.image : (cover ? "../" + cover.files.thumb : "");
    image.width = combo.image ? 1200 : 600;
    image.height = combo.image ? 900 : 600;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.dataset.parallax = "8";
    media.appendChild(image);

    const body = document.createElement("span");
    body.className = "assembly-body";
    const title = document.createElement("h3");
    title.className = "assembly-title";
    title.textContent = comboName(combo);
    const intro = document.createElement("p");
    intro.className = "assembly-intro";
    intro.textContent = comboIntro(combo);
    const meta = document.createElement("span");
    meta.className = "assembly-meta";
    const count = document.createElement("span");
    count.className = "assembly-count";
    count.textContent = combo.assets.length + " " + t("parts");
    const arrow = document.createElement("span");
    arrow.className = "assembly-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    meta.append(count, arrow);
    body.append(title, intro, meta);

    link.append(media, body);
    fragment.appendChild(link);
  }
  grid.appendChild(fragment);
  requestAnimationFrame(function () {
    window.dispatchEvent(new Event("scroll"));
  });
}

/* ------------------------------------------------------------ modal */
const modal = document.getElementById("combo-modal");
const closeButton = document.getElementById("combo-close");
const panel = modal ? modal.querySelector(".combo-panel") : null;
const titleEl = document.getElementById("combo-title");
const introEl = document.getElementById("combo-intro");
const countEl = document.getElementById("combo-count");
const partsEl = document.getElementById("combo-parts");
const loaderEl = document.getElementById("combo-loader");
const fallbackEl = document.getElementById("combo-fallback");
const resetButton = document.getElementById("combo-reset");

let currentCombo = null;
let lastFocus = null;
let viewer = null;
let viewerPromise = null;
let openToken = 0;

function showLoader() {
  loaderEl.style.display = "";
  fallbackEl.classList.remove("show");
}
function showFallback() {
  loaderEl.style.display = "none";
  fallbackEl.classList.add("show");
}

function renderInfo(combo) {
  titleEl.textContent = comboName(combo);
  introEl.textContent = comboIntro(combo);
  countEl.textContent = combo.assets.length + " " + t("parts");
  partsEl.textContent = "";
  const groups = new Map();
  for (const id of combo.assets) {
    const asset = assetsById.get(id);
    if (!asset) continue;
    if (!groups.has(asset.category)) groups.set(asset.category, []);
    groups.get(asset.category).push(asset);
  }
  for (const assets of groups.values()) {
    const head = document.createElement("div");
    head.className = "combo-group";
    head.textContent = assetCategory(assets[0]);
    partsEl.appendChild(head);
    for (const asset of assets) {
      const figure = document.createElement("figure");
      figure.className = "combo-part";
      figure.dataset.asset = asset.id;
      const image = document.createElement("img");
      image.src = "../" + asset.files.thumb;
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      const caption = document.createElement("figcaption");
      caption.textContent = assetName(asset);
      figure.append(image, caption);
      partsEl.appendChild(figure);
    }
  }
}

function trapFocus(event) {
  if (!panel) return;
  const focusable = Array.from(panel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((node) => node.offsetParent !== null);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function openCombo(id, push) {
  const combo = COMBOS_BY_ID.get(id);
  if (!combo || !modal) return;
  if (!modal.classList.contains("open")) lastFocus = document.activeElement;
  currentCombo = combo;
  openToken += 1;
  const token = openToken;
  renderInfo(combo);
  if (!modal.classList.contains("open")) {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("has-modal");
    closeButton.focus();
  }
  showLoader();
  if (push && location.hash !== "#assembly-" + id) {
    history.pushState({ assembly: id }, "", "#assembly-" + id);
  }
  if (!viewerPromise) viewerPromise = import("./combo-viewer.js");
  viewerPromise
    .then((module) => {
      if (token !== openToken) return undefined;
      viewer = module;
      return module.mount(combo);
    })
    .catch(() => {
      if (token === openToken) showFallback();
    });
}

function closeCombo(fromHash) {
  if (!modal || !modal.classList.contains("open")) return;
  openToken += 1;
  if (viewer) viewer.unmount();
  viewer = null;
  currentCombo = null;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("has-modal");
  if (!fromHash && /^#assembly-/.test(location.hash)) {
    history.replaceState(null, "", location.pathname + location.search);
  }
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

function fromHash() {
  const match = /^#assembly-(.+)$/.exec(location.hash);
  if (match && COMBOS_BY_ID.has(match[1])) openCombo(match[1], false);
  else closeCombo(true);
}

if (grid) {
  grid.addEventListener("click", function (event) {
    const link = event.target.closest("[data-assembly]");
    if (!link) return;
    event.preventDefault();
    openCombo(link.dataset.assembly, true);
  });
}

if (modal) {
  document.querySelectorAll("[data-close-combo]").forEach(function (element) {
    element.addEventListener("click", function () { closeCombo(false); });
  });
  if (closeButton) closeButton.addEventListener("click", function () { closeCombo(false); });
  if (resetButton) resetButton.addEventListener("click", function () { if (viewer) viewer.reset(); });
  document.addEventListener("keydown", function (event) {
    if (!modal.classList.contains("open")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeCombo(false);
    } else if (event.key === "Tab") {
      trapFocus(event);
    }
  });
  window.addEventListener("hashchange", fromHash);
}

document.addEventListener("cabin:lang", function () {
  renderGrid();
  if (currentCombo) renderInfo(currentCombo);
});

renderGrid();
fromHash();
