(function () {
  const byId = (id) => Site.SERVICES.find((s) => s.id === id);
  const fa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

  document.getElementById("svc").innerHTML = Site.SERVICES.map((s, i) => `<li class="reveal">
    <i>${fa(String(i + 1).padStart(2, "0"))}</i><div><h3>${s.title}</h3><p>${s.text}</p></div>${Site.icon(s.icon)}</li>`).join("");

  const words = Site.SERVICES.map((s) => `<span>${s.title}</span>`).join("");
  document.querySelector(".track").innerHTML = words + words;

  /* face map */
  const ZONES = [
    { id: "hair", name: "مو", at: [150, 82], text: "ریزش و کم‌پشتی مو، تقویت بعد از کاشت.", s: ["hair", "prp"] },
    { id: "forehead", name: "پیشانی و اخم", at: [218, 140], text: "خطوط حرکتی پیشانی، اخم و دور چشم.", s: ["botox", "laser"] },
    { id: "eyes", name: "دور چشم", at: [154, 233], text: "خطوط ریز و خستگی اطراف چشم.", s: ["prp", "peel", "botox"] },
    { id: "cheek", name: "گونه", at: [270, 258], text: "حجم و برجستگی گونه و لیفت میانه‌ی صورت.", s: ["filler", "hifu", "virtu"] },
    { id: "skin", name: "بافت پوست", at: [128, 273], text: "منافذ باز، لک، جای جوش و اسکار.", s: ["laser", "scar", "peel", "sono"] },
    { id: "lips", name: "لب", at: [203, 313], text: "فرم‌دهی و آبرسانی لب، اصلاح لبخند لثه‌ای.", s: ["filler", "botox"] },
    { id: "jaw", name: "خط فک", at: [263, 344], text: "تعریف خط فک و رفع افتادگی.", s: ["thread", "hifu", "virtu"] },
    { id: "neck", name: "گردن", at: [203, 430], text: "شلی و افتادگی پوست گردن.", s: ["hifu", "virtu"] }
  ];
  const NS = "http://www.w3.org/2000/svg";
  const spots = document.getElementById("spots"), chips = document.getElementById("chips");
  const needle = document.getElementById("needle"), ripple = document.getElementById("ripple");
  let active = 0, auto = true, visible = false;

  ZONES.forEach((z, i) => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "spot");
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", z.name);
    g.innerHTML = `<circle class="hit" cx="${z.at[0]}" cy="${z.at[1]}" r="24"/><circle class="pulse" cx="${z.at[0]}" cy="${z.at[1]}" r="9" style="animation-delay:${i * 0.3}s"/><circle class="dot" cx="${z.at[0]}" cy="${z.at[1]}" r="6.5"/>`;
    const pick = () => { auto = false; show(i); };
    g.addEventListener("click", pick);
    g.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick()));
    spots.appendChild(g);
    const b = document.createElement("button");
    b.textContent = z.name;
    b.addEventListener("click", pick);
    chips.appendChild(b);
  });

  let timer;
  function show(i) {
    active = i;
    const z = ZONES[i], [x, y] = z.at;
    spots.querySelectorAll(".spot").forEach((s, k) => s.classList.toggle("on", k === i));
    chips.querySelectorAll("button").forEach((b, k) => b.setAttribute("aria-pressed", k === i));
    document.getElementById("zname").textContent = z.name;
    document.getElementById("ztext").textContent = z.text;
    document.getElementById("zlist").innerHTML = z.s.map((id, k) => `<li style="animation-delay:${k * 0.09}s"><b>${byId(id).title}</b><span>${byId(id).text}</span></li>`).join("");
    /* needle: glide near the point, then inject */
    needle.style.transform = `translate(${x + 26}px, ${y - 26}px)`;
    ripple.classList.remove("go");
    clearTimeout(timer);
    timer = setTimeout(() => {
      needle.style.transform = `translate(${x}px, ${y}px)`;
      ripple.setAttribute("cx", x);
      ripple.setAttribute("cy", y);
      ripple.getBoundingClientRect();
      ripple.classList.add("go");
    }, 750);
  }
  needle.style.transform = "translate(420px, 40px)";

  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !visible) show(active);
    visible = e.isIntersecting;
  }, { threshold: 0.25 }).observe(document.getElementById("face"));
  show(3);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setInterval(() => auto && visible && !still && !document.hidden && show((active + 1) % ZONES.length), 4200);

  const top = document.querySelector(".top");
  addEventListener("scroll", () => top.classList.toggle("stuck", scrollY > 30), { passive: true });

  const t = (id, name, accent, ink, muted, bg, soft, card, line, deep, onDeep) => ({
    id, name, sw: [accent, soft],
    vars: { "--accent": accent, "--ink": ink, "--muted": muted, "--bg": bg, "--soft": soft, "--card": card, "--line": line, "--deep": deep, "--on-deep": onDeep }
  });
  Site.themes(2, [
    t("champagne", "شامپاینی", "#a98352", "#2e241b", "#776a5e", "#fbf7f1", "#f3ebe0", "#fffdf9", "#e4d6c3", "#2e241b", "#f4ead9"),
    t("blush", "صورتی ملایم", "#b86b77", "#3d2227", "#806a6d", "#fdf8f7", "#f8eae8", "#fffcfb", "#eed6d3", "#4a262e", "#fbe9e7"),
    t("olive", "زیتونی", "#7c8a55", "#272d1c", "#6b6f5c", "#fafaf4", "#eff0e3", "#fefefa", "#dcdfc8", "#2a321d", "#eef0dc"),
    t("burgundy", "شرابی", "#9a3348", "#32141b", "#756064", "#fbf6f3", "#f3e7e2", "#fffcfa", "#e5d0c9", "#4a0f1e", "#f6e0d8"),
    t("navy", "سرمه‌ای و طلا", "#b08d4f", "#17233d", "#5f6878", "#f8f8f6", "#ecedee", "#ffffff", "#d8d9dc", "#132038", "#efe3c8"),
    t("onyx", "مشکی طلایی", "#d4af6a", "#f3e9d8", "#ab9f8e", "#131110", "#1b1815", "#211d19", "#3a332a", "#2a241c", "#f3e9d8")
  ], (hex) => {
    const { h, s } = Site.hsl(hex), c = Math.min(s, 55);
    return {
      "--accent": `hsl(${h} ${c}% 46%)`, "--ink": `hsl(${h} 28% 15%)`, "--muted": `hsl(${h} 9% 42%)`, "--bg": `hsl(${h} 38% 98%)`, "--soft": `hsl(${h} 32% 93%)`,
      "--card": `hsl(${h} 50% 99.5%)`, "--line": `hsl(${h} 28% 85%)`, "--deep": `hsl(${h} 35% 15%)`, "--on-deep": `hsl(${h} 45% 92%)`
    };
  });

  Site.init();
})();
