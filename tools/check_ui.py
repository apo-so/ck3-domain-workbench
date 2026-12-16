"""Exercise player-facing paths through both independently generated offline files."""
import argparse
import hashlib
import json
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def show_filters(page):
    toggle = page.locator('.trToggle[aria-expanded="false"]')
    if toggle.is_visible():
        toggle.click()


def check_castle_furs(page):
    page.goto(page.url.split("#")[0] + "#v1/castle/1/rules")
    page.locator(".spRail #scale").wait_for(state="attached")
    show_filters(page)
    page.locator("#preset").select_option("french")
    rite = page.locator('select[data-group="dietary_restrictions"]')
    results = page.locator(".spOutput")
    fur = results.locator('.tgNeed[data-good="毛皮"]')
    for doctrine, active in (("", True), ("禁止杀生", False), ("允许鱼类", True), ("", True)):
        if doctrine:
            rite.select_option(label=doctrine)
        else:
            rite.select_option("")
        expect(fur).to_have_count(1 if active else 0)
        used = results.locator(".spUsed").inner_text()
        assert ("毛皮" in used) == active, used
        if active:
            assert re.search(r"毛皮\s*5\b", used), used
        totals = results.locator(".axResult")
        prestige = totals.locator("tr").filter(has_text="威望").first
        expect(prestige.locator("td").last).to_have_text("+0.04／月" if active else "+0.02／月")
        expect(totals.locator("tr").filter(has_text="毛皮售价").first).to_contain_text("+0.5%")


def check_single_filter(page, open_route):
    open_route("#v1/general-detail/k0vz5svg0r6adw8/k15v4aav0nf0wk3/1/rules")
    expect(page.locator(".sheet h1")).to_have_text("部落建筑 I")
    expect(page.locator(".trGov button,.trGov select,.trBook input,.trBook select")).to_have_count(0)
    expect(page.locator(".trGov tbody tr").first).to_contain_text("+0.05／月")
    expect(page.locator(".trGov tbody tr").last).to_contain_text("+0.025／月")
    expect(page.locator(".trGov tbody tr").last).to_contain_text("+1／月")
    page.locator(".trTabs button").filter(has_text="税收与市场").click()
    religion = page.locator(".trRow").filter(has_text="宗教税")
    religion.locator(".trLocate").click()
    terrain = page.locator('[data-group="地形"]')
    expect(terrain).to_be_focused()
    expect(terrain).to_have_value("")
    terrain.select_option(label="森林")
    expect(religion).to_contain_text("✓ 地形")
    religion.locator(".trApply").click()
    expect(page.locator(".trTotals")).to_contain_text("宗教税")
    page.locator("[data-tr-undo]").click()
    expect(terrain).to_have_value("forest")
    expect(page.locator(".trTotals")).not_to_contain_text("宗教税")


def run(page, file):
    def open_route(fragment):
        page.goto(file.as_uri()+fragment)
        page.locator(".sheet h1").wait_for()

    def tab(name):
        page.locator(".sheet").get_by_role("link", name=name, exact=True).first.click()

    title = page.locator(".sheet h1")
    open_route("")
    expect(title).to_have_text("训练场 I")
    page.locator(".trRow").filter(has_text="象牙售价").locator(".trApply").click()
    expect(page.locator('[data-good="象牙"]')).to_have_count(1)
    page.locator("[data-tr-undo]").click()
    expect(page.locator('[data-good="象牙"]')).to_have_count(0)
    check_single_filter(page, open_route)
    open_route("#v1/general-detail/k04b5it910r9psp/k0jmp6vp10xpui9/1/rules")
    expect(title).to_have_text("磨轮匠 I")
    show_filters(page)
    government = page.locator('.spRail [data-group="伯爵领持有者政体"]')
    government.select_option(label="部落制")
    expect(page.locator(".axResult")).to_contain_text("+0.025／月")
    page.locator(".tgNeed select").select_option("0")
    tab("建筑概览")
    expect(page.locator(".mw-result b")).to_have_text("0%")
    expect(page.locator("#mw-qty")).to_have_value("0")
    tab("条件与供货")
    expect(government).to_have_value("county-government:tribal_government")
    if page.locator("#tgTree").is_visible():
        page.locator("#tgTree").click()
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
    page.locator(".gradepick [data-n='1']").click()
    expect(title).to_have_text("城堡法庭 I")
    expect(page.locator(".tgNeed select")).to_have_value("1")
    expect(page.locator(".tgNeed select option")).to_have_count(2)
    expect(page.locator("#currentGain")).to_have_text(re.compile(r"^\+1(?:\.0+)?$"))
    expect(page.locator(".spUsed")).to_contain_text("5")

    open_route("#v1/general-detail/k0hbxxeo0szkauk/k0y95gjp1k190op/1/rules")
    show_filters(page)
    diet = page.locator('.spRail [data-group="dietary_restrictions"]')
    diet.select_option(label="仅肉食")
    tab("建筑概览")
    expect(page.locator(".gx-current .used")).to_contain_text("肉类 10")
    assert page.locator("[data-gx1-supplyblock] h4").all_inner_texts() == ["肉类"]

    open_route("#v1/general-detail/k0sum70c1sj9h7k/k0cac4to1av6wcg/1/rules")
    show_filters(page)
    gov = page.locator('.sheet [data-group="伯爵领持有者政体"]')
    expect(gov).to_have_count(1)
    gov.select_option(label="部落制")
    page.locator(".sheet select[data-fill]").first.select_option("0")
    tab("建筑概览")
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
                    p.set_default_timeout(20000)
                    p.set_default_navigation_timeout(60000)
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
