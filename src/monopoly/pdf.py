import logging
import re
from collections.abc import Iterable, Iterator, Sequence
from contextlib import suppress
from dataclasses import dataclass, field
from functools import cached_property
from io import BytesIO
from pathlib import Path
from typing import TYPE_CHECKING, NamedTuple

import pdftotext
from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from pymupdf import TEXTFLAGS_TEXT, Document, Page

from monopoly.exceptions import ExtractionError
from monopoly.identifiers import MetadataIdentifier

if TYPE_CHECKING:
    from monopoly.banks import BankBase

logger = logging.getLogger(__name__)

MIN_OCR_TEXT_LENGTH = 10


class MissingOCRError(ExtractionError):
    """Error that is raised when PDF does not contain any selectable text."""


class PdfPasswords(BaseSettings):
    """
    Pydantic model that automatically populates variables from a .env file.

    Also populates using environment variable called `PDF_PASSWORDS`.
    e.g. export PDF_PASSWORDS='["password123", "secretpass"]'.
    """

    pdf_passwords: list[SecretStr] = [SecretStr("")]
    model_config = SettingsConfigDict(env_file=".env", extra="allow")


@dataclass
class PdfPage:
    """Contains the raw text of a PDF page, and allows access to the raw text."""

    raw_text: str
    # The text of the whole page, where the bank's `page_bbox` leaves some out of `raw_text`.
    uncropped_text: str | None = None

    @property
    def full_text(self) -> str:
        return self.raw_text if self.uncropped_text is None else self.uncropped_text

    @cached_property
    def lines(self) -> list[str]:
        return self.raw_text.split("\n")


class LineMatch(NamedTuple):
    """A line that matched a pattern, and where it is."""

    page_num: int
    line_num: int
    match: re.Match


def search_lines(pages: Iterable[PdfPage], pattern: re.Pattern | None) -> Iterator[LineMatch]:
    """Yield each line that `pattern` matches, in reading order. No pattern matches nothing."""
    if pattern is None:
        return
    for page_num, page in enumerate(pages):
        for line_num, line in enumerate(page.lines):
            if match := pattern.search(line):
                yield LineMatch(page_num, line_num, match)


class WrongPasswordError(Exception):
    """Exception raised when an incorrect password is provided."""


class MissingPasswordError(Exception):
    """Exception raised when the document is encrypted, but no password is provided."""


class BadPasswordFormatError(Exception):
    """Exception raised passwords are not provided in a proper format."""


class PdfDocument(Document):
    """Handles logic related to the opening, unlocking, and storage of a PDF document."""

    def __init__(
        self,
        file_path: Path | None = None,
        file_bytes: bytes | BytesIO | None = None,
        passwords: list[SecretStr] | None = None,
    ):
        self.file_path = file_path
        self.file_bytes = file_bytes
        self.passwords = passwords or PdfPasswords().pdf_passwords

        if not any([self.file_path, self.file_bytes]):
            msg = "Either `file_path` or `file_bytes` must be passed"
            raise RuntimeError(msg)

        if self.file_path and self.file_bytes:
            msg = "Only one of `file_path` or `file_bytes` should be passed"
            raise RuntimeError(msg)

        args = {"filename": self.file_path, "stream": self.file_bytes}
        super().__init__(**args)

    @cached_property
    def metadata_identifier(self):
        return MetadataIdentifier(**self.metadata)

    def unlock_document(self):
        """Attempt to unlock the document using the provided passwords."""
        if not self.is_encrypted:
            return self

        if not self.passwords:
            msg = "No password found in PDF configuration"
            raise MissingPasswordError(msg)

        if not any(str(password) for password in self.passwords):
            msg = "Password in PDF configuration is empty"
            raise MissingPasswordError(msg)

        if not isinstance(self.passwords, list):
            msg = "Passwords should be stored in a list"
            raise BadPasswordFormatError(msg)

        if not all(isinstance(item, SecretStr) for item in self.passwords):
            msg = "Passwords should be stored as SecretStr"
            raise BadPasswordFormatError(msg)

        for password in self.passwords:
            if self.authenticate(password.get_secret_value()):
                logger.debug("Successfully authenticated with password")
                return self

        msg = f"Could not open document: {self.name}"
        raise WrongPasswordError(msg)

    @cached_property
    def raw_text(self) -> str:
        """Extracts and returns the text from the PDF."""
        return "".join(page.get_text() for page in self)


