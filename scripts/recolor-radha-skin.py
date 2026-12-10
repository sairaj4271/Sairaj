"""Radha skin-tone correction ONLY: her pale-blue skin -> natural warm, medium-fair Indian
complexion (peach / golden undertones), gentle rose lips and a lightly sharpened face.

Starts from the ORIGINAL frames (her original dress). Krishna is guaranteed untouched: every
pixel left of the gap between his arm and Radha's arm (found per frame) is copied unchanged.
On Radha's side only low-saturation blue skin pixels change; the navy/red dress (high
saturation), gold jewellery and borders (warm hues), lips/bindi (red), hair and brows (dark)
and the bright jasmine/eye whites are excluded.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

# warm medium-fair ramp: deep shadow -> mid tone -> highlight (peach / golden; never white)
SHADOW = np.array([138, 90, 66], np.float32) / 255
MID = np.array([221, 168, 132], np.float32) / 255
HIGH = np.array([244, 210, 180], np.float32) / 255
# her face was overexposed: highlights are compressed this much (shadows keep their depth)
HIGHLIGHT_CAP = 0.93
# lips: blended this far toward a natural rose of their own brightness
LIP_ROSE = np.array([0.74, 0.36, 0.40], np.float32)
LIP_MIX = 0.45


def hsv(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1)
    d = mx - mn
    safe = np.where(d > 1e-6, d, 1)
    h = np.where(mx == r, ((g - b) / safe) % 6, np.where(mx == g, (b - r) / safe + 2, (r - g) / safe + 4)) * 60
    h = np.where(d > 1e-6, h, 0)
    s = np.where(mx > 0, d / np.where(mx > 0, mx, 1), 0)
    return h, s, mx


def band(x, a0, a1, b0, b1):
    """1 between a1..b0, ramping from a0 and down to b1."""
    up = np.clip((x - a0) / (a1 - a0), 0, 1)
    dn = np.clip((b1 - x) / (b1 - b0), 0, 1)
    return np.minimum(up, dn)


def gap_column(h, s, v, W, H):
    skin = (h > 190) & (h < 275) & (s > 0.05) & (s < 0.42) & (v > 0.3)
    cols = skin[int(0.3 * H):int(0.75 * H)].sum(0).astype(np.float32)
    lo, hi = int(0.45 * W), int(0.56 * W)
    win = np.convolve(cols, np.ones(7), 'same')
    return lo + int(np.argmin(win[lo:hi]))


def correct(img):
    a = np.asarray(img.convert('RGB')).astype(np.float32) / 255
    H, W = a.shape[:2]
    h, s, v = hsv(a)
    gx = gap_column(h, s, v, W, H)

    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # her skin is cool (blue >= red); fair skin, gold, the red dress, lips and the warm temple
    # are all warm (red > blue), so "coolness" separates her skin from everything else
    cool = np.clip((b - r + 0.10) / 0.06, 0, 1)
    skin = cool * band(s, -1, 0, 0.36, 0.46) * band(v, 0.24, 0.34, 0.88, 0.95)
    m = Image.fromarray((skin * 255).astype(np.uint8))
    m = m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))  # close pin-holes
    m = m.filter(ImageFilter.GaussianBlur(0.9))
    mask = np.asarray(m).astype(np.float32) / 255
    # the dress's navy is cool too: keep only gently saturated pixels (navy silk is s > 0.45)
    mask *= band(s, -1, 0, 0.4, 0.5) * band(v, 0.2, 0.3, 2, 3)
    # lips and makeup (rose / mauve with some colour) stay exactly as they are
    lips = band(h, 305, 318, 361, 362) * band(s, 0.27, 0.34, 2, 3)
    mask *= 1 - lips
    mask[:, : gx + 2] = 0  # Krishna's side: never touched
    mask[: int(0.2 * H)] = 0  # nothing of Radha above her head
    mask = mask[..., None]

    lum = (0.3 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2])[..., None]
    t = np.clip((lum - 0.18) / 0.62, 0, 1) * HIGHLIGHT_CAP  # her own shading drives the tone
    lowc = SHADOW + (MID - SHADOW) * np.clip(t / 0.55, 0, 1)
    tone = np.where(t < 0.55, lowc, MID + (HIGH - MID) * np.clip((t - 0.55) / 0.45, 0, 1))
    out = a * (1 - mask) + tone * mask

    # blue fringes just outside the skin (eyelids, brow edges, arm outlines): too dark or too
    # coloured for the skin mask, but still blue -> the same shade in a warm brown
    ring = np.asarray(m.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.2)))
    ring = ring.astype(np.float32) / 255
    fringe = ring * cool * band(s, -1, 0, 0.5, 0.62) * (1 - mask[..., 0])
    fringe[:, : gx + 2] = 0
    fringe[: int(0.2 * H)] = 0
    warm_dark = np.clip(lum * np.array([1.22, 0.96, 0.78], np.float32), 0, 1)
    out = out * (1 - fringe[..., None]) + warm_dark * fringe[..., None]

    # lips: the blue-tinted mauve reads purple on warm skin -> a natural rose, same shading
    lipm = lips.copy()
    lipm[:, : gx + 2] = 0
    lipm[: int(0.2 * H)] = 0
    lipm = np.asarray(Image.fromarray((lipm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7)))
    lipm = (lipm.astype(np.float32) / 255)[..., None] * LIP_MIX
    rose = LIP_ROSE * (lum / 0.5)  # keep each pixel's brightness
    out = out * (1 - lipm) + np.clip(rose, 0, 1) * lipm

    # facial clarity: a light unsharp mask on her face area only (eyes, brows, nose, lips)
    face = np.asarray(m).astype(np.float32) / 255
    face[:, : gx + 2] = 0
    face[: int(0.2 * H)] = 0
    face[int(0.42 * H):] = 0  # head and neck only, not the hands or dress
    fm = Image.fromarray((face * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))
    fm = fm.filter(ImageFilter.GaussianBlur(4))
    fm = (np.asarray(fm).astype(np.float32) / 255)[..., None]
    base = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8))
    sharp = base.filter(ImageFilter.UnsharpMask(radius=1.1, percent=70, threshold=2))
    out = (np.asarray(base).astype(np.float32) / 255) * (1 - fm) + (np.asarray(sharp).astype(np.float32) / 255) * fm

    res = (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)
    src = np.asarray(img.convert('RGB'))
    res[:, : gx + 2] = src[:, : gx + 2]  # bit-exact copy of Krishna's side
    return Image.fromarray(res), gx


if __name__ == '__main__':
    out, gx = correct(Image.open(sys.argv[1]))
    out.save(sys.argv[2], quality=92)
    print('gap', gx)
