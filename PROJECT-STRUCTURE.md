# بنية مشروع RAWNAQ 12.0
- src/App.tsx : التطبيق كامل (الواجهات، القوالب، الألبومات، الاستديو، حسابي)
- src/main.tsx : نقطة التشغيل + معرض صور الجهاز الأصلي
- src/native.ts : جسر Capacitor للطبقة الأصلية
- src/index.css : الأنماط والزجاج السائل
- src/assets/ : الصور والموارد
- native/RawnaqNativePlugin.java : MediaStore + BiometricPrompt
- scripts/apply-android.mjs : تركيب الطبقة الأصلية والصلاحيات
- capacitor.config.ts : إعداد الحزمة com.rawnaq.gallery
- .github/workflows/build-apk.yml : بناء APK تلقائيًا
- package.json : المكتبات والاعتماديات
البناء: راجع README-AR.md
