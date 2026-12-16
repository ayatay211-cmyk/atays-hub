import React, { useState } from 'react';
import { X } from 'lucide-react';
import { GameCategory, GameEntry } from '../types/game';

interface AddGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddGame: (game: GameEntry) => void;
}

const categories: GameCategory[] = ['Arcade', 'Port', 'Flash', 'Emulator', 'FNF', 'Tools', 'Movies', 'Books', 'Manga', 'Custom'];

export const AddGameModal: React.FC<AddGameModalProps> = ({ isOpen, onClose, onAddGame }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GameCategory>('Arcade');
  const [iframeInput, setIframeInput] = useState('');
  const [controls, setControls] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const rawEmbed = iframeInput.trim();

    if (!cleanTitle) {
      setError('Enter a title.');
      return;
    }
    if (!rawEmbed) {
      setError('Paste a URL or full <iframe> embed tag.');
      return;
    }

    let resolvedSrc = '';
    let resolvedTag = '';

    if (rawEmbed.toLowerCase().includes('<iframe')) {
      const match = rawEmbed.match(/src=["']([^"']+)["']/i);
      if (!match || !match[1]) {
        setError('Your <iframe> tag needs a valid src attribute.');
        return;
      }
      resolvedSrc = match[1].replace(/&amp;/g, '&').trim();
      resolvedTag = rawEmbed;
    } else {
      const cleanUrl = rawEmbed.replace(/&amp;/g, '&').trim();
      if (!(cleanUrl.startsWith('/') || /^https?:\/\//i.test(cleanUrl))) {
        setError('Enter a valid https:// URL, /games/... path, or <iframe> tag.');
        return;
      }
      resolvedSrc = cleanUrl;
      resolvedTag = `<iframe src="${resolvedSrc}" title="${cleanTitle.replace(/"/g, '')}" width="100%" height="100%" style="border:0;" allowfullscreen></iframe>`;
    }

    const newGame: GameEntry = {
      id: `custom-${Date.now()}`,
      title: cleanTitle,
      category,
      description: description.trim() || 'Custom iframe entry added to your Atayz Hub catalog.',
      controls: controls.trim() || 'Keyboard & Mouse',
      iframeSrc: resolvedSrc,
      iframe: resolvedTag,
      isCustom: true,
    };

    onAddGame(newGame);
    setTitle('');
    setIframeInput('');
    setControls('');
    setDescription('');
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-game-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-xl border border-violet-300/20 bg-[#141124] p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-violet-300/12 pb-4">
          <h2 id="add-game-title" className="font-display text-xl font-bold text-[#f5f3ff]">
            Add Iframe Entry
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#a59ec9] hover:bg-[#1c1733] hover:text-[#f5f3ff] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="game-title" className="block text-xs font-semibold text-[#c4b5fd] mb-1.5">
              Title
            </label>
            <input
              id="game-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Slope Tunnel or House on Haunted Hill"
              className="w-full rounded-lg border border-violet-300/20 bg-[#0b0914] px-3.5 py-2.5 text-sm text-[#f5f3ff] placeholder-[#736b99] focus:border-violet-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="game-category" className="block text-xs font-semibold text-[#c4b5fd] mb-1.5">
                Category
              </label>
              <select
                id="game-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as GameCategory)}
                className="w-full rounded-lg border border-violet-300/20 bg-[#0b0914] px-3.5 py-2.5 text-sm text-[#f5f3ff] focus:border-violet-400 focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="game-controls" className="block text-xs font-semibold text-[#c4b5fd] mb-1.5">
                Controls
              </label>
              <input
                id="game-controls"
                type="text"
                value={controls}
                onChange={(e) => setControls(e.target.value)}
                placeholder="WASD / Mouse"
                className="w-full rounded-lg border border-violet-300/20 bg-[#0b0914] px-3.5 py-2.5 text-sm text-[#f5f3ff] placeholder-[#736b99] focus:border-violet-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="game-iframe" className="block text-xs font-semibold text-[#c4b5fd] mb-1.5">
              Iframe URL or Full &lt;iframe&gt; Tag
            </label>
            <textarea
              id="game-iframe"
              rows={3}
              value={iframeInput}
              onChange={(e) => setIframeInput(e.target.value)}
              placeholder='<iframe src="https://example.com/game" allowfullscreen></iframe> or /games/void-runner.html'
              className="w-full rounded-lg border border-violet-300/20 bg-[#0b0914] px-3.5 py-2.5 font-mono text-xs text-[#f5f3ff] placeholder-[#736b99] focus:border-violet-400 focus:outline-none"
            />
            <p className="mt-1.5 text-[11px] text-[#a59ec9]">
              External sites that enforce X-Frame-Options: SAMEORIGIN (such as CrazyGames) block iframe embeds in the browser.
            </p>
          </div>

          <div>
            <label htmlFor="game-desc" className="block text-xs font-semibold text-[#c4b5fd] mb-1.5">
              Short Description
            </label>
            <input
              id="game-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Fast-paced obstacle course in the browser."
              className="w-full rounded-lg border border-violet-300/20 bg-[#0b0914] px-3.5 py-2.5 text-sm text-[#f5f3ff] placeholder-[#736b99] focus:border-violet-400 focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-violet-300/20 bg-[#1c1733] px-4 py-2 text-sm font-semibold text-[#c4b5fd] hover:bg-[#262044] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-500 cursor-pointer"
            >
              Save to Hub
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
