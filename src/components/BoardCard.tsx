import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  Briefcase,
  Check,
  ChevronRight,
  Film,
  FileArchive,
  Folder,
  Gamepad2,
  GraduationCap,
  Heart,
  Lightbulb,
  MoreHorizontal,
  Pin,
  Plane,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import type { Board } from '../types/pinora';

interface BoardCardProps {
  board: Board;
  onOpenBoard: (board: Board) => void;
  onToggleChecklist: (boardId: string, checklistId: string) => void;
  onQuickAddItem: (boardId: string) => void;
  onTogglePin: (boardId: string) => void;
  onToggleStar: (boardId: string) => void;
  onArchiveBoard: (boardId: string) => void;
  onTrashBoard: (boardId: string) => void;
  onRestoreBoard: (boardId: string) => void;
  onPermanentDelete: (boardId: string) => void;
}

const renderBoardIcon = (icon: Board['icon']) => {
  switch (icon) {
    case 'gamepad':
      return <Gamepad2 className="h-[18px] w-[18px] text-[#0F7A43]" />;
    case 'plane':
      return <Plane className="h-[18px] w-[18px] text-[#0284C7]" />;
    case 'graduation':
      return <GraduationCap className="h-[18px] w-[18px] text-[#112A22]" />;
    case 'briefcase':
      return <Briefcase className="h-[18px] w-[18px] text-[#B08D3B]" />;
    case 'lightbulb':
      return <Lightbulb className="h-[18px] w-[18px] text-[#C8A858]" />;
    case 'film':
      return <Film className="h-[18px] w-[18px] text-[#169C58]" />;
    case 'heart':
      return <Heart className="h-[18px] w-[18px] fill-[#169C58] text-[#169C58]" />;
    case 'sparkles':
      return <Sparkles className="h-[18px] w-[18px] text-[#169C58]" />;
    default:
      return <Folder className="h-[18px] w-[18px] text-[#169C58]" />;
  }
};

