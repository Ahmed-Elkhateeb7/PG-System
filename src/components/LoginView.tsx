import {useState, type FormEvent} from 'react';
import {ArrowLeft, Eye, EyeOff, Lock, UserCheck} from 'lucide-react';
import type {UserAccount} from '../types';
import {COMPANY_LOGO_SRC} from './BrandMark';
import {DEPARTMENT_LOGOS, WAVES_BG_SRC} from '../lib/systemVisuals';
import {Footer} from './Footer';

interface LoginViewProps {
  users: UserAccount[];
  onLogin: (user: UserAccount) => void;
}

const PREVIEW_DEPTS = [
  {label: 'الموارد البشرية', src: DEPARTMENT_LOGOS.hr, alt: 'شعار الموارد البشرية'},
  {label: 'الجودة', src: DEPARTMENT_LOGOS.quality, alt: 'شعار الجودة'},
  {
    label: 'الإنتاج والمخازن',
    src: DEPARTMENT_LOGOS.production,
    alt: 'شعار الإنتاج والمخازن',
  },
];

export function LoginView({users, onLogin}: LoginViewProps) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const [matchedUsers, setMatchedUsers] = useState<UserAccount[]>([]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = pin.trim();
    if (!cleaned) {
      setError('يرجى إدخال كلمة السر للمتابعة.');
      setMatchedUsers([]);
      return;
    }

    const matches = users.filter((u) => u.pin === cleaned);
    if (matches.length === 0) {
      setError('كلمة السر غير صحيحة. يرجى المحاولة مرة أخرى.');
      setMatchedUsers([]);
      return;
    }

    setError('');
    if (matches.length === 1) {
      onLogin(matches[0]);
      return;
    }

    setMatchedUsers(matches);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#EFEFF1]">
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10">
        {/* Balanced Centered Split Card */}
        <div className="w-full max-w-[1040px] rounded-[28px] overflow-hidden bg-white border border-black/[0.07] shadow-[0_28px_70px_-30px_rgba(13,13,13,0.42)] grid grid-cols-1 lg:grid-cols-12 lg:min-h-[580px] animate-card-in">
          {/* Brand Waves Column */}
          <section className="relative overflow-hidden lg:col-span-6 bg-[#0D0D0D] text-white flex flex-col items-center justify-center text-center px-6 py-8 sm:px-10 sm:py-10 lg:p-12">
            <img
              src={WAVES_BG_SRC}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover animate-wave-drift opacity-90"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/45 to-black/78"
            />

            <div className="relative z-10 flex flex-col items-center w-full max-w-sm">
              {/* Company Logo Card */}
              <div className="animate-gentle-float bg-white rounded-2xl p-2.5 sm:p-3.5 shadow-[0_16px_36px_-12px_rgba(0,0,0,0.6)] border border-white/80">
                <img
                  src={COMPANY_LOGO_SRC}
                  alt="شعار Pan Gulf Plastics - pg system"
                  referrerPolicy="no-referrer"
                  className="h-16 sm:h-24 w-auto object-contain block"
                />
              </div>

              {/* Lowercase Brand Wordmark */}
              <span
                dir="ltr"
                className="mt-4 inline-flex items-baseline gap-1.5 font-extrabold tracking-tight text-2xl sm:text-3xl lowercase select-none"
              >
                <span className="text-[#FF3B44]">pg</span>
                <span className="text-white">system</span>
              </span>

              <h1 className="mt-4 text-lg sm:text-2xl font-extrabold leading-snug tracking-tight [text-wrap:balance]">
                بوابة أنظمة الشركة في مكان واحد
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-neutral-200 leading-relaxed max-w-xs">
                دخول سريع ومنظّم للوصول إلى جميع أنظمة العمل بصلاحيات محددة لكل مستخدم.
              </p>

              {/* Balanced Department Emblems Row */}
              <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-white/15 w-full">
                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                  {PREVIEW_DEPTS.map((dept, index) => (
                    <div
                      key={dept.label}
                      style={{animationDelay: `${160 + index * 90}ms`}}
                      className="animate-card-in flex flex-col items-center gap-2"
                    >
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-black border border-white/20 overflow-hidden shadow-lg transition-transform duration-200 hover:scale-105 hover:border-[#D91E26]">
                        <img
                          src={dept.src}
                          alt={dept.alt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-[11px] sm:text-xs font-semibold text-neutral-200 leading-tight whitespace-nowrap">
                        {dept.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Login Form Column */}
          <section className="lg:col-span-6 flex items-center justify-center px-6 py-8 sm:px-10 sm:py-12 lg:p-12 bg-white">
            <div className="w-full max-w-[360px]">
              <div className="mb-7 text-center lg:text-right">
                <div className="w-12 h-12 rounded-2xl bg-[#0D0D0D] text-white inline-flex items-center justify-center mb-4 shadow-md">
                  <Lock className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#0D0D0D] tracking-tight">
                  تسجيل الدخول
                </h2>
                <p className="mt-2 text-sm text-neutral-500 leading-relaxed">
                  أدخل كلمة السر الخاصة بحسابك للانتقال إلى الأنظمة المتاحة لك.
                </p>
              </div>

              {matchedUsers.length > 1 ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#0D0D0D]">
                    <UserCheck className="w-4 h-4 text-[#D91E26]" />
                    <span>اختر حسابك للمتابعة</span>
                  </div>
                  <div className="divide-y divide-[#E4E4E7] border border-[#E4E4E7] rounded-2xl overflow-hidden bg-white">
                    {matchedUsers.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => onLogin(user)}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-right hover:bg-[#F4F4F5] transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-sm text-[#0D0D0D]">
                            {user.name}
                          </div>
                          <div className="text-xs text-neutral-500 mt-0.5">
                            {user.role === 'admin' ? 'مدير النظام' : 'موظف'}
                          </div>
                        </div>
                        <ArrowLeft className="w-4 h-4 text-[#D91E26]" />
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMatchedUsers([]);
                      setPin('');
                    }}
                    className="w-full py-2.5 text-sm font-semibold text-neutral-600 hover:text-[#0D0D0D] transition-colors cursor-pointer"
                  >
                    العودة لإدخال كلمة سر أخرى
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div>
                    <label
                      htmlFor="login-pin"
                      className="block text-sm font-bold text-[#0D0D0D] mb-2"
                    >
                      كلمة السر
                    </label>
                    <div className="relative">
                      <input
                        id="login-pin"
                        type={showPin ? 'text' : 'password'}
                        inputMode="numeric"
                        autoComplete="current-password"
                        autoFocus
                        value={pin}
                        onChange={(e) => {
                          setPin(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="أدخل كلمة السر"
                        dir="ltr"
                        className={`w-full h-12 rounded-xl border bg-[#F4F4F5] px-4 pl-12 text-base font-bold tracking-widest text-center text-[#0D0D0D] placeholder:tracking-normal placeholder:font-normal placeholder:text-neutral-400 tabular-nums transition-all ${
                          error
                            ? 'border-[#D91E26] bg-red-50/40'
                            : 'border-[#E4E4E7] focus:border-[#0D0D0D] focus:bg-white focus:shadow-sm'
                        } focus:outline-none`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPin((prev) => !prev)}
                        aria-label={showPin ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
                        className="absolute inset-y-0 left-0 w-12 flex items-center justify-center text-neutral-500 hover:text-[#0D0D0D] transition-colors cursor-pointer"
                      >
                        {showPin ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {error && (
                      <p
                        role="alert"
                        className="mt-2 text-xs font-semibold text-[#D91E26]"
                      >
                        {error}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="btn-sheen w-full h-12 rounded-xl bg-[#D91E26] hover:bg-[#B91C1C] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>دخول إلى البوابة</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </form>
              )}

              <div className="mt-8 pt-5 border-t border-[#E4E4E7] text-center lg:text-right text-xs text-neutral-400">
                عبر الخليج للبلاستيك · Pan Gulf Plastics
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
