"""Check a local HTML file with the same rules as the browser app."""
import argparse
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright


def open_checker(browser):
    page = browser.new_page()
    page.goto(Path(__file__).with_name("index.html").resolve().as_uri())
    return page


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("html", type=Path)
    args = parser.parse_args()
    markup = args.html.read_text(encoding="utf-8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("FORMPILOT_CHROMIUM"))
        page = open_checker(browser)
        result = page.evaluate("source => audit(source)", markup)
        browser.close()
    print(json.dumps(result, indent=2))
    return int(bool(result["issues"]))


if __name__ == "__main__":
    raise SystemExit(main())
