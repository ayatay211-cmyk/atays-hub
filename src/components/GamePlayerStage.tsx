import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Code2, ExternalLink, Heart, Maximize2, Minimize2, RotateCw, X } from 'lucide-react';
import { GameEntry } from '../types/game';

interface GamePlayerStageProps {
  game: GameEntry;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
}

function decodeHtmlUrl(url: string): string {
  return url.replace(/&amp;/g, '&').trim();
}

function extractIframeSource(game: GameEntry): { src?: string; srcDoc?: string } {
  const trimmedSrc = decodeHtmlUrl(game.iframeSrc || '');
  if (trimmedSrc && (trimmedSrc.startsWith('/') || /^https?:\/\//i.test(trimmedSrc))) {
    return { src: trimmedSrc };
  }

  const rawTag = game.iframe?.trim() || '';
  const srcMatch = rawTag.match(/src=["']([^"']+)["']/i);
  if (srcMatch && srcMatch[1]) {
    const candidate = decodeHtmlUrl(srcMatch[1]);
    if (candidate.startsWith('/') || /^https?:\/\//i.test(candidate)) {
      return { src: candidate };
    }
  }

  if (rawTag && !rawTag.toLowerCase().includes('<iframe')) {
    return { srcDoc: rawTag };
  }

  return {};
}

function isPlainTextCdnHtml(url?: string): boolean {
  return Boolean(url && url.includes('cdn.jsdelivr.net/gh/freebuisness/html'));
}

function sanitizeCdnGameHtml(rawHtml: string): string {
  return rawHtml.replace(/<script\s+data-r=["'][^"']*["'][^>]*>[\s\S]*?<\/script>/gi, '');
}

export const GamePlayerStage: React.FC<GamePlayerStageProps> = ({
  game,
  isFavorite,
  onToggleFavorite,
  onClose,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [fetchedHtml, setFetchedHtml] = useState<string | null>(null);
  const [loadingHtml, setLoadingHtml] = useState(false);
  const [fetchError, setFetchError] = useState('');

  const iframeTarget = useMemo(() => extractIframeSource(game), [game]);
  const needsFetch = isPlainTextCdnHtml(iframeTarget.src);

  useEffect(() => {
    if (!needsFetch || !iframeTarget.src) {
      setFetchedHtml(null);
      setLoadingHtml(false);
      setFetchError('');
      return;
    }

    const controller = new AbortController();
    setLoadingHtml(true);
    setFetchError('');
    setFetchedHtml(null);

    fetch(iframeTarget.src, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((html) => {
        setFetchedHtml(sanitizeCdnGameHtml(html));
        setLoadingHtml(false);
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setFetchError('Failed to load game files from CDN.');
        setLoadingHtml(false);
      });

    return () => controller.abort();
  }, [needsFetch, iframeTarget.src, reloadKey]);

  const handleReload = () => {
    setReloadKey((k) => k + 1);
  };

  const handleCopyEmbed = async () => {
    try {
      await navigator.clipboard.writeText(game.iframe);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Fullscreen may be restricted inside nested sandboxed frames
    }
  };

  const focusIframe = () => {
    iframeRef.current?.focus();
  };

  return (
    <section
      ref={containerRef}
      aria-label={`Playing ${game.title}`}
      className="mb-10 rounded-2xl border border-violet-300/20 bg-[#120e24]/95 overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-violet-300/14 px-5 py-3.5 bg-gradient-to-r from-[#181330] via-[#151129] to-[#181330]">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-lg font-bold text-[#f5f3ff] truncate">
              {game.title}
            </h2>
            <span className="text-xs text-[#a59ec9] whitespace-nowrap">
              {game.category}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#a59ec9] truncate">
            {game.description} <span aria-hidden="true">·</span> {game.controls}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(game.id)}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isFavorite
                ? 'border-violet-400/50 bg-violet-600/25 text-violet-100'
                : 'border-violet-300/20 bg-[#1c1733] text-[#c4b5fd] hover:bg-[#262044]'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-violet-400 text-violet-400' : ''}`} />
            <span>{isFavorite ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyEmbed}
            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300/20 bg-[#1c1733] px-3 py-1.5 text-xs font-semibold text-[#c4b5fd] transition-colors hover:bg-[#262044] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Code2 className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Iframe'}</span>
          </button>

          <button
            type="button"
            onClick={handleReload}
            aria-label="Reload game"
            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300/20 bg-[#1c1733] px-3 py-1.5 text-xs font-semibold text-[#c4b5fd] transition-colors hover:bg-[#262044] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>Reload</span>
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300/20 bg-[#1c1733] px-3 py-1.5 text-xs font-semibold text-[#c4b5fd] transition-colors hover:bg-[#262044] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span>{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
          </button>

          {iframeTarget.src && /^https?:\/\//i.test(iframeTarget.src) && !needsFetch && (
            <a
              href={iframeTarget.src}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300/20 bg-[#1c1733] px-3 py-1.5 text-xs font-semibold text-[#c4b5fd] transition-colors hover:bg-[#262044] whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open in Tab</span>
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close game player"
            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300/20 bg-[#1c1733] px-3 py-1.5 text-xs font-semibold text-[#f5f3ff] transition-colors hover:bg-violet-600 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Close</span>
          </button>
        </div>
      </div>

      <div
        onClick={focusIframe}
        className={`relative w-full bg-[#080610] ${
          isFullscreen
            ? 'h-[calc(100vh-58px)]'
            : game.category === 'Books' || game.category === 'Manga'
            ? 'h-[78vh] min-h-[540px] max-h-[820px]'
            : 'aspect-[16/9] max-h-[680px]'
        }`}
      >
        {loadingHtml ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-sm text-[#c4b5fd]">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
            <span>Loading {game.title}...</span>
          </div>
        ) : fetchError ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-sm font-semibold text-[#f5f3ff]">{fetchError}</p>
            <button
              type="button"
              onClick={handleReload}
              className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <iframe
            key={`${game.id}-${reloadKey}`}
            ref={iframeRef}
            id="game-iframe"
            title={game.title}
            src={needsFetch ? undefined : iframeTarget.src}
            srcDoc={needsFetch ? fetchedHtml ?? undefined : iframeTarget.srcDoc}
            allow="autoplay; fullscreen; camera; focus-without-user-activation *; monetization; gamepad; keyboard-map *; xr-spatial-tracking; clipboard-read; clipboard-write; web-share; accelerometer; magnetometer; gyroscope; microphone *; screen-wake-lock; payment"
            allowFullScreen
            loading="eager"
            sandbox="allow-forms allow-modals allow-orientation-lock allow-pointer-lock allow-popups allow-presentation allow-scripts allow-same-origin allow-downloads allow-popups-to-escape-sandbox"
            className="h-full w-full border-0"
          />
        )}
      </div>
    </section>
  );
};
