import React, { useState } from 'react';
import {
  Download,
  EyeOff,
  Keyboard,
  Palette,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  AccentTheme,
  BackgroundDim,
  BackgroundMode,
  DEFAULT_HUB_SETTINGS,
  HubSettings,
  PageSizeOption,
  TAB_CLOAK_PRESETS,
  TabCloakPreset,
} from '../types/settings';

interface SettingsSectionProps {
  settings: HubSettings;
  onUpdateSettings: (patch: Partial<HubSettings>) => void;
  onResetSettings: () => void;
  favoritesCount: number;
  recentsCount: number;
  customCount: number;
  onClearRecents: () => void;
  onClearFavorites: () => void;
  onClearCustomItems: () => void;
}

const ACCENT_OPTIONS: { id: AccentTheme; label: string; swatchClass: string }[] = [
  { id: 'violet', label: 'Royal Violet', swatchClass: 'bg-[#8b5cf6]' },
  { id: 'indigo', label: 'Cosmic Indigo', swatchClass: 'bg-[#6366f1]' },
  { id: 'fuchsia', label: 'Orchid Pink', swatchClass: 'bg-[#d946ef]' },
  { id: 'cyan', label: 'Electric Cyan', swatchClass: 'bg-[#06b6d4]' },
];

const PANIC_KEY_PRESETS = [
  { key: '`', label: '~ / Backtick' },
  { key: 'Escape', label: 'Escape' },
  { key: ']', label: '] Bracket' },
  { key: 'F9', label: 'F9' },
];

