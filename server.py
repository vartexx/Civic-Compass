from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from urllib import error, parse, request


GOOGLE_CIVIC_API_KEY = os.environ.get("GOOGLE_CIVIC_API_KEY", "").strip()
GOOGLE_CIVIC_BASE = "https://www.googleapis.com/civicinfo/v2"


class AppHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        parsed = parse.urlparse(self.path)

        if parsed.path == "/api/google-services":
            return self.handle_google_services()

        if parsed.path == "/api/civic/elections":
            return self.handle_civic_elections()

        if parsed.path == "/api/civic/voterinfo":
            return self.handle_civic_voter_info(parsed.query)

        if parsed.path in {"", "/"}:
            self.path = "/index.html"

        return super().do_GET()

    def handle_google_services(self):
        return self.send_json(
            {
                "cloudRunReady": True,
                "googleCivicInformationApiConfigured": bool(GOOGLE_CIVIC_API_KEY),
                "googleCivicInformationApiDocs": "https://developers.google.com/civic-information",
                "geminiClientSideSupported": True,
            }
        )

    def handle_civic_elections(self):
        if not GOOGLE_CIVIC_API_KEY:
            return self.send_json(
                {
                    "error": "Google Civic Information API is not configured.",
                    "details": "Set GOOGLE_CIVIC_API_KEY on Cloud Run to enable live official election data."
                },
                status=503,
            )

        endpoint = f"{GOOGLE_CIVIC_BASE}/elections?key={parse.quote_plus(GOOGLE_CIVIC_API_KEY)}"
        return self.proxy_google_json(endpoint)

    def handle_civic_voter_info(self, raw_query):
        if not GOOGLE_CIVIC_API_KEY:
            return self.send_json(
                {
                    "error": "Google Civic Information API is not configured.",
                    "details": "Set GOOGLE_CIVIC_API_KEY on Cloud Run to enable live official voter lookup."
                },
                status=503,
            )

        query = parse.parse_qs(raw_query)
        address = (query.get("address", [""])[0]).strip()
        election_id = (query.get("electionId", [""])[0]).strip()

        if not address:
            return self.send_json(
                {"error": "The address query parameter is required for live voter lookup."},
                status=400,
            )

        params = {
            "address": address,
            "key": GOOGLE_CIVIC_API_KEY,
        }

        if election_id:
            params["electionId"] = election_id

        endpoint = f"{GOOGLE_CIVIC_BASE}/voterinfo?{parse.urlencode(params)}"
        return self.proxy_google_json(endpoint)

    def proxy_google_json(self, url):
        try:
            with request.urlopen(url, timeout=12) as response:
                payload = response.read()
                data = json.loads(payload.decode("utf-8"))
                return self.send_json(data, status=response.status)
        except error.HTTPError as exc:
            try:
                payload = exc.read().decode("utf-8")
                data = json.loads(payload)
            except Exception:
                data = {"error": "Google API request failed.", "details": exc.reason}
            return self.send_json(data, status=exc.code)
        except Exception as exc:
            return self.send_json(
                {"error": "Unable to reach the Google Civic Information API.", "details": str(exc)},
                status=502,
            )

    def send_json(self, payload, status=200):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main():
    port = int(os.environ.get("PORT", "4173"))
    server = ThreadingHTTPServer(("0.0.0.0", port), AppHandler)
    print(f"Serving Civic Compass on:")
    print(f"  http://localhost:{port}")
    print(f"  http://127.0.0.1:{port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
