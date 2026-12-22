import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  RotateCcw,
} from 'lucide-react';
import { ASMA_AL_HUSNA } from '../data/asmaAlHusna';
import { FontScale } from '../hooks/useAdhkarState';
import { normalizeArabic, playSoftTick } from '../utils/arabic';

interface AsmaAlHusnaViewProps {
  fontScale: FontScale;
  soundEnabled: boolean;
  searchQuery: string;
}

const STORAGE_KEY = 'sakina_asma_index_v1';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function toArabicDigits(num: number): string {
  return String(num)
    .split('')
    .map((ch) => ARABIC_DIGITS[Number(ch)] ?? ch)
    .join('');
}

const NAME_DISPLAY_CLASS: Record<FontScale, string> = {
  sm: 'text-[23px] sm:text-[26px]',
  md: 'text-[25px] sm:text-[28px]',
  lg: 'text-[27px] sm:text-[30px]',
  xl: 'text-[29px] sm:text-[32px]',
};

// Symmetrical 99-bead ring around the 280x280 medallion with a small opening at 12 o'clock for the gold imam clasp.
const BEAD_POSITIONS = (() => {
  const cx = 140;
  const cy = 142;
  const r = 122;
  const positions: { x: number; y: number }[] = [];
  const total = 99;
  const startDeg = -84;
  const sweepDeg = 348;

  for (let i = 0; i < total; i++) {
    const deg = startDeg + (i / (total - 1)) * sweepDeg;
    const rad = (deg * Math.PI) / 180;
    positions.push({
      x: Number((cx + r * Math.cos(rad)).toFixed(2)),
      y: Number((cy + r * Math.sin(rad)).toFixed(2)),
    });
  }

  return positions;
})();

function CornerOrnament({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      aria-hidden="true"
      className={`absolute w-7 h-7 pointer-events-none text-[#B89242]/50 dark:text-[#D9B664]/40 ${className}`}
      fill="none"
    >
      <path d="M2 2 H20 C12 2 8 6 8 14 V2" stroke="currentColor" strokeWidth="1" />
      <path d="M2 2 V20 C2 12 6 8 14 8 H2" stroke="currentColor" strokeWidth="1" />
      <path d="M2 2 L12 12" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
      <polygon points="14,11 17,14 14,17 11,14" fill="currentColor" opacity="0.75" />
    </svg>
  );
}

