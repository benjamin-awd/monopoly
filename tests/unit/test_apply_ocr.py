from io import BytesIO
from pathlib import Path

import pymupdf
import pytest

from monopoly.pdf import PdfDocument, PdfParser

exceptions = pytest.importorskip("ocrmypdf.exceptions")


@pytest.fixture
def scanned_document() -> PdfDocument:
    """Build a one-page PDF that holds only an image of some text."""
    source = pymupdf.open()
    source.new_page().insert_text((72, 100), "HEALTHY HARVEST CAFE", fontsize=14)
    scan = pymupdf.open()
    page = scan.new_page()
    page.insert_image(page.rect, pixmap=source[0].get_pixmap(dpi=200))
    return PdfDocument(file_bytes=BytesIO(scan.tobytes()))


def test_apply_ocr_with_real_ocrmypdf(scanned_document: PdfDocument):
    """Call ocrmypdf unmocked, so that an argument it no longer accepts fails here."""
    try:
        document = PdfParser.apply_ocr(scanned_document)
    except exceptions.MissingDependencyError:
        # ocrmypdf validates its arguments before it looks for tesseract
        pytest.skip("arguments accepted, but tesseract is not installed")

    assert "HEALTHY HARVEST CAFE" in " ".join(document[0].get_text().split())


def test_apply_ocr_keeps_the_file_path(monkeypatch: pytest.MonkeyPatch):
    """The path names the output with `--preserve-filename`, and can supply the statement date."""
    monkeypatch.setattr("ocrmypdf.ocr", lambda source, output, **_: output.write(source.read()))
    path = Path("src/monopoly/examples/example_statement.pdf")

    assert PdfParser.apply_ocr(PdfDocument(path)).file_path == path
