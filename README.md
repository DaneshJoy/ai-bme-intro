# ai-bme-intro — مقدمهٔ هوش مصنوعی و کاربرد آن در مهندسی پزشکی

دورهٔ VitePress با ۱۰ جلسه، شش فایل پایتون، سه نوتبوک و یک آزمایشگاه HTML مستقل.

## پیش‌نیاز

Node.js و npm.

## اجرا (سایت درس)

```bash
cd ai-bme-intro
npm ci
npm run dev      # سرور توسعه
npm run build    # ساخت .vitepress/dist
npm run preview  # http://127.0.0.1:4173/courses/ai-bme-intro/
```

## پیش‌نمایش کارت‌های دوره (Workspace)

صفحهٔ کارت‌ها (`index.html` این مخزن) در VitePress ساخته نمی‌شود؛ برای دیدن آن از ریشهٔ Workspace اجرا کنید:

```bash
python3 workspace-tools/serve.py
```

سپس `http://127.0.0.1:8000/courses/ai-bme-intro/`. کارت هر جلسه به صفحهٔ ساخته‌شدهٔ همان جلسه لینک است؛ `preview.py` اگر منابع از آخرین Build جدیدتر باشند، خودش `npm run build` را اجرا می‌کند. بعد از تغییر جلسه‌ها فقط `serve.py` را دوباره اجرا کنید (پاسخ‌ها `no-store` هستند و کش مرورگر مانع نمی‌شود).

## محتوا

| مسیر | چیست |
|---|---|
| `docs/lessons/*.md` | منبع ۱۰ جلسه |
| `docs/public/code/` | فایل‌های `.py`، نوتبوک‌ها و `requirements.txt` |
| `docs/public/labs/search_lab.html` | آزمایشگاه جست‌وجوی گرید (HTML مستقل) |
| `course.json` | فهرست جلسه‌ها و آزمایشگاه |
