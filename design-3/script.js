(function () {
  document.querySelectorAll("[data-services]").forEach((ul) => {
    ul.innerHTML = ul.dataset.services.split(",").map((id) => {
      const s = Site.SERVICES.find((x) => x.id === id);
      return `<li>${Site.icon(s.icon)}<div><b>${s.title}</b><span>${s.text}</span></div></li>`;
    }).join("");
  });

  const t = (id, name, light, bg, bg2, ink, muted, accent, accent2, p1, p2, onAccent, glass) => ({
    id, name, sw: [bg, accent],
    vars: {
      "--light": light ? "1" : "0", "--bg": bg, "--bg2": bg2, "--ink": ink, "--muted": muted, "--accent": accent, "--accent2": accent2,
      "--p1": p1, "--p2": p2, "--on-accent": onAccent, "--glass": glass, "--line": light ? "rgba(60,30,50,.13)" : "rgba(255,255,255,.12)"
    }
  });
  Site.themes(3, [
    t("gold", "شب و طلا", false, "#14111c", "#2a1f37", "#f7efe6", "#b9adbd", "#e6c58f", "#e59ab5", "#f3e6da", "#e6a96a", "#1d1420", "rgba(38,29,50,.55)"),
    t("violet", "بنفش کهکشانی", false, "#100c22", "#2b1a52", "#f2edff", "#aea6cc", "#c3a5ff", "#ff9bd0", "#cfd2ff", "#b277ff", "#170d2c", "rgba(34,24,68,.55)"),
    t("emerald", "زمرد", false, "#07191a", "#0e3835", "#ecfaf5", "#9fbdb5", "#7fe0c0", "#d9e68f", "#c9f5ea", "#3fd0b0", "#062220", "rgba(12,48,46,.55)"),
    t("ocean", "آبی اقیانوس", false, "#0a1424", "#142c4d", "#eef6ff", "#9fb2cc", "#8ecbff", "#b9a6ff", "#dcefff", "#4fb3ff", "#08172c", "rgba(18,38,66,.55)"),
    t("pearl", "مروارید روشن", true, "#fbf6f4", "#ffffff", "#33202c", "#776470", "#b0587a", "#c4915c", "#8d5a78", "#c96b8c", "#ffffff", "rgba(255,255,255,.66)"),
    t("peach", "هلویی روشن", true, "#fff5ee", "#fffdfb", "#3b2418", "#7d685c", "#b65f3c", "#c2497c", "#9a5a48", "#d97a4a", "#ffffff", "rgba(255,255,255,.66)")
  ], (hex) => {
    const { h, s } = Site.hsl(hex), c = Math.max(45, Math.min(s, 80));
    return {
      "--light": "0", "--bg": `hsl(${h} 32% 8%)`, "--bg2": `hsl(${h} 38% 17%)`, "--ink": `hsl(${h} 35% 95%)`, "--muted": `hsl(${h} 14% 70%)`,
      "--accent": `hsl(${h} ${c}% 72%)`, "--accent2": `hsl(${(h + 45) % 360} ${c}% 72%)`, "--p1": `hsl(${h} 60% 90%)`, "--p2": `hsl(${h} ${c}% 62%)`,
      "--on-accent": `hsl(${h} 35% 10%)`, "--glass": `hsl(${h} 30% 18% / .55)`, "--line": "rgba(255,255,255,.12)"
    };
  });

  Site.init();

  const sections = [...document.querySelectorAll(".stage")];
  const after = document.querySelector(".after");
  const nav = [...document.querySelectorAll("#nav a")];
  const dots = document.getElementById("dots");
  dots.innerHTML = sections.map((s) => `<a href="#${s.id}"></a>`).join("");

  const scene = window.Scene(document.getElementById("scene"));

  /* hold each shape while its section is on screen, morph in between */
  function update() {
    const vh = innerHeight, mid = scrollY + vh / 2;
    const centers = sections.map((s) => s.offsetTop + s.offsetHeight / 2);
    let st = 0;
    for (let i = 0; i < centers.length - 1; i++) {
      if (mid > centers[i]) st = i + Math.min(1, Math.max(0, ((mid - centers[i]) / (centers[i + 1] - centers[i]) - 0.2) / 0.6));
    }
    const past = Math.min(1, Math.max(0, (scrollY + vh - after.offsetTop) / (vh * 0.7)));
    scene.set(st, 1 - past * 0.82);
    const cur = Math.round(st);
    [...dots.children].forEach((d, i) => d.classList.toggle("on", i === cur));
    dots.style.opacity = 1 - past;
    nav.forEach((a) => a.classList.toggle("on", a.hash === "#" + sections[cur].id && past < 0.5));
  }
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  update();

  /* side: copy on the right → model on the left (-1), and the reverse */
  scene.start(sections.map((s) => ({ shape: s.dataset.shape, side: s.dataset.side === "right" ? -1 : 1 })));
})();
