import React, { useState } from 'react';
import { FolderPlus, X } from 'lucide-react';
import type { Board } from '../types/pinora';

interface NewBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateBoard: (board: Board) => void;
}

const PRESET_COVERS = [
  {
    label: 'Dreamy Lavender',
    url: '/images/game-dev-cover.jpg',
  },
  {
    label: 'Minimal Workspace',
    url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Kyoto Sunset',
    url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
  },
  {
    label: 'Modern Architecture',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
  },
];

const ICON_OPTIONS: { id: Board['icon']; label: string }[] = [
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'briefcase', label: 'Work' },
  { id: 'graduation', label: 'Study' },
  { id: 'plane', label: 'Travel' },
  { id: 'lightbulb', label: 'Ideas' },
  { id: 'gamepad', label: 'Game' },
  { id: 'film', label: 'Media' },
  { id: 'heart', label: 'Personal' },
];

export const NewBoardModal: React.FC<NewBoardModalProps> = ({
  isOpen,
  onClose,
  onCreateBoard,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Personal');
  const [icon, setIcon] = useState<Board['icon']>('sparkles');
  const [coverUrl, setCoverUrl] = useState(PRESET_COVERS[0].url);
  const [tasksText, setTasksText] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const checklist = tasksText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((text, idx) => ({
        id: `chk-${Date.now()}-${idx}`,
        text,
        done: false,
      }));

    const newBoard: Board = {
      id: `board-${Date.now()}`,
      title: title.trim(),
      category: category.trim() || 'General',
      icon,
      layout: 'clean-cover',
      updatedAt: 'Updated just now',
      collaborators: [],
      items: [
        {
          id: `item-${Date.now()}-cover`,
          type: 'image',
          title: `${title.trim()} Cover`,
          thumbnail: coverUrl || PRESET_COVERS[0].url,
          createdAt: 'Just now',
        },
      ],
      checklist,
    };

    onCreateBoard(newBoard);
    setTitle('');
    setTasksText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B4B]/40 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl bg-white/95 backdrop-blur-xl border border-[#EDE9FE] p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E6FAF0] text-[#169C58]">
              <FolderPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[17px] font-bold text-[#112A22]">สร้างบอร์ดใหม่</h2>
              <p className="text-[12px] text-[#526B62]">จัดหมวดหมู่ลิงก์ Facebook ความรู้ และไอเดียของคุณ</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-[#9CA3AF] hover:bg-[#F5F3FF] hover:text-[#7C3AED] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-semibold text-[#4B5563] mb-1">
              Board Name
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น Side Project, สูตรอาหาร, แพลนเที่ยว..."
              className="w-full rounded-xl border border-[#EDE9FE] bg-white px-3.5 py-2.5 text-[13.5px] text-[#1E1B4B] outline-none focus:border-[#7C3AED]"
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-[#4B5563] mb-1">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Work, Study..."
                className="w-full rounded-xl border border-[#EDE9FE] bg-white px-3.5 py-2 text-[13px] text-[#1E1B4B] outline-none focus:border-[#7C3AED]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#4B5563] mb-1">
                Icon Style
              </label>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value as Board['icon'])}
                className="w-full rounded-xl border border-[#EDE9FE] bg-[#F9F8FF] px-3 py-2 text-[13px] text-[#1E1B4B] outline-none focus:border-[#7C3AED]"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Preset Cover Picker */}
          <div>
            <label className="block text-[12px] font-semibold text-[#4B5563] mb-1.5">
              Cover Image
            </label>
            <div className="grid grid-cols-4 gap-2">
              {PRESET_COVERS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setCoverUrl(preset.url)}
                  className={`relative overflow-hidden rounded-xl aspect-[4/3] border-2 transition-all cursor-pointer ${
                    coverUrl === preset.url
                      ? 'border-[#7C3AED] ring-2 ring-[#7C3AED]/30'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Optional Initial Checklist */}
          <div>
            <label className="block text-[12px] font-semibold text-[#4B5563] mb-1">
              Initial Checklist (one per line, optional)
            </label>
            <textarea
              rows={3}
              value={tasksText}
              onChange={(e) => setTasksText(e.target.value)}
              placeholder={'รวบรวม Reference\nวางโครงสร้างโปรเจกต์\nแชร์ให้ทีมดู'}
              className="w-full rounded-xl border border-[#EDE9FE] bg-white px-3.5 py-2 text-[13px] text-[#1E1B4B] outline-none focus:border-[#7C3AED] resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-[13.5px] font-semibold text-[#6B7280] hover:bg-[#F3F4F6] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-brand rounded-xl px-5 py-2.5 text-[13.5px] font-bold cursor-pointer"
            >
              Create Board
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
