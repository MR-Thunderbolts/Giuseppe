#!/usr/bin/env python3
"""Pre-key oil-painted ingredient & Giuseppe PNG assets into clean RGBA WebP files for Vercel."""
import math
import os
import random
from collections import deque
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(ROOT, "legacy", "assets-raw")
OUT_DIR = os.path.join(ROOT, "public", "assets")
os.makedirs(OUT_DIR, exist_ok=True)

INGREDIENTS = [
    "almendra", "arveja", "bambu", "cacao", "choclo", "durazno",
    "espinaca", "garbanzo", "girasol", "limon", "mostaza", "pina", "repollo",
]
EYE_LAYERS = ["giuseppe-frame", "giuseppe-iris", "giuseppe-ring"]


def is_bg(r: int, g: int, b: int) -> bool:
    return r > 228 and g > 228 and b > 228 and (max(r, g, b) - min(r, g, b)) < 26


def key_to_rgba(src_path: str, size: int, clear_center: bool = False) -> Image.Image:
    im = Image.open(src_path).convert("RGBA")
    im.thumbnail((size, size), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (255, 255, 255, 255))
    ox = (size - im.width) // 2
    oy = (size - im.height) // 2
    canvas.paste(im, (ox, oy), im)

    px = canvas.load()
    w, h = canvas.size
    visited = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def push(x: int, y: int) -> None:
        if 0 <= x < w and 0 <= y < h and not visited[y][x]:
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b):
                visited[y][x] = True
                q.append((x, y))

    for x in range(w):
        push(x, 0)
        push(x, h - 1)
    for y in range(h):
        push(0, y)
        push(w - 1, y)

    if clear_center:
        cx, cy = w // 2, h // 2
        for dy in range(-12, 13):
            for dx in range(-12, 13):
                push(cx + dx, cy + dy)

    while q:
        x, y = q.popleft()
        r, g, b, _ = px[x, y]
        px[x, y] = (r, g, b, 0)
        if x > 0:
            push(x - 1, y)
        if x < w - 1:
            push(x + 1, y)
        if y > 0:
            push(x, y - 1)
        if y < h - 1:
            push(x, y + 1)

    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            if visited[y][x - 1] or visited[y][x + 1] or visited[y - 1][x] or visited[y + 1][x]:
                lum = (r + g + b) / 3.0
                if lum > 202:
                    na = max(0, min(255, int(round((255.0 - lum) * 3.4))))
                    nr = max(0, int(r * 0.88))
                    ng = max(0, int(g * 0.88))
                    nb = max(0, int(b * 0.88))
                    px[x, y] = (nr, ng, nb, na)
    return canvas


def build_cherub_crest(frame_rgba: Image.Image) -> None:
    """Extract top winged cherub & golden acanthus scroll crown with feathered edges."""
    w_f, h_f = frame_rgba.size
    box = (int(w_f * 158 / 640), int(h_f * 70 / 640), int(w_f * 482 / 640), int(h_f * 212 / 640))
    crest = frame_rgba.crop(box).resize((420, 184), Image.Resampling.LANCZOS)
    w, h = crest.size
    px = crest.load()
    for y in range(h):
        v_fade = 1.0
        if y > h * 0.80:
            t = (y - h * 0.80) / (h * 0.20)
            v_fade = max(0.0, math.cos(min(1.0, t) * math.pi * 0.5))
        for x in range(w):
            h_fade = 1.0
            if x < w * 0.18:
                t = 1.0 - (x / (w * 0.18))
                h_fade = max(0.0, math.cos(t * math.pi * 0.5))
            elif x > w * 0.82:
                t = (x - w * 0.82) / (w * 0.18)
                h_fade = max(0.0, math.cos(t * math.pi * 0.5))
            r, g, b, a = px[x, y]
            px[x, y] = (r, g, b, int(round(a * h_fade * v_fade)))
    crest.save(os.path.join(OUT_DIR, "cherub-crest.webp"), "WEBP", quality=92, method=6)


def make_smooth_mask_glow(size: int, draw_fn, rgb: tuple[int, int, int], blur_r: float = 0.0) -> Image.Image:
    """Render an alpha mask first (zero dark-fringe bleeding!) then tint with warm pigment RGB."""
    mask = Image.new("L", (size, size), 0)
    draw_fn(ImageDraw.Draw(mask))
    if blur_r > 0:
        mask = mask.filter(ImageFilter.GaussianBlur(radius=blur_r))
    out = Image.new("RGBA", (size, size), rgb + (255,))
    out.putalpha(mask)
    return out


