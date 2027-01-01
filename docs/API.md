# SPNAS JSON API · v1.3

Same origin, UTF-8 JSON. All prices are **integer Toman**, all timestamps ISO-8601 UTC. IDs are positive integers. Render strings as text, not HTML. No frontend secret. No payment, SMS or third-party account access is configured by this project.

## Runtime
Node.js 24 LTS (tested 24.24.0), native node:sqlite, local persistent filesystem with reliable file locking; no npm runtime dependencies. One Node process per database. Shared network storage or read-only/serverless hosting is not an appropriate SQLite deployment. No PHP/static-only host support.

```sh
node --version
node scripts/admin.mjs init
node scripts/admin.mjs create-admin --email owner@example.com --name "مدیر فروشگاه"
node server.mjs
```
The admin CLI prompts twice with echo suppressed. No default administrator/password. No account is promoted if its email already exists. The same DATA_DIR must be set for CLI, app and backup. The baked-in development default is localhost:3000 and PAYMENT_MODE=disabled. A local demo: HOST=127.0.0.1 PORT=3000 PAYMENT_MODE=demo DATA_DIR=./data-demo node server.mjs. Never use a real customer's data or money in demo. The program does not auto-load .env; use host environment settings, Docker env_file or Node's `--env-file` consistently for CLI and server. Explicit CATALOG_CONFIRMED=1 is an **operator approval**, not proof of licensing or sale permission.

**Production**: NODE_ENV=production, PUBLIC_ORIGIN=https://your-domain, private DATA_DIR on a persistent writable volume, HTTPS reverse proxy. Secure + HttpOnly + SameSite=Lax cookies, HSTS, CSP and no-store API responses. No master signing secret is needed for DB-backed opaque sessions: random 256-bit bearer token, only hash retained; CSRF synchronizer token is separate. Old sessions invalid after password change/reset. Production starts with payment disabled but order creation is also closed until administrator sets BOTH CATALOG_CONFIRMED=1 and PAYMENT_MODE=provider with an implemented adapter and exact PAYMENT_ALLOWED_HOST. New production signups require REGISTRATION_MAILER, an absolute path to a trusted executable accepting JSON {email,code} on stdin. Existing and development accounts may be unverified. No self-service password reset. Enable a suitable verified recovery channel if required, or after manual identity verification use `node scripts/admin.mjs reset-password --email ...` privately. Password hash = scrypt via node:crypto. Set TRUST_PROXY=1 only behind a trusted reverse proxy that overwrites X-Forwarded-For; otherwise keep off. Loopback peers qualify by default. For host nginx → Docker bridge, set TRUST_PROXY_IP to the exact direct peer IP seen by the app, ensure app port is not exposed and verify two different client IPs have independent rate limits. No CIDRs/wildcards.

## Session flow
1. GET /api/session or GET /api/bootstrap. Server sets cookie and returns `{user:null|{id,email,name,role},csrfToken}`. Use fetch with same-origin credentials.
2. On each JSON POST/PATCH include `Content-Type: application/json` and `X-CSRF-Token`. Do not send tokens in the URL or persist cookie/session secrets in localStorage. Registration, login, logout and password change return a rotated cookie and new token.
3. Errors: non-2xx `{error,code}` with localized actionable text. Typical codes: csrf, unauthorized, forbidden, not_found, invalid_request, duplicate, price_changed, unavailable, payment_disabled, invalid_state, rate_limited. On session expiry, fetch /api/session; the customer may need to sign in again. Do not retry order creation with a new key after a network failure until order history is checked.

## Public & account
- GET /api/health -> {ok:true}. Minimal liveness/DB read; NOT proof of live payment readiness.
- GET /api/bootstrap -> {settings,categories,products,articles,user,csrfToken}. Only active categories/products/variants/articles; products without a sellable variant omitted. Product list entries include variants. Sample settings also include paymentMode, catalogConfirmed, demoCatalog, checkoutEnabled (production checkout fail-closed).
- POST /api/register {name,email,password,code?}. Production first returns HTTP 202 {verificationRequired:true} for both new and existing addresses, or 503 if delivery is unavailable. Repeat with the same session, address and eight-digit code within 10 minutes. Only successful account creation rotates the session. POST /api/login {email,password}; POST /api/logout {}. Store-specific password length 10–128; email case normalized.
- PATCH /api/account {name} -> {user,csrfToken}; POST /api/account/password {currentPassword,newPassword} -> {user,csrfToken}; all other sessions revoked.
- GET /api/products/:productId/reviews?offset=0 -> {hasMore,reviews:[{id,productId,body,rating,createdAt}]}. Public reviews omit names and include approved content only. POST same endpoint {rating:1..5,body} -> {status:"pending"}. One review per customer per product; replacing it requires moderation again. Reviews are not marked as verified purchases.

