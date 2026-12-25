#!/usr/bin/env python3
"""Generate the warm little icon set for 小盐账本.

Run with the bundled Python that includes Pillow:
  python3 scripts/make_icons.py
"""

from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont


ROOT = Path(__file__).resolve().parents[1]
ICONS = ROOT / "icons"
ICONS.mkdir(parents=True, exist_ok=True)

SIZE = 1024
BG_LEFT = (35, 66, 55)
BG_RIGHT = (69, 117, 96)
CREAM = (255, 248, 233)
CREAM_WARM = (247, 231, 201)
CORAL = (232, 128, 105)
GOLD = (244, 205, 139)


def hex_to_rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def gradient_background(size: int) -> Image.Image:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    mix = (0.55 * (x / (size - 1)) + 0.45 * (y / (size - 1)))[..., None]
    left = np.array(BG_LEFT, dtype=np.float32)
    right = np.array(BG_RIGHT, dtype=np.float32)
    rgb = left + (right - left) * mix

    # A soft gold light from the top right, like late afternoon on paper.
    glow_center = np.array([0.86 * size, 0.10 * size], dtype=np.float32)
    dist = np.sqrt((x - glow_center[0]) ** 2 + (y - glow_center[1]) ** 2)
    glow = np.clip(1.0 - dist / (size * 0.77), 0, 1)[..., None] ** 2
    rgb = rgb + glow * np.array([14, 19, 9], dtype=np.float32)

    # A small rose-coloured warmth in the lower left.
    warm_center = np.array([0.08 * size, 0.95 * size], dtype=np.float32)
    wd = np.sqrt((x - warm_center[0]) ** 2 + (y - warm_center[1]) ** 2)
    warm = np.clip(1.0 - wd / (size * 0.62), 0, 1)[..., None] ** 2
    rgb = rgb + warm * np.array([25, 7, 1], dtype=np.float32)

    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    return Image.fromarray(rgb, mode="RGB").convert("RGBA")


def soft_ellipse_layer(size: int) -> Image.Image:
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    # warm halo
    draw.ellipse((150, 162, 890, 904), fill=(242, 204, 140, 25))
    return layer.filter(ImageFilter.GaussianBlur(26))


def make_icon(size: int) -> Image.Image:
    scale = size / SIZE
    img = gradient_background(SIZE)
    if size != SIZE:
        img = img.resize((size, size), Image.Resampling.LANCZOS)

    halo = soft_ellipse_layer(SIZE)
    if size != SIZE:
        halo = halo.resize((size, size), Image.Resampling.LANCZOS)
    img.alpha_composite(halo)

    draw = ImageDraw.Draw(img)

    def s(value: float) -> float:
        return value * scale

    # The cream coin.
    cx, cy = s(512), s(526)
    radius = s(348)
    # shadow
    shadow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.ellipse(
        (cx - radius, cy - radius + s(22), cx + radius, cy + radius + s(22)),
        fill=(12, 29, 22, 100),
    )
    shadow = shadow.filter(ImageFilter.GaussianBlur(s(24)))
    img.alpha_composite(shadow)
    draw = ImageDraw.Draw(img)

    draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=CREAM_WARM)
    draw.ellipse(
        (cx - radius + s(22), cy - radius + s(22), cx + radius - s(22), cy + radius - s(22)),
        fill=CREAM,
    )
    draw.ellipse(
        (cx - radius + s(10), cy - radius + s(10), cx + radius - s(10), cy + radius - s(10)),
        outline=(219, 186, 128, 110),
        width=max(2, round(s(5))),
    )

    # The character 盐, set in Songti.
    font_path = "/System/Library/Fonts/Supplemental/Songti.ttc"
    try:
        font = ImageFont.truetype(font_path, round(s(430)), index=0)
    except OSError:
        font = ImageFont.truetype("/System/Library/Fonts/STHeiti Medium.ttc", round(s(380)))
    text = "盐"
    bbox = draw.textbbox((0, 0), text, font=font)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    x = cx - text_w / 2 - bbox[0]
    y = cy - text_h / 2 - bbox[1] - s(13)
    draw.text((x, y), text, font=font, fill=(42, 82, 67, 255))

    # A rose-coloured dot and a small gold sparkle at the top right.
    draw.ellipse((s(744), s(150), s(844), s(250)), fill=CORAL)
    draw.ellipse((s(768), s(174), s(820), s(226)), fill=(250, 199, 167))
    spark_points = [
        (s(198), s(194)),
        (s(217), s(251)),
        (s(274), s(270)),
        (s(217), s(289)),
        (s(198), s(346)),
        (s(179), s(289)),
        (s(122), s(270)),
        (s(179), s(251)),
    ]
    draw.polygon(spark_points, fill=GOLD)
    draw.ellipse((s(112), s(130), s(148), s(166)), fill=(247, 229, 193, 195))

    # A little hand-drawn dot ribbon in the lower right.
    for index, (px, py, rr, alpha) in enumerate(
        [(800, 766, 10, 150), (838, 810, 6, 120), (774, 812, 5, 115), (864, 750, 4, 130)]
    ):
        draw.ellipse((s(px), s(py), s(px + rr * 2), s(py + rr * 2)), fill=(247, 227, 187, alpha))

    return img.convert("RGB")


def main() -> None:
    for name, size in [
        ("icon-180.png", 180),
        ("icon-192.png", 192),
        ("icon-512.png", 512),
        ("icon-maskable-512.png", 512),
        ("icon-1024.png", 1024),
    ]:
        make_icon(size).save(ICONS / name, optimize=True)
        print(f"wrote icons/{name}")


if __name__ == "__main__":
    main()
