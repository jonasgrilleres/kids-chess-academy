/* Personnages 3D low-poly — Marshall Élag (Three.js r128, global THREE) */
window.CHARS3D = (function () {
  const C = {
    skin: 0xf2c294, hair: 0x5a3d24, beard: 0x4a3018, vest: 0xff7a1a, stripe: 0xffd23f,
    jeans: 0x3d5a80, boots: 0x6b4a2f, saw: 0xc7cdd6, sawBody: 0xe56b00, dark: 0x23213a,
    trunk: 0x7a4f2a, leaf: 0x3e8e4f, leafL: 0x57a85f, corn: 0xffd23f, cornD: 0xe0a92e,
    stem: 0x558b2f, red: 0xc62828, cream: 0xf5e6c8, roof: 0xc0392b, door: 0x6e4228,
    blue: 0x2f6bd8, blueL: 0x3d7bff, glass: 0xbfe0ff, tire: 0x16233a, hub: 0x9aa4b5,
    white: 0xffffff, mouth: 0x8a3b2e, blush: 0xf4a988
  };
  function mat(c, o) { return new THREE.MeshPhongMaterial(Object.assign({ color: c, shininess: 16, flatShading: true }, o || {})); }
  function box(parent, w, h, d, c, x, y, z, o) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, o)); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; parent.add(m); return m; }
  function sph(parent, r, c, x, y, z, o, s) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, s || 12, s ? s * 0.75 : 9), mat(c, o)); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; parent.add(m); return m; }
  function cyl(parent, rt, rb, h, c, x, y, z, o) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 10), mat(c, o)); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; parent.add(m); return m; }
  function face(head, o) {
    o = o || {};
    const ez = o.ez !== undefined ? o.ez : 0.19;
    const eyes = [sph(head, o.er || 0.055, C.white, -o.ex, o.ey || 0.02, ez), sph(head, o.er || 0.055, C.white, o.ex, o.ey || 0.02, ez)];
    const pupils = eyes.map((e, i) => sph(head, (o.er || 0.055) * 0.45, C.dark, i ? o.ex : -o.ex, o.ey || 0.02, ez + (o.er || 0.055) * 0.75));
    const brows = [box(head, 0.1, 0.028, 0.02, C.dark, -o.ex, o.ey + 0.085, ez + 0.01), box(head, 0.1, 0.028, 0.02, C.dark, o.ex, o.ey + 0.085, ez + 0.01)];
    if (o.browL) { brows[0].rotation.z = o.browL; brows[1].rotation.z = o.browR; }
    const mouth = box(head, o.mw || 0.13, 0.04, 0.02, o.mc || C.mouth, 0, o.my !== undefined ? o.my : -0.09, ez + 0.02);
    const blush = [];
    if (o.blush !== false) {
      [-1, 1].forEach((s) => {
        const b = new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), new THREE.MeshBasicMaterial({ color: C.blush, transparent: true, opacity: 0.65 }));
        b.position.set(s * (o.ex + 0.07), (o.ey || 0.02) - 0.07, ez - 0.005); head.add(b); blush.push(b);
      });
    }
    return { eyes, pupils, brows, mouth, blush };
  }

  function marshall() {
    const g = new THREE.Group();
    box(g, 0.17, 0.5, 0.2, C.jeans, -0.1, 0.42, 0);
    box(g, 0.17, 0.5, 0.2, C.jeans, 0.1, 0.42, 0);
    box(g, 0.2, 0.13, 0.3, C.boots, -0.1, 0.065, 0.05);
    box(g, 0.2, 0.13, 0.3, C.boots, 0.1, 0.065, 0.05);
    box(g, 0.48, 0.55, 0.3, C.vest, 0, 0.94, 0);
    box(g, 0.5, 0.09, 0.32, C.stripe, 0, 1.0, 0);
    const armL = new THREE.Group(); armL.position.set(-0.31, 1.16, 0); g.add(armL);
    cyl(armL, 0.055, 0.055, 0.42, C.vest, 0, -0.2, 0); sph(armL, 0.075, C.skin, 0, -0.44, 0);
    const armR = new THREE.Group(); armR.position.set(0.31, 1.16, 0); g.add(armR);
    cyl(armR, 0.055, 0.055, 0.42, C.vest, 0, -0.2, 0); sph(armR, 0.075, C.skin, 0, -0.44, 0);
    const saw = new THREE.Group(); saw.position.set(0, -0.46, 0.05); armR.add(saw);
    box(saw, 0.22, 0.16, 0.1, C.sawBody, -0.02, 0, 0);
    box(saw, 0.48, 0.05, 0.05, C.saw, 0.26, -0.02, 0);
    box(saw, 0.06, 0.12, 0.06, C.dark, -0.1, 0.1, 0);
    const head = new THREE.Group(); head.position.set(0, 1.42, 0); g.add(head);
    sph(head, 0.25, C.skin, 0, 0, 0);
    const hair = sph(head, 0.26, C.hair, 0, 0.1, -0.02); hair.scale.set(1, 0.62, 1);
    box(head, 0.24, 0.11, 0.12, C.beard, 0, -0.14, 0.17);
    const f = face(head, { ex: 0.09, ey: 0.03, ez: 0.205, browL: 0.12, browR: -0.12 });
    g.scale.setScalar(1.05);
    return { group: g, armR, armL, head, face: f, saw };
  }

  function chene() {
    const g = new THREE.Group();
    const pivot = new THREE.Group(); g.add(pivot);
    cyl(pivot, 0.16, 0.27, 2.5, C.trunk, 0, 1.25, 0);
    const b1 = cyl(pivot, 0.07, 0.1, 1.1, C.trunk, 0.45, 1.9, 0); b1.rotation.z = -0.7;
    const b2 = cyl(pivot, 0.06, 0.09, 0.9, C.trunk, -0.4, 1.75, 0); b2.rotation.z = 0.65;
    const fol = new THREE.Group(); fol.position.set(0.15, 2.75, 0); pivot.add(fol);
    [[0, 0.35, 0, 0.62, C.leaf], [0.5, 0, 0.15, 0.45, C.leaf], [-0.45, 0.05, -0.1, 0.48, C.leaf], [0.1, -0.25, -0.2, 0.4, C.leafL], [-0.15, 0.15, 0.25, 0.38, C.leafL]].forEach(([x, y, z, r, c]) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat(c)); m.position.set(x, y, z); m.castShadow = true; fol.add(m);
    });
    const f = face(pivot, { ex: 0.11, ey: 1.02, ez: 0.235, er: 0.07, mw: 0.1, my: 0.82, browL: -0.35, browR: 0.35, mc: C.trunk, blush: false });
    const crack = box(pivot, 0.04, 0.6, 0.025, 0xffd23f, 0.06, 0.95, 0.26, { emissive: 0xffd23f, emissiveIntensity: 1 });
    crack.visible = false;
    return { group: g, pivot, fol, crack, face: f };
  }

  function maison() {
    const g = new THREE.Group();
    box(g, 2.3, 1.5, 1.8, C.cream, 0, 0.75, 0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.8, 0.95, 4), mat(C.roof)); roof.position.set(0, 1.97, 0); roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
    box(g, 0.26, 0.65, 0.26, C.trunk, 0.65, 2.05, -0.3);
    const winMat = new THREE.MeshBasicMaterial({ color: 0xffd23f });
    [-0.55, 0.55].forEach((x) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), winMat); w.position.set(x, 0.85, 0.905); g.add(w); });
    box(g, 0.52, 0.85, 0.08, C.door, 0, 0.42, 0.9);
    const f = face(g, { ex: 0.17, ey: 1.28, ez: 0.91, er: 0.06, mw: 0.14, my: 1.12, mc: C.door, blush: true });
    const smoke = [];
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xcfd8dc, transparent: true, opacity: 0.5 }));
      s.position.set(0.65, 2.4 + i * 0.7, -0.3); s.scale.setScalar(0.35 + i * 0.12); g.add(s); smoke.push(s);
    }
    return { group: g, smoke, face: f, winMat };
  }

  function mais() {
    const g = new THREE.Group();
    cyl(g, 0.08, 0.11, 0.95, C.stem, 0, 0.47, 0);
    const armL = new THREE.Group(); armL.position.set(-0.08, 0.55, 0); g.add(armL);
    const lfL = box(armL, 0.55, 0.06, 0.2, C.stem, -0.26, 0, 0); lfL.rotation.z = 0.5;
    const armR = new THREE.Group(); armR.position.set(0.08, 0.55, 0); g.add(armR);
    const lfR = box(armR, 0.55, 0.06, 0.2, C.stem, 0.26, 0, 0); lfR.rotation.z = -0.5;
    const head = new THREE.Group(); head.position.set(0, 1.25, 0); g.add(head);
    const h = sph(head, 0.3, C.corn, 0, 0, 0); h.scale.set(1, 1.25, 0.95);
    [[-0.1, 0.18, 0.24], [0.1, 0.18, 0.24], [0, 0.28, 0.26], [-0.14, 0.05, 0.22], [0.14, 0.05, 0.22], [0, 0.02, 0.28]].forEach(([x, y, z]) => sph(head, 0.05, C.cornD, x, y, z));
    const f = face(head, { ex: 0.11, ey: 0.08, ez: 0.245, er: 0.06, mw: 0.22, my: -0.13, mc: C.red, browL: 0.55, browR: -0.55 });
    box(head, 0.05, 0.06, 0.02, C.white, -0.05, -0.1, 0.27);
    box(head, 0.05, 0.06, 0.02, C.white, 0.05, -0.1, 0.27);
    return { group: g, head, armL, armR, face: f };
  }

  function pickup() {
    const g = new THREE.Group();
    box(g, 2.3, 0.45, 0.95, C.blue, 0, 0.5, 0);
    box(g, 1.15, 0.3, 0.9, C.blueL, -0.55, 0.88, 0);
    box(g, 0.95, 0.75, 0.9, C.blue, 0.72, 0.98, 0);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.4), new THREE.MeshPhongMaterial({ color: C.glass, shininess: 60 }));
    win.position.set(1.2, 1.05, 0); win.rotation.y = Math.PI / 2; g.add(win);
    const wheels = [];
    [[-0.72, 0.5], [0.72, 0.5], [-0.72, -0.5], [0.72, -0.5]].forEach(([x, z]) => {
      const w = cyl(g, 0.27, 0.27, 0.2, C.tire, x, 0.27, z); w.rotation.x = Math.PI / 2;
      const hub = cyl(g, 0.12, 0.12, 0.22, C.hub, x, 0.27, z); hub.rotation.x = Math.PI / 2;
      wheels.push(w);
    });
    const beaconMat = new THREE.MeshPhongMaterial({ color: 0xff3b30, emissive: 0xff3b30, emissiveIntensity: 1 });
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 10), beaconMat); beacon.position.set(0.72, 1.45, 0); g.add(beacon);
    const hl = sph(g, 0.08, 0xffe082, 1.16, 0.6, 0.25, { emissive: 0xffe082, emissiveIntensity: 0.9 });
    return { group: g, beacon, beaconMat, wheels };
  }

  return { marshall, chene, maison, mais, pickup, C };
})();
