from PIL import Image, ImageDraw, ImageFont

FONT_PATH = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
GOLD = (212, 175, 55)
RED = (180, 24, 47)
BG = (10, 10, 12)
CREAM = (242, 237, 228)

OUT = "../public/icons"

def draw_logo(size, radius_ratio, padding_ratio, border=False):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    radius = int(size * radius_ratio)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=BG + (255,))
    if border:
        d.rounded_rectangle([2, 2, size - 3, size - 3], radius=radius, outline=GOLD + (255,), width=max(2, size // 90))

    # Text: "AIN" in cream, "1" in red, centered
    font_size = int(size * (1 - padding_ratio * 2) * 0.42)
    font = ImageFont.truetype(FONT_PATH, font_size)
    text1, text2 = "AIN", "1"
    w1 = d.textlength(text1, font=font)
    w2 = d.textlength(text2, font=font)
    total_w = w1 + w2
    start_x = (size - total_w) / 2
    bbox = font.getbbox("AIN1")
    text_h = bbox[3] - bbox[1]
    y = (size - text_h) / 2 - bbox[1]
    d.text((start_x, y), text1, font=font, fill=CREAM + (255,))
    d.text((start_x + w1, y), text2, font=font, fill=RED + (255,))
    return img

# Standard icons (rounded square, with subtle border), safe padding
for size in [72, 96, 128, 144, 152, 180, 192, 384, 512]:
    img = draw_logo(size, radius_ratio=0.22, padding_ratio=0.12, border=(size >= 128))
    img.save(f"{OUT}/icon-{size}.png")

# Apple touch icon - solid bg, no transparency, no border (iOS adds its own mask)
apple = draw_logo(180, radius_ratio=0.0, padding_ratio=0.14, border=False)
apple_flat = Image.new("RGB", (180, 180), BG)
apple_flat.paste(apple, (0, 0), apple)
apple_flat.save(f"{OUT}/apple-touch-icon.png")

# Maskable icons - full bleed background, logo kept inside the ~80% safe zone
def draw_maskable(size):
    img = Image.new("RGBA", (size, size), BG + (255,))
    d = ImageDraw.Draw(img)
    font_size = int(size * 0.30)
    font = ImageFont.truetype(FONT_PATH, font_size)
    text1, text2 = "AIN", "1"
    w1 = d.textlength(text1, font=font)
    w2 = d.textlength(text2, font=font)
    total_w = w1 + w2
    start_x = (size - total_w) / 2
    bbox = font.getbbox("AIN1")
    text_h = bbox[3] - bbox[1]
    y = (size - text_h) / 2 - bbox[1]
    d.text((start_x, y), text1, font=font, fill=CREAM + (255,))
    d.text((start_x + w1, y), text2, font=font, fill=RED + (255,))
    return img

for size in [192, 512]:
    draw_maskable(size).save(f"{OUT}/icon-maskable-{size}.png")

# Favicon PNG (32x32) for browsers that don't like SVG favicons
draw_logo(32, radius_ratio=0.22, padding_ratio=0.1, border=False).save(f"{OUT}/favicon-32.png")
draw_logo(16, radius_ratio=0.22, padding_ratio=0.08, border=False).save(f"{OUT}/favicon-16.png")

print("done")
