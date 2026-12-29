from threading import Thread
from unittest.mock import patch
from playwright.sync_api import sync_playwright
import server

server.KEY = "mock"
http = server.ThreadingHTTPServer(("127.0.0.1", 0), server.App)
Thread(target=http.serve_forever, daemon=True).start()
with patch.object(server, "urlopen") as provider, sync_playwright() as pw:
    provider.return_value.__enter__.return_value.read.return_value = b'{"output":[{"type":"message","content":[{"type":"output_text","text":"{\\"route\\":\\"alteration\\"}"}]}]}'
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    p = browser.new_page(viewport={"width":375,"height":800})
    p.set_default_timeout(10000)
    p.on("pageerror", lambda e: print(e))
    p.on("console", lambda msg: print(msg.text[:300]) if msg.type=="error" else None)
    url = f"http://127.0.0.1:{http.server_port}/"
    p.goto(url)
    p.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    p.screenshot(path="/tmp/mobile.png")
    p.click('a[href="#assistant"]:visible')
    p.fill("#story","fake profile")
    p.click("#suggest")
    assert "Impersonation" in p.inner_text("#answer") and not provider.called
    p.fill("#story","someone modified my photo")
    p.check("#consent")
    p.click("#suggest")
    p.wait_for_selector("#action")
    assert "Edited image" in p.inner_text("#answer")
    p.fill("#story","blackmail")
    p.check("#consent")
    p.click("#suggest")
    p.click("#action")
    assert provider.call_count == 1 and p.locator("text=Take It Down").count()
    p.check("#steps input:first-of-type >> nth=0")
    p.click("#save")
    p.click("#allcases")
    p.reload()
    assert '1/3' in p.inner_text('#list')
    p.goto(url+'#scan')
    p.click("#demo")
    assert "1.75%" in p.inner_text("#result")
    p.goto(url+'#protect')
    p.set_input_files('#f0','public/192.png')
    p.wait_for_selector('#export')
    box=p.locator('#c0').bounding_box()
    p.mouse.move(box['x']+10,box['y']+10)
    p.mouse.down()
    p.mouse.move(box['x']+100,box['y']+100)
    p.mouse.up()
    assert p.evaluate("document.querySelector('#c0').getContext('2d').getImageData(40,40,1,1).data[0]")==18
    with p.expect_download() as download:
        p.click('#export')
    assert download.value.path().stat().st_size>0
    p.goto(url+'#help')
    assert p.locator('a[href="tel:1098"]').count()
    p.click('#getPlan')
    assert p.input_value('#issue')=='3'
    p.goto(url+'#scan')
    p.set_input_files('#f0','public/192.png')
    p.click('summary')
    if server.Path("public/screen.onnx").exists():
        p.click('#infer')
        p.wait_for_selector("#infer:enabled",timeout=120000)
        print(p.inner_text('#score'))
        assert '/1' in p.inner_text('#score')
    p.set_input_files('#f1','public/512.png')
    p.click('#match')
    p.wait_for_selector('#found canvas')
    p.goto(url+'#home')
    p.screenshot(path='/tmp/newphone.png',full_page=True)
    p.set_viewport_size({'width':1320,'height':950})
    p.mouse.move(5,5)
    p.screenshot(path='/tmp/newdesktop.png',full_page=True)
    p.set_viewport_size({'width':375,'height':800})
    p.context.set_offline(True)
    p.goto(url+'#assistant')
    p.reload()
    for i,phrase in [('1','போலி கணக்கு'),('2','नकली खाता')]:
        p.select_option('#lang',i)
        p.fill('#story',phrase)
        p.click('#suggest')
        p.click('#action')
        assert p.input_value('#issue')=='1'
        p.goto(url+'#assistant')
    p.click("#exit")
    p.wait_for_url("about:blank")
    browser.close()
http.shutdown()
print("Passed")
