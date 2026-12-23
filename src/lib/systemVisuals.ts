import type {SystemApp} from '../types';

export const WAVES_BG_SRC =
  '/assets/aistudio/IMG-20261224-WA0010_9727be5c.jpg';

export const DEPARTMENT_LOGOS = {
  hr: '/assets/aistudio/IMG-20261224-WA0011_9846448d.jpg',
  quality: '/assets/aistudio/IMG-20261224-WA0012_74823d13.jpg',
  production: '/assets/aistudio/IMG-20261224-WA0013_45be4d90.jpg',
} as const;

const SYSTEM_LOGO_BY_ID: Record<string, string> = {
  'smart-hr': DEPARTMENT_LOGOS.hr,
  quality: DEPARTMENT_LOGOS.quality,
  'production-inventory': DEPARTMENT_LOGOS.production,
};

export function getSystemLogo(system: SystemApp): string | undefined {
  if (system.logoUrl && system.logoUrl.trim()) {
    return system.logoUrl.trim();
  }
  const byId = SYSTEM_LOGO_BY_ID[system.id];
  if (byId) return byId;

  const lower = system.name.toLowerCase();
  if (
    lower.includes('hr') ||
    lower.includes('الموارد البشرية') ||
    lower.includes('موارد بشرية')
  ) {
    return DEPARTMENT_LOGOS.hr;
  }
  if (lower.includes('quality') || lower.includes('الجودة') || lower.includes('جودة')) {
    return DEPARTMENT_LOGOS.quality;
  }
  if (
    lower.includes('الإنتاج') ||
    lower.includes('انتاج') ||
    lower.includes('production') ||
    lower.includes('المخازن') ||
    lower.includes('المنتج')
  ) {
    return DEPARTMENT_LOGOS.production;
  }
  return undefined;
}
