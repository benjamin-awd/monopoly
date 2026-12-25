import logging

from monopoly.llm import MissingApiKeyError, create_client, page_to_part
from monopoly.pdf import PdfDocument, PdfPage

__all__ = ["GeminiOcr", "MissingApiKeyError"]

logger = logging.getLogger(__name__)

EXTRACTION_PROMPT = (
    "Extract all text from this image exactly as it appears. "
    "Preserve the original layout, spacing, and line breaks. "
    "Do not add any commentary, headers, or formatting. "
    "Return only the raw text content."
)


class GeminiOcr:
    def __init__(self, api_key: str | None = None):
        self.client = create_client(api_key)
        self.model = "gemini-2.0-flash"

    def extract_pages(self, document: PdfDocument) -> list[PdfPage]:
        from google.genai import types

        pages = []
        for page_num, page in enumerate(document):
            logger.debug("Extracting text from page %d via Gemini", page_num + 1)

            response = self.client.models.generate_content(
                model=self.model,
                contents=types.Content(
                    parts=[
                        page_to_part(page),
                        types.Part.from_text(text=EXTRACTION_PROMPT),
                    ]
                ),
            )

            text = response.text or ""
            if not text.strip():
                logger.warning("Gemini returned empty text for page %d", page_num + 1)

            pages.append(PdfPage(raw_text=text))

        return pages