def build_pupil_texture() -> None:
    """240x240 painterly Renaissance iris collarette + deep velvet obsidian-umber pupil."""
    S = 240
    cx = cy = S / 2.0
    rng = random.Random(42)
    out = Image.new("RGBA", (S, S), (0, 0, 0, 0))

    # 1. Soft dark umber recess shadow around pupil edge
    shadow = make_smooth_mask_glow(
        S,
        lambda d: d.ellipse([cx - 66, cy - 66, cx + 66, cy + 66], fill=150),
        (16, 12, 9),
        blur_r=10.0,
    )
    out = Image.alpha_composite(out, shadow)

    # 2. Painterly tapered collarette strokes (no jagged PIL lines — smooth pixel polar shader!)
    # Pre-generate 72 organic angular filament offsets
    lobe_amps = [rng.uniform(0.76, 1.08) for _ in range(72)]
    col_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    px = col_layer.load()
    for y in range(S):
        for x in range(S):
            dx, dy = x - cx, y - cy
            r = math.hypot(dx, dy)
            if r < 34 or r > 112:
                continue
            ang = math.atan2(dy, dx)
            if ang < 0:
                ang += math.tau
            # Interpolate filament length smoothly
            f_idx = (ang / math.tau) * len(lobe_amps)
            i0 = int(f_idx) % len(lobe_amps)
            i1 = (i0 + 1) % len(lobe_amps)
            frac = f_idx - int(f_idx)
            lobe = lobe_amps[i0] * (1.0 - frac) + lobe_amps[i1] * frac

            # High-frequency bristle striations
            stripe = 0.5 + 0.5 * math.sin(ang * 36.0 + math.sin(r * 0.14) * 1.4)
            # Subtle 4-cardinal astrolabe shimmer
            cardinal = max(abs(math.cos(ang)), abs(math.sin(ang))) ** 24
            r_max = 88.0 * lobe + cardinal * 18.0
            if r > r_max:
                continue

            # Fade smoothly from r=45 outward to r_max
            edge_fade = max(0.0, 1.0 - max(0.0, r - 45.0) / max(1.0, r_max - 45.0))
            alpha = int(round((0.35 + 0.65 * stripe + 0.35 * cardinal) * (edge_fade ** 1.35) * 185))
            alpha = max(0, min(255, alpha))

            # Antique gold / burnt ochre impasto blend
            gold_mix = min(1.0, stripe * 0.78 + cardinal * 0.4)
            rr = int(138 + gold_mix * (242 - 138))
            gg = int(98 + gold_mix * (212 - 98))
            bb = int(32 + gold_mix * (128 - 32))
            px[x, y] = (rr, gg, bb, alpha)

    out = Image.alpha_composite(out, col_layer)

    # 3. Deep velvet obsidian-umber pupil (r=48) with subtle painterly collar rim
    pupil = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ppx = pupil.load()
    for y in range(S):
        for x in range(S):
            dx, dy = x - cx, y - cy
            ang = math.atan2(dy, dx)
            # Subtle micro-organic pupil border (±1.2px impasto irregularity)
            r = math.hypot(dx, dy) + math.sin(ang * 7.0) * 0.8 + math.cos(ang * 13.0) * 0.5
            if r <= 51.0:
                if r <= 42.5:
                    t = r / 42.5
                    # Warm deep obsidian velvet (#060504 -> #14100C)
                    ppx[x, y] = (int(6 + t * 14), int(5 + t * 11), int(4 + t * 8), 252)
                else:
                    t = (r - 42.5) / 8.5
                    # Thin antique-gold impasto catch on rim then feather to 0
                    rim = math.exp(-((r - 44.5) ** 2) / 3.5)
                    rr = int(18 + rim * 168)
                    gg = int(14 + rim * 130)
                    bb = int(10 + rim * 58)
                    aa = int(round(252 * max(0.0, (1.0 - t) ** 1.5)))
                    ppx[x, y] = (min(255, rr), min(255, gg), min(255, bb), aa)

    out = Image.alpha_composite(out, pupil)
    out.save(os.path.join(OUT_DIR, "giuseppe-pupil.webp"), "WEBP", quality=92, method=6)


