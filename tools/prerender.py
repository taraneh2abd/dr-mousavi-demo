"""Writes the JavaScript-rendered content of design 1 into its HTML, so search engines see it without running scripts.

Run after changing assets/js/common.js:  python tools/prerender.py   (needs: pip install playwright, and Chrome)
"""
import functools
import http.server
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PAGE = "design-1/index.html"

JS = """(source) => {
  const doc = new DOMParser().parseFromString(source, "text/html");
  const clean = (h) => h.replace(/ class="([^"]*?) in"/g, ' class="$1"');
  for (const sel of ["#svc", ".tabs", "[data-videos]", "[data-faq]", "[data-info]", "[data-icon]", "[data-href]"]) {
    const live = document.querySelectorAll(sel), out = doc.querySelectorAll(sel);
    out.forEach((el, i) => {
      if (sel === "[data-href]") ["href", "target", "rel"].forEach((a) => live[i].hasAttribute(a) && el.setAttribute(a, live[i].getAttribute(a)));
      else el.innerHTML = clean(live[i].innerHTML);
    });
  }
  return "<!doctype html>\\n" + doc.documentElement.outerHTML + "\\n";
}"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    source = (ROOT / PAGE).read_text(encoding="utf-8")
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page()
        page.goto(f"http://127.0.0.1:{server.server_port}/{PAGE}")
        page.wait_for_load_state("load")
        result = page.evaluate(JS, source)
        browser.close()
    server.shutdown()
    (ROOT / PAGE).write_text(result, encoding="utf-8")
    print("prerendered", PAGE, len(source), "->", len(result), "chars")


if __name__ == "__main__":
    main()
