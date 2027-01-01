(function () {
  const grid = document.getElementById("svc");
  const A = "articles/";
  const MORE = { virtu: A + "virtue-rf.html", hifu: A + "hifu.html", filler: A + "filler.html", laser: A + "co2-laser.html",
    prp: "../design-2/articles/prp-vs-stem-cell.html", hair: "../design-3/articles/hair-loss-guide.html" };
  grid.innerHTML = Site.SERVICES.map((s) => `<article class="svc reveal" data-cat="${s.cat}">
    <span class="ic">${Site.icon(s.icon)}</span><h3>${s.title}</h3><p>${s.text}</p>${MORE[s.id] ? `<a class="more" href="${MORE[s.id]}">بیشتر درباره‌ی ${s.title} ←</a>` : ""}</article>`).join("");

  const tabs = document.querySelector(".tabs");
  tabs.innerHTML = Site.CATS.map(([id, n], i) => `<button role="tab" data-c="${id}" aria-selected="${!i}">${n}</button>`).join("");
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b));
    grid.querySelectorAll(".svc").forEach((c) => {
      c.hidden = b.dataset.c !== "all" && c.dataset.cat !== b.dataset.c;
      c.classList.add("in");
    });
  });
  grid.addEventListener("pointermove", (e) => {
    const c = e.target.closest(".svc");
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px");
    c.style.setProperty("--my", e.clientY - r.top + "px");
  });

  const t = (id, name, a, a2, ink, muted, bg, soft, card, line, tint, shadow) => ({
    id, name, sw: [a, a2 === a ? tint : a2],
    vars: { "--accent": a, "--accent2": a2, "--ink": ink, "--muted": muted, "--bg": bg, "--soft": soft, "--card": card, "--line": line, "--tint": tint, "--shadow": shadow }
  });
  Site.themes(1, [
    t("yas", "یاسی", "#8a55b5", "#d96c97", "#35234a", "#6d6379", "#fefcff", "#f8f4fb", "#ffffff", "#eee5f4", "#f3eaf9", "rgba(95,55,130,.16)"),
    t("rose", "رُز گلد", "#b4596b", "#d99a6c", "#47252d", "#7c6367", "#fffcfb", "#fcf3f1", "#ffffff", "#f5e3e0", "#fbe9e7", "rgba(150,70,80,.16)"),
    t("mint", "سبز مریم‌گلی", "#3d7d6c", "#83ab7a", "#1f3b34", "#5b6f69", "#fbfefd", "#f1f8f5", "#ffffff", "#e0efe9", "#e4f3ed", "rgba(40,100,80,.16)"),
    t("sky", "آبی آرام", "#3f6fb5", "#56a9c4", "#1d3150", "#5d6b80", "#fbfdff", "#f1f6fc", "#ffffff", "#e0eaf6", "#e6effa", "rgba(45,85,150,.16)"),
    t("sand", "کرم و طلایی", "#9a7340", "#c6a36b", "#3d3020", "#74685a", "#fffdf9", "#f9f4ea", "#ffffff", "#efe6d6", "#f6eddd", "rgba(130,100,50,.18)"),
    t("night", "شب ارغوانی", "#a777d6", "#e07ba6", "#f4ecfa", "#b7aac5", "#17111f", "#1e1629", "#261c33", "#372a48", "#33244a", "rgba(0,0,0,.55)")
  ], (hex) => {
    const { h, s } = Site.hsl(hex), c = Math.min(s, 62);
    return {
      "--accent": `hsl(${h} ${c}% 44%)`, "--accent2": `hsl(${(h + 40) % 360} ${c}% 60%)`, "--ink": `hsl(${h} 32% 20%)`, "--muted": `hsl(${h} 10% 43%)`,
      "--bg": `hsl(${h} 50% 99.5%)`, "--soft": `hsl(${h} 38% 97%)`, "--card": "#fff", "--line": `hsl(${h} 32% 92%)`, "--tint": `hsl(${h} 50% 94%)`, "--shadow": `hsl(${h} 40% 35% / .16)`
    };
  });

  Site.init();
})();
