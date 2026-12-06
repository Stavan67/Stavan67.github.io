/* =========================================================
   Stavan Prasad · Portfolio
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  $("#year").textContent = new Date().getFullYear();
  requestAnimationFrame(() => document.documentElement.classList.add("ready"));

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- Nav ---------- */
  const nav = $("#nav"), burger = $("#burger"), menu = $("#navLinks");
  const sections = $$("main section[id]"), links = $$(".nav__links a[href^='#']");
  const onScroll = () => {
    nav.classList.toggle("scrolled", scrollY > 8);
    let current = "";
    sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) current = s.id; });
    links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const closeMenu = () => { burger.classList.remove("open"); menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); };
  burger.addEventListener("click", () => {
    const open = !menu.classList.contains("open");
    burger.classList.toggle("open", open); menu.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  $$("a", menu).forEach((a) => a.addEventListener("click", closeMenu));

  /* Run a visual only while it's on screen */
  const whenVisible = (el, start, stop) => {
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.2 }).observe(el);
  };

  /* =========================================================
     ORBIT: two objects on crossing orbits → conjunction → collision
     ========================================================= */
  (() => {
    const wrap = $("#orbitViz"), cv = $("#orbitCanvas"), ctx = cv.getContext("2d");
    const hSep = $("#hSep"), hTca = $("#hTca"), hPc = $("#hPc"), hRisk = $("#hRisk"), hLog = $("#hLog");
    const ACCENT = "#e0632a";
    const D = 7;                       // simulated seconds until the objects meet
    const wA = (2 * Math.PI) / 34;     // primary satellite angular speed
    const wB = -(2 * Math.PI) / 28;    // debris, travelling the other way (separation shrinks steadily to 0 at D)
    let w, h, s, cx, cy, R, oA, oB, thA, thB, stars = [];
    let simT = 0, phase = "approach", age = 0, debris = [], hit = null, last = 0, raf = 0, logged = {};

    const pt = (o, th) => {
      const x = o.a * Math.cos(th), y = o.b * Math.sin(th);
      return { x: cx + x * Math.cos(o.r) - y * Math.sin(o.r), y: cy + x * Math.sin(o.r) + y * Math.cos(o.r), front: Math.sin(th) > 0 };
    };

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = wrap.clientWidth; h = wrap.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      s = Math.min(w, h);
      const narrow = w < 600;
      cx = w * (narrow ? 0.5 : 0.56); cy = h * (narrow ? 0.56 : 0.54);
      R = s * 0.17;
      oA = { a: Math.min(w * 0.43, s * 0.84), b: s * 0.2, r: -0.2 };
      oB = { a: Math.min(w * 0.39, s * 0.74), b: s * 0.28, r: 0.32 };
      // find where the two orbits cross on the near side of the planet (prefer the right-hand crossing)
      let best = null, fallback = null;
      for (let i = 0; i < 720; i++) {
        const t1 = (i / 720) * Math.PI * 2, p1 = pt(oA, t1);
        if (!p1.front) continue;
        let m = Infinity, mt = 0;
        for (let j = 0; j < 720; j++) {
          const t2 = (j / 720) * Math.PI * 2, p2 = pt(oB, t2);
          if (!p2.front) continue;
          const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
          if (d < m) { m = d; mt = t2; }
        }
        if (!fallback || m < fallback.d) fallback = { t1, t2: mt, d: m, x: p1.x };
        if (m < 3 && (!best || p1.x > best.x)) best = { t1, t2: mt, x: p1.x };
      }
      ({ t1: thA, t2: thB } = best || fallback);
      stars = Array.from({ length: Math.round((w * h) / 5200) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 0.9 + 0.2, a: Math.random() * 0.45 + 0.1 }));
    }

    const angA = (t) => thA + wA * (t - D);
    const angB = (t) => thB + wB * (t - D);

    function drawOrbit(o, front) {
      ctx.beginPath();
      let pen = false;
      for (let i = 0; i <= 240; i++) {
        const th = (i / 240) * Math.PI * 2, p = pt(o, th);
        if (p.front === front) { pen ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); pen = true; } else pen = false;
      }
      ctx.strokeStyle = front ? "rgba(255,255,255,.16)" : "rgba(255,255,255,.06)";
      ctx.lineWidth = 1; ctx.stroke();
    }

    function drawEarth() {
      const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      g.addColorStop(0, "#3a4d5c"); g.addColorStop(1, "#141b22");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(160,195,220,.22)"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
      ctx.strokeStyle = "rgba(255,255,255,.05)"; ctx.lineWidth = 1;
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.ellipse(cx, cy + k * R * 0.36, R, R * 0.12, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
    }

    const hidden = (p) => !p.front && Math.hypot(p.x - cx, p.y - cy) < R;

    function trail(o, th, dir, color) {
      for (let i = 0; i < 14; i++) {
        const a1 = th - dir * i * 0.025, a2 = th - dir * (i + 1) * 0.025;
        const p1 = pt(o, a1), p2 = pt(o, a2);
        if (hidden(p1)) continue;
        ctx.strokeStyle = color.replace("A", (0.5 * (1 - i / 14)).toFixed(3));
        ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      }
    }

    function drawSat(p, ang) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang);
      ctx.fillStyle = "#8fa7bf"; ctx.fillRect(-3, -11, 6, 7); ctx.fillRect(-3, 4, 6, 7);
      ctx.fillStyle = "#f2efe9"; ctx.fillRect(-3.5, -3.5, 7, 7);
      ctx.restore();
    }
    function drawDebris(p, ang) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang * 3);
      ctx.fillStyle = "#b9b2a7";
      ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(1, -4.5); ctx.lineTo(4.5, -1); ctx.lineTo(2.5, 4); ctx.lineTo(-3, 3); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    function tag(p, text, dx, dy) {
      ctx.font = "11px 'IBM Plex Mono', monospace"; ctx.fillStyle = "rgba(255,255,255,.6)";
      ctx.fillText(text, p.x + dx, p.y + dy);
    }

    function log(key, text, alert) {
      if (logged[key]) return;
      logged[key] = true;
      const li = document.createElement("li");
      li.textContent = text; if (alert) li.className = "alert";
      hLog.appendChild(li);
    }
    const fmtT = (sec) => {
      const hh = Math.floor(sec / 3600), mm = Math.floor((sec % 3600) / 60), ss = Math.floor(sec % 60);
      return `T-${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
    };
    function setRisk(level) {
      if (hRisk.textContent === level) return;
      hRisk.textContent = level;
      hRisk.className = "risk" + (level === "LOW" ? "" : ` risk--${level.toLowerCase()}`);
    }
    function hud(km, t) {
      hSep.textContent = km >= 10 ? `${km.toFixed(1)} km` : `${km.toFixed(2)} km`;
      hTca.textContent = fmtT(Math.max(0, (D - t) / D) * 72 * 3600);
      // tuned so Pc crosses 1e-4 / 1e-3 / 1e-2 near the same separations as the risk bands below
      const pc = 0.05 * Math.exp(-km / 28);
      hPc.textContent = pc < 1e-7 ? "< 1e-7" : pc.toExponential(1);
      setRisk(km >= 450 ? "LOW" : km >= 150 ? "MEDIUM" : km >= 45 ? "HIGH" : "CRITICAL");
      if (km < 450) log("scan", "› coarse scan flagged this pair");
      if (km < 150) log("tca", "› closest approach refined to 0.1 s");
      if (km < 45) log("crit", "› Pc above 1e-2 · CRITICAL · operator alerted", true);
    }

    function reset() {
      simT = 0; phase = "approach"; age = 0; debris = []; hit = null; logged = {};
      hLog.innerHTML = ""; setRisk("LOW");
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      ctx.clearRect(0, 0, w, h);
      for (const st of stars) { ctx.fillStyle = `rgba(255,255,255,${st.a})`; ctx.fillRect(st.x, st.y, st.r, st.r); }
      drawOrbit(oA, false); drawOrbit(oB, false);
      drawEarth();
      drawOrbit(oA, true); drawOrbit(oB, true);

      if (phase === "approach") {
        const aA = angA(simT), aB = angB(simT), pA = pt(oA, aA), pB = pt(oB, aB);
        const dist = Math.hypot(pA.x - pB.x, pA.y - pB.y), km = (dist / s) * 1200;
        if (km < 450 && !hidden(pA) && !hidden(pB)) {
          const alpha = Math.min(1, (450 - km) / 300);
          ctx.setLineDash([3, 4]); ctx.strokeStyle = `rgba(224,99,42,${0.85 * alpha})`; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(pA.x, pA.y); ctx.lineTo(pB.x, pB.y); ctx.stroke(); ctx.setLineDash([]);
          if (km < 150) { // pulsing warning ring around the meeting point
            const mx = (pA.x + pB.x) / 2, my = (pA.y + pB.y) / 2, pr = 14 + ((now / 25) % 18);
            ctx.strokeStyle = `rgba(224,99,42,${0.6 * (1 - (pr - 14) / 18)})`; ctx.beginPath(); ctx.arc(mx, my, pr, 0, Math.PI * 2); ctx.stroke();
          }
        }
        if (!hidden(pA)) { trail(oA, aA, Math.sign(wA), "rgba(242,239,233,A)"); drawSat(pA, aA); tag(pA, "SAT-2291", 12, -10); }
        if (!hidden(pB)) { trail(oB, aB, Math.sign(wB), "rgba(185,178,167,A)"); drawDebris(pB, aB); tag(pB, "DEB-44718", 12, 16); }
        hud(km, simT);
        if (!reduced) {
          const rate = Math.max(0.16, Math.min(1, dist / (0.42 * s))); // slow motion near closest approach
          simT += dt * rate;
          if (simT >= D) {
            phase = "impact"; hit = pt(oA, angA(D));
            hud(0, D); log("hit", "› no manoeuvre → collision", true);
            const vx = (pt(oA, angA(D) + 0.01).x - pt(oB, angB(D) + 0.01).x), vy = (pt(oA, angA(D) + 0.01).y - pt(oB, angB(D) + 0.01).y);
            for (let i = 0; i < 90; i++) {
              const a = Math.random() * Math.PI * 2, sp = 8 + Math.random() * 70;
              debris.push({ x: hit.x, y: hit.y, vx: Math.cos(a) * sp + vx * (Math.random() - 0.5) * 6, vy: Math.sin(a) * sp + vy * (Math.random() - 0.5) * 6, r: Math.random() * 1.8 + 0.6, hot: Math.random() < 0.3 });
            }
          }
        }
      } else {
        age += dt;
        const fa = Math.max(0, 1 - age * 2.2), fr = 6 + age * 110;
        if (fa > 0) {
          const g = ctx.createRadialGradient(hit.x, hit.y, 0, hit.x, hit.y, fr);
          g.addColorStop(0, `rgba(255,245,230,${fa})`); g.addColorStop(0.35, `rgba(224,99,42,${fa * 0.7})`); g.addColorStop(1, "rgba(224,99,42,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hit.x, hit.y, fr, 0, Math.PI * 2); ctx.fill();
        }
        const life = Math.max(0, 1 - age / 3.2);
        for (const d of debris) {
          d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.985; d.vy *= 0.985;
          ctx.fillStyle = d.hot ? `rgba(238,154,98,${life})` : `rgba(210,204,195,${life})`;
          ctx.fillRect(d.x, d.y, d.r, d.r);
        }
        if (age > 3.6) reset();
      }
      if (!reduced) raf = requestAnimationFrame(frame);
    }

    resize();
    addEventListener("resize", () => { resize(); if (reduced) frame(performance.now()); });
    if (reduced) { simT = D - 0.15; frame(performance.now()); return; }
    whenVisible(wrap, () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }, () => { cancelAnimationFrame(raf); raf = 0; });
  })();

  /* =========================================================
     CAFE: scan → pick → order travels → counter accepts → status back
     ========================================================= */
  (() => {
    const svg = $("#cafe"), steps = $$("#cafeSteps li");
    const route = $("#route"), ticket = $("#ticket"), ping = $("#ping");
    const len = route.getTotalLength();
    let timers = [], raf = 0, running = false;

    const on = (c, v = true) => svg.classList.toggle(c, v);
    const step = (i) => steps.forEach((li, k) => li.classList.toggle("active", k === i));
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

    function travel(el, from, to, dur, done) {
      const t0 = performance.now();
      el.style.opacity = 1;
      const f = (now) => {
        const p = Math.min((now - t0) / dur, 1);
        const q = route.getPointAtLength(len * (from + (to - from) * ease(p)));
        el.setAttribute("transform", `translate(${q.x} ${q.y})`);
        if (p < 1) raf = requestAnimationFrame(f);
        else { el.style.opacity = 0; done && done(); }
      };
      raf = requestAnimationFrame(f);
    }

    function cycle() {
      svg.setAttribute("class", "cafe"); step(-1);
      at(400, () => { step(0); on("s-scan"); });
      at(2100, () => { on("s-scan", false); step(1); on("s-menu"); });
      at(2700, () => on("s-i1"));
      at(3150, () => on("s-i2"));
      at(3600, () => on("s-i3"));
      at(4150, () => on("s-press"));
      at(4450, () => { step(2); travel(ticket, 0, 1, 1400, () => on("s-recv")); });
      at(6700, () => { step(3); on("s-accept"); });
      at(7150, () => { on("s-ok"); travel(ping, 1, 0, 1000, () => on("s-done")); });
      at(7700, () => on("s-accept", false));
      at(10600, cycle);
    }
    const start = () => { if (!running) { running = true; cycle(); } };
    const stop = () => { running = false; timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };

    if (reduced) {
      svg.setAttribute("class", "cafe s-menu s-i1 s-i2 s-i3 s-recv");
      steps.forEach((li) => li.classList.add("active"));
      return;
    }
    whenVisible(svg, start, stop);
  })();
})();
