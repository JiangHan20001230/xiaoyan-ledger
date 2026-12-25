#!/usr/bin/env python3
"""Make the showcase cover image from the real mobile screenshots."""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont


ROOT = Path(__file__).resolve().parents[1]
SHOTS = ROOT / "screenshots"
W, H = 1800, 1400
FOREST = (38, 72, 59)
MUTED = (116, 125, 115)
CORAL = (206, 105, 83)


def font(path: str, size: int, index: int = 0) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size=size, index=index)


def background() -> Image.Image:
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    u = x / (W - 1)
    v = y / (H - 1)
    c1 = np.array([246, 240, 229], dtype=np.float32)
    c2 = np.array([237, 229, 216], dtype=np.float32)
    c3 = np.array([226, 235, 227], dtype=np.float32)
    mix = u * 0.55 + v * 0.45
    rgb = c1 + (c2 - c1) * mix[..., None]
    green = np.clip((u * 0.8 + v * 0.7 - 0.8), 0, 1)[..., None] * (c3 - c2)
    rgb = rgb + green
    base = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), "RGB").convert("RGBA")

    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse((70, 120, 550, 600), fill=(242, 204, 140, 110))
    d.ellipse((1380, 90, 1720, 430), fill=(225, 150, 124, 86))
    d.ellipse((1130, 1040, 1600, 1510), fill=(152, 185, 163, 90))
    blur = layer.filter(ImageFilter.GaussianBlur(95))
    base.alpha_composite(blur)

    # faint dotted paper pattern
    dots = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dots)
    for yy in range(58, H, 34):
        for xx in range(58 + (17 if (yy // 34) % 2 else 0), W, 34):
            dd.ellipse((xx, yy, xx + 2, yy + 2), fill=(47, 89, 73, 12))
    base.alpha_composite(dots)
    return base


def rounded_phone(shot: Image.Image, width: int, height: int) -> Image.Image:
    shot = shot.convert("RGB").resize((width, height), Image.Resampling.LANCZOS)
    mask = Image.new("L", (width, height), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle((0, 0, width - 1, height - 1), radius=38, fill=255)
    phone = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    phone.paste(shot, (0, 0), mask)

    # subtle inner stroke
    border = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    bd = ImageDraw.Draw(border)
    bd.rounded_rectangle((1, 1, width - 2, height - 2), radius=38, outline=(255, 255, 255, 170), width=2)
    phone.alpha_composite(border)
    return phone


def place_phone(canvas: Image.Image, shot: Image.Image, x: int, y: int, width: int, height: int) -> None:
    phone = rounded_phone(shot, width, height)
    shadow = Image.new("RGBA", (width + 90, height + 100), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle((45, 42, 45 + width, 46 + height), radius=40, fill=(30, 49, 39, 95))
    shadow = shadow.filter(ImageFilter.GaussianBlur(32))
    canvas.alpha_composite(shadow, (x - 45, y - 22))
    # thin warm cream mount, then phone
    frame = Image.new("RGBA", (width + 16, height + 16), (0, 0, 0, 0))
    fd = ImageDraw.Draw(frame)
    fd.rounded_rectangle((0, 0, width + 15, height + 15), radius=45, fill=(255, 252, 244, 255))
    canvas.alpha_composite(frame, (x - 8, y - 8))
    canvas.alpha_composite(phone, (x, y))


def main() -> None:
    canvas = background()
    d = ImageDraw.Draw(canvas)

    songti = "/System/Library/Fonts/Supplemental/Songti.ttc"
    hiragino = "/System/Library/Fonts/Hiragino Sans GB.ttc"
    title_font = font(songti, 118, 0)
    eyebrow_font = font("/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf", 24)
    sub_font = font(songti, 34, 1)
    label_font = font(hiragino, 25, 0)

    # top title block
    eyebrow = "XIAOYAN LEDGER  /  2026"
    tw = d.textlength(eyebrow, font=eyebrow_font)
    d.text(((W - tw) / 2, 87), eyebrow, font=eyebrow_font, fill=(101, 119, 103))

    title = "小盐账本"
    title_box = d.textbbox((0, 0), title, font=title_font)
    title_w = title_box[2] - title_box[0]
    title_x = (W - title_w) / 2 - title_box[0]
    title_y = 137
    # warm highlighter loop under the last two characters
    d.rounded_rectangle(
        (W / 2 + 55, title_y + 132, W / 2 + 308, title_y + 166),
        radius=17,
        fill=(242, 204, 140, 155),
    )
    d.text((title_x, title_y), title, font=title_font, fill=FOREST)

    sub = "把每一笔小日子，认真记下来。"
    sw = d.textlength(sub, font=sub_font)
    d.text(((W - sw) / 2, 279), sub, font=sub_font, fill=(80, 101, 89))

    # three screens
    pw, ph = 360, 779
    gap = 54
    total = pw * 3 + gap * 2
    x0 = (W - total) // 2
    y0 = 382
    shots = ["home.png", "insights.png", "add-sheet.png"]
    labels = ["首页 · 一眼看清", "统计 · 看懂花销", "记一笔 · 三秒搞定"]
    for i, (name, label) in enumerate(zip(shots, labels)):
        x = x0 + i * (pw + gap)
        shot = Image.open(SHOTS / name)
        place_phone(canvas, shot, x, y0, pw, ph)
        ly = y0 + ph + 28
        lw = d.textlength(label, font=label_font)
        d.rounded_rectangle((x + pw / 2 - lw / 2 - 17, ly - 5, x + pw / 2 + lw / 2 + 17, ly + 36), radius=20, fill=(255, 252, 244, 195))
        d.text((x + pw / 2 - lw / 2, ly), label, font=label_font, fill=(75, 96, 84))

    out = SHOTS / "cover.png"
    canvas.convert("RGB").save(out, optimize=True)
    print("wrote", out)


if __name__ == "__main__":
    main()
