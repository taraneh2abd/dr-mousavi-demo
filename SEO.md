# سئو و آمار — راهنمای کار

## ۱) Google Search Console (نمایش، کلیک، CTR، جایگاه)
1. وارد https://search.google.com/search-console شوید ← Add property ← **URL prefix** و این آدرس را بدهید:
   `https://taraneh2abd.github.io/dr-mousavi-demo/`
2. روش تأیید **HTML file**: فایلی که گوگل می‌دهد (`google....html`) را در ریشه‌ی مخزن، شاخه‌ی `gh-pages`، آپلود کنید (GitHub ← Add file ← Upload files) و Verify بزنید. فایل را پاک نکنید.
3. منوی **Sitemaps** ← `sitemap.xml` را ثبت کنید.
4. در **URL Inspection** آدرس `design-1/` را بزنید ← **Request indexing**. برای مقاله‌ها هم می‌شود (سهمیه‌ی روزانه دارد).

گزارش‌ها: **Performance** (کلیک، نمایش، CTR، میانگین جایگاه، به تفکیک عبارت، صفحه و کشور)، **Pages** (وضعیت ایندکس).

## ۲) آمار بازدید
شناسه‌ها را در `assets/js/analytics.js` بگذارید (تا وقتی خالی‌اند چیزی بارگذاری نمی‌شود):

- **GoatCounter** (ساده، بدون کوکی): در https://www.goatcounter.com حساب بسازید، مثلاً کد `drmousavi`، و مقدار `goatcounter: "drmousavi"` را بگذارید. داشبورد: `https://drmousavi.goatcounter.com`
- **GA4**: در https://analytics.google.com یک Property و Web data stream بسازید و `ga4: "G-XXXXXXXXXX"` را بگذارید. گزارش‌ها: Realtime، Acquisition (منابع ورودی)، Engagement ← Pages، User ← Demographics (کشور و شهر).
  گزارش‌هایی وجود دارد که GA4 برای کاربران داخل ایران کار نمی‌کند؛ پیش از اتکا به آن آزمایش کنید.

کلیک روی تلفن، شبکه‌های اجتماعی، نقشه و پخش ویدیو به‌عنوان رویداد ثبت می‌شود.

GitHub خودش آمار بازدیدکننده‌ی سایت نمی‌دهد. بخش Insights ← Traffic فقط بازدید **صفحه‌ی مخزن** در ۱۴ روز اخیر است.

## ۳) ویرایش مقاله‌ها
متن‌ها: `tools/content/design-1.txt` تا `design-3.txt`. بعد از ویرایش:

    python tools/build.py        # صفحه‌های مقاله، فهرست‌ها و sitemap.xml
    python tools/prerender.py    # فقط اگر assets/js/common.js تغییر کرد

تاریخ انتشار در `tools/build.py` (`DATE_ISO`, `DATE_FA`) است.

## ۴) بعد از تأیید دکتر
- مقاله‌ها را دکتر بخواند؛ سپس جمله‌ی «هنوز به تأیید پزشک نرسیده» را در `tools/build.py` با نام و تاریخ بازبینی عوض کنید.
- عبارت «نسخه‌ی نمایشی» در پانویس و پنل رنگ را بردارید.
- دامنه‌ی اختصاصی بخرید و وصل کنید (بعد `BASE` در `tools/build.py` و آدرس‌های canonical را عوض کنید).
- لینک سایت را در بیوی اینستاگرام، تلگرام، بله و صفحه‌ی bartarinha بگذارید.
- Google Business Profile برای مطب بسازید (دسترسی و تأیید دکتر لازم است).
