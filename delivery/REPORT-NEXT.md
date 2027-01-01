# گزارش ممیزی SPNAS Lilac Next

نتیجهٔ npm test برابر ۳۳ موفق از ۳۴ است. خط ۹۵ در tests/backend.test.mjs نسخهٔ ۵ را می‌خواهد و مهاجرت الزامی نسخهٔ ۶ می‌سازد. چون تغییر این خط مجاز نبود، خطا باقی است. تنها تغییر تست در خط ۱۲، شمار دسته‌ها از ۹ به ۱۳ است. آزمون مستقل مهاجرت و بازیابی نسخهٔ پشتیبان موفق بود. هیچ کامیت، پوش یا استقراری انجام نشد.

## قدم صفر

مبنای محلی SPNAS-1.3.0-Lilac.zip با ۱۸٬۳۳۹٬۹۱۷ بایت، ۱۷۶ ورودی شامل ۱۵۵ فایل و ۲۱ پوشه، نسخهٔ پکیج 1.3.0 و SHA-256 زیر تأیید شد.

`715c43f011797c08405991c95e66f8676ce41769e4c706ddd2001e594219eadc`

در follow انتخاب دستی چرخه را متوقف می‌کند. در هیروی جدید هم انتخاب تا خروج از خانه یا بارگذاری مجدد حفظ می‌شود. تصاویر این مرحله فقط در delivery/Next هستند. گزارش‌ها و تصاویر قدیمی همراه پایه حفظ شدند.

## ۱. ذرات

فرم از شفافیت تصویر محلی نمونه‌برداری و ذخیره می‌شود. پراکندگی ذرات به گذار محدود است. در سکون فرم کامل نمایش داده می‌شود. خارج از دید و در برگهٔ پنهان حرکت متوقف می‌شود. عملکرد روی سخت‌افزار گوشی اندازه‌گیری نشده است.

## ۲. چرخه

کنترل‌های پخش، توقف و تغییر دستی هیرو حذف شدند. دکمه‌های ردیف برای پیمایش کارت‌ها هستند. با کاهش حرکت سیستم، نمایش ثابت است. جستجو و لینک کارت‌ها باقی ماندند.

## ۳. منتخب

شعاع قاب، تب‌ها، تصاویر و کارت‌ها و فاصله‌های ردیف هماهنگ شدند. برای دسترسی به هر ده کارت، تب پیش‌فرض «همه» افزوده شد. این تغییر از درخواست صرفاً ظاهری فراتر می‌رود. فیلترهای قبلی در دسترس‌اند. نشان ضمانت یا زمان فعال‌سازی اضافه نشد.

## ۴. کاتالوگ

موسیقی، ویدیو، وی‌پی‌ان و بازی اضافه شدند. بسته‌های جدید به تومان برای Apple Music دوماهه ترکیه ۶۰۰٬۰۰۰ و آمریکا ۷۰۰٬۰۰۰، YouTube Premium یک‌ماهه ۳۰۰٬۰۰۰، Surfshark دوماهه ۵۸۰٬۰۰۰ و Windscribe یک‌ساله ۱٬۷۶۰٬۰۰۰ هستند. Spotify و Roblox بسته و قیمت ندارند. شش SVG محلی بازطراحی‌شده‌اند و فایل رسمی برند نیستند. وابستگی جدیدی اضافه نشد.

مهاجرت ۶ در تراکنش، دسته و محصول موجود را بر اساس slug رد می‌کند و فقط برای محصول تازه بسته می‌سازد. سقف نسخه و واردکردن داده‌های سید نیز به‌روز شدند. هیچ جدول یا ستون جدیدی ساخته نشد. اجرای مجدد، حفظ داده و کلید خارجی جداگانه بررسی شدند.

محدودیت مهم مدیریتی در server/catalog.mjs است. API عمومی محصول بدون بسته را برنمی‌گرداند. رابط در صورت وجود دستهٔ فعال و نبود محصول در پاسخ، کارت «تماس بگیرید» را به صفحهٔ تماس وصل می‌کند. در نتیجه غیرفعال کردن خود محصول به‌تنهایی این کارت را پنهان نمی‌کند. برای حذف آن از نمایش باید دسته نیز غیرفعال شود. تغییر کاتالوگ سرور خارج از مجوز بود.

