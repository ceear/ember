import os, subprocess, tempfile, time
from playwright.sync_api import sync_playwright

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
                q("[name=Appearance]").select_option("1")
                q("#ember.dark").wait_for()
                p.wait_for_function('!document.querySelector("form").inert')
                assert q("dialog[open]").count() == 1
                assert q(".bottom").count() == 0
                q("[name=Language]").select_option("1")
                q(".end").click()
                p.reload()
                q("#ember.dark").wait_for()
                q(".add").click()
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
                q(".cell").filter(has_text="Custom").click()
                q(".picker .switcher button").last.click()
                q('[name="Icon URL"]').fill("https://cdn.jsdelivr.net/icon.svg")
                q(".action").click()
                q('main img[src="https://cdn.jsdelivr.net/icon.svg"]').wait_for()
                q(".edit").click()
                q(".collection").click()
                assert q(".switcher button").count() == 2
                q(".end").click()
                print("Editor OK", port)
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
