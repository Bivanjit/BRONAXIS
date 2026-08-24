#!/usr/bin/env python3
"""Generate the raster assets this site needs: the Open Graph card, the PNG icons
the SVG favicon cannot cover (older browsers, iOS, the manifest), the brand mark
and section visuals prepared from the supplied artwork, and the About portrait —
cropped and re-encoded from a supplied photograph, or a labelled placeholder if
none has been supplied.

Run once, or after changing the brand marks, the artwork or the portrait:

    python scripts/make-images.py

Everything is drawn at 3x and downsampled, because Pillow has no antialiasing.
The Open Graph card reproduces the same node graph the hero draws, so the link
preview and the page it opens are recognisably the same object.

The webfonts used on the site are woff2 and Pillow cannot read them, so the card
falls back to the closest system faces: a bold serif for display and a monospace
for labels. Text is measured and shrunk to fit, so a different fallback face
changes the size but never overflows the layout. Pass explicit paths with
BRONAXIS_DISPLAY_FONT / BRONAXIS_MONO_FONT to choose the faces.
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

S = 3  # supersampling factor
W, H = 1200, 630

# The CSS tokens from src/styles/index.css, as RGB. Names match the tokens so a
# palette change on the site can be transcribed here without translation.
PAPER = (255, 255, 255)
MIST = (247, 248, 250)
CLOUD = (238, 243, 250)
RULE = (217, 225, 238)
RULE2 = (195, 208, 226)
RULE3 = (163, 179, 204)
INK = (11, 18, 32)
SLATE = (60, 79, 107)
MUTED = (89, 108, 134)
BLUE = (36, 87, 214)
VIOLET = (118, 86, 214)
RED = (208, 32, 45)

WINDIR = os.environ.get("WINDIR", "C:/Windows")

DISPLAY_CANDIDATES = [
    os.environ.get("BRONAXIS_DISPLAY_FONT", ""),
    # The site sets its headlines in Instrument Serif. Pillow cannot read woff2,
    # so the closest widely-installed stand-in is a bold transitional serif —
    # Georgia before any grotesque, so the card still reads as editorial.
    f"{WINDIR}/Fonts/georgiab.ttf",
    "/Library/Fonts/Georgia Bold.ttf",
    "/System/Library/Fonts/Supplemental/Georgia Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
    f"{WINDIR}/Fonts/arialbd.ttf",
    f"{WINDIR}/Fonts/segoeuib.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]

MONO_CANDIDATES = [
    os.environ.get("BRONAXIS_MONO_FONT", ""),
    f"{WINDIR}/Fonts/consola.ttf",
    "/System/Library/Fonts/Menlo.ttc",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
]


def pick_font(candidates: list[str]) -> str:
    for path in candidates:
        if path and Path(path).exists():
            return path
    raise SystemExit(
        "make-images: no usable font found. Set BRONAXIS_DISPLAY_FONT and "
        "BRONAXIS_MONO_FONT to TrueType files and run again."
    )


DISPLAY_FONT = pick_font(DISPLAY_CANDIDATES)
MONO_FONT = pick_font(MONO_CANDIDATES)


def display(size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(DISPLAY_FONT, size * S)


def mono(size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(MONO_FONT, size * S)


def tracked_width(
    draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, tracking: float
) -> float:
    """Width in layout units of letterspaced text."""
    glyphs = sum(draw.textlength(character, font=font) for character in text) / S
    return glyphs + tracking * max(0, len(text) - 1)


def tracked(
    draw: ImageDraw.ImageDraw,
    xy: tuple[float, float],
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, int, int],
    tracking: float,
) -> None:
    """Draws letterspaced text. Positive tracking only — kerned pairs are left
    to Pillow at the display sizes, where letterspacing is not used."""
    x, y = xy[0] * S, xy[1] * S
    for character in text:
        draw.text((x, y), character, font=font, fill=fill)
        x += draw.textlength(character, font=font) + tracking * S


def fit_display(
    draw: ImageDraw.ImageDraw, lines: list[str], max_width: float, start: int
) -> ImageFont.FreeTypeFont:
    """Largest size at which every line fits the column."""
    for size in range(start, 23, -1):
        font = display(size)
        if max(draw.textlength(line, font=font) for line in lines) <= max_width * S:
            return font
    return display(24)


def fit_mono(
    draw: ImageDraw.ImageDraw, text: str, max_width: float, start: int, tracking: float
) -> ImageFont.FreeTypeFont:
    for size in range(start, 7, -1):
        font = mono(size)
        if tracked_width(draw, text, font, tracking) <= max_width:
            return font
    return mono(8)


# --- The brand mark ---------------------------------------------------------


def draw_mark(
    draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    size: float,
    scale: int,
    crosshair: bool = True,
    outer: tuple[int, int, int] = BLUE,
    inner: tuple[int, int, int] = PAPER,
) -> None:
    """LogoMark: a node on an axis. Geometry matches src/components/ui/Glyphs.tsx,
    which draws on a 22-unit grid: a 20-unit crosshair, a 6-unit signal diamond
    and a 2.8-unit diamond punched out of its middle. `inner` is the ground the
    punch-out reveals, so the caller states the surface it is drawing on."""
    outer_radius = size * (6 / 22)
    inner_radius = size * (2.8 / 22)

    if crosshair:
        arm = size * (10 / 22) * scale
        width = max(1, round(size / 22 * scale))
        draw.line([(cx, cy - arm), (cx, cy + arm)], fill=RULE3, width=width)
        draw.line([(cx - arm, cy), (cx + arm, cy)], fill=RULE3, width=width)

    for radius, colour in ((outer_radius, outer), (inner_radius, inner)):
        draw.polygon(
            [
                (cx, cy - radius * scale),
                (cx + radius * scale, cy),
                (cx, cy + radius * scale),
                (cx - radius * scale, cy),
            ],
            fill=colour,
        )


# --- The system graph -------------------------------------------------------

RADIUS = {"source": 1.8, "gate": 2.7, "ai": 3.3, "worker": 2.2, "store": 2.9, "app": 3.6}

NODES = {
    "in-a": (8, 12, "source", None),
    "in-b": (8, 31, "source", None),
    "in-c": (8, 50, "source", None),
    "gateway": (27, 31, "gate", "Gateway"),
    "router": (48, 31, "ai", "AI router"),
    "work-a": (68, 12, "worker", None),
    "work-b": (68, 31, "worker", "Workers"),
    "work-c": (68, 50, "worker", None),
    "store": (89, 17, "store", "Store"),
    "app": (88, 45, "app", "App"),
}

EDGES = [
    ("in-a", "gateway", None),
    ("in-b", "gateway", None),
    ("in-c", "gateway", None),
    ("gateway", "router", None),
    ("router", "work-a", None),
    ("router", "work-b", None),
    ("router", "work-c", None),
    ("work-a", "store", None),
    ("work-b", "store", None),
    ("work-b", "app", None),
    ("work-c", "app", None),
    ("app", "router", 60),  # retry path
]

# A frozen frame of the flow animation: these edges carry a pulse on the card.
PULSED = {("in-b", "gateway"), ("gateway", "router"), ("router", "work-b"), ("work-b", "store")}


class Board:
    """Maps the schematic's 100 x 62 coordinate space onto a pixel box."""

    def __init__(self, x: float, y: float, width: float):
        self.x, self.y = x, y
        self.unit = width / 100

    def point(self, ux: float, uy: float) -> tuple[float, float]:
        return ((self.x + ux * self.unit) * S, (self.y + uy * self.unit) * S)


