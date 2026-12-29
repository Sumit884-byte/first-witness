"""Drive the live site and capture it as a 12 fps frame sequence, with named segments."""
from playwright.sync_api import sync_playwright
import pathlib, time, json
OUT = pathlib.Path('video/frames')
if OUT.exists():
    for f in OUT.iterdir(): f.unlink()
OUT.mkdir(parents=True, exist_ok=True)
URL='https://sumit884-byte.github.io/first-witness/'
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FPS=12
n=[0]; marks={}

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=CH)
    pg=b.new_page(viewport={'width':1280,'height':800})

    def hold(seconds):
        end=time.time()+seconds
        while time.time()<end:
            t0=time.time()
            pg.screenshot(path=str(OUT/f'f{n[0]:05d}.png')); n[0]+=1
            dt=1.0/FPS-(time.time()-t0)
            if dt>0: time.sleep(dt)

    def mark(name): marks[name]=n[0]
    def pick(text): pg.evaluate("""(t)=>[...document.querySelectorAll('.option')].find(x=>x.textContent.includes(t)).click()""", text)
    def nxt():  pg.evaluate("document.querySelector('.feedback .next').click()")
    def restart():
        pg.goto(URL, wait_until='networkidle'); pg.wait_for_timeout(900)
        pg.evaluate("document.querySelector('#start').click()")

    # --- 1. the opening scene
    mark('intro')
    pg.goto(URL, wait_until='networkidle'); pg.wait_for_timeout(1000)
    hold(2.4)
    for _ in range(4): pg.mouse.wheel(0,120); hold(0.22)
    hold(1.0)

    # --- 2. the first decision, deliberated then wrong
    mark('decide')
    pg.evaluate("window.scrollTo({top:0}); document.querySelector('#start').click()")
    hold(3.2)
    pick('Call your brother'); hold(3.6); nxt(); hold(0.6)

    # --- 3. the right call, with its evidence
    mark('ambulance')
    pick('Call 108'); hold(3.4); nxt(); hold(0.6)
    pick('Write down the exact time'); hold(3.2); nxt(); hold(0.6)

    # --- 4. destination + handover
    mark('destination')
    pick('The nearest hospital'); hold(3.2); nxt(); hold(0.6)
    pick('Possible stroke. Last normal'); hold(2.6); nxt(); hold(0.8)

    # --- 5. the ledger
    mark('ledger')
    hold(1.8)
    for _ in range(20): pg.mouse.wheel(0,110); hold(0.2)
    hold(1.4)

    # --- 6. the evidence tab
    mark('evidence')
    pg.evaluate("window.scrollTo({top:0}); document.querySelectorAll('.tab')[1].click()"); hold(2.6)
    for _ in range(16): pg.mouse.wheel(0,120); hold(0.2)
    hold(1.2)

    # --- 7. the card
    mark('card')
    pg.evaluate("window.scrollTo({top:0}); document.querySelectorAll('.tab')[2].click()"); hold(2.6)
    for _ in range(14): pg.mouse.wheel(0,130); hold(0.2)
    hold(1.6)
    mark('end')
    b.close()

json.dump(marks, open('video/marks.json','w'), indent=1)
print('frames:', n[0], '=', round(n[0]/FPS,1), 's')
print(json.dumps(marks))
