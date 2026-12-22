import { useEffect, useState } from 'react';
import { CalendarDays, Sparkles } from 'lucide-react';
import { AdhkarCategory, CATEGORY_META } from '../data/adhkar';
import { DateDisplayMode } from '../hooks/useAdhkarState';

const MORNING_HERO_IMG = '/src/assets/images/morning_matched_architecture_1797445009036.jpg';
const NIGHT_SURREAL_HERO_IMG = '/src/assets/images/evening_maghrib_atmosphere_1797443429311.jpg';
const NABAWI_KAABA_DAY_IMG = '/src/assets/images/more_asma_day_clear_1797862505238.jpg';
const NABAWI_KAABA_NIGHT_IMG = '/src/assets/images/more_asma_night_calm_1797862504938.jpg';
const MORE_VERSES_IMG = '/src/assets/images/more_verses_serene_sky_1797862503554.jpg';
const MORE_PRAYER_IMG = '/src/assets/images/more_prayer_crisp_blue_1797447694222.jpg';
const MORE_SLEEP_IMG = '/src/assets/images/more_sleep_tranquil_night_1797447275645.jpg';
const MORE_FAVORITES_IMG = '/src/assets/images/more_favorites_twilight_1797447273993.jpg';
const AQSA_ASR_HERO_IMG = '/src/assets/images/aqsa_light_rain_clouds_1797443628819.jpg';
const RAMADAN_MAGHRIB_HERO_IMG = '/src/assets/images/ramadan_graceful_evening_moon_1797445615958.jpg';

export type MoreSubTab = 'asma' | 'verses';

interface HeroBannerProps {
  activeCategory: AdhkarCategory;
  isTasbihView: boolean;
  isShortVersesView?: boolean;
  isAsmaView?: boolean;
  isMoreSection?: boolean;
  moreTab?: MoreSubTab;
  favoritesCount?: number;
  isRamadanView?: boolean;
  isDarkTheme?: boolean;
  hijriDate: string;
  gregorianDate: string;
  dateDisplayMode?: DateDisplayMode;
  greeting: string;
  progress: {
    completedItems: number;
    totalItems: number;
    percent: number;
    isComplete: boolean;
  };
  tasbihTodayTotal: number;
  ramadanDaysRemaining?: number;
  ramadanHijriYear?: number;
  isCurrentlyRamadan?: boolean;
  isApproachingRamadan?: boolean;
  ramadanDayLabel?: string;
  ramadanTimeGreeting?: string;
  ramadanSeasonalTitle?: string;
  ramadanSeasonalMessage?: string;
  ramadanSeasonalSubtitle?: string;
  ramadanCountdownHeading?: string;
  isRamadanDaytime?: boolean;
  onQuickSwitchPeriod: (period: 'morning' | 'evening') => void;
  onSelectMoreTab?: (tab: MoreSubTab) => void;
  onOpenDateSettings?: () => void;
}

