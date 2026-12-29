from playwright.sync_api import sync_playwright
import pathlib, time
OUT = pathlib.Path('video/frames'); 
if OUT.exists():
    for f in OUT.iterdir(): f.unlink()
OUT.mkdir(parents=True, exist_ok=True)
URL='https://sumit884-byte.github.io/first-witness/'
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FPS=12
n=[0]

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=CH)
    pg=b.new_page(viewport={'width':1280,'height':800})

    def hold(seconds):
        """capture frames for `seconds` of wall time at FPS"""
        end=time.time()+seconds
        while time.time()<end:
            t0=time.time()
            pg.screenshot(path=str(OUT/f'f{n[0]:05d}.png'))
            n[0]+=1
            dt=1.0/FPS-(time.time()-t0)
            if dt>0: time.sleep(dt)

    def pick(text):
        pg.evaluate("""(t)=>[...document.querySelectorAll('.option')].find(x=>x.textContent.includes(t)).click()""", text)

    pg.goto(URL, wait_until='networkidle'); pg.wait_for_timeout(1200)
    hold(1.6)                                   # intro
    pg.evaluate("document.querySelector('#start').click()")
    hold(1.8)                                   # scene 1 appears

    plan=[('Call your brother',2.8),('Call 108',2.2),('Give him an aspirin',2.4),
          ('The nearest hospital',2.4),('Possible stroke. Last normal',2.0)]
    for text,pause in plan:
        hold(0.5)
        pick(text)
        hold(pause)                             # feedback + clock move
        pg.evaluate("document.querySelector('.feedback .next').click()")
        hold(0.6)

    hold(1.6)                                   # verdict
    for _ in range(18):                         # scroll the ledger
        pg.mouse.wheel(0,110); hold(0.18)
    hold(1.2)
    pg.evaluate("window.scrollTo({top:0}); document.querySelectorAll('.tab')[2].click()")
    hold(2.2)                                   # the card
    for _ in range(10):
        pg.mouse.wheel(0,140); hold(0.2)
    hold(1.4)
    b.close()
print('frames:', n[0], '=', round(n[0]/FPS,1), 's')
