import os, subprocess, tempfile, time
from playwright.sync_api import expect, sync_playwright

with tempfile.TemporaryDirectory() as work:
    app = subprocess.Popen(
        [os.environ["EMBER_BINARY"]],
        cwd=work,
        env={
            **os.environ,
            "EMBER_ADDR": "127.0.0.1:18457",
            "EMBER_PASSWORD": "temporary-test-pass",
        },
    )
    demo = subprocess.Popen(
        ["python", "-m", "http.server", "18458", "--bind", "127.0.0.1"],
        cwd=os.environ["EMBER_DEMO"],
        stderr=subprocess.DEVNULL,
    )
    try:
        with sync_playwright() as w:
            b = w.chromium.launch(
                executable_path="/usr/bin/chromium", args=["--no-sandbox"]
            )
            p = b.new_page()
            p.on("pageerror", lambda e: print("error", e))
            p.set_default_timeout(2500)
            errors = []
            p.on("dialog", lambda d: (errors.append(d.message), d.dismiss()))
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.route(
                "https://cdn.jsdelivr.net/**",
                lambda r: r.fulfill(
                    content_type="image/svg+xml",
                    body='<svg xmlns="http://www.w3.org/2000/svg"/>',
                ),
            )
            q = p.locator
            p.goto("http://127.0.0.1:18457/")
            q(".login").click()
            q("[name=Password]").fill("temporary-test-pass")
            q(".action").click()
            q(".settings").wait_for()
            q(".add").wait_for()
            for port in [18457, 18458]:
                p.goto("http://127.0.0.1:" + str(port) + "/")
                q(".add").wait_for()
                q(".settings").click()
                assert not q(".rename,.newview").count()
                expect(q(".generalTab")).to_have_attribute("aria-current", "page")
                p.route("https://api.github.com/repos/ceear/ember/releases/latest",
                        lambda r: r.fulfill(json={"tag_name":"v0.2.0"}, headers={"Access-Control-Allow-Origin":"*"}))
                q(".updatesTab").click()
                q(".checkUpdates").click()
                expect(q(".latest")).to_have_text("v0.2.0")
                if port == 18458:
                    expect(q(".updateStatus")).to_have_text("Update available")
                q(".generalTab").click()
                q("[name=Startup]").select_option("auto")
                p.reload()
                expect(q("nav .active")).to_have_text("Auto · Hosts")
                q(".settings").click()
                q("[name=Startup]").select_option("")
                q(".end").click()
                q("nav button").first.click()
                q(".settings").click()
                q(".appearanceTab").click()
                q('[data-pref=Dark][value="1"]').click()
                q("#ember.dark").wait_for()
                q("form:not([inert])").wait_for()
                assert q("dialog[open]").count() == 1
                assert q(".bottom").count() == 0
                q(".generalTab").click()
                q("[name=Language]").select_option("de")
                q(".end").click()
                p.set_viewport_size(dict(width=375, height=800))
                q(".settings").click()
                expect(q(".settingsBody")).to_be_hidden()
                q(".manageHosts").click()
                q(".addHost").click()
                q(".addSocket").click()
                expect(q('[name="Endpoint URL"]')).to_have_count(0)
                q(".mobileBack").click()
                expect(q(".addApi")).to_be_visible()
                q(".mobileBack").click()
                q(".mobileBack").click()
                expect(q(".generalTab")).to_be_visible()
                p.set_viewport_size(dict(width=1280, height=800))
                q(".end").click()
                p.reload()
                q("#ember.dark").wait_for()
                q(".add").press("ArrowDown")
                q(".newservice").press("ArrowDown")
                expect(q(".newview")).to_be_focused()
                q(".newview").press("Escape")
                expect(q(".add")).to_be_focused()
                q(".add").click()
                q(".newview").click()
                q("[name=Group]").wait_for()
                q(".end").click()
                q(".add").click()
                q(".newservice").click()
                q("[name=Name]").fill("Custom")
                q("[name=URL]").fill("https://example.org")
                q('[name="Search icons"]').fill("mdi:home")
                choice = q('[data-icon="mdi/home-assistant"]')
                choice.wait_for()
                before = q(".icons button").all_text_contents()
                choice.click()
                assert before == q(".icons button").all_text_contents()
                assert choice.get_attribute("aria-pressed") == "true"
                q(".action").click()
                q(".inbox button").last.drag_to(q("section").first)
                q("section a").filter(has_text="Custom").wait_for()
                q(".edit").click()
                q(".editservices").click()
                q(".cell").filter(has_text="Custom").click()
                q('[name="View URL"]').fill("http://192.0.2.20:8080")
                q(".picker .switcher button").last.click()
                q('[name="Icon URL"]').fill("https://cdn.jsdelivr.net/icon.svg")
                q(".action").click()
                q('main img[src="https://cdn.jsdelivr.net/icon.svg"]').wait_for()
                first = q("main section").first
                first.locator("h3 button").click()
                count = q('[name="Grid slots"]')
                size = int(count.input_value())
                count.fill("0")
                q(".bottom .action").click()
                q(".notice .action").click()
                q(".notice").wait_for(state="detached")
                count.fill(str(size + 2))
                q(".bottom .action").click()
                target = first.locator(f'[data-pos="{size+1}"]')
                target.click()
                q('[name="Search services"]').fill("Custom")
                q(".slotChoices button").click()
                expect(target).to_contain_text("192.0.2.20")
                if port == 18458:
                    occupied = first.locator('[data-pos="0"]')
                    target.drag_to(occupied)
                    expect(occupied).to_contain_text("192.0.2.20")
                    expect(target).to_contain_text("Proxmox")
                    occupied.drag_to(target)
                    expect(occupied).to_contain_text("Proxmox")
                q(".edit").click()
                p.reload()
                expect(target).to_have_attribute("href", "http://192.0.2.20:8080")
                q("nav button").nth(1).click()
                q(".edit").click()
                q(".editservices").click()
                first.locator(".freeSlot").last.click()
                q('[name="Search services"]').fill("Custom")
                q(".slotChoices button").click()
                q(".edit").click()
                expect(q("main a").filter(has_text="Custom")).to_have_attribute("href", "https://example.org")
                q("nav button").first.click()
                expect(target).to_have_attribute("href", "http://192.0.2.20:8080")
                q(".collection").click()
                assert q(".switcher button").count() == 2
                q(".end").click()

                def columns(count):
                    expect(q("main")).to_have_css("--cols", str(count))
                    assert (
                        q("main").evaluate(
                            "el=>getComputedStyle(el).gridTemplateColumns.split(' ').length"
                        )
                        == count
                    )

                def set_layout(name, value):
                    q(f'[name="{name}"]').select_option(str(value))
                    q("form:not([inert])").wait_for()

                links = q("main a").all_text_contents()
                q(".edit").click()
                q(".rename").click()
                assert not q(".bottom").count()
                set_layout("Columns", 8)
                columns(8)
                set_layout("Columns", 2)
                for key in ["ColumnGap", "GroupGap"]:
                    q(f'[name="{key}"]').press("ArrowRight")
                    q("form:not([inert])").wait_for()
                columns(2)
                set_layout("Mobile", 1)
                set_layout("Height", 3)
                set_layout("Full", 1)
                set_layout("Left", 1)
                q(".layoutSide summary").click()
                set_layout("span0", 1)
                assert (
                    q("section").first.bounding_box()["width"]
                    == q("main").bounding_box()["width"]
                )
                assert q("main a").first.bounding_box()["height"] >= 66
                q(".end").click()
                p.reload()
                columns(2)
                assert q("main a").all_text_contents() == links
                expect(q("main")).to_have_css("column-gap", "17px")
                expect(q("main")).to_have_css("row-gap", "34px")
                q("nav button").nth(2).click()
                q(".edit").click()
                q(".rename").click()
                set_layout("Columns", 3)
                columns(3)
                q(".end").click()
                q("nav button").nth(1).click()
                columns(4)
                q("nav button").first.click()
                columns(2)
                p.set_viewport_size(dict(width=375, height=800))
                columns(1)
                assert p.evaluate("document.body.scrollWidth") == 375
                p.set_viewport_size(dict(width=1280, height=800))
                columns(2)
                q(".edit").click()
                q(".rename").click()
                q(".resetGrid").click()
                columns(4)
                q(".end").click()
                assert q("main a").all_text_contents() == links
                q(".settings").click()
                q(".manageHosts").click()
                q(".addHost").click()
                q(".addApi").click()
                endpoint = q('[name="Endpoint URL"]')
                expect(endpoint).to_have_value("http://socket-proxy:2375")
                if port == 18457:
                    assert not q("input[type=file]").first.is_visible()
                    endpoint.fill("https://docker.example.org:2376")
                    q(".credentials summary").click()
                    expect(q("input[type=file]")).to_have_count(3)
                    q(".bottom button").first.click()
                    q(".addHost").click()
                    q(".addArcane").click()
                    q('[name="Manager URL"]').fill("https://arcane.example.org")
                    q("[name=APIKey]").fill("sample-key")
                    q("[name=Minutes]").select_option("0")
                    q(".bottom .action").click()
                    manager = q(".hostCard").filter(has_text="arcane.example.org")
                    manager.locator(".changeHost").click()
                    expect(q("[name=APIKey]")).to_have_value("")
                    q(".removeHost").click()
                    q(".notice .action").click()
                    expect(q(".hostCard")).to_have_count(0)
                    q(".end").click()
                else:
                    assert not q("input[type=file]").count()
                    q("[name=Name]").fill("Node")
                    endpoint.fill("http://node.example.org:2375")
                    q('[name="Service address"]').fill("node.example.org")
                    q("[name=Minutes]").select_option("0")
                    q(".testHost").click()
                    expect(q(".hostNote")).to_contain_text("erfolgreich")
                    q(".bottom .action").click()
                    card = q(".hostCard").filter(has_text="node.example.org")
                    card.locator(".runScan").click()
                    card.locator(".ok").wait_for()
                    card.locator(".changeHost").click()
                    expect(q("[name=Minutes]")).to_have_value("0")
                    q("[name=Minutes]").select_option("15")
                    q(".bottom .action").click()
                    expect(card).to_contain_text("15 min")
                    card.locator(".changeHost").click()
                    q(".removeHost").click()
                    q(".notice .action").click()
                    expect(q(".hostCard")).to_have_count(2)
                    q(".addHost").click()
                    q(".addArcane").click()
                    assert not q("[name=APIKey]").count()
                    q(".testHost").click()
                    q("[data-agent]").first.fill("lan.example.org")
                    q(".bottom .action").click()
                    manager = q(".hostCard").filter(has_text="arcane.example.org")
                    manager.locator(".runScan").click()
                    expect(manager).to_contain_text("lan.example.org")
                    expect(manager).to_contain_text("Cedar")
                    manager.locator(".changeHost").click()
                    expect(q("[data-agent]").first).to_have_value("lan.example.org")
                    q(".removeHost").click()
                    q(".notice .action").click()
                    expect(q(".hostCard")).to_have_count(2)
                    q(".end").click()
                print("Editor and layout OK", port)
            q("nav button").nth(1).click()
            q(".inbox button").filter(has_text="Paperless").drag_to(
                q(".targets button").last
            )
            q(".notice .cancel").click()
            q(".inbox button").filter(has_text="Paperless").click()
            q(".targets button").last.click()
            q(".notice .action").click()
            q(".inbox button").filter(has_text="Paperless").wait_for(state="hidden")
            for width in [1024, 640, 375, 320]:
                p.set_viewport_size(dict(width=width, height=820))
                q(".edit").click()
                rect = q(".dropdown").bounding_box()
                assert rect["x"] >= 0 and rect["x"] + rect["width"] <= width
                q(".logo svg").click()
                assert not q(".dropdown").count()
                assert p.evaluate("document.body.scrollWidth") <= width
                assert (
                    len(set(q(".tool").evaluate_all("els=>els.map(e=>e.offsetWidth)")))
                    == 1
                )
            assert not errors, errors
            print("Ignore, layout and dialogs OK")
    finally:
        app.terminate()
        demo.terminate()
