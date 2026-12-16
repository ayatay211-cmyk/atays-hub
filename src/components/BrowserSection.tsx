import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Globe,
  Home,
  Maximize2,
  Minimize2,
  Plus,
  RotateCw,
  Search,
  X,
} from 'lucide-react';

interface BrowserTab {
  id: string;
  title: string;
  history: string[];
  historyIndex: number;
  reloadKey: number;
}

interface BookmarkItem {
  title: string;
  subtitle: string;
  url: string;
}

const BOOKMARKS: BookmarkItem[] = [
  {
    title: 'Bing Search',
    subtitle: 'Web search engine',
    url: 'https://www.bing.com',
  },
  {
    title: 'Wikipedia',
    subtitle: 'Free encyclopedia',
    url: 'https://en.wikipedia.org/wiki/Main_Page',
  },
  {
    title: 'MANGA Plus',
    subtitle: 'Official manga reader',
    url: 'https://mangaplus.shueisha.co.jp/manga_list',
  },
  {
    title: 'Project Gutenberg',
    subtitle: 'Free classic ebooks',
    url: 'https://www.gutenberg.org/',
  },
  {
    title: 'MyInstants',
    subtitle: 'Sound buttons archive',
    url: 'https://www.myinstants.com/en/index/us/',
  },
  {
    title: 'Wikibooks',
    subtitle: 'Open study guides',
    url: 'https://en.wikibooks.org/wiki/Main_Page',
  },
];

type SearchEngine = 'bing' | 'wikipedia';

