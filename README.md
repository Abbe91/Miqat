# ميقات (Miqat)

تطبيق مواقيت صلاة وقرآن وقبلة للمسلمين بالسويد، بلا إعلانات. Expo SDK 58، لـAndroid وiPhone، بالعربي والسويدي.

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
- **صوت الأذان:** حالياً صوت الإشعار العادي. حط تسجيل أقل من 30 ثانية معك إذن باستخدامه بـ`assets/sounds`، ضيفه بـ`app.json` تحت `expo-notifications` بحقل `sounds`، واكتب اسمه بـ`ADHAN_SOUND` بملف `src/lib/notify.ts`.
- **قاعدة الصيف:** الافتراضي سُبع الليل. أكدها مع مسجد.
- **كيرونا والشمال:** حول الأيام اللي ما بتطلع أو ما بتغيب فيها الشمس، الأوقات مأخوذة من أقرب خط عرض، وممكن تقفز بين يوم ويوم. بدها رأي مسجد محلي.
- **سياسة الخصوصية:** المسودة بـ`PRIVACY.md`. لازم تنحط على رابط عام.

## مكان كل شي

| الملف | الوظيفة |
|---|---|
| `src/lib/prayer.ts` | حساب المواقيت والقبلة |
| `src/lib/schedule.ts` و`notify.ts` | تجهيز وجدولة التنبيهات |
| `src/lib/i18n.ts` | كل النصوص بالعربي والسويدي |
| `src/lib/cities.ts` | المدن |
| `src/app` | الشاشات |
| `test` | الفحوصات |

## المصادر

Adhan (MIT). نص القرآن من QuranEnc.com عبر quran-json (CC BY-SA 4.0)، وما بيتعدل. خطوط Readex Pro وAmiri Quran (OFL).
