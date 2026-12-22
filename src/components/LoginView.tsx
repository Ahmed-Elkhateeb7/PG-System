import {useState, type FormEvent} from 'react';
import {ArrowLeft, Eye, EyeOff, Lock, UserCheck} from 'lucide-react';
import type {UserAccount} from '../types';
import {BrandMark} from './BrandMark';
import {Footer} from './Footer';

interface LoginViewProps {
  users: UserAccount[];
  onLogin: (user: UserAccount) => void;
}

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
    <div className="min-h-screen flex flex-col bg-[#F6F6F7]">
      <main className="flex-1 flex items-stretch">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12">
          {/* Brand Architectural Column */}
          <section className="lg:col-span-5 bg-[#0D0D0D] text-white architectural-grid flex flex-col justify-between p-8 sm:p-12 lg:p-16">
            <div>
              <BrandMark inverted size="lg" />
              <div className="mt-10 lg:mt-16 max-w-md">
                <h1 className="text-3xl sm:text-4xl font-bold leading-snug tracking-tight [text-wrap:balance]">
                  بوابة أنظمة الشركة في مكان واحد
                </h1>
                <p className="mt-4 text-sm sm:text-base text-neutral-300 leading-relaxed">
                  دخول سريع ومنظّم للوصول إلى أنظمة الموارد البشرية والجودة والإنتاج والمخازن بصلاحيات محددة لكل مستخدم.
                </p>
              </div>
            </div>

            <div className="mt-10 lg:mt-0 pt-6 border-t border-white/10 text-xs text-neutral-400 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>الموارد البشرية</span>
              <span aria-hidden="true">·</span>
              <span>الجودة</span>
              <span aria-hidden="true">·</span>
              <span>كروت المنتج والإنتاج والمخازن</span>
            </div>
          </section>

          {/* Login Form Column */}
          <section className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10 lg:p-16 bg-white">
            <div className="w-full max-w-md animate-fade-up">
              <div className="mb-8">
                <div className="w-12 h-12 rounded-xl bg-[#0D0D0D] text-white flex items-center justify-center mb-5">
                  <Lock className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0D0D0D]">
                  تسجيل الدخول
                </h2>
                <p className="mt-2 text-sm text-neutral-500">
                  أدخل كلمة السر الخاصة بحسابك للانتقال إلى الأنظمة المتاحة لك.
                </p>
              </div>

              {matchedUsers.length > 1 ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0D0D0D]">
                    <UserCheck className="w-4 h-4 text-[#D91E26]" />
                    <span>اختر حسابك للمتابعة</span>
                  </div>
                  <div className="divide-y divide-[#E4E4E7] border border-[#E4E4E7] rounded-xl overflow-hidden bg-white">
                    {matchedUsers.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => onLogin(user)}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-right hover:bg-[#F6F6F7] transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-semibold text-sm text-[#0D0D0D]">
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
                    className="w-full py-2.5 text-sm font-medium text-neutral-600 hover:text-[#0D0D0D] transition-colors cursor-pointer"
                  >
                    العودة لإدخال كلمة سر أخرى
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div>
                    <label
                      htmlFor="login-pin"
                      className="block text-sm font-semibold text-[#0D0D0D] mb-2"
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
                        className={`w-full h-12 rounded-xl border bg-[#F6F6F7] px-4 pl-12 text-base font-semibold tracking-widest text-center text-[#0D0D0D] placeholder:tracking-normal placeholder:font-normal placeholder:text-neutral-400 tabular-nums transition-colors ${
                          error
                            ? 'border-[#D91E26] bg-red-50/40'
                            : 'border-[#E4E4E7] focus:border-[#0D0D0D] focus:bg-white'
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
                        className="mt-2 text-xs font-medium text-[#D91E26]"
                      >
                        {error}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-[#D91E26] hover:bg-[#B91C1C] active:scale-[0.99] text-white font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>دخول إلى البوابة</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
