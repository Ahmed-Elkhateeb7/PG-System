export type UserRole = 'admin' | 'employee';

export type PortalIconName =
  | 'Users'
  | 'ShieldCheck'
  | 'Package'
  | 'Factory'
  | 'FileSpreadsheet'
  | 'ClipboardList'
  | 'BarChart3'
  | 'Truck'
  | 'Wrench'
  | 'Calendar'
  | 'DollarSign'
  | 'Layers'
  | 'Building2'
  | 'Database'
  | 'FolderKanban'
  | 'Briefcase'
  | 'Award'
  | 'Gauge'
  | 'Globe'
  | 'Settings';

export interface SystemApp {
  id: string;
  name: string;
  description: string;
  url: string;
  icon: PortalIconName;
  logoUrl?: string;
  order: number;
  active: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  role: UserRole;
  pin: string;
  allowedSystemIds: string[];
  createdAt: string;
}

export interface PortalState {
  systems: SystemApp[];
  users: UserAccount[];
}

export type ActiveView = 'home' | 'admin';