## Orders & checkout
- POST /api/orders {items:[{variantId,quantity,expectedUnitPrice?,quoteVersion}],expectedTotal,idempotencyKey} -> {order,replayed}. Copy quoteVersion from each variant returned by bootstrap. Required in production. A 409 terms_changed requires a fresh quote and confirmation. 1–30 distinct items, 1..20 units per variant. Send integer expectedTotal in Toman equal to the displayed sum, including all quantities. Generate one random key per checkout attempt (8..128 safe ASCII characters) and reuse on retry of the SAME basket. Server revalidates availability, computes price from SQLite, compares expectedTotal, writes immutable line snapshots in one transaction. The storefront includes expectedUnitPrice on every line to detect offsetting changes. Duplicate same key+same total, line quotes and quantities returns same order; duplicate key with different basket returns 409. Never submit client prices as authoritative; on 409 price_changed fetch bootstrap and ask the customer to reconfirm.
- GET /api/orders?offset=0 -> {orders,offset,hasMore}; GET /api/orders/:id -> {order}. Scope is authenticated owner. Object: {id,number,status,paymentMode,total,deliveryNote,createdAt,updatedAt,items:[{variantId,productName,variantName,quantity,unitPrice,lineTotal}]}.
- POST /api/orders/:id/payment {} -> {order,mode,redirectUrl?,demo?,alreadyPaid?}. Demo only on loopback nonproduction; amounts are simulated and excluded from live revenue. Disabled returns 503, no paid state. Real provider redirects only to the configured HTTPS host. A pending order from another mode cannot be paid; cancel it and issue a new quote. Customer never sets paid.
- POST /api/orders/:id/cancel {} -> {order} only from pending_payment with no active/uncertain payment attempt.
- GET /api/payments/callback?authority=... (also accepts Authority). Does not trust a browser success flag; see GATEWAY-FA.md. Success leads to account orders.

## Support
- GET /api/tickets?offset=0 -> {tickets,offset,hasMore}; POST /api/tickets {subject,message} -> {ticket}.
- GET /api/tickets/:id -> {ticket}; POST /api/tickets/:id/replies {message} -> {ticket}. Owner only. Closed threads reject new replies. Ticket shape: {id,subject,status,createdAt,updatedAt,messages?:[{id,role,message,createdAt}]}. Do not request third-party passwords/session tokens/API keys/card data in support. Support text is not end-to-end encrypted.

## Administration
Role check on every route; all writes require CSRF.
- GET /api/admin/summary -> {summary:{users,products,orders,tickets,pendingOrders,openTickets,paidTotal,demoPaidTotal}}. paidTotal is live provider-paid/processing/fulfilled total only; demo distinct.
- For catalog and settings PATCH, send changed fields plus expected with original values for each changed field. Mandatory in production. On 409 edit_conflict preserve edits and reload the original before merging.
- GET /api/admin/categories|products|variants|articles -> plural-key list including archived. POST same collection; PATCH /:id; result singular-key object. Deactivate rather than delete order-linked items. Only keys listed below are writable (id set by server). Product variants are managed by separate endpoints. Slugs lowercase English letters, digits and hyphens; unique per collection. Category and product IDs are FK validated.
  - category: slug, name, icon, active
  - product: slug, name, categoryId, description, icon, image, featured, active
  - variant: productId, name, group, price (positive integer Toman), active, description, terms, faq
  - article: slug, title, summary, body (plain text), cover, active
  - image/cover: local /assets/... only. No server-side remote file fetch, HTML or script uploads.
- GET/PATCH /api/admin/settings -> {settings}; editable brand, description, supportEmail, supportPhone, about, terms, privacy. Payment credentials and launch flags are NOT editable by API.
- GET /api/admin/orders?offset=0, GET /api/admin/orders/:id. PATCH /api/admin/orders/:id {status,deliveryNote?}: pending_payment→cancelled only when no active payment; paid→processing→fulfilled. deliveryNote is plain text visible to owner; no third-party login secrets. No manual paid override/refund.
- GET /api/admin/tickets?offset=0 and /:id; POST /api/admin/tickets/:id/replies {message}; PATCH /api/admin/tickets/:id {status:"closed"|"open"}.
- GET /api/admin/reviews?offset=0; PATCH /api/admin/reviews/:id {status:"approved"|"rejected",expected?:{body,rating,status}}. Send the displayed snapshot as expected. A mismatched review returns 409 stale_review. Older clients that omit expected do not get this protection.

## Operations
`node scripts/backup.mjs /private/new-file.sqlite` uses SQLite online backup and integrity check, no copy of live WAL/SHM alone. Backups contain personal data/session hashes/support text and password hashes: keep private, encrypt at rest/transport under owner policy, limit access and retention, test restore into a NEW isolated DATA_DIR. For production restore: stop app and writers, keep the old data directory intact, restore verified backup to a fresh private directory as store.sqlite, configure DATA_DIR to that directory, clear restored sessions (instructions below) to avoid replay of old sessions, then start. Never overlay a backup onto a live DB or mix it with old WAL/SHM.
```sh
# offline, in NEW restored DATA_DIR; use the same OS identity as the app
node --input-type=module -e "import {openDB} from './server/db.mjs';import {config} from './server/config.mjs';let d=openDB(config());d.exec('DELETE FROM sessions');d.close()"
```
Forward port from HTTPS reverse proxy, set accurate PUBLIC_ORIGIN, least-privilege service account, private directory, enable monitoring and offsite backup. Do not serve the project root through Apache/nginx static alias. Only public/ is for static files; proxy /api to the app (or reverse-proxy the entire site). For multi-process/large-scale deployment move to a production transactional database and external rate limiting; no performance/load claim is made. Lists with offset support use pages of 100; hasMore=true means another page may exist.

## Public links / search engine signals
GET /product/:slug and /blog/:slug serve the same frontend shell with an escaped, server-rendered summary, canonical URL, title and description (unknown/inactive → 404). GET /robots.txt and /sitemap.xml are generated from the confirmed public catalog. Development/unconfirmed catalogs are marked noindex and disallowed in robots; production confirmed catalogs advertise active product/article URLs. Indexing and SEO ranking are never guaranteed; assess structured data, performance and real images after launch. No analytics/tracking cookies.
