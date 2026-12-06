import { COMBOS, COMBOS_BY_ID, swapCandidates } from "./combo-data.js";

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
function sourceList(asset) {
  return asset && asset.sources ? asset.sources : [];
}

function sourceImage(asset) {
  const sources = sourceList(asset);
  const source = sources.find(function (item) { return item.view === "source"; }) || sources[0];
  return source ? "../" + source.image : "";
}

function viewLabel(source) {
  return lang() === "zh" ? (source.label || source.view) : (source.view_en || source.view);
}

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
    image.src = combo.image ? combo.image : sourceImage(cover);
    image.width = combo.image ? 1200 : 600;
    image.height = combo.image ? 900 : 600;
    image.alt = "";
    image.loading = "eager";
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
const infoEl = document.getElementById("combo-info");
const titleEl = document.getElementById("combo-title");
const introEl = document.getElementById("combo-intro");
const countEl = document.getElementById("combo-count");
const partsEl = document.getElementById("combo-parts");
const loaderEl = document.getElementById("combo-loader");
const fallbackEl = document.getElementById("combo-fallback");
const resetButton = document.getElementById("combo-reset");
const explodeButton = document.getElementById("combo-explode");
const blindsRow = document.getElementById("combo-blinds-row");
const blindsButton = document.getElementById("combo-blinds");
const blindsState = document.getElementById("combo-blinds-state");
const selectedEl = document.getElementById("combo-selected");
const selectedThumb = document.getElementById("selected-thumb");
const selectedName = document.getElementById("selected-name");
const selectedMeta = document.getElementById("selected-meta");
const clearButton = document.getElementById("combo-clear");
const swapBlock = document.getElementById("combo-swap-block");
const swapCount = document.getElementById("swap-count");
const swapGrid = document.getElementById("swap-grid");
const browseEl = document.getElementById("combo-browse");
const previewImg = document.getElementById("combo-preview-img");
const viewsEl = document.getElementById("combo-views");
const promptEl = document.getElementById("combo-prompt");
const promptBox = document.getElementById("combo-prompt-box");
const copyButton = document.getElementById("combo-copy");

let currentCombo = null;
let currentAssets = [];
let selectedIndex = -1;
let lastFocus = null;
let viewer = null;
let viewerPromise = null;
let openToken = 0;
let exploded = false;
let blindsOpen = true;
let activeView = 0;
let promptToken = 0;
const promptCache = {};

function showLoader() {
  loaderEl.style.display = "";
  fallbackEl.classList.remove("show");
}
function showFallback() {
  loaderEl.style.display = "none";
  fallbackEl.classList.add("show");
}

function renderParts() {
  countEl.textContent = currentAssets.length + " " + t("parts");
  partsEl.textContent = "";
  const groups = new Map();
  currentAssets.forEach(function (id, index) {
    const asset = assetsById.get(id);
    if (!asset) return;
    if (!groups.has(asset.category)) groups.set(asset.category, []);
    groups.get(asset.category).push({ asset: asset, index: index });
  });
  for (const entries of groups.values()) {
    const head = document.createElement("div");
    head.className = "combo-group";
    head.textContent = assetCategory(entries[0].asset);
    partsEl.appendChild(head);
    for (const entry of entries) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "combo-part" + (entry.index === selectedIndex ? " is-selected" : "");
      button.dataset.index = String(entry.index);
      button.setAttribute("aria-pressed", entry.index === selectedIndex ? "true" : "false");
      const image = document.createElement("img");
      image.src = sourceImage(entry.asset);
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      const name = document.createElement("span");
      name.className = "combo-part-name";
      name.textContent = assetName(entry.asset);
      button.append(image, name);
      partsEl.appendChild(button);
    }
  }
}