## ۵. گذار

چرخه با فاصلهٔ ۴۵۰۰ میلی‌ثانیه و گذار هدف ۹۰۰ میلی‌ثانیه تنظیم شده است. در Chromium از تغییر data-form تا data-settled برای ChatGPT به Gemini حدود ۹۱۶٫۷ میلی‌ثانیه ثبت شد. نور و رنگ با فرم تغییر می‌کنند.

## ۶. پیمایش

اسنپ افقی، کشیدن با ماوس و پیمایش دکمه‌ای پیاده شد. روی موبایل پس از سوایپ جابه‌جایی ۱۷۵ پیکسل شامل کارت ۱۶۵ و فاصلهٔ ۱۰ بود. در دسکتاپ دکمه و سپس درگ ردیف را به حدود منفی ۲۹۵ و منفی ۵۹۱ رساندند. چرخ افقی فیزیکی مستقلاً آزمایش نشد.

## اندازه‌ها و بازتولید آزمون

| عرض × ارتفاع | هدر | هیرو | ابتدای کارت | ابتدای دسته‌ها | سرریز افقی صفحه |
|---|---|---|---|---|---|
| 390 × 844 | 57 | 237.80 | 442.80 | 762.23 | 0 |
| 1440 × 960 | 71 | 290 | 501 | 896.17 | 0 |

همهٔ اعداد پیکسل CSS هستند. ابتدای دسته‌ها در نمای اول دیده می‌شود. تصاویر before و after در دو عرض، نسخه‌های full، دو تصویر shelf و ده تصویر hero در Next قرار دارند.

آزمون تعاملی با Chromium و ورودی شبیه‌سازی‌شده انجام شد. آزمون دستی روی گوشی فیزیکی انجام نشد. برای تکرار، خانه را باز کنید و نبود کنترل هیرو را بررسی کنید. در تب همه هر کارت را به دید بیاورید، لمس را شروع کنید و بدون بازکردن لینک لغو کنید. بعد از نشستن لوگو ۸ ثانیه صبر کنید و تصویر را با hero مربوط مقایسه کنید. تست خودکار از touchStart و touchCancel و ۸۱۰۰ میلی‌ثانیه انتظار برای هر کارت استفاده کرد. لمس کامل لینک را باز می‌کند. روی دسکتاپ هاور را نیز بررسی کنید. دو کارت استعلام باید بدون قیمت به تماس بروند. ردیف را با انگشت یا ماوس بکشید و تراز انتهای حرکت را ببینید. خروجی ثبت‌شده در ادامه آمده است.

## کنترل فایل‌ها

scripts و package.json بایت‌به‌بایت ثابت ماندند. جدول زیر SHA-256 تمام فایل‌های سرور را نشان می‌دهد.

