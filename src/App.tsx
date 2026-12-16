import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Film, Heart, Play, Search, Shuffle, Trash2 } from 'lucide-react';
import { Header, NavSection } from './components/Header';
import { BottomDock } from './components/BottomDock';
import { GameCoverVisual } from './components/GameCoverVisual';
import { GamePlayerStage } from './components/GamePlayerStage';
import { AddGameModal } from './components/AddGameModal';
import { JsonCatalogSection } from './components/JsonCatalogSection';
import { SoundboardSection } from './components/SoundboardSection';
import { BrowserSection } from './components/BrowserSection';
import { SettingsSection } from './components/SettingsSection';
import {
  BooksCatalog,
  GameCategory,
  GameEntry,
  GamesCatalog,
  MoviesCatalog,
  SoundboardCatalog,
  SoundPadEntry,
} from './types/game';
import {
  DEFAULT_HUB_SETTINGS,
  HubSettings,
  TAB_CLOAK_PRESETS,
} from './types/settings';

const FAVORITES_KEY = 'atayz_hub_favorites';
const RECENT_KEY = 'atayz_hub_recent';
const CUSTOM_GAMES_KEY = 'atayz_hub_custom_games_v2';
const SETTINGS_KEY = 'atayz_hub_settings_v1';

const HERO_IMAGE = '/src/assets/images/atayz_hero_spotlight_1797455707564.jpg';

const GAME_CATEGORY_TABS: ('All' | GameCategory)[] = [
  'All',
  'Arcade',
  'Port',
  'Flash',
  'Emulator',
  'FNF',
  'Tools',
  'Custom',
];

const BOOK_CATEGORY_TABS: ('All' | GameCategory)[] = ['All', 'Books', 'Manga'];

function readStoredIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function readCustomGames(): GameEntry[] {
  try {
    const raw = localStorage.getItem(CUSTOM_GAMES_KEY);
    return raw ? (JSON.parse(raw) as GameEntry[]) : [];
  } catch {
    return [];
  }
}

function readStoredSettings(): HubSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_HUB_SETTINGS;
    return { ...DEFAULT_HUB_SETTINGS, ...(JSON.parse(raw) as Partial<HubSettings>) };
  } catch {
    return DEFAULT_HUB_SETTINGS;
  }
}

function applyFaviconHref(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.href = href;
}

