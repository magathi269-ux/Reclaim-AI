from threading import Thread
from unittest.mock import patch
from playwright.sync_api import sync_playwright
import server

server.KEY = "mock"
http = server.ThreadingHTTPServer(("127.0.0.1", 8000), server.App)
Thread(target=http.serve_forever, daemon=True).start()
with patch.object(server, "urlopen") as provider, sync_playwright() as pw:
    provider.return_value.__enter__.return_value.read.return_value = b'{"output":[{"type":"message","content":[{"type":"output_text","text":"{\\"route\\":\\"alteration\\"}"}]}]}'
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    p = browser.new_page(viewport={"width":375,"height":800})
    p.set_default_timeout(4000)
    p.on("pageerror", lambda e: print(e))
    p.goto("http://127.0.0.1:8000")
    p.fill("#story","fake profile")
    p.click("#suggest")
    assert p.input_value("#issue") == "Fake profile" and not provider.called
    p.fill("#story","someone modified my photo")
    p.check("#consent")
    p.click("#suggest")
    p.wait_for_selector("text=AI suggestion")
    assert p.input_value("#issue") == "Manipulated image"
    p.fill("#story","blackmail")
    p.check("#consent")
    p.click("#suggest")
    assert provider.call_count == 1 and p.locator("text=Take It Down").count()
    p.click("#clear")
    assert not p.input_value("#story")
    p.click("text=Compare")
    p.click("#demo")
    assert "1.75%" in p.inner_text("#result")
    browser.close()
http.shutdown()
print("Passed")