| فایل | پیش | پس | وضعیت |
|---|---|---|---|
| server/api.mjs | `d13780f95a5f2bb25a30154953b16cd57353c5587f4528550c81e2b769334557` | `d13780f95a5f2bb25a30154953b16cd57353c5587f4528550c81e2b769334557` | ثابت |
| server/catalog.mjs | `9b2e27ecddf2593c0d6154193a423ed70d15d2cee05eca804a686eaf4c3dbbd8` | `9b2e27ecddf2593c0d6154193a423ed70d15d2cee05eca804a686eaf4c3dbbd8` | ثابت |
| server/config.mjs | `ccd55484e20ee1ed2508d9d83b9982af0095e83b65a75a9d52fecb6d5c34a614` | `ccd55484e20ee1ed2508d9d83b9982af0095e83b65a75a9d52fecb6d5c34a614` | ثابت |
| server/db.mjs | `4a4fbc4d14939ec44a6f029700b5a4f55875e1f0b91811f6fd5e30f9723cd26a` | `d62371691e9667125e2d308f89152019e4fc83a49629b6868307871705c63f7e` | تغییر |
| server/orders.mjs | `e422978e69c856e6d089fdf9dfa754dbc7ded6f5f6ee2f7563b219abcaa511c8` | `e422978e69c856e6d089fdf9dfa754dbc7ded6f5f6ee2f7563b219abcaa511c8` | ثابت |
| server/payments.mjs | `bb87ac4b61d166d8437ca8fb2a8ee45b7bf0f5210ca343722aaa59b3b88e9c06` | `bb87ac4b61d166d8437ca8fb2a8ee45b7bf0f5210ca343722aaa59b3b88e9c06` | ثابت |
| server/public-pages.mjs | `fa045b8f5d509401f82c7072564fabf5fa8ee5315eb03eab197de746c2e14df6` | `fa045b8f5d509401f82c7072564fabf5fa8ee5315eb03eab197de746c2e14df6` | ثابت |
| server/registration.mjs | `ed9f974e9b35e066b803b61b94ba3ee76ace130945994d0199504e411ef4dfb2` | `ed9f974e9b35e066b803b61b94ba3ee76ace130945994d0199504e411ef4dfb2` | ثابت |
| server/security.mjs | `f2a8e63e73cde0dbf5880cb6f4463463d2dadc099858fe77443d1f1d98cfda98` | `f2a8e63e73cde0dbf5880cb6f4463463d2dadc099858fe77443d1f1d98cfda98` | ثابت |
| server/seed.mjs | `d5f24a121127620fcc166f2bd6e0e9f7be3088965c6ba8042e3403b332f10166` | `5f7f0880c326e51956d837c4dc66eddf3631a4aaacbe7d156c2489a6ef193bf9` | تغییر |
| server/tickets.mjs | `d1ab157ef8bbab09799c57e7492ca2b8d7491089629b71c3b3110a304117a54e` | `d1ab157ef8bbab09799c57e7492ca2b8d7491089629b71c3b3110a304117a54e` | ثابت |
| server/zarinpal.mjs | `9636944fcbc7dc420d0357ce87b985d31ea9f98c22ed24d7fd4c6de0459f9944` | `9636944fcbc7dc420d0357ce87b985d31ea9f98c22ed24d7fd4c6de0459f9944` | ثابت |
| server.mjs | `1560f10a58ccc1149c24580fe31f373b17242170359b88cafd3be71be6cfc0dc` | `1560f10a58ccc1149c24580fe31f373b17242170359b88cafd3be71be6cfc0dc` | ثابت |

## اسکن بسته

نام فایل‌ها برای تنظیمات واقعی محیط، بانک اطلاعاتی، کلید و گواهی خصوصی و محتوای فایل‌ها برای الگوهای متداول کلید خصوصی، AWS، GitHub، Google و توکن‌های API بررسی شد. موردی یافت نشد. سه فایل نمونهٔ محیط حفظ شدند. این بررسی الگویی همهٔ انواع احتمالی اسرار را پوشش نمی‌دهد.

## مرورگر

```text
SPNAS: http://127.0.0.1:4670 | payments=disabled
after 390 [[0, 57], [72, 237.796875], [442.796875, 240.4375], [762.234375, 154], 390]
timing [['data-form', 'gemini', 5871], ['data-settled', 'gemini', 6787.699999999255]]
touch 8s chatgpt OK
touch 8s gemini OK
touch 8s claude OK
touch 8s perplexity OK
touch 8s roblox OK
touch 8s apple-music OK
touch 8s youtube-premium OK
touch 8s spotify OK
touch 8s surfshark OK
touch 8s windscribe OK
after 1440 [[0, 71], [103, 290], [501, 280.328125], [896.171875, 107.796875], 1440]
button scroll -295
drag [-591, 282]
SPNAS: http://127.0.0.1:4671 | payments=disabled
before 390 [[0, 57], [72, 237.796875], [424.796875, 214.171875], [717.96875, 154], 390]
before 1440 [[0, 71], [103, 290], [495.84375, 277.28125], [885.96875, 107.796875], 1440]
console []

```

## بررسی تکمیلی و smoke

```text
SPNAS: http://127.0.0.1:4678 | payments=disabled

> spnas-store@1.3.0 smoke
> node scripts/smoke.mjs http://127.0.0.1:4678

PASS: health, bootstrap, assets, CSP, product HTML and canonical
reduced motion: static
swipe [-175, 165]
inquiry spotify #/contact
inquiry roblox #/contact
apple cart OK
hover 8s OK
errors []

```

