import { useState } from 'react';
import { Bell, Check, CircleDot, MoonStar, RefreshCw } from 'lucide-react';
import { AdhkarCategory, SHORT_VERSES } from '../data/adhkar';
import { formatArabicDays, getLastSevenDayKeys } from '../utils/arabic';

interface CategoryProgressSummary {
  completedItems: number;
  totalItems: number;
  percent: number;
  isComplete: boolean;
}

interface SideCompanionProps {
  morningProgress: CategoryProgressSummary;
  eveningProgress: CategoryProgressSummary;
  prayerProgress: CategoryProgressSummary;
  sleepProgress: CategoryProgressSummary;
  favoritesCount: number;
  streakDays: number;
  tasbihTodayTotal: number;
  todayKey: string;
  remindersEnabled: boolean;
  nextReminderLabel: string;
  ramadanDaysRemaining: number;
  ramadanHijriYear: number;
  isCurrentlyRamadan: boolean;
  isApproachingRamadan: boolean;
  ramadanDayLabel: string;
  hasActivityOnDate: (dateKey: string) => { morning: boolean; evening: boolean; any: boolean };
  onSelectCategory: (cat: AdhkarCategory) => void;
  onSelectFavorites: () => void;
  onSelectShortVerses: () => void;
  onSelectAsma: () => void;
  onOpenTasbih: () => void;
  onOpenReminders: () => void;
  onOpenRamadan: () => void;
}

