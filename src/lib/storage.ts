import type {PortalState, SystemApp, UserAccount} from '../types';

const STORAGE_KEY = 'bg_system_portal_state_v1';
const SESSION_KEY = 'bg_system_session_user_id_v1';

export const DEFAULT_SYSTEMS: SystemApp[] = [
  {
    id: 'smart-hr',
    name: 'الموارد البشرية (Smart HR)',
    description: 'إدارة شؤون الموظفين والحضور والانصراف والإجازات والرواتب.',
    url: 'https://smart-hr-v1.vercel.app/',
    icon: 'Users',
    order: 0,
    active: true,
  },
  {
    id: 'quality',
    name: 'الجودة (Quality)',
    description: 'متابعة معايير الجودة وتقارير الفحص والاعتماد وعدم المطابقة.',
    url: 'https://smart-quality-v1.vercel.app/',
    icon: 'ShieldCheck',
    order: 1,
    active: true,
  },
  {
    id: 'production-inventory',
    name: 'كروت المنتج والإنتاج والمخازن',
    description: 'إدارة بطاقات المنتجات وأوامر الإنتاج وحركة المخازن والمواد.',
    url: 'https://pg-prodcard.vercel.app/',
    icon: 'Package',
    order: 2,
    active: true,
  },
];

export const DEFAULT_USERS: UserAccount[] = [
  {
    id: 'admin-default',
    name: 'مدير النظام',
    role: 'admin',
    pin: '2000',
    allowedSystemIds: ['smart-hr', 'quality', 'production-inventory'],
    createdAt: '2026-01-01',
  },
  {
    id: 'employee-default',
    name: 'موظف',
    role: 'employee',
    pin: '0000',
    allowedSystemIds: ['smart-hr', 'quality', 'production-inventory'],
    createdAt: '2026-01-01',
  },
];

export function createDefaultState(): PortalState {
  return {
    systems: DEFAULT_SYSTEMS.map((s) => ({...s})),
    users: DEFAULT_USERS.map((u) => ({
      ...u,
      allowedSystemIds: [...u.allowedSystemIds],
    })),
  };
}

export function sortSystems(systems: SystemApp[]): SystemApp[] {
  return [...systems].sort((a, b) => a.order - b.order);
}

export function isValidHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function loadPortalState(): PortalState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<PortalState>;
    if (!Array.isArray(parsed.systems) || !Array.isArray(parsed.users)) {
      return createDefaultState();
    }
    if (parsed.users.length === 0) {
      return createDefaultState();
    }
    const defaultUrlById = new Map(
      DEFAULT_SYSTEMS.filter((d) => d.url.trim().length > 0).map((d) => [
        d.id,
        d.url,
      ]),
    );
    return {
      systems: sortSystems(parsed.systems).map((item, idx) => ({
        ...item,
        url: item.url?.trim() ? item.url : (defaultUrlById.get(item.id) ?? ''),
        order: idx,
        active: item.active !== false,
      })),
      users: parsed.users.map((user) => ({
        ...user,
        allowedSystemIds: Array.isArray(user.allowedSystemIds)
          ? user.allowedSystemIds
          : [],
      })),
    };
  } catch {
    return createDefaultState();
  }
}

export function savePortalState(state: PortalState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function loadSessionUserId(): string | null {
  try {
    return window.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function saveSessionUserId(userId: string | null): void {
  try {
    if (userId) {
      window.localStorage.setItem(SESSION_KEY, userId);
    } else {
      window.localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage quota errors silently
  }
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function getVisibleSystemsForUser(
  systems: SystemApp[],
  user: UserAccount,
): SystemApp[] {
  const ordered = sortSystems(systems).filter((s) => s.active);
  if (user.role === 'admin') {
    return ordered;
  }
  const allowed = new Set(user.allowedSystemIds);
  return ordered.filter((s) => allowed.has(s.id));
}
