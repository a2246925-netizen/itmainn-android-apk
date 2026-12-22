const TASHKEEL_REGEX = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;

export function normalizeArabic(input: string): string {
  return input
    .replace(TASHKEEL_REGEX, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function formatRepetitionLabel(count: number): string {
  if (count === 1) return 'مرة واحدة';
  if (count === 2) return 'مرتان';
  if (count >= 3 && count <= 10) return `${count} مرات`;
  return `${count} مرة`;
}

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const ARABIC_SHORT_WEEKDAYS = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

export function getLastSevenDayKeys(baseDate: Date = new Date()): {
  key: string;
  weekday: string;
  dayNum: string;
}[] {
  const days: { key: string; weekday: string; dayNum: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() - i);
    days.push({
      key: getTodayKey(d),
      weekday: ARABIC_SHORT_WEEKDAYS[d.getDay()] ?? '',
      dayNum: String(d.getDate()),
    });
  }
  return days;
}

export function getArabicDates(
  now: Date = new Date(),
  hijriOffsetDays = 0
): {
  hijri: string;
  gregorian: string;
  suggestedPeriod: 'morning' | 'evening';
  greeting: string;
} {
  const hijriDateObj = new Date(now);
  if (hijriOffsetDays !== 0) {
    hijriDateObj.setDate(hijriDateObj.getDate() + hijriOffsetDays);
  }

  let hijri = '';
  try {
    hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(hijriDateObj);
  } catch {
    try {
      hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(hijriDateObj);
    } catch {
      hijri = '';
    }
  }

  if (hijri && !hijri.includes('هـ')) {
    hijri = `${hijri} هـ`;
  }

  let gregorian = '';
  try {
    gregorian = new Intl.DateTimeFormat('ar-EG-u-ca-gregory', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(now);
  } catch {
    gregorian = new Intl.DateTimeFormat('ar', {
      calendar: 'gregory',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(now);
  }

  if (gregorian && !gregorian.includes('م')) {
    gregorian = `${gregorian} م`;
  }

  const hour = now.getHours();
  // Morning adhkar: from Fajr until before Asr (~3 PM); Evening: from Asr (~3 PM) until night
  const suggestedPeriod: 'morning' | 'evening' = hour >= 15 || hour < 3 ? 'evening' : 'morning';
  const hp = getHijriParts(now, hijriOffsetDays);
  const isFriday = now.getDay() === 5;
  const isEidFitr = hp.month === 10 && hp.day >= 1 && hp.day <= 3;
  const isEidAdha = hp.month === 12 && hp.day >= 10 && hp.day <= 13;
  const isArafah = hp.month === 12 && hp.day === 9;
  const isRamadanNow = hp.month === 9;

  const baseGreeting =
    suggestedPeriod === 'morning'
      ? 'طاب صباحك بذكر الله'
      : 'طاب مساؤك بذكر الله';

  const greeting = isEidFitr
    ? 'عيد فطر مبارك · تقبّل الله منّا ومنكم'
    : isEidAdha
    ? 'عيد أضحى مبارك · كل عام وأنتم بخير'
    : isArafah
    ? 'يوم عرفة المبارك · تقبّل الله دعاءكم'
    : isRamadanNow
    ? `رمضان مبارك · ${baseGreeting}`
    : isFriday
    ? `جمعة مباركة · ${baseGreeting}`
    : baseGreeting;

  return { hijri, gregorian, suggestedPeriod, greeting };
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playSoftTick(isCompletion = false): void {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(isCompletion ? [18, 40, 24] : 10);
    }
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (isCompletion) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.14);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.045);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    }
  } catch {
    // Ignore audio playback errors if blocked by browser autoplay policy
  }
}

export type RamadanSeason =
  | 'rajab'
  | 'shaban'
  | 'approaching'
  | 'ramadan'
  | 'eid'
  | 'eid_adha'
  | 'arafah'
  | 'dhul_hijjah'
  | 'ashura'
  | 'new_year'
  | 'countdown';

