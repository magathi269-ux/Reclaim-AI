"""Create a portable offline companion without API or model dependencies."""
import base64
import json
from pathlib import Path
import sys

root = Path(__file__).parent
assets = root / 'public'
def inline(name, mime):
    return f'data:{mime};base64,' + base64.b64encode((assets / name).read_bytes()).decode()

html = (root / 'index.html').read_text()
html = html.replace('<link rel="manifest" href="/manifest.webmanifest" />', '')
style = (assets / 'style.css').read_text().replace('inter.woff2', inline('inter.woff2','font/woff2')).replace('shield.png',inline('shield.png','image/png'))
html = html.replace('<link rel="stylesheet" href="/style.css" />','<style>'+style+'</style>')
for name in ['icons','exifr','tools','app']:
    code = (assets / (name+'.js')).read_text()
    if name=='tools':
        code='function haltScan(){}\nfunction photoTools(){}\n'+code[code.index('function matchTool()'):]
        code=code.replace('new Worker("/match.js")','new Worker(URL.createObjectURL(new Blob(['+json.dumps((assets/'match.js').read_text())+'], {type:"text/javascript"})))')
    if name=='app':
        code=code[:code.rindex('\nrender();')]+'\nrender();'
        code=code.replace('Reclaim <span>AI</span>','Reclaim <span>Lite</span>')
        code=code.replace('settings,\n    help,','()=>{settings();main.querySelectorAll("p,h3").forEach(el=>el.remove());main.querySelector("h2").textContent=titles()[6]},\n    help,')
    html=html.replace(f'<script src="/{name}.js"></script>','<script>'+code.replace('</script','<\\/script')+'</script>')
html=html.replace('/logo.svg',inline('logo.svg','image/svg+xml'))
html+='\n<!--\n'+(root/'LICENSES.txt').read_text().replace('--','–')+'\n-->'
Path(sys.argv[1]).write_text(html)
