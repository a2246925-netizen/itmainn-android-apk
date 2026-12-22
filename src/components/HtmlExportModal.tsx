import { useEffect, useRef, useState } from 'react';
import { Check, Code2, Copy, Download, X } from 'lucide-react';

interface HtmlExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ExportVariant = 'lite' | 'hd';

export function HtmlExportModal({ isOpen, onClose }: HtmlExportModalProps) {
  const [variant, setVariant] = useState<ExportVariant>('lite');
  const [cache, setCache] = useState<Partial<Record<ExportVariant, string>>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const htmlCode = cache[variant] ?? '';

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || cache[variant]) return;
    let cancelled = false;
    setLoading(true);
    setError(false);
    const url = variant === 'lite' ? '/itmainn-lite.html' : '/itmainn-app.html';
    fetch(url, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load HTML');
        return res.text();
      })
      .then((text) => {
        if (!cancelled) {
          setCache((prev) => ({ ...prev, [variant]: text }));
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(true);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, variant, cache]);

  if (!isOpen) return null;

  const sizeKb = htmlCode ? Math.round(new Blob([htmlCode]).size / 1024) : 0;

  const handleSelectAll = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.select();
    el.setSelectionRange(0, el.value.length);
  };

  const handleCopy = async () => {
    if (!htmlCode) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(htmlCode);
      } else {
        handleSelectAll();
        document.execCommand('copy');
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      handleSelectAll();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2600);
      } catch {
        // Text is already selected so user can press Copy manually
      }
    }
  };

  const handleDownload = () => {
    if (!htmlCode) return;
    const blob = new Blob([htmlCode], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = variant === 'lite' ? 'itmainn-lite.html' : 'itmainn.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2600);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="html-export-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121D19] border border-[#DCE4DF] dark:border-[#1F3129] shadow-xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#CFD8D2] dark:bg-[#273A32]" />
        </div>

        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#EDF1EE] dark:border-[#1A2923] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EFF6F2] dark:bg-[#132920] flex items-center justify-center text-[#0F5132] dark:text-[#6EE7B7] shrink-0">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="html-export-title"
                className="text-base sm:text-lg font-bold text-[#14201A] dark:text-[#EDF2EE]"
              >
                كود HTML الكامل مع جميع الصور
              </h2>
              <p className="text-xs text-[#5E7267] dark:text-[#8EA398]">
                {sizeKb > 0
                  ? `الحجم الحالي: ${sizeKb} كيلوبايت · يحتوي على الصور الخمس والأيقونة مدمجة بالكامل`
                  : 'يحتوي على جميع الخلفيات الخمس والأيقونة مدمجة للعمل دون إنترنت'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5E7267] dark:text-[#8EA398] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Variant Switcher: Compressed AppCreator24 vs HD */}
        <div className="px-5 sm:px-6 pt-3.5 pb-2 bg-[#F6F9F7] dark:bg-[#0E1814] flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setVariant('lite');
              setCopied(false);
              setDownloaded(false);
            }}
            className={`flex-1 min-w-[180px] min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              variant === 'lite'
                ? 'bg-[#0F5132] dark:bg-[#10B981] text-white dark:text-[#062116] border-[#0F5132] dark:border-[#10B981]'
                : 'bg-white dark:bg-[#132920] text-[#2A3D33] dark:text-[#C9D8D0] border-[#DCE3DE] dark:border-[#234335]'
            }`}
          >
            نسخة مضغوطة لـ AppCreator24 (خفيفة ~174 KB)
          </button>
          <button
            type="button"
            onClick={() => {
              setVariant('hd');
              setCopied(false);
              setDownloaded(false);
            }}
            className={`flex-1 min-w-[180px] min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              variant === 'hd'
                ? 'bg-[#0F5132] dark:bg-[#10B981] text-white dark:text-[#062116] border-[#0F5132] dark:border-[#10B981]'
                : 'bg-white dark:bg-[#132920] text-[#2A3D33] dark:text-[#C9D8D0] border-[#DCE3DE] dark:border-[#234335]'
            }`}
          >
            نسخة عالية الجودة (~449 KB)
          </button>
        </div>

        {/* Primary Action Buttons */}
        <div className="px-5 sm:px-6 py-3 bg-[#F6F9F7] dark:bg-[#0E1814] border-b border-[#EDF1EE] dark:border-[#1A2923] flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleCopy()}
            disabled={!htmlCode || loading}
            className="flex-1 min-w-[160px] min-h-[44px] px-4 py-2 rounded-xl bg-[#0F5132] hover:bg-[#0B3D26] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#062116] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>تم نسخ الكود بالكامل ✓</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>نسخ الكود المضغوط بالكامل</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!htmlCode || loading}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#C5DDD0] dark:border-[#234335] bg-white dark:bg-[#132920] text-[#0F5132] dark:text-[#6EE7B7] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {downloaded ? (
              <>
                <Check className="w-4 h-4" />
                <span>تم الحفظ</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>حفظ الملف</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSelectAll}
            disabled={!htmlCode || loading}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#DCE3DE] dark:border-[#24372F] text-xs font-semibold text-[#4B5E54] dark:text-[#9AB0A4] hover:bg-white dark:hover:bg-[#192822] cursor-pointer disabled:opacity-50"
          >
            تحديد الكل
          </button>
        </div>

        {/* Code Box */}
        <div className="p-5 sm:p-6 flex-1 overflow-hidden flex flex-col gap-2">
          {loading ? (
            <div className="py-12 text-center text-sm text-[#5E7267] dark:text-[#8EA398]">
              جارٍ تجهيز كود HTML بالصور...
            </div>
          ) : error ? (
            <div className="py-12 text-center text-sm text-[#9F2D2D] dark:text-[#F87171]">
              تعذر تحميل الملف، جرّب إعادة فتح النافذة.
            </div>
          ) : (
            <>
              <p className="text-xs text-[#5E7267] dark:text-[#8EA398]">
                اضغط <strong>«نسخ الكود المضغوط بالكامل»</strong> ثم الصقه مباشرة في قسم HTML في AppCreator24:
              </p>
              <textarea
                ref={textareaRef}
                readOnly
                dir="ltr"
                value={htmlCode}
                onFocus={(e) => e.currentTarget.select()}
                aria-label="كود HTML الكامل مع الصور"
                className="w-full h-52 sm:h-60 p-3 rounded-xl bg-[#F5F8F6] dark:bg-[#0A120F] border border-[#DCE3DE] dark:border-[#1F3129] text-[11px] font-mono text-[#14201A] dark:text-[#CBE0D5] resize-none focus:outline-2 focus:outline-[#0F5132]"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
