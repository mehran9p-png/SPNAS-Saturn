# SPNAS Bugfix — گزارش ممیزی Kai

تنها پایه SPNAS-Mix.zip با حجم 39,912,101 بایت و پکیج 1.3.0 بود. پیش از تغییر ۳۴ از ۳۴ تست موفق شد. هش SHA-256 پایه

`804f31804608f41646a6f03af5cd7b9494cf2ca30bf92089f2599c0e6f7ecf36`

## جدول تغییرات

|شماره|نتیجه|شاهد و روش|
|---|---|---|
|۱|انجام|در renderSummary گره‌های اختیاری پیش از replaceChildren فیلتر می‌شوند. در ChatGPT متن null قبل وجود داشت و بعد در هر دو عرض نبود. برای Windscribe هزینهٔ ماهانه همچنان نمایش داده شد.|
|۲|انجام|storefrontBase اسلش انتهایی را حذف می‌کند. در آزمون ریشه /api/bootstrap و در پروکسی /shop/api/bootstrap ثبت شد. روی ریشهٔ محلی خرابی قبلی تکرار نشد. تست زیرمسیر با بازنویسی مسیر مطلق assets در HTML توسط پراکسی بود، مطابق نیاز استقرار زیرپوشه.|
|۳|انجام|سطوح روشن، کارت‌ها، چیپ، تب و دکمه با همان خانوادهٔ بنفش هماهنگ شدند. کاشی مرکزی برای کنتراست شن تیره است. آیکن تم با تغییر و همگام‌سازی پوسته به‌روز می‌شود.|
|۴|انجام|اولویت hidden در CSS اصلاح شد. در دسکتاپ تب رسانه با سه کارت، صفر پیکان قابل مشاهده داشت.|
|۵|انجام|لغو کلیک تصویر در particles.js حذف شد. انتخاب در زمان لمس ذخیره می‌شود و در بازگشت از مسیر مقصد تا انتخاب بعدی باقی می‌ماند.|
|۶|انجام|نام موسیقی فقط یک بار در select ظاهر شد. فیلترهای رسانه، گیم و محصول به ترتیب با لوگوهای Apple Music، Roblox و Surfshark و ۳، ۱ و ۲ کارت آزموده شدند.|
|۷|انجام|در تور، Roblox به set-games و دو صحنهٔ YouTube و موسیقی به set-media رفتند. لینک محلی README-FA.md به #/tour اشاره دارد.|
|۸|انجام|شناسه با bdi در لینک راست‌چین فوتر قرار گرفت. حداقل ارتفاع ۴۰ پیکسل با حذف فاصلهٔ اضافی بین ردیف‌ها حفظ شد.|
|۹|انجام|ناوبری و میان‌بر تخفیف تنها برای مجموعهٔ دارای داده نمایش داده می‌شوند. در آزمون بدون فروش یا تخفیف، لینک خالی sale یا best دیده نشد. آدرس مستقیم قدیمی همچنان راه برگشت به کاتالوگ دارد.|
|۱۰|انجام|لینک مستقیم https://t.me/vaslkar در تماس و فوتر از تابع مشترک ساخته می‌شود.|
|۱۱|انجام|خطای فارسی درون فرم با تمرکز روی چک‌باکس جایگزین حباب تکراری مرورگر شد. اعتبارسنجی اجباری باقی ماند. بعد از تأیید خطا پاک شد و کاربر مهمان به ورود رسید. هر دو عرض آزموده شد.|
|۱۲|انجام|قواعد بقایای هیروهای قدیمی و کاشی‌های غیرفعال پاک شدند. atelier.svg و nova-pass.svg و silk.svg و فونت TTF تکراری حذف شدند. اندازه‌ها در ادامه آمده‌اند.|
|۱۳|انجام|چیدمان سه تب بدون جای خالی، فاصلهٔ خطوط تیتر و حاشیهٔ میان‌برها اصلاح شد. در عرض ۳۹۰ ارتفاع هدر ۵۷ و هیرو ۲۳۸ بود. در ۱۴۴۰ معادل ۷۱ و ۲۶۲ بود. سرریز افقی صفحهٔ اصلی در هر دو صفر بود.|
|۱۴|انجام|کارخانهٔ اصلی Three r160 با حفظ مجوز MIT از پوشش UMD به ماژول محلی three.module.js با export پیش‌فرض تبدیل شد. نسخهٔ کتابخانه تغییر نکرد. از import پویا استفاده شد. هیچ console سراسری فیلتر نشد. در خانه بارگیری نشد و هشدار قدیمی در آزمون بعد ظاهر نشد.|
|۱۵|انجام|SPNAS Display با unicode-range برای حروف لاتین وردمارک، عنوان محصول و رقم‌های قیمت استفاده شد. متن فارسی با NovaFa نمایش داده می‌شود. فونت در مرورگر بارگیری شد.|

