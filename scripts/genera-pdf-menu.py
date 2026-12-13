#!/usr/bin/env python3
"""Build the large-print menu PDF from its published HTML, without copied recipes.

Run from any directory with Python 3, lxml, ReportLab, Pillow and PyMuPDF:
    python3 scripts/genera-pdf-menu.py
    python3 scripts/genera-pdf-menu.py --check

For byte-for-byte reproduction, set SOURCE_DATE_EPOCH to a fixed Unix timestamp
for both runs. Otherwise the PDF records its actual generation time.

The HTML supplies every editorial paragraph, recipe, ingredient, number, source
and photograph. This script supplies only print layout and navigation. It checks
the text of each source block after reopening the generated PDF. It does not
recalculate nutritional values or certify dietary suitability. Visual inspection
of every rendered page remains necessary after changing content or this layout.
"""

from __future__ import annotations

import argparse
from collections import Counter
from html import escape
from io import BytesIO
from pathlib import Path
import re
from urllib.parse import urljoin

import fitz
from lxml import html
from PIL import Image as PILImage
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    Image,
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_HTML = ROOT / "menu-mediterraneo-14-20-dicembre-2026.html"
DEFAULT_PDF = ROOT / "download/Per-Me-Menu-14-20-dicembre-2026.pdf"
SITE = "https://cpcpcp106-coder.github.io/Per-Me/"
INK = colors.HexColor("#172624")
GREEN = colors.HexColor("#145D4B")
PALE = colors.HexColor("#F0F6F2")
BORDER = colors.HexColor("#B3C9BD")
PAGE_WIDTH, PAGE_HEIGHT = A4
MARGIN = 44
WIDTH = PAGE_WIDTH - MARGIN * 2


def normalize(text: str) -> str:
    """Ignore layout whitespace, discretionary hyphens and typographic dashes."""
    return re.sub(r"\s+", "", text).replace("\u00ad", "").translate(
        str.maketrans({"\u2011": "-", "\u2013": "-", "\u2014": "-"})
    )


def plain(text: str | None) -> str:
    return escape(text or "").replace("\u2011", "-")


def register_fonts(font_dir: Path) -> None:
    for name, filename in (
        ("MenuSans", "DejaVuSans.ttf"),
        ("MenuSans-Bold", "DejaVuSans-Bold.ttf"),
        ("MenuSans-Oblique", "DejaVuSans-Oblique.ttf"),
        ("MenuSans-BoldOblique", "DejaVuSans-BoldOblique.ttf"),
    ):
        path = font_dir / filename
        if not path.is_file():
            raise FileNotFoundError(f"Font missing: {path}; use --font-dir")
        pdfmetrics.registerFont(TTFont(name, str(path)))
    pdfmetrics.registerFontFamily(
        "MenuSans", normal="MenuSans", bold="MenuSans-Bold",
        italic="MenuSans-Oblique", boldItalic="MenuSans-BoldOblique",
    )


def styles() -> dict[str, ParagraphStyle]:
    base = dict(fontName="MenuSans", fontSize=16, leading=22,
                textColor=INK, spaceAfter=9, allowWidows=0, allowOrphans=0)
    result = {"body": ParagraphStyle("body", **base)}
    for name, overrides in {
        "title": dict(fontName="MenuSans-Bold", fontSize=28, leading=33,
                      textColor=GREEN, spaceAfter=16, keepWithNext=True),
        "h2": dict(fontName="MenuSans-Bold", fontSize=23, leading=29,
                   textColor=GREEN, spaceAfter=15, keepWithNext=True),
        "h3": dict(fontName="MenuSans-Bold", fontSize=20, leading=26,
                   textColor=GREEN, spaceBefore=10, spaceAfter=10, keepWithNext=True),
        "caption": dict(fontSize=16, leading=21, spaceAfter=10),
        "cell": dict(fontSize=16, leading=21, spaceAfter=3),
        "cell-head": dict(fontName="MenuSans-Bold", fontSize=16, leading=21,
                          spaceAfter=0, textColor=colors.white),
        "list": dict(leftIndent=15, firstLineIndent=-12, spaceAfter=6),
        "step": dict(leftIndent=20, firstLineIndent=-20, spaceAfter=9),
        "nutrition": dict(fontName="MenuSans-Bold", textColor=GREEN),
        "conservation": dict(backColor=PALE, borderColor=BORDER, borderWidth=1,
                             borderPadding=12, spaceBefore=15, spaceAfter=18),
    }.items():
        merged = {**base, **overrides}
        result[name] = ParagraphStyle(name, **merged)
    return result


