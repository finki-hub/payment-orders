"""Build КТБ (Образец 7) payment orders from orders.json, one per A4-landscape page.

Layout coordinates are taken from the official КТБ template (as reproduced in the
KB guide, ~1250x770 px, origin top-left) and scaled onto the page.
"""
import json
import sys
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import black, Color

FONT_DIR = "/usr/share/fonts/truetype/liberation/"
pdfmetrics.registerFont(TTFont("LS", FONT_DIR + "LiberationSans-Regular.ttf"))
pdfmetrics.registerFont(TTFont("LSB", FONT_DIR + "LiberationSans-Bold.ttf"))
pdfmetrics.registerFont(TTFont("LSI", FONT_DIR + "LiberationSans-Italic.ttf"))

GREY = Color(0.45, 0.45, 0.45)
LIGHT = Color(0.7, 0.7, 0.7)

PAGE_W, PAGE_H = landscape(A4)
FORM_W_PX, FORM_H_PX = 1250, 770
S = 780 / FORM_W_PX                      # px -> pt
OX = (PAGE_W - FORM_W_PX * S) / 2        # left edge of the form on the page
OY_TOP = PAGE_H - 70                     # top edge of the form on the page


def X(px):
    return OX + px * S


def Y(py):
    return OY_TOP - py * S


def rect(c, x0, y0, x1, y1, lw=0.8, dash=None, color=black):
    c.saveState()
    c.setLineWidth(lw)
    c.setStrokeColor(color)
    if dash:
        c.setDash(*dash)
    c.rect(X(x0), Y(y1), (x1 - x0) * S, (y1 - y0) * S, stroke=1, fill=0)
    c.restoreState()


def label(c, x, y, text, size=8.6):
    c.setFont("LSB", size)
    c.setFillColor(black)
    c.drawString(X(x), Y(y), text)


def cells(c, x0, y0, x1, y1, n, values="", size=13, font="LS"):
    w = (x1 - x0) / n
    rect(c, x0, y0, x1, y1)
    c.saveState()
    c.setLineWidth(0.8)
    for i in range(1, n):
        c.line(X(x0 + i * w), Y(y0), X(x0 + i * w), Y(y1))
    c.restoreState()
    c.setFont(font, size)
    c.setFillColor(black)
    for i, ch in enumerate(values[:n]):
        cx = X(x0 + (i + 0.5) * w)
        c.drawCentredString(cx, Y((y0 + y1) / 2) - size * 0.35, ch)


def wrap(text, font, size, widths):
    """Greedy word-wrap; widths[i] is the max width (pt) for line i."""
    words, lines, cur = text.split(), [], ""
    for wd in words:
        trial = (cur + " " + wd).strip()
        limit = widths[min(len(lines), len(widths) - 1)]
        if pdfmetrics.stringWidth(trial, font, size) <= limit:
            cur = trial
        else:
            lines.append(cur)
            cur = wd
    if cur:
        lines.append(cur)
    return lines


def text_in_box(c, x0, y0, x1, y1, text, size=11, font="LS", color=black, pad=8,
                max_lines=2):
    width = (x1 - x0 - 2 * pad) * S
    lines = wrap(text, font, size, [width])[:max_lines]
    c.setFont(font, size)
    c.setFillColor(color)
    line_h = size * 1.25
    total = line_h * len(lines)
    top = Y((y0 + y1) / 2) + total / 2 - size * 0.95
    for i, ln in enumerate(lines):
        c.drawString(X(x0 + pad), top - i * line_h, ln)
    c.setFillColor(black)


def placeholder(c, x0, y0, x1, y1, text):
    text_in_box(c, x0, y0, x1, y1, text, size=10.5, font="LSI", color=GREY)


