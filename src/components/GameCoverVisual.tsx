import React, { useState } from 'react';
import { BookOpen, Film } from 'lucide-react';
import { GameEntry } from '../types/game';

interface GameCoverVisualProps {
  game: GameEntry;
}

export const GameCoverVisual: React.FC<GameCoverVisualProps> = ({ game }) => {
  const [imgError, setImgError] = useState(false);

  if (game.thumbnail && !imgError) {
    return (
      <img
        src={game.thumbnail}
        alt={`${game.title} cover`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
      />
    );
  }

  const isReading = game.category === 'Books' || game.category === 'Manga';
  const isMovie = game.category === 'Movies';

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#231947] via-[#141124] to-[#0b0914] p-5 text-center">
      {isReading ? (
        <BookOpen className="h-10 w-10 text-violet-300/80" aria-hidden="true" />
      ) : isMovie ? (
        <Film className="h-10 w-10 text-violet-300/80" aria-hidden="true" />
      ) : (
        <svg viewBox="0 0 80 80" className="h-12 w-12 text-violet-400/70" aria-hidden="true">
          <rect x="10" y="16" width="60" height="48" rx="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <polygon points="34,30 34,50 52,40" fill="currentColor" />
        </svg>
      )}
      <span className="mt-2.5 line-clamp-2 font-display text-sm font-bold text-violet-100/90">
        {game.title}
      </span>
      <span className="mt-1 text-[11px] text-violet-300/70">
        {game.category}
      </span>
    </div>
  );
};
