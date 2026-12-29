(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  const VOIX_DIR = "voix-marshall/";
  function speak(key, text) {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    const a = new Audio(VOIX_DIR + key + ".mp3");
    a.onerror = () => {
      if (!("speechSynthesis" in window)) return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "fr-FR";
      const v = window.speechSynthesis.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith("fr"));
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    };
    a.play().catch(() => {
      if (!("speechSynthesis" in window)) return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "fr-FR";
      window.speechSynthesis.speak(u);
    });
  }

  function toast(msg) {
    let t = $(".toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 2200);
  }

  let mgStop = null;
  function show(id) {
    if (mgStop) { mgStop(); mgStop = null; }
    $$("section").forEach((s) => (s.hidden = s.id !== id));
    window.scrollTo(0, 0);
  }

  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[\s-]+/g, "");
  const PIECES = [
    {
      id: "carter-avant", ico: "🔩", lbl: "Carter avant", game: "whack",
      enigme: "Repli texte : qui penche vers la maison et que les maïs mutants convoitent ?",
      indice: "Regarde la galerie des personnages : c'est l'arbre menacé.",
      reponse: ["CHENE"],
    },
    {
      id: "carter-arriere", ico: "⚙️", lbl: "Carter arrière", game: "defend",
      enigme: "Repli texte : quel appareil fait clignoter le pickup de Marshall la nuit ?",
      indice: "Sur le toit du 4x4, ça clignote rouge et bleu.",
      reponse: ["GYROPHARE"],
    },
    {
      id: "chaine", ico: "⛓️", lbl: "Chaîne", game: "seq",
      enigme: "Repli texte — remets les lettres dans l'ordre : E N A Î C H",
      indice: "Je relie le moteur à la lame de la tronçonneuse, et je tourne en boucle.",
      reponse: ["CHAINE"],
    },
  ];
  const saved = JSON.parse(localStorage.getItem("marshall-pieces") || "[]");
  function refreshPieces() {
    $$(".piece-slot").forEach((el) => {
      el.classList.toggle("unlocked", saved.includes(el.dataset.piece));
    });
  }

  const REPLIQUES = {
    intro_0: "Narrateur — Quelque part à la campagne, une maison est en danger…",
    intro_1: "Narrateur — Un vieux chêne immense penche de plus en plus vers elle. CRAC. Encore un craquement.",
    intro_2: "Marshall — Marshall Élag à l'appareil ! J'arrive, les amis.",
    intro_3: "Narrateur — Dans le champ d'à côté, les méchants ont planté des OGM… et le maïs a dégénéré.",
    intro_4: "Maïs mutant — GRRROOoaaar ! Le chêne nous appartient !",
    intro_5: "Marshall — Avant de sauver ce chêne, il me faut ma tronçonneuse. Ses pièces sont cachées… Trouvez-les !",
  };

  const canvas = $("#intro-canvas");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, introRAF = 0, introStart = 0;
  const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random() * 0.55, r: Math.random() * 1.6 + 0.4, tw: Math.random() * 6.28 }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawSky(t, lightning) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0b1530");
    g.addColorStop(0.7, "#1a2b52");
    g.addColorStop(1, "#274060");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    stars.forEach((s) => {
      const a = 0.4 + 0.6 * Math.abs(Math.sin(t / 900 + s.tw));
      ctx.fillStyle = `rgba(255,248,236,${a})`;
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 7); ctx.fill();
    });
    if (lightning > 0) {
      ctx.fillStyle = `rgba(220,230,255,${lightning * 0.55})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawGround() {
    const gy = H * 0.78;
    ctx.fillStyle = "#16301f";
    ctx.fillRect(0, gy, W, H - gy);
    ctx.fillStyle = "#1d3f28";
    ctx.beginPath();
    ctx.moveTo(0, gy);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, gy - 6 - Math.sin(x / 60) * 6);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    return gy;
  }

  function drawHouse(x, y, s) {
    ctx.fillStyle = "#8a5a3b";
    ctx.fillRect(x, y - 90 * s, 120 * s, 90 * s);
    ctx.fillStyle = "#6e4228";
    ctx.beginPath();
    ctx.moveTo(x - 12 * s, y - 90 * s);
    ctx.lineTo(x + 60 * s, y - 140 * s);
    ctx.lineTo(x + 132 * s, y - 90 * s);
    ctx.closePath(); ctx.fill();
    const flick = 0.75 + 0.25 * Math.sin(performance.now() / 300);
    ctx.fillStyle = `rgba(255,201,77,${flick})`;
    ctx.fillRect(x + 18 * s, y - 66 * s, 26 * s, 26 * s);
    ctx.fillRect(x + 76 * s, y - 66 * s, 26 * s, 26 * s);
    ctx.fillStyle = "#4a2c17";
    ctx.fillRect(x + 48 * s, y - 40 * s, 24 * s, 40 * s);
  }

  function drawOak(x, y, s, sway, crack) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);
    ctx.strokeStyle = "#5a3d24";
    ctx.lineCap = "round";
    ctx.lineWidth = 26 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10 * s, -90 * s, 4 * s, -170 * s); ctx.stroke();
    ctx.lineWidth = 12 * s;
    ctx.beginPath(); ctx.moveTo(4 * s, -120 * s); ctx.quadraticCurveTo(50 * s, -150 * s, 70 * s, -185 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2 * s, -100 * s); ctx.quadraticCurveTo(-45 * s, -130 * s, -60 * s, -160 * s); ctx.stroke();
    ctx.fillStyle = "#2f6b3f";
    [[4, -190, 58], [-48, -175, 42], [62, -200, 44], [-10, -225, 40], [30, -215, 36]].forEach(([cx, cy, r]) => {
      ctx.beginPath(); ctx.arc(cx * s, cy * s, r * s, 0, 7); ctx.fill();
    });
    ctx.fillStyle = "#3c8450";
    [[-8, -205, 34], [40, -190, 26], [-40, -160, 22]].forEach(([cx, cy, r]) => {
      ctx.beginPath(); ctx.arc(cx * s, cy * s, r * s, 0, 7); ctx.fill();
    });
    if (crack > 0) {
      ctx.strokeStyle = `rgba(255,240,200,${crack})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(2 * s, -60 * s); ctx.lineTo(10 * s, -95 * s); ctx.lineTo(4 * s, -130 * s); ctx.stroke();
    }
    ctx.restore();
  }

  function drawCornField(x, y, w, monsterT) {
    ctx.fillStyle = "#274a1e";
    ctx.fillRect(x, y - 8, w, H - y);
    for (let i = 0; i < 14; i++) {
      const cx = x + 14 + i * (w - 28) / 13;
      const h = 34 + (i % 4) * 9;
      ctx.strokeStyle = i % 3 === 0 && monsterT > i / 14 ? "#7fb069" : "#4d7c3a";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, y); ctx.quadraticCurveTo(cx + 4, y - h * 0.6, cx, y - h); ctx.stroke();
      if (i % 3 === 0 && monsterT > i / 14) drawMonster(cx, y - h, 0.8 + (i % 3) * 0.15);
    }
  }

  function drawMonster(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#8bc34a";
    rr(-10 * s, -46 * s, 20 * s, 46 * s, 8 * s); ctx.fill();
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath(); ctx.ellipse(0, -56 * s, 15 * s, 18 * s, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "#e0a92e"; ctx.lineWidth = 1.5;
    for (let r = -2; r <= 2; r++) { ctx.beginPath(); ctx.moveTo(r * 5 * s, -70 * s); ctx.lineTo(r * 6 * s, -42 * s); ctx.stroke(); }
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(-5 * s, -60 * s, 4 * s, 0, 7); ctx.arc(5 * s, -60 * s, 4 * s, 0, 7); ctx.fill();
    ctx.fillStyle = "#23213a";
    ctx.beginPath(); ctx.arc(-5 * s, -60 * s, 2 * s, 0, 7); ctx.arc(5 * s, -60 * s, 2 * s, 0, 7); ctx.fill();
    ctx.strokeStyle = "#c62828"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, -50 * s, 5 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.strokeStyle = "#558b2f"; ctx.lineWidth = 5; ctx.lineCap = "round";
    const wave = Math.sin(performance.now() / 180 + x) * 6 * s;
    ctx.beginPath(); ctx.moveTo(-10 * s, -34 * s); ctx.quadraticCurveTo(-24 * s, -30 * s + wave, -28 * s, -18 * s + wave); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10 * s, -34 * s); ctx.quadraticCurveTo(24 * s, -30 * s - wave, 28 * s, -18 * s - wave); ctx.stroke();
    ctx.restore();
  }

  function drawTruck(x, y, s, t, beaconOn) {
    ctx.save();
    ctx.translate(x, y);
    const bounce = Math.abs(Math.sin(t / 90)) * 2 * s;
    ctx.translate(0, -bounce);
    ctx.fillStyle = "#2456c9";
    rr(-95 * s, -52 * s, 120 * s, 40 * s, 8 * s); ctx.fill();
    rr(-95 * s, -52 * s, 120 * s, 14 * s, 8 * s); ctx.fillStyle = "#3d7bff"; ctx.fill();
    ctx.fillStyle = "#2456c9";
    rr(20 * s, -78 * s, 55 * s, 66 * s, 10 * s); ctx.fill();
    ctx.fillStyle = "#bfe0ff";
    rr(28 * s, -70 * s, 38 * s, 26 * s, 5 * s); ctx.fill();
    ctx.fillStyle = "#16233a";
    ctx.beginPath(); ctx.arc(-70 * s, -10 * s, 15 * s, 0, 7); ctx.arc(45 * s, -10 * s, 15 * s, 0, 7); ctx.fill();
    ctx.fillStyle = "#3a4a63";
    ctx.beginPath(); ctx.arc(-70 * s, -10 * s, 6 * s, 0, 7); ctx.arc(45 * s, -10 * s, 6 * s, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath(); ctx.arc(76 * s, -46 * s, 5 * s, 0, 7); ctx.fill();
    if (beaconOn) {
      const phase = Math.sin(t / 120) > 0;
      const col = phase ? "255,59,48" : "61,123,255";
      const g = ctx.createRadialGradient(-8 * s, -88 * s, 2, -8 * s, -88 * s, 60 * s);
      g.addColorStop(0, `rgba(${col},0.85)`);
      g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(-8 * s, -88 * s, 60 * s, 0, 7); ctx.fill();
      ctx.fillStyle = `rgb(${col})`;
      rr(-16 * s, -94 * s, 16 * s, 8 * s, 3 * s); ctx.fill();
    }
    ctx.restore();
  }

  function drawMarshall(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#2b3a67";
    rr(-9 * s, -34 * s, 18 * s, 34 * s, 6 * s); ctx.fill();
    ctx.fillStyle = "#1f2c4d";
    ctx.fillRect(-8 * s, 0, 6 * s, 14 * s); ctx.fillRect(2 * s, 0, 6 * s, 14 * s);
    ctx.fillStyle = "#ff7a1a";
    rr(-10 * s, -36 * s, 20 * s, 14 * s, 4 * s); ctx.fill();
    ctx.fillStyle = "#ffd23f";
    ctx.fillRect(-10 * s, -30 * s, 20 * s, 3 * s);
    ctx.fillStyle = "#e8b98a";
    ctx.beginPath(); ctx.arc(0, -44 * s, 9 * s, 0, 7); ctx.fill();
    ctx.fillStyle = "#5a3d24";
    ctx.beginPath(); ctx.arc(0, -50 * s, 9 * s, Math.PI, 0); ctx.fill();
    ctx.fillRect(-9 * s, -50 * s, 18 * s, 5 * s);
    ctx.fillStyle = "#4a3018";
    ctx.beginPath(); ctx.arc(0, -40 * s, 5.5 * s, 0.1 * Math.PI, 0.9 * Math.PI); ctx.fill();
    ctx.fillStyle = "#23213a";
    ctx.beginPath(); ctx.arc(-3 * s, -45 * s, 1.4 * s, 0, 7); ctx.arc(3 * s, -45 * s, 1.4 * s, 0, 7); ctx.fill();
    ctx.strokeStyle = "#9aa4b5"; ctx.lineWidth = 4 * s; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(9 * s, -30 * s); ctx.lineTo(24 * s, -22 * s); ctx.stroke();
    ctx.fillStyle = "#c7cdd6";
    rr(22 * s, -30 * s, 26 * s, 9 * s, 4 * s); ctx.fill();
    ctx.fillStyle = "#ff7a1a";
    ctx.beginPath(); ctx.moveTo(46 * s, -26 * s); ctx.lineTo(56 * s, -21 * s); ctx.lineTo(46 * s, -16 * s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  const SCENES = [
    { at: 0.4, key: "intro_0", text: REPLIQUES.intro_0 },
    { at: 4.2, key: "intro_1", text: REPLIQUES.intro_1 },
    { at: 8.0, key: "intro_2", text: REPLIQUES.intro_2 },
    { at: 11.5, key: "intro_3", text: REPLIQUES.intro_3 },
    { at: 15.0, key: "intro_4", text: REPLIQUES.intro_4 },
    { at: 18.5, key: "intro_5", text: REPLIQUES.intro_5 },
  ];
  const INTRO_DUR = 23;
  let spoken = new Set();

  function drawIntro(t) {
    const gy = drawGround();
    const truckX = Math.min(W * 0.32, -140 + (t / INTRO_DUR) * (W * 0.42 + 140));
    const truckIn = t > 6.5;
    const monsters = Math.max(0, Math.min(1, (t - 12) / 4));
    const sway = Math.sin(t * 0.9) * 0.035 + Math.max(0, (t - 3) / INTRO_DUR) * 0.05;
    const crack = t > 3 && t < 8 ? (Math.sin(t * 6) > 0.6 ? 1 : 0) : 0;
    const lightning = (t > 9 && t < 10.2 && Math.sin(t * 40) > 0) ? 1 : 0;
    drawSky(t, lightning);
    drawCornField(W * 0.03, gy, W * 0.3, monsters);
    drawHouse(W * 0.74, gy, Math.min(1, W / 420));
    drawOak(W * 0.62, gy, Math.min(1, W / 430), sway, crack);
    if (truckX > -120) drawTruck(truckX, gy, Math.min(1, W / 430), t * 1000, truckIn);
    if (truckIn) drawMarshall(truckX + 90 * Math.min(1, W / 430), gy, Math.min(1, W / 430));
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,.45)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  function introLoop(now) {
    if (!introStart) introStart = now;
    const t = (now - introStart) / 1000;
    drawIntro(t);
    SCENES.forEach((sc) => {
      if (t >= sc.at && !spoken.has(sc.key)) {
        spoken.add(sc.key);
        const el = $("#replique");
        const who = sc.key.startsWith("intro") ? "Narrateur" : sc.key.startsWith("mais") ? "Maïs mutant" : "Marshall Élag";
        el.innerHTML = `<span class="who">${who}</span>${sc.text.replace(/^[^—]+—\s*/, "")}`;
        el.classList.add("show");
        speak(sc.key, sc.text.replace(/^[^—]+—\s*/, ""));
      }
    });
    if (t < INTRO_DUR) {
      introRAF = requestAnimationFrame(introLoop);
    } else {
      endIntro();
    }
  }

  function startIntro() {
    show("scene-intro");
    resize();
    $("#intro-title").classList.remove("fade");
    spoken = new Set();
    introStart = 0;
    setTimeout(() => $("#intro-title").classList.add("fade"), 1800);
    cancelAnimationFrame(introRAF);
    introRAF = requestAnimationFrame(introLoop);
  }

  function endIntro() {
    cancelAnimationFrame(introRAF);
    $("#replique").classList.remove("show");
    show("hub");
  }

  function unlockPiece(p, card) {
    if (saved.includes(p.id)) return;
    saved.push(p.id);
    localStorage.setItem("marshall-pieces", JSON.stringify(saved));
    if (card) card.querySelector(".ok").hidden = false;
    refreshPieces();
    speak("piece_" + p.id, `Bravo ! Vous avez trouvé la pièce : ${p.lbl} !`);
    toast(`🔧 Pièce trouvée : ${p.lbl} !`);
    if (saved.length === 3) setTimeout(() => speak("victoire", "Les trois pièces sont trouvées ! La tronçonneuse est complète, le chêne peut être sauvé !"), 1200);
  }

  function mgWhack(p, card, status, body) {
    body.innerHTML = `
      <div class="mg-arena" hidden></div>
      <button class="btn mg-start" style="margin-top:8px">🌽 Écrase les maïs mutants !</button>`;
    const arena = body.querySelector(".mg-arena");
    const btn = body.querySelector("button");
    btn.addEventListener("click", () => {
      arena.hidden = false; btn.disabled = true;
      const need = 5, dur = 25;
      let left = dur, hits = 0, over = false;
      const monsters = new Set(), timers = [];
      const upd = () => { status.textContent = `${Math.min(hits, need)}/${need} maïs écrasés — ${Math.max(0, left)} s`; };
      upd();
      speak("jeu_1", "Le champ est envahi de maïs mutants ! Écrase-m'en cinq en vingt-cinq secondes !");
      const end = () => {
        if (over) return; over = true;
        clearInterval(iv); clearInterval(spawn); clearInterval(pickupIv);
        timers.forEach(clearTimeout);
        monsters.forEach((m) => m.remove());
        mgStop = null;
        if (hits >= need) { status.textContent = "🎉 Champ nettoyé par toi… et par le pickup !"; unlockPiece(p, card); }
        else { status.textContent = "Raté ! Réessaie."; btn.disabled = false; arena.hidden = true; speak("faux_0", "Trop tard ! Encore un essai !"); }
      };
      const iv = setInterval(() => { left--; upd(); if (left <= 0) end(); }, 1000);
      const spawn = setInterval(() => {
        if (over || hits >= need) return;
        const m = document.createElement("button");
        m.className = "monster"; m.textContent = "🌽";
        m.style.left = (15 + Math.random() * 70) + "%";
        m.style.top = (15 + Math.random() * 70) + "%";
        m.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          if (over || !monsters.has(m)) return;
          monsters.delete(m); hits++;
          m.classList.add("out"); setTimeout(() => m.remove(), 260);
          speak("mais_hit", "Aïe ! Encore un !");
          upd();
          if (hits >= need) end();
        });
        arena.appendChild(m); monsters.add(m);
        requestAnimationFrame(() => m.classList.add("in"));
        timers.push(setTimeout(() => { if (monsters.delete(m)) m.remove(); }, 1600));
      }, 650);
      const pickupIv = setInterval(() => {
        if (over) return;
        const t = document.createElement("div");
        t.textContent = "🚙💨";
        t.style.cssText = "position:absolute;bottom:2px;font-size:44px;left:-70px;transition:left 1.2s linear;pointer-events:none";
        arena.appendChild(t);
        requestAnimationFrame(() => { t.style.left = "105%"; });
        timers.push(setTimeout(() => {
          let squashed = 0;
          monsters.forEach((m) => {
            const mx = parseFloat(m.style.left);
            if (mx > 25 && mx < 80) { monsters.delete(m); m.classList.add("out"); setTimeout(() => m.remove(), 260); hits++; squashed++; }
          });
          t.remove();
          if (squashed > 0) { speak("klaxon", "Pouet pouet ! Le pickup de Marshall a écrasé " + squashed + " maïs !"); upd(); if (!over && hits >= need) end(); }
        }, 1250));
      }, 6000);
      mgStop = () => { over = true; clearInterval(iv); clearInterval(spawn); clearInterval(pickupIv); timers.forEach(clearTimeout); monsters.forEach((m) => m.remove()); };
    });
  }

  function mgDefend(p, card, status, body) {
    body.innerHTML = `
      <div class="mg-arena" hidden><div class="mg-tree">🌳</div></div>
      <div class="mg-row" style="margin-top:8px">
        <button class="btn mg-start" style="max-width:none">🛡️ Défendre le chêne !</button>
        <button class="btn ghost mg-start" style="max-width:110px;color:var(--ink);background:#efe6d2;box-shadow:0 3px 0 #cbbfa8">📢 Klaxon</button>
      </div>`;
    const arena = body.querySelector(".mg-arena");
    const btns = body.querySelectorAll("button");
    const btn = btns[0], klaxonBtn = btns[1];
    btn.addEventListener("click", () => {
      arena.hidden = false; btn.disabled = true; klaxonBtn.disabled = true;
      const need = 8, dur = 30;
      let lives = 3, kills = 0, left = dur, over = false, t0 = Date.now(), klaxonCd = 0;
      const monsters = [];
      const upd = () => { status.textContent = `🛡️ ${Math.min(kills, need)}/${need} maïs arrêtés — ❤️${"❤️".repeat(lives)} — ${Math.max(0, left)} s`; };
      upd();
      speak("jeu_2", "Défense du chêne ! Les maïs mutants foncent dessus. Touche-les pour les arrêter, et appelle le pickup au klaxon s'il le faut !");
      const end = (win) => {
        if (over) return; over = true;
        clearInterval(iv); clearInterval(spawn); clearInterval(move);
        monsters.forEach((m) => m.el.remove());
        mgStop = null;
        if (win) { status.textContent = "🌳 Chêne sauvé !"; unlockPiece(p, card); }
        else { status.textContent = "💥 Le chêne est touché… Réessaie !"; btn.disabled = false; arena.hidden = true; speak("faux_0", "Oh non ! Le chêne a pris un coup. Encore une fois !"); }
      };
      const iv = setInterval(() => {
        left = dur - Math.floor((Date.now() - t0) / 1000);
        upd();
        if (left <= 0) end(true);
      }, 500);
      const spawn = setInterval(() => {
        if (over) return;
        const el = document.createElement("button");
        el.className = "monster in"; el.textContent = "🌽";
        el.style.top = (12 + Math.random() * 66) + "%";
        el.style.left = "96%";
        el.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          const idx = monsters.findIndex((m) => m.el === el);
          if (over || idx < 0) return;
          monsters.splice(idx, 1); kills++;
          el.classList.add("out"); setTimeout(() => el.remove(), 260);
          speak("mais_hit", "Stop !");
          upd();
          if (kills >= need) end(true);
        });
        arena.appendChild(el);
        monsters.push({ el, x: 96 });
      }, 950);
      const move = setInterval(() => {
        if (over) return;
        const speed = 1.1 + (dur - left) * 0.12;
        for (let i = monsters.length - 1; i >= 0; i--) {
          const m = monsters[i];
          m.x -= speed;
          m.el.style.left = m.x + "%";
          if (m.x <= 11) {
            monsters.splice(i, 1); m.el.remove(); lives--;
            speak("mais_hit", "Aïe ! Le chêne prend un coup !");
            upd();
            if (lives <= 0) end(false);
          }
        }
      }, 50);
      klaxonBtn.disabled = false;
      klaxonBtn.onclick = () => {
        if (over || Date.now() < klaxonCd) return;
        klaxonCd = Date.now() + 10000;
        klaxonBtn.disabled = true;
        speak("klaxon", "Pouet pouet pouet ! Le gyrophare du pickup fait fuir tous les maïs !");
        let n = 0, flash = 0;
        const fl = setInterval(() => {
          arena.style.boxShadow = flash % 2 ? "inset 0 0 60px 20px rgba(255,59,48,.8)" : "inset 0 0 60px 20px rgba(61,123,255,.8)";
          flash++;
          if (flash >= 6) {
            clearInterval(fl); arena.style.boxShadow = "";
            monsters.forEach((m) => { m.el.classList.add("out"); setTimeout(() => m.el.remove(), 260); });
            kills += monsters.length; monsters.length = 0;
            upd();
            if (!over && kills >= need) end(true);
            setTimeout(() => { klaxonBtn.disabled = false; }, 10000);
          }
        }, 180);
      };
      mgStop = () => { over = true; clearInterval(iv); clearInterval(spawn); clearInterval(move); monsters.forEach((m) => m.el.remove()); };
    });
  }

  function mgSeq(p, card, status, body) {
    body.innerHTML = `
      <div class="mg-row">
        <button class="gyro-btn r">🔴</button>
        <button class="gyro-btn b">🔵</button>
      </div>
      <button class="btn mg-start" style="margin-top:10px">🚙 Voir le gyrophare du pickup</button>`;
    const btns = body.querySelectorAll(".gyro-btn");
    const start = body.querySelector(".mg-start");
    start.addEventListener("click", () => {
      start.disabled = true;
      const seq = Array.from({ length: 4 }, () => (Math.random() < 0.5 ? "r" : "b"));
      let idx = 0, accepting = false, over = false;
      status.textContent = "Regarde bien le gyrophare…";
      speak("jeu_3", "Le gyrophare du pickup de Marshall clignote une séquence. Regarde bien, puis répète-la !");
      const play = () => {
        idx = 0; accepting = false;
        status.textContent = "👀 Regarde le gyrophare…";
        let k = 0;
        const step = setInterval(() => {
          if (over) { clearInterval(step); return; }
          if (k >= seq.length) {
            clearInterval(step);
            accepting = true;
            status.textContent = "À toi ! Répète la séquence 🔴🔵";
          } else {
            const b = btns[seq[k] === "r" ? 0 : 1];
            b.classList.add(seq[k] === "r" ? "flashR" : "flashB");
            setTimeout(() => b.classList.remove("flashR", "flashB"), 420);
            k++;
          }
        }, 650);
      };
      play();
      btns.forEach((b, bi) => {
        b.onclick = () => {
          if (!accepting || over) return;
          const want = seq[idx] === "r" ? 0 : 1;
          b.classList.add(bi === 0 ? "flashR" : "flashB");
          setTimeout(() => b.classList.remove("flashR", "flashB"), 250);
          if (bi === want) {
            idx++;
            if (idx >= seq.length) { over = true; status.textContent = "🎉 Séquence réussie !"; unlockPiece(p, card); mgStop = null; }
          } else {
            over = true; accepting = false;
            speak("faux_0", "Raté ! On remet le gyrophare…");
            status.textContent = "Raté ! Nouvelle séquence…";
            setTimeout(() => { if (!saved.includes(p.id)) { over = false; start.disabled = false; start.click(); } }, 900);
          }
        };
      });
      mgStop = () => { over = true; };
    });
  }

  function buildEnigmes() {
    const host = $("#enigmes-list");
    PIECES.forEach((p, i) => {
      const card = document.createElement("div");
      card.className = "enigme-card";
      card.innerHTML = `
        <h3>Énigme ${i + 1} — ${p.lbl}</h3>
        <p class="mg-status"></p>
        <div class="mg-body"></div>
        <p class="indice" style="margin-top:10px;font-size:13px">🆘 Repli texte : ${p.enigme}</p>
        <input type="text" placeholder="Ta réponse…" autocomplete="off" autocapitalize="characters">
        <button class="btn" style="font-size:19px;min-height:48px">Valider la réponse</button>
        <button class="btn ghost" style="font-size:15px;min-height:44px;margin-top:8px;color:var(--ink);background:#efe6d2;box-shadow:0 3px 0 #cbbfa8">💡 Indice</button>
        <p class="hint" style="display:none;font-weight:700;font-size:13px;color:var(--muted);margin-top:8px"></p>
        <p class="ok" hidden>✅ Pièce trouvée : ${p.lbl} !</p>`;
      const body = card.querySelector(".mg-body");
      const status = card.querySelector(".mg-status");
      if (p.game === "whack") mgWhack(p, card, status, body);
      else if (p.game === "defend") mgDefend(p, card, status, body);
      else mgSeq(p, card, status, body);
      const input = card.querySelector("input");
      const btn = card.querySelector("button.btn:not(.mg-start):not(.ghost)");
      const hintBtn = card.querySelector(".ghost:not(.mg-start)");
      const hint = card.querySelector(".hint");
      hintBtn.addEventListener("click", () => {
        hint.style.display = hint.style.display === "none" ? "block" : "none";
        hint.textContent = "💡 " + p.indice;
      });
      const tryVal = () => {
        if (saved.includes(p.id)) return;
        if (p.reponse.includes(norm(input.value))) unlockPiece(p, card);
        else {
          card.classList.remove("shake");
          void card.offsetWidth;
          card.classList.add("shake");
          speak("faux_" + i, "Ce n'est pas la bonne réponse. Réfléchis encore !");
        }
      };
      btn.addEventListener("click", tryVal);
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") tryVal(); });
      host.appendChild(card);
    });
  }

  function init() {
    buildEnigmes();
    refreshPieces();
    $("#btn-start").addEventListener("click", startIntro);
    $("#btn-skip").addEventListener("click", endIntro);
    $$("[data-go]").forEach((b) => b.addEventListener("click", () => {
      const target = b.dataset.go;
      if (target === "scene-intro") startIntro();
      else {
        show(target);
        if (target === "enigmes") speak("enigme_1", "Trois énigmes pour retrouver les trois pièces de la tronçonneuse. À toi de jouer !");
      }
    }));
    $("#btn-play-full").addEventListener("click", () => window.open("jeu/elagueur.html", "_blank"));
    window.addEventListener("resize", () => { if ($("#scene-intro").hidden === false) resize(); });
    show("hub");
    $("#hub").hidden = true;
    $("#landing").hidden = false;
  }

  document.addEventListener("DOMContentLoaded", init);
})();
