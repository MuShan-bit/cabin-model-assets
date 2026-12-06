(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var frame = 0;
  function update() {
    frame = 0;
    var viewport = window.innerHeight || 1;
    var images = document.querySelectorAll("[data-parallax]");
    for (var i = 0; i < images.length; i++) {
      var image = images[i];
      var box = image.parentElement;
      if (!box) continue;
      var rect = box.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > viewport + 200) continue;
      var strength = parseFloat(image.dataset.parallax) || 8;
      var progress = (rect.top + rect.height / 2 - viewport / 2) / viewport;
      image.style.setProperty("--py", (-progress * strength).toFixed(2) + "px");
    }
  }
  function request() {
    if (frame) return;
    frame = requestAnimationFrame(update);
  }
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  update();
})();