def draw_order(c, o, idx, total):
    # --- heading outside the form (what this payment is for)
    owner = "УКИМ" if o["budget_account"] == "160010368978818" else "ФИНКИ"
    amount = f"{o['amount']} ден." if o["amount"] else "износот го внесува студентот"
    c.setFillColor(black)
    c.setFont("LSB", 20)
    c.drawString(X(0), PAGE_H - 36, f"Уплатница: {o['label']}")
    c.setFont("LS", 10)
    c.setFillColor(GREY)
    c.drawString(X(0), PAGE_H - 54,
                 f"Уплата на сметката на {owner}  ·  {amount}  ·  образец КТБ (замена за ПП50)")
    c.drawRightString(X(FORM_W_PX), PAGE_H - 36, f"{idx} / {total}")
    c.setFillColor(black)

    # --- outer frame
    rect(c, 0, 0, FORM_W_PX, FORM_H_PX, lw=1.0)

    # --- provider info / logo area (top-left) – left for the bank, as in the template
    rect(c, 30, 14, 607, 70, lw=0.6, dash=(2, 2), color=LIGHT)
    c.setFont("LSI", 7.5)
    c.setFillColor(LIGHT)
    c.drawString(X(38), Y(46), "Информации за и лого на давателот на платежни услуги")
    c.setFillColor(black)

    # --- title box (top-right, bold)
    rect(c, 643, 6, 1217, 64)
    c.setFont("LSB", 12.5)
    c.drawCentredString(X(930), Y(30), "Платен налог")
    c.drawCentredString(X(930), Y(54), "Кредитен трансфер кон буџетските корисници - КТБ")

    # ================= LEFT COLUMN =================
    label(c, 33, 95, "Наименување на плаќачот")
    rect(c, 33, 102, 607, 164)
    if o["payer_name"]:
        text_in_box(c, 33, 102, 607, 164, o["payer_name"])
    else:
        placeholder(c, 33, 102, 607, 164, "Име и презиме на студентот")

    label(c, 33, 197, "Платежна сметка на плаќачот")
    cells(c, 33, 202, 148, 245, 4, "MK07", size=14.5)
    cells(c, 176, 202, 607, 245, 15, "")

    label(c, 33, 277, "Даночен број на плаќачот")
    rect(c, 33, 283, 607, 326)
    if o["payer_tax_no"]:
        text_in_box(c, 33, 283, 607, 326, o["payer_tax_no"])
    else:
        placeholder(c, 33, 283, 607, 326, "ЕМБГ на студентот")

    label(c, 35, 357, "Опис на плаќањето (информација од плаќачот за примачот)")
    label(c, 528, 357, "Шифра")
    # three description rows; first row shares space with the 4-cell Шифра box
    rect(c, 35, 363, 607, 406)
    rect(c, 35, 406, 607, 449)
    rect(c, 35, 449, 607, 492)
    cells(c, 491, 363, 607, 406, 4, o["sifra"], size=13, font="LSB")
    opis = o["opis"]
    assert len(opis) <= 140, f"Опис too long ({len(opis)})"
    pad = 8
    w_first = (491 - 35 - 2 * pad) * S
    w_full = (607 - 35 - 2 * pad) * S
    lines = wrap(opis, "LS", 11, [w_first, w_full, w_full])
    assert len(lines) <= 3, "Опис does not fit in three rows"
    c.setFont("LS", 11)
    for i, ln in enumerate(lines):
        row_mid = 363 + 43 * i + 21.5
        c.drawString(X(35 + pad), Y(row_mid) - 11 * 0.35, ln)

    label(c, 33, 524, "Датум на поднесувањето")
    rect(c, 33, 530, 262, 572)
    label(c, 378, 524, "Датум (валута) на извршувањето")
    rect(c, 376, 530, 606, 572)

    label(c, 33, 604, "Потпис на плаќачот")
    rect(c, 33, 610, 607, 690)

    # ================= RIGHT COLUMN =================
    label(c, 643, 95, "Наименување на примачот")
    rect(c, 643, 102, 1217, 164)
    text_in_box(c, 643, 102, 1217, 164, o["payee_name"], size=11)

    label(c, 643, 197, "Платежна сметка на примачот")
    cells(c, 643, 202, 758, 245, 4, "MK07", size=14.5)
    cells(c, 787, 202, 1217, 245, 15, o["payee_account"])

    label(c, 643, 278, "Износ")
    rect(c, 643, 283, 1217, 326)
    rect(c, 643, 283, 757, 326)
    c.setFont("LSB", 17)
    c.drawCentredString(X(700), Y(304.5) - 17 * 0.35, "MKD")
    if o["amount"]:
        c.setFont("LSB", 14)
        c.drawRightString(X(1205), Y(304.5) - 14 * 0.35, "**" + o["amount"])

    label(c, 643, 359, "Уплатна сметка")
    rect(c, 643, 364, 799, 406)
    rect(c, 799, 364, 955, 406)
    rect(c, 955, 364, 1217, 406)
    if o["uplatna_smetka"]:
        u = o["uplatna_smetka"]
        for (a, b), part in zip([(643, 799), (799, 955), (955, 1217)],
                                [u[:3], u[3:6], u[6:]]):
            text_in_box(c, a, 364, b, 406, part, size=12)

    label(c, 643, 443, "Платежна сметка на буџетскиот корисник")
    rect(c, 643, 449, 1217, 492)
    if o["budget_account"]:
        c.setFont("LS", 13)
        c.drawString(X(655), Y(470.5) - 13 * 0.35, " ".join(o["budget_account"]))

    label(c, 643, 524, "Приходна шифра и програма")
    cells(c, 643, 530, 815, 572, 6, o["prihodna_sifra"])
    cells(c, 828, 530, 886, 572, 2, o["programa"])
    label(c, 908, 524, "Назив на платниот систем")
    rect(c, 908, 530, 1216, 572)

    label(c, 643, 604, "Место за заверка на платниот налог")
    rect(c, 643, 610, 1217, 690)

    # footer
    c.setFont("LSB", 8.5)
    c.drawRightString(X(1215), Y(748), "Образец 7")


def main(src, out):
    orders = json.load(open(src, encoding="utf-8"))
    c = canvas.Canvas(out, pagesize=landscape(A4))
    c.setTitle("ФИНКИ / УКИМ – уплатници во нов образец КТБ")
    c.setAuthor("Конвертирано од ПП50")
    c.setSubject("Платен налог Кредитен трансфер кон буџетските корисници – КТБ")
    for i, o in enumerate(orders, 1):
        key = f"p{i}"
        c.bookmarkPage(key)
        c.addOutlineEntry(f"{i}. {o['label']}", key, level=0)
        draw_order(c, o, i, len(orders))
        c.showPage()
    c.save()
    print("wrote", out)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
