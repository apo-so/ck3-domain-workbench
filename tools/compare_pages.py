"""Compare the two build outputs, optionally with previously released HTML files."""
import argparse
import hashlib
import json
import tempfile
from pathlib import Path
from shutil import copyfile

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
INVENTORY = """() => {
  e32EnsureReverseIndex();
  const rows = [];
  for (const [district, meta] of Object.entries(D.districts)) {
    if (meta.withheld) continue;
    rows.push([district, null, 0, null]);
    for (const chain of new Set([meta.primary || meta.main, ...meta.children.map(c => c.id)])) {
      fullChains[chain].forEach((level, index) => rows.push([district, chain, index + 1, level]));
    }
  }
  return rows;
}"""
FINGERPRINT = """async () => {
  async function hash(text) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, '0')).join('');
  }
  const scripts = [...document.scripts].filter(s => !s.textContent.includes('async function startWorkbench()'));
  return {
    scripts: await Promise.all(scripts.map(s => hash(s.textContent))),
    styles: await Promise.all([...document.querySelectorAll('style')].map(s => hash(s.textContent))),
    app: await hash(document.querySelector('#app').innerHTML)
  };
}"""


def snapshot(browser, path, scan):
    with tempfile.TemporaryDirectory() as tmp:
        # Isolate the deliverable: no sibling source, assets or historical output.
        standalone = Path(tmp) / "工作台 independent.html"
        copyfile(path, standalone)
        with browser.new_context(offline=True) as ctx:
            page = ctx.new_page()
            errors = []
            requests = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.on("request", lambda request: requests.append(request.url))
            page.goto(standalone.as_uri())
            page.locator(".sheet h1").wait_for(timeout=30000)
            fp = page.evaluate(FINGERPRINT)
            inventory = page.evaluate(INVENTORY)
            views = {}
            for i in range(0, len(inventory), 48):
                for key, digest in page.evaluate(scan, inventory[i:i+48]):
                    if key in views:
                        raise ValueError("Duplicate public view: " + key)
                    views[key] = digest
            if errors:
                raise RuntimeError(errors)
            external = [u for u in requests if not u.startswith(("data:", "blob:")) and
                        u.split("#")[0] != standalone.as_uri()]
            if external:
                raise ValueError(external[:5])
            return fp, views


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--dist", type=Path, default=ROOT/"dist")
    ap.add_argument("--reference", type=Path, action="append", default=[])
    ap.add_argument("--report", type=Path)
    ap.add_argument("--channel", default="msedge")
    args = ap.parse_args()
    files = [*args.reference, args.dist/"CK3-Domain-Workbench-full.html", args.dist/"CK3-Domain-Workbench.html"]
    scan = Path(__file__).with_name("render-views.js").read_text(encoding="utf-8")
    reference = None
    report = {"files": [], "result": "PASS"}
    with sync_playwright() as w:
        browser = w.chromium.launch(channel=args.channel)
        for file in files:
            fp, views = snapshot(browser, file, scan)
            if reference is None:
                reference = fp, views
            ref_fp, ref_views = reference
            mismatches = [k for k in ref_views.keys() | views.keys() if ref_views.get(k) != views.get(k)]
            report["files"].append({
                "file": file.name, "bytes": file.stat().st_size,
                "sha256": hashlib.sha256(file.read_bytes()).hexdigest(),
                "views": len(views), "differences": len(mismatches), "examples": mismatches[:10],
                "scripts_and_data_equal": fp["scripts"] == ref_fp["scripts"],
                "styles_equal": fp["styles"] == ref_fp["styles"], "initial_dom_equal": fp["app"] == ref_fp["app"],
            })
            if mismatches or fp != ref_fp:
                report["result"] = "FAIL"
            print(file.name, len(views), "views;", len(mismatches), "different", flush=True)
        browser.close()
    if args.report:
        args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    if report["result"] != "PASS":
        raise SystemExit(1)


if __name__ == "__main__":
    main()
