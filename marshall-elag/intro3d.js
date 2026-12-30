/* Intro cinématique 3D — Marshall Élag (Three.js r128) */
window.Intro3D = (function () {
  let renderer, scene, camera, ready = false;
  const refs = {};
  const INTRO_DUR = 23;

  const KF = [
    [0,    [-7.5, 2.6, 9.5],  [3.5, 1.4, -2.2]],
    [4.2,  [-5.5, 2.2, 7.5],  [2.9, 1.6, -2.4]],
    [8,    [-3.2, 1.9, 5.2],  [2.6, 1.5, -2.4]],
    [11.5, [-6.5, 2.4, 7.0], [-3.0, 1.0, -0.5]],
    [15,   [-6.0, 2.6, 7.5], [-5.5, 1.2, 0.5]],
    [18.5, [-2.6, 1.7, 4.6], [0.2, 1.2, 0.2]],
    [23,   [-1.6, 1.5, 3.4], [0.6, 1.5, 0.0]]
  ];

  function init() {
    if (ready) return;
    const canvas = document.getElementById("intro-canvas");
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1530);
    scene.fog = new THREE.Fog(0x0b1530, 14, 36);
    camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);

    scene.add(new THREE.AmbientLight(0x334466, 0.95));
    const moon = new THREE.DirectionalLight(0xbfd4ff, 0.75); moon.position.set(-6, 10, 4); scene.add(moon);
    const flash = new THREE.DirectionalLight(0xffffff, 0); flash.position.set(4, 12, -6); scene.add(flash); refs.flash = flash;
    const winLight = new THREE.PointLight(0xffc94d, 0.9, 7); winLight.position.set(4.6, 1.3, -1.2); scene.add(winLight);
    const beaconLight = new THREE.PointLight(0xff3b30, 0, 9); beaconLight.position.set(0, 2, 0); scene.add(beaconLight); refs.beaconLight = beaconLight;

    const starPos = [];
    for (let i = 0; i < 260; i++) {
      const a = Math.random() * Math.PI * 2, e = Math.random() * 1.1 + 0.12, r = 70;
      starPos.push(r * Math.cos(a) * Math.cos(e), r * Math.sin(e), r * Math.sin(a) * Math.cos(e) - 12);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff8ec, size: 0.14, sizeAttenuation: true })));

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshPhongMaterial({ color: 0x1f3a24, flatShading: true }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const field = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 6.5), new THREE.MeshPhongMaterial({ color: 0x17301c, flatShading: true }));
    field.rotation.x = -Math.PI / 2; field.position.set(-5.5, 0.02, 0.6); field.receiveShadow = true; scene.add(field);
    for (let i = 0; i < 26; i++) {
      const st = new THREE.Group();
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.7 + Math.random() * 0.5, 6), new THREE.MeshPhongMaterial({ color: 0x4d7c3a, flatShading: true }));
      c.position.y = 0.35; st.add(c);
      st.position.set(-8.9 + Math.random() * 6.6, 0, -1.9 + Math.random() * 4.6);
      scene.add(st);
    }

    const maison = CHARS3D.maison(); maison.group.position.set(4.6, 0, -2.2); maison.group.rotation.y = -0.35; scene.add(maison.group); refs.maison = maison;
    const chene = CHARS3D.chene(); chene.group.position.set(2.9, 0, -2.4); scene.add(chene.group); refs.chene = chene;
    const truck = CHARS3D.pickup(); truck.group.position.set(-14, 0, 0); scene.add(truck.group); refs.truck = truck;
    const marshall = CHARS3D.marshall(); marshall.group.visible = false; scene.add(marshall.group); refs.marshall = marshall;

    refs.monsters = [];
    for (let i = 0; i < 5; i++) {
      const m = CHARS3D.mais();
      m.group.position.set(-8.8 + i * 1.75, -1.5, 0.7 + (i % 2) * 1.3);
      m.group.scale.setScalar(0.9);
      scene.add(m.group);
      refs.monsters.push(m);
    }
    ready = true;
    resize();
  }

  function resize() {
    if (!ready) return;
    const cv = renderer.domElement;
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function camAt(t) {
    let i = 0;
    while (i < KF.length - 2 && t > KF[i + 1][0]) i++;
    const a = KF[i], b = KF[i + 1];
    const k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
    const s = k * k * (3 - 2 * k);
    camera.position.set(
      a[1][0] + (b[1][0] - a[1][0]) * s,
      a[1][1] + (b[1][1] - a[1][1]) * s,
      a[1][2] + (b[1][2] - a[1][2]) * s
    );
    refs.look = refs.look || new THREE.Vector3();
    refs.look.set(
      a[2][0] + (b[2][0] - a[2][0]) * s,
      a[2][1] + (b[2][1] - a[2][1]) * s,
      a[2][2] + (b[2][2] - a[2][2]) * s
    );
    camera.lookAt(refs.look);
  }

  function render(t) {
    if (!ready) init();
    if (!ready || !renderer) return;

    const truckX = Math.min(-0.5, -14 + (t / INTRO_DUR) * (13.5 + 14));
    refs.truck.group.position.x = truckX;
    const truckIn = t > 6.5;
    refs.truck.group.position.y = truckIn ? Math.abs(Math.sin(t * 11)) * 0.04 : 0;

    refs.marshall.group.visible = truckIn;
    if (truckIn) {
      refs.marshall.group.position.set(truckX + 1.35, 0, 0.7);
      refs.marshall.group.rotation.y = -Math.PI / 2;
      refs.marshall.armR.rotation.z = t > 18.5 ? -2.7 : -2.2 + Math.sin(t * 6) * 0.35;
    }

    const phase = Math.sin(t * 10) > 0;
    const bcol = phase ? 0xff3b30 : 0x3d7bff;
    refs.truck.beaconMat.color.setHex(bcol);
    refs.truck.beaconMat.emissive.setHex(bcol);
    refs.beaconLight.color.setHex(bcol);
    refs.beaconLight.position.set(truckX + 0.72, 1.8, 0);
    refs.beaconLight.intensity = truckIn ? (phase ? 1.4 : 0.4) : 0;

    const monsters = Math.max(0, Math.min(1, (t - 12) / 4));
    refs.monsters.forEach((m, i) => {
      const k = Math.max(0, Math.min(1, monsters * 1.5 - i * 0.12));
      m.group.position.y = -1.5 + k * 1.5;
      m.armL.rotation.z = 0.5 + Math.sin(t * 5 + i) * 0.25;
      m.armR.rotation.z = -0.5 - Math.sin(t * 5 + i) * 0.25;
      m.head.rotation.z = Math.sin(t * 3 + i) * 0.08;
    });

    const crack = t > 3 && t < 8 && Math.sin(t * 6) > 0.6 ? 1 : 0;
    refs.chene.crack.visible = crack > 0;
    refs.chene.pivot.rotation.z = 0.1 + Math.sin(t * 0.9) * 0.02 + Math.max(0, (t - 3) / INTRO_DUR) * 0.035;

    const lightning = t > 9 && t < 10.2 && Math.sin(t * 40) > 0 ? 1 : 0;
    refs.flash.intensity = lightning * 2.4;
    scene.background.setHex(lightning > 0 ? 0x2a3a66 : 0x0b1530);

    if (refs.maison.smoke) refs.maison.smoke.forEach((s, i) => {
      const k = (t * 0.45 + i * 0.7) % 2.2;
      s.position.y = 2.4 + k;
      s.material.opacity = 0.5 * (1 - k / 2.2);
    });

    camAt(t);
    renderer.render(scene, camera);
  }

  return { init, render, resize };
})();
