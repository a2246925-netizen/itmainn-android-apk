import { useState } from 'react';
import { Bookmark, Check, Copy, RotateCcw } from 'lucide-react';
import { DhikrItem } from '../data/adhkar';
import { FontScale } from '../hooks/useAdhkarState';
import { formatRepetitionLabel } from '../utils/arabic';

interface DhikrCardProps {
  item: DhikrItem;
  index: number;
  currentCount: number;
  isFavorite: boolean;
  fontScale: FontScale;
  onIncrement: () => void;
  onReset: () => void;
  onToggleFavorite: () => void;
}

const FONT_SIZE_CLASS: Record<FontScale, string> = {
  sm: 'text-[17px] leading-[1.9]',
  md: 'text-[19px] leading-[1.95]',
  lg: 'text-[22px] leading-[2]',
  xl: 'text-[25px] leading-[2.05]',
};

export function DhikrCard({
  item,
  index,
  currentCount,
  isFavorite,
  fontScale,
  onIncrement,
  onReset,
  onToggleFavorite,
}: DhikrCardProps) {
  const [copied, setCopied] = useState(false);
  const [pressed, setPressed] = useState(false);

  const isCompleted = currentCount >= item.count;
  const remaining = Math.max(0, item.count - currentCount);
  const ratio = item.count > 0 ? Math.min(1, currentCount / item.count) : 0;

  const ringR = 16;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC - ratio * ringC;

  const handleTap = () => {
    if (isCompleted) return;
    setPressed(true);
    onIncrement();
    window.setTimeout(() => setPressed(false), 140);
  };

  const handleCopy = async () => {
    const fullText = [
      item.prefix ? `${item.prefix}\n` : '',
      item.text,
      `\n— ${item.source}`,
    ].join('');
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard might be unavailable in restricted frames
    }
  };

  return (
    <article
      className={`rounded-2xl border transition-colors duration-200 ${
        isCompleted
          ? 'bg-[#EFF6F2] dark:bg-[#10211B] border-[#C6DFD2] dark:border-[#1E3B2F]'
          : 'bg-white dark:bg-[#121D19] border-[#E1E7E3] dark:border-[#1F2F28]'
      }`}
    >
      {/* Top quiet header row: editorial index, title, and quiet unboxed metadata */}
      <div className="px-4 sm:px-5 pt-3 pb-2 flex items-start justify-between gap-3 border-b border-[#EDF1EE] dark:border-[#1A2923]">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold tabular-nums text-[#7C8F84] dark:text-[#7E9689]">
              {String(index + 1).padStart(2, '0')}.
            </span>
            <h2 className="text-sm sm:text-[15px] font-semibold text-[#14201A] dark:text-[#EDF2EE]">
              {item.title}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#5E7267] dark:text-[#8EA398]">
            <span>{formatRepetitionLabel(item.count)}</span>
            <span aria-hidden="true">·</span>
            <span>{item.source}</span>
            {isCompleted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#0F5132] dark:text-[#6EE7B7]">
                  مكتمل
                </span>
              </>
            )}
          </div>
        </div>

        {/* Utility actions: bookmark, copy, reset */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={isFavorite ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
            aria-pressed={isFavorite}
            className={`min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F5132] ${
              isFavorite
                ? 'text-[#9A742B] dark:text-[#E2BD6B] bg-[#9A742B]/10 dark:bg-[#E2BD6B]/10'
                : 'text-[#677B70] dark:text-[#889D92] hover:bg-[#F2F5F3] dark:hover:bg-[#192822]'
            }`}
          >
            <Bookmark className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            aria-label="نسخ الذكر"
            className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#677B70] dark:text-[#889D92] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F5132]"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>

          {currentCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              aria-label="إعادة عداد هذا الذكر"
              className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#677B70] dark:text-[#889D92] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F5132]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main interactive recitation & tap-to-count surface */}
      <button
        type="button"
        onClick={handleTap}
        disabled={isCompleted}
        aria-label={
          isCompleted
            ? `اكتمل ذكر ${item.title}`
            : `اضغط للتسبيح، المتبقي ${remaining} من ${item.count}`
        }
        className={`w-full text-right px-4 sm:px-5 py-3.5 transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] touch-manipulation focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0F5132] ${
          pressed ? 'scale-[0.992]' : 'scale-100'
        } ${isCompleted ? 'cursor-default' : 'cursor-pointer'}`}
      >
        {item.prefix && (
          <p className="font-dhikr text-sm sm:text-[15px] text-[#7A6331] dark:text-[#D9B86C] mb-1">
            {item.prefix}
          </p>
        )}

        <p
          className={`font-dhikr ${FONT_SIZE_CLASS[fontScale]} ${
            isCompleted
              ? 'text-[#314A3D] dark:text-[#B5CFC1]'
              : 'text-[#14201A] dark:text-[#F1F5F2]'
          }`}
        >
          {item.text}
        </p>

        {/* Virtue hadith directly below the dhikr in a graceful calligraphic line */}
        {item.virtue && (
          <div className="mt-2.5 pt-2 border-t border-dashed border-[#DFEAE3] dark:border-[#1E332A]">
            <p className="font-dhikr text-[14px] sm:text-[15px] leading-[1.8] text-[#4C6558] dark:text-[#9DB6A9]">
              <span className="font-bold text-[#9A742B] dark:text-[#E2BD6B] ml-1">
                الفضل:
              </span>
              {item.virtue}
            </p>
          </div>
        )}

        {/* Bottom tactile counter row inside tap area */}
        <div className="mt-3 pt-2.5 border-t border-[#EDF1EE] dark:border-[#1A2923] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {/* Circular SVG progress indicator */}
            <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
              <svg className="w-9 h-9 -rotate-90" viewBox="0 0 40 40" aria-hidden="true">
                <circle
                  cx="20"
                  cy="20"
                  r={ringR}
                  fill="none"
                  className="stroke-[#E3EAE5] dark:stroke-[#21352C]"
                  strokeWidth="3"
                />
                <circle
                  cx="20"
                  cy="20"
                  r={ringR}
                  fill="none"
                  className={
                    isCompleted
                      ? 'stroke-[#0F5132] dark:stroke-[#34D399]'
                      : 'stroke-[#0F5132] dark:stroke-[#6EE7B7]'
                  }
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringOffset}
                  style={{ transition: 'stroke-dashoffset 180ms ease-out' }}
                />
              </svg>
              {isCompleted ? (
                <Check className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7] absolute" />
              ) : (
                <span className="absolute text-xs font-bold tabular-nums text-[#0F5132] dark:text-[#6EE7B7]">
                  {remaining}
                </span>
              )}
            </div>

            <div className="text-right">
              <div className="text-xs font-semibold text-[#14201A] dark:text-[#EDF2EE] tabular-nums">
                {isCompleted
                  ? 'تم الذكر بحمد الله'
                  : `المتبقي ${remaining} من ${item.count}`}
              </div>
              <div className="text-[11px] text-[#64786D] dark:text-[#8BA095]">
                {isCompleted
                  ? 'يمكنك إعادته من زر التحديث'
                  : 'اضغط في أي مكان بالبطاقة للعد'}
              </div>
            </div>
          </div>

          <span className="text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 text-[#0F5132] dark:text-[#6EE7B7]">
            {currentCount} / {item.count}
          </span>
        </div>
      </button>
    </article>
  );
}
