# FormPilot

A small offline checker for HTML forms. Paste a snippet to see which fields may lose data on submission and which labels need attention. The browser app and Python command use the same checks.

![FormPilot checking three example fields](preview.png)

## Try it in one minute

1. Download the source ZIP and extract it. Keep the files together.
2. Open **index.html** in Chrome or Edge. The included example has three findings.
3. Add `name="email"` to the email input. Click **Check form**. Two findings should remain.
4. Add `<label>City<input name="city"></label>` in place of the city input and change the age maximum to 120. Check again. You should see zero findings.
5. Paste your own HTML. Choose **Save JSON** for a report.

## What it checks

- Duplicate nonempty IDs
- Labels whose for attribute has no matching control
- Fields without a detectable text label or supported ARIA label
- Enabled data fields without names
- Number or range fields with a minimum above the maximum

The app reads static HTML in an inert template. It does not visit URLs, submit forms, or run the pasted page's JavaScript. Reports include IDs and label references. Remove sensitive data before sharing. Use only sample markup.

These are review hints. Custom controls, image labels, dynamic content and CSS visibility may need manual inspection. A clean report does not establish accessibility or correct behaviour.

## Optional Python command

With Python 3.10+ installed, open a terminal in the extracted folder. On Windows use the following commands. On other systems replace py with python3.

```sh
py -m pip install -r requirements.txt
py -m playwright install chromium
py formpilot.py index.html
py -m unittest -v
```

The first two steps require internet access. Replace index.html with the path to a local UTF-8 HTML file. The command prints JSON and returns 0 for no findings or 1 for findings. Execution errors also return a nonzero status, so check stderr. Optionally set FORMPILOT_CHROMIUM to the path of an installed Chromium executable.

## Contribute

Report a false positive or missed issue with a small anonymised HTML example, expected result and actual result. For a code change, add a regression test in test_formpilot.py and run the suite before sending a pull request.

## Licence

MIT. See [LICENSE](LICENSE).
