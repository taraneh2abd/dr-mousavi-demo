/* آمار بازدید — فقط کافی است شناسه‌ها را اینجا بگذارید. تا وقتی خالی باشند هیچ چیزی بارگذاری نمی‌شود.
   ga4: شناسه‌ی Google Analytics مثل "G-XXXXXXXXXX"
   goatcounter: نام حساب goatcounter.com (بخش اول آدرس، مثل "drmousavi") */
(function () {
  const CONFIG = { ga4: "", goatcounter: "" };
  if (!/\.github\.io$|\.ir$|\.com$/.test(location.hostname)) return; // not on localhost

  const load = (src, attrs) => {
    const s = document.createElement("script");
    s.async = true; s.src = src;
    Object.entries(attrs || {}).forEach(([k, v]) => s.setAttribute(k, v));
    document.head.appendChild(s);
  };
  if (CONFIG.ga4) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", CONFIG.ga4);
    load("https://www.googletagmanager.com/gtag/js?id=" + CONFIG.ga4);
  }
  if (CONFIG.goatcounter) load("https://gc.zgo.at/count.js", { "data-goatcounter": `https://${CONFIG.goatcounter}.goatcounter.com/count` });

  /* clicks that matter: phone calls, social links, video plays */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="tel:"], a[href*="instagram.com"], a[href*="t.me/"], a[href*="ble.ir"], a[href*="neshan.org"], a[href*="google.com/maps"], [data-reel]');
    if (!a) return;
    const h = a.getAttribute("href") || "";
    const name = a.dataset.reel ? "video_play" : h.startsWith("tel:") ? "phone_click" : /neshan|maps/.test(h) ? "map_click" : "social_click";
    if (window.gtag) gtag("event", name, { link_url: h, video_id: a.dataset.reel || "" });
    if (window.goatcounter && goatcounter.count) goatcounter.count({ path: name, title: h || a.dataset.reel, event: true });
  }, true);
})();
