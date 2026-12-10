"""Radha skin-tone correction ONLY: her pale-blue skin -> natural fair / light ivory.

Starts from the ORIGINAL frames (her original dress). Krishna is guaranteed untouched: every
pixel left of the gap between his arm and Radha's arm (found per frame) is copied unchanged.
On Radha's side only low-saturation blue skin pixels change; the navy/red dress (high
saturation), gold jewellery and borders (warm hues), lips/bindi (red), hair and brows (dark)
and the bright jasmine/eye whites are excluded.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

# fair skin ramp: deep shadow -> mid tone -> highlight (warm, light ivory; never pure white)
SHADOW = np.array([150, 100, 82], np.float32) / 255
MID = np.array([226, 182, 154], np.float32) / 255
HIGH = np.array([250, 226, 207], np.float32) / 255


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
    t = np.clip((lum - 0.18) / 0.62, 0, 1)  # her skin's own shading drives the new tone
    lowc = SHADOW + (MID - SHADOW) * np.clip(t / 0.55, 0, 1)
    tone = np.where(t < 0.55, lowc, MID + (HIGH - MID) * np.clip((t - 0.55) / 0.45, 0, 1))
    out = a * (1 - mask) + tone * mask
    res = (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)
    src = np.asarray(img.convert('RGB'))
    res[:, : gx + 2] = src[:, : gx + 2]  # bit-exact copy of Krishna's side
    return Image.fromarray(res), gx


if __name__ == '__main__':
    out, gx = correct(Image.open(sys.argv[1]))
    out.save(sys.argv[2], quality=92)
    print('gap', gx)