export interface RamadanInfo {
  isRamadan: boolean;
  isEid: boolean;
  isEidAdha: boolean;
  isArafah: boolean;
  isDhulHijjahFirstTen: boolean;
  isCountingToEidAdha: boolean;
  daysToArafah: number;
  daysToEidAdha: number;
  eidAdhaDateFormatted: string;
  isApproachingRamadan: boolean;
  season: RamadanSeason;
  seasonalTitle: string;
  seasonalMessage: string;
  seasonalSubtitle: string;
  medallionTitle: string;
  medallionSub: string;
  medallionNote: string;
  isDaytimeFasting: boolean;
  timeGreeting: string;
  hijriYear: number;
  hijriMonth: number;
  hijriDay: number;
  hijriMonthName: string;
  isFriday: boolean;
  isWhiteDay: boolean;
  currentRamadanDay: number;
  currentRamadanDayLabel: string;
  targetHijriYear: number;
  targetGregorianYear: number;
  targetDate: Date;
  targetGregorianFormatted: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalDaysRemaining: number;
  progressPercent: number;
}

function getHijriParts(date: Date, hijriOffsetDays = 0): { year: number; month: number; day: number } {
  const shifted = new Date(date);
  if (hijriOffsetDays !== 0) {
    shifted.setDate(shifted.getDate() + hijriOffsetDays);
  }
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
    const map = Object.fromEntries(fmt.formatToParts(shifted).map((p) => [p.type, p.value]));
    const year = Number.parseInt(map.year ?? '1448', 10);
    const month = Number.parseInt(map.month ?? '1', 10);
    const day = Number.parseInt(map.day ?? '1', 10);
    if (!Number.isNaN(year) && !Number.isNaN(month) && !Number.isNaN(day)) {
      return { year, month, day };
    }
  } catch {
    // Fallback below
  }
  return { year: 1448, month: 1, day: 1 };
}

const ARABIC_RAMADAN_DAYS: string[] = [
  'اليوم الأول',
  'اليوم الثاني',
  'اليوم الثالث',
  'اليوم الرابع',
  'اليوم الخامس',
  'اليوم السادس',
  'اليوم السابع',
  'اليوم الثامن',
  'اليوم التاسع',
  'اليوم العاشر',
  'اليوم الحادي عشر',
  'اليوم الثاني عشر',
  'اليوم الثالث عشر',
  'اليوم الرابع عشر',
  'اليوم الخامس عشر',
  'اليوم السادس عشر',
  'اليوم السابع عشر',
  'اليوم الثامن عشر',
  'اليوم التاسع عشر',
  'اليوم العشرون',
  'اليوم الحادي والعشرون',
  'اليوم الثاني والعشرون',
  'اليوم الثالث والعشرون',
  'اليوم الرابع والعشرون',
  'اليوم الخامس والعشرون',
  'اليوم السادس والعشرون',
  'اليوم السابع والعشرون',
  'اليوم الثامن والعشرون',
  'اليوم التاسع والعشرون',
  'اليوم الثلاثون',
];

export function formatArabicRamadanDay(day: number): string {
  if (day >= 1 && day <= ARABIC_RAMADAN_DAYS.length) {
    return ARABIC_RAMADAN_DAYS[day - 1];
  }
  return `اليوم ${day}`;
}

export function formatArabicDays(days: number): string {
  if (days <= 0) return 'أقل من يوم';
  if (days === 1) return 'يوم واحد';
  if (days === 2) return 'يومان';
  const mod100 = days % 100;
  if (mod100 >= 3 && mod100 <= 10) return `${days} أيام`;
  if (mod100 >= 11) return `${days} يوماً`;
  return `${days} يوم`;
}

