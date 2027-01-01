# گزارش ممیزی ادغام SPNAS Flow

## ۰. مبنا و محدوده
اندازه و SHA-256 هر دو ورودی مطابق درخواست بود. تعداد ورودی‌های ZIP اول ۱۳۴ مورد شامل ۱۱۴ فایل و ۲۰ مسیر پوشه است. نام فایل دوم در پیوست کوتاه‌تر است اما محتوای آن با هش درخواستی یکی است.

| فایل | بایت | SHA-256 |
|---|---:|---|
|SPNAS-polished.zip|9204942|0b80413b577ed4c013f81b1cc4ed83575a057f88c87b9ce3c4d1848b36b3d58a|
|SPNAS-Flow.zip|689977|ba57b26c0ba97749cf439b8f20aef0f73049e0edba141912b8f2ee6e74af2cbc|

## ۱. ادغام
- انجام شد. پایه فقط آرشیو polished است. طراحی هیرو، روایت صفحهٔ درباره، جلوهٔ محصول و دسته‌بندی، حرکت و کنترل‌های Flow روی موتور نسخهٔ ۱٫۲٫۰ قرار گرفت.
- انجام شد. مسیرهای مطلق، فراخوانی‌های API با اعتبارنامهٔ همان مبدأ، گردش سشن، سبد، تیکت، پرداخت و احراز هویت حفظ شدند. دسته‌های مقصد ذرات از شناسهٔ کاتالوگ سرور انتخاب می‌شوند.
- انجام شد. فایل‌های local.js و bootstrap-preview.json، حالت جایگزین نمایشی، .nojekyll و README فلو وارد نشدند. محتوای نمونهٔ سید اصلی مطابق قفل‌ها حفظ شده است.

## ۲. قفل‌ها
- انجام شد. تمام فایل‌های اولیه بجز سه فایل رابط با SHA-256 تطبیق داده شدند. سرور، اسکریپت‌ها، قرارداد API، داده و اسکیمای SQLite، تنظیمات، استقرار، مستندات، تست‌ها و دارایی‌های قبلی بدون تغییرند. جدول پایین همهٔ فایل‌های ثابت را پوشش می‌دهد.

## ۳. تغییرات مجاز
- public/index.html — انجام شد. پوسته، عنوان و متا ثابت‌اند. motion.css و دو اسکریپت با defer و مسیر مطلق اضافه شدند. نسخهٔ کش 1.2.2 است. app.js پیش از Three اجرا می‌شود.
- public/assets/app.js — انجام شد. اتصال رندر Flow به مسیر جاری، نمایش اولیه مستقل از Three، استفاده از تصویر قبلی هنگام انتظار، حفظ داده‌های API و خاموش بودن جلوه هنگام کاهش حرکت.
- public/assets/store.css — انجام شد. ماسک موج Flow و تنظیمات موبایل و نمادهای کنترل پخش. مسیر دسته‌ها در صفحات داخلی موبایل هنگام باز شدن منو نمایش داده می‌شود.
- public/assets/motion.css — سبک و ابعاد Flow عین ورودی.
- public/assets/particles.js — موتور ذرات Flow با مسیر مطلق، حذف دسترسی محلی، توقف فریم‌ها هنگام خروج از دید و مخفی شدن تب و اعلان آماده شدن به رابط.
- public/assets/three.min.js و public/assets/THREE-LICENSE.txt — کتابخانه و مجوز عین ورودی. بدون وابستگی npm جدید.
- انجام شد. پوشه‌های art و brands و fonts، تصاویر previews و گزارش‌های قدیمی دست‌نخورده‌اند.

## ۴. اندازه‌ها و حرکت
اندازه‌ها در Chromium با دادهٔ یکسان از سید پروژه و بر حسب پیکسل CSS گرفته شدند. مختصات از ابتدای سند محاسبه شده است.

| صفحهٔ اصلی | ارتفاع هدر | ارتفاع هیرو | جمع ارتفاع | پایین هیرو با فاصله‌ها | بالای اولین کارت |
|---|---:|---:|---:|---:|---:|
|۳۹۰ قبل|59|233.06|292.06|307.06|422.06|
|۳۹۰ بعد|59|343.48|402.48|417.48|532.48|
|۱۴۴۰ قبل|71|304|375|407|509.84|
|۱۴۴۰ بعد|71|402|473|505|607.84|

- انجام شد. هدر در ۳۹۰×۸۴۴ کمتر از ۶۴ و ابعاد نواحی لمس هدر دست‌کم ۴۰×۴۰ است. جمع هدر و هیرو کمتر از ۴۸۰ و شروع کارت کمتر از ۷۰۰ است. هیروی جدید از نسخهٔ polished بلندتر است، چون بخش تعاملی Flow را دارد. میدان ذرات در سمت چپ تیتر جا گرفته است.
- انجام شد. در موبایل پیوندهای زیر جستجو اسکرول تک‌ردیفی دارند. عرض سند در هر چهار مسیر در دو اندازه مطابق عرض نمایشگر بود. در دسکتاپ ارتفاع ۴۰۲ پیکسلی هیروی Flow حفظ شد.
- انجام شد. با شبیه‌سازی نبود WebGL مسیر Canvas دوبعدی به وضعیت رسم کامل رسید. با تنظیم کاهش حرکت در بارگذاری، کارت‌ها بدون بوم ذرات ظاهر شدند. آزمون تأخیر Three با نگه داشتن درخواست و مشاهدهٔ کارت‌ها قبل از آزاد کردن آن انجام شد. توقف هنگام تغییر دید و تب با بررسی منطق IntersectionObserver، visibilitychange و لغو فریم بررسی شد.
- اندازه‌گیری در مرورگر شبیه‌سازی‌شده است. تست سخت‌افزاری تلفن و تراکنش بانکی واقعی انجام نشد.