class MenuBuilder:
    def __init__(self, source: Path, sheet: dict[str, ParagraphStyle]):
        self.source = source
        self.tree = html.fromstring(source.read_text(encoding="utf-8"))
        self.article = self.tree.xpath('//main/article[contains(@class,"menu-content")]')[0]
        self.sheet = sheet
        self.units: list[str] = []
        self.links: list[str] = []

    def inline(self, node) -> str:
        result = plain(node.text)
        for child in node:
            body = self.inline(child)
            tag = child.tag.lower() if isinstance(child.tag, str) else ""
            if tag in ("strong", "b"):
                result += f"<b>{body}</b>"
            elif tag in ("em", "i"):
                result += f"<i>{body}</i>"
            elif tag == "br":
                result += "<br/>"
            elif tag == "a":
                target = child.get("href", "")
                href = target if target.startswith("#") else urljoin(SITE, target)
                self.links.append(href)
                result += f'<link href="{escape(href, quote=True)}" color="#124B80"><u>{body}</u></link>'
            else:
                result += body
            result += plain(child.tail)
        return result

    def paragraph(self, node, style: str = "body", prefix: str = "") -> Paragraph:
        self.units.append(node.text_content())
        anchor = f'<a name="{escape(node.get("id"), quote=True)}"/>' if node.get("id") else ""
        return Paragraph(anchor + prefix + self.inline(node), self.sheet[style])

    def table(self, node) -> Table:
        rows = []
        for row in node.xpath('./thead/tr|./tbody/tr'):
            header = row.getparent().tag == "thead"
            cells = []
            for cell in row:
                if cell.tag not in ("td", "th"):
                    continue
                self.units.append(cell.text_content())
                chunks = []
                if cell.text:
                    chunks.append(Paragraph(plain(cell.text), self.sheet["cell-head" if header else "cell"]))
                if len(cell):
                    # Preserve meal paragraph breaks instead of concatenating divs.
                    if any(c.tag in ("div", "p") for c in cell):
                        for item in cell:
                            chunks.append(Paragraph(self.inline(item), self.sheet["cell-head" if header else "cell"]))
                            if item.tail and item.tail.strip():
                                chunks.append(Paragraph(plain(item.tail), self.sheet["cell"]))
                            if item.tag == "div":
                                chunks.append(Spacer(1, 5))
                    else:
                        chunks = [Paragraph(self.inline(cell), self.sheet["cell-head" if header else "cell"])]
                cells.append(chunks or [Paragraph("", self.sheet["cell"])])
            rows.append(cells)
        count = len(rows[0])
        if count == 2:
            widths = [132, WIDTH - 132]
        elif "sources" in (node.get("class") or "").split():
            widths = [WIDTH * .52, WIDTH * .16, WIDTH * .32]
        else:
            widths = [WIDTH * .36, WIDTH * .24, WIDTH * .40]
        table = Table(rows, colWidths=widths, repeatRows=1, hAlign="LEFT")
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), GREEN),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, PALE]),
            ("BOX", (0, 0), (-1, -1), .6, BORDER),
            ("INNERGRID", (0, 0), (-1, -1), .35, BORDER),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ("TOPPADDING", (0, 0), (-1, -1), 9),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
        ]))
        return table

    def figure(self, node) -> list:
        image = node.find("img")
        if image is None:
            return []
        path = (self.source.parent / image.get("src")).resolve()
        with PILImage.open(path) as photo:
            ratio = photo.height / photo.width
            # Embed the existing photograph efficiently; never modify its asset.
            data = BytesIO()
            photo.convert("RGB").save(data, format="JPEG", quality=90)
            data.seek(0)
        width = 300
        picture = Image(data, width=width, height=width * ratio, hAlign="LEFT")
        caption = node.find("figcaption")
        return [KeepTogether([picture, Spacer(1, 6)] +
                             ([self.paragraph(caption, "caption")] if caption is not None else []))]

    def block(self, node) -> list:
        tag = node.tag.lower() if isinstance(node.tag, str) else ""
        css = (node.get("class") or "").split()
        if tag in ("h1", "h2", "h3"):
            return [self.paragraph(node, {"h1": "title", "h2": "h2", "h3": "h3"}[tag])]
        if tag == "p":
            if "actions" in css:
                return []  # Web controls; a PDF must not link to itself.
            style = "nutrition" if "nutrition" in css else "body"
            if node.text_content().startswith("Prepara il riso al momento."):
                style = "conservation"
            return [self.paragraph(node, style)]
        if tag in ("ul", "ol"):
            return [self.paragraph(item, "step" if tag == "ol" else "list",
                                   f"{i}. " if tag == "ol" else "• ")
                    for i, item in enumerate(node.findall("li"), start=1)]
        if tag == "table":
            return [self.table(node), Spacer(1, 12)]
        if tag == "figure":
            return self.figure(node)
        if tag == "nav":
            return []
        result = []
        if node.get("id"):
            result.append(Paragraph(f'<a name="{escape(node.get("id"), quote=True)}"/>', self.sheet["body"]))
        for child in node:
            result.extend(self.block(child))
        return result

    def story(self) -> list:
        story = []
        introduction = self.article.xpath('./div[contains(@class,"menu-introduction")]')[0]
        preparation = []
        # Move the source's longer practical notes under its existing heading.
        # The cover keeps the photo, attribution and navigation together.
        for node in introduction:
            if node.tag == "p" and node.text_content().startswith((
                "Base:", "Questa è una proposta", "Ingredienti comuni",
            )):
                preparation.append(node)
            else:
                story.extend(self.block(node))
        story.append(Paragraph(
            '<link href="https://www.facebook.com/PerMeGuide/" color="#124B80"><u>Segui Per Me su Facebook</u></link>',
            self.sheet["body"],
        ))
        nav = introduction.find("nav")
        if nav is not None:
            for link in nav.findall("a"):
                self.units.append(link.text_content())
                story.append(Paragraph(
                    f'<link href="{escape(link.get("href"), quote=True)}" color="#124B80"><u>{plain(link.text_content())}</u></link>',
                    self.sheet["body"],
                ))
        for index, section in enumerate(self.article.findall("section")):
            story.append(PageBreak())
            if section.get("id"):
                story.append(Paragraph(f'<a name="{section.get("id")}"/>', self.sheet["body"]))
            for node in section:
                if node.tag == "article" and "recipe" in (node.get("class") or "").split():
                    story.append(KeepTogether(self.block(node)))
                    story.append(Spacer(1, 12))
                elif node.tag == "h3" and node.text_content().startswith("Usare gli avanzi"):
                    story.append(PageBreak())
                    story.extend(self.block(node))
                else:
                    story.extend(self.block(node))
                if index == 0 and node.tag == "h2":
                    for note in preparation:
                        story.extend(self.block(note))
        footer = self.article.xpath('./div[contains(@class,"menu-footer")]')
        if footer:
            for node in footer[0]:
                if node.tag == "p" and not node.xpath('.//a[@href="#"]'):
                    story.extend(self.block(node))
        story.extend([
            Spacer(1, 12),
            Paragraph('Guida online e aggiornamenti:<br/>'
                      f'<link href="{SITE}{self.source.name}" color="#124B80"><u>{SITE}{self.source.name}</u></link>',
                      self.sheet["body"]),
            Paragraph('<link href="https://www.facebook.com/PerMeGuide/" color="#124B80"><u>Apri la Pagina Facebook Per Me Guide</u></link>',
                      self.sheet["body"]),
        ])
        return story

    def verify(self, output: Path) -> dict:
        pdf = fitz.open(output)
        text = "\n".join(page.get_text() for page in pdf)
        # Footers may occur inside extracted paragraphs across page boundaries.
        text = re.sub(r"Per Me - Menù 14-20 dicembre 2026\s*\d+\s*", "", text)
        normalized = normalize(text)
        missing = [unit for unit in self.units if normalize(unit) not in normalized]
        if missing:
            raise ValueError(f"PDF text differs from {len(missing)} source blocks: {missing[:3]!r}")
        links = [link for page in pdf for link in page.get_links()]
        fonts = Counter(round(span["size"], 1)
                        for page in pdf for block in page.get_text("dict")["blocks"] if "lines" in block
                        for line in block["lines"] for span in line["spans"])
        return {"pages": len(pdf), "source_blocks_verified": len(self.units),
                "link_annotations": len(links), "font_sizes_pt": dict(fonts)}


