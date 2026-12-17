# QR de la comunidad de WhatsApp con la marca: módulos azul de marca, astronauta al centro
# Uso: python3 qr.py <enlace> public/isotipo-color.png public/qr-comunidad.png
import sys, qrcode
from PIL import Image, ImageDraw
url, logo, out = sys.argv[1:4]
q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=24, border=2)
q.add_data(url); q.make(fit=True)
img = q.make_image(fill_color="#1e3a8a", back_color="white").convert("RGBA")
W = img.size[0]
s = int(W * 0.24)
pad = Image.new("RGBA", (s, s), (0, 0, 0, 0))
ImageDraw.Draw(pad).rounded_rectangle([0, 0, s - 1, s - 1], radius=s // 5, fill="white")
lg = Image.open(logo).convert("RGBA"); lg.thumbnail((int(s * 0.86), int(s * 0.86)))
pad.alpha_composite(lg, ((s - lg.width) // 2, (s - lg.height) // 2))
img.alpha_composite(pad, ((W - s) // 2, (W - s) // 2))
img.convert("RGB").resize((1000, 1000), Image.LANCZOS).save(out)