def edge_points(board: Board, a: str, b: str, via: float | None) -> list[tuple[float, float]]:
    """Orthogonal routing, identical to edgePath() in ui/Schematic.tsx."""
    ax, ay, akind, _ = NODES[a]
    bx, by, bkind, _ = NODES[b]
    direction = 1 if bx >= ax else -1
    start_x = ax + direction * RADIUS[akind]
    end_x = bx - direction * RADIUS[bkind]

    if via is not None:
        units = [(start_x, ay), (start_x, via), (end_x, via), (end_x, by)]
    elif abs(ay - by) < 0.8:
        units = [(start_x, ay), (end_x, by)]
    else:
        middle = start_x + (end_x - start_x) * 0.52
        units = [(start_x, ay), (middle, ay), (middle, by), (end_x, by)]

    return [board.point(ux, uy) for ux, uy in units]


def polyline_slice(
    points: list[tuple[float, float]], start: float, end: float
) -> list[tuple[float, float]]:
    """The sub-path between two 0-1 positions along a polyline."""
    lengths = [
        ((points[i + 1][0] - points[i][0]) ** 2 + (points[i + 1][1] - points[i][1]) ** 2) ** 0.5
        for i in range(len(points) - 1)
    ]
    total = sum(lengths) or 1.0
    pieces: list[tuple[float, float]] = []
    travelled = 0.0
    for index, length in enumerate(lengths):
        a, b = points[index], points[index + 1]
        span_start, span_end = travelled / total, (travelled + length) / total
        travelled += length
        span = span_end - span_start or 1.0
        if span_end < start or span_start > end:
            continue
        lo = max(0.0, (start - span_start) / span)
        hi = min(1.0, (end - span_start) / span)
        pieces.append((a[0] + (b[0] - a[0]) * lo, a[1] + (b[1] - a[1]) * lo))
        pieces.append((a[0] + (b[0] - a[0]) * hi, a[1] + (b[1] - a[1]) * hi))
    return pieces