## مهاجرت مستقل

```text
v5 -> v6: preserved prior rows, 13 active categories
apple-music [ 600000, 700000 ]
youtube-premium [ 300000 ]
surfshark [ 580000 ]
windscribe [ 1760000 ]
spotify []
roblox []
reopen, forced replay, merchant values, SQLite integrity, FK: PASS
v4 -> v6 + merchant visibility + independent v4 backup: PASS

```

## npm test

```text

> spnas-store@1.3.0 test
> node --test tests/*.test.mjs

✔ production configuration and payment gates (2.662277ms)
▶ HTTP storefront lifecycle on disposable persisted database
  ✔ healthy start, sample catalog and 18 distinct ChatGPT variants (48.448906ms)
  ✔ signup/login CSRF, origin guard, session rotation and role isolation (785.103023ms)
  ✔ order pricing, required quote, idempotency, ownership (94.319216ms)
  ✔ no double charge; verified demo clearly marked, admin fulfills but cannot override unpaid (128.480785ms)
  ✔ ticket replies, privacy, close/reopen (65.305516ms)
  ✔ moderated reviews and editable products/catalog; old order retains price snapshot (202.607409ms)
  ✔ profile and password updates, revocation of previous session, logout (578.110564ms)
  ✔ consistent live backup and schema version (66.176217ms)
✔ HTTP storefront lifecycle on disposable persisted database (2684.730951ms)
✔ provider adapter contract using deterministic local fixture only (not real PSP) (48.228264ms)
✔ SSR links, noindex gates, static font HEAD and restart persistence (402.725725ms)
✔ proxy identification only trusts expressly configured immediate peers (2.63762ms)
✔ production signup needs an expiring single-use code bound to browser and address (411.754607ms)
✖ v4 migration preserves merchant visibility and a pre-upgrade backup restores independently (81.303918ms)
✔ client: stable checkout keys, stale cart cleanup and busy protection (20.640421ms)
✔ client: direct pages, catalog search, Persian normalization and tab identity changes (5.955035ms)
✔ blocked session storage reuses a key per user and checkout (2.43125ms)
✔ provider contract rejects false success, stale callback and mismatched amount, settles once only (46.367789ms)
✔ untrusted redirect and unknown PSP result fail closed; repeat payment and cancel blocked (26.673166ms)
✔ duplicate verified reference cannot settle a second order (32.352301ms)
✔ production rejects demo and HTTP; without configured adapter provider refuses startup (0.798332ms)
✔ currency, authority, changed redirect policy and interrupted verification (41.118861ms)
✔ interrupted creation blocks retry and cancel, confirmed failure permits cancellation (33.02983ms)
✔ offline recovery keeps unresolved attempts locked and verifies an exact provider match once (23.029778ms)
✔ field conflicts, term changes, immutable product history and private settings (28.489475ms)
✔ demo origin, explicit peer and provider gates (1.95961ms)
✔ session revoked while body is awaiting completion cannot write (124.486472ms)
✔ invalid JSON, size and media type rejected before mutation (90.290661ms)
✔ equal totals with changed lines, key replay, and exact page boundary (300.176583ms)
Request error: Error unknown
✔ stale moderation rejected, archive hides listing, editor content rendered as text (141.263027ms)
✔ SSR and static assets reject external links, backup rejects dangling link (96.48355ms)
✔ Zarinpal: fixed host, rial conversion, repeat verification and failures (2.707496ms)
✔ Offer terms persist with order, paid rankings exclude demo and pending orders (46.067838ms)
ℹ tests 34
ℹ suites 0
ℹ pass 33
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 5471.451206

✖ failing tests:

test at tests/backend.test.mjs:84:1
✖ v4 migration preserves merchant visibility and a pre-upgrade backup restores independently (81.303918ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
  
  6 !== 5
  
      at TestContext.<anonymous> (file:///workspace/next/SPNAS/tests/backend.test.mjs:95:9)
      at async Test.run (node:internal/test_runner/test:1409:7)
      at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: 6,
    expected: 5,
    operator: 'strictEqual',
    diff: 'simple'
  }

```
