import React, { useEffect, useState } from 'react';
import {
  CheckSquare,
  ClipboardPaste,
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
import { MAX_IMAGE_UPLOAD_BYTES, sanitizeExternalUrl } from '../utils/security';

type SaveMode = ItemType | 'task';

interface SaveDraft {
  mode: SaveMode;
  boardId: string;
  title: string;
  url: string;
  content: string;
  thumbnail: string;
  fileSize: string;
  fileExt: string;
  duration: string;
  tagsText: string;
}

const DRAFT_STORAGE_KEY = 'reminder_save_draft_v1';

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

const clearDraft = () => {
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // ignore
  }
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
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);

  const applyPastedText = (rawText: string) => {
    const txt = rawText.trim();
    if (!txt) return;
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
      if (!title.trim()) {
        try {
          const parsed = new URL(txt);
          const host = parsed.hostname.replace(/^www\./, '');
          setTitle(host.includes('facebook') ? 'โพสต์ Facebook ที่บันทึกไว้' : host);
        } catch {
          setTitle('Saved Link');
        }
      }
    } else {
      setMode('note');
      if (!title.trim()) setTitle(txt.slice(0, 42));
      setContent(txt);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setPasteNotice(null);

    if (initialDrop?.files && initialDrop.files.length > 0) {
      setBoardId(defaultBoardId || activeBoards[0]?.id || '');
      handleFileSelected(initialDrop.files[0]);
      return;
    }

    if (initialDrop?.text) {
      setBoardId(defaultBoardId || activeBoards[0]?.id || '');
      setTitle('');
      setUrl('');
      setContent('');
      applyPastedText(initialDrop.text);
      return;
    }

    // Restore saved draft if user switched apps on mobile and came back!
    try {
      const savedRaw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (savedRaw) {
        const draft = JSON.parse(savedRaw) as Partial<SaveDraft>;
        const validBoard = activeBoards.some((b) => b.id === draft.boardId)
          ? draft.boardId!
          : defaultBoardId || activeBoards[0]?.id || '';
        setMode(draft.mode || 'link');
        setBoardId(defaultBoardId || validBoard);
        setTitle(draft.title || '');
        setUrl(draft.url || '');
        setContent(draft.content || '');
        setThumbnail(draft.thumbnail || '');
        setFileSize(draft.fileSize || '');
        setFileExt(draft.fileExt || '');
        setDuration(draft.duration || '05:00');
        setTagsText(draft.tagsText || '');
        return;
      }
    } catch {
      // ignore
    }

    setMode('link');
    setBoardId(defaultBoardId || activeBoards[0]?.id || '');
    setTitle('');
    setUrl('');
    setContent('');
    setThumbnail('');
    setFileSize('');
    setFileExt('');
    setTagsText('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, defaultBoardId, initialDrop]);

  // Auto-save draft whenever fields change while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const draft: SaveDraft = {
      mode,
      boardId,
      title,
      url,
      content,
      thumbnail,
      fileSize,
      fileExt,
      duration,
      tagsText,
    };
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore
    }
  }, [isOpen, mode, boardId, title, url, content, thumbnail, fileSize, fileExt, duration, tagsText]);

  const handleFileSelected = (file: File) => {
    const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';
    setTitle(file.name);
    setFileSize(formatFileSize(file.size));
    setFileExt(ext);

    if (file.type.startsWith('image/')) {
      if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
        setPasteNotice('ไฟล์รูปภาพใหญ่เกิน 5 MB กรุณาย่อขนาดหรือใช้ลิงก์ Google Drive แทน');
        return;
      }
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

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text?.trim()) {
        applyPastedText(text);
        setPasteNotice('วางข้อมูลจากคลิปบอร์ดเรียบร้อยแล้ว!');
        window.setTimeout(() => setPasteNotice(null), 2200);
      } else {
        setPasteNotice('ไม่พบข้อความหรือลิงก์ในคลิปบอร์ด');
      }
    } catch {
      setPasteNotice('เบราว์เซอร์ไม่อนุญาตให้อ่านคลิปบอร์ดอัตโนมัติ — แตะค้างที่ช่อง URL แล้วกด "วาง" ได้เลย');
    }
  };

  if (!isOpen) return null;

  const handleCancel = () => {
    clearDraft();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!boardId) return;

    if (mode === 'task') {
      if (!title.trim()) return;
      onSaveTask(boardId, title.trim());
      clearDraft();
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

    const safeUrl = sanitizeExternalUrl(url);
    const safeThumb =
      thumbnail.startsWith('data:image/') || thumbnail.startsWith('/images/')
        ? thumbnail
        : sanitizeExternalUrl(thumbnail);

    onSaveItem(boardId, {
      type: mode,
      title: finalTitle,
      url: safeUrl,
      content: content.trim() || undefined,
      thumbnail:
        safeThumb ||
        (mode === 'image' && safeUrl ? safeUrl : undefined) ||
        (mode === 'video'
          ? 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=600&q=80'
          : undefined),
      fileSize: mode === 'file' ? fileSize || '2.1 MB' : undefined,
      fileExt: mode === 'file' ? fileExt || 'DOC' : undefined,
      duration: mode === 'video' ? duration || '04:30' : undefined,
      tags,
    });
    clearDraft();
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/45 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-white/95 backdrop-blur-xl border border-[var(--brand-border)] p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[17px] font-bold text-[var(--text-main)]">Universal Save</h2>
              <p className="text-[11.5px] text-[var(--text-muted)]">
                บันทึกร่างอัตโนมัติ — สลับแอปไปก๊อปลิงก์กลับมาไม่หาย
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-[var(--text-subtle)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 1-Tap Paste from Clipboard (Super handy on Mobile!) */}
        <button
          type="button"
          onClick={handlePasteFromClipboard}
          className="mb-3.5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--brand-bright)] bg-[var(--brand-tint)] px-3.5 py-2.5 text-[13px] font-semibold text-[var(--brand-dark)] hover:bg-[var(--brand-soft)] transition-colors cursor-pointer"
        >
          <ClipboardPaste className="h-4 w-4 text-[var(--brand)]" />
          <span>วางลิงก์จากคลิปบอร์ดทันที (1-Tap Paste)</span>
        </button>

        {pasteNotice && (
          <div className="mb-3 rounded-xl bg-[var(--brand-soft)] px-3 py-2 text-[12px] font-medium text-[var(--brand-dark)]">
            {pasteNotice}
          </div>
        )}

        {/* Mode Selector Pills */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 mb-4">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[12px] font-semibold transition-all cursor-pointer ${
                mode === m.id
                  ? 'bg-[var(--brand)] text-white shadow-sm'
                  : 'bg-[var(--brand-tint)] text-[var(--text-muted)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-dark)]'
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
            <label className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1">
              Save to Board
            </label>
            <select
              value={boardId}
              onChange={(e) => setBoardId(e.target.value)}
              className="w-full rounded-xl border border-[var(--brand-border)] bg-[var(--brand-tint)] px-3.5 py-2.5 text-[13.5px] font-medium text-[var(--text-main)] outline-none focus:border-[var(--brand)]"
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
            <label className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1">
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
              className="w-full rounded-xl border border-[var(--brand-border)] bg-white px-3.5 py-2.5 text-[13.5px] text-[var(--text-main)] outline-none focus:border-[var(--brand)]"
              required
            />
          </div>

          {/* URL Field for Link / Video / Image */}
          {(mode === 'link' || mode === 'video' || mode === 'image') && (
            <div>
              <label className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1">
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
                className="w-full rounded-xl border border-[var(--brand-border)] bg-white px-3.5 py-2.5 text-[13.5px] text-[var(--text-main)] outline-none focus:border-[var(--brand)]"
              />
            </div>
          )}

          {/* File / Image Upload Box */}
          {(mode === 'image' || mode === 'file') && (
            <div>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--brand-dashed)] bg-[var(--brand-tint)] p-4 text-center hover:bg-[var(--brand-soft)] transition-colors">
                <Upload className="h-5 w-5 text-[var(--brand)] mb-1" />
                <span className="text-[12.5px] font-semibold text-[var(--brand-dark)]">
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
                  className="mt-2 h-28 w-full rounded-xl object-cover border border-[var(--brand-border)]"
                />
              )}
            </div>
          )}

          {/* Video Duration */}
          {mode === 'video' && (
            <div>
              <label className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1">
                Duration
              </label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="10:24"
                className="w-32 rounded-xl border border-[var(--brand-border)] bg-white px-3.5 py-2 text-[13px] text-[var(--text-main)] outline-none focus:border-[var(--brand)]"
              />
            </div>
          )}

          {/* Note / Description */}
          {mode !== 'task' && (
            <div>
              <label className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1">
                {mode === 'note' ? 'Note Content' : 'Quick Note (Optional)'}
              </label>
              <textarea
                rows={mode === 'note' ? 4 : 2}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="เขียนรายละเอียดหรือเหตุผลที่บันทึกไว้..."
                className="w-full rounded-xl border border-[var(--brand-border)] bg-white px-3.5 py-2.5 text-[13.5px] text-[var(--text-main)] outline-none focus:border-[var(--brand)] resize-none"
              />
            </div>
          )}

          {/* Tags */}
          {mode !== 'task' && (
            <div>
              <label className="block text-[12px] font-semibold text-[var(--text-muted)] mb-1">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="facebook, ai, อ่านทีหลัง"
                className="w-full rounded-xl border border-[var(--brand-border)] bg-white px-3.5 py-2 text-[13px] text-[var(--text-main)] outline-none focus:border-[var(--brand)]"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-xl px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-muted)] hover:bg-slate-100 cursor-pointer"
            >
              Clear &amp; Cancel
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