def draw_graph(draw: ImageDraw.ImageDraw, board: Board) -> None:
    hair = S

    for a, b, via in EDGES:
        points = edge_points(board, a, b, via)

        if via is None:
            draw.line(points, fill=RULE3, width=hair, joint="curve")
            bx, by, bkind, _ = NODES[b]
            direction = 1 if bx >= NODES[a][0] else -1
            tail_x = bx - direction * (RADIUS[bkind] + 2)
            draw.polygon(
                [
                    board.point(bx - direction * RADIUS[bkind], by),
                    board.point(tail_x, by - 1.35),
                    board.point(tail_x, by + 1.35),
                ],
                fill=MUTED,
            )
        else:
            steps = 96
            for step in range(steps):
                if step % 3 == 2:
                    continue
                piece = polyline_slice(points, step / steps, (step + 1) / steps)
                if len(piece) >= 2:
                    draw.line(piece, fill=RULE3, width=hair)

        if (a, b) in PULSED:
            pulse = polyline_slice(points, 0.52, 0.76)
            if len(pulse) >= 2:
                draw.line(pulse, fill=BLUE, width=hair * 2, joint="curve")

    for ux, uy, kind, label in NODES.values():
        colour = VIOLET if kind == "ai" else SLATE
        radius = RADIUS[kind]

        if kind == "ai":
            for size, filled in ((3.3, False), (1.3, True)):
                shape = [
                    board.point(ux, uy - size),
                    board.point(ux + size, uy),
                    board.point(ux, uy + size),
                    board.point(ux - size, uy),
                ]
                if filled:
                    draw.polygon(shape, fill=colour)
                else:
                    draw.line(shape + [shape[0]], fill=colour, width=hair, joint="curve")
        elif kind == "store":
            draw.rectangle(
                [board.point(ux - 2.9, uy - 2.7), board.point(ux + 2.9, uy + 2.7)],
                outline=colour,
                width=hair,
            )
            for offset in (-0.9, 0.9):
                draw.line(
                    [board.point(ux - 2.9, uy + offset), board.point(ux + 2.9, uy + offset)],
                    fill=RULE3,
                    width=hair,
                )
        elif kind == "app":
            draw.rectangle(
                [board.point(ux - 3.6, uy - 2.8), board.point(ux + 3.6, uy + 2.8)],
                outline=colour,
                width=hair,
            )
            draw.line(
                [board.point(ux - 3.6, uy - 1.2), board.point(ux + 3.6, uy - 1.2)],
                fill=RULE3,
                width=hair,
            )
        else:
            draw.rectangle(
                [board.point(ux - radius, uy - radius), board.point(ux + radius, uy + radius)],
                outline=colour,
                width=hair,
            )

        if label:
            font = mono(9)
            text = label.upper()
            width = tracked_width(draw, text, font, 1.4)
            tracked(
                draw,
                (
                    board.x + ux * board.unit - width / 2,
                    board.y + (uy + radius) * board.unit + 3.4 * board.unit,
                ),
                text,
                font,
                MUTED,
                1.4,
            )


