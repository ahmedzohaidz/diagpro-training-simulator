نشر الواجهة على Vercel — خطوات سريعة

1) ربط المستودع
- سجّل دخولك إلى https://vercel.com
- اضغط "Import Project" واختر repo `ahmeddiagpro-jpg/diagpro-training-simulator` من GitHub

2) إعداد البناء
- Build Command: `npm run build`
- Output Directory: `dist`
- Framework Preset: اختر "Other" أو "Vite" إذا طُلب

3) متغيرات البيئة (Environment Variables) — أضفها في Vercel Project Settings → Environment
- `VITE_AI_PROVIDER` = `gemini` أو `openai`
- `VITE_SUPABASE_URL` = (إذا تستخدم Supabase من الواجهة)
- `VITE_SUPABASE_ANON_KEY` = (مفتاح anon — فقط إذا تحتاج وصول مباشر محدود من الواجهة)
- `VITE_API_URL` = `https://<your-backend-host>` (مثلاً عنوان الخادم على Render/Fly/Railway)

ملاحظات أمان
- لا تضبط `SUPABASE_SERVICE_ROLE_KEY` أو مفاتيح OpenAI/Gemini في متغيرات بيئة الواجهة.
- ضع مفاتيح OpenAI/Gemini و`SUPABASE_SERVICE_ROLE_KEY` في بيئة الخادم (الخادم الذي سيشغّل الـ Express).

4) نشر الخادم ضمن Vercel (نشر موحّد)
- لا حاجة لاستضافة خارجية منفصلة. Vercel سيشغّل خادم Express كوظيفة Serverless من `api/[...slug].ts`.
- فقط اضبط مشروع Vercel كما يلي:
  - Build Command: `npm run build`
  - Output Directory: `dist`
- أضف متغيرات البيئة في إعدادات المشروع:
  - `GEMINI_API_KEY` أو `OPENAI_API_KEY`
  - `GEMINI_MODEL` أو `OPENAI_MODEL`
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY` (إذا تحتاج الوصول المباشر من الواجهة)
  - `SUPABASE_SERVICE_ROLE_KEY` (خادم فقط)

5) بعد النشر
- لا تحتاج إعداد `VITE_API_URL` إذا تركت واجهة Vercel وAPI على نفس المشروع.
- تحقق من صحة `/api/health` عبر: `https://<your-app>.vercel.app/api/health`.

أمثلة للأوامر المحلية للتجربة قبل النشر
```bash
npm install
npm run build   # يبني مجلد dist
# لتشغيل الواجهة محليًا
npm run dev
# لتشغيل الخادم محليًا
npm run server
```

إذا تريد، أستطيع الآن:
- إنشاء ملف `vercel` GitHub Action لنشر تلقائي، أو
- إعداد ملف `Dockerfile` للخادم لتسهيل النشر على Render/Fly، أو
- تحويل بعض مسارات `server/` إلى وظائف Serverless لاحقًا.