function setPreview(asset, index) {
  const sources = sourceList(asset);
  const source = sources[index] || sources[0];
  if (!source) {
    previewImg.removeAttribute("src");
    return;
  }
  activeView = sources.indexOf(source);
  previewImg.src = "../" + source.image;
  previewImg.alt = assetName(asset) + " · " + viewLabel(source);
  Array.prototype.forEach.call(viewsEl.children, function (button, buttonIndex) {
    button.classList.toggle("is-active", buttonIndex === activeView);
    button.setAttribute("aria-pressed", buttonIndex === activeView ? "true" : "false");
  });
}

function renderViews(asset) {
  const sources = sourceList(asset);
  viewsEl.textContent = "";
  viewsEl.hidden = sources.length < 2;
  activeView = Math.max(0, sources.findIndex(function (source) { return source.view === "source"; }));
  for (const source of sources) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "view-item";
    button.dataset.view = String(sources.indexOf(source));
    button.setAttribute("aria-pressed", "false");
    const image = document.createElement("img");
    image.src = "../" + source.image;
    image.alt = "";
    image.loading = "eager";
    image.decoding = "async";
    const label = document.createElement("span");
    label.textContent = viewLabel(source);
    button.append(image, label);
    viewsEl.appendChild(button);
  }
  setPreview(asset, activeView);
}

function renderSwap(asset) {
  const candidates = swapCandidates(asset.id)
    .filter((id) => id !== asset.id)
    .map((id) => assetsById.get(id))
    .filter(Boolean);
  swapBlock.hidden = candidates.length === 0;
  swapCount.textContent = candidates.length ? candidates.length + " " + t("parts") : "";
  swapGrid.textContent = "";
  for (const candidate of candidates) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "swap-item";
    button.dataset.asset = candidate.id;
    const image = document.createElement("img");
    image.src = sourceImage(candidate);
    image.alt = "";
    image.loading = "eager";
    image.decoding = "async";
    const name = document.createElement("span");
    name.textContent = assetName(candidate);
    button.append(image, name);
    swapGrid.appendChild(button);
  }
}

function currentAsset() {
  return selectedIndex >= 0 ? assetsById.get(currentAssets[selectedIndex]) : null;
}

function loadPrompt(asset) {
  const token = ++promptToken;
  if (promptCache[asset.id]) {
    promptEl.textContent = promptCache[asset.id];
    promptBox.classList.remove("loading");
    return;
  }
  promptBox.classList.add("loading");
  promptEl.textContent = t("Loading prompt…");
  fetch("../" + asset.prompt)
    .then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.text();
    })
    .then(function (text) {
      promptCache[asset.id] = text;
      if (token !== promptToken) return;
      const active = currentAsset();
      if (!active || active.id !== asset.id) return;
      promptEl.textContent = text;
      promptBox.classList.remove("loading");
    })
    .catch(function () {
      if (token !== promptToken) return;
      const active = currentAsset();
      if (!active || active.id !== asset.id) return;
      promptEl.textContent = t("Could not load the prompt here.");
      promptBox.classList.remove("loading");
    });
}

function renderSelected() {
  const asset = currentAsset();
  if (!asset) {
    selectedEl.hidden = true;
    selectedIndex = -1;
    swapGrid.textContent = "";
    viewsEl.textContent = "";
    previewImg.removeAttribute("src");
    promptToken += 1;
    infoEl.classList.remove("is-detail");
    browseEl.hidden = false;
    return;
  }
  selectedEl.hidden = false;
  infoEl.classList.add("is-detail");
  browseEl.hidden = true;
  selectedThumb.src = sourceImage(asset);
  selectedName.textContent = assetName(asset);
  selectedMeta.textContent = assetCategory(asset) + " · " + asset.tris + " " + t("triangles");
  renderViews(asset);
  renderSwap(asset);
  loadPrompt(asset);
}

function updateBlinds() {
  if (!blindsButton) return;
  blindsButton.setAttribute("aria-pressed", blindsOpen ? "false" : "true");
  blindsState.textContent = t(blindsOpen ? "Open" : "Closed");
}