def draw_brackets(
    draw: ImageDraw.ImageDraw, box: tuple[float, float, float, float], arm: float
) -> None:
    """The corner-bracket frame used in place of cards across the site."""
    left, top, right, bottom = box
    for x, y, dx, dy in (
        (left, top, 1, 1),
        (right, top, -1, 1),
        (left, bottom, 1, -1),
        (right, bottom, -1, -1),
    ):
        draw.line([(x * S, y * S), ((x + dx * arm) * S, y * S)], fill=RULE2, width=S)
        draw.line([(x * S, y * S), (x * S, (y + dy * arm) * S)], fill=RULE2, width=S)


# --- Assets -----------------------------------------------------------------

HEADLINE = ["Build systems", "that work while", "you sleep."]
TRUST = "AI AUTOMATION / SOFTWARE / SECURITY / GROWTH SYSTEMS"
COLUMN = 552.0  # left column width: 72 -> 624


def wash(width: int, height: int, top: tuple[int, int, int], bottom: tuple[int, int, int], stop: float) -> Image.Image:
    """A vertical wash that resolves to `bottom` at `stop` and stays there —
    the same single gradient the hero fold uses, drawn one row at a time."""
    image = Image.new("RGB", (width, height), bottom)
    draw = ImageDraw.Draw(image)
    limit = max(1, int(height * stop))
    for y in range(limit):
        t = y / limit
        draw.line(
            [(0, y), (width, y)],
            fill=tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3)),
        )
    return image


def make_og() -> None:
    # One wash and no grid, matching the hero: a cool tint at the crown settling
    # to white behind the copy.
    image = wash(W * S, H * S, CLOUD, PAPER, 0.58)
    draw = ImageDraw.Draw(image)

    # A hairline inset so the card still has an edge in a white feed.
    draw.rectangle([(24 * S, 24 * S), ((W - 24) * S, (H - 24) * S)], outline=RULE, width=S)

    draw_mark(draw, 84 * S, 77 * S, 26, S)
    tracked(draw, (108, 64), "BRONAXIS", display(21), INK, 4.0)

    headline = fit_display(draw, HEADLINE, COLUMN, 60)
    step = round(headline.size / S * 1.06)
    for index, line in enumerate(HEADLINE):
        draw.text((72 * S, (178 + index * step) * S), line, font=headline, fill=INK)

    rule = 178 + len(HEADLINE) * step + 30
    draw.line([(72 * S, rule * S), ((72 + COLUMN) * S, rule * S)], fill=RULE2, width=S)
    trust = fit_mono(draw, TRUST, COLUMN, 13, 1.1)
    tracked(draw, (73, rule + 20), TRUST, trust, MUTED, 1.1)

    # The diagram, inside the bracket frame it sits in on the page.
    board = Board(680, 208, 436)
    draw_brackets(draw, (660, 178, 1136, 496), 22)
    tracked(draw, (660, 152), "SYSTEM TOPOLOGY", mono(10), MUTED, 1.5)
    draw_graph(draw, board)

    tracked(draw, (72, 548), "BRONAXIS.IN", mono(12), MUTED, 1.2)

    image.resize((W, H), Image.LANCZOS).save(PUBLIC / "og.png", optimize=True)
    print("wrote public/og.png")


PORTRAIT = (640, 800)  # 4:5 — the aspect the About frame reserves
PORTRAIT_OUT = PUBLIC / "images" / "bivanjit-paul.jpg"


def portrait_source() -> Path | None:
    """The photograph to prepare, if one has been supplied. $BRONAXIS_PORTRAIT
    first, then bivanjit-paul.jpg sitting beside package.json."""
    for candidate in (os.environ.get("BRONAXIS_PORTRAIT", ""), ROOT / "bivanjit-paul.jpg"):
        if candidate and Path(candidate).exists():
            return Path(candidate)
    return None