function normalizeBrowserInput(raw: string, engine: SearchEngine): { url: string; label: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Reject unsafe schemes explicitly
  if (/^(javascript|data|vbscript|file|blob):/i.test(trimmed)) {
    return null;
  }

  // Explicit http(s) URL
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return { url: parsed.href, label: parsed.hostname };
      }
    } catch {
      return null;
    }
  }

  // Domain-like input without spaces (e.g. "wikipedia.org" or "gn-math.dev/#books")
  if (!/\s/.test(trimmed) && /^[a-z0-9-]+(\.[a-z0-9-]+)+([/:?#].*)?$/i.test(trimmed)) {
    try {
      const parsed = new URL(`https://${trimmed}`);
      return { url: parsed.href, label: parsed.hostname };
    } catch {
      return null;
    }
  }

  // Search query
  if (engine === 'wikipedia') {
    return {
      url: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(trimmed)}`,
      label: `Wiki: ${trimmed}`,
    };
  }
  return {
    url: `https://www.bing.com/search?q=${encodeURIComponent(trimmed)}`,
    label: trimmed,
  };
}

function createNewTab(initialUrl = '', initialTitle = 'New Tab'): BrowserTab {
  return {
    id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: initialTitle,
    history: [initialUrl],
    historyIndex: 0,
    reloadKey: 0,
  };
}

interface BrowserSectionProps {
  defaultSearchEngine?: SearchEngine;
}

export const BrowserSection: React.FC<BrowserSectionProps> = ({ defaultSearchEngine = 'bing' }) => {
  const [initialTab] = useState<BrowserTab>(() => createNewTab());
  const [tabs, setTabs] = useState<BrowserTab[]>(() => [initialTab]);
  const [activeTabId, setActiveTabId] = useState<string>(() => initialTab.id);
  const [addressInput, setAddressInput] = useState('');
  const [searchEngine, setSearchEngine] = useState<SearchEngine>(defaultSearchEngine);
  const [isMaximized, setIsMaximized] = useState(false);
  const [inputError, setInputError] = useState('');
  const shellRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setSearchEngine(defaultSearchEngine);
  }, [defaultSearchEngine]);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const currentUrl = activeTab.history[activeTab.historyIndex] || '';
  const canGoBack = activeTab.historyIndex > 0;
  const canGoForward = activeTab.historyIndex < activeTab.history.length - 1;

  const selectTab = (tab: BrowserTab) => {
    setActiveTabId(tab.id);
    setAddressInput(tab.history[tab.historyIndex] || '');
    setInputError('');
  };

  const navigateTab = (rawUrlOrQuery: string, explicitLabel?: string) => {
    const resolved = normalizeBrowserInput(rawUrlOrQuery, searchEngine);
    if (!resolved) {
      setInputError('Enter a valid search term or http(s) URL.');
      return;
    }
    setInputError('');

    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTab.id) return tab;
        const truncated = tab.history.slice(0, tab.historyIndex + 1);
        const nextHistory = [...truncated, resolved.url];
        return {
          ...tab,
          title: explicitLabel || resolved.label,
          history: nextHistory,
          historyIndex: nextHistory.length - 1,
          reloadKey: tab.reloadKey + 1,
        };
      })
    );
    setAddressInput(resolved.url);
  };

  const handleGoHome = () => {
    setInputError('');
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTab.id) return tab;
        const truncated = tab.history.slice(0, tab.historyIndex + 1);
        const nextHistory = [...truncated, ''];
        return {
          ...tab,
          title: 'New Tab',
          history: nextHistory,
          historyIndex: nextHistory.length - 1,
        };
      })
    );
    setAddressInput('');
  };

  const handleBack = () => {
    if (!canGoBack) return;
    const nextIdx = activeTab.historyIndex - 1;
    const nextUrl = activeTab.history[nextIdx] || '';
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTab.id
          ? {
              ...tab,
              historyIndex: nextIdx,
              title: nextUrl ? (() => { try { return new URL(nextUrl).hostname; } catch { return 'Page'; } })() : 'New Tab',
            }
          : tab
      )
    );
    setAddressInput(nextUrl);
  };

  const handleForward = () => {
    if (!canGoForward) return;
    const nextIdx = activeTab.historyIndex + 1;
    const nextUrl = activeTab.history[nextIdx] || '';
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTab.id
          ? {
              ...tab,
              historyIndex: nextIdx,
              title: nextUrl ? (() => { try { return new URL(nextUrl).hostname; } catch { return 'Page'; } })() : 'New Tab',
            }
          : tab
      )
    );
    setAddressInput(nextUrl);
  };

  const handleReload = () => {
    setTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTab.id ? { ...tab, reloadKey: tab.reloadKey + 1 } : tab
      )
    );
  };

  const handleAddTab = () => {
    if (tabs.length >= 8) return;
    const next = createNewTab();
    setTabs((prev) => [...prev, next]);
    setActiveTabId(next.id);
    setAddressInput('');
    setInputError('');
  };

  const handleCloseTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (tabs.length === 1) {
      handleGoHome();
      return;
    }
    const idx = tabs.findIndex((t) => t.id === id);
    const nextTabs = tabs.filter((t) => t.id !== id);
    setTabs(nextTabs);
    if (activeTab.id === id) {
      const fallback = nextTabs[Math.max(0, idx - 1)] || nextTabs[0];
      setActiveTabId(fallback.id);
      setAddressInput(fallback.history[fallback.historyIndex] || '');
    }
  };

  const handleToggleMaximize = async () => {
    const nextState = !isMaximized;
    setIsMaximized(nextState);
    if (shellRef.current) {
      try {
        if (nextState && !document.fullscreenElement) {
          await shellRef.current.requestFullscreen();
        } else if (!nextState && document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch {
        // Fallback to expanded viewport layout when fullscreen is blocked
      }
    }
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTab(addressInput);
  };

  return (
    <section aria-label="Atayz Browser" className="space-y-4">
      <div
        ref={shellRef}
        className={`flex flex-col overflow-hidden rounded-2xl border border-violet-300/20 bg-[#120e24]/95 shadow-[0_28px_80px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)] ${
          isMaximized ? 'fixed inset-3 z-50' : 'h-[76vh] min-h-[540px]'
        }`}
      >
        {/* Tab Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-violet-300/12 bg-[#100d1d] px-3 pt-2.5 pb-1.5">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => selectTab(tab)}
                className={`group flex min-w-[130px] max-w-[200px] items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#1c1733] text-[#f5f3ff] border border-violet-400/35'
                    : 'text-[#a59ec9] hover:bg-[#171329] hover:text-[#f5f3ff] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Globe className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                  <span className="truncate">{tab.title}</span>
                </span>
                <button
                  type="button"
                  onClick={(e) => handleCloseTab(tab.id, e)}
                  aria-label={`Close ${tab.title}`}
                  className="rounded p-0.5 text-[#a59ec9] hover:bg-violet-500/20 hover:text-[#f5f3ff] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}

          {tabs.length < 8 && (
            <button
              type="button"
              onClick={handleAddTab}
              aria-label="New browser tab"
              title="New tab"
              className="rounded-lg p-1.5 text-[#a59ec9] hover:bg-[#1c1733] hover:text-[#f5f3ff] cursor-pointer shrink-0"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation & Address Bar */}
        <form
          onSubmit={handleAddressSubmit}
          className="flex flex-wrap items-center gap-2 border-b border-violet-300/14 bg-[#171329] px-3 py-2.5"
        >
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleGoHome}
              aria-label="Browser home"
              className="rounded-lg p-2 text-[#c4b5fd] hover:bg-[#231d3d] hover:text-[#f5f3ff] cursor-pointer"
            >
              <Home className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={!canGoBack}
              onClick={handleBack}
              aria-label="Back"
              className="rounded-lg p-2 text-[#c4b5fd] hover:bg-[#231d3d] hover:text-[#f5f3ff] disabled:opacity-35 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={!canGoForward}
              onClick={handleForward}
              aria-label="Forward"
              className="rounded-lg p-2 text-[#c4b5fd] hover:bg-[#231d3d] hover:text-[#f5f3ff] disabled:opacity-35 cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleReload}
              aria-label="Reload page"
              className="rounded-lg p-2 text-[#c4b5fd] hover:bg-[#231d3d] hover:text-[#f5f3ff] cursor-pointer"
            >
              <RotateCw className="h-4 w-4" />
            </button>
          </div>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a59ec9]" />
            <input
              type="text"
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              placeholder="Search the web or enter a URL (e.g. wikipedia.org)"
              aria-label="Browser address"
              className="w-full rounded-lg border border-violet-300/20 bg-[#0b0914] py-2 pl-9 pr-3 text-sm text-[#f5f3ff] placeholder-[#7f77a6] focus:border-violet-400 focus:outline-none"
            />
          </div>

          <select
            aria-label="Search engine"
            value={searchEngine}
            onChange={(e) => setSearchEngine(e.target.value as SearchEngine)}
            className="rounded-lg border border-violet-300/20 bg-[#1c1733] px-2.5 py-2 text-xs font-semibold text-[#c4b5fd] focus:border-violet-400 focus:outline-none cursor-pointer"
          >
            <option value="bing">Bing</option>
            <option value="wikipedia">Wikipedia</option>
          </select>

          <button
            type="submit"
            className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Go
          </button>

          {currentUrl && (
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Open current URL in new browser tab"
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300/20 bg-[#1c1733] px-3 py-2 text-xs font-semibold text-[#c4b5fd] hover:bg-[#262044] whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Pop Out</span>
            </a>
          )}

          <button
            type="button"
            onClick={handleToggleMaximize}
            aria-label={isMaximized ? 'Restore browser size' : 'Maximize browser'}
            className="rounded-lg border border-violet-300/20 bg-[#1c1733] p-2 text-[#c4b5fd] hover:bg-[#262044] cursor-pointer shrink-0"
          >
            {isMaximized ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </form>

        {inputError && (
          <div role="alert" className="border-b border-rose-400/20 bg-rose-950/40 px-4 py-1.5 text-xs text-rose-200">
            {inputError}
          </div>
        )}

        {/* Browser Viewport */}
        <div className="relative flex-1 bg-[#0b0914] overflow-hidden">
          {!currentUrl ? (
            <div className="flex h-full w-full flex-col items-center justify-center overflow-y-auto p-6 md:p-10">
              <div className="w-full max-w-2xl text-center">
                <h1 className="font-display text-3xl md:text-4xl font-extrabold text-[#f5f3ff]">
                  Atayz Browser
                </h1>
                <p className="mt-2 text-sm text-[#a59ec9]">
                  Search the web, open multi-tab pages, or jump straight to your saved bookmarks below.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    navigateTab(addressInput);
                  }}
                  className="mt-6 flex items-center gap-2"
                >
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a59ec9]" />
                    <input
                      type="text"
                      value={addressInput}
                      onChange={(e) => setAddressInput(e.target.value)}
                      placeholder="Search Bing or type a website URL..."
                      aria-label="New tab search"
                      className="w-full rounded-xl border border-violet-300/22 bg-[#141124] py-3.5 pl-11 pr-4 text-sm text-[#f5f3ff] placeholder-[#7f77a6] focus:border-violet-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-semibold text-white hover:bg-violet-500 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Browse
                  </button>
                </form>

                <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-left">
                  {BOOKMARKS.map((bm) => (
                    <button
                      key={bm.url}
                      type="button"
                      onClick={() => navigateTab(bm.url, bm.title)}
                      className="group rounded-2xl border border-violet-300/16 bg-[#141126]/90 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-violet-400/45 hover:bg-[#1c1636] hover:shadow-[0_12px_28px_-10px_rgba(124,58,237,0.3)] cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Globe className="h-3.5 w-3.5 text-violet-400 shrink-0" aria-hidden="true" />
                        <p className="font-display text-sm font-bold text-[#f5f3ff] truncate">
                          {bm.title}
                        </p>
                      </div>
                      <p className="mt-1 text-xs text-[#a59ec9] truncate">
                        {bm.subtitle}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <iframe
              key={`${activeTab.id}-${activeTab.historyIndex}-${activeTab.reloadKey}`}
              title={activeTab.title}
              src={currentUrl}
              allow="autoplay; fullscreen; clipboard-read; clipboard-write"
              allowFullScreen
              sandbox="allow-forms allow-modals allow-orientation-lock allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-presentation allow-scripts allow-same-origin allow-downloads"
              className="h-full w-full border-0 bg-white"
            />
          )}
        </div>
      </div>
    </section>
  );
};
