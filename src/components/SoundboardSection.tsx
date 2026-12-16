import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Play, Search, Square, Volume2 } from 'lucide-react';
import { GameEntry, SoundCategory, SoundPadEntry } from '../types/game';

interface SoundboardSectionProps {
  portals: GameEntry[];
  sounds: SoundPadEntry[];
  onLaunchPortal: (portal: GameEntry) => void;
}

const SOUND_CATEGORIES: ('All' | SoundCategory)[] = ['All', 'Meme', 'Gaming', 'Effects'];

export const SoundboardSection: React.FC<SoundboardSectionProps> = ({
  portals,
  sounds,
  onLaunchPortal,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | SoundCategory>('All');
  const [volume, setVolume] = useState(0.8);
  const [overlap, setOverlap] = useState(true);
  const [playingIds, setPlayingIds] = useState<string[]>([]);
  const activeAudiosRef = useRef<Set<HTMLAudioElement>>(new Set());

  const stopAll = () => {
    activeAudiosRef.current.forEach((audio) => {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ignore cleanup failures
      }
    });
    activeAudiosRef.current.clear();
    setPlayingIds([]);
  };

  useEffect(() => {
    return () => {
      stopAll();
    };
  }, []);

  useEffect(() => {
    activeAudiosRef.current.forEach((audio) => {
      audio.volume = volume;
    });
  }, [volume]);

  const playSound = (sound: SoundPadEntry) => {
    if (!overlap) {
      stopAll();
    }

    const audio = new Audio(sound.mp3Url);
    audio.volume = volume;
    activeAudiosRef.current.add(audio);
    setPlayingIds((prev) => (prev.includes(sound.id) ? prev : [...prev, sound.id]));

    const cleanup = () => {
      activeAudiosRef.current.delete(audio);
      setPlayingIds((prev) => prev.filter((id) => id !== sound.id));
    };

    audio.addEventListener('ended', cleanup);
    audio.addEventListener('error', cleanup);
    audio.play().catch(cleanup);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      const match = sounds.find((s) => s.hotkey === e.key);
      if (match) {
        e.preventDefault();
        playSound(match);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const filteredSounds = useMemo(() => {
    let list = sounds;
    if (category !== 'All') {
      list = list.filter((s) => s.category === category);
    }
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (s) => s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
      );
    }
    return list;
  }, [sounds, category, search]);

  const gnPortal = portals.find((p) => p.id === 'gn-soundboard-portal') || portals[0];
  const myInstantsPortal = portals.find((p) => p.id === 'myinstants-portal') || portals[1];

  return (
    <section aria-label="Soundboard" className="space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-violet-300/18 bg-gradient-to-br from-[#181332] via-[#120e24] to-[#0f0c1e] p-7 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <div className="relative z-10">
          <p className="text-xs font-medium text-violet-300">
            Instant Audio Deck <span aria-hidden="true">·</span> {sounds.length} Sound Pads <span aria-hidden="true">·</span> Keys 1–9 Supported
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#f5f3ff]">
            Soundboard
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#b8b0d8] leading-relaxed">
            Tap any pad below for instant playback, layer multiple effects together, or launch the full gn-math Soundboard and MyInstants directory inside the iframe viewer.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
          {gnPortal && (
            <button
              type="button"
              onClick={() => onLaunchPortal(gnPortal)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(124,58,237,0.38)] hover:from-violet-500 hover:to-purple-500 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Open gn-math Soundboard</span>
            </button>
          )}
          {myInstantsPortal && (
            <button
              type="button"
              onClick={() => onLaunchPortal(myInstantsPortal)}
              className="inline-flex items-center gap-2 rounded-xl border border-violet-300/22 bg-[#1c1733] px-4 py-2.5 text-sm font-semibold text-[#f5f3ff] hover:bg-[#272047] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ExternalLink className="h-4 w-4" />
              <span>Browse MyInstants</span>
            </button>
          )}
        </div>
      </div>

      {/* Soundboard Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-violet-300/16 bg-[#120e24]/90 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a59ec9]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter sound pads..."
              aria-label="Filter sound pads"
              className="w-full rounded-lg border border-violet-300/20 bg-[#0b0914] py-2 pl-9 pr-3 text-sm text-[#f5f3ff] placeholder-[#7f77a6] focus:border-violet-400 focus:outline-none"
            />
          </div>

          <div role="tablist" aria-label="Sound categories" className="flex items-center gap-1.5">
            {SOUND_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-violet-600 text-white'
                      : 'bg-[#1c1733] text-[#b8b0d8] hover:text-[#f5f3ff]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2.5 text-xs font-medium text-[#c4b5fd]">
            <Volume2 className="h-4 w-4 text-violet-400" />
            <span>Volume</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-24 accent-violet-500 cursor-pointer"
            />
            <span className="w-9 text-right tabular-nums text-[#f5f3ff]">
              {Math.round(volume * 100)}%
            </span>
          </label>

          <button
            type="button"
            onClick={() => setOverlap((o) => !o)}
            className="rounded-lg border border-violet-300/20 bg-[#1c1733] px-3 py-2 text-xs font-semibold text-[#c4b5fd] hover:bg-[#262044] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {overlap ? 'Layering: On' : 'Layering: Off'}
          </button>

          <button
            type="button"
            onClick={stopAll}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600/90 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-500 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>Stop All</span>
          </button>
        </div>
      </div>

      {/* Sound Pads Grid */}
      {filteredSounds.length === 0 ? (
        <div className="rounded-xl border border-violet-300/16 bg-[#141124] p-12 text-center">
          <p className="font-display text-lg font-bold text-[#f5f3ff]">No matching sound pads</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
            }}
            className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
          >
            Show All Sounds
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredSounds.map((sound) => {
            const isPlaying = playingIds.includes(sound.id);
            return (
              <button
                key={sound.id}
                type="button"
                onClick={() => playSound(sound)}
                className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-150 active:scale-[0.96] cursor-pointer ${
                  isPlaying
                    ? 'border-violet-400 bg-gradient-to-br from-violet-600/35 to-fuchsia-600/20 ring-1 ring-violet-400/55 shadow-[0_14px_30px_-8px_rgba(124,58,237,0.45)]'
                    : 'border-violet-300/15 bg-[#120e24]/90 hover:-translate-y-0.5 hover:border-violet-400/45 hover:bg-[#191433] hover:shadow-[0_12px_28px_-10px_rgba(124,58,237,0.3)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-150 ${
                      isPlaying
                        ? 'bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-[0_6px_16px_rgba(124,58,237,0.5)]'
                        : 'bg-[#1c1736] text-violet-300 border border-violet-300/12 group-hover:bg-violet-600 group-hover:text-white'
                    }`}
                  >
                    <Volume2 className="h-5 w-5" />
                  </div>
                  {sound.hotkey && (
                    <span className="font-mono text-xs font-semibold text-[#a59ec9]">
                      Key {sound.hotkey}
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  <p className="font-display text-base font-bold text-[#f5f3ff] truncate">
                    {sound.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#a59ec9]">
                    {sound.category} <span aria-hidden="true">·</span> {isPlaying ? 'Playing' : 'Tap to play'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
