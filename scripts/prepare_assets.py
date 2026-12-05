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


def key_rect_to_rgba(
    src_path: str, max_w: int, max_h: int, trim_margin: int = 2, square_pad: bool = False
) -> Image.Image:
    """Flood-fill white background, trim whitespace, and fit inside (max_w, max_h)."""
    im = Image.open(src_path).convert("RGBA")
    w, h = im.size
    px = im.load()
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
                    px[x, y] = (max(0, int(r * 0.88)), max(0, int(g * 0.88)), max(0, int(b * 0.88)), na)

    bbox = im.getbbox()
    if bbox:
        l, t, r_b, b_b = bbox
        im = im.crop((
            max(0, l - trim_margin),
            max(0, t - trim_margin),
            min(w, r_b + trim_margin),
            min(h, b_b + trim_margin),
        ))
    im.thumbnail((max_w, max_h), Image.Resampling.LANCZOS)
    if square_pad:
        side = max(max_w, max_h)
        sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2), im)
        return sq
    return im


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
    """240x240 clean geometric digital-Renaissance optical aperture + golden astrolabe rings."""
    S = 240
    cx = cy = S / 2.0
    out = Image.new("RGBA", (S, S), (0, 0, 0, 0))

    # 1. Soft cool-indigo ambient glow around central optical lens
    halo = make_smooth_mask_glow(
        S,
        lambda d: d.ellipse([cx - 60, cy - 60, cx + 60, cy + 60], fill=90),
        (24, 34, 48),
        blur_r=10.0,
    )
    out = Image.alpha_composite(out, halo)

    # 2. Concentric astrolabe / digital optical circuit rings + ticks + 8 micro-nodes
    geo_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    px = geo_layer.load()
    for y in range(S):
        for x in range(S):
            dx, dy = x - cx, y - cy
            r = math.hypot(dx, dy)
            if r < 42 or r > 106:
                continue
            ang = math.atan2(dy, dx)
            if ang < 0:
                ang += math.tau

            # Clean concentric precision rings (r=47, r=72, r=94)
            ring1 = math.exp(-((r - 47.0) ** 2) / 1.8)
            ring2 = math.exp(-((r - 72.0) ** 2) / 1.1) * 0.72
            ring3 = math.exp(-((r - 94.0) ** 2) / 1.0) * 0.45

            # 16 symmetrical radial degree ticks between r=52 and r=65
            tick_wave = math.cos(ang * 16.0)
            tick = 0.0
            if 51.0 <= r <= 65.0 and tick_wave > 0.94:
                tick = ((tick_wave - 0.94) / 0.06) * 0.65

            # 8 luminous constellation / circuit micro-nodes at r=72
            node = 0.0
            for k in range(8):
                a_k = k * (math.pi / 4.0)
                nx, ny = cx + math.cos(a_k) * 72.0, cy + math.sin(a_k) * 72.0
                nd = math.hypot(x - nx, y - ny)
                if nd < 5.0:
                    node = max(node, math.exp(-(nd ** 2) / 5.5) * 0.92)

            strength = min(1.0, ring1 + ring2 + ring3 + tick + node)
            if strength > 0.02:
                # Warm champagne gold -> bright ivory on nodes
                rr = int(218 + node * (252 - 218))
                gg = int(180 + node * (244 - 180))
                bb = int(96 + node * (210 - 96))
                aa = int(round(strength * 225))
                px[x, y] = (min(255, rr), min(255, gg), min(255, bb), min(255, aa))

    out = Image.alpha_composite(out, geo_layer)

    # 3. Clean circular optical lens aperture (r=46, warm obsidian-indigo velvet, zero creepy wavy edges)
    pupil = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ppx = pupil.load()
    for y in range(S):
        for x in range(S):
            r = math.hypot(x - cx, y - cy)
            if r <= 48.0:
                if r <= 44.0:
                    t = r / 44.0
                    # Deep optical glass slate (#141A24 -> #0A0D12)
                    rr = int(20 - t * 10)
                    gg = int(26 - t * 13)
                    bb = int(36 - t * 18)
                    ppx[x, y] = (rr, gg, bb, 248)
                else:
                    t = (r - 44.0) / 4.0
                    ppx[x, y] = (18, 22, 28, int(round(248 * max(0.0, 1.0 - t))))

    out = Image.alpha_composite(out, pupil)
    out.save(os.path.join(OUT_DIR, "giuseppe-pupil.webp"), "WEBP", quality=92, method=6)


def build_glint_textures() -> None:
    """Friendly curved studio-animation specular catchlights in warm lead-white & gold."""
    # 1. Primary friendly rounded specular catchlight (128x128)
    S1 = 128
    g1 = make_smooth_mask_glow(
        S1, lambda d: d.ellipse([18, 20, 110, 108], fill=88), (255, 246, 224), blur_r=15.0
    )
    # Soft rotated warm oval highlight
    oval = Image.new("L", (S1, S1), 0)
    ImageDraw.Draw(oval).ellipse([32, 44, 96, 84], fill=245)
    oval = oval.rotate(-30, resample=Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(radius=2.2))
    g2 = Image.new("RGBA", (S1, S1), (255, 253, 246, 255))
    g2.putalpha(oval)

    main_glint = Image.alpha_composite(g1, g2)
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

    # Custom UI ornaments (when present in legacy/assets-raw)
    extras = [
        ("modal-crest.png", "modal-crest.webp", 520, 180, 4, False),
        ("wax-seal.png", "wax-seal.webp", 280, 280, 4, True),
        ("corner-ornament.png", "corner-ornament.webp", 220, 220, 2, False),
        ("arcimboldo-medallion.png", "arcimboldo-medallion.webp", 400, 400, 6, True),
        ("giuseppe-blade.png", "giuseppe-blade.webp", 240, 240, 1, True),
        ("giuseppe-eyelid.png", "giuseppe-eyelid.webp", 440, 175, 2, False),
    ]
    for src_name, out_name, mw, mh, pad, sq in extras:
        src_p = os.path.join(RAW_DIR, src_name)
        if os.path.exists(src_p):
            res = key_rect_to_rgba(src_p, mw, mh, trim_margin=pad, square_pad=sq)
            res.save(os.path.join(OUT_DIR, out_name), "WEBP", quality=92, method=6)
            print(f"OK ornament: {out_name} {res.size}")


if __name__ == "__main__":
    main()
