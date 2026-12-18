# دليل رفع وتشغيل نسخة Omniposts.online المنظّمة (Modular + Supabase)

## 1. هيكل المشروع الجديد
```text
omniposts-modular/
├── index.html                    # صفحة خفيفة جداً بدون أي base64
├── assets/
│   ├── css/style.css             # تنسيقات الموقع
│   ├── js/
│   │   ├── config.js             # إعدادات Supabase (anon key فقط!)
│   │   ├── supabase-client.js    # ربط Postgres + Storage
│   │   ├── templates.js          # بيانات القوالب فقط (خفيف بدون صور)
│   │   └── app.js                # منطق الموقع والتحميل الكسول (Lazy Load)
│   └── img/<template_id>/        # كل الصور والفيديوهات ملفات مستقلة (.webp / .mp4)
├── templates/<template_id>.html  # ملف HTML مستقل لكل قالب (يُحمّل عند الفتح فقط)
└── supabase/schema.sql           # جداول Postgres وسياسات الحماية RLS
```

## 2. خطوات رفع الموقع على الاستضافة (Vercel أو Cloudflare Pages أو GitHub)
1. فك ضغط الملف `omniposts-modular-supabase.zip`.
2. ارفع محتويات مجلد `omniposts-modular/` إلى مستودع **GitHub** (أو اسحب المجلد مباشرة في **Vercel / Cloudflare Pages**).
3. **أمر البناء (Build Command):** لا يوجد (موقع static HTML/CSS/JS).
4. **مجلد الإخراج (Output Directory):** `.` (الجذر).
5. اربط الدومين `omniposts.online` من إعدادات Domains.

## 3. خطوات ربط Supabase (حوالي 5 دقائق)
1. أنشئ مشروع جديد على [supabase.com](https://supabase.com).
2. افتح **SQL Editor** ← **New Query** ← الصق محتوى ملف `supabase/schema.sql` ← اضغط **Run**.
3. افتح **Storage** ← **New Bucket**:
   - الاسم: `invitations-assets`
   - فعّل **Public bucket**.
   - ارفع مجلدات الصور الموجودة داخل `assets/img/` إلى داخل هذا الـ bucket (بنفس الأسماء).
   - أضف policy: **SELECT** مسموح للـ `anon` و`authenticated`، و**INSERT** مسموح للـ `authenticated` فقط.
4. افتح **Project Settings** ← **API**:
   - انسخ **Project URL** و**`anon` public key**.
   - **ممنوع تماماً** وضع `service_role` key في أي ملف على العميل!
5. افتح `assets/js/config.js` والصق القيمتين، واجعل `USE_STORAGE_FOR_ASSETS: true` لو رفعت الصور على Storage.

## 4. كيف يعمل رابط الضيف؟
بعد حفظ الدعوة في جدول `invitations`، رابط الضيف يكون:
`https://omniposts.online/?id=<UUID>`
وعندما يفتحه أي شخص من أي جهاز، يجلب الموقع الدعوة من Postgres ويحمّل **القالب المطلوب فقط** (`templates/<id>.html`) ويمرر له البيانات عبر `postMessage`، وأي رد حضور (`RSVP`) يُحفظ مباشرة في جدول `rsvps`.
