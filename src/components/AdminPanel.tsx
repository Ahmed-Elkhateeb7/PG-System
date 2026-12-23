import {useState, type FormEvent} from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  ExternalLink,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type {
  PortalIconName,
  SystemApp,
  UserAccount,
  UserRole,
} from '../types';
import {ICON_OPTIONS, SystemIcon} from '../lib/icons';
import {generateId, isValidHttpUrl, sortSystems} from '../lib/storage';
import {getSystemLogo, WAVES_BG_SRC} from '../lib/systemVisuals';

type AdminTab = 'systems' | 'users';

interface AdminPanelProps {
  currentUser: UserAccount;
  systems: SystemApp[];
  users: UserAccount[];
  onSystemsChange: (systems: SystemApp[]) => void;
  onUsersChange: (users: UserAccount[]) => void;
  onResetDefaults: () => void;
  onBackToPortal: () => void;
}

interface SystemFormState {
  id: string | null;
  name: string;
  description: string;
  url: string;
  icon: PortalIconName;
  active: boolean;
}

interface UserFormState {
  id: string | null;
  name: string;
  role: UserRole;
  pin: string;
  allowedSystemIds: string[];
}

export function AdminPanel({
  currentUser,
  systems,
  users,
  onSystemsChange,
  onUsersChange,
  onResetDefaults,
  onBackToPortal,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>('systems');
  const [notice, setNotice] = useState('');

  // System modal state
  const [systemModalOpen, setSystemModalOpen] = useState(false);
  const [systemForm, setSystemForm] = useState<SystemFormState>({
    id: null,
    name: '',
    description: '',
    url: '',
    icon: 'Package',
    active: true,
  });
  const [systemError, setSystemError] = useState('');
  const [confirmDeleteSystemId, setConfirmDeleteSystemId] = useState<
    string | null
  >(null);

  // User modal state
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState<UserFormState>({
    id: null,
    name: '',
    role: 'employee',
    pin: '',
    allowedSystemIds: [],
  });
  const [userError, setUserError] = useState('');
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(
    null,
  );
  const [revealedPins, setRevealedPins] = useState<Record<string, boolean>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  const orderedSystems = sortSystems(systems);
  const adminCount = users.filter((u) => u.role === 'admin').length;

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((prev) => (prev === message ? '' : prev));
    }, 3200);
  }

  // ----- Systems handlers -----
  function openCreateSystem() {
    setSystemForm({
      id: null,
      name: '',
      description: '',
      url: '',
      icon: 'Layers',
      active: true,
    });
    setSystemError('');
    setSystemModalOpen(true);
  }

  function openEditSystem(system: SystemApp) {
    setSystemForm({
      id: system.id,
      name: system.name,
      description: system.description,
      url: system.url,
      icon: system.icon,
      active: system.active,
    });
    setSystemError('');
    setSystemModalOpen(true);
  }

  function handleSaveSystem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = systemForm.name.trim();
    const description = systemForm.description.trim();
    const url = systemForm.url.trim();

    if (!name) {
      setSystemError('يرجى إدخال اسم النظام.');
      return;
    }
    if (name.length > 80) {
      setSystemError('اسم النظام يجب ألا يتجاوز 80 حرفاً.');
      return;
    }
    if (!description) {
      setSystemError('يرجى إدخال وصف قصير للنظام.');
      return;
    }
    if (url && !isValidHttpUrl(url)) {
      setSystemError(
        'الرابط غير صالح. يجب أن يبدأ بـ https:// أو http://',
      );
      return;
    }

    if (systemForm.id) {
      const updated = orderedSystems.map((s) =>
        s.id === systemForm.id
          ? {
              ...s,
              name,
              description,
              url,
              icon: systemForm.icon,
              active: systemForm.active,
            }
          : s,
      );
      onSystemsChange(updated);
      showNotice('تم تحديث بيانات النظام بنجاح.');
    } else {
      const newSystem: SystemApp = {
        id: generateId('sys'),
        name,
        description,
        url,
        icon: systemForm.icon,
        order: orderedSystems.length,
        active: systemForm.active,
      };
      onSystemsChange([...orderedSystems, newSystem]);
      // Grant newly added system to admins automatically
      const updatedUsers = users.map((u) =>
        u.role === 'admin'
          ? {
              ...u,
              allowedSystemIds: Array.from(
                new Set([...u.allowedSystemIds, newSystem.id]),
              ),
            }
          : u,
      );
      onUsersChange(updatedUsers);
      showNotice('تمت إضافة النظام الجديد بنجاح.');
    }

    setSystemModalOpen(false);
  }

  function handleMoveSystem(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= orderedSystems.length) return;
    const next = [...orderedSystems];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    onSystemsChange(next.map((item, idx) => ({...item, order: idx})));
  }

  function handleToggleSystemActive(systemId: string) {
    const next = orderedSystems.map((s) =>
      s.id === systemId ? {...s, active: !s.active} : s,
    );
    onSystemsChange(next);
  }

  function handleDeleteSystem(systemId: string) {
    const nextSystems = orderedSystems
      .filter((s) => s.id !== systemId)
      .map((s, idx) => ({...s, order: idx}));
    const nextUsers = users.map((u) => ({
      ...u,
      allowedSystemIds: u.allowedSystemIds.filter((id) => id !== systemId),
    }));
    onSystemsChange(nextSystems);
    onUsersChange(nextUsers);
    setConfirmDeleteSystemId(null);
    showNotice('تم حذف النظام بنجاح.');
  }

  // ----- Users handlers -----
  function openCreateUser() {
    setUserForm({
      id: null,
      name: '',
      role: 'employee',
      pin: '',
      allowedSystemIds: orderedSystems.map((s) => s.id),
    });
    setUserError('');
    setUserModalOpen(true);
  }

  function openEditUser(user: UserAccount) {
    setUserForm({
      id: user.id,
      name: user.name,
      role: user.role,
      pin: user.pin,
      allowedSystemIds: [...user.allowedSystemIds],
    });
    setUserError('');
    setUserModalOpen(true);
  }

  function toggleUserSystem(systemId: string) {
    setUserForm((prev) => {
      const exists = prev.allowedSystemIds.includes(systemId);
      return {
        ...prev,
        allowedSystemIds: exists
          ? prev.allowedSystemIds.filter((id) => id !== systemId)
          : [...prev.allowedSystemIds, systemId],
      };
    });
  }

  function handleSaveUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = userForm.name.trim();
    const pin = userForm.pin.trim();

    if (!name) {
      setUserError('يرجى إدخال اسم المستخدم.');
      return;
    }
    if (!pin || pin.length < 4) {
      setUserError('كلمة السر يجب أن تكون 4 أحرف أو أرقام على الأقل.');
      return;
    }

    // Prevent removing admin role from the last admin
    if (userForm.id) {
      const existing = users.find((u) => u.id === userForm.id);
      if (
        existing &&
        existing.role === 'admin' &&
        userForm.role !== 'admin' &&
        adminCount <= 1
      ) {
        setUserError('لا يمكن تغيير صلاحية آخر مدير في النظام.');
        return;
      }
    }

    const assignedIds =
      userForm.role === 'admin'
        ? orderedSystems.map((s) => s.id)
        : userForm.allowedSystemIds.filter((id) =>
            orderedSystems.some((s) => s.id === id),
          );

    if (userForm.id) {
      const nextUsers = users.map((u) =>
        u.id === userForm.id
          ? {
              ...u,
              name,
              role: userForm.role,
              pin,
              allowedSystemIds: assignedIds,
            }
          : u,
      );
      onUsersChange(nextUsers);
      showNotice('تم تحديث بيانات المستخدم وصلاحياته.');
    } else {
      const newUser: UserAccount = {
        id: generateId('user'),
        name,
        role: userForm.role,
        pin,
        allowedSystemIds: assignedIds,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onUsersChange([...users, newUser]);
      showNotice('تمت إضافة المستخدم الجديد بنجاح.');
    }

    setUserModalOpen(false);
  }

  function handleDeleteUser(userId: string) {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    if (target.id === currentUser.id) return;
    if (target.role === 'admin' && adminCount <= 1) return;
    onUsersChange(users.filter((u) => u.id !== userId));
    setConfirmDeleteUserId(null);
    showNotice('تم حذف المستخدم بنجاح.');
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 animate-fade-up">
      {/* Waves Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[#0D0D0D] text-white p-6 sm:p-8 shadow-[0_18px_40px_-24px_rgba(13,13,13,0.65)]">
        <img
          src={WAVES_BG_SRC}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover animate-wave-drift opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-black/80 via-black/55 to-black/75"
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              لوحة المدير
            </h1>
            <p className="mt-1.5 text-sm text-neutral-200">
              إدارة الأنظمة والروابط والترتيب، وتحديد الأنظمة الظاهرة لكل مستخدم.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onBackToPortal}
              className="h-10 px-4 rounded-xl border border-white/25 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              معاينة البوابة
            </button>
            <button
              type="button"
              onClick={tab === 'systems' ? openCreateSystem : openCreateUser}
              className="btn-sheen h-10 px-4 rounded-xl bg-[#D91E26] hover:bg-[#B91C1C] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>{tab === 'systems' ? 'إضافة نظام' : 'إضافة مستخدم'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Inline Feedback Banner */}
      {notice && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-[#0D0D0D] bg-[#0D0D0D] text-white px-4 py-3 text-sm font-medium flex items-center justify-between gap-3"
        >
          <span className="inline-flex items-center gap-2">
            <Check className="w-4 h-4 text-[#D91E26]" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="إغلاق التنبيه"
            className="text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Segmented Tabs + Stats */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="أقسام لوحة المدير"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E4E4E7] self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'systems'}
            onClick={() => setTab('systems')}
            className={`h-9 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'systems'
                ? 'bg-[#0D0D0D] text-white'
                : 'text-neutral-600 hover:text-[#0D0D0D]'
            }`}
          >
            الأنظمة والتطبيقات
            <span className="mr-2 text-xs opacity-75 tabular-nums">
              {orderedSystems.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'users'}
            onClick={() => setTab('users')}
            className={`h-9 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'users'
                ? 'bg-[#0D0D0D] text-white'
                : 'text-neutral-600 hover:text-[#0D0D0D]'
            }`}
          >
            المستخدمون والصلاحيات
            <span className="mr-2 text-xs opacity-75 tabular-nums">
              {users.length}
            </span>
          </button>
        </div>

        <p className="text-xs text-neutral-500">
          تُحفظ التعديلات تلقائياً في هذا المتصفح.
        </p>
      </div>

      {/* Systems Tab */}
      {tab === 'systems' && (
        <section className="mt-5 bg-white border border-[#E4E4E7] rounded-2xl overflow-hidden">
          {orderedSystems.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-base font-bold text-[#0D0D0D]">
                لا توجد أنظمة مضافة بعد
              </p>
              <p className="mt-1.5 text-sm text-neutral-500">
                أضف أول نظام ليظهر للمستخدمين في الصفحة الرئيسية.
              </p>
              <button
                type="button"
                onClick={openCreateSystem}
                className="mt-5 h-10 px-4 rounded-xl bg-[#D91E26] hover:bg-[#B91C1C] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة نظام</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4E4E7]">
              {orderedSystems.map((system, index) => {
                const hasUrl = isValidHttpUrl(system.url);
                const isConfirmingDelete = confirmDeleteSystemId === system.id;

                return (
                  <li
                    key={system.id}
                    className={`p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors hover:bg-[#F6F6F7]/60 ${
                      !system.active ? 'opacity-65' : ''
                    }`}
                  >
                    <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                      <span className="text-xs font-bold text-neutral-400 tabular-nums w-6 shrink-0 pt-2 sm:pt-0 text-center">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="w-12 h-12 rounded-xl bg-[#0D0D0D] text-white flex items-center justify-center shrink-0 overflow-hidden border border-black/10">
                        {getSystemLogo(system) ? (
                          <img
                            src={getSystemLogo(system)}
                            alt={`شعار ${system.name}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <SystemIcon name={system.icon} className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                          <h2 className="text-sm sm:text-base font-bold text-[#0D0D0D] truncate">
                            {system.name}
                          </h2>
                          <span className="text-xs text-neutral-400">·</span>
                          <span
                            className={`text-xs font-semibold ${
                              system.active
                                ? 'text-[#0D0D0D]'
                                : 'text-neutral-500'
                            }`}
                          >
                            {system.active ? 'ظاهر' : 'مخفي'}
                          </span>
                          <span className="text-xs text-neutral-400">·</span>
                          <span
                            className={`text-xs ${
                              hasUrl ? 'text-neutral-600' : 'text-[#D91E26] font-medium'
                            }`}
                          >
                            {hasUrl ? 'مربوط برابط' : 'بانتظار الرابط'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-neutral-500 line-clamp-1">
                          {system.description}
                        </p>
                        {hasUrl && (
                          <a
                            href={system.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            dir="ltr"
                            className="mt-1 inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-[#D91E26] max-w-full truncate"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{system.url}</span>
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 self-end lg:self-center">
                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#D91E26]">
                            تأكيد الحذف؟
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteSystem(system.id)}
                            className="h-9 px-3 rounded-lg bg-[#D91E26] hover:bg-[#B91C1C] text-white text-xs font-bold cursor-pointer"
                          >
                            حذف
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSystemId(null)}
                            className="h-9 px-3 rounded-lg border border-[#E4E4E7] bg-white text-xs font-semibold text-[#0D0D0D] hover:bg-[#F6F6F7] cursor-pointer"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleMoveSystem(index, -1)}
                            disabled={index === 0}
                            aria-label="تحريك لأعلى"
                            title="تحريك لأعلى"
                            className="w-9 h-9 rounded-lg border border-[#E4E4E7] bg-white flex items-center justify-center text-neutral-600 hover:text-[#0D0D0D] hover:border-[#0D0D0D] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveSystem(index, 1)}
                            disabled={index === orderedSystems.length - 1}
                            aria-label="تحريك لأسفل"
                            title="تحريك لأسفل"
                            className="w-9 h-9 rounded-lg border border-[#E4E4E7] bg-white flex items-center justify-center text-neutral-600 hover:text-[#0D0D0D] hover:border-[#0D0D0D] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleSystemActive(system.id)}
                            aria-label={
                              system.active ? 'إخفاء النظام' : 'إظهار النظام'
                            }
                            title={
                              system.active ? 'إخفاء النظام' : 'إظهار النظام'
                            }
                            className="w-9 h-9 rounded-lg border border-[#E4E4E7] bg-white flex items-center justify-center text-neutral-600 hover:text-[#0D0D0D] hover:border-[#0D0D0D] transition-colors cursor-pointer"
                          >
                            {system.active ? (
                              <Eye className="w-4 h-4" />
                            ) : (
                              <EyeOff className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditSystem(system)}
                            aria-label="تعديل النظام"
                            title="تعديل النظام"
                            className="w-9 h-9 rounded-lg border border-[#E4E4E7] bg-white flex items-center justify-center text-neutral-700 hover:text-[#0D0D0D] hover:border-[#0D0D0D] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSystemId(system.id)}
                            aria-label="حذف النظام"
                            title="حذف النظام"
                            className="w-9 h-9 rounded-lg border border-[#E4E4E7] bg-white flex items-center justify-center text-neutral-600 hover:text-[#D91E26] hover:border-[#D91E26] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <section className="mt-5 bg-white border border-[#E4E4E7] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-[#E4E4E7] text-xs font-semibold text-neutral-500 bg-[#F6F6F7]/70">
                  <th className="py-3.5 px-5">المستخدم</th>
                  <th className="py-3.5 px-5">الدور</th>
                  <th className="py-3.5 px-5">كلمة السر</th>
                  <th className="py-3.5 px-5">الأنظمة المسموحة</th>
                  <th className="py-3.5 px-5 text-left">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7] text-sm">
                {users.map((u) => {
                  const isCurrent = u.id === currentUser.id;
                  const isLastAdmin = u.role === 'admin' && adminCount <= 1;
                  const cannotDelete = isCurrent || isLastAdmin;
                  const pinShown = Boolean(revealedPins[u.id]);
                  const allowedCount =
                    u.role === 'admin'
                      ? orderedSystems.length
                      : u.allowedSystemIds.filter((id) =>
                          orderedSystems.some((s) => s.id === id),
                        ).length;
                  const isConfirmingDelete = confirmDeleteUserId === u.id;

                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-[#F6F6F7]/60 transition-colors"
                    >
                      <td className="py-4 px-5 whitespace-nowrap">
                        <div className="font-bold text-[#0D0D0D] inline-flex items-center gap-2">
                          <span>{u.name}</span>
                          {isCurrent && (
                            <span className="text-xs font-normal text-neutral-500">
                              (حسابك الحالي)
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            u.role === 'admin'
                              ? 'text-[#D91E26]'
                              : 'text-neutral-700'
                          }`}
                        >
                          {u.role === 'admin' ? 'مدير' : 'موظف'}
                        </span>
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <span
                            dir="ltr"
                            className="font-mono text-xs text-[#0D0D0D] tabular-nums"
                          >
                            {pinShown ? u.pin : '••••'}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedPins((prev) => ({
                                ...prev,
                                [u.id]: !prev[u.id],
                              }))
                            }
                            aria-label={
                              pinShown ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'
                            }
                            className="text-neutral-400 hover:text-[#0D0D0D] cursor-pointer"
                          >
                            {pinShown ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap text-xs text-neutral-600 tabular-nums">
                        {u.role === 'admin'
                          ? `جميع الأنظمة (${orderedSystems.length})`
                          : `${allowedCount} من ${orderedSystems.length}`}
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap text-left">
                        {isConfirmingDelete ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u.id)}
                              className="h-8 px-3 rounded-lg bg-[#D91E26] hover:bg-[#B91C1C] text-white text-xs font-bold cursor-pointer"
                            >
                              تأكيد
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteUserId(null)}
                              className="h-8 px-3 rounded-lg border border-[#E4E4E7] bg-white text-xs font-semibold text-[#0D0D0D] cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditUser(u)}
                              aria-label="تعديل المستخدم"
                              title="تعديل المستخدم والصلاحيات"
                              className="w-9 h-9 rounded-lg border border-[#E4E4E7] bg-white flex items-center justify-center text-neutral-700 hover:text-[#0D0D0D] hover:border-[#0D0D0D] transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={cannotDelete}
                              onClick={() => setConfirmDeleteUserId(u.id)}
                              aria-label="حذف المستخدم"
                              title={
                                cannotDelete
                                  ? 'لا يمكن حذف الحساب الحالي أو آخر مدير'
                                  : 'حذف المستخدم'
                              }
                              className="w-9 h-9 rounded-lg border border-[#E4E4E7] bg-white flex items-center justify-center text-neutral-600 hover:text-[#D91E26] hover:border-[#D91E26] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Reset defaults footer strip */}
      <div className="mt-8 pt-6 border-t border-[#E4E4E7] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-neutral-500">
        <p>
          الوضع الافتراضي يتضمن الأنظمة الثلاثة الأساسية وحساب المدير والموظف.
        </p>
        {confirmReset ? (
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-semibold text-[#D91E26]">
              إعادة تعيين كل البيانات؟
            </span>
            <button
              type="button"
              onClick={() => {
                onResetDefaults();
                setConfirmReset(false);
                showNotice('تمت استعادة الإعدادات الافتراضية.');
              }}
              className="h-9 px-3 rounded-lg bg-[#D91E26] hover:bg-[#B91C1C] text-white font-bold cursor-pointer"
            >
              تأكيد
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-9 px-3 rounded-lg border border-[#E4E4E7] bg-white text-[#0D0D0D] font-semibold cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 text-neutral-600 hover:text-[#D91E26] font-semibold transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة الإعدادات الافتراضية</span>
          </button>
        )}
      </div>

      {/* Add / Edit System Modal */}
      {systemModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="system-modal-title"
          onClick={() => setSystemModalOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-2xl border border-[#E4E4E7] p-6 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E7]">
              <h2
                id="system-modal-title"
                className="text-lg font-bold text-[#0D0D0D]"
              >
                {systemForm.id ? 'تعديل النظام' : 'إضافة نظام جديد'}
              </h2>
              <button
                type="button"
                onClick={() => setSystemModalOpen(false)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-neutral-500 hover:bg-[#F6F6F7] hover:text-[#0D0D0D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSystem} className="mt-5 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="sys-name"
                  className="block text-sm font-semibold text-[#0D0D0D] mb-1.5"
                >
                  اسم النظام
                </label>
                <input
                  id="sys-name"
                  type="text"
                  maxLength={80}
                  value={systemForm.name}
                  onChange={(e) => {
                    setSystemForm((prev) => ({...prev, name: e.target.value}));
                    if (systemError) setSystemError('');
                  }}
                  placeholder="مثال: الموارد البشرية (Smart HR)"
                  className="w-full h-11 rounded-xl border border-[#E4E4E7] bg-[#F6F6F7] px-3.5 text-sm text-[#0D0D0D] focus:border-[#0D0D0D] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sys-desc"
                  className="block text-sm font-semibold text-[#0D0D0D] mb-1.5"
                >
                  وصف قصير
                </label>
                <textarea
                  id="sys-desc"
                  rows={2}
                  maxLength={180}
                  value={systemForm.description}
                  onChange={(e) => {
                    setSystemForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }));
                    if (systemError) setSystemError('');
                  }}
                  placeholder="وصف مختصر يظهر أسفل اسم النظام في البوابة"
                  className="w-full rounded-xl border border-[#E4E4E7] bg-[#F6F6F7] px-3.5 py-2.5 text-sm text-[#0D0D0D] focus:border-[#0D0D0D] focus:bg-white focus:outline-none resize-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sys-url"
                  className="block text-sm font-semibold text-[#0D0D0D] mb-1.5"
                >
                  رابط النظام (URL)
                </label>
                <input
                  id="sys-url"
                  type="url"
                  dir="ltr"
                  value={systemForm.url}
                  onChange={(e) => {
                    setSystemForm((prev) => ({...prev, url: e.target.value}));
                    if (systemError) setSystemError('');
                  }}
                  placeholder="https://example.com"
                  className="w-full h-11 rounded-xl border border-[#E4E4E7] bg-[#F6F6F7] px-3.5 text-sm text-[#0D0D0D] focus:border-[#0D0D0D] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-sm font-semibold text-[#0D0D0D] mb-2">
                  الأيقونة
                </span>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                  {ICON_OPTIONS.map((option) => {
                    const selected = systemForm.icon === option.name;
                    const IconComp = option.Component;
                    return (
                      <button
                        key={option.name}
                        type="button"
                        onClick={() =>
                          setSystemForm((prev) => ({
                            ...prev,
                            icon: option.name,
                          }))
                        }
                        title={option.label}
                        aria-label={option.label}
                        className={`h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#D91E26] border-[#D91E26] text-white'
                            : 'bg-[#F6F6F7] border-[#E4E4E7] text-[#0D0D0D] hover:border-[#0D0D0D]'
                        }`}
                      >
                        <IconComp className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-[#0D0D0D] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={systemForm.active}
                  onChange={(e) =>
                    setSystemForm((prev) => ({
                      ...prev,
                      active: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 accent-[#D91E26] rounded"
                />
                <span>إظهار النظام في البوابة</span>
              </label>

              {systemError && (
                <p role="alert" className="text-xs font-semibold text-[#D91E26]">
                  {systemError}
                </p>
              )}

              <div className="pt-4 border-t border-[#E4E4E7] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSystemModalOpen(false)}
                  className="h-10 px-4 rounded-xl border border-[#E4E4E7] text-sm font-semibold text-[#0D0D0D] hover:bg-[#F6F6F7] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-[#D91E26] hover:bg-[#B91C1C] text-sm font-bold text-white cursor-pointer"
                >
                  حفظ النظام
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit User Modal */}
      {userModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-modal-title"
          onClick={() => setUserModalOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-2xl border border-[#E4E4E7] p-6 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E7]">
              <h2
                id="user-modal-title"
                className="text-lg font-bold text-[#0D0D0D]"
              >
                {userForm.id ? 'تعديل المستخدم' : 'إضافة مستخدم جديد'}
              </h2>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-neutral-500 hover:bg-[#F6F6F7] hover:text-[#0D0D0D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="mt-5 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="user-name"
                  className="block text-sm font-semibold text-[#0D0D0D] mb-1.5"
                >
                  الاسم
                </label>
                <input
                  id="user-name"
                  type="text"
                  maxLength={60}
                  value={userForm.name}
                  onChange={(e) => {
                    setUserForm((prev) => ({...prev, name: e.target.value}));
                    if (userError) setUserError('');
                  }}
                  placeholder="مثال: محمد أحمد"
                  className="w-full h-11 rounded-xl border border-[#E4E4E7] bg-[#F6F6F7] px-3.5 text-sm text-[#0D0D0D] focus:border-[#0D0D0D] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="user-role"
                    className="block text-sm font-semibold text-[#0D0D0D] mb-1.5"
                  >
                    الصلاحية
                  </label>
                  <select
                    id="user-role"
                    value={userForm.role}
                    onChange={(e) =>
                      setUserForm((prev) => ({
                        ...prev,
                        role: e.target.value as UserRole,
                      }))
                    }
                    className="w-full h-11 rounded-xl border border-[#E4E4E7] bg-[#F6F6F7] px-3 text-sm text-[#0D0D0D] focus:border-[#0D0D0D] focus:bg-white focus:outline-none"
                  >
                    <option value="employee">موظف</option>
                    <option value="admin">مدير</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="user-pin"
                    className="block text-sm font-semibold text-[#0D0D0D] mb-1.5"
                  >
                    كلمة السر
                  </label>
                  <input
                    id="user-pin"
                    type="text"
                    dir="ltr"
                    maxLength={20}
                    value={userForm.pin}
                    onChange={(e) => {
                      setUserForm((prev) => ({...prev, pin: e.target.value}));
                      if (userError) setUserError('');
                    }}
                    placeholder="0000"
                    className="w-full h-11 rounded-xl border border-[#E4E4E7] bg-[#F6F6F7] px-3.5 text-sm text-[#0D0D0D] font-mono tabular-nums focus:border-[#0D0D0D] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Allowed Systems */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-[#0D0D0D]">
                    الأنظمة الظاهرة للمستخدم
                  </span>
                  {userForm.role === 'employee' && orderedSystems.length > 0 && (
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          setUserForm((prev) => ({
                            ...prev,
                            allowedSystemIds: orderedSystems.map((s) => s.id),
                          }))
                        }
                        className="text-[#0D0D0D] hover:text-[#D91E26] font-semibold cursor-pointer"
                      >
                        تحديد الكل
                      </button>
                      <span className="text-neutral-300">|</span>
                      <button
                        type="button"
                        onClick={() =>
                          setUserForm((prev) => ({
                            ...prev,
                            allowedSystemIds: [],
                          }))
                        }
                        className="text-neutral-500 hover:text-[#D91E26] font-semibold cursor-pointer"
                      >
                        إلغاء الكل
                      </button>
                    </div>
                  )}
                </div>

                {userForm.role === 'admin' ? (
                  <p className="text-xs text-neutral-600 bg-[#F6F6F7] border border-[#E4E4E7] rounded-xl px-4 py-3">
                    المدير يرى جميع الأنظمة المفعّلة تلقائياً ويمكنه إدارتها.
                  </p>
                ) : orderedSystems.length === 0 ? (
                  <p className="text-xs text-neutral-500 bg-[#F6F6F7] border border-[#E4E4E7] rounded-xl px-4 py-3">
                    لا توجد أنظمة مضافة حالياً.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E4E4E7] border border-[#E4E4E7] rounded-xl overflow-hidden max-h-56 overflow-y-auto">
                    {orderedSystems.map((sys) => {
                      const checked = userForm.allowedSystemIds.includes(sys.id);
                      return (
                        <label
                          key={sys.id}
                          className="flex items-center gap-3 px-3.5 py-3 hover:bg-[#F6F6F7] transition-colors cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleUserSystem(sys.id)}
                            className="w-4 h-4 accent-[#D91E26] rounded shrink-0"
                          />
                          <div className="w-8 h-8 rounded-lg bg-[#0D0D0D] text-white flex items-center justify-center shrink-0 overflow-hidden">
                            {getSystemLogo(sys) ? (
                              <img
                                src={getSystemLogo(sys)}
                                alt={`شعار ${sys.name}`}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <SystemIcon name={sys.icon} className="w-4 h-4" />
                            )}
                          </div>
                          <span className="text-sm font-medium text-[#0D0D0D] truncate">
                            {sys.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {userError && (
                <p role="alert" className="text-xs font-semibold text-[#D91E26]">
                  {userError}
                </p>
              )}

              <div className="pt-4 border-t border-[#E4E4E7] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="h-10 px-4 rounded-xl border border-[#E4E4E7] text-sm font-semibold text-[#0D0D0D] hover:bg-[#F6F6F7] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-[#D91E26] hover:bg-[#B91C1C] text-sm font-bold text-white cursor-pointer"
                >
                  حفظ المستخدم
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
