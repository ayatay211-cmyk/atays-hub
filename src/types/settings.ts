export type TabCloakPreset = 'default' | 'classroom' | 'drive' | 'docs' | 'khan' | 'custom';
export type AccentTheme = 'violet' | 'indigo' | 'fuchsia' | 'cyan';
export type BackgroundMode = 'default' | 'snowfall' | 'blue-orbs' | 'custom';
export type BackgroundDim = 25 | 45 | 65;
export type PageSizeOption = 24 | 48 | 96;

export interface HubSettings {
  tabCloakPreset: TabCloakPreset;
  customTabTitle: string;
  customFaviconUrl: string;
  panicEnabled: boolean;
  panicKey: string;
  panicUrl: string;
  accentTheme: AccentTheme;
  backgroundMode: BackgroundMode;
  customBackgroundSrc: string;
  backgroundDim: BackgroundDim;
  showBackdropGrid: boolean;
  reducedMotion: boolean;
  showRecents: boolean;
  autoScrollToPlayer: boolean;
  pageSize: PageSizeOption;
  defaultSearchEngine: 'bing' | 'wikipedia';
}

export const DEFAULT_HUB_SETTINGS: HubSettings = {
  tabCloakPreset: 'default',
  customTabTitle: 'Atayz Hub — Unblocked Games Portal',
  customFaviconUrl: '',
  panicEnabled: false,
  panicKey: '`',
  panicUrl: 'https://classroom.google.com',
  accentTheme: 'violet',
  backgroundMode: 'default',
  customBackgroundSrc: '',
  backgroundDim: 45,
  showBackdropGrid: true,
  reducedMotion: false,
  showRecents: true,
  autoScrollToPlayer: true,
  pageSize: 48,
  defaultSearchEngine: 'bing',
};

export const TAB_CLOAK_PRESETS: Record<
  Exclude<TabCloakPreset, 'custom'>,
  { label: string; title: string; iconSvg: string }
> = {
  default: {
    label: 'Default (Atayz Hub)',
    title: 'Atayz Hub — Unblocked Games Portal',
    iconSvg:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#7c3aed"/><polygon points="9,7 17,12 9,17" fill="#ffffff"/></svg>'
      ),
  },
  classroom: {
    label: 'Google Classroom',
    title: 'Home - Classroom',
    iconSvg:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="4" fill="#1e8e3e"/><rect x="4" y="6" width="16" height="12" rx="1.5" fill="#fbbc04"/><circle cx="12" cy="11" r="2.2" fill="#ffffff"/><path d="M8 16c0-1.8 1.8-2.8 4-2.8s4 1 4 2.8" fill="#ffffff"/></svg>'
      ),
  },
  drive: {
    label: 'Google Drive',
    title: 'My Drive - Google Drive',
    iconSvg:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#ffffff"/><polygon points="8,4 16,4 21,13 13,13" fill="#fbbc04"/><polygon points="3,13 8,4 12,11 7,20" fill="#34a853"/><polygon points="7,20 11,13 21,13 17,20" fill="#4285f4"/></svg>'
      ),
  },
  docs: {
    label: 'Google Docs',
    title: 'Untitled document - Google Docs',
    iconSvg:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2.5" fill="#4285f4"/><rect x="7" y="8" width="10" height="1.8" fill="#ffffff"/><rect x="7" y="12" width="10" height="1.8" fill="#ffffff"/><rect x="7" y="16" width="7" height="1.8" fill="#ffffff"/></svg>'
      ),
  },
  khan: {
    label: 'Khan Academy',
    title: 'Dashboard | Khan Academy',
    iconSvg:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#1865f2"/><path d="M12 5l6 3.5v7L12 19l-6-3.5v-7L12 5z" fill="#14bf96"/></svg>'
      ),
  },
};
