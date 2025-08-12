# نظام أرشيف مكتب مرور الإسكندرية - السورس كود

## معلومات المشروع
- **النوع**: تطبيق ويب بالعربية RTL
- **التقنيات**: React + TypeScript + Express.js + PostgreSQL
- **قاعدة البيانات**: Neon PostgreSQL
- **المصادقة**: Replit Auth (OpenID Connect)

## هيكل المشروع

### المجلدات الرئيسية:
```
├── client/           # الواجهة الأمامية (React)
├── server/           # الخادم الخلفي (Express.js)  
├── shared/           # الأكواد المشتركة
├── components.json   # إعدادات المكونات
├── package.json      # dependencies
├── tsconfig.json     # إعدادات TypeScript
├── tailwind.config.ts # إعدادات التصميم
└── drizzle.config.ts  # إعدادات قاعدة البيانات
```

### الملفات المهمة:

#### الخادم (Server):
- `server/index.ts` - نقطة البداية
- `server/routes.ts` - المسارات والـ API endpoints
- `server/db.ts` - اتصال قاعدة البيانات
- `server/storage.ts` - طبقة البيانات
- `server/replitAuth.ts` - نظام المصادقة
- `server/upload.ts` - رفع الملفات
- `server/ocr.ts` - معالجة OCR

#### الواجهة (Client):
- `client/src/App.tsx` - التطبيق الرئيسي
- `client/src/pages/` - صفحات التطبيق
  - `dashboard.tsx` - لوحة التحكم
  - `upload-document.tsx` - رفع المستندات
  - `search.tsx` - البحث المتقدم
  - `user-management.tsx` - إدارة المستخدمين
- `client/src/hooks/useAuth.ts` - hook المصادقة
- `client/src/components/` - المكونات المخصصة

#### المشترك:
- `shared/schema.ts` - نماذج قاعدة البيانات

## تشغيل المشروع

### المتطلبات:
1. Node.js 20+
2. PostgreSQL database
3. متغيرات البيئة:
   - `DATABASE_URL`
   - `SESSION_SECRET` 
   - `REPL_ID`
   - `REPLIT_DOMAINS`

### أوامر التشغيل:
```bash
npm install
npm run db:push  # لإنشاء الجداول
npm run dev      # لتشغيل التطبيق
```

## الميزات المطبقة:
✅ واجهة عربية RTL كاملة
✅ نظام مصادقة آمن
✅ رفع ومعالجة المستندات
✅ تقنية OCR لاستخراج النص
✅ بحث متقدم بالعربية
✅ إدارة المستخدمين والصلاحيات
✅ نظام المجلدات
✅ سجل التدقيق (Audit Log)
✅ لوحة تحكم بالإحصائيات

## قاعدة البيانات:
الجداول الموجودة:
- `users` - المستخدمين
- `documents` - المستندات
- `folders` - المجلدات
- `document_folders` - ربط المستندات بالمجلدات
- `audit_log` - سجل العمليات
- `sessions` - جلسات المستخدمين

---

**ملاحظة**: هذا المشروع جاهز للنشر والاستخدام الإنتاجي.