export const BoardCard: React.FC<BoardCardProps> = ({
  board,
  onOpenBoard,
  onToggleChecklist,
  onQuickAddItem,
  onTogglePin,
  onToggleStar,
  onArchiveBoard,
  onTrashBoard,
  onRestoreBoard,
  onPermanentDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const totalItems = board.items.length + (board.baseItemCountOffset ?? 0);
  const imageItems = board.items.filter((i) => i.thumbnail);
  const videoItem = board.items.find((i) => i.type === 'video');
  const fileItem = board.items.find((i) => i.type === 'file');

  const checklistTotal = board.checklist.length;
  const checklistDone = board.checklist.filter((c) => c.done).length;
  const progressPercent =
    checklistTotal > 0 ? Math.round((checklistDone / checklistTotal) * 100) : 0;

  return (
    <article
      onClick={() => onOpenBoard(board)}
      className={`glass-card group relative flex flex-col rounded-[22px] p-4 cursor-pointer break-inside-avoid mb-5 ${
        menuOpen ? 'z-50' : 'z-0'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {board.headerThumb ? (
            <img
              src={board.headerThumb}
              alt=""
              className="h-9 w-9 shrink-0 rounded-xl object-cover border border-[var(--brand-border)] shadow-xs"
            />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)]">
              {renderBoardIcon(board.icon)}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              {board.headerThumb && (
                <span className="shrink-0">{renderBoardIcon(board.icon)}</span>
              )}
              <h3 className="truncate text-[15px] font-bold text-[var(--text-main)] group-hover:text-[var(--brand)] transition-colors">
                {board.title}
              </h3>
            </div>
            <p className="text-[11.5px] font-medium text-[var(--text-muted)] truncate">
              {totalItems} items • {board.updatedAt}
            </p>
          </div>
        </div>

        {/* Context Menu */}
        <div
          className="relative shrink-0"
          ref={menuRef}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8CA39A] transition-colors hover:bg-[#E6FAF0] hover:text-[#169C58] cursor-pointer"
            aria-label="Board options"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {menuOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-9 z-50 w-48 rounded-2xl bg-white border border-[var(--brand-border)] p-1.5 shadow-2xl"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenBoard(board);
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 sm:py-2 text-[13.5px] sm:text-[12.5px] text-[var(--text-main)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-dark)] cursor-pointer"
              >
                <ExternalLink className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                Open Board
              </button>
              {!board.trashed && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickAddItem(board.id);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 sm:py-2 text-[13.5px] sm:text-[12.5px] text-[var(--text-main)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-dark)] cursor-pointer"
                >
                  <Plus className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                  Add Item
                </button>
              )}
              {!board.trashed && !board.archived && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePin(board.id);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 sm:py-2 text-[13.5px] sm:text-[12.5px] text-[var(--text-main)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-dark)] cursor-pointer"
                  >
                    <Pin className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    {board.pinned ? 'Unpin Board' : 'Pin Board'}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onArchiveBoard(board.id);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 sm:py-2 text-[13.5px] sm:text-[12.5px] text-[var(--text-main)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-dark)] cursor-pointer"
                  >
                    <Archive className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    Archive
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTrashBoard(board.id);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 sm:py-2 text-[13.5px] sm:text-[12.5px] font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    Move to Trash
                  </button>
                </>
              )}
              {(board.archived || board.trashed) && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRestoreBoard(board.id);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 sm:py-2 text-[13.5px] sm:text-[12.5px] text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    Restore Board
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPermanentDelete(board.id);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 sm:py-2 text-[13.5px] sm:text-[12.5px] font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    Delete Forever
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Media Section by Layout Variant */}
      {board.layout === 'hero-overlay' && imageItems[0]?.thumbnail && (
        <div className="relative mb-3 overflow-hidden rounded-2xl aspect-[16/10] bg-[#EDE9FE]">
          <img
            src={imageItems[0].thumbnail}
            alt={board.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B4B]/80 via-[#1E1B4B]/15 to-transparent" />
          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
            <div>
              <div className="text-[16px] font-bold text-white leading-tight drop-shadow-xs">
                {board.coverOverlayTitle ?? board.title}
              </div>
              <div className="text-[11.5px] font-medium text-white/85">
                {board.coverOverlaySubtitle ?? board.category}
              </div>
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/25 backdrop-blur-md text-white border border-white/40 transition-transform group-hover:translate-x-0.5">
              <ChevronRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      )}

      {board.layout === 'collage-grid' && (
        <div className="grid grid-cols-2 gap-1.5 mb-1 overflow-hidden rounded-2xl">
          {imageItems.slice(0, 4).map((img, idx) => (
            <div
              key={img.id}
              className={`overflow-hidden rounded-xl bg-[#EDE9FE] ${
                idx < 2 ? 'aspect-[4/4.3]' : 'aspect-[4/3.2]'
              }`}
            >
              <img
                src={img.thumbnail}
                alt={img.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      )}

      {board.layout === 'video-featured' && videoItem && (
        <div className="mb-3">
          <div className="relative overflow-hidden rounded-2xl aspect-[16/9.6] bg-slate-900">
            <img
              src={videoItem.thumbnail}
              alt={videoItem.title}
              className="h-full w-full object-cover opacity-95 transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/15">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black/50 backdrop-blur-sm border-2 border-white/90 text-white shadow-lg transition-transform group-hover:scale-110">
                <Play className="h-4 w-4 fill-white ml-0.5" />
              </div>
            </div>
            {videoItem.duration && (
              <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                {videoItem.duration}
              </span>
            )}
          </div>
          <div className="mt-2.5 text-[14px] font-bold text-[#1E1B4B] leading-snug">
            {videoItem.title}
          </div>
        </div>
      )}

      {board.layout === 'clean-cover' && imageItems[0]?.thumbnail && (
        <div className="mb-3 overflow-hidden rounded-2xl aspect-[16/9.5] bg-[#EDE9FE]">
          <img
            src={imageItems[0].thumbnail}
            alt={board.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}

      {board.layout === 'asymmetric-collage' && (
        <div className="grid grid-cols-5 gap-1.5 mb-1">
          {imageItems[0]?.thumbnail && (
            <div className="col-span-3 row-span-2 overflow-hidden rounded-xl bg-[#EDE9FE] aspect-[4/4.6]">
              <img
                src={imageItems[0].thumbnail}
                alt={imageItems[0].title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          )}
          {imageItems[1]?.thumbnail && (
            <div className="col-span-2 overflow-hidden rounded-xl bg-[#EDE9FE] aspect-[4/3.2]">
              <img
                src={imageItems[1].thumbnail}
                alt={imageItems[1].title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          )}
          {imageItems[2]?.thumbnail && (
            <div className="relative col-span-2 overflow-hidden rounded-xl bg-[#EDE9FE] aspect-[4/3.2]">
              <img
                src={imageItems[2].thumbnail}
                alt={imageItems[2].title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-[#1E1B4B]/45 backdrop-blur-[1px]">
                <span className="text-[14px] font-bold text-white">+{Math.max(3, board.items.length)}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {board.layout === 'media-mix' && (
        <div className="grid grid-cols-2 gap-1.5 mb-1">
          {/* Top-left video tile */}
          {videoItem ? (
            <div className="relative overflow-hidden rounded-xl aspect-[4/3.2] bg-slate-900">
              <img
                src={videoItem.thumbnail}
                alt={videoItem.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-white">
                <Play className="h-3.5 w-3.5 fill-white" />
                <span className="text-[10.5px] font-semibold tabular-nums">
                  {videoItem.duration ?? '0:45'}
                </span>
              </div>
            </div>
          ) : null}

          {/* Top-right file tile */}
          {fileItem ? (
            <div className="flex flex-col items-center justify-center rounded-xl bg-[var(--brand-tint)] border border-[var(--brand-border)] p-2.5 text-center aspect-[4/3.2]">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)] mb-1.5">
                <FileArchive className="h-5 w-5" />
              </div>
              <div className="w-full truncate text-[12px] font-bold text-[var(--text-main)]">
                {fileItem.title}
              </div>
              <div className="text-[10.5px] font-medium text-[var(--text-muted)]">
                {fileItem.fileSize ?? '12 MB'}
              </div>
            </div>
          ) : null}

          {/* Bottom 2 images */}
          {imageItems
            .filter((i) => i.type === 'image')
            .slice(0, 2)
            .map((img) => (
              <div
                key={img.id}
                className="overflow-hidden rounded-xl aspect-[4/3] bg-[#EDE9FE]"
              >
                <img
                  src={img.thumbnail}
                  alt={img.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            ))}
        </div>
      )}

      {/* Checklist + Character Layout (Personal Life) */}
      {board.layout === 'checklist-character' && (
        <div className="relative flex items-end justify-between gap-1 pt-1 min-h-[150px]">
          <div className="space-y-2.5 z-10 flex-1 py-1 min-w-0">
            {board.checklist.map((item) => (
              <label
                key={item.id}
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-2 text-[12.5px] cursor-pointer group/chk"
              >
                <button
                  type="button"
                  onClick={() => onToggleChecklist(board.id, item.id)}
                  className={`flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full border transition-all cursor-pointer ${
                    item.done
                      ? 'border-[var(--brand)] bg-[var(--brand)] text-white'
                      : 'border-slate-300 bg-white hover:border-[var(--brand)]'
                  }`}
                >
                  {item.done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                </button>
                <span
                  className={`truncate transition-colors ${
                    item.done
                      ? 'text-[var(--text-muted)] line-through opacity-75'
                      : 'text-[var(--text-main)]'
                  }`}
                >
                  {item.text}
                </span>
              </label>
            ))}
          </div>
          {board.characterImage && (
            <img
              src={board.characterImage}
              alt="Personal illustration"
              className="w-[106px] h-[128px] shrink-0 object-contain object-bottom -mr-2 -mb-3 select-none pointer-events-none mix-blend-multiply"
            />
          )}
        </div>
      )}

      {/* Progress Bar & Interactive Checklist (Standard cards) */}
      {board.layout !== 'checklist-character' && checklistTotal > 0 && (
        <div className="space-y-2.5">
          {/* Progress Bar */}
          <div className="flex items-center gap-2.5">
            <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-[var(--brand-soft)]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPercent}%`,
                  background:
                    'linear-gradient(90deg, var(--brand-grad-from), var(--brand-grad-to))',
                }}
              />
            </div>
            <span className="text-[11.5px] font-bold text-[var(--text-muted)] tabular-nums w-8 text-right">
              {progressPercent}%
            </span>
          </div>

          {/* Checklist Items */}
          <div className="space-y-1.5">
            {board.checklist.slice(0, 4).map((item) => (
              <div
                key={item.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleChecklist(board.id, item.id);
                }}
                className="flex items-center gap-2.5 rounded-lg py-0.5 text-[12.5px] cursor-pointer group/chk"
              >
                <span
                  className={`flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full border transition-all ${
                    item.done
                      ? 'border-[var(--brand)] bg-[var(--brand)] text-white'
                      : 'border-slate-300 bg-white group-hover/chk:border-[var(--brand)]'
                  }`}
                >
                  {item.done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                </span>
                <span
                  className={`truncate transition-colors ${
                    item.done
                      ? 'text-[var(--text-muted)] line-through opacity-75'
                      : 'text-[var(--text-main)]'
                  }`}
                >
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer: Collaborators + Pin / Star */}
      {(board.collaborators.length > 0 || board.pinned || board.starred) && (
        <div className="mt-3.5 pt-2.5 border-t border-[#F3F4F6] flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex -space-x-2">
              {board.collaborators.map((c) => (
                <img
                  key={c.id}
                  src={c.avatar}
                  alt={c.name}
                  title={c.name}
                  className="h-6 w-6 rounded-full object-cover ring-2 ring-white"
                />
              ))}
            </div>
            {board.extraCollaboratorCount ? (
              <span className="ml-1.5 rounded-full bg-[#F3F4F6] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#6B7280]">
                +{board.extraCollaboratorCount}
              </span>
            ) : null}
          </div>

          <div
            className="flex items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            {board.pinned && (
              <button
                onClick={() => onTogglePin(board.id)}
                title="Pinned board"
                className="rounded-lg p-1 text-[var(--brand)] hover:bg-[var(--brand-soft)] cursor-pointer"
              >
                <Pin className="h-3.5 w-3.5 fill-current" />
              </button>
            )}
            {board.starred && (
              <button
                onClick={() => onToggleStar(board.id)}
                title="Starred board"
                className="rounded-lg p-1 text-[#C8A858] hover:bg-[#F7F1E1] cursor-pointer"
              >
                <Star className="h-4 w-4 fill-[#C8A858]" />
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
};