@dataclass
class TextFixtureSource:
    """
    Pre-extracted page text standing in for a source PDF.

    Backs `PdfParser.from_pages`: the text-fixture path has no PDF - and no PII -
    so the pages, metadata and originating path (a fixture directory) that a
    `PdfDocument` would otherwise supply are carried together here instead.
    """

    pages: list[PdfPage]
    metadata: MetadataIdentifier = field(default_factory=MetadataIdentifier)
    file_path: Path | None = None


class PdfParser:
    def __init__(
        self,
        bank: type["BankBase"],
        document: PdfDocument | None = None,
        ocr_engine: str | None = None,
        *,
        text_source: TextFixtureSource | None = None,
    ):
        """
        Class responsible for parsing PDFs and returning raw text.

        Supply a page source: a `document` (the normal path, which extracts text
        and metadata from the PDF), or a `text_source` built from pre-extracted
        page text (see `from_pages`). The page_range determines which pages are
        extracted; all pages are extracted by default.
        """
        if document is not None:
            metadata_identifier = document.metadata_identifier
        elif text_source is not None:
            metadata_identifier = text_source.metadata
        else:
            msg = "provide either a document or text_source"
            raise ValueError(msg)

        self.bank = bank
        self.document = document
        self.ocr_engine = ocr_engine
        self._text_source = text_source
        self.metadata_identifier = metadata_identifier

    @classmethod
    def from_pages(
        cls,
        bank: type["BankBase"],
        pages: Sequence["str | PdfPage"],
        *,
        metadata: MetadataIdentifier | None = None,
        file_path: Path | None = None,
    ) -> "PdfParser":
        """
        Build a parser from pre-extracted page text, bypassing PDF loading.

        Each item in `pages` may be a raw text string or an existing PdfPage.
        Used by text-based fixtures and the `build-fixture` CLI, where only the
        extracted (and redacted) text is available - not the original PDF.
        """
        pdf_pages = [page if isinstance(page, PdfPage) else PdfPage(page) for page in pages]
        source = TextFixtureSource(pdf_pages, metadata or MetadataIdentifier(), file_path)
        return cls(bank, text_source=source)

    @property
    def file_path(self) -> Path | None:
        """Path of the source PDF (or fixture directory), if one was supplied."""
        if self.document is not None:
            return self.document.file_path
        if self._text_source is not None:
            return self._text_source.file_path
        return None

    @property
    def pdf_config(self):
        return self.bank.pdf_config

    @cached_property
    def page_range(self):
        return slice(*self.pdf_config.page_range)

    @cached_property
    def page_bbox(self):
        return self.pdf_config.page_bbox

    @cached_property
    def pages(self):
        if self._text_source is not None:
            return self._text_source.pages
        return self._get_pages()

    def _get_pages(self) -> list[PdfPage]:
        logger.debug("Extracting text from PDF")
        document = self.document
        if document is None:
            msg = "Cannot extract pages: parser was built without a PDF document"
            raise RuntimeError(msg)

        if self.ocr_engine == "gemini":
            from monopoly.ocr import GeminiOcr

            gemini = GeminiOcr()
            return gemini.extract_pages(document)[self.page_range]

        num_pages = list(range(document.page_count))
        document.select(num_pages[self.page_range])

        uncropped: list[str] | list[None] = [None] * document.page_count
        if cropbox := self.page_bbox:
            # an extra, which must not cost the statement if it can't be read
            with suppress(RuntimeError):
                uncropped = self._to_text(document)
            logger.debug("Will crop pages with crop box %s and remove vertical text", cropbox)

        pages = []
        for page in document:
            if self.page_bbox:
                page.set_cropbox(cropbox)

            if self.pdf_config.remove_vertical_text:
                self._remove_vertical_text(page)

            pages.append(page)

        text = self._to_text(document)

        # assume PDF is missing OCR if text is less than 10 chars on every page
        if all(len(page) < MIN_OCR_TEXT_LENGTH for page in text):
            msg = "No selectable text found"
            raise MissingOCRError(msg)

        return [PdfPage(page, full) for page, full in zip(text, uncropped, strict=True)]

    @staticmethod
    def _to_text(document: PdfDocument) -> list[str]:
        """Return the text of each page, laid out as printed."""
        # certain statements requsire garbage collection, so that duplicate objects
        # do not cause pdftotext to fail due to missing xrefs/null values
        # however, setting `garbage=2` may cause issues with other statements
        # so an initial attempt should be made to run using `garbage=0`
        garbage_values = [0, 2]

        for garbage in garbage_values:
            try:
                pdf_byte_stream = BytesIO(document.tobytes(garbage=garbage))
                # pdftotext renders a page each time it is read, so read each one once
                return list(pdftotext.PDF(pdf_byte_stream, physical=True))
            # a two-attempt retry, not a hot loop
            except pdftotext.Error:
                continue
        msg = "Unable to retrieve pages"
        raise RuntimeError(msg)

    @staticmethod
    def _remove_vertical_text(page: Page):
        """
        Remove vertical text, based on writing direction (wdir).

        This helps avoid situations where the PDF is oddly parsed, due to vertical text
        inside the PDF.

        An example of vertical text breaking a transaction:
        ```
        'HEALTHY HARVEST CAFÉ SINGAPORE SG',
        'Co Reg No: 123456',
        '10 NOV 9.80',
        ```

        Note:
        ----
            The 'dir' key represents the tuple (cosine, sine) for the angle.
            If line["dir"] != (1, 0), the text of its spans is rotated.

        """
        for block in page.get_text("dict", flags=TEXTFLAGS_TEXT)["blocks"]:
            for line in block["lines"]:
                writing_direction = line["dir"]
                if writing_direction != (1, 0):
                    page.add_redact_annot(line["bbox"])
        page.apply_redactions(images=0)
        return page

    @staticmethod
    def apply_ocr(document: PdfDocument) -> PdfDocument:
        try:
            from ocrmypdf import Verbosity, configure_logging, ocr
            from ocrmypdf.exceptions import PriorOcrFoundError, TaggedPDFError
        except ImportError:
            logger.warning("ocrmypdf not installed, skipping OCR")
            return document

        try:
            logger.debug("Attempting to apply OCR on %s", document.name)
            original_metadata = document.metadata
            output_bytes = BytesIO()
            configure_logging(Verbosity.quiet)
            logging.getLogger("ocrmypdf").setLevel(logging.ERROR)
            ocr(
                BytesIO(document.tobytes()),
                output_bytes,
                language=["eng"],
                tesseract_config=["tesseract.cfg"],
                # the default rasterizer made OCR miss more transactions on HSBC statements
                rasterizer="ghostscript",
                progress_bar=False,
                optimize=0,
                fast_web_view=999999,
                output_type="pdf",
            )
        except (PriorOcrFoundError, TaggedPDFError) as err:
            logger.debug("OCR skipped: %s", str(err))
            return document

        logger.debug("OCR applied to %s", document.name)
        output_bytes.seek(0)
        ocr_document = PdfDocument(file_bytes=output_bytes)
        ocr_document.metadata = original_metadata
        ocr_document.file_path = document.file_path
        return ocr_document
