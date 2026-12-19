# الدفع بـ Whop — Edge Function + التفعيل التلقائي (المواصفة المعتمدة)

نُفِّذت المواصفة حرفيًا: Supabase Edge Function باسم `whop-payments`، جدول `payment_transactions`، أسعار بالدولار، والتوجيه إلى `purchase_url` بتاع Whop. التصميم السابق (Vercel + `purchase_orders` + inline variant في مسار `/api/whop/*`) **اتشال بالكامل**، وفضل منه حاجة واحدة: كود التحقق من توقيع الـwebhook (اتنقل جوه الدالة الجديدة).

---

## 1. الملفات

| المسار | إيه ده |
|---|---|
| `supabase/migrations/2026-12-19-whop-payments.sql` | جدول `payment_transactions` + الدالة `whop_apply_payment` (إضافة الرصيد مرة واحدة) + `admin_list_payments` |
| `supabase/migrations/2026-12-19-private-settings.sql` | جدول `private_settings` (service role بس) — بيخزّن سر توقيع الـwebhook بدل ما يعدي على أي حد |
| `supabase/migrations/2026-12-19-payment-account-binding.sql` | ربط الدفعة بالحساب (`user_id`) + `expected_usd` + تحقق المبلغ + الحالات `needs_review` / `amount_mismatch` / `user_not_found` |
| `supabase/functions/whop-payments/index.ts` | الـEdge Function: `create_checkout` + استقبال الـwebhook |
| `assets/js/whop-checkout.js` | الواجهة العامة: زر الشراء، حالة التحميل، التوجيه لصفحة الدفع، ومعالجة العودة بـ`?whop_paid=1` |
| `checkout.html` | **صفحة الدفع الكاملة** على `/checkout` — هيدر الموقع وهويته، بدون فوتر ولا أقسام الهبوط |
| `assets/js/checkout-page.js` | منطق صفحة الدفع: الحماية، إنشاء الـcheckout، تركيب Whop Elements، رسالة الخطأ وإعادة المحاولة |
| `vercel.json` | rewrite لـ`/checkout` → `/checkout.html` (نسخة كاملة) |
| `tools/test-whop-function.mjs` | ٢٥ اختبار محلي للدالة (بدون إنترنت ولا قاعدة بيانات) |

### تعديل واحد في `index.html`

بعد آخر سطر سكريبت في `<body>`:

```html
<script src="assets/js/nx-landing.js"></script>
<script src="assets/js/whop-checkout.js?v=3"></script>   <!-- ← السطر الجديد -->
```

مفيش تعديل في `app.js` ولا في القوالب. الموديول بيلفّ `nxPlan` و`requestPack` ويحقن اللي محتاجه.

### صفحة الدفع `/checkout`

صفحة كاملة مستقلة (`checkout.html`) على مسار `/checkout`، فيها هيدر الموقع وهويته، **بدون فوتر ولا أقسام هبوط**. الـcheckout بيتركّب جواها بـWhop Elements و`checkoutConfiguration` — مفيش توجيه لـwhop.com ومفيش مودال.

- **«رجوع للخطط»** في أعلى الصفحة → `/?go=pricing` والموقع يفتح صفحة الأسعار.
- **محمية:** من غير تسجيل دخول → `/?checkout=<pack>` والموقع يوديه لتسجيل الدخول، وبعد الدخول يرجع تلقائيًا لنفس الباقة.
- **خطأ:** رسالة واضحة + زر «إعادة المحاولة» + لينك رجوع للخطط.
- **بعد النجاح:** `onComplete` → `/?whop_paid=1&plan=<اسم الباقة>` → رسالة نجاح وتحديث الرصيد تلقائيًا.
- اللغة بتتبع لغة الموقع المحفوظة (`op_v2_lang`) وفيه زر تبديل.

---

## 2. أعمدة `profiles` الحقيقية (اتفحصت على المشروع الفعلي، مش افتراضات)

```
id · email · full_name · plan · is_owner · active · credits · created_at
```

التحقق: `GET /rest/v1/profiles?select=id,email,full_name,plan,is_owner,active,credits&limit=1` رجع **200**. و`payment_transactions` مش موجودة قبل الميجريشن (404) — يعني الجدول جديد فعلًا.

الدالة بتستخدم: `credits` (الرصيد)، `active` (التفعيل)، `plan` (الخطة)، `email` (المطابقة). مفيش أي عمود مخترع، ومفيش أي حاجة زي `CR:|RWD:|PAID:`.

---

## 3. النشر — من غير Supabase CLI (من اللوحة)

الـCLI مش شرط. من لوحة Supabase:

