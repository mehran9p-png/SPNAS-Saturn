# Independent acceptance checks
From the repository root, use Node 24+ and Python 3.10+:
```sh
python3 tests/qa/qa_api.py --admin
```
For browser checks install the Python Playwright package and Chromium. Alternatively set `CHROMIUM_PATH` to an installed executable:
```sh
python3 tests/qa/qa_browser.py --screens /tmp/nova-screens
```
Tests start their own loopback server and disposable SQLite directory, never contact a live storefront or payment provider, and make no changes to any existing deployment. All accounts and messages in the suite are synthetic, local test fixtures.
For the extended local offer and comparison journey run `CHROMIUM_PATH=/usr/bin/chromium python3 tests/qa/qa_storefront.py`.
