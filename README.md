# DiagPro Training Simulator

تطبيق React/TypeScript/Vite عربي RTL لتدريب موظفي الورشة على تشخيص كهرباء السيارات وناقل الحركة الأوتوماتيكي. تدعم Phase 2 تحليل أكواد DTC وتقارير PDF من Autel MK900 وصور شاشة جهاز الفحص عبر Backend آمن يستخدم Gemini أو OpenAI.

> **تحذير أمني:** لا ترفع ملف `.env` إلى GitHub، ولا تضع مفاتيح Gemini/OpenAI أو `SUPABASE_SERVICE_ROLE_KEY` داخل Frontend أو LocalStorage.

## التشغيل

ثبت الاعتماديات:

```bash
npm install
```

شغّل الواجهة والسيرفر معًا:

```bash
npm run dev:full
```

أو شغلهما بشكل منفصل:

```bash
npm run dev
npm run server
```

- الواجهة: `http://127.0.0.1:5173`
- الـ API: `http://127.0.0.1:8787`

## إعداد البيئة

انسخ `.env.example` إلى `.env` وأضف القيم محليًا فقط.

```dotenv
VITE_AI_PROVIDER=gemini
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash

OPENAI_API_KEY=
OPENAI_MODEL=gpt-5.5-mini

VITE_STORAGE_PROVIDER=supabase
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

- مفاتيح Gemini/OpenAI تستخدم داخل `server/` فقط.
- `SUPABASE_SERVICE_ROLE_KEY` يستخدم داخل Backend فقط.
- `VITE_SUPABASE_ANON_KEY` مخصص للوصول المباشر المقيد بـ RLS عند إضافته مستقبلًا، ولا يستخدم للحفظ الحالي.

## اختيار Gemini أو OpenAI

اختر المزود الافتراضي من صفحة **الإعدادات**. الاختيار يحفظ محليًا، لكن المفتاح يبقى في `.env` داخل الخادم. يمكن اختيار المزود أيضًا عند رفع تقرير Autel.

إذا لم يكن المزود مضبوطًا، يعرض التطبيق رسالة عربية واضحة ولا يتوقف التحليل المحلي أو سجل LocalStorage.

## تحليل DTC بالذكاء الاصطناعي

1. افتح **محاكي DTC**.
2. أدخل الكود وبيانات السيارة والأعراض وLive Data.
3. استخدم **تحليل تدريبي محلي** للبيانات المحلية.
4. استخدم **تحليل بالذكاء الاصطناعي** للتقرير المتقدم.
5. راجع تقرير الفني وشرح العميل ثم اضغط **حفظ الحالة**.

## اختبار رفع PDF أو صورة

1. افتح **تحليل تقرير Autel**.
2. ارفع PDF أو PNG/JPG/JPEG بحجم لا يتجاوز 20MB.
3. أدخل بيانات السيارة واسم الفني اختياريًا.
4. اضغط **حلل التقرير**.
5. راجع الأكواد وخطة الفحص والأسئلة التدريبية.

السيرفر يستخرج نص PDF باستخدام `pdf-parse`، ويرسل الملف إلى مزود AI للتحليل متعدد الوسائط. الصور ترسل إلى Vision مباشرة عبر Backend.

## ربط Supabase

1. أنشئ مشروع Supabase.
2. افتح SQL Editor.
3. نفّذ الملف:

```text
supabase/schema.sql
```

4. ضع `VITE_SUPABASE_URL` و`SUPABASE_SERVICE_ROLE_KEY` في `.env`.
5. شغّل السيرفر واختبر Supabase من صفحة الإعدادات.

ينشئ SQL أيضًا bucket خاصًا باسم `diagnostic-attachments`. RLS مفعّل ولا توجد سياسات anon في Phase 2. الحفظ ورفع المرفقات يتمان عبر Backend باستخدام service role. عند إضافة Auth لاحقًا، أضف سياسات مقيدة بالمستخدم أو مركز التدريب قبل أي وصول مباشر من الواجهة.

## Firebase

واجهة Firebase Adapter موجودة داخل `server/storage/firebase.ts`، لكنها Placeholder واضحة في Phase 2. لا يوجد Firebase Admin key في المتصفح. أكمل Firebase Admin وFirestore/Storage في الخادم قبل اختيار Firebase للإنتاج.

## الصفحات

- لوحة التحكم ومسار الموظف.
- تدريب Autel MK900.
- محاكي DTC المحلي والمتقدم.
- تدريب كهرباء السيارات وناقل الحركة.
- محاكيات Live Data وActive Test.
- اختبار الموظفين.
- تحليل تقرير Autel PDF وصور الشاشة.
- سجل حالات Local + Cloud مع مزامنة.
- مساعد تشخيص محلي.
- إعدادات واختبار اتصال الخدمات.

## إضافة حالات تدريبية محلية

أضف الحالة إلى `src/data/trainingCases.ts`. لا تضف ألوان أسلاك أو أرقام Pin دقيقة إلا من مصدر رسمي.

## API

- `POST /api/analyze/dtc`
- `POST /api/analyze/pdf`
- `POST /api/analyze/screenshot`
- `POST /api/upload`
- `GET/POST /api/cases`
- `PUT/DELETE /api/cases/:id`
- `GET /api/health`
- `GET /api/status`
- `POST /api/status/test`

## التحقق

```bash
npm run lint
npm run build
```

الذكاء الاصطناعي مساعد تدريبي وليس بديلًا عن مخطط الشركة الرسمي أو إجراءات المصنع. افحص قبل التغيير دائمًا.
