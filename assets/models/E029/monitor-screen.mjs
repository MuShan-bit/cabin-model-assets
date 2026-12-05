const bindings = new WeakMap();

/**
 * Display a caller-owned CanvasTexture or VideoTexture on the E029 monitor.
 * Canvas drawings require texture.needsUpdate = true after each change.
 * Call the returned function to restore the original screen. The caller owns
 * playback and disposal of its texture; the glTF UV and sRGB settings persist.
 */
export function attachMonitorScreen(THREE, root, texture) {
  const screen = root.getObjectByName('E029_DisplayPlane');
  if (!screen?.isMesh) throw new Error('The model is missing E029_DisplayPlane.');
  if (!texture?.isCanvasTexture && !texture?.isVideoTexture) {
    throw new TypeError('Expected a Three.js CanvasTexture or VideoTexture.');
  }

  bindings.get(screen)?.();
  const original = screen.material;
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const display = new THREE.MeshBasicMaterial({
    map: texture,
    toneMapped: false,
    fog: false,
  });
  display.name = 'E029_DynamicDisplay';
  screen.material = display;

  function detach() {
    if (bindings.get(screen) !== detach) return;
    bindings.delete(screen);
    if (screen.material === display) screen.material = original;
    display.dispose();
  }
  bindings.set(screen, detach);
  return detach;
}