## ۵. شواهد
تصاویر before از سرور آرشیو پایه و after از سرور خروجی نهایی هستند. home نمای اول و full نمای تمام صفحه است. product برای ChatGPT، login برای ورود و cart برای سبد خالی است. دیتابیس‌ها در مسیر موقت و بیرون آرشیو ساخته شدند. تست API از کاربر مصنوعی و سرور واقعی با پرداخت خاموش استفاده کرد. ثبت‌نام، ورود و ایجاد سفارش و تیکت پاسخ موفق و شناسهٔ معتبر گرفتند.

### کنترل امنیت
اسکن نام و محتوای فایل‌ها، فهرست مجاز تغییرات و تطبیق بایت‌ها انجام شد. فایل محیط واقعی، دیتابیس، کلید خصوصی، توکن فعال شناخته‌شده یا دادهٔ مشتری در خروجی یافت نشد. فایل‌های نمونهٔ محیط، مقادیر ساختگی تست و اطلاعات انتساب عمومی نویسندگان در مجوز فونت طبق قفل‌ها حفظ شده‌اند. اسکن الگوها تضمین مطلق کشف همهٔ اسرار نیست.

### بررسی نحو
```
node --check public/assets/app.js           OK
node --check public/assets/particles.js     OK
node --check public/assets/three.min.js     OK
```

### لاگ API و مرورگر
```
SPNAS: http://127.0.0.1:4312 | payments=disabled
health 200
bootstrap 200
register 201
logout 200
session 200
login 200
orders 201
tickets 201
after home 390 [390, 59, 343.484375, 417.484375, 532.484375, 'webgl', 'خرید اشتراک و اعتبار دیجیتال', [[40, 40], [103, 40], [40, 40], [40, 40], [40, 40]]]
after product 390 [390, 59, None, None, 2439.0625, 'webgl', 'اشتراک ChatGPT', [[40, 40], [103, 40], [40, 40], [40, 40], [40, 40]]]
after login 390 [390, 59, None, None, None, None, 'ورود به حساب', [[40, 40], [103, 40], [40, 40], [40, 40], [40, 40]]]
after cart 390 [390, 59, None, None, None, None, 'سبد خرید', [[40, 40], [103, 40], [40, 40], [40, 40], [40, 40]]]
after home 1440 [1440, 71, 402, 505, 607.84375, 'webgl', 'خرید اشتراک و اعتبار دیجیتال', [[129, 38], [48, 25], [52, 25], [59, 25], [28, 25], [34, 25], [35, 25], [119, 42], [42, 42], [138, 42], [42, 42]]]
after product 1440 [1440, 122.796875, None, None, 1786.65625, 'webgl', 'اشتراک ChatGPT', [[129, 38], [48, 25], [52, 25], [59, 25], [28, 25], [34, 25], [35, 25], [119, 42], [42, 42], [138, 42], [42, 42]]]
after login 1440 [1440, 122.796875, None, None, None, None, 'ورود به حساب', [[129, 38], [48, 25], [52, 25], [59, 25], [28, 25], [34, 25], [35, 25], [119, 42], [42, 42], [138, 42], [42, 42]]]
after cart 1440 [1440, 122.796875, None, None, None, None, 'سبد خرید', [[129, 38], [48, 25], [52, 25], [59, 25], [28, 25], [34, 25], [35, 25], [119, 42], [42, 42], [138, 42], [42, 42]]]
canvas + reduced motion OK
cards visible before three.js

```

