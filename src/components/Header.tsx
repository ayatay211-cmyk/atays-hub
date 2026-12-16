import React from 'react';
import { Heart, Plus } from 'lucide-react';

export type NavSection = 'catalog' | 'movies' | 'books' | 'soundboard' | 'browser' | 'settings' | 'favorites' | 'json';

interface HeaderProps {
  activeSection: NavSection;
  favoritesCount: number;
  onNavigate: (section: NavSection) => void;
  onOpenAddModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  favoritesCount,
  onNavigate,
  onOpenAddModal,
}) => {
  return (
    <header className="relative z-20 border-b border-violet-300/12 bg-[#0b0916]/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-6 px-6 py-3.5">
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="group flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-purple-600 to-purple-700 shadow-[0_6px_20px_rgba(124,58,237,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] transition-transform duration-150 group-hover:scale-105">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" aria-hidden="true">
              <path
                d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M10 9.2L15.5 12L10 14.8V9.2Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-[#f5f3ff] group-hover:text-violet-200 transition-colors">
            Atayz Hub
          </span>
        </button>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(activeSection === 'favorites' ? 'catalog' : 'favorites')}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'favorites'
                ? 'border-violet-400 bg-violet-600/30 text-white shadow-[0_4px_16px_rgba(124,58,237,0.3)]'
                : 'border-violet-300/18 bg-[#141026] text-[#c4b5fd] hover:border-violet-400/40 hover:bg-[#1c1736] hover:text-white'
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${
                activeSection === 'favorites' ? 'fill-violet-300 text-violet-300' : 'text-violet-400'
              }`}
            />
            <span className="tabular-nums">Saved ({favoritesCount})</span>
          </button>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-[0_6px_20px_rgba(124,58,237,0.38),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all duration-150 hover:from-violet-500 hover:to-purple-500 hover:shadow-[0_8px_28px_rgba(139,92,246,0.5)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Iframe</span>
          </button>
        </div>
      </div>
    </header>
  );
};
