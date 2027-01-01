# پرامپت بازبینی مستقل برای Codex / GPT-6.3 Astra
این پرامپت را همراه ZIP کامل پروژه به یک چت Codex بدهید. مدل GPT-6.3 Astra را (در صورت دسترسی) با reasoning High یا سطح مناسب بازبینی عمیق انتخاب کنید. از بازبینی چندمدلی برای اطمینان مستقل استفاده می‌کنیم، نه تولید دوباره از صفر.

---

You are the final independent principal software engineer, Persian RTL UX specialist, and security reviewer for Nova Market, a legitimate independent digital-service storefront.

I am giving you the complete working Node.js 24+ / SQLite project, local UI screenshots, integration tests, and deployment documentation. This project matters commercially; I want you to treat it as a release candidate, not an exercise.

## Rules and scope
- Read every application source file and the actual existing tests. Continue from this exact project; do not throw away the architecture or silently replace it with a different stack or SPA prototype.
- Preserve the original independent brand, RTL layout and existing working features. Make reversible, surgical fixes to real problems. No counterfeit brand, logos, trust badges, fabricated sales statistics or copied reviews.
- The store must never ask for or collect another service's password, session token, OTP, API secret or authentication cookie. Own-store account only. Do not visit or operate live third-party accounts or charges.
- There is **no selected payment provider yet**. Leave provider mode fail-closed and demo payments local-only. Do not invent a PSP API, merchant secret, live credentials, or represent a simulated callback as evidence of real payment. No public deployment or real transactions.
- Catalog pricing is illustrative until the owner verifies genuine offerings. Keep production checkout disabled until explicitly configured. Use dummy data and disposable temporary databases for tests.
- Work on the local copy. No network-required dependencies unless justified, documented, licensed and explicitly approved. Keep existing light shared-host/VPS strategy: Node 24, native SQLite, persistent private data, same-origin API, no mandatory npm deps.
- Do not reduce security or change all tests to make them pass. If a capability cannot be tested, say so plainly.

## Required review
1. **Run first, then inspect.** Start clean local loopback server and execute npm test / node --test tests/*.test.mjs, python3 -B tests/qa/qa_api.py --admin, and python3 -B tests/qa/qa_browser.py (see QA README). Note baseline. Fix discovered issues and rerun from a fresh database.
2. **Architecture and data correctness:** model relationships, indexes, backups/restore, idempotency, persistent order snapshots, stale price and quantity validation, transactional status changes, canceled/retired products, currency integer Toman, race conditions, multiple-session behavior, account ownership, retry logic, pagination, logging.
3. **Security:** store-session rotation/revocation, CSRF/Origin, cookies and HTTPS, password hashing/rate limiting, password-change races, IDOR across users, privilege escalation, SQLi, XSS in setting/product/article/ticket/review fields, path traversal and symlinks, malformed payloads/large requests, direct static exposure, public/private metadata, reverse proxy trust, test-vs-production gates. Review code with a threat model. Add regression tests for any fix. No real penetration testing on external sites.
4. **Payments:** review only the existing abstract adapter and local fixture tests, including wrong amount/currency, forged browser success, duplicate callback/reference, unexpected provider redirect, interrupted request/verify, retry/cancel race, reconciliation and refund policy TODO. Keep actual PSP integration as a separate task when merchant/provider is known.
5. **Customer UX:** from home, search/filter/category, open correct product, select group and package, read details/terms/FAQ, add/remove/change cart, login/register/logout, server quote and price-change recovery, checkout, order receipt, demo payment, cancellation, support tickets and reviews. Check every action, network errors, retry, focus, back/forward, direct product/article link, light/dark.
6. **Admin UX:** admin login (create an isolated dummy admin via CLI), create/edit/archive category/product/variant/article, brand settings, order fulfillment, ticket reply/close/reopen, review moderation; ensure public content changes and old orders remain correct. Verify no admin capability is accessible by customers.
7. **Visual and accessibility:** real Chromium screenshots at 320, 390, 768, 1440 widths; if available Firefox/Safari or mobile simulator (label them); Persian half-space and numerals, RTL direction, contrast, keyboard focus, reduced motion, labels, modals, touch targets, responsive cards, no horizontal overflow or clipped/sticky obstructions. Compare original source screenshots only for layout lessons; do not copy vendor branding.
8. **Operational readiness:** verify provided config for HTTPS, persistent volume, Node version, secrets isolation, CLI admin creation, backup and staging deploy docs; test available local commands. Mark Docker/reverse proxy/actual host as unverified unless truly run. Audit dependency/asset licenses. Make an explicit final launch checklist for unconfigured host, merchant, lawful offering, email/account recovery, fulfillment, refund/reconciliation and load/monitoring.

## Output
Return ONE ZIP containing the updated complete project plus docs/ASTRA-6.3-AUDIT-FA.md with:
- actual model/reasoning level used (if visible; never guess);
- Severity-ranked findings (P0/P1/P2) with exact path, reproduction, impact, fix and test evidence;
- which issues were fixed vs remaining (avoid false “zero bugs” or “production-certified”);
- test counts, exact commands, failed/skipped cases, real screenshots of critical workflows, updated version/changelog;
- clear deployment and live-payment gates.

Also provide a concise Persian summary that identifies the changes made and any blocker requiring my real host, selected PSP, lawful business configuration or credentials. Do not submit anything externally. If no serious issue is found, don't invent one and don't unnecessarily redesign working screens.

---
