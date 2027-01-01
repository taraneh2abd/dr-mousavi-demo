/* apply the colour chosen on this design's home page */
(function () {
  try {
    const v = JSON.parse(localStorage.getItem("mousavi-vars-" + document.currentScript.dataset.design));
    for (const k in v) if (k !== "--light") document.documentElement.style.setProperty(k, v[k]);
    if (v && v["--card"] === undefined && v["--glass"]) document.documentElement.style.setProperty("--card", v["--glass"]);
  } catch (e) { /* storage unavailable */ }
})();