export function getRamadanInfo(
  now: Date = new Date(),
  hijriOffsetDays = 0
): RamadanInfo {
  const todayHijri = getHijriParts(now, hijriOffsetDays);
  const isRamadan = todayHijri.month === 9;
  const targetHijriYear =
    todayHijri.month < 9 ? todayHijri.year : isRamadan ? todayHijri.year : todayHijri.year + 1;

  // Find target Gregorian date (1 Ramadan if before Ramadan, or 1 Shawwal / Eid al-Fitr if during Ramadan)
  const targetMonth = isRamadan ? 10 : 9;
  const targetYearForSearch = targetHijriYear;

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let targetDate = new Date(startOfToday);

  for (let i = 1; i <= 370; i++) {
    const probe = new Date(startOfToday);
    probe.setDate(startOfToday.getDate() + i);
    const p = getHijriParts(probe, hijriOffsetDays);
    if (p.year === targetYearForSearch && p.month === targetMonth && p.day === 1) {
      targetDate = probe;
      break;
    }
  }

  const diffMs = Math.max(0, targetDate.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const totalDaysRemaining = days;

  let targetGregorianFormatted = '';
  try {
    targetGregorianFormatted = new Intl.DateTimeFormat('ar-EG-u-ca-gregory', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(targetDate);
    if (targetGregorianFormatted && !targetGregorianFormatted.includes('م')) {
      targetGregorianFormatted = `${targetGregorianFormatted} م`;
    }
  } catch {
    targetGregorianFormatted = targetDate.toLocaleDateString('ar');
  }

  const HIJRI_MONTH_NAMES = [
    '',
    'محرّم',
    'صفر',
    'ربيع الأول',
    'ربيع الآخر',
    'جمادى الأولى',
    'جمادى الآخرة',
    'رجب',
    'شعبان',
    'رمضان',
    'شوّال',
    'ذو القعدة',
    'ذو الحجة',
  ];
  const hijriMonthName = HIJRI_MONTH_NAMES[todayHijri.month] ?? '';

  const isEidFitr = todayHijri.month === 10 && todayHijri.day >= 1 && todayHijri.day <= 3;
  const isEidAdha = todayHijri.month === 12 && todayHijri.day >= 10 && todayHijri.day <= 13;
  const isEid = isEidFitr || isEidAdha;
  const isArafah = todayHijri.month === 12 && todayHijri.day === 9;
  const isDhulHijjahFirstTen = todayHijri.month === 12 && todayHijri.day >= 1 && todayHijri.day <= 8;
  const isCountingToEidAdha =
    (todayHijri.month === 10 && todayHijri.day >= 4) ||
    todayHijri.month === 11 ||
    isDhulHijjahFirstTen;
  const daysToArafah = isDhulHijjahFirstTen ? Math.max(1, 9 - todayHijri.day) : 0;

  // Find upcoming Eid al-Adha (10 Dhul-Hijjah) when counting between Eid al-Fitr and Eid al-Adha
  let daysToEidAdha = 0;
  let eidAdhaDateFormatted = '';
  if (isCountingToEidAdha) {
    let adhaDate = new Date(startOfToday);
    for (let i = 1; i <= 80; i++) {
      const probe = new Date(startOfToday);
      probe.setDate(startOfToday.getDate() + i);
      const p = getHijriParts(probe, hijriOffsetDays);
      if (p.year === todayHijri.year && p.month === 12 && p.day === 10) {
        adhaDate = probe;
        break;
      }
    }
    const adhaDiffMs = Math.max(0, adhaDate.getTime() - now.getTime());
    daysToEidAdha = Math.floor(adhaDiffMs / 86400000);
    try {
      eidAdhaDateFormatted = new Intl.DateTimeFormat('ar-EG-u-ca-gregory', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(adhaDate);
      if (eidAdhaDateFormatted && !eidAdhaDateFormatted.includes('م')) {
        eidAdhaDateFormatted = `${eidAdhaDateFormatted} م`;
      }
    } catch {
      eidAdhaDateFormatted = adhaDate.toLocaleDateString('ar');
    }
  }

  const isAshura = todayHijri.month === 1 && (todayHijri.day === 9 || todayHijri.day === 10);
  const isNewYear = todayHijri.month === 1 && todayHijri.day === 1;
  const isFriday = now.getDay() === 5;
  const isWhiteDay =
    !isRamadan && !isEid && !isArafah && !isAshura && todayHijri.day >= 13 && todayHijri.day <= 15;
  const targetGregorianYear = targetDate.getFullYear();

  const progressPercent = isRamadan
    ? Math.min(100, Math.round((todayHijri.day / 30) * 100))
    : isEid || isArafah
    ? 100
    : isCountingToEidAdha
    ? Math.max(3, Math.min(100, Math.round(((66 - Math.min(66, daysToEidAdha)) / 66) * 100)))
    : Math.max(0, Math.min(100, Math.round(((354 - Math.min(354, days)) / 354) * 100)));

  const isApproachingRamadan = !isRamadan && !isEid && !isCountingToEidAdha && !isArafah && days <= 20;
  const season: RamadanSeason = isRamadan
    ? 'ramadan'
    : isEidFitr
    ? 'eid'
    : isEidAdha
    ? 'eid_adha'
    : isArafah
    ? 'arafah'
    : isDhulHijjahFirstTen
    ? 'dhul_hijjah'
    : isAshura
    ? 'ashura'
    : isNewYear
    ? 'new_year'
    : isApproachingRamadan
    ? 'approaching'
    : todayHijri.month === 7
    ? 'rajab'
    : todayHijri.month === 8
    ? 'shaban'
    : 'countdown';

  // Roll daily greeting seed at 5:00 AM local time
  const seedDate = new Date(now.getTime());
  if (seedDate.getHours() < 5) seedDate.setDate(seedDate.getDate() - 1);
  const yearStart = new Date(seedDate.getFullYear(), 0, 0);
  const morningSeed = Math.floor((seedDate.getTime() - yearStart.getTime()) / 86400000);

  const RAJAB_MESSAGES = [
    'أهلاً بشهر رجب المبارك.. من الأشهر الحرم',
    'اللهم بارك لنا في رجب وشعبان وبلّغنا رمضان',
    'في رجب تبدأ رحلة القلوب نحو رمضان',
    'اغتنم أيام رجب بالذكر والاستغفار والسكينة',
    'رجب شهرٌ حرامٌ عظيم.. طهّر فيه قلبك بالطاعة',
    'ازرع في رجب بذور الخير لتحصد ثمرتها في رمضان',
    'طابت أيام رجب بذكر الله وكثرة الاستغفار',
    'شهر رجب موسم السكينة والقرب من الله',
    'جدّد توبتك في رجب واستعدّ لمواسم الخير القادمة',
    'اللهم ارزقنا في رجب عملاً صالحاً وقلباً خاشعاً',
  ];

  const SHABAN_MESSAGES = [
    'أهلاً بشهر شعبان.. شهر تُرفع فيه الأعمال',
    'اللهم بارك لنا في شعبان وبلّغنا رمضان',
    'شعبان بوابة رمضان.. تهيّأ بالذكر والصيام والقرآن',
    'جدّد النية في شعبان لاستقبال شهر الخير',
    'طابت أيام شعبان بالتلاوة والصلاة على النبي ﷺ',
    'شعبان شهر الغفلة.. فاجعله عامراً بالذكر والطاعة',
    'أكثر من الصيام والاستغفار في شهر شعبان المبارك',
    'تتهيأ الأرواح في شعبان لنفحات رمضان القريبة',
    'اللهم سلّمنا لرمضان وسلّم رمضان لنا في شعبان',
    'استثمر ليالي شعبان بالقيام والدعاء والسكينة',
  ];

  const APPROACHING_MESSAGES = [
    'نسائم رمضان تقترب.. أهلاً بشهر الرحمة والقرآن',
    'تتهيأ القلوب لاستقبال شهر رمضان المبارك',
    `أهلاً بموسم الخير.. اقترب رمضان ${targetHijriYear} هـ`,
    'مرحباً بموسم الطاعة والسكينة',
    `أهلاً رمضان ${targetHijriYear} هـ.. شهر القرآن`,
    'يا باغي الخير أقبل.. اقتربت ليالي الرحمة والمغفرة',
    'اللهم أهّل علينا رمضان بالأمن والإيمان والسكينة',
    'أوشك ضيفنا الكريم على القدوم.. أهلاً برمضان',
    'قلوبنا مشتاقة لليالي القيام وتلاوة القرآن',
    'استعدوا لأيام الرحمة والمغفرة والعتق من النار',
  ];

  const RAMADAN_DAILY_MESSAGES = [
    'مباركٌ عليكم الشهر.. أهلاً رمضان شهر القرآن',
    'تقبّل الله صيامكم وقيامكم، وجعل يومكم عامراً بالذكر',
    'رمضان كريم.. طابت قلوبكم برحمة الله ومغفرته',
    'أعانكم الله على الصيام والقيام وتلاوة كتابه الكريم',
    'يومٌ جديد من رمضان.. اغتنمه بالاستغفار والدعاء',
    'اللهم اجعل صيامنا فيه صيام الصائمين وقيامنا قيام القائمين',
    'أيامٌ مباركات.. أنزل الله في قلبك فيها السكينة والطمأنينة',
    'بارك الله لكم في نهاركم وليلكم وتقبّل منكم صالح الأعمال',
    'تقبّل الله طاعتكم.. ولا تنسوا أن للصائم دعوةً لا تُردّ',
    'انقضى عشرٌ من الرحمة.. فهنيئاً لمن أقبل على الله بقلبه',
    'اللهم ارزقنا في هذا اليوم رحمةً واسعةً وقلباً خاشعاً',
    'طابت أوقاتكم بالقرآن.. فأكثر من التلاوة والتدبّر اليوم',
    'رمضان فرصةٌ للتجديد.. افتح صفحةً بيضاء مع ربك',
    'تقبّل الله صيامكم وأدام عليكم نعمة الأمن والرضا',
    'انتصف الشهر المبارك.. اللهم بارك لنا فيما بقي منه',
    'املأ يومك بالتسبيح والحمد.. فالأجور في رمضان مضاعفة',
    'في مثل هذه الليالي نزل القرآن.. فاجعله أنيس قلبك',
    'اللهم أعنّا على ذكرك وشكرك وحسن عبادتك في رمضان',
    'تقبّل الله منكم القيام والدعاء وجعلكم من المقبولين',
    'اقتربت العشر الأواخر.. جدّد الهمّة وأقبل على ربك',
    'دخلت العشر المباركة.. اللهم بلّغنا ليلة القدر وتقبّل منا',
    'أحيِ ليلك بالدعاء والاستغفار.. ففي العشر خيرٌ عظيم',
    'اللهم إنك عفوٌّ تحب العفو فاعفُ عنّا يا كريم',
    'تقبّل الله صيامكم وقيامكم وجعلكم من عتقاء هذا الشهر',
    'ليالٍ عظيمةٌ لا تُعوّض.. اغتنمها بالخشوع والصدقة',
    'طابت ليالي العشر بالذكر والقيام والدعاء الخالص',
    'اللهم ارزقنا قيام ليلة القدر إيماناً واحتساباً',
    'أوشك رمضان على الوداع.. فاختمه بأحسن ما تستطيع',
    'تقبّل الله منّا ومنكم تمام الشهر وأعاده علينا بالخير',
    'اللهم اجعلنا في ختام رمضان من المقبولين والمغفور لهم',
  ];

  const EID_FITR_MESSAGES = [
    'عيد فطر مبارك.. تقبّل الله منّا ومنكم صالح الأعمال',
    'كل عام وأنتم إلى الله أقرب.. عساكم من عواده',
    'عيدكم مبارك وأيامكم عامرةٌ بالطاعة والسرور',
    'أدام الله عليكم أفراح العيد وبركات شهر رمضان',
    'تقبّل الله طاعتكم وأتمّ عليكم فرحة العيد بالخير والبركة',
    'عيدٌ سعيدٌ مليءٌ بالمحبة والسلام والطمأنينة',
  ];

  const EID_ADHA_MESSAGES = [
    'عيد أضحى مبارك.. تقبّل الله منّا ومنكم صالح الأعمال',
    'كل عام وأنتم بخير.. أدام الله عليكم أفراح العيد',
    'الله أكبر الله أكبر لا إله إلا الله.. عيدكم مبارك',
    'أعاده الله علينا وعليكم باليُمن والإيمان والسلامة',
  ];

  const EID_ADHA_PREP_MESSAGES = [
    'اقتربت نفحات عشر ذي الحجة وعيد الأضحى المبارك',
    'أهلاً بأيام الخير القادمة.. تهيّأ لعشر ذي الحجة ويوم عرفة',
    'من صام رمضان وأتبعه ستّاً من شوّال كان كصيام الدهر',
    'نسائم عيد الأضحى تقترب.. اللهم بلّغنا أفضل أيام الدنيا',
    'اللهم أعنّا على ذكرك وشكرك وحسن عبادتك في كل حين',
    'بين عيدٍ وعيدٍ تتجدّد قلوب المؤمنين بالطاعة والسكينة',
    'استعدّ لأيام التكبير والتهليل وصيام يوم عرفة المبارك',
    'طابت أيامكم بذكر الله.. وموعدنا مع عيد الأضحى يقترب',
  ];

  const DHUL_HIJJAH_MESSAGES = [
    'أهلاً بأفضل أيام الدنيا.. أكثروا من التكبير والتهليل',
    'عشر ذي الحجة المباركة.. أيامٌ عظيمة للأجر والمغفرة',
    'اللهم بارك لنا في عشر ذي الحجة وبلّغنا يوم عرفة',
    'الله أكبر الله أكبر لا إله إلا الله والله أكبر ولله الحمد',
    'اغتنم العشر بالذكر والصدقة والصيام وتلاوة القرآن',
    'اقترب يوم عرفة المبارك.. تهيّأ لصيامه وخير الدعاء فيه',
    'طابت أيام العشر بطاعة الله والتقرّب إليه بالعمل الصالح',
    'غداً يوم عرفة.. لا تنسَ نية الصيام والإكثار من الدعاء',
  ];

  const MONTH_REFLECTIONS: Record<number, string> = {
    1: 'شهر الله المحرّم من الأشهر الحرم · طاب عامكم بالذكر والطاعة.',
    2: 'طابت أيام شهر صفر بذكر الله والرضا والتوكل عليه.',
    3: 'شهر ربيع الأول · أكثر من الصلاة والسلام على نبينا محمد ﷺ.',
    4: 'شهر ربيع الآخر · بارك الله لكم في يومكم وعمّره بالذكر.',
    5: 'شهر جمادى الأولى · داوم على وردك الصباحي والمسائي بسكينة.',
    6: 'شهر جمادى الآخرة · تتهيأ القلوب لمواسم الخير القادمة.',
    10: 'شهر شوّال · من صام رمضان ثم أتبعه ستّاً من شوّال كان كصيام الدهر.',
    11: 'شهر ذي القعدة من الأشهر الحرم · اغتنمه بالذكر والاستغفار.',
    12: 'شهر ذي الحجة المبارك · أيامٌ فاضلة للذكر والتقوى والعمل الصالح.',
  };

  let seasonalTitle = '';
  let seasonalMessage = '';
  let seasonalSubtitle = '';
  let medallionTitle = '';
  let medallionSub = '';
  let medallionNote = '';

  if (season === 'ramadan') {
    const dayIdx = Math.max(0, Math.min(RAMADAN_DAILY_MESSAGES.length - 1, todayHijri.day - 1));
    seasonalTitle = `${formatArabicRamadanDay(todayHijri.day)} من رمضان ${targetHijriYear} هـ`;
    seasonalMessage = RAMADAN_DAILY_MESSAGES[dayIdx];
    seasonalSubtitle = 'تقبّل الله صيامكم وقيامكم، وجعل أيامكم ولياليكم عامرةً بالقرآن والذكر.';
    medallionTitle =
      todayHijri.day <= 10
        ? 'أهلاً رمضان'
        : todayHijri.day <= 20
        ? 'أهلاً شهر الخير'
        : 'أهلاً رمضان';
    medallionSub = `${todayHijri.day} رمضان`;
    medallionNote = '';
  } else if (season === 'eid') {
    seasonalTitle = `عيد فطر مبارك ${todayHijri.year} هـ`;
    seasonalMessage = EID_FITR_MESSAGES[Math.max(0, todayHijri.day - 1) % EID_FITR_MESSAGES.length];
    seasonalSubtitle = 'تقبّل الله منّا ومنكم الصيام والقيام، وأعاد علينا رمضان أعواماً عديدة.';
    medallionTitle = 'عيد مبارك';
    medallionSub = 'كل عام وأنتم بخير';
    medallionNote = '';
  } else if (season === 'eid_adha') {
    seasonalTitle = `عيد أضحى مبارك ${todayHijri.year} هـ`;
    seasonalMessage = EID_ADHA_MESSAGES[Math.max(0, todayHijri.day - 10) % EID_ADHA_MESSAGES.length];
    seasonalSubtitle = 'تقبّل الله منّا ومنكم الطاعات، وأدام عليكم أفراح العيد والسكينة.';
    medallionTitle = 'عيد أضحى مبارك';
    medallionSub = 'تقبّل الله منّا ومنكم';
    medallionNote = '';
  } else if (season === 'arafah') {
    seasonalTitle = `يوم عرفة المبارك ${todayHijri.year} هـ`;
    seasonalMessage = 'خير الدعاء دعاء يوم عرفة · صيامه يُكفّر سنتين بإذن الله';
    seasonalSubtitle = '«صِيَامُ يَوْمِ عَرَفَةَ أَحْتَسِبُ عَلَى اللَّهِ أَنْ يُكَفِّرَ السَّنَةَ الَّتِي قَبْلَهُ وَالسَّنَةَ الَّتِي بَعْدَهُ» — رواه مسلم.';
    medallionTitle = 'يوم عرفة';
    medallionSub = 'صيامه يُكفّر سنتين';
    medallionNote = 'غداً عيد الأضحى';
  } else if (season === 'dhul_hijjah') {
    seasonalTitle = `عشر ذي الحجة المباركة ${todayHijri.year} هـ`;
    seasonalMessage =
      DHUL_HIJJAH_MESSAGES[Math.max(0, todayHijri.day - 1) % DHUL_HIJJAH_MESSAGES.length];
    seasonalSubtitle = 'أفضل أيام الدنيا · أكثر من التكبير والتهليل، ويُسنّ صيام يوم عرفة لغير الحاج.';
  } else if (isCountingToEidAdha) {
    seasonalTitle = `الاستعداد لعيد الأضحى ${todayHijri.year} هـ`;
    seasonalMessage = EID_ADHA_PREP_MESSAGES[Math.abs(morningSeed) % EID_ADHA_PREP_MESSAGES.length];
    seasonalSubtitle =
      MONTH_REFLECTIONS[todayHijri.month] ??
      'أيامٌ مباركة تقودنا إلى عشر ذي الحجة وعيد الأضحى المبارك.';
  } else if (season === 'ashura') {
    seasonalTitle = todayHijri.day === 10 ? 'يوم عاشوراء المبارك' : 'يوم تاسوعاء المبارك';
    seasonalMessage = 'صيام يوم عاشوراء يُكفّر السنة الماضية بإذن الله';
    seasonalSubtitle = 'أيامٌ فاضلةٌ في شهر الله المحرّم · اغتنمها بالصيام والذكر والدعاء.';
  } else if (season === 'new_year') {
    seasonalTitle = `عام هجري مبارك ${todayHijri.year} هـ`;
    seasonalMessage = 'اللهم اجعله عام خيرٍ وبركةٍ وطمأنينةٍ على الأمة الإسلامية';
    seasonalSubtitle = MONTH_REFLECTIONS[1];
  } else if (season === 'approaching') {
    seasonalTitle = `أهلاً رمضان ${targetHijriYear} هـ`;
    seasonalMessage = APPROACHING_MESSAGES[Math.abs(morningSeed) % APPROACHING_MESSAGES.length];
    seasonalSubtitle = 'نسائم الشهر الكريم تقترب.. اللهم بلّغنا رمضان لا فاقدين ولا مفقودين.';
  } else if (season === 'rajab') {
    seasonalTitle = `شهر رجب المبارك ${todayHijri.year} هـ`;
    seasonalMessage = RAJAB_MESSAGES[Math.abs(morningSeed) % RAJAB_MESSAGES.length];
    seasonalSubtitle = 'اللهم بارك لنا في رجب وشعبان وبلّغنا رمضان بأحسن حال.';
  } else if (season === 'shaban') {
    seasonalTitle = `شهر شعبان المبارك ${todayHijri.year} هـ`;
    seasonalMessage = SHABAN_MESSAGES[Math.abs(morningSeed) % SHABAN_MESSAGES.length];
    seasonalSubtitle = 'شعبان شهرٌ تُرفع فيه الأعمال.. تهيّأ بالذكر والصيام لاستقبال رمضان.';
  } else {
    seasonalTitle = hijriMonthName
      ? `شهر ${hijriMonthName} ${todayHijri.year} هـ`
      : `المتبقي لشهر رمضان ${targetHijriYear} هـ`;
    seasonalMessage = `المتبقي على رمضان ${targetGregorianYear} م: ${formatArabicDays(days)}`;
    seasonalSubtitle =
      MONTH_REFLECTIONS[todayHijri.month] ??
      'اللهم بلّغنا رمضان القادم، وأعنّا فيه على الصيام والقيام والقرآن.';
  }

  // Append subtle smart reminder for White Days or Friday in the subtitle
  if (isWhiteDay) {
    seasonalSubtitle = `اليوم من الأيام البيض المباركة (${todayHijri.day} ${hijriMonthName}) · ويُسنّ صيامها.`;
  } else if (isFriday && !isEid && !isArafah && !isAshura && !isRamadan) {
    seasonalSubtitle = `${seasonalSubtitle} · جمعة مباركة، أكثر من الصلاة على النبي ﷺ.`;
  }

  const hour = now.getHours();
  // Daytime fasting window: from Fajr (~04:00) until Maghrib/Iftar (~18:00) — only active during Ramadan
  const isDaytimeFasting = hour >= 4 && hour < 18;
  const timeGreeting = isRamadan
    ? isDaytimeFasting
      ? 'أعانكم الله على الصيام'
      : 'تقبل الله طاعتكم'
    : isArafah
    ? isDaytimeFasting
      ? 'تقبّل الله صيامكم في يوم عرفة'
      : 'تقبّل الله طاعتكم ودعاءكم'
    : '';

  return {
    isRamadan,
    isEid,
    isEidAdha,
    isArafah,
    isDhulHijjahFirstTen,
    isCountingToEidAdha,
    daysToArafah,
    daysToEidAdha,
    eidAdhaDateFormatted,
    isApproachingRamadan,
    season,
    seasonalTitle,
    seasonalMessage,
    seasonalSubtitle,
    medallionTitle,
    medallionSub,
    medallionNote,
    isDaytimeFasting,
    timeGreeting,
    hijriYear: todayHijri.year,
    hijriMonth: todayHijri.month,
    hijriDay: todayHijri.day,
    hijriMonthName,
    isFriday,
    isWhiteDay,
    currentRamadanDay: isRamadan ? todayHijri.day : 0,
    currentRamadanDayLabel: isRamadan ? formatArabicRamadanDay(todayHijri.day) : '',
    targetHijriYear,
    targetGregorianYear,
    targetDate,
    targetGregorianFormatted,
    days,
    hours,
    minutes,
    seconds,
    totalDaysRemaining,
    progressPercent,
  };
}

