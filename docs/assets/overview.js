(function () {
  "use strict";
  const I = window.CABIN_I18N;
  const t = (text) => (I ? I.t(text) : text);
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
