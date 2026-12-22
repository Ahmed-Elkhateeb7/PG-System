import {useEffect, useMemo, useState} from 'react';
import {LogOut} from 'lucide-react';
import type {ActiveView, PortalState, SystemApp, UserAccount} from './types';
import {
  createDefaultState,
  getVisibleSystemsForUser,
  loadPortalState,
  loadSessionUserId,
  savePortalState,
  saveSessionUserId,
} from './lib/storage';
import {BrandMark} from './components/BrandMark';
import {LoginView} from './components/LoginView';
import {PortalHome} from './components/PortalHome';
import {AdminPanel} from './components/AdminPanel';
import {Footer} from './components/Footer';

export default function App() {
  const [state, setState] = useState<PortalState>(() => loadPortalState());
  const [sessionUserId, setSessionUserId] = useState<string | null>(() =>
    loadSessionUserId(),
  );
  const [activeView, setActiveView] = useState<ActiveView>('home');

  // Persist portal data whenever systems or users change
  useEffect(() => {
    savePortalState(state);
  }, [state]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === sessionUserId) ?? null,
    [state.users, sessionUserId],
  );

  // If session user no longer exists or lost admin rights while in admin panel
  useEffect(() => {
    if (sessionUserId && !currentUser) {
      setSessionUserId(null);
      saveSessionUserId(null);
      setActiveView('home');
    } else if (currentUser && currentUser.role !== 'admin' && activeView === 'admin') {
      setActiveView('home');
    }
  }, [sessionUserId, currentUser, activeView]);

  const visibleSystems = useMemo(() => {
    if (!currentUser) return [];
    return getVisibleSystemsForUser(state.systems, currentUser);
  }, [state.systems, currentUser]);

  function handleLogin(user: UserAccount) {
    setSessionUserId(user.id);
    saveSessionUserId(user.id);
    setActiveView('home');
  }

  function handleLogout() {
    setSessionUserId(null);
    saveSessionUserId(null);
    setActiveView('home');
  }

  function handleSystemsChange(nextSystems: SystemApp[]) {
    setState((prev) => ({...prev, systems: nextSystems}));
  }

  function handleUsersChange(nextUsers: UserAccount[]) {
    setState((prev) => ({...prev, users: nextUsers}));
  }

  function handleResetDefaults() {
    const fresh = createDefaultState();
    setState(fresh);
    if (currentUser && !fresh.users.some((u) => u.id === currentUser.id)) {
      const adminFallback = fresh.users.find((u) => u.role === 'admin') ?? fresh.users[0];
      setSessionUserId(adminFallback.id);
      saveSessionUserId(adminFallback.id);
    }
  }

  if (!currentUser) {
    return <LoginView users={state.users} onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F7]">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E4E4E7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('home')}
            className="whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="PG System الصفحة الرئيسية"
          >
            <BrandMark size="md" />
          </button>

          {/* Zone 2: Primary navigation links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="flex items-center gap-5 sm:gap-7 text-sm font-semibold"
          >
            <button
              type="button"
              onClick={() => setActiveView('home')}
              className={`h-16 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'home'
                  ? 'border-[#D91E26] text-[#0D0D0D]'
                  : 'border-transparent text-neutral-500 hover:text-[#0D0D0D]'
              }`}
            >
              البوابة
            </button>

            {currentUser.role === 'admin' && (
              <button
                type="button"
                onClick={() => setActiveView('admin')}
                className={`h-16 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeView === 'admin'
                    ? 'border-[#D91E26] text-[#0D0D0D]'
                    : 'border-transparent text-neutral-500 hover:text-[#0D0D0D]'
                }`}
              >
                لوحة المدير
              </button>
            )}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={handleLogout}
            className="h-10 px-3.5 sm:px-4 rounded-xl bg-[#0D0D0D] hover:bg-[#D91E26] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">تسجيل الخروج</span>
          </button>
        </div>
      </header>

      <main className="flex-1">
        {activeView === 'admin' && currentUser.role === 'admin' ? (
          <AdminPanel
            currentUser={currentUser}
            systems={state.systems}
            users={state.users}
            onSystemsChange={handleSystemsChange}
            onUsersChange={handleUsersChange}
            onResetDefaults={handleResetDefaults}
            onBackToPortal={() => setActiveView('home')}
          />
        ) : (
          <PortalHome
            user={currentUser}
            systems={visibleSystems}
            onOpenAdmin={() => setActiveView('admin')}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
