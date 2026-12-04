"""Exercise player-facing paths through both independently generated offline files."""
import argparse
import hashlib
import json
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def check_castle_furs(page):
    page.goto(page.url.split("#")[0] + "#v1/castle/1/rules")
    preset = page.locator("#preset")
    if not preset.is_visible():
        page.get_by_role("button", name="编辑条件", exact=True).click()
    preset.select_option("french")
    rite = page.locator('select[data-group="dietary_restrictions"]')
    results = page.locator("#scenarioResults")
    fur = results.locator(".need").filter(has=page.get_by_role("heading", name="毛皮", exact=True))
    for doctrine, active in (("", True), ("禁止杀生", False), ("允许鱼类", True), ("", True)):
        if doctrine:
            rite.select_option(label=doctrine)
        else:
            rite.select_option("")
        expect(fur).to_have_count(1 if active else 0)
        used = results.locator(".used").inner_text()
        assert ("毛皮" in used) == active, used
        if active:
            assert re.search(r"毛皮\s*5\b", used), used
        totals = results.locator(".totals").inner_text()
        prestige = re.search(r"持有者 · 威望\s*(\+[\d.]+)／月", totals)
        assert prestige and prestige[1] == ("+0.04" if active else "+0.02"), totals
        assert re.search(r"毛皮售价\s*\+0.5%", totals), totals


def run(page, file):
    def open_route(fragment):
        page.goto(file.as_uri()+fragment)
        page.locator(".sheet h1").wait_for()

    def tab(name):
        page.locator(".sheet").get_by_role("link", name=name, exact=True).first.click()

    title = page.locator(".sheet h1")
    open_route("")
    expect(title).to_have_text("磨轮匠 I")
    page.locator("#mw-gov").select_option(label="部落制")
    expect(page.locator(".mw-foot")).to_contain_text("+0.025／月")
    page.locator("#mw-qty").select_option("0")
    expect(page.locator(".mw-result b")).to_have_text("0%")
    tab("条件与供货")
    expect(page.locator("#mw-qty")).to_have_value("0")
    expect(page.locator("#mw-gov")).to_have_value("county-government:tribal_government")
    for name in ("特建区划","常规区划"):
        button = page.get_by_role("button", name=name, exact=True)
        button.click()
        expect(button).to_have_attribute("aria-pressed","true")
    search = page.locator("#dirSearch")
    search.fill("神殿圣所")
    tree = page.locator("#treeItems")
    expect(tree).to_contain_text("宴会大厅区")
    expect(tree).to_contain_text("城堡地产区")
    search.fill("圣饰门楼")
    tree.locator(".shrine-hit").first.click()
    expect(title).to_have_text("圣饰门楼 II")
    page.locator(".shrine-compare").click()
    expect(page.locator("#shrine-values")).to_contain_text("2.5 个百分点")
    page.locator(".shrine-row a").first.click()
    expect(page.locator("dialog[open]")).to_be_visible()
    page.go_back()
    expect(title).to_have_text("圣饰门楼 II")

    check_castle_furs(page)

    open_route("#v1/court/5/rules")
    page.locator("select[id^=fill-]").first.select_option("4")
    page.locator(".sheet").get_by_role("link", name="I", exact=True).first.click()
    expect(title).to_have_text("城堡法庭 I")
    expect(page.locator(".sheet")).to_contain_text("满足 1 / 1 份，试算用货 5 单位")

    open_route("#v1/general-detail/k0hbxxeo0szkauk/k0y95gjp1k190op/1/rules")
    diet = page.locator("select").filter(has=page.locator("option",has_text="仅肉食")).first
    if not diet.is_visible():
        page.get_by_role("button",name="编辑条件",exact=True).click()
    diet.select_option(label="仅肉食")
    tab("建筑概览")
    expect(page.locator(".gx-current .used")).to_contain_text("肉类 10")
    assert page.locator("[data-gx1-supplyblock] h4").all_inner_texts() == ["肉类"]

    open_route("#v1/general-detail/k0sum70c1sj9h7k/k0cac4to1av6wcg/1")
    gov = page.locator('.sheet [data-group="伯爵领持有者政体"]')
    expect(gov).to_have_count(1)
    gov.select_option(label="部落制")
    page.locator(".sheet select[data-fill]").first.select_option("0")
    expect(page.locator(".r45-formula")).to_contain_text("合计 +0.075／月")
    tab("条件与供货")
    expect(gov).to_have_value("county-government:tribal_government")
    expect(page.locator(".sheet select[data-fill]").first).to_have_value("0")

    open_route("#v1/general-detail/k0soqyur0zewgz3/k1agl3220y6hamu/1")
    page.locator("[data-r45-zero]").click()
    fills = page.locator(".sheet select[data-fill]")
    fills.first.select_option("1")
    expect(page.locator('[data-spice-table] [data-label="当前转售量"]').first).to_have_text("+5")
    page.locator(".sheet").get_by_text("转售香料 ↗",exact=True).first.click()
    drawer = page.locator("dialog[open]")
    hit = drawer.locator('a[href*="/k1agl3220y6hamu/1/from/"]').first
    next_page = drawer.locator("[data-effect-page=next]")
    while not hit.count() and next_page.count() and next_page.is_enabled():
        next_page.click()
    hit.click()
    expect(page.locator(".sheet").get_by_text("定位到此条效果",exact=True)).to_be_visible()
    assert [item.input_value() for item in fills.all()] == ["1","0","0","0"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist",type=Path,default=ROOT/"dist")
    parser.add_argument("--channel",default="msedge")
    parser.add_argument("--report",type=Path)
    args = parser.parse_args()
    records = []
    with sync_playwright() as w:
        browser = w.chromium.launch(channel=args.channel)
        for name in ("CK3-Domain-Workbench-full.html","CK3-Domain-Workbench.html"):
            file = (args.dist/name).resolve()
            for width,height in ((1440,950),(390,844)):
                with browser.new_context(offline=True, viewport={"width":width,"height":height}) as ctx:
                    p=ctx.new_page()
                    p.set_default_timeout(12000)
                    errors=[]
                    p.on("pageerror",lambda err:errors.append(str(err)))
                    run(p,file)
                    assert not errors,errors
                    records.append({"file":name,"sha256":hashlib.sha256(file.read_bytes()).hexdigest(),
                                    "viewport":[width,height],"result":"PASS","errors":errors})
                    print(name,width,"PASS",flush=True)
        browser.close()
    if args.report:
        args.report.write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding="utf-8")


if __name__=="__main__":
    main()
