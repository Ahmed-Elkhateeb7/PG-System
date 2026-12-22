import {useState} from 'react';
import {Download, Share, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="h-9 px-3.5 rounded-lg bg-[#0D0D0D] hover:bg-[#D91E26] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
          className="h-9 px-3.5 rounded-lg border border-[#E4E4E7] hover:border-[#0D0D0D] bg-white text-[#0D0D0D] text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share className="w-3.5 h-3.5" />
          <span>تثبيت على iPhone</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm bg-white rounded-2xl border border-[#E4E4E7] p-6 text-right animate-fade-up"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <h3
                  id="ios-install-title"
                  className="text-base font-bold text-[#0D0D0D]"
                >
                  تثبيت PG System على جهازك
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-neutral-500 hover:bg-[#F6F6F7] hover:text-[#0D0D0D] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2 text-sm text-neutral-600 leading-relaxed list-decimal list-inside">
                <li>
                  اضغط على زر <strong className="text-[#0D0D0D]">المشاركة</strong>{' '}
                  في شريط متصفح Safari.
                </li>
                <li>
                  اختر{' '}
                  <strong className="text-[#0D0D0D]">
                    إضافة إلى الشاشة الرئيسية
                  </strong>
                  .
                </li>
                <li>
                  اضغط على <strong className="text-[#0D0D0D]">إضافة</strong>{' '}
                  ليعمل التطبيق كبرنامج مستقل وأوف لاين.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full h-10 rounded-xl bg-[#0D0D0D] hover:bg-[#D91E26] text-white text-sm font-bold transition-colors cursor-pointer"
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