def decorate(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(BORDER)
    canvas.line(MARGIN, 37, PAGE_WIDTH - MARGIN, 37)
    canvas.setFillColor(INK)
    canvas.setFont("MenuSans", 9)
    canvas.drawString(MARGIN, 24, "Per Me - Menù 14-20 dicembre 2026")
    canvas.drawRightString(PAGE_WIDTH - MARGIN, 24, str(doc.page))
    canvas.restoreState()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--html", type=Path, default=DEFAULT_HTML)
    parser.add_argument("--output", type=Path, default=DEFAULT_PDF)
    parser.add_argument("--font-dir", type=Path, default=Path("/usr/share/fonts/truetype/dejavu"))
    parser.add_argument("--check", action="store_true",
                        help="Verifica il PDF esistente contro l’HTML senza riscriverlo")
    args = parser.parse_args()
    register_fonts(args.font_dir)
    builder = MenuBuilder(args.html.resolve(), styles())
    story = builder.story()
    if args.check:
        print(builder.verify(args.output))
        return
    args.output.parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(
        str(args.output), pagesize=A4, rightMargin=MARGIN, leftMargin=MARGIN,
        topMargin=40, bottomMargin=52, pageCompression=1,
        title="Per Me - Menù 14-20 dicembre 2026", author="Per Me",
        subject="Menù e lista della spesa a caratteri grandi; fonte unica HTML",
    )
    doc.build(story, onFirstPage=decorate, onLaterPages=decorate)
    print(builder.verify(args.output))


if __name__ == "__main__":
    main()
