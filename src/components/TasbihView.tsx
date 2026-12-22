import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { TASBIH_PHRASES } from '../data/adhkar';

interface TasbihViewProps {
  phraseId: string;
  count: number;
  target: number;
  rounds: number;
  todayTotal: number;
  onIncrement: () => void;
  onReset: () => void;
  onSelectPhrase: (id: string) => void;
  onSelectTarget: (target: number) => void;
}

const TARGET_OPTIONS = [
  { value: 33, label: '٣٣' },
  { value: 99, label: '٩٩' },
  { value: 100, label: '١٠٠' },
  { value: 0, label: 'مفتوح' },
];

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

export function TasbihView({
  phraseId,
  count,
  target,
  rounds,
  todayTotal,
  onIncrement,
  onReset,
  onSelectPhrase,
  onSelectTarget,
}: TasbihViewProps) {
  const [pressed, setPressed] = useState(false);

  const activeIdx = Math.max(
    0,
    TASBIH_PHRASES.findIndex((p) => p.id === phraseId)
  );
  const activePhrase = TASBIH_PHRASES[activeIdx] ?? TASBIH_PHRASES[0];

  const stepPhrase = useCallback(
    (delta: number) => {
      const nextIdx =
        (activeIdx + delta + TASBIH_PHRASES.length) % TASBIH_PHRASES.length;
      onSelectPhrase(TASBIH_PHRASES[nextIdx].id);
    },
    [activeIdx, onSelectPhrase]
  );

  const handleTap = useCallback(() => {
    setPressed(true);
    onIncrement();
    window.setTimeout(() => setPressed(false), 120);
  }, [onIncrement]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTap]);

  const ratio = target > 0 ? Math.min(1, count / target) : (count % 33) / 33;
  const ringR = 112;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC - ratio * ringC;

  return (
    <section
      aria-label="المسبحة الإلكترونية"
      className="relative max-w-[460px] mx-auto overflow-hidden rounded-3xl bg-gradient-to-b from-[#FFFFFF] via-[#F5F9F6] to-[#EBF2EE] dark:from-[#0E1E18] dark:via-[#0B1713] dark:to-[#08120F] border border-[#C6D7CD] dark:border-[#213B31] ring-1 ring-inset ring-[#B89242]/28 dark:ring-[#D9B664]/20 px-4 py-4 sm:px-5 sm:py-4 text-center space-y-3 shadow-xs"
    >
      {/* Subtle Andalusian Corner Ornaments */}
      <CornerOrnament className="top-2 right-2 -scale-x-100" />
      <CornerOrnament className="top-2 left-2" />
      <CornerOrnament className="bottom-2 right-2 -scale-x-100 -scale-y-100" />
      <CornerOrnament className="bottom-2 left-2 -scale-y-100" />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-12 h-px bg-gradient-to-r from-transparent via-[#B89242]/55 to-transparent"
      />

      {/* Compact Single-Row Dhikr Picker (prev / dropdown / next) */}
      <div className="relative z-10 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => stepPhrase(-1)}
          aria-label="الذكر السابق"
          title="الذكر السابق"
          className="min-h-[40px] w-9 shrink-0 flex items-center justify-center rounded-xl border border-[#C6D7CD] dark:border-[#244437] bg-white/80 dark:bg-[#10201A] text-[#0D3B2A] dark:text-[#CBE0D6] hover:border-[#B89242]/60 transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div className="relative flex-1 min-w-0">
          <select
            value={activePhrase.id}
            onChange={(e) => onSelectPhrase(e.target.value)}
            aria-label="اختيار ذكر التسبيح"
            className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-[#0D3B2A]/25 dark:border-[#10B981]/35 bg-[#0D3B2A]/[0.05] dark:bg-[#0F2A21] font-dhikr text-[16px] sm:text-[17px] font-bold text-[#0D3B2A] dark:text-[#F2F7F4] text-center focus:outline-2 focus:outline-[#0F5132] dark:focus:outline-[#34D399] cursor-pointer truncate"
          >
            {TASBIH_PHRASES.map((phrase) => (
              <option
                key={phrase.id}
                value={phrase.id}
                className="bg-white dark:bg-[#0F201A] text-[#0D3B2A] dark:text-[#F2F7F4] font-sans text-sm"
              >
                {phrase.text}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => stepPhrase(1)}
          aria-label="الذكر التالي"
          title="الذكر التالي"
          className="min-h-[40px] w-9 shrink-0 flex items-center justify-center rounded-xl border border-[#C6D7CD] dark:border-[#244437] bg-white/80 dark:bg-[#10201A] text-[#0D3B2A] dark:text-[#CBE0D6] hover:border-[#B89242]/60 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Jewel-Like Deep Emerald Tap Medallion with Gold Progress Track */}
      <div className="flex justify-center relative z-10">
        <button
          type="button"
          onClick={handleTap}
          aria-label={`تسبيح ${activePhrase.text}، العدد الحالي ${count}`}
          className={`relative w-[198px] h-[198px] sm:w-[212px] sm:h-[212px] rounded-full flex items-center justify-center transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer select-none touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5132] ${
            pressed ? 'scale-[0.96]' : 'scale-100'
          }`}
        >
          <svg
            viewBox="0 0 260 260"
            className="w-full h-full block overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="tasbihMedallionBg" cx="50%" cy="30%" r="72%">
                <stop offset="0%" stopColor="#14563F" />
                <stop offset="62%" stopColor="#0C3B2B" />
                <stop offset="100%" stopColor="#07261B" />
              </radialGradient>
              <linearGradient id="tasbihGoldArc" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F9E7AE" />
                <stop offset="55%" stopColor="#CFA042" />
                <stop offset="100%" stopColor="#9E7622" />
              </linearGradient>
            </defs>

            {/* Outer Subtle Dashed Halo */}
            <circle
              cx="130"
              cy="130"
              r="122"
              fill="none"
              className="stroke-[#B89242]/24 dark:stroke-[#D9B664]/20"
              strokeWidth="0.9"
              strokeDasharray="2 5"
            />

            {/* Progress Track */}
            <circle
              cx="130"
              cy="130"
              r={ringR}
              fill="none"
              className="stroke-[#CEDCD3] dark:stroke-[#213A30]"
              strokeWidth="5.5"
            />

            {/* Gold Progress Arc */}
            <g transform="rotate(-90 130 130)">
              <circle
                cx="130"
                cy="130"
                r={ringR}
                fill="none"
                stroke="url(#tasbihGoldArc)"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeDasharray={ringC}
                strokeDashoffset={ringOffset}
                style={{ transition: 'stroke-dashoffset 160ms ease-out' }}
              />
            </g>

            {/* Clean Deep Emerald Medallion Surface */}
            <circle
              cx="130"
              cy="130"
              r="98"
              fill="url(#tasbihMedallionBg)"
              stroke="#C9A24B"
              strokeOpacity="0.65"
              strokeWidth="1.25"
            />
          </svg>

          <span className="absolute inset-0 flex flex-col items-center justify-center px-6">
            <span className="text-[48px] sm:text-[54px] font-bold leading-none tabular-nums text-[#FAF6EC]">
              {count}
            </span>
            <span className="mt-2 text-xs font-semibold tabular-nums text-[#E9C97B]">
              {target > 0 ? `من ${target}` : 'عدّ مفتوح'}
            </span>
          </span>
        </button>
      </div>

      {/* Concise Virtue Line Below the Circle */}
      <p className="relative z-10 font-dhikr text-[13px] sm:text-sm leading-relaxed text-[#486255] dark:text-[#A4BDB1] px-2">
        <span className="font-bold text-[#9A742B] dark:text-[#E2BD6B] ml-1">
          الفضل:
        </span>
        {activePhrase.virtue}
      </p>

      {/* Compact Combined Footer: Target + Stats + Reset */}
      <div className="relative z-10 pt-2.5 border-t border-[#D8E3DC] dark:border-[#1C3229] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#E7EFEA] dark:bg-[#0D1A15] border border-[#D4E0D8] dark:border-[#1F332B]">
          {TARGET_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onSelectTarget(opt.value)}
              className={`min-h-[28px] px-2.5 py-0.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                target === opt.value
                  ? 'bg-white dark:bg-[#193026] text-[#0F5132] dark:text-[#6EE7B7] shadow-2xs'
                  : 'text-[#546A5E] dark:text-[#8EA398] hover:text-[#14201A] dark:hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[#4E6458] dark:text-[#96ABA0] tabular-nums">
          <span>
            الجولات:{' '}
            <strong className="text-[#0D3B2A] dark:text-[#EDF5F0]">{rounds}</strong>
          </span>
          <span aria-hidden="true" className="text-[#B89242]/60">·</span>
          <span>
            المجموع:{' '}
            <strong className="text-[#0D3B2A] dark:text-[#EDF5F0]">{todayTotal}</strong>
          </span>
          <button
            type="button"
            onClick={onReset}
            aria-label="تصفير العداد"
            title="تصفير العداد"
            className="min-h-[34px] min-w-[84px] px-4 py-1.5 rounded-xl border border-[#C9A24B]/70 bg-gradient-to-b from-[#14563F] via-[#0C3B2B] to-[#07261B] hover:from-[#18664B] hover:via-[#0F4734] hover:to-[#092F22] text-xs font-semibold text-[#FAF6EC] shadow-xs transition-all active:scale-[0.97] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#E9C97B]" />
            <span>تصفير</span>
          </button>
        </div>
      </div>
    </section>
  );
}
