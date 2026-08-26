# -*- coding: utf-8 -*-
"""
Regenerates the raster app icons from the same geometry as public/favicon.svg.

The SVG is the logo; browsers that take it need nothing else. These exist for
the places that still insist on a bitmap: the web manifest, Apple's touch icon
and the legacy .ico.

    pip install Pillow
    python scripts/make-icons.py

Everything is drawn at 8x and downscaled, which is what keeps the mortarboard's
diagonals clean at 32px.
"""
import math
import os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(__file__), "..", "public")

# The brand gradient, verbatim from --gradient-hero in src/styles.css.
STOPS = [(0.00, (0x0F, 0x1A, 0x45)), (0.55, (0x16, 0x23, 0x5B)), (1.00, (0x1E, 0x6F, 0x45))]
INK = (0xF4, 0xF7, 0xFB)
SS = 8  # supersample factor


def gradient(size):
    """135deg linear gradient, so the ramp runs corner to corner."""
    img = Image.new("RGB", (size, size))
    px = img.load()
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * (size - 1))
            for i in range(len(STOPS) - 1):
                a, ca = STOPS[i]
                b, cb = STOPS[i + 1]
                if a <= t <= b:
                    k = 0 if b == a else (t - a) / (b - a)
                    px[x, y] = tuple(round(ca[j] + (cb[j] - ca[j]) * k) for j in range(3))
                    break
    return img


def cap_points(size):
    """Lucide's graduation-cap, mapped from its 24-unit box onto the canvas."""
    s = size / 64.0

    def p(x, y):
        # translate(32 33) scale(1.85) translate(-12 -12) from the SVG.
        return ((32 + 1.85 * (x - 12)) * s, (33 + 1.85 * (y - 12)) * s)

    board = [p(12, 5.18), p(21.42, 10.0), p(12, 14.99), p(2.6, 10.0)]
    tassel = [p(22, 10), p(22, 16)]
    # M6 12.5 V16 a6 3 0 0 0 12 0 V12.5 — two uprights joined by a half ellipse.
    body_left = [p(6, 12.5), p(6, 16)]
    body_right = [p(18, 12.5), p(18, 16)]
    arc_box = [p(6, 13), p(18, 19)]
    return board, tassel, body_left, body_right, arc_box


def build(size):
    big = size * SS
    icon = gradient(big).convert("RGBA")

    # Rounded corners: rx 14 of 64.
    mask = Image.new("L", (big, big), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, big - 1, big - 1], radius=14 * big / 64, fill=255)
    icon.putalpha(mask)

    d = ImageDraw.Draw(icon)
    w = max(1, round(2 * 1.85 * big / 64))  # stroke-width 2, scaled with the cap
    board, tassel, body_left, body_right, arc_box = cap_points(big)

    d.line(board + [board[0], board[1]], fill=INK, width=w, joint="curve")
    d.line(tassel, fill=INK, width=w)
    d.line(body_left, fill=INK, width=w)
    d.line(body_right, fill=INK, width=w)
    d.arc([arc_box[0][0], arc_box[0][1], arc_box[1][0], arc_box[1][1]], 0, 180, fill=INK, width=w)

    # ImageDraw butts its line ends square and leaves a notch where a polyline
    # closes, so every corner and terminus gets a disc the width of the stroke —
    # which is what stroke-linecap and stroke-linejoin "round" do in the SVG.
    r = w / 2
    for pt in board + tassel + body_left + body_right:
        d.ellipse([pt[0] - r, pt[1] - r, pt[0] + r, pt[1] + r], fill=INK)

    return icon.resize((size, size), Image.LANCZOS)


def main():
    for size, name in [(512, "icon-512.png"), (192, "icon-192.png"), (180, "apple-touch-icon.png")]:
        path = os.path.join(OUT, name)
        build(size).save(path, "PNG", optimize=True)
        print("wrote", name, os.path.getsize(path), "bytes")

    ico = os.path.join(OUT, "favicon.ico")
    build(64).save(ico, "ICO", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    print("wrote favicon.ico", os.path.getsize(ico), "bytes")


if __name__ == "__main__":
    main()