def make_portrait() -> None:
    """Prepare the About portrait.

    A supplied photograph is centre-cropped to 4:5 and re-encoded at the size the
    frame actually uses. The extension on the original is not trusted — a PNG
    saved as .jpg is a common export accident, and it costs several hundred
    kilobytes on a page that ships 80.

    With no photograph and nothing already served, a registration plate is drawn
    instead: inventing a face would be worse than an obvious gap. A real
    photograph already in public/images is never overwritten by the placeholder.
    """
    source = portrait_source()
    PORTRAIT_OUT.parent.mkdir(parents=True, exist_ok=True)

    if source is not None:
        photo = Image.open(source).convert("RGB")
        width, height = photo.size
        target = PORTRAIT[0] / PORTRAIT[1]
        if width / height > target:
            # Too wide: trim both sides, since a head-and-shoulders shot is
            # centred horizontally but needs its full height.
            crop_width = round(height * target)
            left = (width - crop_width) // 2
            box = (left, 0, left + crop_width, height)
        else:
            # Too tall: trim from the bottom. Cropping the top would take the
            # head off, which is the one part of a portrait that has to survive.
            box = (0, 0, width, round(width / target))
        photo.crop(box).resize(PORTRAIT, Image.LANCZOS).save(
            PORTRAIT_OUT, "JPEG", quality=86, optimize=True, progressive=True
        )
        size_kb = PORTRAIT_OUT.stat().st_size / 1024
        print(
            f"wrote public/images/bivanjit-paul.jpg "
            f"({PORTRAIT[0]}x{PORTRAIT[1]}, {size_kb:.0f} kB) from {source.name}"
        )
        return

    if PORTRAIT_OUT.exists():
        print("kept public/images/bivanjit-paul.jpg (already present, no source photograph)")
        return

    width, height = PORTRAIT
    image = Image.new("RGB", (width * S, height * S), MIST)
    draw = ImageDraw.Draw(image)

    draw_mark(draw, width * S / 2, height * 0.42 * S, 150, S, outer=BLUE, inner=MIST)

    for text, tracking, fill, y in (
        ("PORTRAIT PENDING", 5.0, MUTED, height * 0.56),
        ("PUBLIC/IMAGES/BIVANJIT-PAUL.JPG", 2.6, RULE3, height * 0.615),
    ):
        font = fit_mono(draw, text, width * 0.82, 24, tracking)
        text_width = tracked_width(draw, text, font, tracking)
        tracked(draw, ((width - text_width) / 2, y), text, font, fill, tracking)

    image.resize(PORTRAIT, Image.LANCZOS).save(
        PORTRAIT_OUT, "JPEG", quality=92, optimize=True
    )
    print("wrote public/images/bivanjit-paul.jpg (placeholder — no photograph supplied)")


# --- The supplied logo ------------------------------------------------------

LOGO_MARK_OUT = PUBLIC / "images" / "bronaxis-mark.png"
LOGO_MARK_SIZE = 160  # displayed at 22px, so sharp to DPR 4 and still a few kB

# The supplied artwork is a stacked lockup on white: diamond mark, BRONAXIS
# wordmark, a rule, then a tagline. Only the mark band is taken. The header and
# footer set the wordmark in the site's own face beside it, because the lockup's
# own wordmark would render about five pixels tall in a 68px header — and the
# tagline is deliberately left out of the crop.
LOGO_MARK_BOX = (327, 194, 870, 737)


def logo_source() -> Path | None:
    """$BRONAXIS_LOGO first, then logo.jpg sitting beside package.json."""
    for candidate in (os.environ.get("BRONAXIS_LOGO", ""), ROOT / "logo.jpg"):
        if candidate and Path(candidate).exists():
            return Path(candidate)
    return None


def key_white(image: Image.Image) -> Image.Image:
    """Lifts flat artwork off the white it was drawn on.

    The file is the artwork already composited over white, so every pixel is
    `obs = colour * a + 255 * (1 - a)`. The darkest channel is the one the ink
    pushed furthest from white, which gives `a = (255 - min(r, g, b)) / 255`;
    solving the same equation for `colour` recovers straight alpha that
    composites back to exactly the original over a white surface, and lets the
    mark sit on a tinted band without a white box around it.

    Downsample before calling this, never after: resampling straight alpha
    mixes in the meaningless colour of the fully transparent pixels.
    """
    out = bytearray()
    pixels = image.tobytes()
    for index in range(0, len(pixels), 3):
        r, g, b = pixels[index], pixels[index + 1], pixels[index + 2]
        alpha = 255 - min(r, g, b)
        if alpha == 0:
            out += b"\xff\xff\xff\x00"
            continue
        for channel in (r, g, b):
            out.append(min(255, max(0, round((channel - 255 + alpha) * 255 / alpha))))
        out.append(alpha)
    return Image.frombytes("RGBA", image.size, bytes(out))