### خروجی کامل npm test
```

> spnas-store@1.2.0 test
> node --test tests/*.test.mjs

✔ production configuration and payment gates (3.630537ms)
▶ HTTP storefront lifecycle on disposable persisted database
  ✔ healthy start, sample catalog and 18 distinct ChatGPT variants (111.351811ms)
  ✔ signup/login CSRF, origin guard, session rotation and role isolation (475.768411ms)
  ✔ order pricing, required quote, idempotency, ownership (66.383338ms)
  ✔ no double charge; verified demo clearly marked, admin fulfills but cannot override unpaid (129.01071ms)
  ✔ ticket replies, privacy, close/reopen (58.544361ms)
  ✔ moderated reviews and editable products/catalog; old order retains price snapshot (102.915491ms)
  ✔ profile and password updates, revocation of previous session, logout (586.693936ms)
  ✔ consistent live backup and schema version (152.423099ms)
✔ HTTP storefront lifecycle on disposable persisted database (2090.016638ms)
✔ provider adapter contract using deterministic local fixture only (not real PSP) (52.886884ms)
✔ SSR links, noindex gates, static font HEAD and restart persistence (546.969615ms)
✔ proxy identification only trusts expressly configured immediate peers (1.127427ms)
✔ client: stable checkout keys, stale cart cleanup and busy protection (19.244267ms)
✔ client: direct pages, catalog search, Persian normalization and tab identity changes (5.429601ms)
✔ provider contract rejects false success, stale callback and mismatched amount, settles once only (26.949213ms)
✔ untrusted redirect and unknown PSP result fail closed; repeat payment and cancel blocked (15.375901ms)
✔ duplicate verified reference cannot settle a second order (20.27664ms)
✔ production rejects demo and HTTP; without configured adapter provider refuses startup (1.000705ms)
✔ currency, authority, changed redirect policy and interrupted verification (37.631062ms)
✔ interrupted creation blocks retry and cancel, confirmed failure permits cancellation (82.517897ms)
✔ demo origin, explicit peer and provider gates (3.505577ms)
✔ session revoked while body is awaiting completion cannot write (204.599788ms)
✔ invalid JSON, size and media type rejected before mutation (136.706974ms)
✔ equal totals with changed lines, key replay, and exact page boundary (495.413595ms)
✔ stale moderation rejected, archive hides listing, editor content rendered as text (220.53146ms)
✔ SSR and static assets reject external links, backup rejects dangling link (152.64093ms)
✔ Zarinpal: fixed host, rial conversion, repeat verification and failures (4.166478ms)
✔ Offer terms persist with order, paid rankings exclude demo and pending orders (35.788316ms)
ℹ tests 29
ℹ suites 0
ℹ pass 29
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 4963.393858

```

## فهرست دقیق افزوده‌ها نسبت به آرشیو مبنا
- delivery/REPORT.md
- delivery/after-cart-1440.png
- delivery/after-cart-390.png
- delivery/after-full-1440.png
- delivery/after-full-390.png
- delivery/after-home-1440.png
- delivery/after-home-390.png
- delivery/after-login-1440.png
- delivery/after-login-390.png
- delivery/after-product-1440.png
- delivery/after-product-390.png
- delivery/before-cart-1440.png
- delivery/before-cart-390.png
- delivery/before-full-1440.png
- delivery/before-full-390.png
- delivery/before-home-1440.png
- delivery/before-home-390.png
- delivery/before-login-1440.png
- delivery/before-login-390.png
- delivery/before-product-1440.png
- delivery/before-product-390.png
- public/assets/THREE-LICENSE.txt
- public/assets/motion.css
- public/assets/particles.js
- public/assets/three.min.js

