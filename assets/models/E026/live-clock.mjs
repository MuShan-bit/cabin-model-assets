// For an E026 GLB loaded by THREE.GLTFLoader. Call the returned function to detach.
const attached = new WeakMap();
const glyphs = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
const digitX = [195, 324, 500, 630];

// Endpoints of each beveled LED on the original 1024 × 524 display artwork.
const segments = {
  a: [11, 141, 96, 141],
  b: [99, 145, 99, 259],
  c: [99, 266, 99, 380],
  d: [11, 383, 96, 383],
  e: [7, 266, 7, 380],
  f: [7, 145, 7, 259],
  g: [11, 262, 96, 262],
};

function drawSegment(ctx, x1, y1, x2, y2) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const dx = 7 * (x2 - x1) / length;
  const dy = 7 * (y2 - y1) / length;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 + dx - dy, y1 + dy + dx);
  ctx.lineTo(x2 - dx - dy, y2 - dy + dx);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x2 - dx + dy, y2 - dy - dx);
  ctx.lineTo(x1 + dx + dy, y1 + dy - dx);
  ctx.closePath();
  ctx.fill();
}

function drawTime(ctx, now) {
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  ctx.fillStyle = '#0d1013';
  ctx.fillRect(0, 0, 1024, 524);
  ctx.fillStyle = '#f7f8f3';
  Array.from(hours + minutes).forEach((digit, i) => {
    for (const letter of glyphs[Number(digit)]) {
      const [x1, y1, x2, y2] = segments[letter];
      drawSegment(ctx, digitX[i] + x1, y1, digitX[i] + x2, y2);
    }
  });
  for (const y of [231, 292]) {
    ctx.beginPath();
    ctx.arc(468, y, 8, 0, 2 * Math.PI);
    ctx.fill();
  }
}

export function attachLiveClock(THREE, scene) {
  const screen = scene.getObjectByName('E026_DisplayPlane');
  if (!screen?.isMesh || !screen.material?.isMaterial) {
    throw new Error('E026_DisplayPlane must be a mesh with its own screen material.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 524;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('The clock requires a 2D canvas context.');

  attached.get(screen)?.();
  const original = screen.material;
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;

  const material = original.clone();
  material.map = texture;
  material.emissiveMap = texture;
  material.needsUpdate = true;
  screen.material = material;

  let timer;
  function refresh() {
    clearTimeout(timer);
    const now = new Date();
    drawTime(ctx, now);
    texture.needsUpdate = true;
    timer = setTimeout(refresh, 60000 - (now.getTime() % 60000));
  }
  function onVisibilityChange() {
    if (document.visibilityState === 'visible') refresh();
  }
  function detach() {
    if (attached.get(screen) !== detach) return;
    attached.delete(screen);
    clearTimeout(timer);
    window.removeEventListener('pageshow', refresh);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    if (screen.material === material) screen.material = original;
    material.dispose();
    texture.dispose();
  }

  attached.set(screen, detach);
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', onVisibilityChange);
  refresh();
  return detach;
}
