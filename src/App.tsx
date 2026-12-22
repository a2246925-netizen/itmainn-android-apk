import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Heart,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  ADHKAR_BY_CATEGORY,
  AdhkarCategory,
  CATEGORY_META,
} from './data/adhkar';
import { FontScale, useAdhkarState } from './hooks/useAdhkarState';
import { ReminderPeriod, useReminders } from './hooks/useReminders';
import { ActiveSection, TopBar } from './components/TopBar';
import { HeroBanner, MoreSubTab } from './components/HeroBanner';
import { DhikrCard } from './components/DhikrCard';
import { TasbihView } from './components/TasbihView';
import { ShortVersesView } from './components/ShortVersesView';
import { AsmaAlHusnaView } from './components/AsmaAlHusnaView';
import { RamadanView } from './components/RamadanView';
import { RemindersModal } from './components/RemindersModal';
import { DesignerModal } from './components/DesignerModal';
import { DateSettingsModal } from './components/DateSettingsModal';
import { HtmlExportModal } from './components/HtmlExportModal';
import { OfflineIndicator } from './components/PWAInstallButton';
import { getArabicDates, getRamadanInfo, normalizeArabic } from './utils/arabic';

const FONT_SCALES: { id: FontScale; label: string }[] = [
  { id: 'sm', label: 'صغير' },
  { id: 'md', label: 'متوسط' },
  { id: 'lg', label: 'كبير' },
  { id: 'xl', label: 'أكبر' },
];