const PANIC_URL_PRESETS = [
  { label: 'Google Classroom', url: 'https://classroom.google.com' },
  { label: 'Google Drive', url: 'https://drive.google.com' },
  { label: 'Khan Academy', url: 'https://www.khanacademy.org' },
  { label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Main_Page' },
];

function isValidHttpUrl(value: string): boolean {
  if (!value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  settings,
  onUpdateSettings,
  onResetSettings,
  favoritesCount,
  recentsCount,
  customCount,
  onClearRecents,
  onClearFavorites,
  onClearCustomItems,
}) => {
  const [confirmClearFavs, setConfirmClearFavs] = useState(false);
  const [confirmClearCustom, setConfirmClearCustom] = useState(false);
  const [panicUrlDraft, setPanicUrlDraft] = useState(settings.panicUrl);
  const [panicUrlError, setPanicUrlError] = useState('');
  const [faviconDraft, setFaviconDraft] = useState(settings.customFaviconUrl);
  const [faviconError, setFaviconError] = useState('');
  const [bgInputDraft, setBgInputDraft] = useState(settings.customBackgroundSrc);
  const [bgInputError, setBgInputError] = useState('');

  const handleSelectPreset = (preset: TabCloakPreset) => {
    if (preset === 'custom') {
      onUpdateSettings({ tabCloakPreset: 'custom' });
      return;
    }
    onUpdateSettings({
      tabCloakPreset: preset,
      customTabTitle: TAB_CLOAK_PRESETS[preset].title,
    });
  };

  const handleSavePanicUrl = () => {
    const trimmed = panicUrlDraft.trim();
    if (!isValidHttpUrl(trimmed)) {
      setPanicUrlError('Enter a valid https:// or http:// URL.');
      return;
    }
    setPanicUrlError('');
    onUpdateSettings({ panicUrl: trimmed });
  };

  const handleSaveFavicon = () => {
    const trimmed = faviconDraft.trim();
    if (trimmed && !isValidHttpUrl(trimmed)) {
      setFaviconError('Enter a valid https:// image URL or leave blank.');
      return;
    }
    setFaviconError('');
    onUpdateSettings({
      tabCloakPreset: 'custom',
      customFaviconUrl: trimmed,
    });
  };

  const handleSaveCustomBackground = () => {
    const raw = bgInputDraft.trim();
    if (!raw) {
      setBgInputError('Paste a URL or <iframe> embed tag.');
      return;
    }

    let extracted = raw;
    if (raw.toLowerCase().includes('<iframe')) {
      const match = raw.match(/src=["']([^"']+)["']/i);
      if (!match || !match[1]) {
        setBgInputError('Your <iframe> tag needs a valid src attribute.');
        return;
      }
      extracted = match[1].replace(/&amp;/g, '&').trim();
    } else {
      extracted = raw.replace(/&amp;/g, '&').trim();
    }

    if (!(extracted.startsWith('/') || isValidHttpUrl(extracted))) {
      setBgInputError('Enter a valid https:// URL, /backgrounds/... path, or <iframe> tag.');
      return;
    }

    setBgInputError('');
    setBgInputDraft(extracted);
    onUpdateSettings({
      backgroundMode: 'custom',
      customBackgroundSrc: extracted,
    });
  };

  const handleDownloadSettings = () => {
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'atayz-hub-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-label="Settings" className="space-y-8">
      {/* Header Banner */}
      <div className="rounded-2xl border border-violet-300/18 bg-gradient-to-br from-[#181332] via-[#120e24] to-[#0f0c1e] p-7 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <div>
          <p className="text-xs font-medium text-violet-300">
            Preferences &amp; Privacy <span aria-hidden="true">·</span> Saved Locally in Browser
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#f5f3ff]">
            Settings
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#b8b0d8] leading-relaxed">
            Configure Tab Cloak disguises, Panic Key shortcuts, visual themes, catalog behavior, and your saved browser data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDownloadSettings}
            className="inline-flex items-center gap-2 rounded-xl border border-violet-300/22 bg-[#1c1733] px-4 py-2.5 text-sm font-semibold text-[#f5f3ff] hover:bg-[#272047] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export Settings</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onResetSettings();
              setPanicUrlDraft(DEFAULT_HUB_SETTINGS.panicUrl);
              setFaviconDraft('');
              setBgInputDraft('');
              setPanicUrlError('');
              setFaviconError('');
              setBgInputError('');
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(124,58,237,0.38)] hover:from-violet-500 hover:to-purple-500 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Tab Cloak */}
        <div className="rounded-2xl border border-violet-300/16 bg-[#120e24]/95 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-violet-300/12 pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1e1838] border border-violet-300/16 text-violet-300">
                <EyeOff className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-[#f5f3ff]">Tab Cloak</h2>
                <p className="text-xs text-[#a59ec9]">
                  Disguise the browser tab title and icon
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(Object.keys(TAB_CLOAK_PRESETS) as Exclude<TabCloakPreset, 'custom'>[]).map((key) => {
              const preset = TAB_CLOAK_PRESETS[key];
              const active = settings.tabCloakPreset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectPreset(key)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-[0_4px_14px_rgba(124,58,237,0.38)]'
                      : 'border border-violet-300/16 bg-[#191433] text-[#c4b5fd] hover:bg-[#231c45] hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSelectPreset('custom')}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                settings.tabCloakPreset === 'custom'
                  ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-[0_4px_14px_rgba(124,58,237,0.38)]'
                  : 'border border-violet-300/16 bg-[#191433] text-[#c4b5fd] hover:bg-[#231c45] hover:text-white'
              }`}
            >
              Custom
            </button>
          </div>

          <div className="space-y-4 pt-1">
            <div>
              <label htmlFor="cloak-title-input" className="block text-xs font-semibold text-[#c4b5fd] mb-1.5">
                Browser Tab Title
              </label>
              <input
                id="cloak-title-input"
                type="text"
                value={settings.customTabTitle}
                onChange={(e) =>
                  onUpdateSettings({
                    tabCloakPreset: 'custom',
                    customTabTitle: e.target.value,
                  })
                }
                placeholder="e.g. Research Notes - Google Docs"
                className="w-full rounded-xl border border-violet-300/20 bg-[#080612] px-3.5 py-2.5 text-sm text-[#f5f3ff] placeholder-[#736b99] focus:border-violet-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cloak-favicon-input" className="block text-xs font-semibold text-[#c4b5fd] mb-1.5">
                Custom Favicon URL (Optional)
              </label>
              <div className="flex gap-2">
                <input
                  id="cloak-favicon-input"
                  type="url"
                  value={faviconDraft}
                  onChange={(e) => setFaviconDraft(e.target.value)}
                  placeholder="https://example.com/favicon.ico"
                  className="flex-1 rounded-xl border border-violet-300/20 bg-[#080612] px-3.5 py-2.5 text-sm text-[#f5f3ff] placeholder-[#736b99] focus:border-violet-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveFavicon}
                  className="rounded-xl border border-violet-300/22 bg-[#1c1733] px-4 py-2 text-xs font-semibold text-[#f5f3ff] hover:bg-[#272047] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Apply Icon
                </button>
              </div>
              {faviconError && (
                <p role="alert" className="mt-1.5 text-xs text-rose-300">
                  {faviconError}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 2. Panic Key */}
        <div className="rounded-2xl border border-violet-300/16 bg-[#120e24]/95 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-violet-300/12 pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1e1838] border border-violet-300/16 text-violet-300">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-[#f5f3ff]">Panic Key</h2>
                <p className="text-xs text-[#a59ec9]">
                  Instantly redirect to a safe page with one keystroke
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={settings.panicEnabled}
              onClick={() => onUpdateSettings({ panicEnabled: !settings.panicEnabled })}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                settings.panicEnabled
                  ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white'
                  : 'border border-violet-300/20 bg-[#191433] text-[#a59ec9] hover:text-white'
              }`}
            >
              {settings.panicEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#c4b5fd] mb-2 flex items-center gap-1.5">
              <Keyboard className="h-3.5 w-3.5 text-violet-400" />
              <span>Trigger Key</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {PANIC_KEY_PRESETS.map((item) => {
                const active = settings.panicKey === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onUpdateSettings({ panicKey: item.key })}
                    className={`rounded-xl px-3.5 py-2 font-mono text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-[0_4px_14px_rgba(124,58,237,0.38)]'
                        : 'border border-violet-300/16 bg-[#191433] text-[#c4b5fd] hover:bg-[#231c45] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#c4b5fd]">Redirect Destination</p>
            <div className="flex flex-wrap gap-2">
              {PANIC_URL_PRESETS.map((dest) => {
                const active = settings.panicUrl === dest.url;
                return (
                  <button
                    key={dest.url}
                    type="button"
                    onClick={() => {
                      setPanicUrlDraft(dest.url);
                      setPanicUrlError('');
                      onUpdateSettings({ panicUrl: dest.url });
                    }}
                    className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border border-violet-400 bg-violet-600/25 text-white'
                        : 'border border-violet-300/14 bg-[#191433] text-[#a59ec9] hover:text-white'
                    }`}
                  >
                    {dest.label}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={panicUrlDraft}
                onChange={(e) => setPanicUrlDraft(e.target.value)}
                placeholder="https://classroom.google.com"
                aria-label="Panic redirect URL"
                className="flex-1 rounded-xl border border-violet-300/20 bg-[#080612] px-3.5 py-2.5 text-sm text-[#f5f3ff] placeholder-[#736b99] focus:border-violet-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSavePanicUrl}
                className="rounded-xl border border-violet-300/22 bg-[#1c1733] px-4 py-2 text-xs font-semibold text-[#f5f3ff] hover:bg-[#272047] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Save URL
              </button>
            </div>
            {panicUrlError && (
              <p role="alert" className="text-xs text-rose-300">
                {panicUrlError}
              </p>
            )}
            <p className="text-[11px] text-[#a59ec9]">
              Press <span className="font-mono text-violet-300">{settings.panicKey}</span> anytime outside text boxes to redirect immediately.
            </p>
          </div>
        </div>

        {/* 3. Appearance & Catalog Behavior */}
        <div className="rounded-2xl border border-violet-300/16 bg-[#120e24]/95 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-5">
          <div className="flex items-center gap-3 border-b border-violet-300/12 pb-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1e1838] border border-violet-300/16 text-violet-300">
              <Palette className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[#f5f3ff]">Look &amp; Experience</h2>
              <p className="text-xs text-[#a59ec9]">
                Customize ambient glow, motion, and catalog density
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#c4b5fd] mb-2">Theme Color</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ACCENT_OPTIONS.map((opt) => {
                const active = settings.accentTheme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ accentTheme: opt.id })}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'border-violet-400 bg-violet-600/25 text-white'
                        : 'border-violet-300/14 bg-[#191433] text-[#c4b5fd] hover:bg-[#231c45]'
                    }`}
                  >
                    <span className={`h-3 w-3 rounded-full shrink-0 ${opt.swatchClass}`} />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#c4b5fd]">Background Scene</p>
              {settings.backgroundMode !== 'default' && (
                <div className="inline-flex items-center gap-1 rounded-lg border border-violet-300/14 bg-[#0b0818] p-0.5">
                  {(
                    [
                      [25, 'Light'],
                      [45, 'Balanced'],
                      [65, 'Dark'],
                    ] as [BackgroundDim, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => onUpdateSettings({ backgroundDim: val })}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                        settings.backgroundDim === val
                          ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white'
                          : 'text-[#a59ec9] hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'default', label: 'Obsidian Glow', sub: 'Default theme' },
                  { id: 'snowfall', label: 'Heavy Snowfall', sub: 'Live night cabin' },
                  { id: 'blue-orbs', label: 'Blue Orbs', sub: '4K motion loop' },
                  { id: 'custom', label: 'Custom Iframe', sub: 'Any URL or tag' },
                ] as { id: BackgroundMode; label: string; sub: string }[]
              ).map((bg) => {
                const active = settings.backgroundMode === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => onUpdateSettings({ backgroundMode: bg.id })}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-violet-400 bg-violet-600/25 text-white'
                        : 'border-violet-300/14 bg-[#191433] text-[#c4b5fd] hover:bg-[#231c45]'
                    }`}
                  >
                    <p className="text-xs font-semibold truncate">{bg.label}</p>
                    <p className="text-[11px] text-[#a59ec9] truncate">{bg.sub}</p>
                  </button>
                );
              })}
            </div>

            {settings.backgroundMode === 'custom' && (
              <div className="space-y-1.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={bgInputDraft}
                    onChange={(e) => setBgInputDraft(e.target.value)}
                    placeholder="Paste background URL or <iframe> tag..."
                    aria-label="Custom background iframe URL"
                    className="flex-1 rounded-xl border border-violet-300/20 bg-[#080612] px-3.5 py-2 text-xs text-[#f5f3ff] placeholder-[#736b99] focus:border-violet-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveCustomBackground}
                    className="rounded-xl border border-violet-300/22 bg-[#1c1733] px-3.5 py-2 text-xs font-semibold text-[#f5f3ff] hover:bg-[#272047] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {bgInputError && (
                  <p role="alert" className="text-xs text-rose-300">
                    {bgInputError}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={settings.showBackdropGrid}
              onClick={() => onUpdateSettings({ showBackdropGrid: !settings.showBackdropGrid })}
              className="flex items-center justify-between rounded-xl border border-violet-300/16 bg-[#17122d] px-4 py-3 text-left hover:border-violet-400/40 cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-[#f5f3ff]">Backdrop Grid</p>
                <p className="text-[11px] text-[#a59ec9]">Subtle architectural grid</p>
              </div>
              <span className="text-xs font-semibold text-violet-300">
                {settings.showBackdropGrid ? 'On' : 'Off'}
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={settings.reducedMotion}
              onClick={() => onUpdateSettings({ reducedMotion: !settings.reducedMotion })}
              className="flex items-center justify-between rounded-xl border border-violet-300/16 bg-[#17122d] px-4 py-3 text-left hover:border-violet-400/40 cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-[#f5f3ff]">Reduce Motion</p>
                <p className="text-[11px] text-[#a59ec9]">Minimize animations</p>
              </div>
              <span className="text-xs font-semibold text-violet-300">
                {settings.reducedMotion ? 'On' : 'Off'}
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={settings.showRecents}
              onClick={() => onUpdateSettings({ showRecents: !settings.showRecents })}
              className="flex items-center justify-between rounded-xl border border-violet-300/16 bg-[#17122d] px-4 py-3 text-left hover:border-violet-400/40 cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-[#f5f3ff]">Jump Back In Strip</p>
                <p className="text-[11px] text-[#a59ec9]">Show recent items on home</p>
              </div>
              <span className="text-xs font-semibold text-violet-300">
                {settings.showRecents ? 'On' : 'Off'}
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={settings.autoScrollToPlayer}
              onClick={() => onUpdateSettings({ autoScrollToPlayer: !settings.autoScrollToPlayer })}
              className="flex items-center justify-between rounded-xl border border-violet-300/16 bg-[#17122d] px-4 py-3 text-left hover:border-violet-400/40 cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-[#f5f3ff]">Auto-Scroll Player</p>
                <p className="text-[11px] text-[#a59ec9]">Jump to stage on launch</p>
              </div>
              <span className="text-xs font-semibold text-violet-300">
                {settings.autoScrollToPlayer ? 'On' : 'Off'}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div>
              <p className="text-xs font-semibold text-[#c4b5fd] mb-1.5">Catalog Cards Per Page</p>
              <div className="inline-flex items-center gap-1 rounded-xl border border-violet-300/14 bg-[#0b0818] p-1">
                {([24, 48, 96] as PageSizeOption[]).map((count) => {
                  const active = settings.pageSize === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => onUpdateSettings({ pageSize: count })}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold tabular-nums transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white'
                          : 'text-[#b8b0d8] hover:text-white'
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#c4b5fd] mb-1.5">Browser Default Engine</p>
              <div className="inline-flex items-center gap-1 rounded-xl border border-violet-300/14 bg-[#0b0818] p-1">
                {(['bing', 'wikipedia'] as const).map((engine) => {
                  const active = settings.defaultSearchEngine === engine;
                  return (
                    <button
                      key={engine}
                      type="button"
                      onClick={() => onUpdateSettings({ defaultSearchEngine: engine })}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white'
                          : 'text-[#b8b0d8] hover:text-white'
                      }`}
                    >
                      {engine}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 4. Data & Storage Management */}
        <div className="rounded-2xl border border-violet-300/16 bg-[#120e24]/95 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-5">
          <div className="flex items-center gap-3 border-b border-violet-300/12 pb-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1e1838] border border-violet-300/16 text-violet-300">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[#f5f3ff]">Local Data &amp; Storage</h2>
              <p className="text-xs text-[#a59ec9]">
                Manage locally saved history, favorites, and custom iframes
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 border-b border-violet-300/12 pb-5">
            <div>
              <p className="font-display text-2xl font-bold text-[#f5f3ff] tabular-nums">
                {favoritesCount}
              </p>
              <p className="text-xs text-[#a59ec9]">Saved Favorites</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#f5f3ff] tabular-nums">
                {recentsCount}
              </p>
              <p className="text-xs text-[#a59ec9]">Recent History</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#f5f3ff] tabular-nums">
                {customCount}
              </p>
              <p className="text-xs text-[#a59ec9]">Custom Iframes</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-violet-300/14 bg-[#17122d] px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-[#f5f3ff]">Recently Played History</p>
                <p className="text-[11px] text-[#a59ec9]">Clears the Jump Back In list</p>
              </div>
              <button
                type="button"
                disabled={recentsCount === 0}
                onClick={onClearRecents}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300/20 bg-[#221b40] px-3 py-1.5 text-xs font-semibold text-[#e9e3ff] hover:bg-[#2c2352] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear History</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-violet-300/14 bg-[#17122d] px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-[#f5f3ff]">Saved Favorites</p>
                <p className="text-[11px] text-[#a59ec9]">Removes all hearted games, movies, and books</p>
              </div>
              {confirmClearFavs ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClearFavorites();
                      setConfirmClearFavs(false);
                    }}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 whitespace-nowrap cursor-pointer"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearFavs(false)}
                    className="rounded-lg border border-violet-300/20 px-2.5 py-1.5 text-xs text-[#c4b5fd] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={favoritesCount === 0}
                  onClick={() => setConfirmClearFavs(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/25 bg-rose-950/35 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-900/50 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear Favorites</span>
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-violet-300/14 bg-[#17122d] px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-[#f5f3ff]">Custom Iframes</p>
                <p className="text-[11px] text-[#a59ec9]">Deletes custom embeds added via Add Iframe</p>
              </div>
              {confirmClearCustom ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClearCustomItems();
                      setConfirmClearCustom(false);
                    }}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 whitespace-nowrap cursor-pointer"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearCustom(false)}
                    className="rounded-lg border border-violet-300/20 px-2.5 py-1.5 text-xs text-[#c4b5fd] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={customCount === 0}
                  onClick={() => setConfirmClearCustom(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/25 bg-rose-950/35 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-900/50 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear Custom</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
