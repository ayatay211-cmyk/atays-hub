import React from 'react';
import { AudioWaveform, BookOpen, Compass, Film, Gamepad2, Settings } from 'lucide-react';
import { NavSection } from './Header';

interface BottomDockProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
}

interface DockItem {
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  emblemGradient: string;
}

const DOCK_ITEMS: DockItem[] = [
  {
    id: 'catalog',
    label: 'Games',
    shortLabel: 'Games',
    icon: Gamepad2,
    emblemGradient: 'from-violet-500 to-indigo-600',
  },
  {
    id: 'movies',
    label: 'Movies',
    shortLabel: 'Movies',
    icon: Film,
    emblemGradient: 'from-fuchsia-500 to-violet-600',
  },
  {
    id: 'books',
    label: 'Books & Manga',
    shortLabel: 'Books',
    icon: BookOpen,
    emblemGradient: 'from-indigo-500 to-purple-600',
  },
  {
    id: 'soundboard',
    label: 'Soundboard',
    shortLabel: 'Sounds',
    icon: AudioWaveform,
    emblemGradient: 'from-purple-500 to-pink-600',
  },
  {
    id: 'browser',
    label: 'Browser',
    shortLabel: 'Web',
    icon: Compass,
    emblemGradient: 'from-violet-500 to-blue-600',
  },
  {
    id: 'settings',
    label: 'Settings',
    shortLabel: 'Settings',
    icon: Settings,
    emblemGradient: 'from-slate-500 to-violet-600',
  },
];

export const BottomDock: React.FC<BottomDockProps> = ({ activeSection, onNavigate }) => {
  return (
    <div className="fixed bottom-3.5 inset-x-0 z-40 flex justify-center px-2 sm:px-3 pointer-events-none">
      <nav
        aria-label="Section dock navigation"
        className="pointer-events-auto flex items-center gap-0.5 sm:gap-1.5 rounded-2xl border border-violet-300/20 bg-[#120e24]/90 p-1 sm:p-1.5 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.09)]"
      >
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2.5 min-h-[44px] rounded-xl px-2 py-1.5 sm:px-3.5 sm:py-2 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-violet-600/25 text-[#f5f3ff] ring-1 ring-violet-400/45 shadow-[0_8px_24px_rgba(124,58,237,0.3)]'
                  : 'text-[#a59ec9] hover:-translate-y-0.5 hover:bg-white/[0.05] hover:text-[#f5f3ff]'
              }`}
            >
              <span
                className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-gradient-to-br transition-transform duration-150 group-hover:scale-105 ${
                  isActive
                    ? `${item.emblemGradient} text-white shadow-[0_4px_14px_rgba(124,58,237,0.45)]`
                    : 'from-[#221c3d] to-[#17132c] text-violet-300 border border-violet-300/15 group-hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>

              <span className="text-[10px] sm:text-xs font-semibold tracking-tight sm:tracking-normal">
                <span className="sm:hidden">{item.shortLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </span>

              {isActive && (
                <span
                  aria-hidden="true"
                  className="hidden sm:block absolute -bottom-1 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-violet-300"
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
