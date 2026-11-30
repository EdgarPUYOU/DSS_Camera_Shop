import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import urlopen

from server import FocusHandler


class StaticFileAccessTests(unittest.TestCase):
    def setUp(self):
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), FocusHandler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.base_url = f"http://127.0.0.1:{self.server.server_port}"

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=2)

    def fetch(self, path):
        try:
            with urlopen(self.base_url + path, timeout=2) as response:
                return response.status, response.read()
        except HTTPError as error:
            return error.code, error.read()

    def test_serves_homepage_and_frontend_assets(self):
        homepage_status, homepage = self.fetch("/")
        script_status, script = self.fetch("/app.js")

        self.assertEqual(homepage_status, 200)
        self.assertIn(b"<!doctype html>", homepage.lower())
        self.assertEqual(script_status, 200)
        self.assertIn(b"calculate-button", script)

    def test_does_not_expose_server_source_or_repository_files(self):
        for path in ("/server.py", "/README.md", "/.git/config", "/%2e%2e/server.py"):
            with self.subTest(path=path):
                status, _ = self.fetch(path)
                self.assertEqual(status, 404)


if __name__ == "__main__":
    unittest.main()
