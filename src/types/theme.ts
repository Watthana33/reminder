export type ThemeId = 'mint' | 'purple' | 'sky' | 'blue';

export interface ThemeConfig {
  id: ThemeId;
  label: string;
  thaiLabel: string;
  swatch: string;
  heroImage: string;
  heroScrim: string;
  heroRingColor: string;
  logoGradFrom: string;
  logoGradMid: string;
  logoGradTo: string;
  logoDotFrom: string;
  logoDotTo: string;
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  mint: {
    id: 'mint',
    label: 'Mint',
    thaiLabel: 'เขียวมิ้นต์',
    swatch: '#56DC8F',
    heroImage: '/images/hero-banner-mint.jpg',
    heroScrim: 'from-[#0B3B28]/85 via-[#136544]/50 to-[#0B3B28]/20',
    heroRingColor: '#56DC8F',
    logoGradFrom: '#56DC8F',
    logoGradMid: '#22B567',
    logoGradTo: '#0F7A43',
    logoDotFrom: '#DFC276',
    logoDotTo: '#C8A858',
  },
  purple: {
    id: 'purple',
    label: 'Purple',
    thaiLabel: 'ม่วงลาเวนเดอร์',
    swatch: '#7C3AED',
    heroImage: '/images/hero-banner.jpg',
    heroScrim: 'from-[#4338CA]/80 via-[#6D28D9]/45 to-[#312E81]/20',
    heroRingColor: '#10B981',
    logoGradFrom: '#9333EA',
    logoGradMid: '#7C3AED',
    logoGradTo: '#6366F1',
    logoDotFrom: '#DDD6FE',
    logoDotTo: '#A78BFA',
  },
  sky: {
    id: 'sky',
    label: 'Sky',
    thaiLabel: 'ฟ้าสกาย',
    swatch: '#38BDF8',
    heroImage: '/images/hero-banner-sky.jpg',
    heroScrim: 'from-[#0369A1]/80 via-[#0284C7]/45 to-[#0C4A6E]/20',
    heroRingColor: '#0EA5E9',
    logoGradFrom: '#38BDF8',
    logoGradMid: '#0EA5E9',
    logoGradTo: '#0284C7',
    logoDotFrom: '#BAE6FD',
    logoDotTo: '#38BDF8',
  },
  blue: {
    id: 'blue',
    label: 'Blue',
    thaiLabel: 'น้ำเงินเข้ม',
    swatch: '#2563EB',
    heroImage: '/images/hero-banner-blue.jpg',
    heroScrim: 'from-[#1E3A8A]/85 via-[#1D4ED8]/50 to-[#172554]/25',
    heroRingColor: '#3B82F6',
    logoGradFrom: '#60A5FA',
    logoGradMid: '#2563EB',
    logoGradTo: '#1E40AF',
    logoDotFrom: '#BFDBFE',
    logoDotTo: '#60A5FA',
  },
};

export const THEME_LIST: ThemeConfig[] = [
  THEMES.mint,
  THEMES.purple,
  THEMES.sky,
  THEMES.blue,
];

const THEME_STORAGE_KEY = 'reminder_theme_v1';

export function loadSavedTheme(): ThemeId {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
    if (saved && saved in THEMES) return saved;
  } catch {
    // ignore
  }
  return 'mint';
}

export function saveTheme(theme: ThemeId): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore
  }
}
