/* =========================================================
   Stavan Prasad · Portfolio interactions
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  document.body.classList.add("loading");
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Preloader ---------- */
  const finishLoad = () => {
    $("#loader").classList.add("done");
    document.body.classList.remove("loading");
    document.body.classList.add("ready");
    startTyping();
    startCode();
  };
  window.addEventListener("load", () => setTimeout(finishLoad, reduced ? 0 : 1300));

  /* ---------- Typed roles ---------- */
  const roles = ["REST APIs.", "Spring Boot services.", "secure backends.", "data pipelines.", "things that scale."];
  function startTyping() {
    const el = $("#typed");
    let r = 0, i = 0, del = false;
    const tick = () => {
      const word = roles[r];
      el.textContent = word.slice(0, i);
      if (!del && i === word.length) { del = true; return setTimeout(tick, 1600); }
      if (del && i === 0) { del = false; r = (r + 1) % roles.length; }
      i += del ? -1 : 1;
      setTimeout(tick, del ? 35 : 75);
    };
    tick();
  }

  /* ---------- Code editor typing ---------- */
  const codeTokens = [
    ["c", "// attention to detail, compiled\n"],
    ["a", "@Service"], ["", "\n"],
    ["k", "public class "], ["t", "Developer "], ["k", "implements "], ["t", "BackendEngineer "], ["", "{\n\n"],
    ["k", "  private final "], ["t", "String "], ["", "name = "], ["s", "\"Stavan Prasad\""], ["", ";\n"],
    ["k", "  private final "], ["t", "String "], ["", "company = "], ["s", "\"eProcurement Technologies\""], ["", ";\n"],
    ["k", "  private final "], ["t", "double "], ["", "gpa = "], ["n", "9.70"], ["", ";\n"],
    ["k", "  private final "], ["t", "List"], ["", "<"], ["t", "String"], ["", "> stack = "], ["t", "List"], ["", "."], ["f", "of"], ["", "(\n"],
    ["s", "      \"Java\""], ["", ", "], ["s", "\"Spring Boot\""], ["", ", "], ["s", "\"Microservices\""], ["", ",\n"],
    ["s", "      \"JPA\""], ["", ", "], ["s", "\"PostgreSQL\""], ["", ", "], ["s", "\"JUnit\""], ["", ");\n\n"],
    ["a", "  @Override\n"],
    ["k", "  public "], ["t", "Result "], ["f", "solve"], ["", "("], ["t", "Problem "], ["", "p) {\n"],
    ["k", "    return "], ["", "p."], ["f", "understand"], ["", "()\n"],
    ["", "            ."], ["f", "handleEdgeCases"], ["", "()\n"],
    ["", "            ."], ["f", "build"], ["", "()\n"],
    ["", "            ."], ["f", "test"], ["", "();\n"],
    ["", "  }\n\n"],
    ["k", "  public void "], ["f", "learn"], ["", "() { "], ["k", "while "], ["", "("], ["k", "true"], ["", ") grow(); }\n"],
    ["", "}"],
  ];
  function startCode() {
    const el = $("#code"), ln = $("#ln");
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    if (reduced) {
      el.innerHTML = codeTokens.map(([c, t]) => c ? `<span class="${c}">${esc(t)}</span>` : esc(t)).join("");
      return;
    }
    let ti = 0, ci = 0, html = "", line = 1, col = 1;
    const step = () => {
      if (ti >= codeTokens.length) { el.innerHTML = html + '<span class="cursor-blk"></span>'; return; }
      const [cls, txt] = codeTokens[ti];
      const ch = txt[ci];
      if (ch === "\n") { line++; col = 1; } else col++;
      const piece = esc(ch);
      html += cls ? `<span class="${cls}">${piece}</span>` : piece;
      el.innerHTML = html + '<span class="cursor-blk"></span>';
      ln.textContent = `Ln ${line}, Col ${col}`;
      ci++;
      if (ci >= txt.length) { ti++; ci = 0; }
      setTimeout(step, ch === "\n" ? 60 : 14 + Math.random() * 18);
    };
    step();
  }

  /* ---------- Background: starfield + constellation ---------- */
  const canvas = $("#bg"), ctx = canvas.getContext("2d");
  let W, H, DPR, stars = [];
  const mouse = { x: -9999, y: -9999 };
  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = canvas.width = innerWidth * DPR; H = canvas.height = innerHeight * DPR;
    const n = Math.min(140, Math.floor((innerWidth * innerHeight) / 11000));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .18 * DPR, vy: (Math.random() - .5) * .18 * DPR,
      r: (Math.random() * 1.4 + .3) * DPR, hue: Math.random() < .2 ? "255,138,61" : Math.random() < .3 ? "61,224,255" : "220,225,240",
    }));
  }
  resize();
  addEventListener("resize", resize);
  addEventListener("mousemove", (e) => { mouse.x = e.clientX * DPR; mouse.y = e.clientY * DPR; });
  let scrollY = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    // ambient glow
    const g = ctx.createRadialGradient(W * .8, H * .15 - scrollY * .2, 0, W * .8, H * .15 - scrollY * .2, W * .6);
    g.addColorStop(0, "rgba(255,138,61,0.08)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createRadialGradient(W * .1, H * .9, 0, W * .1, H * .9, W * .5);
    g2.addColorStop(0, "rgba(61,224,255,0.05)"); g2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

    const link = 130 * DPR, mlink = 180 * DPR;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.x += s.vx; s.y += s.vy;
      if (s.x < 0 || s.x > W) s.vx *= -1;
      if (s.y < 0 || s.y > H) s.vy *= -1;
      const dmx = s.x - mouse.x, dmy = s.y - mouse.y, dm = Math.hypot(dmx, dmy);
      if (dm < mlink) {
        // gentle repulsion + line to cursor
        s.x += (dmx / dm) * .6; s.y += (dmy / dm) * .6;
        ctx.strokeStyle = `rgba(255,138,61,${(1 - dm / mlink) * .35})`;
        ctx.lineWidth = DPR * .8; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      for (let j = i + 1; j < stars.length; j++) {
        const t = stars[j], d = Math.hypot(s.x - t.x, s.y - t.y);
        if (d < link) {
          ctx.strokeStyle = `rgba(150,160,190,${(1 - d / link) * .12})`;
          ctx.lineWidth = DPR * .6; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(t.x, t.y); ctx.stroke();
        }
      }
      ctx.fillStyle = `rgba(${s.hue},.85)`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    if (!reduced) requestAnimationFrame(draw);
  }
  draw();

  /* ---------- Custom cursor ---------- */
  if (finePointer) {
    const c = $("#cursor"), d = $("#cursorDot");
    let cx = 0, cy = 0, tx = 0, ty = 0;
    addEventListener("mousemove", (e) => { tx = e.clientX; ty = e.clientY; d.style.transform = `translate(${tx}px,${ty}px) translate(-50%,-50%)`; });
    (function loop() {
      cx += (tx - cx) * .18; cy += (ty - cy) * .18;
      c.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
    $$("a, button, [data-tilt]").forEach((el) => {
      el.addEventListener("mouseenter", () => c.classList.add("hover"));
      el.addEventListener("mouseleave", () => c.classList.remove("hover"));
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduced) {
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * .3}px, ${y * .4}px)`;
      });
      el.addEventListener("mouseleave", () => (el.style.transform = ""));
    });
  }

  /* ---------- 3D tilt ---------- */
  if (finePointer && !reduced) {
    $$("[data-tilt]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateX(${-py * 8}deg) rotateY(${px * 10}deg) translateZ(0)`;
      });
      el.addEventListener("mouseleave", () => (el.style.transform = ""));
    });
  }

  /* ---------- Mouse-follow glow ---------- */
  $$("[data-glow]").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Reveal on scroll + counters ---------- */
  const countUp = (el) => {
    const end = +el.dataset.count, dec = +(el.dataset.decimals || 0), dur = 1600, t0 = performance.now();
    const f = (t) => {
      const p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = (end * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      $$("[data-count]", en.target).forEach(countUp);
      io.unobserve(en.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- Scroll: progress, nav, timeline, active link ---------- */
  const nav = $("#nav"), prog = $("#progress"), tl = $(".timeline"), tlFill = $("#tlFill");
  const sections = $$("main section[id]"), links = $$(".nav__links a[href^='#']");
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = `${(y / max) * 100}%`;
    nav.classList.toggle("scrolled", y > 30);
    nav.classList.toggle("hide", y > lastY && y > 400 && !$("#navLinks").classList.contains("open"));
    lastY = y;

    const r = tl.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * .6 - r.top) / r.height, 0), 1);
    tlFill.style.height = `${p * 100}%`;

    let current = "";
    sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * .4) current = s.id; });
    links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger"), menu = $("#navLinks");
  burger.addEventListener("click", () => { burger.classList.toggle("open"); menu.classList.toggle("open"); });
  $$("a", menu).forEach((a) => a.addEventListener("click", () => { burger.classList.remove("open"); menu.classList.remove("open"); }));
})();
