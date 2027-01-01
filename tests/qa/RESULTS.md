> بایگانی نسخهٔ ۱.۰.۰ — نتیجهٔ جاری در docs/ASTRA-6.3-AUDIT-FA.md است.

# Independent acceptance results — 2026-12-28

Environment: Node.js 24.24.0, real headless Chromium and Python Playwright, temporary SQLite, loopback only. No account from a live service, real PSP, or external network was used.

| Check | Result |
|---|---|
| Fresh demo server and independent admin bootstrap | PASS |
| Catalog fixture: at least ten categories and ten products, 18 ChatGPT variants; sessions, register/login/logout, password rotation revokes other session | PASS |
| CSRF rejected for a missing token, customer blocked from admin, separate customers cannot see each other's orders or tickets | PASS |
| Server price/quantity validation, stale expected total rejection, durable order snapshot after catalog-price change, idempotent retry and changed request rejection | PASS |
| Real loopback order, simulated payment and protected post-payment transition; unpaid cancellation; disabled payment does not mark paid | PASS |
| Support thread and replies, admin processing status; review pending → approved/public with no account email or ID | PASS |
| Private live SQLite backup (0600, integrity check) and separate restore with login + two preserved orders | PASS |
| Production demo/insecure-origin refusal; Secure/HttpOnly/SameSite cookie and HSTS headers, checkout not enabled without catalog approval | PASS |
| Direct /product/chatgpt and /blog/choose-plan URLs retain correct page after JS hydration; canonical URLs, non-live noindex, missing slug 404 | PASS |
| Chromium breakpoints 320, 390, 768, 1440: RTL home, catalog, product, cart, sign-in/up, native radio keyboard selection keeps focus, 7/7/4 groups, Pro filter, cart navigation; no horizontal overflow, failed assets, JS errors, or outward requests in tested paths | PASS |
| At 390 px, real browser customer registration → quantity change → agreement → order → demo payment → create ticket/reply | PASS |
| At 390 px, real browser admin login → create category/product/variant → read new product on public page | PASS |

Commands: python3 -B tests/qa/qa_api.py --admin and python3 -B tests/qa/qa_browser.py --screens /tmp/nova-screens. Details in README.md. Visual review of actual home/product/cart screenshots was also done.

Not covered: live PSP/provider credentials, terminal bank settlement and refunds, real fulfillment, production domain/TLS/reverse proxy, Safari/Firefox or physical phones, high-volume load, or a full independent penetration test. The tests verify configured fail-closed behavior, not a fully audited production deployment. Any future gateway must pass its official sandbox, actual currency-unit checks and a merchant-approved live smoke test.
