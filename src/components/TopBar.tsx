import { Bell, BookOpen, CircleDot, Code2, Moon, MoonStar, Sun, Type } from 'lucide-react';

export type ActiveSection = 'morning' | 'evening' | 'more' | 'tasbih' | 'ramadan';

interface TopBarProps {
  activeSection: ActiveSection;
  onSelectSection: (section: ActiveSection) => void;
  fontScaleLabel: string;
  onCycleFontScale: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  remindersEnabled: boolean;
  onOpenReminders: () => void;
  onOpenHtmlExport?: () => void;
}

const NAV_ITEMS: { id: ActiveSection; label: string; shortLabel: string; icon: typeof Sun }[] = [
  { id: 'morning', label: 'أذكار الصباح', shortLabel: 'الصباح', icon: Sun },
  { id: 'evening', label: 'أذكار المساء', shortLabel: 'المساء', icon: Moon },
  { id: 'tasbih', label: 'المسبحة', shortLabel: 'المسبحة', icon: CircleDot },
  { id: 'ramadan', label: 'رمضان', shortLabel: 'رمضان', icon: MoonStar },
  { id: 'more', label: 'المزيد', shortLabel: 'المزيد', icon: BookOpen },
];

export function TopBar({
  activeSection,
  onSelectSection,
  fontScaleLabel,
  onCycleFontScale,
  theme,
  onToggleTheme,
  remindersEnabled,
  onOpenReminders,
  onOpenHtmlExport,
}: TopBarProps) {
  return (
    <>
      <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-[#F6F8F6]/90 dark:bg-[#0B1310]/90 backdrop-blur-md border-b border-[#DCE3DE] dark:border-[#1B2B24]">
        <div className="max-w-6xl mx-auto h-[60px] md:h-[70px] px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5 sm:gap-5">
          {/* Zone 1: Framed Brand Lockup with subtle emerald & gold emblem */}
          <button
            type="button"
            onClick={() => onSelectSection('morning')}
            aria-label="العودة إلى الرئيسية — اطمئنّ"
            className="group inline-flex items-center gap-2.5 pl-3.5 pr-1.5 py-1.5 rounded-2xl bg-white/90 dark:bg-[#101E19]/90 border border-[#D2DFD7] dark:border-[#20362D] ring-1 ring-inset ring-[#B89242]/18 dark:ring-[#D9B664]/15 hover:border-[#B89242]/45 dark:hover:border-[#34D399]/35 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132]"
          >
            <span
              aria-hidden="true"
              className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-gradient-to-br from-[#0F5132] via-[#0C4028] to-[#082B1C] dark:from-[#134A36] dark:to-[#0A2B1F] ring-1 ring-inset ring-[#E6C574]/40 flex items-center justify-center shrink-0"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 md:w-[18px] md:h-[18px]" fill="none">
                <path
                  d="M14.8 4.6a7.2 7.2 0 1 0 4.6 12.1A6.1 6.1 0 0 1 14.8 4.6Z"
                  fill="#F3DC9B"
                />
                <polygon
                  points="16.8,6.2 17.5,7.9 19.2,8.6 17.5,9.3 16.8,11 16.1,9.3 14.4,8.6 16.1,7.9"
                  fill="#FAF6EC"
                />
              </svg>
            </span>
            <span className="font-dhikr text-[21px] md:text-[24px] font-bold leading-none text-[#0D3B2A] dark:text-[#EDF5F0] pt-0.5">
              اطمئنّ
            </span>
          </button>

          {/* Zone 2: 5 clean single-line text navigation links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5132] ${
                    isActive
                      ? 'text-[#0F5132] dark:text-[#6EE7B7] font-semibold'
                      : 'text-[#4B5E54] dark:text-[#9AB0A4] hover:text-[#14201A] dark:hover:text-[#EDF2EE]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-0 h-[2px] bg-[#0F5132] dark:bg-[#6EE7B7] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Unified Grouped Utility Control Bar */}
          <div className="shrink-0 inline-flex items-center gap-0.5 sm:gap-1 p-1 rounded-2xl bg-[#EBF1ED] dark:bg-[#101D18] border border-[#D4E0D8] dark:border-[#1F332B]">
            {onOpenHtmlExport && (
              <>
                <button
                  type="button"
                  onClick={onOpenHtmlExport}
                  title="نسخ أو تحميل كود HTML الكامل مع الصور"
                  className="min-h-[34px] px-2 sm:px-2.5 py-1 text-xs font-semibold rounded-xl text-[#0F5132] dark:text-[#6EE7B7] hover:bg-white/90 dark:hover:bg-[#182B24] transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">HTML بالصور</span>
                  <span className="hidden sm:inline lg:hidden">HTML</span>
                </button>
                <span aria-hidden="true" className="w-px h-4 bg-[#CFDCD4] dark:bg-[#22362E] shrink-0" />
              </>
            )}

            <button
              type="button"
              onClick={onOpenReminders}
              aria-label="التنبيهات اليومية"
              title="إعدادات التنبيهات اليومية"
              className={`min-h-[34px] px-2 sm:px-2.5 py-1 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132] ${
                remindersEnabled
                  ? 'bg-white dark:bg-[#183127] text-[#0F5132] dark:text-[#6EE7B7] shadow-2xs'
                  : 'text-[#2F4339] dark:text-[#C9D8D0] hover:bg-white/80 dark:hover:bg-[#182B24]'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">التنبيهات</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'التبديل إلى الوضع النهاري'
                  : 'التبديل إلى الوضع الليلي'
              }
              title={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
              className="min-h-[34px] px-2 sm:px-2.5 py-1 rounded-xl text-xs font-medium text-[#2F4339] dark:text-[#C9D8D0] hover:bg-white/85 dark:hover:bg-[#182B24] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#E2BD6B]" />
                  <span className="hidden sm:inline">نهاري</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#0F5132]" />
                  <span className="hidden sm:inline">ليلي</span>
                </>
              )}
            </button>

            <span aria-hidden="true" className="w-px h-4 bg-[#CFDCD4] dark:bg-[#22362E] shrink-0" />

            <button
              type="button"
              onClick={onCycleFontScale}
              aria-label={`تغيير حجم الخط (الحالي: ${fontScaleLabel})`}
              title="تغيير حجم الخط"
              className="min-h-[34px] px-2.5 sm:px-3 py-1 text-xs font-semibold rounded-xl bg-[#0F5132] hover:bg-[#0B3D26] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#062116] transition-colors duration-150 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132]"
            >
              <Type className="w-3.5 h-3.5" />
              <span>الخط: {fontScaleLabel}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar — compact 64px thumb-zone navigation with iOS safe-area inset */}
      <nav
        aria-label="التنقل السفلي"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 pb-[env(safe-area-inset-bottom)] bg-white/95 dark:bg-[#0E1915]/95 backdrop-blur-md border-t border-[#DCE3DE] dark:border-[#1B2B24]"
      >
        <div className="grid grid-cols-5 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'text-[#0F5132] dark:text-[#6EE7B7]'
                    : 'text-[#5C7065] dark:text-[#8BA094]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.2 : 1.75} />
                <span className="text-[11px] font-medium whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