export function AsmaAlHusnaView({
  fontScale,
  soundEnabled,
  searchQuery,
}: AsmaAlHusnaViewProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? Number.parseInt(saved, 10) : 0;
      if (!Number.isNaN(parsed) && parsed >= 0 && parsed < ASMA_AL_HUSNA.length) {
        return parsed;
      }
    } catch {
      // Ignore storage access failures
    }
    return 0;
  });

  const [pressed, setPressed] = useState(false);
  const [copiedId, setCopiedId] = useState<string | number | null>(null);
  const rosaryTopRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(currentIndex));
    } catch {
      // Ignore storage quota issues
    }
  }, [currentIndex]);

  const currentItem = ASMA_AL_HUSNA[currentIndex] ?? ASMA_AL_HUSNA[0];
  const progressPercent = Math.round(((currentIndex + 1) / ASMA_AL_HUSNA.length) * 100);
  const isLongName = currentItem.name.length > 14;

  const handleAdvance = useCallback(() => {
    setPressed(true);
    window.setTimeout(() => setPressed(false), 120);

    setCurrentIndex((prev) => {
      const next = (prev + 1) % ASMA_AL_HUSNA.length;
      if (soundEnabled) {
        playSoftTick(next === ASMA_AL_HUSNA.length - 1 || prev === ASMA_AL_HUSNA.length - 1);
      }
      return next;
    });
  }, [soundEnabled]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + ASMA_AL_HUSNA.length) % ASMA_AL_HUSNA.length);
  }, []);

  const handleReset = useCallback(() => {
    setCurrentIndex(0);
    if (soundEnabled) {
      playSoftTick(false);
    }
  }, [soundEnabled]);

  const handleSelectName = useCallback(
    (index: number) => {
      setCurrentIndex(index);
      if (soundEnabled) {
        playSoftTick(index === ASMA_AL_HUSNA.length - 1);
      }
    },
    [soundEnabled]
  );

  const handleCopy = async (id: number, name: string, meaning: string) => {
    try {
      await navigator.clipboard.writeText(`${name} — ${meaning}`);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleAdvance();
      } else if (e.key === 'ArrowLeft') {
        handleAdvance();
      } else if (e.key === 'ArrowRight') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAdvance, handlePrev]);

  const hasSearch = searchQuery.trim().length > 0;
  const searchMatches = useMemo(() => {
    const q = normalizeArabic(searchQuery);
    if (!q) return [];
    return ASMA_AL_HUSNA.filter((item) => {
      const hay = normalizeArabic(`${item.id} ${item.name} ${item.meaning}`);
      return hay.includes(q);
    }).slice(0, 6);
  }, [searchQuery]);

  return (
    <div className="space-y-4">
      <section
        ref={rosaryTopRef}
        aria-label="أسماء الله الحسنى"
        className="relative max-w-[460px] mx-auto overflow-hidden rounded-3xl bg-gradient-to-b from-[#FFFFFF] via-[#F5F9F6] to-[#EBF2EE] dark:from-[#0E1E18] dark:via-[#0B1713] dark:to-[#08120F] border border-[#C6D7CD] dark:border-[#213B31] ring-1 ring-inset ring-[#B89242]/28 dark:ring-[#D9B664]/20 px-4 py-4 sm:px-5 sm:py-4 text-center space-y-2.5 shadow-xs"
      >
      {/* Subtle Andalusian Corner Ornaments */}
      <CornerOrnament className="top-2 right-2 -scale-x-100" />
      <CornerOrnament className="top-2 left-2" />
      <CornerOrnament className="bottom-2 right-2 -scale-x-100 -scale-y-100" />
      <CornerOrnament className="bottom-2 left-2 -scale-y-100" />

      {/* Subtle top ornamental arch accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-12 h-px bg-gradient-to-r from-transparent via-[#B89242]/55 to-transparent"
      />

      {/* Refined Ornamental Header */}
      <div className="relative z-10 flex items-center justify-center gap-2.5">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="h-px w-6 sm:w-8 bg-gradient-to-r from-[#B89242]/75 to-transparent" />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#B89242]/80" />
        </span>
        <h2 className="font-sans text-[15px] sm:text-[17px] font-bold leading-snug tracking-normal text-[#0D3B2A] dark:text-[#EDF5F0]">
          أسماء الله الحسنى
        </h2>
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="w-1.5 h-1.5 rotate-45 bg-[#B89242]/80" />
          <span className="h-px w-6 sm:w-8 bg-gradient-to-l from-[#B89242]/75 to-transparent" />
        </span>
      </div>

      {/* Compact Jewel-Like 99-Bead Rosary & Deep Emerald Medallion */}
      <div className="flex justify-center relative z-10">
        <div
          className={`relative w-[198px] h-[198px] sm:w-[212px] sm:h-[212px] select-none transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            pressed ? 'scale-[0.98]' : 'scale-100'
          }`}
        >
          <svg
            viewBox="0 0 280 280"
            className="w-full h-full block overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="asmaMedallionBg" cx="50%" cy="32%" r="72%">
                <stop offset="0%" stopColor="#14563F" />
                <stop offset="62%" stopColor="#0C3B2B" />
                <stop offset="100%" stopColor="#07261B" />
              </radialGradient>
              <radialGradient id="asmaBeadGold" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#F9E7AE" />
                <stop offset="55%" stopColor="#CFA042" />
                <stop offset="100%" stopColor="#8F6A1D" />
              </radialGradient>
            </defs>

            {/* Outer Subtle Halo Ring */}
            <circle
              cx="140"
              cy="142"
              r="129"
              fill="none"
              className="stroke-[#B89242]/22 dark:stroke-[#D9B664]/18"
              strokeWidth="0.9"
              strokeDasharray="2 5"
            />

            {/* Rosary Thread Track */}
            <circle
              cx="140"
              cy="142"
              r="122"
              fill="none"
              className="stroke-[#C9D8CE] dark:stroke-[#233E33]"
              strokeWidth="1.2"
            />

            {/* Deep Emerald Sanctuary Medallion */}
            <circle
              cx="140"
              cy="142"
              r="104"
              fill="url(#asmaMedallionBg)"
              className="stroke-[#C9A24B]/70"
              strokeWidth="1.4"
            />

            {/* Minimalist Top Gold Imam Bead (12 o'clock) */}
            <circle cx="140" cy="19.5" r="5.6" fill="url(#asmaBeadGold)" />
            <circle
              cx="140"
              cy="19.5"
              r="8"
              fill="none"
              stroke="#C9A24B"
              strokeOpacity="0.45"
              strokeWidth="0.9"
            />

            {/* 99 Interactive Beads */}
            {BEAD_POSITIONS.map((pos, idx) => {
              const isActive = idx === currentIndex;
              const isPassed = idx < currentIndex;
              return (
                <g
                  key={idx}
                  onClick={() => handleSelectName(idx)}
                  className="cursor-pointer"
                >
                  {isActive && (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={7.6}
                      className="fill-[#B89242]/30 dark:fill-[#E2BD6B]/30"
                    />
                  )}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={isActive ? 4.8 : 3.1}
                    fill={isActive || isPassed ? 'url(#asmaBeadGold)' : undefined}
                    className={
                      !isActive && !isPassed
                        ? 'fill-[#DCE6DF] stroke-[#B0C4B8] dark:fill-[#1A3128] dark:stroke-[#2D4F42]'
                        : 'stroke-[#8A6619]/50'
                    }
                    strokeWidth="0.65"
                  />
                </g>
              );
            })}
          </svg>

          {/* Tappable Inner Emerald Medallion — Sacred Name Only */}
          <button
            type="button"
            onClick={handleAdvance}
            aria-label={`${currentItem.name} — ${currentItem.meaning} (${currentItem.id} من 99). اضغط للانتقال إلى الاسم التالي`}
            className="absolute inset-[13.5%] rounded-full flex items-center justify-center px-4 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-[#E6C574]"
          >
            <span
              className={`font-dhikr ${
                isLongName ? 'text-[21px] sm:text-[23px]' : NAME_DISPLAY_CLASS[fontScale]
              } font-bold leading-snug text-[#FAF6EC] text-center`}
            >
              {currentItem.name}
            </span>
          </button>
        </div>
      </div>

      {/* Compact Meaning Line Directly Below the Circle */}
      <div className="relative z-10 max-w-[360px] mx-auto">
        <div className="relative overflow-hidden rounded-xl bg-[#0D3B2A]/[0.05] dark:bg-[#0F2A21] border border-[#C6D7CD] dark:border-[#244437] ring-1 ring-inset ring-[#C9A24B]/18 px-3 py-2 text-center">
          <p className="text-xs sm:text-[13px] font-medium leading-relaxed text-[#143327] dark:text-[#E5F0EA]">
            <span>{currentItem.meaning}</span>
            <span className="inline-block mr-2 text-[11px] font-bold tabular-nums text-[#8F6A1D] dark:text-[#E6C574]">
              {toArabicDigits(currentItem.id)} / ٩٩
            </span>
          </p>
        </div>
      </div>

      {/* Inline Search Quick-Jump (only visible when user searches) */}
      {hasSearch && (
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-1.5 pt-1">
          {searchMatches.length === 0 ? (
            <span className="text-xs text-[#64786D] dark:text-[#8DA398]">
              لا توجد نتائج مطابقة للبحث
            </span>
          ) : (
            searchMatches.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectName(m.id - 1)}
                className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-dhikr font-bold transition-colors cursor-pointer border ${
                  m.id === currentItem.id
                    ? 'bg-[#0D3B2A] text-[#FAF6EC] border-[#0D3B2A] dark:bg-[#10B981] dark:text-[#062116] dark:border-[#10B981]'
                    : 'bg-white/80 dark:bg-[#12241D] text-[#143025] dark:text-[#DCEAE3] border-[#CBDAD1] dark:border-[#243E34] hover:border-[#B89242]'
                }`}
              >
                {m.name}
              </button>
            ))
          )}
        </div>
      )}

      {/* Slim Hairline Progress */}
      <div className="max-w-[240px] mx-auto relative z-10">
        <div className="h-1 rounded-full bg-[#DCE6E0] dark:bg-[#182C24] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-l from-[#0F5132] to-[#C99B3B] dark:from-[#34D399] dark:to-[#E6C574] transition-[width] duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Compact Single-Row Tactile Controls */}
      <div className="pt-2.5 border-t border-[#D8E3DC] dark:border-[#1C3229] flex flex-wrap items-center justify-center gap-1.5 relative z-10">
        <button
          type="button"
          onClick={handlePrev}
          className="min-h-[34px] px-2.5 py-1 rounded-xl border border-[#CBDAD1] dark:border-[#243E34] bg-white/80 dark:bg-[#11221C] text-xs font-medium text-[#1F3A2F] dark:text-[#CBE0D5] hover:bg-white dark:hover:bg-[#172E26] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <ChevronRight className="w-3.5 h-3.5" />
          <span>السابق</span>
        </button>

        <button
          type="button"
          onClick={handleAdvance}
          className="min-h-[34px] px-3.5 py-1 rounded-xl bg-[#0F5132] hover:bg-[#0B3D26] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#062116] text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shadow-xs"
        >
          <span>الاسم التالي</span>
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() =>
            void handleCopy(currentItem.id, currentItem.name, currentItem.meaning)
          }
          className="min-h-[34px] px-2.5 py-1 rounded-xl border border-[#CBDAD1] dark:border-[#243E34] bg-white/80 dark:bg-[#11221C] text-xs font-medium text-[#1F3A2F] dark:text-[#CBE0D5] hover:bg-white dark:hover:bg-[#172E26] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          {copiedId === currentItem.id ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#0F5132] dark:text-[#6EE7B7]" />
              <span>تم النسخ</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>نسخ</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="min-h-[34px] px-2.5 py-1 rounded-xl border border-[#CBDAD1] dark:border-[#243E34] bg-white/80 dark:bg-[#11221C] text-xs font-medium text-[#566C60] dark:text-[#96ABA0] hover:bg-white dark:hover:bg-[#172E26] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>من البداية</span>
        </button>
      </div>
      </section>

      {/* Static Quranic Verse — Al-A'raf 180 */}
      <article className="max-w-[460px] mx-auto rounded-2xl bg-gradient-to-b from-[#FFFFFF] via-[#F6FAF7] to-[#EDF4F0] dark:from-[#0F201A] dark:via-[#0C1914] dark:to-[#091310] border border-[#C6D7CD] dark:border-[#213B31] ring-1 ring-inset ring-[#B89242]/24 dark:ring-[#D9B664]/18 px-4 sm:px-5 py-3.5 space-y-2">
        <div className="flex items-center justify-between gap-3 border-b border-[#DCE7E0] dark:border-[#1E342B] pb-2">
          <span className="text-xs sm:text-sm font-bold text-[#0D3B2A] dark:text-[#EDF5F0]">
            سورة الأعراف: ١٨٠
          </span>
          <button
            type="button"
            onClick={() =>
              void handleCopyText(
                'asma-verse',
                '﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا ۖ وَذَرُوا الَّذِينَ يُلْحِدُونَ فِي أَسْمَائِهِ ۚ سَيُجْزَوْنَ مَا كَانُوا يَعْمَلُونَ﴾ — سورة الأعراف: ١٨٠'
              )
            }
            aria-label="نسخ الآية الكريمة"
            className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#677B70] dark:text-[#889D92] hover:bg-white/80 dark:hover:bg-[#192822] transition-colors cursor-pointer shrink-0"
          >
            {copiedId === 'asma-verse' ? (
              <Check className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        </div>
        <p className="font-dhikr text-center text-[19px] sm:text-[21px] leading-[1.95] text-[#0D3B2A] dark:text-[#F2F7F4]">
          ﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا ۖ وَذَرُوا الَّذِينَ يُلْحِدُونَ فِي أَسْمَائِهِ ۚ سَيُجْزَوْنَ مَا كَانُوا يَعْمَلُونَ﴾
        </p>
        <p className="font-dhikr text-center text-[14px] leading-[1.8] text-[#4C6558] dark:text-[#9DB6A9] pt-1.5 border-t border-dashed border-[#D6E4DC] dark:border-[#1E332A]">
          دعوةٌ ربانية إلى حفظ أسماء الله الحسنى ودعائه بها في كل حاجة.
        </p>
      </article>

      {/* Static Authentic Hadith — Reward of Memorizing Asma Al-Husna */}
      <article className="max-w-[460px] mx-auto rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] px-4 sm:px-5 py-3.5 space-y-2">
        <div className="flex items-center justify-between gap-3 border-b border-[#EDF1EE] dark:border-[#1A2923] pb-2">
          <span className="text-xs sm:text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
            فضل حفظ وإحصاء أسماء الله الحسنى
          </span>
          <button
            type="button"
            onClick={() =>
              void handleCopyText(
                'asma-hadith',
                'عن أبي هريرة رضي الله عنه، أن رسول الله ﷺ قال: «إِنَّ لِلَّهِ تِسْعَةً وَتِسْعِينَ اسْمًا، مِائَةً إِلَّا وَاحِدًا، مَنْ أَحْصَاهَا دَخَلَ الْجَنَّةَ» (رواه البخاري ومسلم)'
              )
            }
            aria-label="نسخ الحديث الشريف"
            className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#677B70] dark:text-[#889D92] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors cursor-pointer shrink-0"
          >
            {copiedId === 'asma-hadith' ? (
              <Check className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        </div>
        <p className="text-xs text-[#5A6E63] dark:text-[#92A79C]">
          عن أبي هريرة رضي الله عنه، أن رسول الله ﷺ قال:
        </p>
        <p className="font-dhikr text-[19px] sm:text-[21px] leading-[1.95] text-[#14201A] dark:text-[#F1F5F2]">
          «إِنَّ لِلَّهِ تِسْعَةً وَتِسْعِينَ اسْمًا، مِائَةً إِلَّا وَاحِدًا، مَنْ أَحْصَاهَا دَخَلَ الْجَنَّةَ»
        </p>
        <p className="text-[11px] font-medium text-[#7A6331] dark:text-[#D9B86C]">
          رواه البخاري ومسلم
        </p>
      </article>
    </div>
  );
}
