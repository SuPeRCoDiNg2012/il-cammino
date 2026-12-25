# -*- coding: utf-8 -*-
"""Genera i QR code del sito (PNG 2048 px + SVG) per poster e foto stampate.

Uso:
    python tools/make_qr.py                      # usa l'URL di default
    python tools/make_qr.py https://mio-sito.vercel.app
"""
import os, sys
import qrcode
import qrcode.image.svg

URL = sys.argv[1] if len(sys.argv) > 1 else "https://il-cammino.vercel.app"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "qr")
os.makedirs(OUT, exist_ok=True)

qr = qrcode.QRCode(version=None, error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10, border=4)
qr.add_data(URL)
qr.make(fit=True)

# dimensione finale multipla esatta dei moduli (nessun ridimensionamento: moduli tutti uguali)
mods = qr.modules_count + 2 * 4
box = 2048 // mods
qr2 = qrcode.QRCode(version=qr.version, error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=box, border=4)
qr2.add_data(URL)
qr2.make(fit=False)
img = qr2.make_image(fill_color="black", back_color="white").convert("RGB")
img.save(os.path.join(OUT, "qr.png"), optimize=True)
print("scritto", os.path.join(OUT, "qr.png"), img.size, "moduli", mods, "box", box, "->", URL)

svg = qr.make_image(image_factory=qrcode.image.svg.SvgPathImage)
svg.save(os.path.join(OUT, "qr.svg"))
print("scritto", os.path.join(OUT, "qr.svg"))
