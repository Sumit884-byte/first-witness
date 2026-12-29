from PIL import Image, ImageDraw
import pathlib
SRC = sorted(pathlib.Path('video/frames').glob('f*.png'))
OUT = pathlib.Path('video/win'); OUT.mkdir(parents=True, exist_ok=True)
for f in OUT.iterdir(): f.unlink()

W, H = 1120, 700          # app viewport, scaled
BAR  = 42                 # browser chrome
R    = 18                 # corner radius
PAGE = (248, 250, 252)    # theme.BG, so corners blend into the slide

def window(img):
    app = img.convert('RGB').resize((W, H), Image.LANCZOS)
    canvas = Image.new('RGB', (W, H + BAR), (241, 243, 245))
    canvas.paste(app, (0, BAR))
    d = ImageDraw.Draw(canvas)
    for i, c in enumerate(((255,95,86),(255,189,46),(39,201,63))):
        x = 18 + i*20
        d.ellipse([x, BAR//2-6, x+12, BAR//2+6], fill=c)
    d.rounded_rectangle([W*0.26, 9, W*0.74, BAR-9], 9, fill=(255,255,255))
    d.text((W*0.285, BAR//2-6), "sumit884-byte.github.io/first-witness", fill=(130,140,152))
    # round the outer corners by painting the page colour outside a rounded mask
    mask = Image.new('L', canvas.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, canvas.size[0]-1, canvas.size[1]-1], R, fill=255)
    out = Image.new('RGB', canvas.size, PAGE)
    out.paste(canvas, (0, 0), mask)
    return out

for i, p in enumerate(SRC):
    window(Image.open(p)).save(OUT / f'w{i:05d}.jpg', quality=88)
print('prepared', len(SRC), 'window frames ->', OUT)
