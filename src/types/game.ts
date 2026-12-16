export type GameCategory =
  | 'Arcade'
  | 'Port'
  | 'Flash'
  | 'Emulator'
  | 'FNF'
  | 'Tools'
  | 'Books'
  | 'Manga'
  | 'Movies'
  | 'Custom';

export interface GameEntry {
  id: string;
  title: string;
  category: GameCategory;
  description: string;
  controls: string;
  thumbnail?: string;
  iframeSrc: string;
  iframe: string;
  featured?: boolean;
  isCustom?: boolean;
}

export interface GamesCatalog {
  hub: string;
  games: GameEntry[];
}

export interface BooksCatalog {
  hub: string;
  library: GameEntry[];
}

export interface MoviesCatalog {
  hub: string;
  movies: GameEntry[];
}

export type SoundCategory = 'Meme' | 'Gaming' | 'Effects';

export interface SoundPadEntry {
  id: string;
  title: string;
  category: SoundCategory;
  mp3Url: string;
  hotkey?: string;
}

export interface SoundboardCatalog {
  hub: string;
  portals: GameEntry[];
  sounds: SoundPadEntry[];
}
