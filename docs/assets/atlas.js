(function () {
  "use strict";
  var data = window.CABIN_CATALOG || { assets: [], categories: [] };
  var ROOT = "../";
  var shortCat = {
    architecture: "Architecture", furniture: "Furniture", electronics: "Electronics",
    plants: "Plants", storage: "Storage", led: "LED", books: "Books"
  };
  var atlas = document.getElementById("atlas");
  var chips = document.getElementById("chips");
  var search = document.getElementById("search");
  var count = document.getElementById("count");
  var empty = document.getElementById("empty");
  var state = { q: "", cat: "all" };

  var items = [];
  data.assets.forEach(function (a) {
    a.sources.forEach(function (s) {
      items.push({ a: a, s: s });
    });
  });

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function catCount(id) {
    var n = 0;
    items.forEach(function (it) { if (id === "all" || it.a.category === id) n++; });
    return n;
  }

  function buildChips() {
    var all = { id: "all", name: "All" };
    [all].concat(data.categories).forEach(function (c) {
      if (c.id !== "all" && catCount(c.id) === 0) return;
      var b = el("button", "chip");
      b.type = "button";
      if (c.id === state.cat) b.classList.add("active");
      b.setAttribute("aria-pressed", c.id === state.cat ? "true" : "false");
      b.appendChild(document.createTextNode(c.id === "all" ? "All" : (shortCat[c.id] || c.name)));
      b.appendChild(el("small", "", String(catCount(c.id))));
      b.title = (c.name || c.name_zh || "") + " · " + catCount(c.id) + " renders";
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

  function matches(it) {
    if (state.cat !== "all" && it.a.category !== state.cat) return false;
    if (!state.q) return true;
    var q = state.q.toLowerCase();
    return (it.a.id + " " + it.a.name + " " + it.a.name_zh + " " + it.s.view + " " + it.s.view_en)
      .toLowerCase().indexOf(q) >= 0;
  }

  var filtered = [];

  function card(it, index) {
    var fig = el("figure", "shot");
    var b = el("button");
    b.type = "button";
    b.setAttribute("aria-label", "Open " + it.a.id + " " + it.s.view_en + " render");
    var im = new Image();
    im.loading = "lazy";
    im.decoding = "async";
    im.src = ROOT + it.s.image;
    im.alt = it.a.name + " — " + it.s.view_en + " reference render";
    im.width = it.s.w || 720;
    im.height = it.s.h || 720;
    b.appendChild(im);
    b.addEventListener("click", function () { openLightbox(index); });
    fig.appendChild(b);
    var cap = el("figcaption");
    var left = el("span");
    left.appendChild(el("b", "", it.a.id + " · " + it.s.view));
    cap.appendChild(left);
    cap.appendChild(el("span", "", it.a.name));
    fig.appendChild(cap);
    return fig;
  }

  function render() {
    filtered = items.filter(matches);
    atlas.innerHTML = "";
    if (!filtered.length) {
      empty.hidden = false;
      count.textContent = "0 renders";
      return;
    }
    empty.hidden = true;
    var frag = document.createDocumentFragment();
    filtered.forEach(function (it, i) { frag.appendChild(card(it, i)); });
    atlas.appendChild(frag);
    count.textContent = filtered.length === items.length
      ? items.length + " renders"
      : filtered.length + " of " + items.length + " renders";
  }

  // ---------------------------------------------------------------- lightbox
  var lb = document.getElementById("alb");
  var lbImg = document.getElementById("alb-img");
  var lbCap = document.getElementById("alb-cap");
  var lbIndex = 0;

  function openLightbox(index) {
    lbIndex = index;
    show();
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.classList.add("has-modal");
  }
  function show() {
    var it = filtered[lbIndex];
    if (!it) return;
    lbImg.src = ROOT + it.s.image;
    lbImg.alt = it.a.name + " " + it.s.view_en;
    lbCap.innerHTML = "";
    lbCap.appendChild(el("b", "", it.a.id + " · " + it.s.view_en + " · " + it.a.name_zh));
    var p = el("a", "", "extraction prompt ↗");
    p.href = ROOT + it.s.prompt;
    p.target = "_blank";
    p.rel = "noopener";
    lbCap.appendChild(p);
    var g = el("a", "", "open asset ↗");
    g.href = "gallery.html#asset-" + it.a.id;
    g.target = "_blank";
    g.rel = "noopener";
    lbCap.appendChild(g);
    document.getElementById("alb-prev").style.visibility = lbIndex > 0 ? "visible" : "hidden";
    document.getElementById("alb-next").style.visibility = lbIndex < filtered.length - 1 ? "visible" : "hidden";
  }
  function closeLightbox() {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    lbImg.src = "";
    document.body.classList.remove("has-modal");
  }
  document.getElementById("alb-close").addEventListener("click", closeLightbox);
  document.getElementById("alb-prev").addEventListener("click", function () {
    if (lbIndex > 0) { lbIndex--; show(); }
  });
  document.getElementById("alb-next").addEventListener("click", function () {
    if (lbIndex < filtered.length - 1) { lbIndex++; show(); }
  });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft" && lbIndex > 0) { lbIndex--; show(); }
    if (e.key === "ArrowRight" && lbIndex < filtered.length - 1) { lbIndex++; show(); }
  });

  search.addEventListener("input", function () { state.q = this.value.trim(); render(); });

  var m = /^#asset-(E\d{3})$/.exec(location.hash);
  if (m) { state.q = m[1]; search.value = m[1]; }

  buildChips();
  render();
})();
