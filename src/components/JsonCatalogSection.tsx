import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Play } from 'lucide-react';
import { GameEntry } from '../types/game';

interface JsonCatalogSectionProps {
  games: GameEntry[];
  onPlayGame: (game: GameEntry) => void;
}

export const JsonCatalogSection: React.FC<JsonCatalogSectionProps> = ({ games, onPlayGame }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedFull, setCopiedFull] = useState(false);
  const [showCount, setShowCount] = useState(40);
  const [filterText, setFilterText] = useState('');

  const filteredGames = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return games;
    return games.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.iframeSrc.toLowerCase().includes(q)
    );
  }, [games, filterText]);

  const previewJson = useMemo(() => {
    return JSON.stringify(
      {
        hub: 'Atayz Hub',
        totalGames: games.length,
        previewing: Math.min(25, filteredGames.length),
        games: filteredGames.slice(0, 25).map(({ isCustom, ...rest }) => rest),
      },
      null,
      2
    );
  }, [games.length, filteredGames]);

  const fullJsonPayload = () =>
    JSON.stringify(
      {
        hub: 'Atayz Hub',
        games: games.map(({ isCustom, ...rest }) => rest),
      },
      null,
      2
    );

  const copySnippet = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  const copyAllJson = async () => {
    try {
      await navigator.clipboard.writeText(fullJsonPayload());
      setCopiedFull(true);
      setTimeout(() => setCopiedFull(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const downloadJson = () => {
    const blob = new Blob([fullJsonPayload()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'games.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const displayedList = filteredGames.slice(0, showCount);

  return (
    <section aria-label="JSON Iframe Catalog" className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-violet-300/12 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#f5f3ff]">
            JSON Iframe Catalog
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#a59ec9] leading-relaxed">
            Every game in Atayz Hub is loaded from <code className="font-mono text-violet-300">/games.json</code> ({games.length.toLocaleString()} entries) with its embeddable <code className="font-mono text-violet-300">&lt;iframe&gt;</code> entry.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={copyAllJson}
            className="inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-[#1c1733] px-4 py-2 text-sm font-semibold text-[#f5f3ff] hover:bg-[#262044] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedFull ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            <span>{copiedFull ? 'Copied JSON' : 'Copy All JSON'}</span>
          </button>
          <button
            type="button"
            onClick={downloadJson}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Download games.json</span>
          </button>
        </div>
      </div>

      <div>
        <input
          type="search"
          value={filterText}
          onChange={(e) => {
            setFilterText(e.target.value);
            setShowCount(40);
          }}
          placeholder="Filter JSON entries by title or category..."
          className="w-full max-w-md rounded-lg border border-violet-300/20 bg-[#141124] px-4 py-2.5 text-sm text-[#f5f3ff] placeholder-[#7f77a6] focus:border-violet-400 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-3">
          {displayedList.map((game) => (
            <div
              key={game.id}
              className="rounded-xl border border-violet-300/14 bg-[#141124] p-4 transition-colors hover:border-violet-400/35"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-display text-base font-semibold text-[#f5f3ff] truncate">
                    {game.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#a59ec9] truncate">
                    {game.category} <span aria-hidden="true">·</span> {game.iframeSrc}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => copySnippet(game.id, game.iframe)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300/20 bg-[#1c1733] px-3 py-1.5 text-xs font-semibold text-[#c4b5fd] hover:bg-[#262044] whitespace-nowrap cursor-pointer"
                  >
                    {copiedId === game.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedId === game.id ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onPlayGame(game)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-500 whitespace-nowrap cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Launch</span>
                  </button>
                </div>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-[#0b0914] p-3 font-mono text-xs text-violet-200/90 border border-violet-300/10">
                {game.iframe}
              </pre>
            </div>
          ))}

          {filteredGames.length > showCount && (
            <button
              type="button"
              onClick={() => setShowCount((c) => c + 40)}
              className="w-full rounded-lg border border-violet-300/20 bg-[#1c1733] py-2.5 text-xs font-semibold text-[#f5f3ff] hover:bg-[#272047] cursor-pointer"
            >
              Show More Entries ({filteredGames.length - showCount} remaining)
            </button>
          )}
        </div>

        <div className="lg:col-span-6 rounded-xl border border-violet-300/14 bg-[#141124] overflow-hidden">
          <div className="flex items-center justify-between border-b border-violet-300/12 px-4 py-3 bg-[#171329]">
            <span className="font-mono text-xs font-medium text-[#c4b5fd]">public/games.json</span>
            <span className="text-xs text-[#a59ec9] tabular-nums">{games.length.toLocaleString()} entries</span>
          </div>
          <pre className="max-h-[640px] overflow-auto p-4 font-mono text-xs leading-relaxed text-violet-100/90">
            {previewJson}
          </pre>
        </div>
      </div>
    </section>
  );
};