1. **SQL**: SQL Editor → الصق الملفات دي بالترتيب → Run لكل واحد:
   `2026-12-19-whop-payments.sql` → `2026-12-19-private-settings.sql` → `2026-12-19-payment-account-binding.sql`.
   (كلهم additive: مفيش أي تغيير على صف موجود.)
2. **الدالة**: Edge Functions → **Deploy a new function** → اسم `whop-payments` → اختار **Via Editor** → الصق محتوى `index.ts` → Deploy.
3. **إطفاء التحقق من JWT**: في إعدادات الدالة (Settings → Verify JWT) اقفله، لأن Whop مش بيبعت Supabase JWT. بالـCLI ده `--no-verify-jwt`.
4. **الأسرار**: Edge Functions → Secrets:
   - `WHOP_API_KEY` (محمد بيضيفه بنفسه)
   - `WHOP_COMPANY_ID` = `biz_vVqsxek3YSc1bu`
   - `WHOP_PRODUCT_ID` (اختياري)
   - `SUPABASE_URL` و`SUPABASE_SERVICE_ROLE_KEY` موجودين تلقائيًا.
   - سر الـwebhook **مش** بيتحط هنا: بيتخزن في `private_settings` أوتوماتيك (شوف الخطوة ٥).
5. **الـWebhook — بيتعمل من الدالة نفسها**:
   `POST /functions/v1/whop-payments` بالـbody `{"action":"admin_create_webhook"}`، وبيتصرح له بـ:
   - `Authorization: Bearer <SERVICE_ROLE_KEY>` (service role)، أو
   - توكن مستخدم مالك (الدالة بتسأل `is_owner()` بجلسته)، أو
   - هيدر `x-setup-token` مطابق لصف `admin_setup_token` في `private_settings` (استخدام واحد، بيتشال بعد النجاح).

   الدالة بتنشئ webhook على `https://kljpelpjdzoagpxwdsnr.supabase.co/functions/v1/whop-payments` لحدث `payment.succeeded`، وبتاخد الـ`webhook_secret` من رد Whop وتكتبه في `private_settings` بمفتاح `whop_webhook_secret` — **من غير ما يرجع في أي response ولا يتطبع في أي log**. الرد بيرجع `webhook_id` بس. والنداء تاني بيرجع `already_exists: true` من غير ما يعمل webhook جديد.

---

## 4. الأسعار — **نهائية (محمد أكّدها 19 ديسمبر 2026)**

في `index.ts` (وفي نسخة العرض في `whop-checkout.js`):

```ts
{ id: 'starter',   name: 'Starter',    credits: 25,  usd: 19 }
{ id: 'pro',       name: 'Pro',        credits: 60,  usd: 35 }
{ id: 'vip',       name: 'Agency VIP', credits: 100, usd: 55 }
```

الأرقام دي **ثابتة** — محمد أكّدها وقال «ثبّتها ومتغيّرهاش». التغيير سطر واحد في كل ملف، والأسعار اللي بتتحسب على السيرفر هي المرجع — الواجهة بتعرض نفس الأرقام.

---

## 4.1 ربط الدفعة بالحساب والتحقق من المبلغ (آخر تعديل)

**الدفعة بتتربط بالحساب مش بالإيميل.** `create_checkout` بياخد `user_id` من توكن الجلسة (مش من الـbody)، وبيحطه في الـmetadata جنب `pack_id` و`credits` و`plan_name` و`usd_price`. من غير جلسة صالحة → **401 `missing_session`** (مفيش checkout مجهول).

**الويبهوك بيحل الحساب بالترتيب:** `metadata.user_id` (مطابقة `profiles.id`) ← لو مش موجود، الإيميل ← لو الاتنين مش موجودين، الصف بيتسجل بحالة `needs_review` ومفيش كردت.

**قبل التفعيل بيتحقق من:**
- الباقة: `pack_id` لازم يكون `starter` / `pro` / `vip`، غير كده `needs_review`.
- العملة: `usd` بس. أي عملة تانية → `amount_mismatch` (سبب `currency_<code>`) والصف بيتسجل بالعملة اللي جت.
- المبلغ: لازم يساوي سعر الباقة (19 / 35 / 55). بيقبل الوحدات الكبيرة أو السنتات. غير مطابق → `amount_mismatch` مع تسجيل `amount_usd` و`expected_usd`.

**حالات `payment_transactions.status`:** `completed` (اتضاف الكردت) / `needs_review` / `amount_mismatch` / `user_not_found`. أي حالة غير `completed` معناها الصف متسجل ومفيش كردت، و`credits_added = 0`، وبيظهر في `admin_list_payments()`.

