"""Exercise the new Florin guilds through actual offline search, level and reverse links."""
from pathlib import Path
import argparse
import hashlib
import json
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
GUILDS = [
    ("漆匠行会", "漆器", [2, 2, 3, 4, 4], ["木料", "染料"]),
    ("陶工行会", "陶瓷", [3, 3, 3, 4, 4], ["石料", "木料", "染料", "盐", "铜"]),
    ("药师行会", "药物", [2, 2, 3, 4, 4], ["舒适品类", "奢侈消费品类"]),
]


def run(p, path, width):
    p.set_default_timeout(6500)
    errors = []
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.goto(path.as_uri())
    p.locator(".sheet h1").wait_for()
    checked = []
    for name, product, levels, materials in GUILDS:
        search = p.locator("#dirSearch")
        if not search.is_visible() and p.locator("#tgTree").is_visible():
            p.locator("#tgTree").click()
        search.fill(name)
        link = p.locator("#treeItems .treeName").filter(has_text=name).first
        link.click()
        sheet = p.locator(".sheet")
        for i, roman in enumerate(("I", "II", "III", "IV", "V")):
            sheet.locator('a[aria-label="'+name+' '+roman+' 级"]').first.click()
            expect(sheet.locator("h1")).to_have_text(name+" "+roman)
            expect(sheet).to_contain_text(f"工期 {[180,270,365,1095,1825][i]} 天")
            expect(sheet).to_contain_text(f"基础造价 {[45,90,180,360,720][i]} 金")
            gates = sheet.locator(".buildGates")
            expect(gates).to_contain_text(f"所处区划至少达到 {levels[i]} 级")
            expect(gates).to_contain_text("需要先有住宅区")
            if name == "漆匠行会":
                expect(gates).to_contain_text("地块文化已解锁革新「漆器」")
            for good in materials:
                expect(sheet).to_contain_text(good)
            expect(sheet).to_contain_text(product+"生产量")
            checked.append(name+" "+roman)
        first = sheet.locator('a[aria-label="'+name+' I 级"]').first
        first.click()
        expect(sheet.locator("h1")).to_have_text(name+" I")
        sheet.locator("a.total").filter(has_text=product+"生产量").first.click()
        dialog = p.locator("dialog[open]")
        expect(dialog).to_contain_text(product+"生产量")
        expect(dialog).to_contain_text(name)
        dialog.locator("a").filter(has_text=name+" I").first.click()
        expect(sheet.locator("h1")).to_have_text(name+" I")
        expect(sheet).to_contain_text("行会区划")
    if errors:
        raise RuntimeError(errors)
    return {"file": path.name, "width": width, "levels": checked, "reverse": len(GUILDS),
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--dist", type=Path, default=ROOT/"dist")
    ap.add_argument("--channel", default="chrome")
    ap.add_argument("--report", type=Path)
    args = ap.parse_args()
    results = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=args.channel, headless=True)
        for name in ("CK3-Domain-Workbench.html", "CK3-Domain-Workbench-full.html"):
            for width in (1440, 390):
                p = browser.new_page(viewport={"width": width, "height": 920}, offline=True)
                results.append(run(p, args.dist.resolve()/name, width))
                print(name, width, "OK", flush=True)
                p.close()
        browser.close()
    if args.report:
        args.report.write_text(json.dumps(results, ensure_ascii=False, indent=2), "utf8")
