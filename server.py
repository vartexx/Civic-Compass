from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os


class AppHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        if self.path in {"", "/"}:
            self.path = "/index.html"
        return super().do_GET()


def main():
    port = int(os.environ.get("PORT", "4173"))
    server = ThreadingHTTPServer(("0.0.0.0", port), AppHandler)
    print(f"Serving Civic Compass on http://0.0.0.0:{port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
