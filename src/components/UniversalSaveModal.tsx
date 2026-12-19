import React, { useEffect, useState } from 'react';
import {
  CheckSquare,
  FileText,
  Image as ImageIcon,
  Link2,
  StickyNote,
  Upload,
  Video,
  X,
  Sparkles,
} from 'lucide-react';
import type { Board, BoardItem, ItemType } from '../types/pinora';

type SaveMode = ItemType | 'task';

interface UniversalSaveModalProps {
  isOpen: boolean;
  boards: Board[];
  defaultBoardId?: string;
  initialDrop?: { files?: File[]; text?: string } | null;
  onClose: () => void;
  onSaveItem: (boardId: string, item: Omit<BoardItem, 'id' | 'createdAt'>) => void;
  onSaveTask: (boardId: string, taskText: string) => void;
}

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const UniversalSaveModal: React.FC<UniversalSaveModalProps> = ({
  isOpen,
  boards,
  defaultBoardId,
  initialDrop,
  onClose,
  onSaveItem,
  onSaveTask,
}) => {
  const activeBoards = boards.filter((b) => !b.archived && !b.trashed);
  const [mode, setMode] = useState<SaveMode>('link');
  const [boardId, setBoardId] = useState<string>(defaultBoardId || activeBoards[0]?.id || '');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [content, setContent] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [fileExt, setFileExt] = useState('');
  const [duration, setDuration] = useState('05:00');
  const [tagsText, setTagsText] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setBoardId(defaultBoardId || activeBoards[0]?.id || '');
    setTitle('');
    setUrl('');
    setContent('');
    setThumbnail('');
    setFileSize('');
    setFileExt('');
    setTagsText('');

    if (initialDrop?.files && initialDrop.files.length > 0) {
      const file = initialDrop.files[0];
      handleFileSelected(file);
    } else if (initialDrop?.text) {
      const txt = initialDrop.text.trim();
      if (/^https?:\/\//i.test(txt)) {
        if (/(youtube\.com|youtu\.be|vimeo\.com)/i.test(txt)) {
          setMode('video');
        } else if (/\.(png|jpe?g|gif|webp|avif)(\?.*)?$/i.test(txt)) {
          setMode('image');
          setThumbnail(txt);
        } else {
          setMode('link');
        }
        setUrl(txt);
        try {
          const host = new URL(txt).hostname.replace(/^www\./, '');
          setTitle(host);
        } catch {
          setTitle('Saved Link');
        }
      } else {
        setMode('note');
        setTitle(txt.slice(0, 42));
        setContent(txt);
      }
    } else {
      setMode('link');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, defaultBoardId, initialDrop]);

  const handleFileSelected = (file: File) => {
    const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';
    setTitle(file.name);
    setFileSize(formatFileSize(file.size));
    setFileExt(ext);

    if (file.type.startsWith('image/')) {
      setMode('image');
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setThumbnail(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else if (file.type.startsWith('video/')) {
      setMode('video');
    } else {
      setMode('file');
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!boardId) return;

    if (mode === 'task') {
      if (!title.trim()) return;
      onSaveTask(boardId, title.trim());
      onClose();
      return;
    }

    const finalTitle =
      title.trim() ||
      (url.trim() ? url.replace(/^https?:\/\//, '').slice(0, 40) : 'Untitled Item');

    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSaveItem(boardId, {
      type: mode,
      title: finalTitle,
      url: url.trim() || undefined,
      content: content.trim() || undefined,
      thumbnail:
        thumbnail.trim() ||
        (mode === 'image' && url.trim() ? url.trim() : undefined) ||
        (mode === 'video'
          ? 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=600&q=80'
          : undefined),
      fileSize: mode === 'file' ? fileSize || '2.1 MB' : undefined,
      fileExt: mode === 'file' ? fileExt || 'DOC' : undefined,
      duration: mode === 'video' ? duration || '04:30' : undefined,
      tags,
    });
    onClose();
  };

  const modes: { id: SaveMode; label: string; icon: React.ReactNode }[] = [
    { id: 'link', label: 'Link', icon: <Link2 className="h-3.5 w-3.5" /> },
    { id: 'note', label: 'Note', icon: <StickyNote className="h-3.5 w-3.5" /> },
    { id: 'image', label: 'Image', icon: <ImageIcon className="h-3.5 w-3.5" /> },
    { id: 'video', label: 'Video', icon: <Video className="h-3.5 w-3.5" /> },
    { id: 'file', label: 'File', icon: <FileText className="h-3.5 w-3.5" /> },
    { id: 'task', label: 'Task', icon: <CheckSquare className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B4B]/40 backdrop-blur-xs">
      <div
        className="w-full max-w-lg rounded-3xl bg-white/95 backdrop-blur-xl border border-[#D6F3E3] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E6FAF0] text-[#169C58]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[17px] font-bold text-[#112A22]">Universal Save</h2>
              <p className="text-[12px] text-[#526B62]">
                เก็บลิงก์ Facebook, เว็บเรียนรู้, ไฟล์ หรือโน้ตลง Reminder ทันที
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-[#8CA39A] hover:bg-[#F3FBF6] hover:text-[#169C58] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Selector Pills */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 mb-4">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[12px] font-semibold transition-all cursor-pointer ${
                mode === m.id
                  ? 'bg-[#169C58] text-white shadow-sm'
                  : 'bg-[#F3FBF6] text-[#4B635B] hover:bg-[#E6FAF0] hover:text-[#0F7A43]'
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Destination Board */}
          <div>
            <label className="block text-[12px] font-semibold text-[#4B5563] mb-1">
              Save to Board
            </label>
            <select
              value={boardId}
              onChange={(e) => setBoardId(e.target.value)}
              className="w-full rounded-xl border border-[#EDE9FE] bg-[#F9F8FF] px-3.5 py-2.5 text-[13.5px] font-medium text-[#1E1B4B] outline-none focus:border-[#7C3AED]"
              required
            >
              {activeBoards.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.category})
                </option>
              ))}
            </select>
          </div>

          {/* Title / Task Name */}
          <div>
            <label className="block text-[12px] font-semibold text-[#4B5563] mb-1">
              {mode === 'task' ? 'Checklist Task' : 'Title'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                mode === 'task'
                  ? 'e.g. สรุปโน้ตประชุมทีมดีไซน์...'
                  : 'ตั้งชื่อให้หาง่ายในอนาคต...'
              }
              className="w-full rounded-xl border border-[#EDE9FE] bg-white px-3.5 py-2.5 text-[13.5px] text-[#1E1B4B] outline-none focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/10"
              required
            />
          </div>

          {/* URL Field for Link / Video / Image */}
          {(mode === 'link' || mode === 'video' || mode === 'image') && (
            <div>
              <label className="block text-[12px] font-semibold text-[#4B5563] mb-1">
                {mode === 'image' ? 'Image URL (or upload below)' : 'URL'}
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (mode === 'image') setThumbnail(e.target.value);
                }}
                placeholder="https://..."
                className="w-full rounded-xl border border-[#EDE9FE] bg-white px-3.5 py-2.5 text-[13.5px] text-[#1E1B4B] outline-none focus:border-[#7C3AED]"
              />
            </div>
          )}

          {/* File / Image Upload Box */}
          {(mode === 'image' || mode === 'file') && (
            <div>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#C4B5FD] bg-[#F5F3FF]/60 p-4 text-center hover:bg-[#EDE9FE]/50 transition-colors">
                <Upload className="h-5 w-5 text-[#7C3AED] mb-1" />
                <span className="text-[12.5px] font-semibold text-[#6D28D9]">
                  {thumbnail
                    ? 'Image ready! Click to replace'
                    : fileSize
                    ? `${title} (${fileSize})`
                    : 'Click to pick a file or image from your device'}
                </span>
                <input
                  type="file"
                  accept={mode === 'image' ? 'image/*' : '*/*'}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelected(file);
                  }}
                />
              </label>
              {mode === 'image' && thumbnail && (
                <img
                  src={thumbnail}
                  alt="Preview"
                  className="mt-2 h-28 w-full rounded-xl object-cover border border-[#EDE9FE]"
                />
              )}
            </div>
          )}

          {/* Video Duration */}
          {mode === 'video' && (
            <div>
              <label className="block text-[12px] font-semibold text-[#4B5563] mb-1">
                Duration
              </label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="10:24"
                className="w-32 rounded-xl border border-[#EDE9FE] bg-white px-3.5 py-2 text-[13px] text-[#1E1B4B] outline-none focus:border-[#7C3AED]"
              />
            </div>
          )}

          {/* Note / Description */}
          {mode !== 'task' && (
            <div>
              <label className="block text-[12px] font-semibold text-[#4B5563] mb-1">
                {mode === 'note' ? 'Note Content' : 'Quick Note (Optional)'}
              </label>
              <textarea
                rows={mode === 'note' ? 4 : 2}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="เขียนรายละเอียดหรือเหตุผลที่บันทึกไว้..."
                className="w-full rounded-xl border border-[#EDE9FE] bg-white px-3.5 py-2.5 text-[13.5px] text-[#1E1B4B] outline-none focus:border-[#7C3AED] resize-none"
              />
            </div>
          )}

          {/* Tags */}
          {mode !== 'task' && (
            <div>
              <label className="block text-[12px] font-semibold text-[#4B5563] mb-1">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="design, reference, urgent"
                className="w-full rounded-xl border border-[#EDE9FE] bg-white px-3.5 py-2 text-[13px] text-[#1E1B4B] outline-none focus:border-[#7C3AED]"
              />
            </div>
          )}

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
              className="btn-brand rounded-xl px-5 py-2.5 text-[13.5px] font-bold active:scale-[0.98] cursor-pointer"
            >
              Save to Reminder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
