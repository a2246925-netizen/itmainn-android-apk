import { useState } from 'react';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#0F5132] hover:bg-[#0B3D26] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#062116] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>تثبيت التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#C5DDD0] dark:border-[#234335] bg-[#EFF6F2] dark:bg-[#132920] text-[#0F5132] dark:text-[#6EE7B7] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>تثبيت على الجوال</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121D19] border border-[#DCE4DF] dark:border-[#1F3129] shadow-xl p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <h3
                  id="ios-install-title"
                  className="text-base font-bold text-[#14201A] dark:text-[#EDF2EE]"
                >
                  تثبيت تطبيق اطمئنّ على آيفون
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#5E7267] dark:text-[#8EA398] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <ol className="space-y-2.5 text-sm leading-relaxed text-[#35493E] dark:text-[#C5D6CD] list-decimal list-inside">
                <li>
                  اضغط على زر <strong>المشاركة</strong>{' '}
                  <Share className="inline w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7] mx-0.5" />{' '}
                  في شريط متصفح Safari بالأسفل.
                </li>
                <li>
                  اختر <strong>«إضافة إلى الشاشة الرئيسية»</strong> (Add to Home Screen).
                </li>
                <li>
                  اضغط <strong>«إضافة»</strong> ليظهر تطبيق اطمئنّ كتطبيق مستقل ويعمل بدون إنترنت.
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-[#0F5132] hover:bg-[#0B3D26] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#062116] text-sm font-semibold cursor-pointer transition-colors"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#14201A] dark:bg-[#162921] border border-[#2A4237] px-3.5 py-2 text-xs font-medium text-[#E5F2EB] shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#E2BD6B] shrink-0" />
      <span>وضع عدم الاتصال · الأذكار والمسبحة تعمل بدون إنترنت</span>
    </div>
  );
}
