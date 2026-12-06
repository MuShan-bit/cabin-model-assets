(function () {
  "use strict";
  var data = window.CABIN_CATALOG || { assets: [], categories: [], stats: {} };
  var I = window.CABIN_I18N;
  function t(text) { return I ? I.t(text) : text; }
  function lang() { return I ? I.lang : "en"; }
  var ROOT = "../";
  var byId = {};
  data.assets.forEach(function (a) { byId[a.id] = a; });

  var shortCat = {
    architecture: "Architecture", furniture: "Furniture", electronics: "Electronics",
    plants: "Plants", storage: "Storage", led: "LED", books: "Books"
  };

  var grid = document.getElementById("grid");
  var chips = document.getElementById("chips");
  var search = document.getElementById("search");
  var sort = document.getElementById("sort");
  var count = document.getElementById("count");
  var state = { q: "", cat: "all", sort: "id" };
  var list = [];
  var current = null;
  var currentList = [];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function img(src, alt, w, h) {
    var i = new Image();
    i.src = src;
    i.alt = alt || "";
    if (w) i.width = w;
    if (h) i.height = h;
    i.loading = "lazy";
    i.decoding = "async";
    return i;
  }
  function previewSource(a) {
    var sources = a.sources || [];
    for (var i = 0; i < sources.length; i += 1) {
      if (sources[i].view === "source") return sources[i];
    }
    return sources[0] || null;
  }
  function previewImage(a) {
    var source = previewSource(a);
    return source ? ROOT + source.image : "";
  }
  function pct(v) { return v.toLocaleString("en-US"); }
  function fmtBytes(n) {
    if (!n) return "—";
    if (n > 1048576) return (n / 1048576).toFixed(1) + " MB";
    return Math.round(n / 1024) + " KB";
  }
  function catLabel(id) { return t(shortCat[id] || id); }
  var VIEW_ZH = { source: "原角度", front: "正视图", right: "右侧视图", top: "顶视图" };
  function viewLabel(s) {
    return lang() === "zh" ? (VIEW_ZH[s.view] || s.label || s.view) : (s.view_en || s.view);
  }

  // ---------------------------------------------------------------- filters
  function buildChips() {
    chips.innerHTML = "";
    var all = { id: "all", name: "All", name_zh: "全部", count: data.assets.length };
    var items = [all].concat(data.categories);
    items.forEach(function (c) {
      var b = el("button", "chip");
      b.type = "button";
      b.setAttribute("aria-pressed", c.id === state.cat ? "true" : "false");
      if (c.id === state.cat) b.classList.add("active");
      var label = c.id === "all" ? t("All") : catLabel(c.id);
      b.appendChild(document.createTextNode(label));
      b.title = t(c.name) + " · " + c.count + " " + t("assets");
      var s = el("small", "", String(c.count));
      b.appendChild(s);
      b.addEventListener("click", function () {
        state.cat = c.id;
        Array.prototype.forEach.call(chips.children, function (n) {
          n.classList.toggle("active", n === b);
          n.setAttribute("aria-pressed", n === b ? "true" : "false");
        });
        render();
      });
      chips.appendChild(b);
    });
  }

  function matches(a) {
    if (state.cat !== "all" && a.category !== state.cat) return false;
    if (!state.q) return true;
    var q = state.q.toLowerCase();
    return (a.id + " " + a.name + " " + a.name_zh + " " + a.category_en + " " + a.category_zh)
      .toLowerCase().indexOf(q) >= 0;
  }

  function sortList(arr) {
    var copy = arr.slice();
    if (state.sort === "tris-desc") copy.sort(function (a, b) { return b.tris - a.tris; });
    else if (state.sort === "tris-asc") copy.sort(function (a, b) { return a.tris - b.tris; });
    else if (state.sort === "name") copy.sort(function (a, b) { return a.name.localeCompare(b.name); });
    else copy.sort(function (a, b) { return a.id.localeCompare(b.id); });
    return copy;
  }

  // ---------------------------------------------------------------- cards
  function card(a) {
    var article = el("article", "card");
    var b = el("button", "card-btn");
    b.type = "button";
    b.setAttribute("aria-label", a.id + " " + a.name + " — open 3D preview and prompt");

    var thumb = el("div", "thumb");
    var source = previewSource(a);
    var im = img(previewImage(a), a.name + " preview", source ? source.w : 720, source ? source.h : 480);
    thumb.appendChild(im);
    thumb.appendChild(el("span", "badge", a.id));

    var body = el("div", "card-body");
    var primary = I ? I.name(a) : a.name;
    var secondary = lang() === "zh" ? a.name : a.name_zh;
    body.appendChild(el("h3", "", primary));
    body.appendChild(el("p", "zh", secondary));
    var meta = el("div", "meta");
    var left = el("span", "left");
    var diff = el("span", "diff " + a.difficulty, t(a.difficulty_en));
    left.appendChild(diff);
    left.appendChild(el("span", "", pct(a.tris) + " " + t("tris")));
    meta.appendChild(left);
    meta.appendChild(el("span", "arrow", "↗"));
    body.appendChild(meta);

    b.appendChild(thumb);
    b.appendChild(body);
    b.addEventListener("click", function () { openAsset(a.id, true); });
    article.appendChild(b);
    return article;
  }

  function render() {
    list = sortList(data.assets.filter(matches));
    grid.innerHTML = "";
    if (!list.length) {
      var empty = el("div", "empty", t("No assets match that search."));
      grid.appendChild(empty);
    } else {
      var frag = document.createDocumentFragment();
      list.forEach(function (a) { frag.appendChild(card(a)); });
      grid.appendChild(frag);
    }
    count.textContent = list.length === data.assets.length
      ? data.assets.length + " " + t("assets")
      : list.length + " " + t("of") + " " + data.assets.length + " " + t("assets");
  }

  // ---------------------------------------------------------------- lightbox
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lb-img");
  var lbCap = document.getElementById("lb-cap");
  var lbItems = [];
  var lbIndex = 0;

  function openLightbox(items, index) {
    lbItems = items;
    lbIndex = index;
    showLightbox();
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
  }
  function showLightbox() {
    var it = lbItems[lbIndex];
    if (!it) return;
    lbImg.src = ROOT + it.image;
    lbImg.alt = it.alt || "";
    lbCap.innerHTML = "";
    lbCap.appendChild(el("b", "", it.caption));
    if (it.meta) lbCap.appendChild(el("span", "", it.meta));
    if (it.href) {
      var a = el("a", "", it.linkLabel || "Open prompt ↗");
      a.href = ROOT + it.href;
      a.target = "_blank";
      a.rel = "noopener";
      lbCap.appendChild(a);
    }
    document.getElementById("lb-prev").style.visibility = lbIndex > 0 ? "visible" : "hidden";
    document.getElementById("lb-next").style.visibility = lbIndex < lbItems.length - 1 ? "visible" : "hidden";
  }
  function closeLightbox() {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    lbImg.src = "";
  }
  document.getElementById("lb-close").addEventListener("click", closeLightbox);
  document.getElementById("lb-prev").addEventListener("click", function () {
    if (lbIndex > 0) { lbIndex--; showLightbox(); }
  });
  document.getElementById("lb-next").addEventListener("click", function () {
    if (lbIndex < lbItems.length - 1) { lbIndex++; showLightbox(); }
  });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });

  // ---------------------------------------------------------------- modal
  var modal = document.getElementById("modal");
  var viewer = document.getElementById("m-viewer");
  var loader = document.getElementById("m-loader");
  var fallback = document.getElementById("m-fallback");
  var promptEl = document.getElementById("m-prompt");
  var promptBox = document.getElementById("m-prompt-box");
  var promptFile = document.getElementById("m-prompt-file");
  var lastFocus = null;
  var promptCache = {};

  viewer.addEventListener("load", function () {
    loader.style.display = "none";
    fallback.classList.remove("show");
  });
  viewer.addEventListener("error", function () {
    loader.style.display = "none";
    fallback.classList.add("show");
  });
  viewer.addEventListener("progress", function () {
    loader.style.display = "none";
  });

  function spec(label, value) {
    var d = el("div");
    d.appendChild(el("dt", "", label));
    var dd = el("dd", "", value);
    d.appendChild(dd);
    return d;
  }

  function linkPill(href, label, external) {
    var a = el("a", "pill", label);
    a.href = href;
    if (external) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  }

  function openAsset(id, pushHash) {
    var a = byId[id];
    if (!a) return;
    current = a;
    lastFocus = document.activeElement;
    currentList = list.some(function (x) { return x.id === id; }) ? list : [a];
    var idx = currentList.indexOf(a);

    document.getElementById("m-eyebrow").textContent = a.id + " · " + t(a.category_en) + " · " + t(a.difficulty_en);
    document.getElementById("m-title").textContent = I ? I.name(a) : a.name;
    document.getElementById("m-zh").textContent = lang() === "zh" ? a.name : a.name_zh;

    var specs = document.getElementById("m-specs");
    specs.innerHTML = "";
    specs.appendChild(spec(t("Triangles"), pct(a.tris)));
    specs.appendChild(spec(t("Budget"), pct(a.budget)));
    specs.appendChild(spec(t("Materials"), String(a.glb.materials || "—")));
    specs.appendChild(spec(t("Textures"), String(a.glb.images || 0)));

    var links = document.getElementById("m-links");
    links.innerHTML = "";
    links.appendChild(linkPill(ROOT + a.files.glb, "GLB · " + fmtBytes(a.glb.bytes), true));
    links.appendChild(linkPill(ROOT + a.files.blend, t("Blender"), true));
    links.appendChild(linkPill(ROOT + a.files.views, t("5-view sheet"), true));
    links.appendChild(linkPill(ROOT + a.prompt, t("Prompt"), true));

    var refs = document.getElementById("m-refs");
    refs.innerHTML = "";
    if (!a.sources.length) {
      refs.appendChild(el("p", "refs-note", t("No extraction renders were produced for this asset. Its modeling prompt and rendered 5-view sheet are still included.")));
    }
    a.sources.forEach(function (s) {
      var link = el("a");
      link.href = ROOT + s.image;
      link.setAttribute("aria-label", a.id + " " + s.view + " reference render");
      link.appendChild(img(ROOT + s.image, a.id + " " + viewLabel(s) + " render", 240, 240));
      link.appendChild(el("span", "", viewLabel(s)));
      link.addEventListener("click", function (e) {
        e.preventDefault();
        openLightbox(a.sources.map(function (x) {
          return {
            image: x.image, alt: a.name + " " + viewLabel(x),
            caption: a.id + " · " + viewLabel(x), meta: a.name,
            href: x.prompt, linkLabel: t("Open this prompt") + " ↗"
          };
        }), a.sources.indexOf(s));
      });
      refs.appendChild(link);
    });
    promptBox.classList.add("loading");
    promptEl.textContent = t("Loading prompt…");
    promptFile.href = ROOT + a.prompt;
    loadPrompt(a);

    viewer.setAttribute("poster", previewImage(a));
    viewer.setAttribute("alt", a.name + " 3D preview");
    viewer.setAttribute("src", ROOT + a.files.glb);
    loader.style.display = "";
    fallback.classList.remove("show");

    document.getElementById("m-prev").disabled = idx <= 0;
    document.getElementById("m-next").disabled = idx >= currentList.length - 1;
    document.getElementById("m-count").textContent = (idx + 1) + " / " + currentList.length;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("has-modal");
    document.getElementById("m-info").scrollTop = 0;
    document.getElementById("m-close").focus({ preventScroll: true });

    if (pushHash !== false) {
      try { history.pushState(null, "", "#asset-" + a.id); } catch (err) { /* noop */ }
    }
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("has-modal");
    viewer.removeAttribute("src");
    viewer.removeAttribute("poster");
    if (location.hash.indexOf("#asset-") === 0) {
      try { history.replaceState(null, "", location.pathname + location.search); } catch (err) { /* noop */ }
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function loadPrompt(a) {
    if (promptCache[a.id]) {
      promptEl.textContent = promptCache[a.id];
      promptBox.classList.remove("loading");
      return;
    }
    fetch(ROOT + a.prompt).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    }).then(function (text) {
      promptCache[a.id] = text;
      if (current && current.id === a.id) {
        promptEl.textContent = text;
        promptBox.classList.remove("loading");
      }
    }).catch(function () {
      if (current && current.id === a.id) {
        promptEl.textContent = t("Could not load the prompt here. Use “Open prompt.md” to read it on GitHub.");
        promptBox.classList.remove("loading");
      }
    });
  }

  function step(delta) {
    if (!current) return;
    var idx = currentList.indexOf(current);
    var next = currentList[idx + delta];
    if (next) openAsset(next.id, true);
  }

  document.getElementById("m-close").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target.hasAttribute("data-close")) closeModal(); });
  document.getElementById("m-prev").addEventListener("click", function () { step(-1); });
  document.getElementById("m-next").addEventListener("click", function () { step(1); });
  document.getElementById("m-reset").addEventListener("click", function () {
    viewer.removeAttribute("camera-orbit");
    viewer.removeAttribute("camera-target");
    viewer.setAttribute("auto-rotate", "");
  });
  document.getElementById("m-copy").addEventListener("click", function () {
    var text = promptEl.textContent || "";
    var btn = this;
    function done() { btn.textContent = t("Copied"); setTimeout(function () { btn.textContent = t("Copy"); }, 1400); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallbackCopy);
    } else { fallbackCopy(); }
    function fallbackCopy() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { /* noop */ }
      document.body.removeChild(ta);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (lb.classList.contains("open")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft" && lbIndex > 0) { lbIndex--; showLightbox(); }
      if (e.key === "ArrowRight" && lbIndex < lbItems.length - 1) { lbIndex++; showLightbox(); }
      return;
    }
    if (!modal.classList.contains("open")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
    if (e.key === "Tab") {
      var focusables = modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // ---------------------------------------------------------------- boot
  search.addEventListener("input", function () { state.q = this.value.trim(); render(); });
  sort.addEventListener("change", function () { state.sort = this.value; render(); });

  function fromHash() {
    var m = /^#asset-(E\d{3})$/.exec(location.hash);
    if (m && byId[m[1]]) openAsset(m[1], false);
  }
  window.addEventListener("hashchange", function () {
    var m = /^#asset-(E\d{3})$/.exec(location.hash);
    if (m && byId[m[1]]) { if (!current || current.id !== m[1]) openAsset(m[1], false); }
    else if (!m && modal.classList.contains("open")) closeModal();
  });

  document.addEventListener("cabin:lang", function () {
    buildChips();
    render();
    if (modal.classList.contains("open")) closeModal();
  });
  buildChips();
  render();
  fromHash();
})();
