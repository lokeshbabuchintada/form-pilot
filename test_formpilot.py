import json
import os
import unittest
from formpilot import open_checker, sync_playwright


class CheckerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(executable_path=os.getenv("FORMPILOT_CHROMIUM"))

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()

    def setUp(self):
        self.page = open_checker(self.browser)
        self.addCleanup(self.page.close)

    def rules(self, markup):
        result = self.page.evaluate("source => audit(source)", markup)
        return [i["rule"] for i in result["issues"]]

    def test_valid(self):
        self.assertEqual(self.rules('<label for="a">A</label><input id="a" name="a">'
                                    '<label>B<textarea name="b"></textarea></label>'
                                    '<select name="c" aria-label="C"></select>'), [])

    def test_duplicate_and_dangling(self):
        self.assertEqual(self.rules('<p id="x"></p><p id="x"></p><label for="x">A</label>'),
                         ["Duplicate ID", "Unlinked label"])

    def test_aria_reference(self):
        self.assertEqual(self.rules('<span id="a">Area</span><input aria-labelledby="a" name="area">'), [])

    def test_hidden_disabled(self):
        self.assertEqual(self.rules('<input type="hidden" name="id"><input disabled aria-label="A">'), [])

    def test_empty(self):
        self.assertEqual(self.rules(''), [])

    def test_inert(self):
        requests = []
        self.page.on("request", lambda request: requests.append(request.url))
        self.page.fill("#source", '<script>window.ran=true</script><img src="https://example.invalid/a">'
                       '<input id="&lt;b&gt;test&lt;/b&gt;">')
        self.page.click("#run")
        self.assertFalse(self.page.evaluate("Boolean(window.ran)"))
        self.assertEqual(self.page.locator("#issues b").count(), 0)
        self.assertEqual(requests, [])

    def test_download(self):
        with self.page.expect_download() as download:
            self.page.click("#save")
        result = json.loads(download.value.path().read_text())
        self.assertEqual([i["rule"] for i in result["issues"]],
                         ["Missing name", "Check label", "Reversed limits"])
        self.page.click("#clear")
        self.assertTrue(self.page.is_disabled("#save"))

    def test_mobile(self):
        self.page.set_viewport_size({"width": 360, "height": 740})
        self.assertTrue(self.page.evaluate("document.documentElement.scrollWidth <= innerWidth"))
