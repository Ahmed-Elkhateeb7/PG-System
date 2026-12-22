import type {ComponentType} from 'react';
import {
  Award,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  ClipboardList,
  Database,
  DollarSign,
  Factory,
  FileSpreadsheet,
  FolderKanban,
  Gauge,
  Globe,
  Layers,
  Package,
  Settings,
  ShieldCheck,
  Truck,
  Users,
  Wrench,
} from 'lucide-react';
import type {PortalIconName} from '../types';

export interface IconOption {
  name: PortalIconName;
  label: string;
  Component: ComponentType<{className?: string; strokeWidth?: number}>;
}

export const ICON_OPTIONS: IconOption[] = [
  {name: 'Users', label: 'الموظفون', Component: Users},
  {name: 'ShieldCheck', label: 'الجودة', Component: ShieldCheck},
  {name: 'Package', label: 'المنتجات والمخازن', Component: Package},
  {name: 'Factory', label: 'الإنتاج والمصنع', Component: Factory},
  {name: 'FileSpreadsheet', label: 'الجداول', Component: FileSpreadsheet},
  {name: 'ClipboardList', label: 'المهام والطلبات', Component: ClipboardList},
  {name: 'BarChart3', label: 'التقارير', Component: BarChart3},
  {name: 'Truck', label: 'الشحن والتوريد', Component: Truck},
  {name: 'Wrench', label: 'الصيانة', Component: Wrench},
  {name: 'Calendar', label: 'الجداول الزمنية', Component: Calendar},
  {name: 'DollarSign', label: 'المالية', Component: DollarSign},
  {name: 'Layers', label: 'الأقسام', Component: Layers},
  {name: 'Building2', label: 'الإدارة', Component: Building2},
  {name: 'Database', label: 'البيانات', Component: Database},
  {name: 'FolderKanban', label: 'المشاريع', Component: FolderKanban},
  {name: 'Briefcase', label: 'الأعمال', Component: Briefcase},
  {name: 'Award', label: 'الاعتماد', Component: Award},
  {name: 'Gauge', label: 'الأداء', Component: Gauge},
  {name: 'Globe', label: 'بوابة خارجية', Component: Globe},
  {name: 'Settings', label: 'الإعدادات', Component: Settings},
];

const ICON_MAP: Record<
  PortalIconName,
  ComponentType<{className?: string; strokeWidth?: number}>
> = ICON_OPTIONS.reduce(
  (acc, item) => {
    acc[item.name] = item.Component;
    return acc;
  },
  {} as Record<
    PortalIconName,
    ComponentType<{className?: string; strokeWidth?: number}>
  >,
);

export function SystemIcon({
  name,
  className = 'w-6 h-6',
  strokeWidth = 1.75,
}: {
  name: PortalIconName;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = ICON_MAP[name] ?? Package;
  return <Icon className={className} strokeWidth={strokeWidth} />;
}
