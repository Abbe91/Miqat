import { hijri } from './ramadan';

export type Lang = 'ar' | 'sv';
/** Keeps a number readable inside right-to-left text. */
const n = (x: string | number) => `\u2066${x}\u2069`;

const ar = {
  tabs: ['الصلاة', 'القبلة', 'القرآن', 'الأذكار', 'الإعدادات'],
  prayers: ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء'], friday: 'الجمعة',
  left: (p: string) => `باقي على صلاة ${p}`, at: 'الساعة', today: 'اليوم', back: 'رجوع لليوم', month: 'جدول الشهر', day: 'يوم', prev: 'اليوم السابق', next: 'اليوم التالي',
  alert: ['أذان', 'إشعار صامت', 'بدون تنبيه'], now: (p: string) => `حان وقت صلاة ${p}`, soon: (p: string, m: number) => `باقي ${m} ${m <= 10 ? 'دقائق' : 'دقيقة'} على صلاة ${p}`, before: 'تنبيه قبل الصلاة', minutes: (m: number) => `${m} د`,
  enable: 'فعّل تنبيهات الصلاة', denied: 'التنبيهات مقفلة. افتح إعدادات الموبايل واسمح فيها.', exact: 'اسمح بالتنبيه الدقيق حتى يوصل الأذان بوقته', renew: 'افتح التطبيق لتستمر التنبيهات', renewBody: 'التنبيهات محضّرة لعدد محدود من الأيام، وفتح التطبيق بيجددها.',
  qibla: 'اتجاه القبلة', facing: 'أنت باتجاه القبلة', right: (d: number) => `لف لليمين ${n(d + '°')}`, l: (d: number) => `لف لليسار ${n(d + '°')}`, qiblaInfo: (b: number, k: number) => `${n(b + '°')} من الشمال، ومكة على بعد ${n(k)} كم`, north: 'ش',
  compassAllow: 'شغّل البوصلة', compassWhy: 'البوصلة بتحتاج إذن الموقع حتى تعرف الشمال الحقيقي.', compassNone: 'ما في بوصلة بهالجهاز. استخدم الزاوية من الشمال.', calibrate: 'دقة البوصلة ضعيفة. حرّك الموبايل برسم رقم 8 وابعده عن المعادن.',
  quran: 'القرآن الكريم', search: 'ابحث عن سورة', resume: 'تابع القراءة', verses: (k: number) => `${k} ${k <= 10 ? 'آيات' : 'آية'}`, mecca: 'مكية', medina: 'مدنية', none: 'ما في سورة بهالاسم',
  morning: 'الصباح', evening: 'المساء', morningTitle: 'أذكار الصباح', eveningTitle: 'أذكار المساء', progress: (a: number, b: number) => `خلّصت ${a} من ${b}`, times: (k: number) => (k === 1 ? 'مرة' : k <= 10 ? `${k} مرات` : `${k} مرة`), said: 'تم', again: 'من الأول',
  ramadan: 'رمضان', ramadanDay: (d: number) => `اليوم ${d} من رمضان`, ramadanIn: (d: number) => (d === 1 ? 'بكرا رمضان' : d === 2 ? 'باقي يومين على رمضان' : `باقي ${d} ${d <= 10 ? 'أيام' : 'يوم'} على رمضان`), leftIftar: 'باقي على الإفطار', leftFajr: 'باقي على الفجر والإمساك', iftar: 'الإفطار', suhoorEnd: 'الإمساك', iftarNow: 'حان وقت الإفطار وصلاة المغرب', suhoorSoon: (m: number) => `السحور: باقي ${m} دقيقة على الفجر`, suhoor: 'تنبيه السحور قبل الفجر',
  tabsR: ['الإمساكية', 'الصيام', 'الختمة'], imsakiyya: (y: number) => `إمساكية رمضان ${y}`, share: 'شارك الإمساكية كصورة', shareFail: 'ما قدرت شارك الصورة. جرّب مرة تانية.', date: 'التاريخ', day30: 'اليوم 30 حسب ثبوت الرؤية.', startNote: 'البداية حسب تقويم أم القرى. إذا أعلن مسجدك يوم تاني، عدّلها من الإعدادات.', madeWith: 'ميقات',
  fastTip: 'اضغط على اليوم: مرة إذا صمته، ومرتين إذا عليك قضاء.', fasted: 'صمت', owed: 'باقي قضاء', madeUp: 'قضيت يوم', undo: 'تراجع', private: 'محفوظ على جهازك بس.', fastDay: (d: number, x: number) => `${d} رمضان، ${['بدون علامة', 'صمته', 'عليك قضاء'][x]}`,
  khatma: (a: number) => `قرأت ${a} من 30 جزء`, khatmaDone: (k: number) => `ختمات مكتملة: ${k}`, juz: (n: number) => `الجزء ${n}`, read: 'اقرأ', markRead: 'خلّصته', ahead: 'أنت على الموعد', behind: (n: number) => (n === 1 ? 'متأخر بجزء واحد' : n === 2 ? 'متأخر بجزئين' : `متأخر بـ${n} أجزاء`), onePerDay: 'جزء كل يوم بيختم القرآن برمضان.', juzTip: 'اضغط على الجزء لتعلّم إنك قرأته.',
  hijriShift: 'تعديل التاريخ الهجري', hijriShiftWhy: 'إذا بلش الشهر عند مسجدك قبل أو بعد بيوم.',
  dua: 'أدعية', tasbih: 'تسبيح', tap: 'اضغط للعد', reset: 'تصفير', rounds: 'دورات مكتملة',
  settings: 'الإعدادات', lang: 'اللغة', city: 'المدينة', gps: 'استخدم موقعي', gpsOn: 'موقعي الحالي', gpsFail: 'ما قدرت أحدد موقعك. اختار مدينة.', method: 'طريقة الحساب', methods: ['رابطة العالم الإسلامي', 'لجنة رؤية الهلال', 'أم القرى', 'الهيئة المصرية', 'أمريكا الشمالية ISNA'],
  asr: 'وقت العصر', asrs: ['الجمهور', 'الحنفي'], rule: 'الفجر والعشاء بالصيف', ruleWhy: 'بالسويد الليل ما بيعتّم كفاية بالصيف، فلازم قاعدة للتقدير. هي النتيجة يوم 21 حزيران بمدينتك:', rules: ['سُبع الليل', 'زاوية الشفق', 'منتصف الليل'], ruleNote: ['بيقسم الليل سبعة أقسام', 'نسبة من الليل حسب الزاوية', 'الفجر والعشاء ما بيتجاوزوا نص الليل'],
  adjust: 'تعديل بالدقايق', adjustWhy: 'حتى تطابق أوقات مسجدك.', done: 'رجوع', change: 'غيّر',
  foot: 'الأوقات محسوبة فلكياً. قارنها مع مسجدك.', sources: 'المصادر', sourcesText: 'حساب المواقيت: مكتبة Adhan (رخصة MIT).\nنص القرآن: موسوعة القرآن الكريم QuranEnc.com عبر quran-json (رخصة CC BY-SA 4.0).\nالأذان: بصوت أحمد خلف (رخصة CC BY 4.0)، مع ضبط مستوى الصوت واختصاره للآيفون.\nأذكار الصباح والمساء: قاعدة بيانات Seen Arabic (رخصة MIT).\nالتطبيق بلا إعلانات وبلا تتبع، وإعداداتك محفوظة على جهازك.',
  adhan: 'صوت الأذان', voices: ['أحمد خلف 1', 'أحمد خلف 2', 'أذان الفجر'], fajrNote: 'الفجر إله أذان خاص فيه «الصلاة خير من النوم».', shortNote: 'الآيفون بيسمح بأول 30 ثانية بس.', play: 'تشغيل', stop: 'إيقاف', chosen: 'المختار', choose: 'اختار',
  loud: 'أذّن حتى لو الموبايل صامت', loudNote: 'بيستخدم مستوى صوت المنبّه.', on: 'شغّال', off: 'مطفي', test: 'جرّب الأذان بعد 10 ثواني', testing: 'سكّر الشاشة وانتظر 10 ثواني', testBody: 'هاد تنبيه تجريبي',
  widget: 'الودجت', widgetNote: 'بيبيّن الوقت الباقي للصلاة القادمة على الشاشة الرئيسية.', widgetAdd: 'ضيف الودجت للشاشة الرئيسية', widgetManual: 'اضغط مطوّل على الشاشة الرئيسية، اختار Widgets، ودوّر على Miqat.', widgetOpen: 'افتح ميقات لتحديث المواقيت',
  days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
  months: ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'],
  hijri: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
};
type Strings = typeof ar;
const sv: Strings = {
  tabs: ['Bön', 'Qibla', 'Koranen', 'Dhikr', 'Inställn.'],
  prayers: ['Fajr', 'Soluppgång', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'], friday: 'Jumuah',
  left: (p) => `Tid kvar till ${p}`, at: 'kl.', today: 'Idag', back: 'Till idag', month: 'Månadsschema', day: 'Dag', prev: 'Föregående dag', next: 'Nästa dag',
  alert: ['Adhan', 'Tyst avisering', 'Ingen avisering'], now: (p) => `Det är dags för ${p}`, soon: (p, m) => `${p} om ${m} minuter`, before: 'Påminnelse före bön', minutes: (m) => `${m} min`,
  enable: 'Slå på böneaviseringar', denied: 'Aviseringar är avstängda. Tillåt dem i telefonens inställningar.', exact: 'Tillåt exakta larm så att aviseringen kommer i tid', renew: 'Öppna appen för att behålla aviseringarna', renewBody: 'Aviseringar är förberedda för ett visst antal dagar och förnyas när du öppnar appen.',
  qibla: 'Qiblariktning', facing: 'Du är vänd mot qibla', right: (d) => `Vrid åt höger ${d}°`, l: (d) => `Vrid åt vänster ${d}°`, qiblaInfo: (b, k) => `${b}° från norr, ${k} km till Mecka`, north: 'N',
  compassAllow: 'Starta kompassen', compassWhy: 'Kompassen behöver platsåtkomst för att hitta sann nord.', compassNone: 'Enheten saknar kompass. Använd vinkeln från norr.', calibrate: 'Kompassen är osäker. Rör mobilen i en åtta och håll den borta från metall.',
  quran: 'Koranen', search: 'Sök sura', resume: 'Fortsätt läsa', verses: (k) => `${k} verser`, mecca: 'Mecka', medina: 'Medina', none: 'Ingen sura med det namnet',
  morning: 'Morgon', evening: 'Kväll', morningTitle: 'Morgonens adhkar', eveningTitle: 'Kvällens adhkar', progress: (a, b) => `${a} av ${b} klara`, times: (k) => (k === 1 ? '1 gång' : `${k} gånger`), said: 'Klar', again: 'Börja om',
  ramadan: 'Ramadan', ramadanDay: (d) => `Dag ${d} av ramadan`, ramadanIn: (d) => (d === 1 ? 'Ramadan börjar imorgon' : `${d} dagar till ramadan`), leftIftar: 'Tid kvar till iftar', leftFajr: 'Tid kvar till fajr och fastans början', iftar: 'Iftar', suhoorEnd: 'Fastan börjar', iftarNow: 'Dags för iftar och maghrib', suhoorSoon: (m) => `Suhur: ${m} minuter till fajr`, suhoor: 'Påminnelse om suhur före fajr',
  tabsR: ['Schema', 'Fasta', 'Khatma'], imsakiyya: (y) => `Ramadan ${y}`, share: 'Dela schemat som bild', shareFail: 'Bilden kunde inte delas. Försök igen.', date: 'Datum', day30: 'Dag 30 beror på månen.', startNote: 'Startdagen följer Umm al-Qura-kalendern. Ändra i inställningarna om din moské säger en annan dag.', madeWith: 'Miqat',
  fastTip: 'Tryck på dagen: en gång om du fastade, två gånger om den ska tas igen.', fasted: 'Fastade', owed: 'Att ta igen', madeUp: 'Jag tog igen en dag', undo: 'Ångra', private: 'Sparas bara på din enhet.', fastDay: (d, x) => `${d} ramadan, ${['ingen markering', 'fastade', 'ska tas igen'][x]}`,
  khatma: (a) => `${a} av 30 juz lästa`, khatmaDone: (k) => `Avslutade khatma: ${k}`, juz: (n) => `Juz ${n}`, read: 'Läs', markRead: 'Klar', ahead: 'Du ligger i fas', behind: (n) => `${n} juz efter`, onePerDay: 'En juz om dagen blir hela Koranen under ramadan.', juzTip: 'Tryck på en juz för att markera den som läst.',
  hijriShift: 'Justera hijridatum', hijriShiftWhy: 'Om månaden börjar en dag tidigare eller senare i din moské.',
  dua: 'Duaer', tasbih: 'Tasbih', tap: 'Tryck för att räkna', reset: 'Nollställ', rounds: 'Avslutade varv',
  settings: 'Inställningar', lang: 'Språk', city: 'Stad', gps: 'Använd min plats', gpsOn: 'Min plats', gpsFail: 'Det gick inte att hitta din plats. Välj en stad.', method: 'Beräkningsmetod', methods: ['Muslim World League', 'Moonsighting Committee', 'Umm al-Qura', 'Egyptiska myndigheten', 'Nordamerika ISNA'],
  asr: 'Tid för asr', asrs: ['Majoriteten', 'Hanafi'], rule: 'Fajr och isha på sommaren', ruleWhy: 'På svenska sommarnätter blir det aldrig helt mörkt, så en regel behövs. Så här blir det den 21 juni i din stad:', rules: ['En sjundedel av natten', 'Skymningsvinkel', 'Midnatt'], ruleNote: ['Delar natten i sju delar', 'Andel av natten efter vinkeln', 'Fajr och isha passerar aldrig nattens mitt'],
  adjust: 'Justera minuter', adjustWhy: 'Så att tiderna följer din moské.', done: 'Tillbaka', change: 'Ändra',
  foot: 'Tiderna är astronomiskt beräknade. Jämför med din moské.', sources: 'Källor', sourcesText: 'Bönetider: biblioteket Adhan (MIT-licens).\nKorantext: QuranEnc.com via quran-json (CC BY-SA 4.0).\nAdhan: Ahmed Khalaf (CC BY 4.0), med justerad ljudnivå och förkortat för iPhone.\nMorgonens och kvällens adhkar: Seen Arabic (MIT-licens). Översättningen är vår egen.\nAppen har ingen reklam och ingen spårning. Dina inställningar sparas på enheten.',
  adhan: 'Adhan', voices: ['Ahmed Khalaf 1', 'Ahmed Khalaf 2', 'Adhan för fajr'], fajrNote: 'Fajr har ett eget adhan med ”bönen är bättre än sömnen”.', shortNote: 'iPhone tillåter bara de första 30 sekunderna.', play: 'Spela', stop: 'Stoppa', chosen: 'Vald', choose: 'Välj',
  loud: 'Ropa även när mobilen är tyst', loudNote: 'Använder larmets ljudvolym.', on: 'På', off: 'Av', test: 'Testa adhan om 10 sekunder', testing: 'Släck skärmen och vänta 10 sekunder', testBody: 'Det här är ett test',
  widget: 'Widget', widgetNote: 'Visar tiden kvar till nästa bön på hemskärmen.', widgetAdd: 'Lägg till widgeten på hemskärmen', widgetManual: 'Håll fingret på hemskärmen, välj Widgetar och leta upp Miqat.', widgetOpen: 'Öppna Miqat för att uppdatera tiderna',
  days: ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'],
  months: ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'],
  hijri: ['muharram', 'safar', 'rabi al-awwal', 'rabi al-thani', 'jumada al-ula', 'jumada al-akhira', 'rajab', 'shaban', 'ramadan', 'shawwal', 'dhu al-qada', 'dhu al-hijja'],
};
export const STR: Record<Lang, Strings> = { ar, sv };

export const longDate = (d: Date, l: Lang) => `${STR[l].days[d.getDay()]}${l === 'ar' ? '،' : ''} ${d.getDate()} ${STR[l].months[d.getMonth()]}`;
export function hijriDate(d: Date, l: Lang, shift = 0) {
  const h = hijri(d, shift);
  return `${h.d} ${STR[l].hijri[h.m - 1]} ${h.y}`;
}
/** The noon prayer on a Friday is Jumuah. */
export const prayerName = (i: number, day: Date, l: Lang) => (i === 2 && day.getDay() === 5 ? STR[l].friday : STR[l].prayers[i]);
