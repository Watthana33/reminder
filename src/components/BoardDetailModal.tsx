import React, { useState } from 'react';
import {
  Check,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Link2,
  Play,
  Plus,
  StickyNote,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import type { Board, ItemType } from '../types/pinora';
import { sanitizeExternalUrl } from '../utils/security';

interface BoardDetailModalProps {
  board: Board | null;
  onClose: () => void;
  onToggleChecklist: (boardId: string, checklistId: string) => void;
  onAddChecklistTask: (boardId: string, text: string) => void;
  onDeleteChecklistTask: (boardId: string, checklistId: string) => void;
  onDeleteItem: (boardId: string, itemId: string) => void;
  onOpenAddItem: (boardId: string) => void;
}

export const BoardDetailModal: React.FC<BoardDetailModalProps> = ({
  board,
  onClose,
  onToggleChecklist,
  onAddChecklistTask,
  onDeleteChecklistTask,
  onDeleteItem,
  onOpenAddItem,
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | ItemType>('all');
  const [newTaskText, setNewTaskText] = useState('');

  if (!board) return null;

  const filteredItems =
    typeFilter === 'all'
      ? board.items
      : board.items.filter((i) => i.type === typeFilter);

  const doneCount = board.checklist.filter((c) => c.done).length;
  const progress =
    board.checklist.length > 0
      ? Math.round((doneCount / board.checklist.length) * 100)
      : 0;

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    onAddChecklistTask(board.id, newTaskText.trim());
    setNewTaskText('');
  };

  const getTypeIcon = (type: ItemType) => {
    switch (type) {
      case 'image':
        return <ImageIcon className="h-4 w-4 text-[#7C3AED]" />;
      case 'video':
        return <Video className="h-4 w-4 text-rose-500" />;
      case 'file':
        return <FileText className="h-4 w-4 text-indigo-600" />;
      case 'link':
        return <Link2 className="h-4 w-4 text-sky-600" />;
      case 'note':
        return <StickyNote className="h-4 w-4 text-amber-500" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B4B]/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white/95 backdrop-blur-xl border border-[#EDE9FE] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start sm:items-center justify-between gap-2 border-b border-[var(--brand-border)] px-4 sm:px-6 py-4 bg-[var(--brand-tint)]">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[17px] sm:text-[19px] font-extrabold text-[var(--text-main)] truncate max-w-full">
                {board.title}
              </h2>
              <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--brand-dark)] shrink-0">
                {board.category}
              </span>
            </div>
            <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
              {board.items.length} saved items • {board.checklist.length} tasks • {board.updatedAt}
            </p>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => onOpenAddItem(board.id)}
              className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-3 sm:px-3.5 py-2 text-[12.5px] font-semibold whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>Add Item</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-xl p-2 text-[var(--text-subtle)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)] cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Interactive Checklist Section */}
          <div className="rounded-2xl bg-[#F3FBF6] border border-[#D6F3E3] p-4">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-[13.5px] font-bold text-[#112A22]">
                Checklist ({doneCount}/{board.checklist.length})
              </h3>
              <span className="text-[12px] font-bold text-[#0F7A43] tabular-nums">
                {progress}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#D6F3E3] mb-3.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#56DC8F] to-[#169C58] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="space-y-2 mb-3">
              {board.checklist.map((c) => (
                <div
                  key={c.id}
                  className="group/row flex items-center justify-between gap-2 rounded-xl bg-white/90 px-3 py-2.5 border border-[var(--brand-border)]"
                >
                  <button
                    type="button"
                    onClick={() => onToggleChecklist(board.id, c.id)}
                    className="flex flex-1 min-w-0 items-center gap-2.5 text-left cursor-pointer"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${
                        c.done
                          ? 'border-[var(--brand)] bg-[var(--brand)] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {c.done && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <span
                      className={`text-[13px] min-w-0 flex-1 break-all sm:break-words ${
                        c.done
                          ? 'line-through text-[var(--text-subtle)]'
                          : 'text-[var(--text-main)] font-medium'
                      }`}
                    >
                      {c.text}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteChecklistTask(board.id, c.id)}
                    className="shrink-0 opacity-100 sm:opacity-65 sm:group-hover/row:opacity-100 rounded-lg p-1.5 text-rose-500 bg-rose-50/70 sm:bg-transparent sm:text-[#8CA39A] hover:bg-rose-50 hover:text-rose-600 transition-all cursor-pointer"
                    aria-label="Delete task"
                    title="ลบรายการนี้"
                  >
                    <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddTask} className="flex gap-2">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder="เพิ่มรายการ Checklist ใหม่..."
                className="flex-1 rounded-xl border border-[#EDE9FE] bg-white px-3 py-2 text-[13px] text-[#1E1B4B] outline-none focus:border-[#7C3AED]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#E6FAF0] px-3.5 py-2 text-[12.5px] font-semibold text-[#0F7A43] hover:bg-[#D0F5E2] cursor-pointer"
              >
                Add
              </button>
            </form>
          </div>

          {/* Saved Items Section */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-[14px] font-bold text-[#1E1B4B]">Saved Items</h3>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'image', 'video', 'link', 'file', 'note'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTypeFilter(t)}
                    className={`rounded-full px-3 py-1 text-[11.5px] font-semibold capitalize transition-colors cursor-pointer ${
                      typeFilter === t
                        ? 'bg-[#169C58] text-white'
                        : 'bg-[#F3FBF6] text-[#526B62] hover:bg-[#E6FAF0] hover:text-[#0F7A43]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DDD6FE] py-10 text-center text-[13px] text-[#9CA3AF]">
                No items in this category yet. Click &ldquo;Add Item&rdquo; to save something!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="group/item relative flex flex-col overflow-hidden rounded-2xl border border-[#EDE9FE] bg-white p-3 shadow-xs hover:border-[#C4B5FD] transition-all"
                  >
                    {item.thumbnail && (
                      <div className="relative mb-2.5 overflow-hidden rounded-xl aspect-[16/9] bg-[#F5F3FF]">
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                        {item.type === 'video' && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white border border-white/80">
                              <Play className="h-4 w-4 fill-white ml-0.5" />
                            </span>
                          </div>
                        )}
                        {item.duration && (
                          <span className="absolute bottom-1.5 right-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            {item.duration}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <span className="mt-0.5 shrink-0">{getTypeIcon(item.type)}</span>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-bold text-[var(--text-main)] leading-snug break-all sm:break-words">
                            {item.title}
                          </div>
                          {item.fileSize && (
                            <div className="text-[11px] font-medium text-[var(--brand)] mt-0.5">
                              {item.fileExt} • {item.fileSize}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {sanitizeExternalUrl(item.url) && (
                          <a
                            href={sanitizeExternalUrl(item.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg p-1.5 text-[var(--brand)] bg-[var(--brand-soft)]/60 sm:bg-transparent hover:bg-[var(--brand-soft)]"
                            title="Open link"
                          >
                            <ExternalLink className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                          </a>
                        )}
                        <button
                          onClick={() => onDeleteItem(board.id, item.id)}
                          className="rounded-lg p-1.5 text-rose-500 bg-rose-50/70 sm:bg-transparent sm:text-[#8CA39A] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          title="ลบรายการนี้"
                        >
                          <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                        </button>
                      </div>
                    </div>

                    {item.content && (
                      <p className="mt-2 whitespace-pre-line rounded-xl bg-[#F9F8FF] p-2.5 text-[12px] text-[#4B5563] leading-relaxed">
                        {item.content}
                      </p>
                    )}

                    {item.tags && item.tags.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-[#F5F3FF] px-2 py-0.5 text-[10.5px] font-medium text-[#7C3AED]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