**بعد الدفع الصفحة بتفضل على `/checkout`** وبتعدي بتلات حالات:
1. `confirming`: «جاري تأكيد الدفع…» + spinner، من غير أرقام.
2. `confirmed`: الباقة + **الرصيد الجديد** + لينك لوحة التحكم.
3. `delayed`: لو الرصيد ما اتغيّرش خلال 15 ثانية → «هيتضاف +N دعوة» + رسالة إن التفعيل بيتم خلال لحظات وإيميل الدعم.

الـpolling: قراءة `profiles.credits` كل **ثانيتين** لحد **15 ثانية**. القراءة بتحصل بجلسة العميل، وRLS «profiles read own» بتسمح له يقرا صفه بس.

## 5. إزاي بيشتغل

**الشراء:**
1. الزائر يدوس «اطلب باقة» → مش مسجل: يروح لتسجيل الدخول والباقة محفوظة، وبعد الدخول الطلب بيكمل لوحده.
2. الموقع ينادي `POST /functions/v1/whop-payments` بـ`{ action: "create_checkout", pack_id, user_email }` + توكن الجلسة.
3. الدالة:
   - تحدد الباقة والسعر والرصيد من جدولها الداخلي (مش من المتصفح).
   - تاخد الإيميل من التوكن لو موجود (وإلا من البودي).
   - تعمل `POST /checkout_configurations` على Whop بـ`account_id = WHOP_COMPANY_ID`، `currency: usd`، `redirect_url = https://omniposts.online/?whop_paid=1&plan=<اسم الباقة>`، و`metadata { user_email, pack_id, credits, plan_name, usd_price }`، و`variant { billing_type: one_time, currency: usd, initial_price, release_method: buy_now }`.
   - ترجّع `{ ok, checkout_id, purchase_url }`.
4. المتصفح يفتح `purchase_url` (صفحة الدفع بتاعة Whop).

**بعد الدفع:**
5. Whop يبعت `payment.succeeded` على الدالة → تتحقق من التوقيع (لو السر موجود) → تمنع التكرار بـ`payment_id` → تضيف الرصيد وتفعّل الحساب وتحدّث الخطة → تسجّل في `payment_transactions`.
6. العميل يرجع على `https://omniposts.online/?whop_paid=1&plan=...` → رسالة نجاح، تحديث `profiles` تلقائيًا (٥ محاولات على مدى ١٠ ثوانٍ)، وتنضيف الـquery params بـ`history.replaceState`.

---

## 6. التحقق اللي اتعمل

```bash
node --experimental-strip-types tools/test-whop-function.mjs
```

٢٥ اختبار، كلهم PASS:
- التوجيه (OPTIONS / action غير معروف / باقة غير معروفة / إيميل ناقص).
- `create_checkout`: الشركة الصح، `usd`، الـredirect، الـmetadata الكاملة، الـvariant (`one_time`/`usd`/`buy_now`)، والمفتاح مش بيرجع للعميل.
- الإيميل من التوكن بيغلب الإيميل اللي جاي من الصفحة.
- الـwebhook: حدث تاني → 200 متجاهَل، `payment.succeeded` → رصيد، **نفس الدفعة مرتين → duplicate بدون رصيد تاني**، `membership.went_valid` → بيشتغل، إيميل مش موجود → رد واضح من غير كراش، توقيع مزوّر → 401، طلب أقدم من ٥ دقايق → 401، ومبلغ 55 دولار من غير `pack_id` بيتحول لـAgency VIP.
- من غير `WHOP_WEBHOOK_SECRET` الدالة بتكمل (زي ما طلبت) بس بتطبع تحذير في اللوج.

**كمان:** عرض الأسعار في الصفحة اتظبط على الدولار ورندرته فعليًا (Chrome) عربي وإنجليزي، 1200 و390 — الأرقام: 19 / 35 / 55 دولار، وللدعوة 0.76 / 0.58 / 0.55 دولار.

---

## 7. ملاحظات

- **الدفع بيفتح على صفحة Whop** زي ما في المواصفة. الأصل اللي طلبه محمد أول مرة كان الدفع يفتح **جوه الموقع** — الدالة بترجّع `checkout_id` كمان، فلو عايزين نرجّعه للوضع المدمج ده تعديل في ملف الواجهة بس (تركيب الـElements بـ`checkoutConfiguration`). مش عملته لأن المواصفة قالت التوجيه لـ`purchase_url`.
- **الاسترجاع** مش بيعيد الرصيد تلقائيًا؛ محتاج معالجة `refund.created` لو عايزينها.
- `admin_list_payments()` جاهزة في الداتابيز لعرض المدفوعات في لوحة الإدارة (مش موصولة بالواجهة).
- مفيش أي كود أو جدول للعمولة (Affiliate) ولا بقايا مشروع الفيديو، زي ما طلبت.
