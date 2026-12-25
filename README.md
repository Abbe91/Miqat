# ميقات (Miqat)

تطبيق مواقيت صلاة وقرآن وقبلة للمسلمين بالسويد، بلا إعلانات. Expo SDK 58، لـAndroid وiPhone، بالعربي والسويدي والإنجليزي.

## التشغيل

```bash
npm install
npm test            # فحص المواقيت لكل المدن
npm run typecheck
npx expo start      # تجربة أثناء التطوير
```

## البناء

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --profile preview --platform android     # ملف APK للتجربة
npx eas-cli@latest build --profile production --platform all      # نسخ المتاجر
```

## قبل النشر

- **اسم التطبيق والمعرّف:** `Miqat` و`se.digitaltech.miqat` بملف `app.json`. المعرّف ما بيتغير بعد أول رفع عالمتجر.
- **صوت الأذان:** بصوت أحمد خلف من [مشروع Athan](https://github.com/nandxorandor/Athan) برخصة CC BY 4.0، فلازم يضل اسمه ظاهر بصفحة الإعدادات. ملفات `_short.wav` للآيفون (أقل من 30 ثانية).
- **الودجت:** لـAndroid بس، بمجلد `modules/miqat-widget`. نسخة الآيفون بدها حساب Apple Developer.
- **قاعدة الصيف:** الافتراضي سُبع الليل. أكدها مع مسجد.
- **كيرونا والشمال:** بالأيام اللي ما بتطلع أو ما بتغيب فيها الشمس، الأوقات بتنحسب على أقرب يوم فيه شروق وغروب (أقرب الأيام). بدها تأكيد من مسجد محلي.
- **بداية رمضان:** حسب تقويم أم القرى (8 شباط 2027). المستخدم بيقدر يعدلها يوم من الإعدادات.
- **سياسة الخصوصية:** المسودة بـ`PRIVACY.md`. لازم تنحط على رابط عام.

## مكان كل شي

| الملف | الوظيفة |
|---|---|
| `src/lib/prayer.ts` | حساب المواقيت والقبلة |
| `src/lib/schedule.ts` و`notify.ts` | تجهيز وجدولة التنبيهات |
| `src/lib/ramadan.ts` و`src/app/ramadan.tsx` | رمضان: الإمساكية والصيام والختمة |
| `src/lib/track.ts` و`src/app/tracker.tsx` | متابعة الصلوات |
| `src/lib/adhkar.ts` | الأذكار والأدعية مع مصادرها |
| `modules/miqat-widget` | ودجت Android وزر إيقاف الأذان |
| `src/lib/i18n.ts` | كل النصوص بالعربي والسويدي |
| `src/lib/cities.ts` | المدن |
| `src/app` | الشاشات |
| `test` | الفحوصات |

## المصادر

Adhan (MIT). نص القرآن من QuranEnc.com عبر quran-json (CC BY-SA 4.0)، وما بيتعدل. ترجمة المعاني (سويدي وإنجليزي) لمركز رواد الترجمة من QuranEnc.com: التطبيق بينزّلها من عندهم لما القارئ يطلبها، وبيسأل كل أسبوع عن إصدار جديد. شروطهم: ما بيتغير النص ولا الحواشي، بينذكر المصدر ورقم الإصدار، وما بتنحط إعلانات غير لائقة جنبها. أذكار الصباح والمساء من Seen Arabic (MIT). الأذان بصوت أحمد خلف (CC BY 4.0)، معدّل مستوى الصوت. خطوط Readex Pro وAmiri Quran (OFL).