def make_logo_mark() -> None:
    source = logo_source()
    if source is None:
        if LOGO_MARK_OUT.exists():
            print("kept public/images/bronaxis-mark.png (no logo source beside package.json)")
            return
        raise SystemExit(
            "make-images: no logo found. Put the brand artwork at logo.jpg beside "
            "package.json, or point BRONAXIS_LOGO at it, and run again."
        )

    LOGO_MARK_OUT.parent.mkdir(parents=True, exist_ok=True)
    side = (LOGO_MARK_SIZE, LOGO_MARK_SIZE)
    mark = Image.open(source).convert("RGB").crop(LOGO_MARK_BOX).resize(side, Image.LANCZOS)
    key_white(mark).save(LOGO_MARK_OUT, "PNG", optimize=True)
    size_kb = LOGO_MARK_OUT.stat().st_size / 1024
    print(
        f"wrote public/images/bronaxis-mark.png "
        f"({LOGO_MARK_SIZE}x{LOGO_MARK_SIZE}, {size_kb:.0f} kB) from {source.name}"
    )


# --- Supplied section visuals -----------------------------------------------

# Renders supplied as oversized PNGs. Each is re-encoded at the width the layout
# actually uses: none of them has a transparent pixel, and a progressive JPEG of
# a shaded render is a fraction of the PNG. Source name -> served name, then the
# widest the layout will ever draw it on a 2x display.
VISUALS = [
    ("1.png", "automation-hub.jpg", 900),
    ("2.png", "architecture-layers.jpg", 900),
    ("3.jpg", "operations-dashboard.jpg", 1200),
    ("4.png", "security-assessment.jpg", 900),
]


def make_visuals() -> None:
    out_dir = PUBLIC / "images"
    out_dir.mkdir(parents=True, exist_ok=True)

    for source_name, out_name, max_width in VISUALS:
        source = ROOT / source_name
        out = out_dir / out_name
        if not source.exists():
            print(f"skipped public/images/{out_name} (no {source_name} beside package.json)")
            continue

        # The extension on the original is not trusted; several of these are PNGs
        # named .jpg. Alpha is flattened onto white, though none of them use it.
        image = Image.open(source)
        if image.mode in ("RGBA", "LA", "P"):
            image = image.convert("RGBA")
            flat = Image.new("RGB", image.size, PAPER)
            flat.paste(image, mask=image.getchannel("A"))
            image = flat
        else:
            image = image.convert("RGB")

        if image.width > max_width:
            height = round(image.height * max_width / image.width)
            image = image.resize((max_width, height), Image.LANCZOS)

        image.save(out, "JPEG", quality=86, optimize=True, progressive=True)
        size_kb = out.stat().st_size / 1024
        print(
            f"wrote public/images/{out_name} "
            f"({image.width}x{image.height}, {size_kb:.0f} kB) from {source_name}"
        )


def make_icon(size: int, name: str, diamond: float, crosshair: bool) -> None:
    """`diamond` is the signal diamond's width as a fraction of the canvas. The
    small favicon drops the crosshair and enlarges the diamond, because 32px is
    not enough room for both to survive. Colours follow public/favicon.svg: a
    navy diamond on white with the brand red at its centre, which survives both
    a light and a dark browser chrome."""
    scale = 4
    canvas = size * scale
    image = Image.new("RGB", (canvas, canvas), PAPER)
    draw = ImageDraw.Draw(image)
    # The diamond spans 12 of the mark's 22 units.
    draw_mark(
        draw,
        canvas / 2,
        canvas / 2,
        size * diamond * (22 / 12),
        scale,
        crosshair,
        outer=INK,
        inner=RED,
    )
    image.resize((size, size), Image.LANCZOS).save(PUBLIC / name, optimize=True)
    print(f"wrote public/{name}")


def main() -> int:
    PUBLIC.mkdir(exist_ok=True)
    print(f"display font: {DISPLAY_FONT}")
    print(f"mono font:    {MONO_FONT}")
    make_og()
    make_portrait()
    make_logo_mark()
    make_visuals()
    make_icon(32, "favicon-32.png", 0.80, crosshair=False)
    make_icon(180, "apple-touch-icon.png", 0.46, crosshair=True)
    make_icon(192, "icon-192.png", 0.46, crosshair=True)
    make_icon(512, "icon-512.png", 0.46, crosshair=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
