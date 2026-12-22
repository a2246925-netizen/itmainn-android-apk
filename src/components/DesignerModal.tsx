import { useEffect, useState } from 'react';
import { Check, Copy, Heart, X } from 'lucide-react';

interface DesignerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEDICATION_LINE_1 =
  'اللهم اجعل هذا العمل صدقة جارية، ونوراً متصلاً، وأجراً لا ينقطع عن أرواح أمواتنا وأموات المسلمين.';

const DEDICATION_LINE_2 =
  'نسأل الله أن ينفع بهذا التطبيق كل من استخدمه، وأن يجعله حِرزاً لنا ولكم في الدنيا والآخرة. نسألكم الدعاء لهم بالرحمة والمغفرة.';

export function DesignerModal({ isOpen, onClose }: DesignerModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${DEDICATION_LINE_1}\n${DEDICATION_LINE_2}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="designer-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121D19] border border-[#DCE4DF] dark:border-[#1F3129] shadow-xl overflow-hidden"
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
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="designer-modal-title"
                className="text-lg font-bold text-[#14201A] dark:text-[#EDF2EE]"
              >
                مصمم التطبيق
              </h2>
              <p className="text-xs text-[#5E7267] dark:text-[#8EA398]">
                إهداء ودعاء · صدقة جارية
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5E7267] dark:text-[#8EA398] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dedication Content */}
        <div className="px-6 sm:px-8 py-8 text-center space-y-5">
          <p className="font-dhikr text-[24px] sm:text-[26px] leading-[2.15] text-[#14201A] dark:text-[#F1F5F2]">
            {DEDICATION_LINE_1}
          </p>

          <div
            aria-hidden="true"
            className="w-16 h-px bg-[#D7E0DA] dark:bg-[#23372F] mx-auto"
          />

          <p className="font-dhikr text-[21px] sm:text-[23px] leading-[2.1] text-[#354E41] dark:text-[#BDD2C7]">
            {DEDICATION_LINE_2}
          </p>

          <p className="pt-2 text-sm sm:text-base font-semibold text-[#7A6331] dark:text-[#E2BD6B]">
            المصمم عيسى العلي
          </p>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-[#EDF1EE] dark:border-[#1A2923] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[#DCE3DE] dark:border-[#24372F] text-xs font-medium text-[#4B5E54] dark:text-[#9AB0A4] hover:bg-[#F3F6F4] dark:hover:bg-[#192822] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
                <span>تم نسخ الدعاء</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>نسخ الدعاء</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-6 py-2 rounded-xl bg-[#0F5132] hover:bg-[#0B3D26] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#062116] text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap"
          >
            آمين · إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