export function SideCompanion({
  morningProgress,
  eveningProgress,
  prayerProgress,
  sleepProgress,
  favoritesCount,
  streakDays,
  tasbihTodayTotal,
  todayKey,
  remindersEnabled,
  nextReminderLabel,
  ramadanDaysRemaining,
  ramadanHijriYear,
  isCurrentlyRamadan,
  isApproachingRamadan,
  ramadanDayLabel,
  hasActivityOnDate,
  onSelectCategory,
  onSelectFavorites,
  onSelectShortVerses,
  onSelectAsma,
  onOpenTasbih,
  onOpenReminders,
  onOpenRamadan,
}: SideCompanionProps) {
  const lastSevenDays = getLastSevenDayKeys();

  // Pick a deterministic verse for today, with ability to cycle to another short verse
  const initialVerseIndex =
    todayKey.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) %
    SHORT_VERSES.length;
  const [verseOffset, setVerseOffset] = useState(0);
  const dailyVerse =
    SHORT_VERSES[(initialVerseIndex + verseOffset) % SHORT_VERSES.length];

  return (
    <aside className="space-y-6">
      {/* Ramadan Countdown Quick Card */}
      <section className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] p-6 flex items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
            <MoonStar className="w-4 h-4 text-[#9A742B] dark:text-[#E2BD6B] shrink-0" />
            <span>
              {isCurrentlyRamadan
                ? ramadanDayLabel
                  ? `رمضان · ${ramadanDayLabel}`
                  : 'شهر رمضان المبارك'
                : isApproachingRamadan
                ? 'العد التنازلي لشهر رمضان المبارك'
                : 'المتبقي لرمضان'}
            </span>
          </div>
          <div className="text-xs text-[#64786D] dark:text-[#8BA095] tabular-nums">
            {isCurrentlyRamadan
              ? `متبقي ${formatArabicDays(ramadanDaysRemaining)} حتى عيد الفطر`
              : `متبقي ${formatArabicDays(ramadanDaysRemaining)} على رمضان ${ramadanHijriYear} هـ`}
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenRamadan}
          className="min-h-[42px] px-4 py-2 rounded-xl border border-[#DCE3DE] dark:border-[#253A31] text-xs font-semibold text-[#0F5132] dark:text-[#6EE7B7] hover:bg-[#EFF6F2] dark:hover:bg-[#172821] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          التفاصيل
        </button>
      </section>

      {/* Daily Short Verse Reflection Card */}
      <section className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-[#5E7267] dark:text-[#8EA398]">
            <span className="font-semibold text-[#14201A] dark:text-[#EDF2EE] text-sm">
              آية قصيرة للتدبر
            </span>
            <span aria-hidden="true">·</span>
            <span>{dailyVerse.surah}</span>
          </div>
          <button
            type="button"
            onClick={() => setVerseOffset((prev) => prev + 1)}
            aria-label="عرض آية قصيرة أخرى"
            title="آية أخرى"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#5E7267] dark:text-[#8EA398] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <p className="font-dhikr text-[22px] leading-[2.1] text-[#14201A] dark:text-[#F1F5F2]">
          ﴿{dailyVerse.text}﴾
        </p>

        <p className="text-xs leading-relaxed text-[#5A6E63] dark:text-[#92A79C]">
          {dailyVerse.reflection}
        </p>

        <div className="pt-2 border-t border-[#EDF1EE] dark:border-[#1A2923] flex items-center justify-between">
          <button
            type="button"
            onClick={onSelectShortVerses}
            className="min-h-[38px] text-xs font-semibold text-[#0F5132] dark:text-[#6EE7B7] hover:underline cursor-pointer"
          >
            تصفح جميع الآيات القصيرة ({SHORT_VERSES.length})
          </button>
        </div>
      </section>

      {/* Daily Push Notifications Quick Card */}
      <section className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] p-6 flex items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
            التنبيهات اليومية
          </div>
          <div className="text-xs text-[#64786D] dark:text-[#8BA095] truncate">
            {remindersEnabled ? `التذكير القادم: ${nextReminderLabel}` : 'فعّل تذكير الصباح والمساء'}
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenReminders}
          className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
            remindersEnabled
              ? 'bg-[#EFF6F2] dark:bg-[#132920] border-[#C5DDD0] dark:border-[#234335] text-[#0F5132] dark:text-[#6EE7B7]'
              : 'border-[#DCE3DE] dark:border-[#253A31] text-[#0F5132] dark:text-[#6EE7B7] hover:bg-[#EFF6F2] dark:hover:bg-[#172821]'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>{remindersEnabled ? 'ضبط' : 'تفعيل'}</span>
        </button>
      </section>

      {/* Daily Devotional Progress Card */}
      <section className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#14201A] dark:text-[#EDF2EE]">
            متابعة أوراد اليوم
          </h2>
          <span className="text-xs font-medium text-[#7A6331] dark:text-[#D9B86C] tabular-nums">
            {streakDays > 0 ? `سلسلة ${streakDays} يوم` : 'ابدأ وردك اليوم'}
          </span>
        </div>

        {/* Morning & Evening progress bars */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => onSelectCategory('morning')}
            className="w-full text-right group cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[#14201A] dark:text-[#EDF2EE] group-hover:text-[#0F5132] dark:group-hover:text-[#6EE7B7] transition-colors">
                أذكار الصباح
              </span>
              <span className="text-xs text-[#5E7267] dark:text-[#8EA398] tabular-nums">
                {morningProgress.completedItems} / {morningProgress.totalItems} · {morningProgress.percent}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#EAF0EC] dark:bg-[#1A2923] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0F5132] dark:bg-[#34D399] transition-[width] duration-300"
                style={{ width: `${morningProgress.percent}%` }}
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectCategory('evening')}
            className="w-full text-right group cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[#14201A] dark:text-[#EDF2EE] group-hover:text-[#0F5132] dark:group-hover:text-[#6EE7B7] transition-colors">
                أذكار المساء
              </span>
              <span className="text-xs text-[#5E7267] dark:text-[#8EA398] tabular-nums">
                {eveningProgress.completedItems} / {eveningProgress.totalItems} · {eveningProgress.percent}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#EAF0EC] dark:bg-[#1A2923] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#9A742B] dark:bg-[#D9B86C] transition-[width] duration-300"
                style={{ width: `${eveningProgress.percent}%` }}
              />
            </div>
          </button>
        </div>

        {/* 7-day consistency calendar strip */}
        <div className="pt-4 border-t border-[#EDF1EE] dark:border-[#1A2923] space-y-3">
          <div className="text-xs font-medium text-[#5E7267] dark:text-[#8EA398]">
            المواظبة خلال الأيام السبعة الأخيرة
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {lastSevenDays.map((d) => {
              const act = hasActivityOnDate(d.key);
              const isToday = d.key === todayKey;
              return (
                <div key={d.key} className="flex flex-col items-center gap-1.5">
                  <span className="text-[10px] text-[#697D72] dark:text-[#849B8F] whitespace-nowrap">
                    {d.weekday}
                  </span>
                  <div
                    title={act.any ? 'تم تسجيل ذكر في هذا اليوم' : 'لم يُسجل ذكر'}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold tabular-nums transition-colors ${
                      act.any
                        ? 'bg-[#0F5132] dark:bg-[#10B981] text-white dark:text-[#062116]'
                        : isToday
                        ? 'border border-[#0F5132] dark:border-[#6EE7B7] text-[#0F5132] dark:text-[#6EE7B7]'
                        : 'bg-[#F2F5F3] dark:bg-[#192822] text-[#7A8E83] dark:text-[#768B80]'
                    }`}
                  >
                    {act.any ? <Check className="w-3.5 h-3.5" /> : d.dayNum}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Additional Adhkar Collections */}
      <section className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] divide-y divide-[#EDF1EE] dark:divide-[#1A2923] overflow-hidden">
        <div className="px-6 py-4">
          <h2 className="text-base font-semibold text-[#14201A] dark:text-[#EDF2EE]">
            أذكار وأبواب أخرى
          </h2>
        </div>

        <button
          type="button"
          onClick={onSelectAsma}
          className="w-full min-h-[58px] px-6 py-3.5 flex items-center justify-between text-right hover:bg-[#F7FAF8] dark:hover:bg-[#16241F] transition-colors cursor-pointer"
        >
          <div>
            <div className="text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
              أسماء الله الحسنى
            </div>
            <div className="text-xs text-[#64786D] dark:text-[#8BA095]">
              سبحة الأسماء الحسنى · ردّدها اسمًا اسمًا
            </div>
          </div>
          <span className="text-xs font-medium text-[#9A742B] dark:text-[#E2BD6B] tabular-nums whitespace-nowrap">
            ٩٩ اسماً
          </span>
        </button>

        <button
          type="button"
          onClick={onSelectShortVerses}
          className="w-full min-h-[58px] px-6 py-3.5 flex items-center justify-between text-right hover:bg-[#F7FAF8] dark:hover:bg-[#16241F] transition-colors cursor-pointer"
        >
          <div>
            <div className="text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
              آيات قرآنية قصيرة
            </div>
            <div className="text-xs text-[#64786D] dark:text-[#8BA095]">
              مختارات للطمأنينة والتوكل والفرج
            </div>
          </div>
          <span className="text-xs font-medium text-[#0F5132] dark:text-[#6EE7B7] tabular-nums whitespace-nowrap">
            {SHORT_VERSES.length} آية
          </span>
        </button>
      </section>

      {/* Quick Tasbih Companion */}
      <section className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] p-6 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
            المسبحة الإلكترونية
          </div>
          <div className="text-xs text-[#64786D] dark:text-[#8BA095] tabular-nums">
            مجموع التسبيحات المحفوظة: {tasbihTodayTotal}
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenTasbih}
          className="min-h-[42px] px-4 py-2 rounded-xl border border-[#DCE3DE] dark:border-[#253A31] text-xs font-semibold text-[#0F5132] dark:text-[#6EE7B7] hover:bg-[#EFF6F2] dark:hover:bg-[#172821] transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
        >
          <CircleDot className="w-4 h-4" />
          <span>فتح المسبحة</span>
        </button>
      </section>
    </aside>
  );
}

