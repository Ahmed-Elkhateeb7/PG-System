import {useMemo, useState} from 'react';
import {
  ArrowUpLeft,
  ExternalLink,
  Search,
  Settings,
  X,
} from 'lucide-react';
import type {SystemApp, UserAccount} from '../types';
import {SystemIcon} from '../lib/icons';
import {isValidHttpUrl} from '../lib/storage';

interface PortalHomeProps {
  user: UserAccount;
  systems: SystemApp[];
  onOpenAdmin: () => void;
}

export function PortalHome({user, systems, onOpenAdmin}: PortalHomeProps) {
  const [query, setQuery] = useState('');
  const [pendingSystem, setPendingSystem] = useState<SystemApp | null>(null);

  const filteredSystems = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return systems;
    return systems.filter(
      (s) =>
        s.name.toLowerCase().includes(trimmed) ||
        s.description.toLowerCase().includes(trimmed),
    );
  }, [query, systems]);

  const roleLabel = user.role === 'admin' ? 'مدير النظام' : 'موظف';
  const todayLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('ar-EG', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date());
    } catch {
      return '';
    }
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-up">
      {/* Greeting Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E4E4E7]">
        <div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0D0D0D] tracking-tight [text-wrap:balance]">
            مرحباً، {user.name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-neutral-500">
            <span className="font-semibold text-[#0D0D0D]">{roleLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {systems.length}{' '}
              {systems.length === 1
                ? 'نظام متاح'
                : systems.length === 2
                  ? 'نظامان متاحان'
                  : systems.length <= 10
                    ? 'أنظمة متاحة'
                    : 'نظام متاح'}
            </span>
            {todayLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{todayLabel}</span>
              </>
            )}
          </div>
        </div>

        {/* Search input */}
        {systems.length > 0 && (
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-neutral-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن نظام..."
              aria-label="ابحث عن نظام"
              className="w-full h-11 rounded-xl border border-[#E4E4E7] bg-white pr-10 pl-9 text-sm text-[#0D0D0D] placeholder:text-neutral-400 focus:border-[#0D0D0D] focus:outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="مسح البحث"
                className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-400 hover:text-[#0D0D0D] absolute left-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Systems Grid */}
      <section className="mt-8" aria-label="أنظمة الشركة">
        {systems.length === 0 ? (
          <div className="bg-white border border-[#E4E4E7] rounded-2xl p-10 sm:p-14 text-center">
            <h2 className="text-lg font-bold text-[#0D0D0D]">
              لا توجد أنظمة متاحة حالياً
            </h2>
            <p className="mt-2 text-sm text-neutral-500 max-w-md mx-auto">
              {user.role === 'admin'
                ? 'يمكنك إضافة أنظمة جديدة أو تفعيل الأنظمة الحالية من لوحة المدير.'
                : 'لم يتم تعيين أي أنظمة لحسابك بعد. يرجى التواصل مع مدير النظام.'}
            </p>
            {user.role === 'admin' && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="mt-6 h-11 px-5 rounded-xl bg-[#D91E26] hover:bg-[#B91C1C] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Settings className="w-4 h-4" />
                <span>الذهاب إلى لوحة المدير</span>
              </button>
            )}
          </div>
        ) : filteredSystems.length === 0 ? (
          <div className="bg-white border border-[#E4E4E7] rounded-2xl p-10 text-center">
            <h2 className="text-base font-bold text-[#0D0D0D]">
              لا توجد نتائج مطابقة لبحثك
            </h2>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 h-10 px-4 rounded-xl border border-[#E4E4E7] hover:border-[#0D0D0D] text-sm font-semibold text-[#0D0D0D] transition-colors cursor-pointer"
            >
              عرض جميع الأنظمة
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSystems.map((system) => {
              const hasValidUrl = isValidHttpUrl(system.url);
              const cardContent = (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div className="tile-icon w-16 h-16 rounded-2xl bg-[#0D0D0D] text-white flex items-center justify-center shrink-0 group-hover:bg-[#D91E26]">
                      <SystemIcon
                        name={system.icon}
                        className="w-7 h-7"
                        strokeWidth={1.75}
                      />
                    </div>
                    <ArrowUpLeft className="w-5 h-5 text-neutral-300 group-hover:text-[#D91E26] transition-colors shrink-0 mt-1" />
                  </div>

                  <div className="mt-6 flex-1">
                    <h2 className="text-lg font-bold text-[#0D0D0D] group-hover:text-[#D91E26] transition-colors leading-snug">
                      {system.name}
                    </h2>
                    <p className="mt-2 text-sm text-neutral-600 leading-relaxed line-clamp-2">
                      {system.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E4E4E7] flex items-center justify-between text-xs font-semibold">
                    {hasValidUrl ? (
                      <span className="text-[#0D0D0D] group-hover:text-[#D91E26] inline-flex items-center gap-1.5 transition-colors">
                        <span>فتح النظام</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="text-neutral-500">
                        بانتظار إضافة الرابط
                      </span>
                    )}
                    <span className="text-neutral-400 font-normal">
                      {hasValidUrl ? 'تبويب جديد' : 'غير مُعدّ'}
                    </span>
                  </div>
                </>
              );

              if (hasValidUrl) {
                return (
                  <a
                    key={system.id}
                    href={system.url.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group tile-card flex flex-col bg-white border border-[#E4E4E7] hover:border-[#D91E26] hover:shadow-[0_12px_30px_-18px_rgba(217,30,38,0.35)] rounded-2xl p-6 text-right cursor-pointer"
                  >
                    {cardContent}
                  </a>
                );
              }

              return (
                <button
                  key={system.id}
                  type="button"
                  onClick={() => setPendingSystem(system)}
                  className="group tile-card flex flex-col bg-white border border-[#E4E4E7] hover:border-[#0D0D0D] hover:shadow-[0_12px_28px_-18px_rgba(13,13,13,0.22)] rounded-2xl p-6 text-right cursor-pointer"
                >
                  {cardContent}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Unconfigured Link Modal */}
      {pendingSystem && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unlinked-system-title"
          onClick={() => setPendingSystem(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-[#E4E4E7] p-6 sm:p-7 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#0D0D0D] text-white flex items-center justify-center shrink-0">
                <SystemIcon name={pendingSystem.icon} className="w-6 h-6" />
              </div>
              <button
                type="button"
                onClick={() => setPendingSystem(null)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-neutral-500 hover:bg-[#F6F6F7] hover:text-[#0D0D0D] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3
              id="unlinked-system-title"
              className="mt-5 text-lg font-bold text-[#0D0D0D]"
            >
              {pendingSystem.name}
            </h3>
            <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
              {user.role === 'admin'
                ? 'لم يتم إضافة رابط هذا النظام بعد. افتح لوحة المدير لإدخال الرابط الفعلي وتفعيله فوراً.'
                : 'لم يتم إضافة رابط هذا النظام بعد. يرجى التواصل مع مدير النظام لتحديث الرابط.'}
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingSystem(null)}
                className="h-10 px-4 rounded-xl border border-[#E4E4E7] text-sm font-semibold text-[#0D0D0D] hover:bg-[#F6F6F7] transition-colors cursor-pointer"
              >
                إغلاق
              </button>
              {user.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => {
                    setPendingSystem(null);
                    onOpenAdmin();
                  }}
                  className="h-10 px-4 rounded-xl bg-[#D91E26] hover:bg-[#B91C1C] text-sm font-bold text-white transition-colors cursor-pointer"
                >
                  تعديل الرابط في لوحة المدير
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
