"""Check provider connectivity without printing credentials or error response bodies."""
import asyncio
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "ai-service"))
import httpx2 as httpx
from app.core.config import Settings
from app.services.providers import RedactedHeader


async def main():
    settings = Settings()
    key = settings.provider_api_key
    if not key:
        print(json.dumps({"configured": False})); return
    try:
        async with httpx.AsyncClient(follow_redirects=False) as client:
            response = await client.get("https://generativelanguage.googleapis.com/v1beta/models", headers={"x-goog-api-key": RedactedHeader(key.get_secret_value())}, timeout=20)
            names = []
            if response.status_code == 200:
                names = [model["name"].removeprefix("models/") for model in response.json().get("models", []) if model.get("name", "").startswith("models/gemini-") and "generateContent" in model.get("supportedGenerationMethods", [])]
            print(json.dumps({"status": response.status_code, "availableModels": names[:40]}))
    except (httpx.HTTPError, ValueError):
        print(json.dumps({"connected": False, "message": "Provider connection failed; no credential data displayed."}))


asyncio.run(main())
