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
import {getSystemLogo, WAVES_BG_SRC} from '../lib/systemVisuals';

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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Waves Hero Greeting Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0D0D0D] text-white border border-black/10 shadow-[0_18px_40px_-24px_rgba(13,13,13,0.65)] p-6 sm:p-9 lg:p-10 animate-fade-up">
        <img
          src={WAVES_BG_SRC}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover animate-wave-drift opacity-85"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-black/80 via-black/55 to-black/75"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight [text-wrap:balance]">
              مرحباً، {user.name}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-neutral-200">
              <span className="font-bold text-white">{roleLabel}</span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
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
                  <span aria-hidden="true" className="text-white/40">
                    ·
                  </span>
                  <span className="text-neutral-300">{todayLabel}</span>
                </>
              )}
            </div>
          </div>

          {systems.length > 0 && (
            <div className="relative w-full md:w-72 shrink-0">
              <Search className="w-4 h-4 text-neutral-300 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن نظام..."
                aria-label="ابحث عن نظام"
                className="w-full h-11 rounded-xl border border-white/20 bg-white/10 backdrop-blur-md pr-10 pl-9 text-sm text-white placeholder:text-neutral-300 focus:border-[#D91E26] focus:bg-black/45 focus:outline-none transition-all"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="مسح البحث"
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-300 hover:text-white absolute left-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Department Systems Grid */}
      <section className="mt-8" aria-label="أنظمة الشركة">
        {systems.length === 0 ? (
          <div className="bg-white border border-[#E4E4E7] rounded-3xl p-10 sm:p-14 text-center animate-fade-up">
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
                className="btn-sheen mt-6 h-11 px-5 rounded-xl bg-[#D91E26] hover:bg-[#B91C1C] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Settings className="w-4 h-4" />
                <span>الذهاب إلى لوحة المدير</span>
              </button>
            )}
          </div>
        ) : filteredSystems.length === 0 ? (
          <div className="bg-white border border-[#E4E4E7] rounded-3xl p-10 text-center animate-fade-up">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSystems.map((system, index) => {
              const hasValidUrl = isValidHttpUrl(system.url);
              const logoSrc = getSystemLogo(system);

              const cardContent = (
                <>
                  {/* Waves Background Layer */}
                  <img
                    src={WAVES_BG_SRC}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="dept-wave-bg absolute inset-0 w-full h-full object-cover opacity-90"
                  />
                  {/* Measured Dark Contrast Scrim */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/68 to-black/88"
                  />
                  {/* Diagonal Light Sheen on Hover */}
                  <div aria-hidden="true" className="dept-sheen" />

                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex items-start justify-between gap-4">
                      <div className="dept-logo-frame w-20 h-20 rounded-2xl bg-black border border-white/20 group-hover:border-[#D91E26] overflow-hidden flex items-center justify-center shrink-0 shadow-xl">
                        {logoSrc ? (
                          <img
                            src={logoSrc}
                            alt={`شعار ${system.name}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <SystemIcon
                            name={system.icon}
                            className="w-9 h-9 text-white group-hover:text-[#D91E26] transition-colors"
                            strokeWidth={1.75}
                          />
                        )}
                      </div>

                      <span className="dept-arrow w-10 h-10 rounded-xl bg-white/10 border border-white/15 text-white group-hover:bg-[#D91E26] group-hover:border-[#D91E26] flex items-center justify-center shrink-0">
                        <ArrowUpLeft className="w-5 h-5" />
                      </span>
                    </div>

                    <div className="mt-7 flex-1">
                      <h2 className="text-xl font-extrabold text-white leading-snug">
                        {system.name}
                      </h2>
                      <p className="mt-2.5 text-sm text-neutral-200 leading-relaxed line-clamp-2">
                        {system.description}
                      </p>
                    </div>

                    <div className="mt-7 pt-4 border-t border-white/15 flex items-center justify-between text-xs font-bold">
                      {hasValidUrl ? (
                        <span className="text-white group-hover:text-[#FF4D55] inline-flex items-center gap-1.5 transition-colors">
                          <span>فتح النظام</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="text-neutral-300">
                          بانتظار إضافة الرابط
                        </span>
                      )}
                      <span className="text-neutral-300 font-normal">
                        {hasValidUrl ? 'تبويب جديد' : 'غير مُعدّ'}
                      </span>
                    </div>
                  </div>
                </>
              );

              const sharedClassName =
                'group dept-card animate-card-in overflow-hidden flex flex-col min-h-[260px] bg-[#0D0D0D] border border-black/10 hover:border-[#D91E26] rounded-3xl p-6 sm:p-7 text-right cursor-pointer shadow-[0_14px_30px_-20px_rgba(13,13,13,0.6)]';

              if (hasValidUrl) {
                return (
                  <a
                    key={system.id}
                    href={system.url.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{animationDelay: `${index * 90}ms`}}
                    className={sharedClassName}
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
                  style={{animationDelay: `${index * 90}ms`}}
                  className={sharedClassName}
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
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unlinked-system-title"
          onClick={() => setPendingSystem(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl border border-[#E4E4E7] overflow-hidden shadow-2xl animate-card-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative p-6 flex items-center justify-between bg-[#0D0D0D] overflow-hidden">
              <img
                src={WAVES_BG_SRC}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-80"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-black/55"
              />
              <div className="relative z-10 w-14 h-14 rounded-2xl bg-black border border-white/20 overflow-hidden flex items-center justify-center shrink-0">
                {getSystemLogo(pendingSystem) ? (
                  <img
                    src={getSystemLogo(pendingSystem)}
                    alt={`شعار ${pendingSystem.name}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <SystemIcon
                    name={pendingSystem.icon}
                    className="w-7 h-7 text-white"
                  />
                )}
              </div>
              <button
                type="button"
                onClick={() => setPendingSystem(null)}
                aria-label="إغلاق"
                className="relative z-10 w-9 h-9 rounded-xl bg-white/10 text-white hover:bg-[#D91E26] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              <h3
                id="unlinked-system-title"
                className="text-lg font-extrabold text-[#0D0D0D]"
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
                  className="h-10 px-4 rounded-xl border border-[#E4E4E7] text-sm font-semibold text-[#0D0D0D] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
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
                    className="btn-sheen h-10 px-4 rounded-xl bg-[#D91E26] hover:bg-[#B91C1C] text-sm font-bold text-white cursor-pointer"
                  >
                    تعديل الرابط في لوحة المدير
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
