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
      const sz = s.r > 1.2 ? 3 : 2;
      ctx.fillRect(Math.round(s.x * W), Math.round(s.y * H), sz, sz);
    });
    if (lightning > 0) {
      ctx.fillStyle = `rgba(220,230,255,${lightning * 0.55})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawGround() {
    const gy = H * 0.78;
    ctx.fillStyle = "#1f3a24";
    ctx.fillRect(0, gy, W, H - gy);
    ctx.fillStyle = "#2e5c36";
    ctx.fillRect(0, gy, W, 7);
    ctx.fillStyle = "#3c7a4a";
    for (let x = 8; x < W; x += 26) {
      const h = 6 + ((x * 7) % 3) * 4;
      ctx.fillRect(x, gy - h + 7, 6, h);
    }
    return gy;
  }

  function spriteCtx(name, cx, baseY, s) {
    const sp = SPRITES[name];
    ctx.save();
    ctx.translate(Math.round(cx - (sp.w * s) / 2), Math.round(baseY - sp.h * s));
    ctx.scale(s, s);
    return sp;
  }

  function drawSprite(name, cx, baseY, s) {
    const sp = spriteCtx(name, cx, baseY, s);
    for (const r of sp.rects) {
      ctx.fillStyle = r[4];
      ctx.fillRect(r[0], r[1], r[2], r[3]);
    }
    ctx.restore();
  }

  function scanlines() {
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    for (let yy = 0; yy < H; yy += 3) ctx.fillRect(0, yy, W, 1);
  }

  function drawHouse(x, y, s) {
    drawSprite("maison", x, y, s);
  }

  function drawOak(x, y, s, crack) {
    const sp = spriteCtx("chene", x, y, s);
    for (const r of sp.rects) {
      ctx.fillStyle = r[4];
      ctx.fillRect(r[0], r[1], r[2], r[3]);
    }
    if (crack > 0) {
      ctx.fillStyle = `rgba(255,210,63,${crack})`;
      [[72, 295, 10, 12], [84, 277, 10, 12], [75, 261, 10, 12], [88, 243, 10, 12]].forEach(([cx, cy, w, h]) => ctx.fillRect(cx, cy, w, h));
    }
    ctx.restore();
  }

  function drawCornField(x, y, w, monsterT) {
    ctx.fillStyle = "#17301c";
    ctx.fillRect(x, y - 6, w, H - y + 6);
    ctx.fillStyle = "#24522c";
    ctx.fillRect(x, y - 6, w, 4);
    for (let i = 0; i < 14; i++) {
      const cxp = x + 14 + i * (w - 28) / 13;
      const h = 34 + (i % 4) * 9;
      if (i % 3 === 0 && monsterT > i / 14) {
        drawSprite("mais", cxp, y, 0.30 + (i % 3) * 0.07);
      } else {
        ctx.fillStyle = i % 3 === 0 ? "#7fb069" : "#4d7c3a";
        ctx.fillRect(cxp - 2, y - h, 5, h);
      }
    }
  }

  function drawTruck(x, y, s, t, beaconOn) {
    const bounce = Math.abs(Math.sin(t / 90)) * 2 * s;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(x - 92 * s, y - 3 * s, 190 * s, 7 * s);
    drawSprite("pickup", x, y - bounce, s);
    if (beaconOn) {
      const phase = Math.sin(t / 120) > 0;
      const sp = SPRITES.pickup;
      const bx = x - (sp.w * s) / 2 + 142 * s;
      const by = y - bounce - sp.h * s + 12 * s;
      const col = phase ? "255,59,48" : "61,123,255";
      const g = ctx.createRadialGradient(bx, by, 2, bx, by, 55 * s);
      g.addColorStop(0, `rgba(${col},0.8)`);
      g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(bx - 55 * s, by - 55 * s, 110 * s, 110 * s);
      ctx.fillStyle = phase ? "#ff3b30" : "#3d7bff";
      ctx.fillRect(bx - 7 * s, by - 7 * s, 14 * s, 14 * s);
    }
  }

  function drawMarshall(x, y, s) {
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(x - 40 * s, y - 3 * s, 80 * s, 7 * s);
    drawSprite("marshall", x, y, s);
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
    const s = Math.min(W / 620, H / 560);
    const truckX = Math.min(W * 0.30, -160 + (t / INTRO_DUR) * (W * 0.46 + 160));
    const truckIn = t > 6.5;
    const monsters = Math.max(0, Math.min(1, (t - 12) / 4));
    const crack = t > 3 && t < 8 ? (Math.sin(t * 6) > 0.6 ? 1 : 0) : 0;
    const lightning = (t > 9 && t < 10.2 && Math.sin(t * 40) > 0) ? 1 : 0;
    drawSky(t, lightning);
    const gy = drawGround();
    drawCornField(W * 0.02, gy, W * 0.24, monsters);
    drawHouse(W * 0.80, gy, s);
    drawOak(W * 0.63, gy, s, crack);
    if (truckX > -140) drawTruck(truckX, gy, s, t * 1000, truckIn);
    if (truckIn) drawMarshall(truckX - 60 * s, gy, 0.9 * s);
    scanlines();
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
