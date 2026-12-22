import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { DhikrItem } from '../data/adhkar';
import { FontScale } from '../hooks/useAdhkarState';
import { formatRepetitionLabel } from '../utils/arabic';

interface FocusModeViewProps {
  items: DhikrItem[];
  getCount: (id: string) => number;
  favorites: string[];
  fontScale: FontScale;
  autoAdvance: boolean;
  onToggleAutoAdvance: () => void;
  onIncrement: (id: string, target: number) => { nextCount: number; justCompleted: boolean };
  onReset: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onExit: () => void;
}

const FOCUS_FONT_CLASS: Record<FontScale, string> = {
  sm: 'text-[18px] sm:text-[20px] leading-[1.9]',
  md: 'text-[21px] sm:text-[23px] leading-[1.95]',
  lg: 'text-[24px] sm:text-[26px] leading-[2]',
  xl: 'text-[27px] sm:text-[30px] leading-[2.05]',
};

export function FocusModeView({
  items,
  getCount,
  favorites,
  fontScale,
  autoAdvance,
  onToggleAutoAdvance,
  onIncrement,
  onReset,
  onToggleFavorite,
  onExit,
}: FocusModeViewProps) {
  // Start at first incomplete dhikr
  const [activeIndex, setActiveIndex] = useState<number>(() => {
    const firstIncomplete = items.findIndex((it) => getCount(it.id) < it.count);
    return firstIncomplete >= 0 ? firstIncomplete : 0;
  });
  const [pressed, setPressed] = useState(false);

  // Keep index in bounds when items list changes
  const safeIndex = items.length > 0 ? Math.min(activeIndex, items.length - 1) : 0;
  const item = items[safeIndex];

  useEffect(() => {
    const firstIncomplete = items.findIndex((it) => getCount(it.id) < it.count);
    setActiveIndex(firstIncomplete >= 0 ? firstIncomplete : 0);
  }, [items.length > 0 ? items[0].category : '']);

  const currentCount = item ? getCount(item.id) : 0;
  const isCompleted = item ? currentCount >= item.count : false;
  const remaining = item ? Math.max(0, item.count - currentCount) : 0;
  const isFavorite = item ? favorites.includes(item.id) : false;

  const handleCountTap = () => {
    if (!item || isCompleted) return;
    setPressed(true);
    const { justCompleted } = onIncrement(item.id, item.count);
    window.setTimeout(() => setPressed(false), 140);

    if (justCompleted && autoAdvance && safeIndex < items.length - 1) {
      window.setTimeout(() => {
        setActiveIndex((prev) => Math.min(items.length - 1, prev + 1));
      }, 420);
    }
  };

  // Keyboard navigation & Spacebar counting in Focus mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleCountTap();
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => Math.min(items.length - 1, prev + 1));
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!item) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] p-10 text-center space-y-4">
        <p className="text-base text-[#4B5E54] dark:text-[#9AB0A4]">
          لا توجد أذكار مطابقة لعرضها في وضع التركيز.
        </p>
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] px-5 py-2.5 text-sm font-medium rounded-xl bg-[#0F5132] text-white cursor-pointer"
        >
          العودة إلى القائمة
        </button>
      </div>
    );
  }

  const ratio = item.count > 0 ? Math.min(1, currentCount / item.count) : 0;
  const ringR = 38;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC - ratio * ringC;

  return (
    <section
      aria-label="وضع التركيز"
      className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#DDE4DF] dark:border-[#1F2F28] overflow-hidden"
    >
      {/* Top Focus Progress & Controls */}
      <div className="px-4 sm:px-5 py-3 border-b border-[#EDF1EE] dark:border-[#1A2923] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm text-[#54685D] dark:text-[#96ABA0]">
          <span className="font-semibold text-[#14201A] dark:text-[#EDF2EE] tabular-nums">
            الذكر {safeIndex + 1} من {items.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>{item.title}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleAutoAdvance}
            aria-pressed={autoAdvance}
            className={`min-h-[40px] px-3.5 py-1.5 text-xs font-medium rounded-xl border transition-colors duration-150 cursor-pointer whitespace-nowrap ${
              autoAdvance
                ? 'bg-[#0F5132]/10 dark:bg-[#34D399]/15 border-[#0F5132]/30 dark:border-[#34D399]/30 text-[#0F5132] dark:text-[#6EE7B7]'
                : 'border-[#DCE3DE] dark:border-[#24372F] text-[#5B6F64] dark:text-[#96ABA0]'
            }`}
          >
            {autoAdvance ? 'الانتقال التلقائي: مفعل' : 'الانتقال التلقائي: متوقف'}
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(item.id)}
            aria-label={isFavorite ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
            className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
              isFavorite
                ? 'text-[#9A742B] dark:text-[#E2BD6B] bg-[#9A742B]/10'
                : 'text-[#677B70] dark:text-[#889D92] hover:bg-[#F2F5F3] dark:hover:bg-[#192822]'
            }`}
          >
            <Bookmark className="w-[18px] h-[18px]" fill={isFavorite ? 'currentColor' : 'none'} />
          </button>

          {currentCount > 0 && (
            <button
              type="button"
              onClick={() => onReset(item.id)}
              aria-label="إعادة عداد هذا الذكر"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#677B70] dark:text-[#889D92] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-[17px] h-[17px]" />
            </button>
          )}
        </div>
      </div>

      {/* Subtle hairline progress track */}
      <div className="h-1 bg-[#ECF1EE] dark:bg-[#192822] w-full">
        <div
          className="h-full bg-[#0F5132] dark:bg-[#34D399] transition-[width] duration-300"
          style={{ width: `${((safeIndex + 1) / items.length) * 100}%` }}
        />
      </div>

      {/* Center serene recitation canvas */}
      <div className="px-5 sm:px-8 py-6 sm:py-7 text-center space-y-4">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#5E7267] dark:text-[#8EA398]">
          <span>{formatRepetitionLabel(item.count)}</span>
          <span aria-hidden="true">·</span>
          <span>{item.source}</span>
        </div>

        {item.prefix && (
          <p className="font-dhikr text-[15px] sm:text-base text-[#7A6331] dark:text-[#D9B86C]">
            {item.prefix}
          </p>
        )}

        <p
          className={`font-dhikr max-w-2xl mx-auto ${FOCUS_FONT_CLASS[fontScale]} text-[#14201A] dark:text-[#F1F5F2]`}
        >
          {item.text}
        </p>

        {item.virtue && (
          <div className="max-w-xl mx-auto pt-2 border-t border-dashed border-[#DFEAE3] dark:border-[#1E332A]">
            <p className="font-dhikr text-[14px] sm:text-[15.5px] leading-[1.8] text-[#4C6558] dark:text-[#9DB6A9]">
              <span className="font-bold text-[#9A742B] dark:text-[#E2BD6B] ml-1">
                الفضل:
              </span>
              {item.virtue}
            </p>
          </div>
        )}

        {/* Primary tactile circular tap button */}
        <div className="pt-2 flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={handleCountTap}
            disabled={isCompleted}
            aria-label={
              isCompleted
                ? 'تم إكمال الذكر'
                : `اضغط للعد، المتبقي ${remaining} من ${item.count}`
            }
            className={`relative w-24 h-24 rounded-full flex flex-col items-center justify-center transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5132] ${
              pressed ? 'scale-95' : 'scale-100'
            } ${
              isCompleted
                ? 'bg-[#E9F5EE] dark:bg-[#132E23] cursor-default'
                : 'bg-[#0F5132] hover:bg-[#0B3D26] dark:bg-[#10B981] dark:hover:bg-[#059669] cursor-pointer shadow-md shadow-[#0F5132]/15'
            }`}
          >
            <svg className="absolute inset-0 w-24 h-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
              <circle
                cx="48"
                cy="48"
                r={ringR}
                fill="none"
                stroke={isCompleted ? 'rgba(15,81,50,0.18)' : 'rgba(255,255,255,0.22)'}
                strokeWidth="4.5"
              />
              <circle
                cx="48"
                cy="48"
                r={ringR}
                fill="none"
                stroke={isCompleted ? '#0F5132' : '#FFFFFF'}
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={ringC}
                strokeDashoffset={ringOffset}
                className="dark:stroke-[#062116]"
                style={{ transition: 'stroke-dashoffset 180ms ease-out' }}
              />
            </svg>

            {isCompleted ? (
              <Check className="w-9 h-9 text-[#0F5132] dark:text-[#6EE7B7]" />
            ) : (
              <>
                <span className="text-3xl font-bold tabular-nums text-white dark:text-[#062116]">
                  {remaining}
                </span>
                <span className="text-[11px] font-medium text-white/80 dark:text-[#062116]/80 tabular-nums">
                  {currentCount} / {item.count}
                </span>
              </>
            )}
          </button>

          <p className="text-xs text-[#6B7E73] dark:text-[#889D92]">
            {isCompleted
              ? 'أتممت هذا الذكر — انتقل إلى الذكر التالي'
              : 'اضغط على الدائرة أو مفتاح المسافة (Space) للعد'}
          </p>
        </div>
      </div>

      {/* Bottom Next / Previous ergonomic navigation bar */}
      <div className="px-4 sm:px-5 py-3 border-t border-[#EDF1EE] dark:border-[#1A2923] flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
          disabled={safeIndex === 0}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE3DE] dark:border-[#24372F] text-sm font-medium text-[#14201A] dark:text-[#EDF2EE] disabled:opacity-40 hover:bg-[#F3F6F4] dark:hover:bg-[#192822] transition-colors flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
        >
          <ChevronRight className="w-4 h-4" />
          <span>الذكر السابق</span>
        </button>

        <span className="text-xs text-[#677B70] dark:text-[#8CA196] tabular-nums">
          {safeIndex + 1} / {items.length}
        </span>

        <button
          type="button"
          onClick={() => setActiveIndex((prev) => Math.min(items.length - 1, prev + 1))}
          disabled={safeIndex >= items.length - 1}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#14201A] dark:bg-[#EDF2EE] text-white dark:text-[#0E1915] text-sm font-medium disabled:opacity-40 hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
        >
          <span>الذكر التالي</span>
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}