export function HeroBanner({
  activeCategory,
  isTasbihView,
  isShortVersesView = false,
  isAsmaView = false,
  isMoreSection = false,
  moreTab = 'asma',
  favoritesCount = 0,
  isRamadanView = false,
  isDarkTheme = false,
  hijriDate,
  gregorianDate,
  dateDisplayMode = 'both',
  greeting,
  progress,
  tasbihTodayTotal,
  ramadanDaysRemaining = 0,
  ramadanHijriYear = 1448,
  isCurrentlyRamadan = false,
  isApproachingRamadan = false,
  ramadanDayLabel = '',
  ramadanTimeGreeting = '',
  ramadanSeasonalTitle = '',
  ramadanSeasonalMessage = '',
  ramadanSeasonalSubtitle = '',
  ramadanCountdownHeading = '',
  isRamadanDaytime = true,
  onQuickSwitchPeriod,
  onSelectMoreTab,
  onOpenDateSettings,
}: HeroBannerProps) {
  const [imgError, setImgError] = useState(false);

  const isEveningVisual = isRamadanView
    ? true
    : isMoreSection
    ? moreTab === 'asma' && isDarkTheme
    : isDarkTheme || (!isTasbihView && (activeCategory === 'evening' || activeCategory === 'sleep'));

  const bannerSrc = isTasbihView
    ? AQSA_ASR_HERO_IMG
    : isRamadanView
    ? RAMADAN_MAGHRIB_HERO_IMG
    : isMoreSection
    ? moreTab === 'verses'
      ? MORE_VERSES_IMG
      : isDarkTheme
      ? NABAWI_KAABA_NIGHT_IMG
      : NABAWI_KAABA_DAY_IMG
    : isEveningVisual
    ? NIGHT_SURREAL_HERO_IMG
    : MORNING_HERO_IMG;

  useEffect(() => {
    setImgError(false);
  }, [bannerSrc]);

  const title = isTasbihView
    ? 'المسبحة الإلكترونية'
    : isRamadanView
    ? ramadanSeasonalTitle || `شهر رمضان المبارك ${ramadanHijriYear} هـ`
    : isAsmaView
    ? 'أسماء الله الحسنى'
    : isShortVersesView
    ? 'آيات قرآنية قصيرة'
    : CATEGORY_META[activeCategory].label;

  const displayGreeting =
    isCurrentlyRamadan && ramadanTimeGreeting ? ramadanTimeGreeting : greeting;

  const subtitle = isTasbihView
    ? 'ألا بذكر الله تطمئن القلوب — سبّح واحمد وكبّر في هدوء وخشوع.'
    : isRamadanView
    ? ramadanCountdownHeading || `المتبقي لشهر رمضان ${ramadanHijriYear} هـ`
    : isAsmaView
    ? 'ردّدها اسمًا اسمًا في هدوء وطمأنينة.'
    : isShortVersesView
    ? 'آيات قصيرة مباركة للتدبر والسكينة والتوكل على الله.'
    : CATEGORY_META[activeCategory].subtitle;

  const ringRadius = 21;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference - (progress.percent / 100) * circumference;

  const bannerThemeClass = isEveningVisual
    ? 'bg-[#091815] border-[#1A312B] text-white'
    : 'bg-[#0D2A1E] border-[#1B4232] text-white';

  const tasbihTarget = 100;
  const tasbihRingPercent = tasbihTodayTotal > 0
    ? Math.max(4, Math.min(100, Math.round((tasbihTodayTotal / tasbihTarget) * 100)))
    : 0;
  const ramadanRingPercent = isCurrentlyRamadan
    ? Math.max(3, Math.min(100, Math.round(((30 - ramadanDaysRemaining) / 30) * 100)))
    : Math.max(3, Math.min(100, Math.round(((354 - ramadanDaysRemaining) / 354) * 100)));

  const ringPercent = isTasbihView
    ? tasbihRingPercent
    : isRamadanView
    ? ramadanRingPercent
    : isAsmaView || isShortVersesView
    ? 100
    : progress.percent;
  const ringDashOffset = circumference - (ringPercent / 100) * circumference;

  return (
    <section
      aria-label="الواجهة الرئيسية"
      className={`relative overflow-hidden rounded-2xl border transition-colors duration-300 ${bannerThemeClass}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch lg:min-h-[184px]">
        {/* Right Column (RTL Start): Title, Hijri Date, Controls & Progress */}
        <div className="lg:col-span-7 relative z-10 px-4 py-3 sm:px-5 sm:py-3.5 lg:px-6 lg:py-4 flex flex-col justify-between gap-2.5">
          <div className="space-y-1">
            {/* Quiet unboxed metadata line with interactive date adjustment — zero pills */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-[#CFE2D7]">
              <span className="font-medium text-[#EBF7F0]">{displayGreeting}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenDateSettings}
                title="تعديل التاريخ الهجري والميلادي"
                className="inline-flex flex-wrap items-center gap-1.5 text-right text-[#E3F2EA] hover:text-white underline-offset-4 hover:underline transition-colors cursor-pointer"
              >
                <CalendarDays className="w-3.5 h-3.5 text-[#86E6BC] shrink-0" />
                {dateDisplayMode !== 'gregorian' && hijriDate && (
                  <span>{hijriDate}</span>
                )}
                {dateDisplayMode === 'both' && hijriDate && gregorianDate && (
                  <span aria-hidden="true" className="text-[#9AB7A9]">
                    /
                  </span>
                )}
                {dateDisplayMode !== 'hijri' && gregorianDate && (
                  <span className="text-[#C2DACD]">{gregorianDate}</span>
                )}
              </button>
            </div>

            {!isRamadanView && (
              <h1
                className="font-sans text-xl sm:text-[23px] lg:text-[26px] font-bold leading-snug tracking-normal text-white"
                style={{ textWrap: 'balance' }}
              >
                {title}
              </h1>
            )}

            <p
              className={
                isRamadanView
                  ? 'pt-0.5 font-sans text-lg sm:text-[22px] lg:text-[24px] font-bold leading-snug tracking-normal text-white tabular-nums max-w-lg'
                  : 'text-xs sm:text-[13px] leading-relaxed text-[#DFEAE4]/90 max-w-lg'
              }
            >
              {subtitle}
            </p>
          </div>

          {/* Bottom Controls + Progress Summary Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/12 min-h-[44px]">
            {isTasbihView ? (
              <div className="inline-flex items-center gap-2 px-3 py-1 min-h-[36px] rounded-xl bg-black/25 border border-white/12 text-xs text-[#C4DBD0]">
                <span>إجمالي التسبيحات المحفوظة:</span>
                <strong className="text-sm text-white tabular-nums">
                  {tasbihTodayTotal}
                </strong>
              </div>
            ) : isRamadanView ? (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 min-h-[36px] rounded-xl bg-black/25 border border-white/12 text-xs sm:text-sm text-[#F4E3B0]">
                <Sparkles className="w-4 h-4 text-[#E9C97B] shrink-0" />
                <span className="font-dhikr font-bold leading-snug">
                  {ramadanSeasonalMessage || `أهلاً رمضان ${ramadanHijriYear} هـ.. شهر القرآن`}
                </span>
              </div>
            ) : isMoreSection && onSelectMoreTab ? (
              <div className="inline-flex flex-nowrap items-center gap-0.5 p-1 rounded-xl bg-black/25 border border-white/12 max-w-full overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'asma', label: 'أسماء الله الحسنى' },
                    { id: 'verses', label: 'آيات قصيرة' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSelectMoreTab(tab.id)}
                    className={`min-h-[34px] px-2 py-1 text-[11px] font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      moreTab === tab.id
                        ? 'bg-white text-[#0D2A1E] font-semibold'
                        : 'text-[#DCE9E2] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/25 border border-white/12">
                <button
                  type="button"
                  onClick={() => onQuickSwitchPeriod('morning')}
                  className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeCategory === 'morning'
                      ? 'bg-white text-[#0D2A1E] font-semibold'
                      : 'text-[#DCE9E2] hover:text-white'
                  }`}
                >
                  أذكار الصباح
                </button>
                <button
                  type="button"
                  onClick={() => onQuickSwitchPeriod('evening')}
                  className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeCategory === 'evening'
                      ? 'bg-white text-[#0D2A1E] font-semibold'
                      : 'text-[#DCE9E2] hover:text-white'
                  }`}
                >
                  أذكار المساء
                </button>
              </div>
            )}

            {!isRamadanView && !isTasbihView && (
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
                <svg className="w-10 h-10 -rotate-90" viewBox="0 0 52 52" aria-hidden="true">
                  <circle
                    cx="26"
                    cy="26"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.18)"
                    strokeWidth="4"
                  />
                  <circle
                    cx="26"
                    cy="26"
                    r={ringRadius}
                    fill="none"
                    stroke="#6EE7B7"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={
                      isTasbihView || isAsmaView || isShortVersesView
                        ? ringDashOffset
                        : dashOffset
                    }
                    className="transition-[stroke-dashoffset] duration-300 ease-out"
                  />
                </svg>
                <span className="absolute text-[11px] font-bold tabular-nums text-white">
                  {isAsmaView ? '٩٩' : isShortVersesView ? 'آيات' : `${ringPercent}%`}
                </span>
              </div>

              <div className="space-y-0.5">
                <div className="text-[11px] text-[#C2DACD]">
                  {isTasbihView
                    ? 'ورد التسبيح اليومي'
                    : isAsmaView
                    ? 'أسماء الله الحسنى'
                    : isShortVersesView
                    ? 'آيات السكينة والتدبر'
                    : 'إنجاز الورد اليوم'}
                </div>
                <div className="text-sm font-bold tabular-nums text-white">
                  {isTasbihView
                    ? `${tasbihTodayTotal} تسبيحة`
                    : isAsmaView
                    ? '٩٩ اسماً مباركاً'
                    : isShortVersesView
                    ? 'للتلاوة والتأمل'
                    : `${progress.completedItems} / ${progress.totalItems} ذكراً`}
                </div>
              </div>
            </div>
            )}
          </div>
        </div>

        {/* Left Column (RTL End): Unobstructed Kaaba & Mosque Architectural Showcase */}
        <div className="lg:col-span-5 relative h-[138px] sm:h-[156px] lg:h-full lg:min-h-[184px] overflow-hidden">
          {!imgError ? (
            <img
              key={bannerSrc}
              src={bannerSrc}
              alt={
                isTasbihView
                  ? 'المسجد الأقصى المبارك تحت مطر خفيف وغيوم جميلة مع تحليق الطيور'
                  : isRamadanView
                  ? 'المسجد النبوي الشريف والكعبة المشرفة وقت المغرب في ليل رمضان مع الهلال'
                  : isMoreSection
                  ? isEveningVisual
                    ? 'المسجد النبوي الشريف والكعبة المشرفة في المساء'
                    : 'المسجد النبوي الشريف والكعبة المشرفة عند الصباح'
                  : isEveningVisual
                  ? 'الجامع الأموي الكبير والكعبة المشرفة في أجواء المغرب والمساء مع الهلال'
                  : 'الجامع الأموي الكبير والكعبة المشرفة عند الصباح'
              }
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
          ) : (
            <div
              aria-hidden="true"
              className="w-full h-full bg-gradient-to-br from-[#0F3D29] via-[#122B22] to-[#091813]"
            />
          )}

          {/* Soft inner seam blend toward the text column (RTL right edge of image) */}
          <div
            aria-hidden="true"
            className={`hidden lg:block absolute inset-y-0 right-0 w-20 pointer-events-none ${
              isEveningVisual
                ? 'bg-gradient-to-l from-[#091815] via-[#091815]/45 to-transparent'
                : 'bg-gradient-to-l from-[#0D2A1E] via-[#0D2A1E]/45 to-transparent'
            }`}
          />

          {/* Subtle bottom scrim for clean landmark caption */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none"
          />

          <div className="absolute bottom-2.5 inset-x-4 z-10 flex items-center justify-between gap-2 text-[11px] text-white/90">
            <span className="font-medium">
              {isTasbihView
                ? 'المسجد الأقصى المبارك'
                : isRamadanView || isMoreSection
                ? 'المسجد النبوي الشريف · الكعبة المشرفة'
                : 'الجامع الأموي الكبير · الكعبة المشرفة'}
            </span>
            {!isTasbihView && (
              <span className="text-white/75">
                {isRamadanView
                  ? ramadanCountdownHeading || `رمضان ${ramadanHijriYear} هـ`
                  : isMoreSection
                  ? isAsmaView
                    ? 'أسماء الله الحسنى'
                    : isShortVersesView
                    ? 'آيات قصيرة'
                    : 'المزيد'
                  : activeCategory === 'evening' || activeCategory === 'sleep'
                  ? 'أذكار المساء'
                  : isDarkTheme
                  ? 'الوضع الليلي'
                  : 'أذكار الصباح'}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
