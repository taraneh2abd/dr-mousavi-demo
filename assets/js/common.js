/* محتوای مشترک سه طرح — برای تغییر متن‌ها فقط همین فایل را ویرایش کنید. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  const ICONS = {
    virtu: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle cx="12" cy="12" r="4"/><path d="M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"/>',
    hifu: '<path d="M4 18c2-6 14-6 16 0"/><path d="M7 13c1.500-3 8.500-3 10 0"/><path d="M10 8.500c.800-1.200 3.200-1.200 4 0"/><path d="M12 3v2"/>',
    laser: '<path d="M12 3v9"/><path d="M8 3h8"/><path d="M12 15v3M8 14l-2 3M16 14l2 3M5 21h14"/>',
    thread: '<path d="M4 20L18 6"/><path d="M14 4l6 6"/><path d="M8 16c-3-2-2-6 1-7"/><path d="M13 11c3 2 6 1 7-1"/>',
    syringe: '<path d="M17 3l4 4M19 5l-3.500 3.500M8 9l7 7M14 7l3 3-8 8H6v-3l8-8zM6 18l-3 3"/>',
    botox: '<path d="M4 7c3-2 5 2 8 0s5-2 8 0"/><path d="M4 12c3-2 5 2 8 0s5-2 8 0"/><path d="M6 17c4 3 8 3 12 0"/>',
    drop: '<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/><path d="M9.500 14a2.500 2.500 0 0 0 2.500 2.500"/>',
    hair: '<path d="M6 21c0-8 1-15 6-18"/><path d="M11 21c0-7 1-12 7-15"/><path d="M16 21c0-4 1-7 4-9"/>',
    peel: '<path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 7a5 5 0 1 0 5 5"/><path d="M15 3l6 6-6 0z"/>',
    scar: '<circle cx="12" cy="12" r="8"/><path d="M8 16l8-8M9 11l4 4M11 9l4 4"/>',
    scan: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><path d="M7 13c2-3 3 2 5-1s3 1 5-1"/>',
    mole: '<path d="M12 3l8 4v5c0 5-3.500 8-8 9-4.500-1-8-4-8-9V7z"/><path d="M9 12l2 2 4-4"/>',
    phone: '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    pin: '<path d="M12 21s-7-6-7-11.500a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    insta: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.500"/><circle cx="16.500" cy="7.500" r=".600"/>',
    send: '<path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/><path d="M9 13l12-9"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="M8.500 14L7 21l5-3 5 3-1.500-7"/>',
    heart: '<path d="M12 20S4 15 4 9.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15 12 20 12 20z"/>',
    leaf: '<path d="M5 19C5 9 11 4 20 4c0 10-5 15-13 14"/><path d="M5 20c2-5 5-8 9-10"/>',
    arrow: '<path d="M19 12H5M11 6l-6 6 6 6"/>'
  };
  const icon = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;

  const SERVICES = [
    { id: "virtu", cat: "face", icon: "virtu", title: "ویرچو آر‌اف", text: "جوان‌سازی با امواج رادیوفرکانسی برای لیفت، کانتورینگ، منافذ باز، جای جوش و روزاسه." },
    { id: "hifu", cat: "face", icon: "hifu", title: "هایفوتراپی", text: "لیفت غیرجراحی صورت و گردن با امواج متمرکز فراصوت." },
    { id: "thread", cat: "face", icon: "thread", title: "لیفت با نخ", text: "بالا کشیدن بافت‌های افتاده و بازتعریف خط فک بدون جراحی باز." },
    { id: "filler", cat: "face", icon: "syringe", title: "فیلر و جوان‌ساز", text: "تزریق ژل و جوان‌سازها با محصولات دارای مجوز وزارت بهداشت." },
    { id: "botox", cat: "face", icon: "botox", title: "بوتاکس", text: "خطوط اخم و پیشانی، لبخند لثه‌ای و درمان تعریق زیاد." },
    { id: "laser", cat: "skin", icon: "laser", title: "لیزر فرکشنال CO₂", text: "بازسازی پوست، کاهش منافذ، لک و اسکار." },
    { id: "peel", cat: "skin", icon: "peel", title: "پیلینگ و مزوتراپی", text: "لایه‌برداری و تغذیه‌ی پوست برای شفافیت و یکدستی." },
    { id: "scar", cat: "skin", icon: "scar", title: "اندو آر‌اف و درمان اسکار", text: "درمان ترکیبی اسکار و جای آکنه، همراه با دستگاه بایوفیلر." },
    { id: "prp", cat: "skin", icon: "drop", title: "PRP جوان‌سازی", text: "استفاده از پلاسمای غنی از پلاکت خود شما برای شادابی پوست." },
    { id: "hair", cat: "hair", icon: "hair", title: "درمان ریزش مو", text: "مزوتراپی، کربوکسی‌تراپی، PRP، هیرفیلر و اگزوزوم." },
    { id: "sono", cat: "other", icon: "scan", title: "سونوگرافی پوست", text: "بررسی دقیق لایه‌های پوست با دستگاه Clarius پیش از درمان." },
    { id: "mole", cat: "other", icon: "mole", title: "خال‌برداری و جراحی سرپایی", text: "برداشتن خال و ضایعات پوستی در مطب." }
  ];
  const CATS = [["all", "همه"], ["face", "صورت و لیفت"], ["skin", "پوست"], ["hair", "مو"], ["other", "سایر"]];

  const VIDEOS = [
    { id: "DeKTX2fsSBd", img: "r-virtu", title: "ویرچو آر‌اف" },
    { id: "Dfz1tl-s1yF", img: "r-acne", title: "درمان ترکیبی آکنه و اسکار" },
    { id: "Dgk4Q-6Okmj", img: "r-peeling", title: "پیلینگ" },
    { id: "Dgp_Qb_Rf1l", img: "r-hairloss", title: "ریزش مو بعد از جراحی" },
    { id: "DdzPF90sRMa", img: "r-minox-how", title: "روش مصرف ماینوکسیدیل" },
    { id: "Dd4SkLFNWxa", img: "r-minox-long", title: "تا چه زمانی ماینوکسیدیل بزنیم؟" },
    { id: "DeZutTfsRps", img: "r-topical-oral", title: "موضعی یا خوراکی؟" },
    { id: "De4wsEEszMy", img: "r-transplant", title: "تقویت مو بعد از کاشت" },
    { id: "DfnJy20Mn5R", img: "r-consult", title: "بیمارِ حرف‌گوش‌کن" }
  ];

  const INFO = {
    address: "تهران، زعفرانیه، مقدس اردبیلی، پلاک ۱۵۸، ساختمان مهر، واحد ۵۲۷",
    phone: "02122039155", phoneFa: "۰۲۱-۲۲۰۳۹۱۵۵ تا ۷",
    phone2: "02176525177", phone2Fa: "۰۲۱-۷۶۵۲۵۱۷۷",
    branch2: "رودهن، خیابان مدرس",
    code: "۷۸۶۰۸",
    instagram: "https://www.instagram.com/drmousavi_shushtari/",
    telegram: "https://t.me/drsaharmousavi",
    bale: "https://ble.ir/drmousavi_shushtari",
    google: "https://www.google.com/maps/search/?api=1&query=35.797356,51.411063",
    neshan: "https://neshan.org/maps/@35.797356,51.411063,17z"
  };

  const FAQ = [
    ["برای شروع از کجا باید اقدام کنم؟", "با مطب تماس بگیرید و وقت مشاوره رزرو کنید. در جلسه‌ی مشاوره، وضعیت پوست یا مو بررسی و روش مناسب پیشنهاد می‌شود."],
    ["نتیجه‌ی درمان طبیعی به نظر می‌رسد؟", "هدف، حفظ تناسب و حالت طبیعی چهره است. میزان و روش درمان با توجه به چهره‌ی هر فرد انتخاب می‌شود."],
    ["چند جلسه لازم است؟", "به نوع خدمت و شرایط شما بستگی دارد و در مشاوره‌ی حضوری مشخص می‌شود."],
    ["چه مواردی را پیش از مراجعه بگویم؟", "سابقه‌ی بیماری، داروهای مصرفی، حساسیت‌ها، بارداری یا شیردهی و درمان‌های زیبایی قبلی را حتماً اطلاع دهید."]
  ];

  const IMG = "../assets/img/";

  function videoCards(el) {
    el.innerHTML = VIDEOS.map((v) => `
      <button class="vcard" data-reel="${v.id}" data-title="${v.title}" aria-label="پخش ویدیو: ${v.title}">
        <img src="${IMG}${v.img}.webp" alt="${v.title}" loading="lazy" width="500" height="889">
        <span class="vplay">${icon("play")}</span><span class="vtitle">${v.title}</span>
      </button>`).join("");
    el.parentElement.querySelectorAll("[data-slide]").forEach((b) =>
      b.addEventListener("click", () => el.scrollBy({ left: +b.dataset.slide * el.clientWidth * 0.8, behavior: "smooth" })));
  }

  function faq(el) {
    el.innerHTML = FAQ.map(([q, a]) => `<details class="qa reveal"><summary>${q}</summary><p>${a}</p></details>`).join("");
  }

  function modal() {
    const m = document.createElement("div");
    m.className = "vm";
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    document.body.appendChild(m);
    const close = () => { m.classList.remove("open"); m.innerHTML = ""; document.body.style.overflow = ""; };
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-reel]");
      if (b) {
        const url = `https://www.instagram.com/reel/${b.dataset.reel}/`;
        m.innerHTML = `<div class="vm-box"><div class="vm-head"><span>${b.dataset.title}</span><button aria-label="بستن">×</button></div>
          <iframe src="${url}embed/" allow="autoplay; encrypted-media; fullscreen" title="${b.dataset.title}"></iframe>
          <div class="vm-foot">ویدیو نمایش داده نمی‌شود؟ <a href="${url}" target="_blank" rel="noopener">مشاهده در اینستاگرام</a></div></div>`;
        m.classList.add("open");
        document.body.style.overflow = "hidden";
        m.querySelector("button").focus();
      } else if (e.target === m || e.target.closest(".vm-head button")) close();
    });
    addEventListener("keydown", (e) => e.key === "Escape" && close());
  }

  /* themes: [{id, name, sw:[c1,c2], vars:{}}]; custom(hex) returns vars */
  function themes(design, list, custom) {
    const root = document.documentElement;
    const key = "mousavi-theme-" + design;
    let current = list[0].id;
    let touched = [];

    const btn = document.createElement("button");
    btn.className = "tp-btn";
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = '<span class="tp-wheel"></span><span>انتخاب رنگ</span>';
    const panel = document.createElement("div");
    panel.className = "tp";
    panel.innerHTML = `<h4>رنگ دلخواهتان را انتخاب کنید</h4>
      <div class="tp-list">${list.map((t) => `<button data-t="${t.id}" aria-pressed="false"><span class="tp-sw" style="background:linear-gradient(135deg,${t.sw[0]} 50%,${t.sw[1]} 50%)"></span>${t.name}</button>`).join("")}</div>
      <label class="tp-custom">رنگ اختصاصی خودتان <input type="color" value="#a8558f"></label>
      <button class="tp-copy">کپی انتخاب من</button>
      <div class="tp-nav">${[1, 2, 3].map((n) => `<a href="../design-${n}/" ${n === design ? 'aria-current="page"' : ""}>طرح ${"۰۱۲۳"[n]}</a>`).join("")}</div>
      <p class="tp-note">نسخه‌ی نمایشی برای انتخاب طرح — متن‌ها و تصاویر پیش از انتشار نیاز به تأیید دکتر دارند.</p>`;
    document.body.append(btn, panel);

    function apply(id, save) {
      let vars, sw = null;
      if (id[0] === "#") vars = custom(id);
      else { sw = list.find((t) => t.id === id) || list[0]; id = sw.id; vars = sw.vars; }
      touched.forEach((k) => root.style.removeProperty(k));
      touched = Object.keys(vars);
      touched.forEach((k) => root.style.setProperty(k, vars[k]));
      if (save) try { localStorage.setItem("mousavi-vars-" + design, JSON.stringify(vars)); } catch (e) { /* private mode */ }
      current = id;
      root.dataset.theme = id[0] === "#" ? "custom" : id;
      panel.querySelectorAll("[data-t]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === id));
      if (save) try { localStorage.setItem(key, id); } catch (e) { /* private mode */ }
      dispatchEvent(new CustomEvent("themechange"));
    }

    btn.addEventListener("click", () => btn.setAttribute("aria-expanded", panel.classList.toggle("open")));
    panel.addEventListener("click", (e) => {
      const b = e.target.closest("[data-t]");
      if (b) apply(b.dataset.t, true);
    });
    panel.querySelector("input").addEventListener("input", (e) => apply(e.target.value, true));
    panel.querySelector(".tp-copy").addEventListener("click", (e) => {
      const t = list.find((x) => x.id === current);
      const url = location.origin + location.pathname + "?theme=" + encodeURIComponent(current);
      const text = `طرح ${"۰۱۲۳"[design]} — رنگ ${t ? t.name : current}\n${url}`;
      const done = () => (e.target.textContent = "کپی شد ✓");
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => prompt("کپی کنید:", text));
      else prompt("کپی کنید:", text);
      setTimeout(() => (e.target.textContent = "کپی انتخاب من"), 2500);
    });
    document.addEventListener("click", (e) => {
      if (!panel.contains(e.target) && !btn.contains(e.target)) { panel.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    });

    let start = new URLSearchParams(location.search).get("theme");
    if (!start) try { start = localStorage.getItem(key); } catch (e) { /* private mode */ }
    if (start && (/^#[0-9a-f]{6}$/i.test(start) || list.some((t) => t.id === start))) apply(start);
    else apply(current);
  }

  function reveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) return els.forEach((e) => e.classList.add("in"));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.08 });
    els.forEach((e) => io.observe(e));
  }

  function init() {
    document.querySelectorAll("[data-icon]").forEach((e) => (e.innerHTML = icon(e.dataset.icon)));
    document.querySelectorAll("[data-info]").forEach((e) => (e.textContent = INFO[e.dataset.info]));
    document.querySelectorAll("[data-href]").forEach((e) => {
      const k = e.dataset.href;
      e.href = k.startsWith("phone") ? "tel:" + INFO[k] : INFO[k];
      if (!k.startsWith("phone")) { e.target = "_blank"; e.rel = "noopener"; }
    });
    const v = document.querySelector("[data-videos]");
    if (v) videoCards(v);
    const f = document.querySelector("[data-faq]");
    if (f) faq(f);
    const menu = document.querySelector("[data-menu]");
    if (menu) {
      const nav = document.getElementById(menu.dataset.menu);
      menu.addEventListener("click", () => menu.setAttribute("aria-expanded", nav.classList.toggle("open")));
      nav.addEventListener("click", (e) => e.target.closest("a") && (nav.classList.remove("open"), menu.setAttribute("aria-expanded", "false")));
    }
    modal();
    reveal();
  }

  /* color helpers for custom theme */
  function hsl(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
    let h = 0;
    if (d) h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: Math.round(h * 60), s: Math.round(d ? (d / (1 - Math.abs(2 * l - 1))) * 100 : 0) };
  }

  window.Site = { SERVICES, CATS, INFO, icon, init, themes, hsl };
})();