def build_glint_textures() -> None:
    """Procedural Old Master warm lead-white & Naples-yellow oil impasto specular glints (zero dark edges)."""
    # 1. Primary corneal curved painterly catchlight (128x128)
    S1 = 128
    g1 = make_smooth_mask_glow(
        S1, lambda d: d.ellipse([20, 22, 108, 104], fill=75), (252, 244, 222), blur_r=16.0
    )
    g2 = make_smooth_mask_glow(
        S1,
        lambda d: d.polygon([(36, 58), (48, 34), (82, 28), (94, 44), (72, 68), (44, 72)], fill=215),
        (246, 233, 200),
        blur_r=4.2,
    )
    g3 = make_smooth_mask_glow(
        S1,
        lambda d: d.line([(45, 56), (56, 39), (80, 35)], fill=250, width=10, joint="curve"),
        (255, 253, 247),
        blur_r=1.8,
    )
    main_glint = Image.alpha_composite(Image.alpha_composite(g1, g2), g3)
    main_glint.save(os.path.join(OUT_DIR, "giuseppe-glint-main.webp"), "WEBP", quality=92, method=6)

    # 2. Secondary Naples-yellow warm dab (96x96)
    S2 = 96
    s1 = make_smooth_mask_glow(
        S2, lambda d: d.ellipse([18, 18, 78, 78], fill=80), (244, 220, 150), blur_r=12.0
    )
    s2 = make_smooth_mask_glow(
        S2, lambda d: d.ellipse([32, 30, 64, 62], fill=215), (247, 228, 174), blur_r=4.0
    )
    s3 = make_smooth_mask_glow(
        S2, lambda d: d.ellipse([40, 38, 56, 54], fill=245), (255, 250, 236), blur_r=1.8
    )
    Image.alpha_composite(Image.alpha_composite(s1, s2), s3).save(
        os.path.join(OUT_DIR, "giuseppe-glint-sec.webp"), "WEBP", quality=92, method=6
    )

    # 3. Happy twinkle oil star (128x128)
    S3 = 128
    c3 = S3 / 2.0
    pts_outer = [
        (c3, 14), (c3 + 9, c3 - 9), (114, c3), (c3 + 9, c3 + 9),
        (c3, 114), (c3 - 9, c3 + 9), (14, c3), (c3 - 9, c3 - 9),
    ]
    pts_inner = [
        (c3, 26), (c3 + 5, c3 - 5), (102, c3), (c3 + 5, c3 + 5),
        (c3, 102), (c3 - 5, c3 + 5), (26, c3), (c3 - 5, c3 - 5),
    ]
    st1 = make_smooth_mask_glow(
        S3, lambda d: d.ellipse([22, 22, 106, 106], fill=95), (242, 217, 141), blur_r=14.0
    )
    st2 = make_smooth_mask_glow(
        S3, lambda d: d.polygon(pts_outer, fill=215), (246, 222, 148), blur_r=3.0
    )
    st3 = make_smooth_mask_glow(
        S3, lambda d: d.polygon(pts_inner, fill=250), (255, 252, 242), blur_r=1.4
    )
    Image.alpha_composite(Image.alpha_composite(st1, st2), st3).save(
        os.path.join(OUT_DIR, "giuseppe-glint-star.webp"), "WEBP", quality=92, method=6
    )


def main() -> None:
    for name in INGREDIENTS:
        src = os.path.join(RAW_DIR, f"{name}.png")
        out = key_to_rgba(src, 560, clear_center=False)
        out.save(os.path.join(OUT_DIR, f"{name}.webp"), "WEBP", quality=90, method=6)
        print(f"OK ingredient: {name}.webp")

    for name in EYE_LAYERS:
        src = os.path.join(RAW_DIR, f"{name}.png")
        out = key_to_rgba(src, 640, clear_center=True)
        out.save(os.path.join(OUT_DIR, f"{name}.webp"), "WEBP", quality=92, method=6)
        print(f"OK eye layer: {name}.webp")
        if name == "giuseppe-frame":
            build_cherub_crest(out)
            print("OK crest: cherub-crest.webp")

    build_pupil_texture()
    print("OK procedural oil pupil: giuseppe-pupil.webp")
    build_glint_textures()
    print("OK procedural oil glints: giuseppe-glint-main.webp, giuseppe-glint-sec.webp, giuseppe-glint-star.webp")


if __name__ == "__main__":
    main()