**مجوز فونت همراه فقط در متادیتای فایل درج شده و فایل مجوز جداگانه ندارد.** مقدار ثبت‌شده «SIL Open Font License 1.1 / Custom Brand Font» است. این نقل متادیتاست و تأیید مستقل حقوق انتشار نیست. فایل با نام spnas-display.woff بدون تغییر محتوایی فقط در همین پروژه قرار دارد. LICENSE.txt قبلی مربوط به فونت فارسی است.

## اندازهٔ فایل‌ها به بایت

حجم فایل‌های روی دیسک، بدون فشرده‌سازی ZIP و بدون گزارش‌ها و تصاویر آزمون. این ارقام حجم دانلود اولیه نیستند.

|بخش|قبل|بعد|
|---|---:|---:|
|کل public|1212976|1054173|
|CSS|91409|83017|
|فونت|286816|141732|
|SVG|22050|15417|
|Three|669884|669558|

## آزمون لمس

Chromium با شبیه‌سازی لمس در ۳۹۰×۸۴۴. برای هر ردیف تصویر لمس و مسیر تأیید شد. بعد از بازگشت به خانه و پایان گذار، کلید محصول، رنگ و تصویر کامل canvas پس از ۸٫۰۵ ثانیه دوباره مقایسه شدند. Spotify و Roblox بستهٔ قابل خرید ندارند و لینک تماس آن‌ها حفظ شد. انتخاب در حافظهٔ همین صفحه است و با بازخوانی کامل از ابتدا شروع می‌شود.

|کارت|مقصد|رنگ|ثبات|
|---|---|---|---|
|gemini|`#/product/gemini`|#97acff|موفق|
|chatgpt|`#/product/chatgpt`|#73f7d1|موفق|
|claude|`#/product/claude`|#ffab7b|موفق|
|perplexity|`#/product/perplexity`|#72e5fa|موفق|
|roblox|`#/contact`|#a4beff|موفق|
|apple-music|`#/product/apple-music`|#ff94c2|موفق|
|youtube-premium|`#/product/youtube-premium`|#ff9399|موفق|
|spotify|`#/contact`|#66edac|موفق|
|surfshark|`#/product/surfshark`|#42e5df|موفق|
|windscribe|`#/product/windscribe`|#60b7ff|موفق|

## شواهد و بررسی قفل‌ها

تصاویر جدید در Bugfix/before و Bugfix/after با دو زیرپوشهٔ 390 و 1440 هستند. فایل‌های home-dark و home-light نمای کامل، light-top نمای ابتدای خانه، carousel ردیف منتخب، categories و catalog بخش دسته‌ها و کاتالوگ، footer فوتر، product و summary محصول و خلاصه، cart سبد و contact تماس را نشان می‌دهند. all-fit نمونهٔ پنهان شدن پیکان‌ها است.

فایل‌های server، scripts، server.mjs و package.json بایت‌به‌بایت با پایه مقایسه شدند. هیچ قیمت، دادهٔ سفارش، دسته یا منطق سرور و پرداخت عوض نشد. تنها تغییر تست در tests/backend.test.mjs در سنجش HEAD است. چون TTF بدون استفاده حذف شد، همان بررسی‌های وضعیت، MIME، بدنهٔ خالی، طول مثبت و cache برای هر سه WOFF واقعی اجرا شد. تعداد تست‌ها تغییر نکرد.

اسکن فهرست و محتوای زیپ نشانه‌ای از فایل محیط واقعی، دیتابیس، local.js، کلید خصوصی یا الگوهای متداول توکن پیدا نکرد. فایل‌های .env نمونه باقی مانده‌اند. هیچ CDN تازه‌ای اضافه نشد. اسکن الگویی تضمین نبود هر نوع اطلاعات حساس نیست. آزمون‌ها محلی بودند. کامیت، پوش و دیپلوی انجام نشد.

## خروجی کامل npm test پایه

