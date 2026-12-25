# RAWNAQ 12.0 — ALBUM INFINITY (Android)

تحويل نفس مشروع الويب (React+Vite) إلى Android حقيقي عبر Capacitor.
الملفات مضمّنة محليًا داخل APK، بدون رابط موقع وبدون متصفح.

## الحصول على APK (بدون كمبيوتر)
1. أنشئ مستودعًا جديدًا في GitHub وارفع محتويات هذا المجلد.
2. افتح تبويب Actions واختر Build RAWNAQ APK ثم Run workflow.
3. بعد نجاح البناء حمّل Artifact باسم RAWNAQ-12.0 وبداخله RAWNAQ-12.0.apk.
4. ثبّته على جوالك (اسم الحزمة com.rawnaq.gallery).

## أو محليًا
npm install && npm run build && npx cap add android && node scripts/apply-android.mjs && npx cap sync android
ثم افتح مجلد android في Android Studio وابنِ APK.

## المربوط أصليًا
- صور وفيديوهات الجهاز عبر MediaStore (زر: صوري وفيديوهاتي) مع الصلاحيات
- البصمة BiometricPrompt عبر RawnaqNative.authenticate()
- الكاميرا والمشاركة والملفات عبر إضافات Capacitor الرسمية
- البيانات والإعدادات محليًا دون إنترنت

## حدود صريحة
- هذا APK تجريبي Debug غير موقّع للنشر؛ النشر يحتاج مفتاح توقيع وAAB.
- نماذج AI المحلية (وجوه/OCR) غير مضمّنة بعد؛ تحتاج نماذج LiteRT/ONNX منفصلة.
- لم يتم بناء APK داخل بيئة المحادثة لعدم توفر Android SDK؛ البناء يتم في GitHub Actions.
