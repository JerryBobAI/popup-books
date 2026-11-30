#!/usr/bin/env python3
"""静态服务(带 no-cache 头), 顶替裸 http.server: 改完 html 浏览器不再拿旧缓存。

用法: python3 tools/serve_nc.py <port> <root_dir>   (bind 0.0.0.0, 局域网可访问)
"""
import http.server
import socketserver
import sys

port, root = int(sys.argv[1]), sys.argv[2]


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=root, **kw)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        super().end_headers()


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True


if __name__ == '__main__':
    with Server(('0.0.0.0', port), Handler) as s:
        print(f'serving {root} on 0.0.0.0:{port} (no-cache)')
        s.serve_forever()
