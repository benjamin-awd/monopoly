"""Shared setup for Gemini-backed LLM features (extraction and OCR)."""

from typing import Any

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from pymupdf import Page


class MissingApiKeyError(Exception):
    """Raised when a required API key is not configured."""


class GeminiSettings(BaseSettings):
    google_api_key: SecretStr | None = None
    model_config = SettingsConfigDict(env_file=".env", extra="allow")


def create_client(api_key: str | None = None) -> Any:
    """Return a Gemini client, using `GOOGLE_API_KEY` if no key is passed."""
    try:
        from google import genai
    except ImportError:
        msg = "google-genai is not installed. Install it with: pip install monopoly-core[gemini]"
        raise ImportError(msg) from None

    settings = GeminiSettings()
    key = api_key or (settings.google_api_key.get_secret_value() if settings.google_api_key else None)

    if not key:
        msg = "Google API key not found. Set GOOGLE_API_KEY environment variable or add it to your .env file."
        raise MissingApiKeyError(msg)

    return genai.Client(api_key=key)


def page_to_part(page: Page) -> Any:
    """Render a PDF page as an image to send to Gemini."""
    from google.genai import types

    return types.Part.from_bytes(data=page.get_pixmap(dpi=300).tobytes("png"), mime_type="image/png")
