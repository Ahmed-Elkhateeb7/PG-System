import {useEffect, useState} from 'react';
import {WifiOff} from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 rounded-xl bg-[#0D0D0D] text-white border border-white/10 px-4 py-2.5 text-xs font-semibold flex items-center justify-center sm:justify-start gap-2 shadow-lg"
    >
      <WifiOff className="w-4 h-4 text-[#D91E26] shrink-0" />
      <span>وضع الأوف لاين — التطبيق يعمل بالبيانات المحلية على جهازك</span>
    </div>
  );
}
