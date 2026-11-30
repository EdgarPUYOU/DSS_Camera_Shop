"""Serve the Focus web app and its local Python decision-scoring API."""

from __future__ import annotations

import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen

from algorithms import calculate
from gdss import calculate_group


ROOT = Path(__file__).resolve().parent
MAX_REQUEST_BYTES = 2_000_000
STATIC_EXTENSIONS = {".html", ".css", ".js", ".jpg", ".jpeg", ".png", ".webp", ".svg"}


class LLMProviderError(Exception):
    """Raised when an opted-in OpenAI request cannot be completed."""


class FocusHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self) -> None:
        if self.path == "/api/health":
            self._send_json(200, {"status": "ok"})
            return
        requested_path = urlsplit(self.path).path
        if requested_path == "/":
            self.path = "/index.html"
            requested_path = "/index.html"
        static_path = (ROOT / unquote(requested_path).lstrip("/")).resolve()
        if (
            static_path == ROOT
            or ROOT not in static_path.parents
            or static_path.suffix.lower() not in STATIC_EXTENSIONS
            or not static_path.is_file()
        ):
            self.send_error(404)
            return
        super().do_GET()

    def do_POST(self) -> None:
        if self.path not in {"/api/calculate", "/api/group-calculate", "/api/llm-explain"}:
            self._send_json(404, {"error": "Not found."})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > MAX_REQUEST_BYTES:
                raise ValueError("Request body must be between 1 byte and 2 MB.")
            request = json.loads(self.rfile.read(length))
            if not isinstance(request, dict):
                raise ValueError("Request body must be a JSON object.")
            if self.path == "/api/llm-explain":
                result = self._request_openai(request)
            else:
                result = calculate_group(request) if self.path == "/api/group-calculate" else calculate(request)
        except (json.JSONDecodeError, UnicodeDecodeError, ValueError) as error:
            self._send_json(400, {"error": str(error)})
            return
        except LLMProviderError as error:
            self._send_json(502, {"error": str(error)})
            return
        self._send_json(200, result)

    def _request_openai(self, payload: dict[str, Any]) -> dict[str, str]:
        if payload.get("consent") is not True:
            raise ValueError("Explicit consent is required before sending data to OpenAI.")
        api_key = payload.get("api_key")
        question = payload.get("question")
        context = payload.get("context")
        if not isinstance(api_key, str) or not 20 <= len(api_key) <= 512 or any(ord(char) < 32 for char in api_key):
            raise ValueError("Enter a valid OpenAI API key.")
        if not isinstance(question, str) or not question.strip() or len(question) > 500:
            raise ValueError("Question must be between 1 and 500 characters.")
        if not isinstance(context, dict):
            raise ValueError("Recommendation context must be a JSON object.")
        context_json = json.dumps(context, ensure_ascii=False, allow_nan=False)
        if len(context_json) > 40_000:
            raise ValueError("Recommendation context is too large to send.")
        request_body = json.dumps({
            "model": "gpt-4o-mini",
            "temperature": 0.2,
            "max_tokens": 450,
            "messages": [
                {
                    "role": "system",
                    "content": (
                        "You are Focus, a camera recommendation explainer. Use only the supplied "
                        "decision data; do not invent specifications, prices, or facts. Explain "
                        "method differences and uncertainty clearly. Reply in the same language as "
                        "the user's question and keep the answer concise."
                    ),
                },
                {
                    "role": "user",
                    "content": f"Decision data:\n{context_json}\n\nQuestion:\n{question.strip()}",
                },
            ],
        }).encode("utf-8")
        request = Request(
            "https://api.openai.com/v1/chat/completions",
            data=request_body,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            method="POST",
        )
        try:
            with urlopen(request, timeout=25) as response:
                provider_result = json.loads(response.read())
        except HTTPError as error:
            raise LLMProviderError(
                f"OpenAI rejected the request (HTTP {error.code}); check the key and account access."
            ) from error
        except URLError as error:
            raise LLMProviderError("Could not connect to OpenAI; the offline explanation remains available.") from error
        except TimeoutError as error:
            raise LLMProviderError("OpenAI request timed out; the offline explanation remains available.") from error
        except json.JSONDecodeError as error:
            raise LLMProviderError("OpenAI returned an unreadable response.") from error
        try:
            reply = provider_result["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError) as error:
            raise LLMProviderError("OpenAI response did not contain an explanation.") from error
        if not isinstance(reply, str) or not reply.strip():
            raise LLMProviderError("OpenAI returned an empty explanation.")
        return {"reply": reply.strip()[:6000]}

    def _send_json(self, status: int, payload: dict[str, Any]) -> None:
        body = json.dumps(payload, allow_nan=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format_string: str, *args: Any) -> None:
        print("%s - %s" % (self.address_string(), format_string % args))


def main() -> None:
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8000"))
    address = (host, port)
    with ThreadingHTTPServer(address, FocusHandler) as server:
        print(f"Focus is running at http://{host}:{port} (Ctrl+C to stop)")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nStopping Focus.")


if __name__ == "__main__":
    main()