## هش فایل‌های ثابت
|مسیر|SHA-256 پیش از ادغام|SHA-256 پس از ادغام|
|---|---|---|
|.dockerignore|ee27cb07fa1811689e139a1e2ff15b13e69dc925a9b143fd6a0d53e06d5ce096|ee27cb07fa1811689e139a1e2ff15b13e69dc925a9b143fd6a0d53e06d5ce096|
|.env.example|d12d71f2046dfcde2f6acc9939975cce311304baf9b3ee510979d2d29177a783|d12d71f2046dfcde2f6acc9939975cce311304baf9b3ee510979d2d29177a783|
|.env.preview.example|94f88f79164c7eb9f646ab896e38c32950b6ceee474ec6b261a0fd41bfd9322e|94f88f79164c7eb9f646ab896e38c32950b6ceee474ec6b261a0fd41bfd9322e|
|.env.production.example|a6211631ae9223c82ae69afa973ad0de32217e796aa8444d92217eb2ccc93899|a6211631ae9223c82ae69afa973ad0de32217e796aa8444d92217eb2ccc93899|
|.gitignore|d12278f77a75d1e2f62a253312642ea5c3373b486502ea10c4cfabba4d554167|d12278f77a75d1e2f62a253312642ea5c3373b486502ea10c4cfabba4d554167|
|ASTRA-6.3-REVIEW-PROMPT-FA.md|862edbf5baad128ee4bb1282ba52cb0fc147a7db4c1b81359b456eae6fc3c980|862edbf5baad128ee4bb1282ba52cb0fc147a7db4c1b81359b456eae6fc3c980|
|Dockerfile|e363182d339c923c16509b6b82a85a41512751678782ecbcdd1a7a56dbcf423f|e363182d339c923c16509b6b82a85a41512751678782ecbcdd1a7a56dbcf423f|
|README-FA.md|294e1ec68523769bea0acbb13b51d0d235168cb9493fdaaa64449a9240c5e060|294e1ec68523769bea0acbb13b51d0d235168cb9493fdaaa64449a9240c5e060|
|START-HERE.txt|a0c3c9cc7135cfa8f5fb616175bca0c3c1bdb6bc08ecbac3db3bd0ab6239bb53|a0c3c9cc7135cfa8f5fb616175bca0c3c1bdb6bc08ecbac3db3bd0ab6239bb53|
|compose.yaml|c12176e823bb6ab7b8dee389dc7e79352e08edf4531577bb72f769a759d28a2a|c12176e823bb6ab7b8dee389dc7e79352e08edf4531577bb72f769a759d28a2a|
|deploy/README-FA.md|c3420dec834259b787bb0b57dc1349bb560c4a02a8eb220b2df8767844a91aae|c3420dec834259b787bb0b57dc1349bb560c4a02a8eb220b2df8767844a91aae|
|deploy/nginx.conf.example|26ec0fa6127ab383e8c7b38ab4c2292f65c2957e7e29f10c1bfc5aa3e94d663b|26ec0fa6127ab383e8c7b38ab4c2292f65c2957e7e29f10c1bfc5aa3e94d663b|
|deploy/systemd.service.example|c636b038d10e9530bf55edb8e251de426d780351f777cd3705818a25a144f00b|c636b038d10e9530bf55edb8e251de426d780351f777cd3705818a25a144f00b|
|docs/API.md|608b3b796ac8417d71e730b9bf6b960c9610ae0e1545a033bfbc06e5878e68f0|608b3b796ac8417d71e730b9bf6b960c9610ae0e1545a033bfbc06e5878e68f0|
|docs/ARCHITECTURE-FA.md|43d559afe41fb4eb38720cd03546982e74caf6a6d666ef762394d19bcbdba222|43d559afe41fb4eb38720cd03546982e74caf6a6d666ef762394d19bcbdba222|
|docs/ASTRA-6.3-AUDIT-FA.md|48dd30b7724a31ed76a6623e4159a5e4721ee0b6d21254b1295a963ae2ea1123|48dd30b7724a31ed76a6623e4159a5e4721ee0b6d21254b1295a963ae2ea1123|
|docs/FINAL-REPORT-FA.md|afd9c84e28bb48e0b1e3e725bde2cdb000e56324c69120b36fc402d43793f25c|afd9c84e28bb48e0b1e3e725bde2cdb000e56324c69120b36fc402d43793f25c|
|docs/GATEWAY-FA.md|9df0b53e870ece48dbda29a4d2dc36770cc6d4d961d724ce97d2da1e7b8fbd80|9df0b53e870ece48dbda29a4d2dc36770cc6d4d961d724ce97d2da1e7b8fbd80|
|docs/NOVA-STORE-FA.md|fcc18b7258189d6c9b11dc6c67690880677aa353fe8450a3d25867c7a5a0186c|fcc18b7258189d6c9b11dc6c67690880677aa353fe8450a3d25867c7a5a0186c|
|docs/RELEASE-GATE-FA.md|f13aa72e26d5d5d0685f07330ba0b7d7982983028e7d7914637287339faf5aec|f13aa72e26d5d5d0685f07330ba0b7d7982983028e7d7914637287339faf5aec|
|docs/licenses/Noto-Sans-Arabic.txt|075f91382875da1c4b491f1facf2586f55448705133264d98ce15cab6211b125|075f91382875da1c4b491f1facf2586f55448705133264d98ce15cab6211b125|
|docs/test-logs-1.0.0/api.txt|42cdf2182306436f19e11d643d7cd3d7889d9cb6da0d404bf9ea7b8b1a4babe9|42cdf2182306436f19e11d643d7cd3d7889d9cb6da0d404bf9ea7b8b1a4babe9|
|docs/test-logs-1.0.0/browser.txt|0d8ffab61bf1bee9b98051046712b228bc596d127c703f3ec61da4991c255c64|0d8ffab61bf1bee9b98051046712b228bc596d127c703f3ec61da4991c255c64|
|docs/test-logs-1.0.0/node.txt|3a6415ee10ae455c0782584bac7ea60333662462bd3b17eec2d73d1c97f59f4f|3a6415ee10ae455c0782584bac7ea60333662462bd3b17eec2d73d1c97f59f4f|
|docs/test-logs/api.txt|75bfebf3844b4504f3805f4434ff16482451d6f3ee0e2d7f860586893c704061|75bfebf3844b4504f3805f4434ff16482451d6f3ee0e2d7f860586893c704061|
|docs/test-logs/baseline-api.txt|acd5324006958855cf95eb08d2e9d5664be2a1e3b144ef371c26f3da51c6dd27|acd5324006958855cf95eb08d2e9d5664be2a1e3b144ef371c26f3da51c6dd27|
|docs/test-logs/baseline-node.txt|7abad026f96b7b6404e386d38be501b708b9e8702930f4d98cbe3c05c3a1d02b|7abad026f96b7b6404e386d38be501b708b9e8702930f4d98cbe3c05c3a1d02b|
|docs/test-logs/browser.txt|8e7e5c005c82e55c72ce467ed6aa30f735ee03c57bb7b3bab9344a71d84bcfee|8e7e5c005c82e55c72ce467ed6aa30f735ee03c57bb7b3bab9344a71d84bcfee|
|docs/test-logs/node.txt|47d03b4f8d73616222a8aff3b7d64b91e5098fee35a80f21026f45989f78ba46|47d03b4f8d73616222a8aff3b7d64b91e5098fee35a80f21026f45989f78ba46|
|package.json|ef1f2656f519f288c203c823c7221bf24f0b0e60ef72d1405160f8b9967ae4b9|ef1f2656f519f288c203c823c7221bf24f0b0e60ef72d1405160f8b9967ae4b9|
|previews/admin-390.png|c7d1ddf75ec00d2678576dcd97ccb1f0077671b20f55046300794a36df22c2ec|c7d1ddf75ec00d2678576dcd97ccb1f0077671b20f55046300794a36df22c2ec|
|previews/cart-1440.png|72304ca6c171d95efb13a522d47bb68be8c6e3b2724594c5bea2030b2c7f2319|72304ca6c171d95efb13a522d47bb68be8c6e3b2724594c5bea2030b2c7f2319|
|previews/cart-390.png|6fb7c70059ba816fe9b658411d4eb958fe9e53e754464d8fe5e79edbb3f0f320|6fb7c70059ba816fe9b658411d4eb958fe9e53e754464d8fe5e79edbb3f0f320|
|previews/light-1440.png|1f2def8bccacb639c785de2101f0a5b9aa1f7f9ce9aad0bea076124f6af2a272|1f2def8bccacb639c785de2101f0a5b9aa1f7f9ce9aad0bea076124f6af2a272|
|previews/light-390.png|9ca11d9c540e2b0227f503280fbe3cee3f3254d9337ac7eccf7afcf01be32b79|9ca11d9c540e2b0227f503280fbe3cee3f3254d9337ac7eccf7afcf01be32b79|
|previews/nova-1440.png|feb00ad57fe51c31184f3759a95f45ef932e0bec6587fd97613a837c9a8a2584|feb00ad57fe51c31184f3759a95f45ef932e0bec6587fd97613a837c9a8a2584|
|previews/nova-320.png|f48bc26312f0efd573658040c9521488898dcd4412c1c426f1dc025b544e036f|f48bc26312f0efd573658040c9521488898dcd4412c1c426f1dc025b544e036f|
|previews/nova-390.png|2c79dd2205d9b6c5dce366608dee764427bc4394c1ff8555e1e001b1099cd3b4|2c79dd2205d9b6c5dce366608dee764427bc4394c1ff8555e1e001b1099cd3b4|
|previews/nova-768.png|a1e55137fe5f9969791ef67ccb6f6ca08aaf03f3072570a6cdea8629a2cd50ee|a1e55137fe5f9969791ef67ccb6f6ca08aaf03f3072570a6cdea8629a2cd50ee|
|previews/product-1440.png|9579635df3b3901406473f1b8868865b577dfbd6a8d41b947e260dbfc664382b|9579635df3b3901406473f1b8868865b577dfbd6a8d41b947e260dbfc664382b|
|previews/product-390.png|cc7d3135e07ee4b4c6d359f0b608f90f9330b23421cf8e55bc659c322e3d75b1|cc7d3135e07ee4b4c6d359f0b608f90f9330b23421cf8e55bc659c322e3d75b1|
|previews/spnas/next-ai-1440.png|8d3668b2be9a7bae92804f63b778edc695bfde25f583fc736bc60270771f318b|8d3668b2be9a7bae92804f63b778edc695bfde25f583fc736bc60270771f318b|
|previews/spnas/next-ai-390.png|cf349501f04fdcb7b64d995ac34f6f023c73a10a8785e18fc5d4f2f8835fd0b2|cf349501f04fdcb7b64d995ac34f6f023c73a10a8785e18fc5d4f2f8835fd0b2|
|previews/spnas/next-home-1440.png|a2ffc06a1cb22421e949772d04615fd2a1fac1e6319011a2046dfd5bdee037fb|a2ffc06a1cb22421e949772d04615fd2a1fac1e6319011a2046dfd5bdee037fb|
|previews/spnas/next-home-390.png|85ff119e23b91372d3ff9f0411ff42e1b30b32a41c394a0be852c084063f8477|85ff119e23b91372d3ff9f0411ff42e1b30b32a41c394a0be852c084063f8477|
|previews/v1.1.1/nova-hover-1440.png|eea1551c162939922317c94687de75832b4aad23231f51e9f70aae116c33038a|eea1551c162939922317c94687de75832b4aad23231f51e9f70aae116c33038a|
|previews/v1.1.1/nova-neon-1440.png|93f1dcec8ff4548bb097709e4dec6a31f8a8cdf324ff977dbaef65c289426348|93f1dcec8ff4548bb097709e4dec6a31f8a8cdf324ff977dbaef65c289426348|
|previews/v1.1.1/nova-neon-390.png|e16449605b97138a61a5cf09ec7b6726f30a633b22d3abb11dbdfbb744b8d5aa|e16449605b97138a61a5cf09ec7b6726f30a633b22d3abb11dbdfbb744b8d5aa|
|previews/v1.1.2/fusion-ai-1440.png|8ab4ce6a4c22c8d35808bc668f8c7f6af7b99620f6514dbcb3a46bc2f288be7a|8ab4ce6a4c22c8d35808bc668f8c7f6af7b99620f6514dbcb3a46bc2f288be7a|
|previews/v1.1.2/fusion-ai-390.png|5be9dc8c0c5a13aa57877be1b52c1ea2426d7af8b4e64b11f2b727990bd9ead0|5be9dc8c0c5a13aa57877be1b52c1ea2426d7af8b4e64b11f2b727990bd9ead0|
|previews/v1.1.2/fusion-home-1440.png|f1add376ffd35abda3898a88d511187e04ca48fae78341b259e46ee9d1faf8ee|f1add376ffd35abda3898a88d511187e04ca48fae78341b259e46ee9d1faf8ee|
|previews/v1.1.2/fusion-home-390.png|3f5d0072fe770c9f56d5a1031bfe3f1a8bda560a519beb917b925d6e445f4b8c|3f5d0072fe770c9f56d5a1031bfe3f1a8bda560a519beb917b925d6e445f4b8c|
|previews/v1.1.2/fusion-over-1440.png|05ae67a60ea6e6be2ca7181b86fe81d2db4e3eb27083458d738e2bf51cc29b4c|05ae67a60ea6e6be2ca7181b86fe81d2db4e3eb27083458d738e2bf51cc29b4c|
|previews/v1.1/new-ai-1440.png|e6963051e89efc8bd8c9d901a44dcdb5c6f1d5a997de294956f7d698a5c8d6d6|e6963051e89efc8bd8c9d901a44dcdb5c6f1d5a997de294956f7d698a5c8d6d6|
|previews/v1.1/new-ai-390.png|0d7ff7e0679cd58fdf7dcc7187d09ac87f621a347270275f2cf13b37236fe3cc|0d7ff7e0679cd58fdf7dcc7187d09ac87f621a347270275f2cf13b37236fe3cc|
|previews/v1.1/new-cart-1440.png|9d3516f40d3421a4bc68d6d195536698b6a05e9f4d8073f6313307ed54b96419|9d3516f40d3421a4bc68d6d195536698b6a05e9f4d8073f6313307ed54b96419|
|previews/v1.1/new-cart-390.png|43e0b1c5d33f1c0b70585fd7f27d97ee76858ef00cc9dc96c4c77c084c77b0fb|43e0b1c5d33f1c0b70585fd7f27d97ee76858ef00cc9dc96c4c77c084c77b0fb|
|previews/v1.1/new-home-1440.png|ca276f1c1b8002e0587a0e98b85c252b783258ec101a6fef398ede3a4fa4ad00|ca276f1c1b8002e0587a0e98b85c252b783258ec101a6fef398ede3a4fa4ad00|
|previews/v1.1/new-home-390.png|2cc42c7e3999117529be7acb0f9c25ce0ed5df400faa07b4e6342e6950b61fa2|2cc42c7e3999117529be7acb0f9c25ce0ed5df400faa07b4e6342e6950b61fa2|
|previews/v1.1/new-product-1440.png|235719687f7147c19119d89569228a24ae37ae8c4c8afa2c4e6854c9d3fa8ada|235719687f7147c19119d89569228a24ae37ae8c4c8afa2c4e6854c9d3fa8ada|
|previews/v1.1/new-product-390.png|d6c7878eb6f65632d21991133332748ecaf22a69bad9cecddc838ce8fc8e15ad|d6c7878eb6f65632d21991133332748ecaf22a69bad9cecddc838ce8fc8e15ad|
|previews/v1.1/new-sale-1440.png|51275d59e763af3cccea8eec20db9b929aa2e4c1dbcc63ff3df3b5749464bfb1|51275d59e763af3cccea8eec20db9b929aa2e4c1dbcc63ff3df3b5749464bfb1|
|previews/v1.1/new-sale-390.png|415500704a85e89c2f58ee5364d8d67ab34dce1d27e8269f7b3dab7f200fac42|415500704a85e89c2f58ee5364d8d67ab34dce1d27e8269f7b3dab7f200fac42|
|public/assets/art/atelier.svg|5b1579fa79473453b866a99e4a2c71f7e49b5b3a5d1861e55cdacfda7911a19c|5b1579fa79473453b866a99e4a2c71f7e49b5b3a5d1861e55cdacfda7911a19c|
|public/assets/art/cover-0.svg|8bf1e1897c8156a74f872f1e7d86c0c21451430d75f1502efb26bb96c6e94712|8bf1e1897c8156a74f872f1e7d86c0c21451430d75f1502efb26bb96c6e94712|
|public/assets/art/cover-1.svg|bf1e863de26f34ab11ee7def66272e2e5ceabe3d44d7ec1d28be231d5ca05faa|bf1e863de26f34ab11ee7def66272e2e5ceabe3d44d7ec1d28be231d5ca05faa|
|public/assets/art/cover-2.svg|029b060d12a85a4b78965a20661712f6a7c3f5b8ec7c139d60bde7c4aa0bee79|029b060d12a85a4b78965a20661712f6a7c3f5b8ec7c139d60bde7c4aa0bee79|
|public/assets/art/cover-3.svg|b68c0a2879b0e5b95112cd42b65bc448902acf688cc14eaa4936f001a308b253|b68c0a2879b0e5b95112cd42b65bc448902acf688cc14eaa4936f001a308b253|
|public/assets/art/cover-4.svg|c5200eb64dd29ed7e46cda5aae2c930bdb84f653acc8c7994bf6f1addb95923a|c5200eb64dd29ed7e46cda5aae2c930bdb84f653acc8c7994bf6f1addb95923a|
|public/assets/art/cover-5.svg|f5bd80756722cb43169ace2ca59f4497dfeeff4a1469920bde91f7f1cacbe476|f5bd80756722cb43169ace2ca59f4497dfeeff4a1469920bde91f7f1cacbe476|
|public/assets/art/mark.svg|d66e61a099df559dba6fd550c59eeecf28daf7336a6513c6922e4ba0cc458294|d66e61a099df559dba6fd550c59eeecf28daf7336a6513c6922e4ba0cc458294|
|public/assets/art/nova-pass.svg|390eaaa4a27947d5a727abceb3b01c0e5b6db2066bfb43fb24824d7508b2f1dc|390eaaa4a27947d5a727abceb3b01c0e5b6db2066bfb43fb24824d7508b2f1dc|
|public/assets/art/silk.svg|4e094946162d711f5719507a25677abf80dc4fcf98b453ea5d2f1a54aa94f4cb|4e094946162d711f5719507a25677abf80dc4fcf98b453ea5d2f1a54aa94f4cb|
|public/assets/brands/LICENSE.txt|add9d7531d1b21646317a8958e38fc727506fa39d24bdecb44154d943c82753a|add9d7531d1b21646317a8958e38fc727506fa39d24bdecb44154d943c82753a|
|public/assets/brands/claude-color.svg|a3101f3047a119aa11825ad9369510f0c472428c8c52d420e31bc62db44a8364|a3101f3047a119aa11825ad9369510f0c472428c8c52d420e31bc62db44a8364|
|public/assets/brands/gemini-color.svg|8ab0a9bafec11f7e69bcb9fc4ffd8f1bc927d1ddcbbb6ff36dee5ae8b5a9d602|8ab0a9bafec11f7e69bcb9fc4ffd8f1bc927d1ddcbbb6ff36dee5ae8b5a9d602|
|public/assets/brands/openai.svg|a595df6b423920c67a7f8f73c063e4bfb72d415948097b6cac063a2366bb5186|a595df6b423920c67a7f8f73c063e4bfb72d415948097b6cac063a2366bb5186|
|public/assets/brands/perplexity-color.svg|8353f3ab20822f1a933224b0ea32cc39f0c32d5740f4af8c254b0f418e0a3a70|8353f3ab20822f1a933224b0ea32cc39f0c32d5740f4af8c254b0f418e0a3a70|
|public/assets/fonts/LICENSE.txt|075f91382875da1c4b491f1facf2586f55448705133264d98ce15cab6211b125|075f91382875da1c4b491f1facf2586f55448705133264d98ce15cab6211b125|
|public/assets/fonts/NotoSansArabic-Bold.ttf|ded6fc7359ca36d15d7aab9ef0c066e21ce48b26a069994d6602fa2cb9a1b952|ded6fc7359ca36d15d7aab9ef0c066e21ce48b26a069994d6602fa2cb9a1b952|
|public/assets/fonts/NotoSansArabic-Regular.ttf|504d7407d86875acf7d04dfaa0fd7524d0b8797723bc4aa18022f29db25b0b6e|504d7407d86875acf7d04dfaa0fd7524d0b8797723bc4aa18022f29db25b0b6e|
|public/assets/fonts/nova-fa-bold.woff|0d196b5bee39ecc2b078f159eb75a81667d4ce563b10f65fd20bb8d53a99d4d2|0d196b5bee39ecc2b078f159eb75a81667d4ce563b10f65fd20bb8d53a99d4d2|
|public/assets/fonts/nova-fa.woff|3987a97a76219ec88dca475163f3a796f58823b2063e6be39170d1d16cc4b6f5|3987a97a76219ec88dca475163f3a796f58823b2063e6be39170d1d16cc4b6f5|
|scripts/admin.mjs|586d5b3a56de9051668b1f871062ca5ae62db853729aadd72b8d36da15d87fae|586d5b3a56de9051668b1f871062ca5ae62db853729aadd72b8d36da15d87fae|
|scripts/backup.mjs|432980983f05984a6fbd1669f4cf02c56422c45e0795ec17ea44aa0870bbe9fe|432980983f05984a6fbd1669f4cf02c56422c45e0795ec17ea44aa0870bbe9fe|
|scripts/sample-offers.mjs|1be34fa8d65787a863a28a0a7b5f5d8395f30fb63e913306b415c25088c1005c|1be34fa8d65787a863a28a0a7b5f5d8395f30fb63e913306b415c25088c1005c|
|server.mjs|7e278534d675a84d857a69ed08bbefd575db859c6972f3db445bf926aa954a3a|7e278534d675a84d857a69ed08bbefd575db859c6972f3db445bf926aa954a3a|
|server/api.mjs|eb6870573c3bfbc244f8ad44d0e7b51d53560fbaf120edef4c9453004047f458|eb6870573c3bfbc244f8ad44d0e7b51d53560fbaf120edef4c9453004047f458|
|server/catalog.mjs|65091c122d23d856e1c65be95d53ea5f116a7059a1027cffc20686c0f180fd06|65091c122d23d856e1c65be95d53ea5f116a7059a1027cffc20686c0f180fd06|
|server/config.mjs|1023c80d8d165b4c6bf2b38a2d4161f9afbb62065afba4f3713a28b5cee3c40a|1023c80d8d165b4c6bf2b38a2d4161f9afbb62065afba4f3713a28b5cee3c40a|
|server/db.mjs|8707078258fd30245367065449a7a8279714027fb3e448fa23ad695730113eb7|8707078258fd30245367065449a7a8279714027fb3e448fa23ad695730113eb7|
|server/orders.mjs|057ddca2ec4dc0e2009b996dd7944bf8f5350de36d697de0f78f018768b82daf|057ddca2ec4dc0e2009b996dd7944bf8f5350de36d697de0f78f018768b82daf|
|server/payments.mjs|456243088e8cd18352ff412fe95fb3ae50b6930a252125ba62a1328d51753bb7|456243088e8cd18352ff412fe95fb3ae50b6930a252125ba62a1328d51753bb7|
|server/public-pages.mjs|d7a31d1b181a1505dd2db55c6b591ecb004aab699fd484476d624e17195e84ea|d7a31d1b181a1505dd2db55c6b591ecb004aab699fd484476d624e17195e84ea|
|server/security.mjs|bd4728e1913b40d6b279c57bd88d328f4d6c2d035a1f281ce37cd4488d118a69|bd4728e1913b40d6b279c57bd88d328f4d6c2d035a1f281ce37cd4488d118a69|
|server/seed.mjs|d5f24a121127620fcc166f2bd6e0e9f7be3088965c6ba8042e3403b332f10166|d5f24a121127620fcc166f2bd6e0e9f7be3088965c6ba8042e3403b332f10166|
|server/tickets.mjs|d1ab157ef8bbab09799c57e7492ca2b8d7491089629b71c3b3110a304117a54e|d1ab157ef8bbab09799c57e7492ca2b8d7491089629b71c3b3110a304117a54e|
|server/zarinpal.mjs|9636944fcbc7dc420d0357ce87b985d31ea9f98c22ed24d7fd4c6de0459f9944|9636944fcbc7dc420d0357ce87b985d31ea9f98c22ed24d7fd4c6de0459f9944|
|start-local.cmd|2804be9328121441955ee8a302785482e8f4fcf1f2a63e490445c7a77b50c395|2804be9328121441955ee8a302785482e8f4fcf1f2a63e490445c7a77b50c395|
|start-local.sh|f211a77d1e51c5e364d33b5168d1fa300cafd794e6a691ff1832147536b7f941|f211a77d1e51c5e364d33b5168d1fa300cafd794e6a691ff1832147536b7f941|
|tests/backend.test.mjs|d0217e6551def992cc8238a36bc55c59fe660654fbf07fdf1aa852836bd9d2c3|d0217e6551def992cc8238a36bc55c59fe660654fbf07fdf1aa852836bd9d2c3|
|tests/client.test.mjs|cafe50725992b15f46d5aa200c1cefcfba7608256be39eb5fb5aeea61589d91e|cafe50725992b15f46d5aa200c1cefcfba7608256be39eb5fb5aeea61589d91e|
|tests/payment-contract.test.mjs|aea9c61753b45c9297f8095f2d7d6fd3b0ebb2170f27e415df33d69ff0bf7fa5|aea9c61753b45c9297f8095f2d7d6fd3b0ebb2170f27e415df33d69ff0bf7fa5|
|tests/qa/FINDINGS-FA.md|c8904d9b08d6657797355f2909eed2cd97b90c41cb4bc378eaaf96611119bbdb|c8904d9b08d6657797355f2909eed2cd97b90c41cb4bc378eaaf96611119bbdb|
|tests/qa/README.md|2b0dffa2bd3c4718e8f3ea184edbba1b8f63deb48183333e35a8cd279717784f|2b0dffa2bd3c4718e8f3ea184edbba1b8f63deb48183333e35a8cd279717784f|
|tests/qa/RESULTS.md|ba2684022fe043bee91cbeec9136c51d97cccca13869a5a6f1a43dd67f91ed17|ba2684022fe043bee91cbeec9136c51d97cccca13869a5a6f1a43dd67f91ed17|
|tests/qa/qa_api.py|de454cf8b227b05c11b53f510f3337b1c29946c35eecf759ce04ddce1ceff9fb|de454cf8b227b05c11b53f510f3337b1c29946c35eecf759ce04ddce1ceff9fb|
|tests/qa/qa_browser.py|09a304922d2af419920847133011f471c8f64371fc0d66275ca5a35a94d23fae|09a304922d2af419920847133011f471c8f64371fc0d66275ca5a35a94d23fae|
|tests/qa/qa_storefront.py|31081466d85aa779a20b36504e3f788ace687342bafcd989f1db7490d3340ac2|31081466d85aa779a20b36504e3f788ace687342bafcd989f1db7490d3340ac2|
|tests/release.test.mjs|33e9f17355fe3e86d4433ff0becedb455f26bc986da92550ce0c5d14cf63e10c|33e9f17355fe3e86d4433ff0becedb455f26bc986da92550ce0c5d14cf63e10c|
|tests/storefront.test.mjs|7b842e10459161a3ae2b37d53310f2da2be30e80c4d2163f3dc0ef48d6e62609|7b842e10459161a3ae2b37d53310f2da2be30e80c4d2163f3dc0ef48d6e62609|
