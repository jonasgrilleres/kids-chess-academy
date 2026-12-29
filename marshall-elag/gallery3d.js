/* Galerie 3D : mini-vues des personnages qui tournent sur eux-mêmes */
(function () {
  const views = [];
  function init() {
    document.querySelectorAll("canvas.char3d").forEach((cv, idx) => {
      const name = cv.getAttribute("data-char");
      if (!window.CHARS3D || !CHARS3D[name]) return;
      const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const scene = new THREE.Scene();
      scene.add(new THREE.AmbientLight(0xffffff, 0.8));
      const key = new THREE.DirectionalLight(0xffffff, 0.95); key.position.set(2.5, 4, 3); scene.add(key);
      const rim = new THREE.DirectionalLight(0x88aaff, 0.45); rim.position.set(-3, 2, -2.5); scene.add(rim);
      const obj = CHARS3D[name]();
      scene.add(obj.group);
      const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
      const bb = new THREE.Box3().setFromObject(obj.group);
      const size = bb.getSize(new THREE.Vector3());
      const center = bb.getCenter(new THREE.Vector3());
      const d = Math.max(size.x, size.y, size.z) || 2;
      cam.position.set(center.x + d * 0.55, center.y + d * 0.18, center.z + d * 1.25);
      cam.lookAt(center.x, center.y * 0.92, center.z);
      views.push({ renderer, scene, cam, obj, cv, idx, sized: false });
    });
    function loop(now) {
      const t = now / 1000;
      views.forEach((v) => {
        if (!v.sized) {
          const w = v.cv.clientWidth || 240, h = v.cv.clientHeight || 240;
          v.renderer.setSize(w, h, false);
          v.cam.aspect = w / h; v.cam.updateProjectionMatrix();
          v.sized = true;
        }
        v.obj.group.rotation.y = t * 0.7 + v.idx;
        if (v.obj.face) {
          const blink = (t * 1.1 + v.idx * 0.7) % 3.2 < 0.12 ? 0.12 : 1;
          v.obj.face.eyes.forEach((e) => { e.scale.y = blink; });
        }
        v.renderer.render(v.scene, v.cam);
      });
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }
  document.addEventListener("DOMContentLoaded", init);
})();
