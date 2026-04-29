#!/usr/bin/env python3
"""
Serve the built site from ./public (run `npm run build` first).
Maps / → index.html (Mood → Motion demo).
"""
from __future__ import annotations

import argparse
import http.server
import os
import socketserver
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent / "public"


class RootIndexHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self) -> None:  # noqa: N802
        u = urlparse(self.path)
        if u.path in ("", "/"):
            self.path = "/index.html" + (f"?{u.query}" if u.query else "")
        return super().do_GET()


def main() -> None:
    p = argparse.ArgumentParser(description="Serve moodtomotion from ./public")
    p.add_argument(
        "port",
        type=int,
        nargs="?",
        default=int(os.environ.get("PORT", "8765")),
        help="Listen port (default: PORT env or 8765)",
    )
    args = p.parse_args()
    if not ROOT.is_dir():
        raise SystemExit(f"Missing {ROOT}. Run: npm run build")
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", args.port), RootIndexHandler) as httpd:
        print(f"Serving {ROOT}")
        print(f"  http://127.0.0.1:{args.port}/  → Mood → Motion demo")
        httpd.serve_forever()


if __name__ == "__main__":
    main()
