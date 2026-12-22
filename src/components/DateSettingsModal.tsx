import { useEffect } from 'react';
import { CalendarDays, RotateCcw, X } from 'lucide-react';
import { DateDisplayMode } from '../hooks/useAdhkarState';
import { getArabicDates, getTodayKey } from '../utils/arabic';

interface DateSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  hijriOffset: number;
  customDate: string; // '' for automatic device date, or 'YYYY-MM-DD'
  dateDisplayMode: DateDisplayMode;
  onChangeHijriOffset: (offset: number) => void;
  onChangeCustomDate: (dateStr: string) => void;
  onChangeDisplayMode: (mode: DateDisplayMode) => void;
  onResetAuto: () => void;
}

const HIJRI_OFFSETS = [
  { value: -2, label: '-٢ يوم' },
  { value: -1, label: '-١ يوم' },
  { value: 0, label: 'تلقائي (٠)' },
  { value: 1, label: '+١ يوم' },
  { value: 2, label: '+٢ يوم' },
];

const DISPLAY_MODES: { value: DateDisplayMode; label: string }[] = [
  { value: 'both', label: 'هجري وميلادي' },
  { value: 'hijri', label: 'هجري فقط' },
  { value: 'gregorian', label: 'ميلادي فقط' },
];

export function DateSettingsModal({
  isOpen,
  onClose,
  hijriOffset,
  customDate,
  dateDisplayMode,
  onChangeHijriOffset,
  onChangeCustomDate,
  onChangeDisplayMode,
  onResetAuto,
}: DateSettingsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const previewDate = customDate ? new Date(`${customDate}T12:00:00`) : new Date();
  const preview = getArabicDates(previewDate, hijriOffset);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="date-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121D19] border border-[#DCE4DF] dark:border-[#1F3129] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#CFD8D2] dark:bg-[#273A32]" />
        </div>

        {/* Header */}
        <div className="px-6 py-5 border-b border-[#EDF1EE] dark:border-[#1A2923] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EFF6F2] dark:bg-[#132920] flex items-center justify-center text-[#0F5132] dark:text-[#6EE7B7] shrink-0">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="date-modal-title"
                className="text-lg font-bold text-[#14201A] dark:text-[#EDF2EE]"
              >
                ضبط وتعديل التاريخ
              </h2>
              <p className="text-xs text-[#5E7267] dark:text-[#8EA398]">
                مواءمة التاريخ الهجري حسب رؤية الهلال أو تعديل التاريخ يدوياً
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة تعديل التاريخ"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5E7267] dark:text-[#8EA398] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Live Preview */}
          <div className="rounded-2xl bg-[#F5F8F6] dark:bg-[#0D1713] border border-[#E2E8E4] dark:border-[#1E2E27] p-4 space-y-1.5 text-center">
            <div className="text-xs text-[#5E7267] dark:text-[#8EA398]">
              المعاينة الحالية في الواجهة
            </div>
            <div className="text-base font-bold text-[#0F5132] dark:text-[#6EE7B7]">
              {dateDisplayMode !== 'gregorian' && preview.hijri}
              {dateDisplayMode === 'both' && preview.hijri && ' · '}
              {dateDisplayMode !== 'hijri' && preview.gregorian}
            </div>
          </div>

          {/* Hijri Lunar Offset Adjustment */}
          <div className="space-y-2.5">
            <div className="text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
              تعديل التاريخ الهجري (رؤية الهلال)
            </div>
            <p className="text-xs text-[#5E7267] dark:text-[#8EA398]">
              قدّم أو أخّر اليوم الهجري بمقدار يوم أو يومين ليوافق تقويم بلدك.
            </p>
            <div className="grid grid-cols-5 gap-1.5 pt-1">
              {HIJRI_OFFSETS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeHijriOffset(opt.value)}
                  className={`min-h-[40px] px-2 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    hijriOffset === opt.value
                      ? 'bg-[#0F5132] dark:bg-[#10B981] text-white dark:text-[#062116] font-semibold'
                      : 'bg-[#F2F5F3] dark:bg-[#0D1713] text-[#4B5E54] dark:text-[#9AB0A4] hover:text-[#14201A] dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Display Mode */}
          <div className="space-y-2.5 pt-4 border-t border-[#EDF1EE] dark:border-[#1A2923]">
            <div className="text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
              طريقة عرض التاريخ
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DISPLAY_MODES.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => onChangeDisplayMode(m.value)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    dateDisplayMode === m.value
                      ? 'bg-[#0F5132] dark:bg-[#10B981] text-white dark:text-[#062116] font-semibold'
                      : 'bg-[#F2F5F3] dark:bg-[#0D1713] text-[#4B5E54] dark:text-[#9AB0A4] hover:text-[#14201A] dark:hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Manual Date Picker Override */}
          <div className="space-y-2.5 pt-4 border-t border-[#EDF1EE] dark:border-[#1A2923]">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="manual-date-input"
                className="text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]"
              >
                تحديد تاريخ مخصص (اختياري)
              </label>
              <span className="text-xs text-[#64786D] dark:text-[#8BA095]">
                {customDate ? 'تاريخ يدوي' : 'تلقائي حسب الجهاز'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="manual-date-input"
                type="date"
                value={customDate || getTodayKey()}
                onChange={(e) => onChangeCustomDate(e.target.value)}
                className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#F5F8F6] dark:bg-[#0D1713] border border-[#DCE3DE] dark:border-[#24372F] text-sm font-medium tabular-nums text-[#14201A] dark:text-[#EDF2EE] focus:outline-2 focus:outline-[#0F5132]"
              />
              {(customDate || hijriOffset !== 0) && (
                <button
                  type="button"
                  onClick={onResetAuto}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#DCE3DE] dark:border-[#24372F] text-xs font-medium text-[#4B5E54] dark:text-[#9AB0A4] hover:bg-[#F3F6F4] dark:hover:bg-[#192822] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>تلقائي</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#EDF1EE] dark:border-[#1A2923] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 py-2 rounded-xl bg-[#0F5132] hover:bg-[#0B3D26] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#062116] text-sm font-semibold cursor-pointer transition-colors"
          >
            حفظ وإغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
