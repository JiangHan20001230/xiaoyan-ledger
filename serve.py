#!/usr/bin/env python3
"""Tiny zero-dependency static server for 小盐账本.

Usage:
  python3 serve.py            # listens on 0.0.0.0:4173
  python3 serve.py 8080       # choose another port

Open the printed link on this Mac, or the printed LAN link on a phone
connected to the same Wi-Fi.
"""

from __future__ import annotations

import argparse
import socket
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


ROOT = Path(__file__).resolve().parent


class Handler(SimpleHTTPRequestHandler):
    """Static file handler with no-cache HTML and quiet logs."""

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".webmanifest": "application/manifest+json; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".svg": "image/svg+xml",
        ".json": "application/json; charset=utf-8",
    }

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def log_message(self, format: str, *args) -> None:  # noqa: A002
        # Keep terminal output focused on access links; uncomment for debugging.
        # print("%s - %s" % (self.address_string(), format % args))
        return


def lan_ip() -> str | None:
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.settimeout(0.7)
        sock.connect(("1.1.1.1", 80))
        ip = sock.getsockname()[0]
        return None if ip.startswith("127.") else ip
    except OSError:
        return None
    finally:
        sock.close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Local server for 小盐账本")
    parser.add_argument("port", nargs="?", type=int, default=4173)
    parser.add_argument("--host", default="0.0.0.0")
    args = parser.parse_args()

    handler = partial(Handler, directory=str(ROOT))
    server = ThreadingHTTPServer((args.host, args.port), handler)
    ip = lan_ip()
    print()
    print("  小盐账本 · 把每一笔小日子记下来")
    print("  ------------------------------------")
    print(f"  本机打开：http://127.0.0.1:{args.port}/")
    if ip:
        print(f"  手机打开：http://{ip}:{args.port}/  （与这台 Mac 在同一个 Wi-Fi）")
    print("  Ctrl+C 结束服务器")
    print()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n  已关闭小盐账本本地服务器。")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