function updateControls() {
  if (!explodeButton) return;
  explodeButton.hidden = currentAssets.length < 2;
  explodeButton.textContent = t(exploded ? "Reassemble" : "Explode");
  explodeButton.setAttribute("aria-pressed", exploded ? "true" : "false");
  const hasBlinds = currentAssets.indexOf("E009") !== -1;
  blindsRow.hidden = !hasBlinds;
  if (hasBlinds) updateBlinds();
}

function renderInfo() {
  if (!currentCombo) return;
  titleEl.textContent = comboName(currentCombo);
  introEl.textContent = comboIntro(currentCombo);
  renderParts();
  renderSelected();
  updateControls();
}

function selectPart(index) {
  if (index < 0) {
    clearSelection();
    return;
  }
  if (index >= currentAssets.length) return;
  selectedIndex = index;
  renderParts();
  renderSelected();
  if (viewer) viewer.select(index);
}

function clearSelection() {
  selectedIndex = -1;
  renderParts();
  renderSelected();
  if (viewer) viewer.clearSelection();
}

function replacePart(assetId) {
  if (!viewer || selectedIndex < 0) return;
  const ids = viewer.replace(selectedIndex, assetId);
  if (!ids) return;
  currentAssets = ids;
  renderParts();
  renderSelected();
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

function handleViewerSelect(index) {
  if (index < 0) clearSelection();
  else selectPart(index);
}

function openCombo(id, push) {
  const combo = COMBOS_BY_ID.get(id);
  if (!combo || !modal) return;
  if (!modal.classList.contains("open")) lastFocus = document.activeElement;
  currentCombo = combo;
  currentAssets = combo.assets.slice();
  selectedIndex = -1;
  exploded = false;
  blindsOpen = true;
  openToken += 1;
  const token = openToken;
  renderInfo();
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
    .then(function (module) {
      if (token !== openToken) return null;
      viewer = module;
      return module.mount(combo, { onSelect: handleViewerSelect }).then(function (state) {
        if (token !== openToken) return;
        if (state && state.assetIds) {
          currentAssets = state.assetIds;
          renderParts();
          renderSelected();
        }
        updateControls();
      });
    })
    .catch(function () {
      if (token === openToken) showFallback();
    });
}

function closeCombo(fromHash) {
  if (!modal || !modal.classList.contains("open")) return;
  openToken += 1;
  if (viewer) viewer.unmount();
  viewer = null;
  currentCombo = null;
  currentAssets = [];
  selectedIndex = -1;
  exploded = false;
  blindsOpen = true;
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
  if (explodeButton) {
    explodeButton.addEventListener("click", function () {
      if (!viewer) return;
      exploded = viewer.toggleExplode();
      updateControls();
    });
  }
  if (blindsButton) {
    blindsButton.addEventListener("click", function () {
      if (!viewer) return;
      blindsOpen = !blindsOpen;
      viewer.setBlinds(blindsOpen);
      updateBlinds();
    });
  }
  if (clearButton) clearButton.addEventListener("click", clearSelection);
  if (viewsEl) {
    viewsEl.addEventListener("click", function (event) {
      const button = event.target.closest("[data-view]");
      const asset = currentAsset();
      if (!button || !asset) return;
      setPreview(asset, Number(button.dataset.view));
    });
  }
  if (copyButton) {
    copyButton.addEventListener("click", function () {
      const text = promptEl.textContent || "";
      const button = this;
      function done() {
        button.textContent = t("Copied");
        setTimeout(function () { button.textContent = t("Copy"); }, 1400);
      }
      function fallbackCopy() {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try { document.execCommand("copy"); done(); } catch (error) { /* noop */ }
        document.body.removeChild(area);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    });
  }
  if (partsEl) {
    partsEl.addEventListener("click", function (event) {
      const button = event.target.closest("[data-index]");
      if (!button) return;
      selectPart(Number(button.dataset.index));
    });
  }
  if (swapGrid) {
    swapGrid.addEventListener("click", function (event) {
      const button = event.target.closest("[data-asset]");
      if (!button) return;
      replacePart(button.dataset.asset);
    });
  }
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
  if (currentCombo) renderInfo();
});

renderGrid();
fromHash();