export default function App() {
  const [now, setNow] = useState<Date>(() => new Date());
  const initialPeriod = useMemo(() => getArabicDates().suggestedPeriod, []);

  const [activeSection, setActiveSection] = useState<ActiveSection>(initialPeriod);
  const [moreTab, setMoreTab] = useState<MoreSubTab>('asma');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [isRemindersOpen, setIsRemindersOpen] = useState(false);
  const [isDesignerOpen, setIsDesignerOpen] = useState(false);
  const [isDateSettingsOpen, setIsDateSettingsOpen] = useState(false);
  const [isHtmlExportOpen, setIsHtmlExportOpen] = useState(false);

  // Keep current date, greeting, and Ramadan countdown refreshed live
  useEffect(() => {
    const refreshNow = () => setNow(new Date());
    const id = window.setInterval(refreshNow, 60000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshNow();
      }
    };
    window.addEventListener('focus', refreshNow);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', refreshNow);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const {
    favorites,
    settings,
    tasbih,
    getCount,
    incrementDhikr,
    resetDhikr,
    resetCategory,
    toggleFavorite,
    updateSettings,
    incrementTasbih,
    resetTasbihCurrent,
    setTasbihPhrase,
    setTasbihTarget,
    getCategoryProgress,
  } = useAdhkarState();

  const effectiveDate = useMemo(() => {
    if (settings.customDate) {
      const parsed = new Date(`${settings.customDate}T${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:00`);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed;
      }
    }
    return now;
  }, [now, settings.customDate]);

  const { hijri, gregorian, suggestedPeriod, greeting } = useMemo(
    () => getArabicDates(effectiveDate, settings.hijriOffset),
    [effectiveDate, settings.hijriOffset]
  );

  const ramadanInfo = useMemo(
    () => getRamadanInfo(effectiveDate, settings.hijriOffset),
    [effectiveDate, settings.hijriOffset]
  );

  const handleReminderNavigate = useCallback((period: ReminderPeriod) => {
    setActiveSection(period);
    setConfirmResetOpen(false);
  }, []);

  const {
    reminders,
    permission,
    activeAlert,
    anyEnabled: remindersEnabled,
    nextReminderLabel,
    requestPermission,
    updateReminders,
    togglePeriodReminder,
    sendTestNotification,
    dismissAlert,
  } = useReminders(settings.soundEnabled, handleReminderNavigate);

  const activeCategory: AdhkarCategory =
    activeSection === 'evening' ? 'evening' : 'morning';

  const isShortVersesActive = activeSection === 'more' && moreTab === 'verses';
  const isAsmaActive = activeSection === 'more' && moreTab === 'asma';
  const isTasbihView = activeSection === 'tasbih';
  const isRamadanView = activeSection === 'ramadan';

  const baseItems = useMemo(
    () => ADHKAR_BY_CATEGORY[activeCategory],
    [activeCategory]
  );

  const filteredItems = useMemo(() => {
    const q = normalizeArabic(searchQuery);
    if (!q) return baseItems;
    return baseItems.filter((item) => {
      const haystack = normalizeArabic(
        `${item.title} ${item.text} ${item.virtue} ${item.source}`
      );
      return haystack.includes(q);
    });
  }, [baseItems, searchQuery]);

  const activeProgress = useMemo(
    () => getCategoryProgress(activeCategory),
    [activeCategory, getCategoryProgress]
  );

  const handleSelectSection = (section: ActiveSection) => {
    setActiveSection(section);
    setConfirmResetOpen(false);
    if (section !== 'more') {
      setSearchQuery('');
    }
  };

  const cycleFontScale = () => {
    const idx = FONT_SCALES.findIndex((f) => f.id === settings.fontScale);
    const next = FONT_SCALES[(idx + 1) % FONT_SCALES.length];
    updateSettings({ fontScale: next.id });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F6] dark:bg-[#0B1310] text-[#14201A] dark:text-[#EDF2EE] pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
      <TopBar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        fontScaleLabel={FONT_SCALES.find((f) => f.id === settings.fontScale)?.label ?? 'متوسط'}
        onCycleFontScale={cycleFontScale}
        theme={settings.theme}
        onToggleTheme={() =>
          updateSettings({
            theme: settings.theme === 'dark' ? 'light' : 'dark',
          })
        }
        remindersEnabled={remindersEnabled}
        onOpenReminders={() => setIsRemindersOpen(true)}
        onOpenHtmlExport={() => setIsHtmlExportOpen(true)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-7">
        {/* Scheduled / Test Reminder Alert Banner */}
        {activeAlert && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl bg-[#EBF5EF] dark:bg-[#10261D] border border-[#BBDAC8] dark:border-[#1E4434] px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <BellRing className="w-5 h-5 text-[#0F5132] dark:text-[#6EE7B7] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-[#0E3A26] dark:text-[#D5F5E3]">
                  {activeAlert.title}
                </div>
                <p className="text-xs sm:text-sm text-[#355A48] dark:text-[#9BC7B2]">
                  {activeAlert.body}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  handleReminderNavigate(activeAlert.period);
                  dismissAlert();
                }}
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#0F5132] dark:bg-[#10B981] text-white dark:text-[#062116] text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                {activeAlert.period === 'morning' ? 'افتح أذكار الصباح' : 'افتح أذكار المساء'}
              </button>
              <button
                type="button"
                onClick={dismissAlert}
                aria-label="إغلاق التذكير"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#355A48] dark:text-[#9BC7B2] hover:bg-[#DCECE2] dark:hover:bg-[#163327] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Atmospheric Hero Banner */}
        <HeroBanner
          activeCategory={activeCategory}
          isTasbihView={isTasbihView}
          isShortVersesView={isShortVersesActive}
          isAsmaView={isAsmaActive}
          isMoreSection={activeSection === 'more'}
          moreTab={moreTab}
          favoritesCount={favorites.length}
          isRamadanView={isRamadanView}
          isDarkTheme={settings.theme === 'dark'}
          hijriDate={hijri}
          gregorianDate={gregorian}
          dateDisplayMode={settings.dateDisplayMode}
          greeting={greeting}
          progress={activeProgress}
          tasbihTodayTotal={tasbih.todayTotal}
          ramadanDaysRemaining={ramadanInfo.days}
          ramadanHijriYear={ramadanInfo.targetHijriYear}
          isCurrentlyRamadan={ramadanInfo.isRamadan}
          isApproachingRamadan={ramadanInfo.isApproachingRamadan}
          ramadanDayLabel={ramadanInfo.currentRamadanDayLabel}
          ramadanTimeGreeting={ramadanInfo.timeGreeting}
          ramadanSeasonalTitle={ramadanInfo.seasonalTitle}
          ramadanSeasonalMessage={ramadanInfo.seasonalMessage}
          ramadanSeasonalSubtitle={ramadanInfo.seasonalSubtitle}
          ramadanCountdownHeading={
            ramadanInfo.isEid || ramadanInfo.isArafah
              ? ramadanInfo.seasonalTitle
              : ramadanInfo.isCountingToEidAdha
              ? `المتبقي لعيد الأضحى ${ramadanInfo.hijriYear} هـ`
              : ramadanInfo.isRamadan
              ? `أهلاً رمضان · ${ramadanInfo.currentRamadanDay} رمضان`
              : ramadanInfo.isApproachingRamadan
              ? `اقترب شهر رمضان ${ramadanInfo.targetHijriYear} هـ`
              : `المتبقي لشهر رمضان ${ramadanInfo.targetHijriYear} هـ`
          }
          isRamadanDaytime={ramadanInfo.isDaytimeFasting}
          onQuickSwitchPeriod={(period) => {
            setActiveSection(period);
            setConfirmResetOpen(false);
          }}
          onSelectMoreTab={(tab) => {
            setMoreTab(tab);
            setConfirmResetOpen(false);
          }}
          onOpenDateSettings={() => setIsDateSettingsOpen(true)}
        />

        {/* Main centered content container */}
        <div className="max-w-3xl mx-auto space-y-4">
            {isTasbihView ? (
              <TasbihView
                phraseId={tasbih.phraseId}
                count={tasbih.count}
                target={tasbih.target}
                rounds={tasbih.rounds}
                todayTotal={tasbih.todayTotal}
                onIncrement={incrementTasbih}
                onReset={resetTasbihCurrent}
                onSelectPhrase={setTasbihPhrase}
                onSelectTarget={setTasbihTarget}
              />
            ) : isRamadanView ? (
              <RamadanView
                baseDate={effectiveDate}
                hijriOffset={settings.hijriOffset}
                fontScale={settings.fontScale}
                onOpenDateSettings={() => setIsDateSettingsOpen(true)}
              />
            ) : isAsmaActive ? (
              <AsmaAlHusnaView
                fontScale={settings.fontScale}
                soundEnabled={settings.soundEnabled}
                searchQuery={searchQuery}
              />
            ) : isShortVersesActive ? (
              <ShortVersesView
                fontScale={settings.fontScale}
                searchQuery={searchQuery}
              />
            ) : (
              <>
                {/* Quiet Section Header + Reset Action */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-[#586C61] dark:text-[#92A79C]">
                    <span className="font-semibold text-[#14201A] dark:text-[#EDF2EE]">
                      {CATEGORY_META[activeCategory].label}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {filteredItems.length} ذكر
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{CATEGORY_META[activeCategory].timeNote}</span>
                  </div>

                  {activeProgress.completedItems > 0 && (
                    <div className="flex items-center gap-2">
                      {confirmResetOpen ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[#586C61] dark:text-[#92A79C]">
                            تأكيد تصفير الورد؟
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              resetCategory(activeCategory);
                              setConfirmResetOpen(false);
                            }}
                            className="min-h-[36px] px-3 py-1 rounded-lg bg-[#9F2D2D] text-white text-xs font-medium cursor-pointer"
                          >
                            نعم، تصفير
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmResetOpen(false)}
                            className="min-h-[36px] px-3 py-1 rounded-lg border border-[#DCE3DE] dark:border-[#24372F] text-xs font-medium text-[#4B5E54] dark:text-[#9AB0A4] cursor-pointer"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmResetOpen(true)}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium text-[#5B6F64] dark:text-[#8EA398] hover:text-[#14201A] dark:hover:text-white hover:bg-[#EAF0EC] dark:hover:bg-[#192822] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>إعادة عداد الورد</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Dignified Inline Completion Banner */}
                {activeProgress.isComplete && baseItems.length > 0 && (
                  <div className="rounded-2xl bg-[#EBF5EF] dark:bg-[#10261D] border border-[#C2DFCE] dark:border-[#1E4434] px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-6 h-6 text-[#0F5132] dark:text-[#6EE7B7] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <h3 className="text-base font-semibold text-[#0E3A26] dark:text-[#D5F5E3]">
                          تقبّل الله منك — أتممت {CATEGORY_META[activeCategory].label}
                        </h3>
                        <p className="text-sm text-[#355A48] dark:text-[#9BC7B2]">
                          اللهم أعنّا على ذكرك وشكرك وحسن عبادتك، وبارك لنا في يومنا وليلتنا.
                        </p>
                      </div>
                    </div>
                    {activeCategory === 'morning' && (
                      <button
                        type="button"
                        onClick={() => setActiveSection('evening')}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0F5132] dark:bg-[#10B981] text-white dark:text-[#062116] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        تصفح أذكار المساء
                      </button>
                    )}
                  </div>
                )}

                {/* Manuscript List View */}
                {filteredItems.length > 0 ? (
                  <div className="space-y-3">
                    {filteredItems.map((item, idx) => (
                      <DhikrCard
                        key={item.id}
                        item={item}
                        index={idx}
                        currentCount={getCount(item.id)}
                        isFavorite={favorites.includes(item.id)}
                        fontScale={settings.fontScale}
                        onIncrement={() => incrementDhikr(item.id, item.count)}
                        onReset={() => resetDhikr(item.id)}
                        onToggleFavorite={() => toggleFavorite(item.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] px-6 py-12 text-center space-y-3">
                    <p className="text-base font-medium text-[#2A3D33] dark:text-[#D5E1DA]">
                      لا توجد أذكار مطابقة للتصفية الحالية.
                    </p>
                    <p className="text-sm text-[#64786D] dark:text-[#8BA095]">
                      جرّب مسح نص البحث لعرض جميع الأذكار.
                    </p>
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="mt-2 min-h-[42px] px-4 py-2 rounded-xl border border-[#DCE3DE] dark:border-[#24372F] text-sm font-medium text-[#0F5132] dark:text-[#6EE7B7] cursor-pointer"
                      >
                        عرض جميع الأذكار
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
        </div>
      </main>

      {/* Reminders Settings Modal */}
      <RemindersModal
        isOpen={isRemindersOpen}
        onClose={() => setIsRemindersOpen(false)}
        reminders={reminders}
        permission={permission}
        onRequestPermission={requestPermission}
        onTogglePeriod={togglePeriodReminder}
        onToggleBoth={async (enable) => {
          if (enable && permission === 'default') {
            await requestPermission();
          }
          updateReminders({ morningEnabled: enable, eveningEnabled: enable });
        }}
        onUpdateTime={(period, time) =>
          updateReminders(
            period === 'morning' ? { morningTime: time } : { eveningTime: time }
          )
        }
        onSelectTone={(tone) => updateReminders({ tone })}
        onSendTest={sendTestNotification}
      />

      {/* App Designer Dedication Modal */}
      <DesignerModal
        isOpen={isDesignerOpen}
        onClose={() => setIsDesignerOpen(false)}
      />

      {/* Date & Hijri Offset Settings Modal */}
      <DateSettingsModal
        isOpen={isDateSettingsOpen}
        onClose={() => setIsDateSettingsOpen(false)}
        hijriOffset={settings.hijriOffset}
        customDate={settings.customDate}
        dateDisplayMode={settings.dateDisplayMode}
        onChangeHijriOffset={(offset) => updateSettings({ hijriOffset: offset })}
        onChangeCustomDate={(dateStr) => updateSettings({ customDate: dateStr })}
        onChangeDisplayMode={(mode) => updateSettings({ dateDisplayMode: mode })}
        onResetAuto={() => updateSettings({ hijriOffset: 0, customDate: '' })}
      />

      {/* Full HTML Code Copy & Download Modal */}
      <HtmlExportModal
        isOpen={isHtmlExportOpen}
        onClose={() => setIsHtmlExportOpen(false)}
      />

      {/* Quiet, dignified footer */}
      <footer className="mt-10 border-t border-[#E1E7E3] dark:border-[#1A2923] bg-white/60 dark:bg-[#0D1612]/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-7 flex flex-col items-center justify-center gap-3.5 text-center">
          <p className="font-dhikr text-lg sm:text-xl text-[#0F5132] dark:text-[#6EE7B7]">
            ﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾
          </p>
          <button
            type="button"
            onClick={() => setIsDesignerOpen(true)}
            className="min-h-[34px] px-3.5 py-1.5 rounded-xl border border-[#C6D7CD] dark:border-[#213B31] ring-1 ring-inset ring-[#B89242]/25 dark:ring-[#D9B664]/20 bg-gradient-to-b from-[#FFFFFF] to-[#F1F6F3] dark:from-[#10211B] dark:to-[#0C1914] text-xs font-semibold text-[#0D3B2A] dark:text-[#E5F0EA] hover:border-[#B89242]/55 dark:hover:border-[#34D399]/40 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-2xs"
          >
            <Heart className="w-3.5 h-3.5 text-[#B89242] dark:text-[#E2BD6B]" />
            <span>مصمم التطبيق</span>
          </button>
        </div>
      </footer>

      {/* Non-intrusive offline status indicator */}
      <OfflineIndicator />
    </div>
  );
}