export default function App() {
  const [baseGames, setBaseGames] = useState<GameEntry[]>([]);
  const [movieItems, setMovieItems] = useState<GameEntry[]>([]);
  const [libraryItems, setLibraryItems] = useState<GameEntry[]>([]);
  const [soundPortals, setSoundPortals] = useState<GameEntry[]>([]);
  const [soundPads, setSoundPads] = useState<SoundPadEntry[]>([]);
  const [customItems, setCustomItems] = useState<GameEntry[]>(() => readCustomGames());
  const [favorites, setFavorites] = useState<string[]>(() => readStoredIds(FAVORITES_KEY));
  const [recentIds, setRecentIds] = useState<string[]>(() => readStoredIds(RECENT_KEY));
  const [settings, setSettings] = useState<HubSettings>(() => readStoredSettings());

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [activeSection, setActiveSection] = useState<NavSection>('catalog');
  const [selectedCategory, setSelectedCategory] = useState<'All' | GameCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState<number>(() => readStoredSettings().pageSize);
  const [activeGame, setActiveGame] = useState<GameEntry | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const loadCatalog = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [gamesRes, moviesRes, booksRes, soundRes] = await Promise.all([
        fetch(`${import.meta.env.BASE_URL}games.json`, { cache: 'no-store' }),
        fetch(`${import.meta.env.BASE_URL}movies.json`, { cache: 'no-store' }),
        fetch(`${import.meta.env.BASE_URL}books.json`, { cache: 'no-store' }),
        fetch(`${import.meta.env.BASE_URL}soundboard.json`, { cache: 'no-store' }),
      ]);
      if (!gamesRes.ok) throw new Error(`HTTP ${gamesRes.status}`);
      const gamesData = (await gamesRes.json()) as GamesCatalog;
      setBaseGames(Array.isArray(gamesData.games) ? gamesData.games : []);

      if (moviesRes.ok) {
        const moviesData = (await moviesRes.json()) as MoviesCatalog;
        setMovieItems(Array.isArray(moviesData.movies) ? moviesData.movies : []);
      }

      if (booksRes.ok) {
        const booksData = (await booksRes.json()) as BooksCatalog;
        setLibraryItems(Array.isArray(booksData.library) ? booksData.library : []);
      }

      if (soundRes.ok) {
        const soundData = (await soundRes.json()) as SoundboardCatalog;
        setSoundPortals(Array.isArray(soundData.portals) ? soundData.portals : []);
        setSoundPads(Array.isArray(soundData.sounds) ? soundData.sounds : []);
      }
    } catch {
      setLoadError('Unable to load /games.json. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
    try {
      localStorage.removeItem('atayz_hub_custom_games');
    } catch {
      // Ignore storage cleanup errors
    }
  }, []);

  useEffect(() => {
    setVisibleLimit(settings.pageSize);
    setSelectedCategory('All');
  }, [activeSection, settings.pageSize]);

  useEffect(() => {
    setVisibleLimit(settings.pageSize);
  }, [selectedCategory, searchQuery, settings.pageSize]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }

    const preset =
      settings.tabCloakPreset !== 'custom'
        ? TAB_CLOAK_PRESETS[settings.tabCloakPreset]
        : null;
    const resolvedTitle = preset ? preset.title : settings.customTabTitle.trim() || 'Atayz Hub';
    document.title = resolvedTitle;

    if (preset) {
      applyFaviconHref(preset.iconSvg);
    } else if (settings.customFaviconUrl && /^https?:\/\//i.test(settings.customFaviconUrl)) {
      applyFaviconHref(settings.customFaviconUrl);
    } else {
      applyFaviconHref(TAB_CLOAK_PRESETS.default.iconSvg);
    }

    document.documentElement.dataset.accent = settings.accentTheme;
    document.documentElement.classList.toggle('reduce-motion', settings.reducedMotion);
  }, [settings]);

  useEffect(() => {
    if (!settings.panicEnabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.key === settings.panicKey) {
        try {
          const parsed = new URL(settings.panicUrl);
          if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            window.location.replace(parsed.href);
          }
        } catch {
          // Ignore malformed panic destination URL
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settings.panicEnabled, settings.panicKey, settings.panicUrl]);

  const allEntries = useMemo(
    () => [...customItems, ...baseGames, ...movieItems, ...libraryItems],
    [customItems, baseGames, movieItems, libraryItems]
  );

  const gamesOnly = useMemo(
    () => [
      ...customItems.filter(
        (i) => i.category !== 'Books' && i.category !== 'Manga' && i.category !== 'Movies'
      ),
      ...baseGames,
    ],
    [customItems, baseGames]
  );

  const moviesOnly = useMemo(
    () => [
      ...customItems.filter((i) => i.category === 'Movies'),
      ...movieItems,
    ],
    [customItems, movieItems]
  );

  const booksAndMangaOnly = useMemo(
    () => [
      ...customItems.filter((i) => i.category === 'Books' || i.category === 'Manga'),
      ...libraryItems,
    ],
    [customItems, libraryItems]
  );

  const launchItem = (item: GameEntry) => {
    setActiveGame(item);
    setActiveSection((prev) => (prev === 'json' || prev === 'settings' ? 'catalog' : prev));
    setRecentIds((prev) => {
      const next = [item.id, ...prev.filter((id) => id !== item.id)].slice(0, 24);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      return next;
    });
    if (settings.autoScrollToPlayer) {
      window.scrollTo({ top: 0, behavior: settings.reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const updateSettings = (patch: Partial<HubSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_HUB_SETTINGS);
  };

  const clearRecents = () => {
    setRecentIds([]);
    localStorage.removeItem(RECENT_KEY);
  };

  const clearFavorites = () => {
    setFavorites([]);
    localStorage.removeItem(FAVORITES_KEY);
  };

  const clearCustomItems = () => {
    setCustomItems([]);
    localStorage.removeItem(CUSTOM_GAMES_KEY);
    if (activeGame?.isCustom) setActiveGame(null);
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleAddGame = (item: GameEntry) => {
    setCustomItems((prev) => {
      const next = [item, ...prev];
      localStorage.setItem(CUSTOM_GAMES_KEY, JSON.stringify(next));
      return next;
    });
    if (item.category === 'Books' || item.category === 'Manga') {
      setActiveSection('books');
    } else if (item.category === 'Movies') {
      setActiveSection('movies');
    }
    launchItem(item);
  };

  const handleDeleteCustomGame = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCustomItems((prev) => {
      const next = prev.filter((g) => g.id !== id);
      localStorage.setItem(CUSTOM_GAMES_KEY, JSON.stringify(next));
      return next;
    });
    if (activeGame?.id === id) setActiveGame(null);
  };

  const handlePlayRandom = () => {
    const poolSource =
      activeSection === 'books'
        ? booksAndMangaOnly
        : activeSection === 'movies'
        ? moviesOnly
        : gamesOnly;
    if (poolSource.length === 0) return;
    const pool = activeGame ? poolSource.filter((g) => g.id !== activeGame.id) : poolSource;
    const pick = pool[Math.floor(Math.random() * pool.length)] || poolSource[0];
    launchItem(pick);
  };

  const filteredEntries = useMemo(() => {
    let list: GameEntry[] = [];

    if (activeSection === 'books') {
      list = booksAndMangaOnly;
    } else if (activeSection === 'movies') {
      list = moviesOnly;
    } else if (activeSection === 'favorites') {
      list = allEntries.filter((g) => favorites.includes(g.id));
    } else {
      list = gamesOnly;
    }

    if (selectedCategory !== 'All') {
      list = list.filter((g) => g.category === selectedCategory);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q)
      );
    }

    return list;
  }, [activeSection, booksAndMangaOnly, moviesOnly, allEntries, favorites, gamesOnly, selectedCategory, searchQuery]);

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleLimit),
    [filteredEntries, visibleLimit]
  );

  const featuredGame = useMemo(
    () => gamesOnly.find((g) => g.featured) || gamesOnly[0] || null,
    [gamesOnly]
  );

  const movyPortal = useMemo(
    () => moviesOnly.find((m) => m.id === 'movy-uk-portal') || moviesOnly[0] || null,
    [moviesOnly]
  );

  const gnBooksPortal = useMemo(
    () => booksAndMangaOnly.find((b) => b.id === 'gn-books-portal') || booksAndMangaOnly[0] || null,
    [booksAndMangaOnly]
  );

  const mangaPlusPortal = useMemo(
    () => booksAndMangaOnly.find((b) => b.id === 'mangaplus-catalog') || null,
    [booksAndMangaOnly]
  );

  const recentlyPlayedGames = useMemo(() => {
    const map = new Map(allEntries.map((g) => [g.id, g]));
    return recentIds
      .map((id) => map.get(id))
      .filter((g): g is GameEntry => Boolean(g))
      .slice(0, 4);
  }, [allEntries, recentIds]);

  const availableCategories = useMemo(() => {
    if (activeSection === 'books') return BOOK_CATEGORY_TABS;
    if (activeSection === 'movies') return ['All', 'Movies'] as ('All' | GameCategory)[];
    if (activeSection === 'favorites') {
      const present = new Set(allEntries.filter((g) => favorites.includes(g.id)).map((g) => g.category));
      return (['All', ...Array.from(present)] as ('All' | GameCategory)[]);
    }
    const present = new Set(gamesOnly.map((g) => g.category));
    return GAME_CATEGORY_TABS.filter((cat) => cat === 'All' || present.has(cat));
  }, [activeSection, allEntries, favorites, gamesOnly]);

  const sectionHeading =
    activeSection === 'movies'
      ? 'Movies & Cinema'
      : activeSection === 'books'
      ? 'Books & Manga'
      : activeSection === 'favorites'
      ? 'Saved Favorites'
      : 'Game Library';

  const activeBackgroundSrc =
    settings.backgroundMode === 'snowfall'
      ? '/backgrounds/heavy-snowfall.html'
      : settings.backgroundMode === 'blue-orbs'
      ? '/backgrounds/blue-orbs.html'
      : settings.backgroundMode === 'custom' &&
        settings.customBackgroundSrc &&
        (settings.customBackgroundSrc.startsWith('/') || /^https?:\/\//i.test(settings.customBackgroundSrc))
      ? settings.customBackgroundSrc
      : '';

  const dimScrimClass =
    settings.backgroundDim === 25
      ? 'bg-[#080612]/25'
      : settings.backgroundDim === 65
      ? 'bg-[#080612]/65'
      : 'bg-[#080612]/45';

  return (
    <div
      className={`relative min-h-screen flex flex-col text-[#f5f3ff] ${
        activeBackgroundSrc ? 'bg-transparent' : 'bg-[#080612]/90'
      } ${settings.showBackdropGrid ? 'atayz-grid-backdrop' : ''}`}
    >
      {activeBackgroundSrc && (
        <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          <iframe
            key={activeBackgroundSrc}
            title="Ambient Background Scene"
            src={activeBackgroundSrc}
            allow="accelerometer *; autoplay; xr-spatial-tracking *"
            sandbox="allow-downloads allow-forms allow-modals allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-presentation allow-same-origin allow-scripts"
            className="h-full w-full border-0"
          />
          <div className={`absolute inset-0 ${dimScrimClass}`} />
        </div>
      )}

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          activeSection={activeSection}
          favoritesCount={favorites.length}
          onNavigate={(section) => {
            setActiveSection(section);
            if (section === 'json' || section === 'settings') setActiveGame(null);
          }}
          onOpenAddModal={() => setIsAddModalOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-6 py-8 md:py-10">
        {activeGame && activeSection !== 'json' && activeSection !== 'settings' && (
          <GamePlayerStage
            game={activeGame}
            isFavorite={favorites.includes(activeGame.id)}
            onToggleFavorite={toggleFavorite}
            onClose={() => setActiveGame(null)}
          />
        )}

        {activeSection === 'json' ? (
          <JsonCatalogSection games={allEntries} onPlayGame={launchItem} />
        ) : activeSection === 'settings' ? (
          <SettingsSection
            settings={settings}
            onUpdateSettings={updateSettings}
            onResetSettings={resetSettings}
            favoritesCount={favorites.length}
            recentsCount={recentIds.length}
            customCount={customItems.length}
            onClearRecents={clearRecents}
            onClearFavorites={clearFavorites}
            onClearCustomItems={clearCustomItems}
          />
        ) : activeSection === 'soundboard' ? (
          <SoundboardSection
            portals={soundPortals}
            sounds={soundPads}
            onLaunchPortal={launchItem}
          />
        ) : activeSection === 'browser' ? (
          <BrowserSection defaultSearchEngine={settings.defaultSearchEngine} />
        ) : (
          <>
            {!activeGame && activeSection === 'catalog' && (
              <section
                aria-label="Featured spotlight"
                className="mb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
              >
                <div className="relative overflow-hidden lg:col-span-6 flex flex-col justify-between rounded-2xl border border-violet-300/18 bg-gradient-to-br from-[#171230] via-[#120e24] to-[#0d0a1a] p-8 md:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)]">
                  <div>
                    <p className="text-sm font-medium text-violet-300">
                      Unblocked Arcade &amp; Cinema <span aria-hidden="true">·</span> {gamesOnly.length.toLocaleString()} Games
                    </p>
                    <h1
                      className="mt-3 font-display text-4xl md:text-5xl font-extrabold tracking-tight text-[#f5f3ff] leading-[1.06]"
                      style={{ textWrap: 'balance' }}
                    >
                      Games, movies, and books in one purple hub
                    </h1>
                    <p className="mt-4 max-w-xl text-base text-[#b8b0d8] leading-relaxed">
                      Every game, movie, and reader runs inside its own iframe from our JSON catalogs. Launch anything below or switch worlds from the bottom dock.
                    </p>

                    <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-violet-300/12 pt-5 text-left">
                      <div>
                        <p className="font-display text-xl font-bold text-[#f5f3ff] tabular-nums">
                          {gamesOnly.length.toLocaleString()}
                        </p>
                        <p className="text-xs text-[#a59ec9]">Games</p>
                      </div>
                      <div>
                        <p className="font-display text-xl font-bold text-[#f5f3ff] tabular-nums">
                          {moviesOnly.length}
                        </p>
                        <p className="text-xs text-[#a59ec9]">Movies</p>
                      </div>
                      <div>
                        <p className="font-display text-xl font-bold text-[#f5f3ff] tabular-nums">
                          {booksAndMangaOnly.length}
                        </p>
                        <p className="text-xs text-[#a59ec9]">Books &amp; Manga</p>
                      </div>
                      <div>
                        <p className="font-display text-xl font-bold text-[#f5f3ff] tabular-nums">
                          {soundPads.length}
                        </p>
                        <p className="text-xs text-[#a59ec9]">Sound Pads</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={!featuredGame}
                      onClick={() => featuredGame && launchItem(featuredGame)}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(124,58,237,0.42),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-150 hover:from-violet-500 hover:to-purple-500 hover:-translate-y-0.5 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>{featuredGame ? `Play ${featuredGame.title}` : 'Play Featured'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveSection('movies')}
                      className="inline-flex items-center gap-2 rounded-xl border border-violet-300/22 bg-[#1c1733]/90 px-5 py-3 text-sm font-semibold text-[#e9e3ff] transition-all duration-150 hover:bg-[#272047] hover:border-violet-300/40 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Film className="h-4 w-4" />
                      <span>Movies</span>
                    </button>

                    <button
                      type="button"
                      disabled={gamesOnly.length === 0}
                      onClick={handlePlayRandom}
                      className="inline-flex items-center gap-2 rounded-xl border border-violet-300/22 bg-[#1c1733]/90 px-5 py-3 text-sm font-semibold text-[#e9e3ff] transition-all duration-150 hover:bg-[#272047] hover:border-violet-300/40 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Shuffle className="h-4 w-4" />
                      <span>Random Game</span>
                    </button>
                  </div>
                </div>

                <div className="group lg:col-span-6 relative min-h-[300px] overflow-hidden rounded-2xl border border-violet-300/18 bg-[#120e24] shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
                  {!heroImgError ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Purple mechanical arcade controller on obsidian slate"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="h-full w-full lg:h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-[#231942] via-[#141124] to-[#0b0914]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080612]/95 via-[#080612]/35 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-violet-300">
                        Spotlight Pick <span aria-hidden="true">·</span> {featuredGame?.category || 'Arcade'}
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold text-[#f5f3ff]">
                        {featuredGame?.title || 'Bowmasters'}
                      </p>
                    </div>
                    {featuredGame && (
                      <button
                        type="button"
                        onClick={() => launchItem(featuredGame)}
                        className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_22px_rgba(124,58,237,0.45)] hover:from-violet-500 hover:to-purple-500 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Launch
                      </button>
                    )}
                  </div>
                </div>
              </section>
            )}

            {!activeGame && activeSection === 'movies' && (
              <section
                aria-label="Movies quick launchers"
                className="mb-10 rounded-2xl border border-violet-300/18 bg-gradient-to-br from-[#181332] via-[#120e24] to-[#0f0c1e] p-7 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]"
              >
                <div>
                  <p className="text-xs font-medium text-violet-300">
                    Cinema Room <span aria-hidden="true">·</span> {moviesOnly.length} Movies &amp; Portals
                  </p>
                  <h1 className="mt-2 font-display text-3xl font-extrabold text-[#f5f3ff]">
                    Movies &amp; Cinema
                  </h1>
                  <p className="mt-2 max-w-2xl text-sm text-[#b8b0d8] leading-relaxed">
                    Launch Movy (movy.uk) or stream classic public-domain feature films and animations directly inside the theater iframe player.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {movyPortal && (
                    <button
                      type="button"
                      onClick={() => launchItem(movyPortal)}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(124,58,237,0.38)] hover:from-violet-500 hover:to-purple-500 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Film className="h-4 w-4" />
                      <span>Open Movy</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={moviesOnly.length === 0}
                    onClick={handlePlayRandom}
                    className="inline-flex items-center gap-2 rounded-xl border border-violet-300/22 bg-[#1c1733] px-4 py-2.5 text-sm font-semibold text-[#f5f3ff] hover:bg-[#272047] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Shuffle className="h-4 w-4" />
                    <span>Random Movie</span>
                  </button>
                </div>
              </section>
            )}

            {!activeGame && activeSection === 'books' && (
              <section
                aria-label="Books and Manga quick launchers"
                className="mb-10 rounded-2xl border border-violet-300/18 bg-gradient-to-br from-[#181332] via-[#120e24] to-[#0f0c1e] p-7 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]"
              >
                <div>
                  <p className="text-xs font-medium text-violet-300">
                    Reading Room <span aria-hidden="true">·</span> {booksAndMangaOnly.length} Books &amp; Manga Readers
                  </p>
                  <h1 className="mt-2 font-display text-3xl font-extrabold text-[#f5f3ff]">
                    Books &amp; Manga Library
                  </h1>
                  <p className="mt-2 max-w-2xl text-sm text-[#b8b0d8] leading-relaxed">
                    Open the full gn-math Books &amp; Manga portal, browse official chapters on MANGA Plus, or read classic novels right inside the iframe reader.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {gnBooksPortal && (
                    <button
                      type="button"
                      onClick={() => launchItem(gnBooksPortal)}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(124,58,237,0.38)] hover:from-violet-500 hover:to-purple-500 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <BookOpen className="h-4 w-4" />
                      <span>Open gn-math Books</span>
                    </button>
                  )}
                  {mangaPlusPortal && (
                    <button
                      type="button"
                      onClick={() => launchItem(mangaPlusPortal)}
                      className="inline-flex items-center gap-2 rounded-xl border border-violet-300/22 bg-[#1c1733] px-4 py-2.5 text-sm font-semibold text-[#f5f3ff] hover:bg-[#272047] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="h-4 w-4" />
                      <span>Open MANGA Plus</span>
                    </button>
                  )}
                </div>
              </section>
            )}

            {!activeGame &&
              activeSection === 'catalog' &&
              settings.showRecents &&
              recentlyPlayedGames.length > 0 && (
              <section aria-label="Continue playing" className="mb-10">
                <h2 className="font-display text-lg font-bold text-[#f5f3ff] mb-4">
                  Jump Back In
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {recentlyPlayedGames.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => launchItem(item)}
                      className="group flex items-center justify-between gap-3 rounded-2xl border border-violet-300/15 bg-[#120e24]/90 p-3 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-violet-400/50 hover:bg-[#191433] hover:shadow-[0_12px_28px_-10px_rgba(124,58,237,0.35)] cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-xl bg-[#080612]">
                          <GameCoverVisual game={item} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-[#f5f3ff] truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#a59ec9] truncate">
                            {item.category}
                          </p>
                        </div>
                      </div>
                      <Play className="h-3.5 w-3.5 text-violet-400 shrink-0 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Catalog Toolbar */}
            <section aria-label="Catalog filters and search" className="mb-8 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#f5f3ff]">
                    {sectionHeading}
                  </h2>
                  <p className="mt-1 text-sm text-[#a59ec9] tabular-nums">
                    Showing {visibleEntries.length.toLocaleString()} of {filteredEntries.length.toLocaleString()} {filteredEntries.length === 1 ? 'item' : 'items'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSection(activeSection === 'favorites' ? 'catalog' : 'favorites')
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeSection === 'favorites'
                        ? 'border-violet-400 bg-violet-600 text-white'
                        : 'border-violet-300/20 bg-[#141124] text-[#c4b5fd] hover:bg-[#1c1733]'
                    }`}
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        activeSection === 'favorites' ? 'fill-white' : 'fill-violet-400/30 text-violet-400'
                      }`}
                    />
                    <span>Saved ({favorites.length})</span>
                  </button>

                  <div className="relative w-full md:w-80">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a59ec9]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        activeSection === 'movies'
                          ? 'Search movies or genres...'
                          : activeSection === 'books'
                          ? 'Search books or manga...'
                          : 'Search games or genres...'
                      }
                      aria-label="Search catalog"
                      className="w-full rounded-lg border border-violet-300/20 bg-[#141124] py-2.5 pl-10 pr-4 text-sm text-[#f5f3ff] placeholder-[#7f77a6] focus:border-violet-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Filter by category"
                className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-violet-300/14 bg-[#120e24]/90 p-1"
              >
                {availableCategories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-[0_4px_14px_rgba(124,58,237,0.38)]'
                          : 'text-[#b8b0d8] hover:bg-white/[0.05] hover:text-[#f5f3ff]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* States: Loading / Error / Empty / Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-72 rounded-xl border border-violet-300/12 bg-[#141124] animate-pulse"
                  />
                ))}
              </div>
            ) : loadError ? (
              <div className="rounded-xl border border-violet-300/16 bg-[#141124] p-10 text-center">
                <p className="text-base font-semibold text-[#f5f3ff]">{loadError}</p>
                <button
                  type="button"
                  onClick={loadCatalog}
                  className="mt-4 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 cursor-pointer"
                >
                  Retry Loading Catalog
                </button>
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="rounded-xl border border-violet-300/16 bg-[#141124] p-12 text-center">
                <h3 className="font-display text-lg font-bold text-[#f5f3ff]">
                  No matching items found
                </h3>
                <p className="mt-1.5 text-sm text-[#a59ec9]">
                  {activeSection === 'favorites'
                    ? 'Save any game, book, or manga with the heart button to build your favorites list.'
                    : 'Try clearing your search or switching category filters.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                    setActiveSection('catalog');
                  }}
                  className="mt-5 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 cursor-pointer"
                >
                  Browse Full Catalog
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {visibleEntries.map((item) => {
                    const isFav = favorites.includes(item.id);
                    const isPlaying = activeGame?.id === item.id;
                    const isBookOrManga = item.category === 'Books' || item.category === 'Manga';
                    const isMovie = item.category === 'Movies';
                    return (
                      <article
                        key={item.id}
                        onClick={() => launchItem(item)}
                        className={`group flex flex-col overflow-hidden rounded-2xl border transition-all duration-150 hover:-translate-y-1 cursor-pointer bg-[#120e24]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] ${
                          isPlaying
                            ? 'border-violet-400 ring-1 ring-violet-400/50 shadow-[0_18px_40px_-12px_rgba(124,58,237,0.45)]'
                            : 'border-violet-300/16 hover:border-violet-400/50 hover:shadow-[0_18px_40px_-14px_rgba(124,58,237,0.35)]'
                        }`}
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0b0818]">
                          <GameCoverVisual game={item} />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080612]/75 via-transparent to-transparent" />
                          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-600/90 text-white shadow-[0_8px_24px_rgba(124,58,237,0.6)] backdrop-blur-sm">
                              {isBookOrManga ? (
                                <BookOpen className="h-5 w-5" />
                              ) : isMovie ? (
                                <Film className="h-5 w-5" />
                              ) : (
                                <Play className="h-5 w-5 fill-current" />
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-4">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-display text-base font-bold text-[#f5f3ff] truncate">
                                {item.title}
                              </h3>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleFavorite(item.id);
                                  }}
                                  aria-label={isFav ? `Remove ${item.title} from favorites` : `Save ${item.title} to favorites`}
                                  className="rounded-md p-1.5 text-[#a59ec9] hover:bg-[#1c1733] hover:text-violet-300 cursor-pointer"
                                >
                                  <Heart
                                    className={`h-4 w-4 ${isFav ? 'fill-violet-400 text-violet-400' : ''}`}
                                  />
                                </button>
                                {item.isCustom && (
                                  <button
                                    type="button"
                                    onClick={(e) => handleDeleteCustomGame(item.id, e)}
                                    aria-label={`Remove custom entry ${item.title}`}
                                    className="rounded-md p-1.5 text-[#a59ec9] hover:bg-[#1c1733] hover:text-rose-300 cursor-pointer"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                )}
                              </div>
                            </div>

                            <p className="mt-1 text-xs text-[#a59ec9] truncate">
                              {item.category} <span aria-hidden="true">·</span> {item.description}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-violet-300/10 flex items-center justify-between">
                            <span className="text-xs font-medium text-violet-300 group-hover:text-violet-200">
                              {isPlaying
                                ? 'Now Open'
                                : isBookOrManga
                                ? 'Read in Iframe'
                                : isMovie
                                ? 'Watch in Iframe'
                                : 'Play in Iframe'}
                            </span>
                            {isBookOrManga ? (
                              <BookOpen className="h-3.5 w-3.5 text-violet-400 transition-transform duration-150 group-hover:translate-x-0.5" />
                            ) : isMovie ? (
                              <Film className="h-3.5 w-3.5 text-violet-400 transition-transform duration-150 group-hover:translate-x-0.5" />
                            ) : (
                              <Play className="h-3.5 w-3.5 text-violet-400 transition-transform duration-150 group-hover:translate-x-0.5" />
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {filteredEntries.length > visibleLimit && (
                  <div className="mt-10 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((limit) => limit + settings.pageSize)}
                      className="rounded-lg border border-violet-300/22 bg-[#1c1733] px-6 py-3 text-sm font-semibold text-[#f5f3ff] transition-colors hover:bg-[#272047] cursor-pointer"
                    >
                      Load More ({(filteredEntries.length - visibleLimit).toLocaleString()} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-violet-300/12 bg-[#080612]/90 pb-24">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-[#a59ec9]">
          <p>Atayz Hub — Unblocked Browser Arcade, Cinema &amp; Library</p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveSection('movies')}
              className="hover:text-[#f5f3ff] transition-colors cursor-pointer"
            >
              Movies
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('books')}
              className="hover:text-[#f5f3ff] transition-colors cursor-pointer"
            >
              Books &amp; Manga
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('favorites')}
              className="hover:text-[#f5f3ff] transition-colors cursor-pointer"
            >
              Favorites
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('browser')}
              className="hover:text-[#f5f3ff] transition-colors cursor-pointer"
            >
              Browser
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSection('settings');
                setActiveGame(null);
              }}
              className="hover:text-[#f5f3ff] transition-colors cursor-pointer"
            >
              Settings
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('json')}
              className="hover:text-[#f5f3ff] transition-colors cursor-pointer"
            >
              Inspect JSON
            </button>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="hover:text-[#f5f3ff] transition-colors cursor-pointer"
            >
              Submit Iframe
            </button>
          </div>
        </div>
      </footer>

      <BottomDock
        activeSection={activeSection}
        onNavigate={(section) => {
          setActiveSection(section);
          if (section === 'json' || section === 'settings') setActiveGame(null);
          window.scrollTo({ top: 0, behavior: settings.reducedMotion ? 'auto' : 'smooth' });
        }}
      />

      <AddGameModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddGame={handleAddGame}
      />
      </div>
    </div>
  );
}
