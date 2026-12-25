# RAWNAQ 12.0 — ALBUM INFINITY (Android)

تحويل نفس مشروع الويب (React+Vite) إلى Android حقيقي عبر Capacitor.
الملفات مضمّنة محليًا داخل APK، بدون رابط موقع وبدون متصفح.

## الحصول على APK
1. ادفع التغييرات إلى GitHub أو شغّل Build RAWNAQ APK من تبويب Actions.
2. بعد نجاح البناء حمّل Artifact باسم `RAWNAQ-12.0`.
3. ثبّت ملف `RAWNAQ-12.0.apk` على جهاز Android (اسم الحزمة `com.rawnaq.gallery`).

## أو محليًا
npm ci && npm run build && npx cap add android && node scripts/apply-android.mjs && npx cap sync android
ثم نفّذ `cd android && ./gradlew assembleDebug`؛ يوجد APK في `android/app/build/outputs/apk/debug/app-debug.apk`.

## المربوط أصليًا
- صور وفيديوهات الجهاز عبر MediaStore (زر: صوري وفيديوهاتي) مع الصلاحيات
- البصمة BiometricPrompt عبر RawnaqNative.authenticate()
- الكاميرا والمشاركة والملفات عبر إضافات Capacitor الرسمية
- البيانات والإعدادات محليًا دون إنترنت

## حدود صريحة
- هذا APK تجريبي Debug غير موقّع للنشر؛ النشر يحتاج مفتاح توقيع وAAB.
- نماذج AI المحلية (وجوه/OCR) غير مضمّنة بعد؛ تحتاج نماذج LiteRT/ONNX منفصلة.
- لم يتم بناء APK داخل بيئة المحادثة لعدم توفر Android SDK؛ البناء يتم في GitHub Actions.
