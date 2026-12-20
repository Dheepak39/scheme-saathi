"""HTTP-level protections: security headers and a simple per-client rate limit.

Phase 1 runs as a single process, so an in-memory limiter is enough. In production this
moves to the API gateway / WAF, alongside TLS, authentication for operator views and
centralised (content-free) audit logging.
"""

from __future__ import annotations

import time
from collections import defaultdict, deque

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Cache-Control": "no-store",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
}

LIMITS = {"/api/chat": 20, "/api/digilocker/fetch": 10}  # requests per minute per client


class SecurityMiddleware(BaseHTTPMiddleware):
    def __init__(self, app) -> None:
        super().__init__(app)
        self.hits: dict[tuple[str, str], deque[float]] = defaultdict(deque)

    async def dispatch(self, request: Request, call_next) -> Response:
        limit = LIMITS.get(request.url.path)
        if limit and request.method == "POST":
            key = (request.client.host if request.client else "unknown", request.url.path)
            now = time.monotonic()
            window = self.hits[key]
            while window and now - window[0] > 60:
                window.popleft()
            if len(window) >= limit:
                return JSONResponse({"detail": "Too many requests. Please wait a minute."}, status_code=429, headers=SECURITY_HEADERS)
            window.append(now)

        response = await call_next(request)
        response.headers.update(SECURITY_HEADERS)
        return response
