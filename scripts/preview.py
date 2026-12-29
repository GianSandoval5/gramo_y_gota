"""Vista previa de Expo Web, limitada a loopback y al recurso de catas."""
import http.server
import re
import urllib.error
import urllib.request
from pathlib import Path

DIST = Path(__file__).resolve().parents[1] / "web-preview"
ORIGIN = "http://127.0.0.1:8088"
RESOURCE = re.compile(r"/api/brews(?:/[A-Za-z0-9_-]{1,80})?")


class Preview(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def list_directory(self, path):
        self.send_error(404)

    def proxy(self):
        if self.headers.get("Host") != "127.0.0.1:8088":
            return self.send_error(403)
        if self.command != "GET" and self.headers.get("Origin") != ORIGIN:
            return self.send_error(403)
        if not RESOURCE.fullmatch(self.path):
            return self.send_error(404)
        size = self.headers.get("Content-Length", "0")
        if not size.isdigit() or len(size) > 5 or int(size) > 8192:
            return self.send_error(413)
        payload = self.rfile.read(int(size)) if self.command == "PUT" else None
        req = urllib.request.Request("http://127.0.0.1:4566" + self.path,
                                     method=self.command, data=payload,
                                     headers={"Content-Type": "application/json"})
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        try:
            with opener.open(req, timeout=5) as response:
                data = response.read()
                self.send_response(response.status)
                self.send_header("Content-Type", "application/json")
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                self.wfile.write(data)
        except urllib.error.HTTPError as error:
            self.send_error(error.code)
        except OSError:
            self.send_error(502, "Inicia MobileLab en el puerto 4566")

    def do_GET(self):
        if self.path.startswith("/api/"):
            return self.proxy()
        super().do_GET()

    do_PUT = do_DELETE = proxy


if __name__ == "__main__":
    if not (DIST / "index.html").is_file():
        raise SystemExit("Exporta primero Expo Web a web-preview")
    with http.server.ThreadingHTTPServer(("127.0.0.1", 8088), Preview) as server:
        print(ORIGIN, flush=True)
        server.serve_forever()