```

> spnas-store@1.3.0 test
> node --test tests/*.test.mjs

✔ production configuration and payment gates (1.302538ms)
▶ HTTP storefront lifecycle on disposable persisted database
  ✔ healthy start, sample catalog and 18 distinct ChatGPT variants (39.563778ms)
  ✔ signup/login CSRF, origin guard, session rotation and role isolation (335.315848ms)
  ✔ order pricing, required quote, idempotency, ownership (42.352734ms)
  ✔ no double charge; verified demo clearly marked, admin fulfills but cannot override unpaid (59.475343ms)
  ✔ ticket replies, privacy, close/reopen (34.212739ms)
  ✔ moderated reviews and editable products/catalog; old order retains price snapshot (86.192708ms)
  ✔ profile and password updates, revocation of previous session, logout (382.643626ms)
  ✔ consistent live backup and schema version (49.799367ms)
✔ HTTP storefront lifecycle on disposable persisted database (1220.235561ms)
✔ provider adapter contract using deterministic local fixture only (not real PSP) (29.571245ms)
✔ SSR links, noindex gates, static font HEAD and restart persistence (262.642724ms)
✔ proxy identification only trusts expressly configured immediate peers (0.682355ms)
✔ production signup needs an expiring single-use code bound to browser and address (285.107433ms)
✔ v4 migration preserves merchant visibility and a pre-upgrade backup restores independently (79.44353ms)
✔ client: stable checkout keys, stale cart cleanup and busy protection (18.542351ms)
✔ client: direct pages, catalog search, Persian normalization and tab identity changes (3.897832ms)
✔ blocked session storage reuses a key per user and checkout (1.530402ms)
✔ provider contract rejects false success, stale callback and mismatched amount, settles once only (36.011999ms)
✔ untrusted redirect and unknown PSP result fail closed; repeat payment and cancel blocked (22.78142ms)
✔ duplicate verified reference cannot settle a second order (33.643704ms)
✔ production rejects demo and HTTP; without configured adapter provider refuses startup (0.649485ms)
✔ currency, authority, changed redirect policy and interrupted verification (36.808148ms)
✔ interrupted creation blocks retry and cancel, confirmed failure permits cancellation (30.127749ms)
✔ offline recovery keeps unresolved attempts locked and verifies an exact provider match once (27.460347ms)
✔ field conflicts, term changes, immutable product history and private settings (28.658033ms)
✔ demo origin, explicit peer and provider gates (1.579624ms)
✔ session revoked while body is awaiting completion cannot write (82.998775ms)
✔ invalid JSON, size and media type rejected before mutation (60.12603ms)
✔ equal totals with changed lines, key replay, and exact page boundary (302.656155ms)
Request error: Error unknown
✔ stale moderation rejected, archive hides listing, editor content rendered as text (125.173203ms)
✔ SSR and static assets reject external links, backup rejects dangling link (76.12157ms)
✔ Zarinpal: fixed host, rial conversion, repeat verification and failures (2.48367ms)
✔ Offer terms persist with order, paid rankings exclude demo and pending orders (35.641268ms)
ℹ tests 34
ℹ suites 0
ℹ pass 34
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 3212.34422

```

## خروجی کامل npm test نهایی

```

> spnas-store@1.3.0 test
> node --test tests/*.test.mjs

✔ production configuration and payment gates (1.788757ms)
▶ HTTP storefront lifecycle on disposable persisted database
  ✔ healthy start, sample catalog and 18 distinct ChatGPT variants (49.123136ms)
  ✔ signup/login CSRF, origin guard, session rotation and role isolation (776.961293ms)
  ✔ order pricing, required quote, idempotency, ownership (116.165909ms)
  ✔ no double charge; verified demo clearly marked, admin fulfills but cannot override unpaid (211.150173ms)
  ✔ ticket replies, privacy, close/reopen (139.507123ms)
  ✔ moderated reviews and editable products/catalog; old order retains price snapshot (301.456832ms)
  ✔ profile and password updates, revocation of previous session, logout (826.924859ms)
  ✔ consistent live backup and schema version (118.200636ms)
✔ HTTP storefront lifecycle on disposable persisted database (2956.574367ms)
✔ provider adapter contract using deterministic local fixture only (not real PSP) (53.672326ms)
✔ SSR links, noindex gates, static font HEAD and restart persistence (457.201175ms)
✔ proxy identification only trusts expressly configured immediate peers (0.714823ms)
✔ production signup needs an expiring single-use code bound to browser and address (1000.837312ms)
✔ v4 migration preserves merchant visibility and a pre-upgrade backup restores independently (222.258971ms)
✔ client: stable checkout keys, stale cart cleanup and busy protection (66.620896ms)
✔ client: direct pages, catalog search, Persian normalization and tab identity changes (9.421548ms)
✔ blocked session storage reuses a key per user and checkout (4.2948ms)
✔ provider contract rejects false success, stale callback and mismatched amount, settles once only (98.883801ms)
✔ untrusted redirect and unknown PSP result fail closed; repeat payment and cancel blocked (83.892761ms)
✔ duplicate verified reference cannot settle a second order (96.871891ms)
✔ production rejects demo and HTTP; without configured adapter provider refuses startup (0.993052ms)
✔ currency, authority, changed redirect policy and interrupted verification (52.775251ms)
✔ interrupted creation blocks retry and cancel, confirmed failure permits cancellation (38.28144ms)
✔ offline recovery keeps unresolved attempts locked and verifies an exact provider match once (31.119645ms)
✔ field conflicts, term changes, immutable product history and private settings (43.58513ms)
✔ demo origin, explicit peer and provider gates (4.119706ms)
✔ session revoked while body is awaiting completion cannot write (153.960383ms)
✔ invalid JSON, size and media type rejected before mutation (70.878492ms)
✔ equal totals with changed lines, key replay, and exact page boundary (303.71099ms)
Request error: Error unknown
✔ stale moderation rejected, archive hides listing, editor content rendered as text (138.130971ms)
✔ SSR and static assets reject external links, backup rejects dangling link (83.453212ms)
✔ Zarinpal: fixed host, rial conversion, repeat verification and failures (2.303711ms)
✔ Offer terms persist with order, paid rankings exclude demo and pending orders (36.358016ms)
ℹ tests 34
ℹ suites 0
ℹ pass 34
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 6759.193512

```
