import umalqura from '@umalqura/core';

export type Lang = 'ar' | 'sv';
/** Keeps a number readable inside right-to-left text. */
const n = (x: string | number) => `\u2066${x}\u2069`;

const ar = {
  tabs: ['الصلاة', 'القبلة', 'القرآن', 'الأذكار', 'الإعدادات'],
  prayers: ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء'], friday: 'الجمعة',
  left: (p: string) => `باقي على صلاة ${p}`, at: 'الساعة', today: 'اليوم', back: 'رجوع لليوم', month: 'جدول الشهر', day: 'يوم', prev: 'اليوم السابق', next: 'اليوم التالي',
  alert: ['صوت', 'إشعار صامت', 'بدون تنبيه'], now: (p: string) => `حان وقت صلاة ${p}`,
  enable: 'فعّل تنبيهات الصلاة', denied: 'التنبيهات مقفلة. افتح إعدادات الموبايل واسمح فيها.', exact: 'اسمح بالتنبيه الدقيق حتى يوصل الأذان بوقته', renew: 'افتح التطبيق لتستمر التنبيهات', renewBody: 'التنبيهات محضّرة لعدد محدود من الأيام، وفتح التطبيق بيجددها.',
  qibla: 'اتجاه القبلة', facing: 'أنت باتجاه القبلة', right: (d: number) => `لف لليمين ${n(d + '°')}`, l: (d: number) => `لف لليسار ${n(d + '°')}`, qiblaInfo: (b: number, k: number) => `${n(b + '°')} من الشمال، ومكة على بعد ${n(k)} كم`, north: 'ش',
  compassAllow: 'شغّل البوصلة', compassWhy: 'البوصلة بتحتاج إذن الموقع حتى تعرف الشمال الحقيقي.', compassNone: 'ما في بوصلة بهالجهاز. استخدم الزاوية من الشمال.', calibrate: 'دقة البوصلة ضعيفة. حرّك الموبايل برسم رقم 8 وابعده عن المعادن.',
  quran: 'القرآن الكريم', search: 'ابحث عن سورة', resume: 'تابع القراءة', verses: (k: number) => `${k} ${k <= 10 ? 'آيات' : 'آية'}`, mecca: 'مكية', medina: 'مدنية', none: 'ما في سورة بهالاسم',
  dua: 'أدعية', tasbih: 'تسبيح', tap: 'اضغط للعد', reset: 'تصفير', rounds: 'دورات مكتملة',
  settings: 'الإعدادات', lang: 'اللغة', city: 'المدينة', gps: 'استخدم موقعي', gpsOn: 'موقعي الحالي', gpsFail: 'ما قدرت أحدد موقعك. اختار مدينة.', method: 'طريقة الحساب', methods: ['رابطة العالم الإسلامي', 'لجنة رؤية الهلال', 'أم القرى', 'الهيئة المصرية', 'أمريكا الشمالية ISNA'],
  asr: 'وقت العصر', asrs: ['الجمهور', 'الحنفي'], rule: 'الفجر والعشاء بالصيف', ruleWhy: 'بالسويد الليل ما بيعتّم كفاية بالصيف، فلازم قاعدة للتقدير. هي النتيجة يوم 21 حزيران بمدينتك:', rules: ['سُبع الليل', 'زاوية الشفق', 'منتصف الليل'], ruleNote: ['بيقسم الليل سبعة أقسام', 'نسبة من الليل حسب الزاوية', 'الفجر والعشاء ما بيتجاوزوا نص الليل'],
  adjust: 'تعديل بالدقايق', adjustWhy: 'حتى تطابق أوقات مسجدك.', done: 'رجوع', change: 'غيّر',
  foot: 'الأوقات محسوبة فلكياً. قارنها مع مسجدك.', sources: 'المصادر', sourcesText: 'حساب المواقيت: مكتبة Adhan (رخصة MIT).\nنص القرآن: موسوعة القرآن الكريم QuranEnc.com عبر quran-json (رخصة CC BY-SA 4.0).\nالتطبيق بلا إعلانات وبلا تتبع، وإعداداتك محفوظة على جهازك.',
  days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
  months: ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'],
  hijri: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
};
type Strings = typeof ar;
const sv: Strings = {
  tabs: ['Bön', 'Qibla', 'Koranen', 'Dhikr', 'Inställn.'],
  prayers: ['Fajr', 'Soluppgång', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'], friday: 'Jumuah',
  left: (p) => `Tid kvar till ${p}`, at: 'kl.', today: 'Idag', back: 'Till idag', month: 'Månadsschema', day: 'Dag', prev: 'Föregående dag', next: 'Nästa dag',
  alert: ['Ljud', 'Tyst avisering', 'Ingen avisering'], now: (p) => `Det är dags för ${p}`,
  enable: 'Slå på böneaviseringar', denied: 'Aviseringar är avstängda. Tillåt dem i telefonens inställningar.', exact: 'Tillåt exakta larm så att aviseringen kommer i tid', renew: 'Öppna appen för att behålla aviseringarna', renewBody: 'Aviseringar är förberedda för ett visst antal dagar och förnyas när du öppnar appen.',
  qibla: 'Qiblariktning', facing: 'Du är vänd mot qibla', right: (d) => `Vrid åt höger ${d}°`, l: (d) => `Vrid åt vänster ${d}°`, qiblaInfo: (b, k) => `${b}° från norr, ${k} km till Mecka`, north: 'N',
  compassAllow: 'Starta kompassen', compassWhy: 'Kompassen behöver platsåtkomst för att hitta sann nord.', compassNone: 'Enheten saknar kompass. Använd vinkeln från norr.', calibrate: 'Kompassen är osäker. Rör mobilen i en åtta och håll den borta från metall.',
  quran: 'Koranen', search: 'Sök sura', resume: 'Fortsätt läsa', verses: (k) => `${k} verser`, mecca: 'Mecka', medina: 'Medina', none: 'Ingen sura med det namnet',
  dua: 'Duaer', tasbih: 'Tasbih', tap: 'Tryck för att räkna', reset: 'Nollställ', rounds: 'Avslutade varv',
  settings: 'Inställningar', lang: 'Språk', city: 'Stad', gps: 'Använd min plats', gpsOn: 'Min plats', gpsFail: 'Det gick inte att hitta din plats. Välj en stad.', method: 'Beräkningsmetod', methods: ['Muslim World League', 'Moonsighting Committee', 'Umm al-Qura', 'Egyptiska myndigheten', 'Nordamerika ISNA'],
  asr: 'Tid för asr', asrs: ['Majoriteten', 'Hanafi'], rule: 'Fajr och isha på sommaren', ruleWhy: 'På svenska sommarnätter blir det aldrig helt mörkt, så en regel behövs. Så här blir det den 21 juni i din stad:', rules: ['En sjundedel av natten', 'Skymningsvinkel', 'Midnatt'], ruleNote: ['Delar natten i sju delar', 'Andel av natten efter vinkeln', 'Fajr och isha passerar aldrig nattens mitt'],
  adjust: 'Justera minuter', adjustWhy: 'Så att tiderna följer din moské.', done: 'Tillbaka', change: 'Ändra',
  foot: 'Tiderna är astronomiskt beräknade. Jämför med din moské.', sources: 'Källor', sourcesText: 'Bönetider: biblioteket Adhan (MIT-licens).\nKorantext: QuranEnc.com via quran-json (CC BY-SA 4.0).\nAppen har ingen reklam och ingen spårning. Dina inställningar sparas på enheten.',
  days: ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'],
  months: ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'],
  hijri: ['muharram', 'safar', 'rabi al-awwal', 'rabi al-thani', 'jumada al-ula', 'jumada al-akhira', 'rajab', 'shaban', 'ramadan', 'shawwal', 'dhu al-qada', 'dhu al-hijja'],
};
export const STR: Record<Lang, Strings> = { ar, sv };

export const longDate = (d: Date, l: Lang) => `${STR[l].days[d.getDay()]}${l === 'ar' ? '،' : ''} ${d.getDate()} ${STR[l].months[d.getMonth()]}`;
export function hijriDate(d: Date, l: Lang) {
  const h = umalqura(d);
  return `${h.hd} ${STR[l].hijri[h.hm - 1]} ${h.hy}`;
}
/** The noon prayer on a Friday is Jumuah. */
export const prayerName = (i: number, day: Date, l: Lang) => (i === 2 && day.getDay() === 5 ? STR[l].friday : STR[l].prayers[i]);
