"""Marks an MP4's pixels as sRGB (transfer 13) in place of the BT.709 curve that Blender's encoder writes. Changes tags only, never a pixel.
   Browsers on macOS run a BT.709 tag through a different gamma on screen, which moves the ground off the page colour.
   python3 site/blender/tag_srgb.py film.mp4 [...]"""
import sys
class Bits:
    def __init__(s, b): s.b = ''.join(f'{x:08b}' for x in b); s.p = 0
    def u(s, n): v = int(s.b[s.p:s.p+n], 2); s.p += n; return v
    def ue(s):
        z = 0
        while s.b[s.p] == '0': z += 1; s.p += 1
        return s.u(z+1)-1
def sps(n):
    """One H.264 SPS unit with its transfer set to 13. Same length out as in."""
    raw = bytearray(); cut = []
    for i, x in enumerate(n):   # drop the 00 00 03 escapes
        if x == 3 and len(raw) > 1 and raw[-1] == raw[-2] == 0 and (not cut or cut[-1] != i-1): cut.append(i); continue
        raw.append(x)
    r = Bits(raw); r.u(8); prof = r.u(8); r.u(16); r.ue()
    if prof in (100, 110, 122, 244):
        assert r.ue() == 1; r.ue(); r.ue(); r.u(1); assert r.u(1) == 0
    r.ue(); t = r.ue()
    if t == 0: r.ue()
    assert t != 1
    r.ue(); r.u(1); r.ue(); r.ue()
    if not r.u(1): r.u(1)
    r.u(1)
    if r.u(1): [r.ue() for _ in range(4)]
    assert r.u(1), 'no VUI'
    if r.u(1) and r.u(8) == 255: r.u(32)
    if r.u(1): r.u(1)
    assert r.u(1), 'no video signal type'; r.u(3); full = r.u(1); assert r.u(1), 'no colour tags'
    pri, at, tr = r.u(8), r.p, r.u(8); mx = r.u(8); assert (full, pri, mx) == (0, 1, 1) and tr in (1, 13), (full, pri, tr, mx)
    b = r.b[:at]+f'{13:08b}'+r.b[at+8:]; raw = bytes(int(b[i:i+8], 2) for i in range(0, len(b), 8)); out = bytearray()
    for x in raw:
        if len(out) > 1 and out[-1] == out[-2] == 0 and x < 4: out.append(3)
        out.append(x)
    assert len(out) == len(n); return bytes(out), tr
for f in sys.argv[1:]:
    b = open(f, 'rb').read(); i = b.index(b'avcC')+4; assert b[i+5] & 31 == 1; n = b[i+6]*256+b[i+7]; old = b[i+8:i+8+n]; new, tr = sps(old)
    c = b.index(b'colrnclx')+8; assert b[c:c+2] == b'\0\1' and b[c+4:c+6] == b'\0\1'
    k = b.count(old); out = bytearray(b.replace(old, new)); out[c+2:c+4] = b'\0\r'; assert len(out) == len(b)
    if out != b: open(f, 'wb').write(out)
    print(f.split('/')[-1], 'transfer', tr, '-> 13,', k, 'parameter sets,', sum(x != y for x, y in zip(b, out)), 'bytes changed')
