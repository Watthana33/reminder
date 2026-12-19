import type { Board, PinoraWorkspaceState } from '../types/pinora';
import {
  REMINDER_SCHEMA,
  isSupabaseConfigured,
  supabase,
} from './supabaseClient';

/**
 * Storage Repository Interface
 * Supports LocalStorage out of the box AND auto-syncs with Supabase
 * (schema: "reminder") when VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are configured.
 */
export interface PinoraRepository {
  loadWorkspace: (fallback: PinoraWorkspaceState) => PinoraWorkspaceState;
  saveWorkspace: (state: PinoraWorkspaceState) => void;
  resetWorkspace: (fallback: PinoraWorkspaceState) => PinoraWorkspaceState;
  exportWorkspaceJson: (state: PinoraWorkspaceState) => string;
}

const STORAGE_KEY = 'reminder_workspace_v2';

export const localStorageRepository: PinoraRepository = {
  loadWorkspace(fallback: PinoraWorkspaceState): PinoraWorkspaceState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
        return fallback;
      }
      const parsed = JSON.parse(raw) as Partial<PinoraWorkspaceState>;
      if (!parsed || !Array.isArray(parsed.boards)) {
        return fallback;
      }
      return {
        boards: parsed.boards as Board[],
        notifications: Array.isArray(parsed.notifications)
          ? parsed.notifications
          : fallback.notifications,
        storageUsedGB:
          typeof parsed.storageUsedGB === 'number'
            ? parsed.storageUsedGB
            : fallback.storageUsedGB,
        storageLimitGB:
          typeof parsed.storageLimitGB === 'number'
            ? parsed.storageLimitGB
            : fallback.storageLimitGB,
      };
    } catch {
      return fallback;
    }
  },

  saveWorkspace(state: PinoraWorkspaceState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  },

  resetWorkspace(fallback: PinoraWorkspaceState): PinoraWorkspaceState {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
    } catch {
      // Ignore
    }
    return fallback;
  },

  exportWorkspaceJson(state: PinoraWorkspaceState): string {
    return JSON.stringify(state, null, 2);
  },
};

/* =====================================================================
   Supabase Cloud Sync Adapter (Schema: "reminder", Table: "boards")
   ===================================================================== */

interface SupabaseBoardRow {
  id: string;
  user_id?: string;
  title: string;
  category: string;
  icon: Board['icon'];
  header_thumb: string | null;
  layout: Board['layout'];
  cover_overlay_title: string | null;
  cover_overlay_subtitle: string | null;
  character_image: string | null;
  updated_at: string;
  items: Board['items'];
  checklist: Board['checklist'];
  collaborators: Board['collaborators'];
  extra_collaborator_count: number | null;
  pinned: boolean;
  starred: boolean;
  shared: boolean;
  archived: boolean;
  trashed: boolean;
  base_item_count_offset: number | null;
  sort_order: number;
}

const boardToRow = (b: Board, index: number, userId: string): SupabaseBoardRow => ({
  id: b.id,
  user_id: userId,
  title: b.title,
  category: b.category,
  icon: b.icon,
  header_thumb: b.headerThumb ?? null,
  layout: b.layout,
  cover_overlay_title: b.coverOverlayTitle ?? null,
  cover_overlay_subtitle: b.coverOverlaySubtitle ?? null,
  character_image: b.characterImage ?? null,
  updated_at: b.updatedAt,
  items: b.items,
  checklist: b.checklist,
  collaborators: b.collaborators,
  extra_collaborator_count: b.extraCollaboratorCount ?? 0,
  pinned: Boolean(b.pinned),
  starred: Boolean(b.starred),
  shared: Boolean(b.shared),
  archived: Boolean(b.archived),
  trashed: Boolean(b.trashed),
  base_item_count_offset: b.baseItemCountOffset ?? 0,
  sort_order: index,
});

const rowToBoard = (r: SupabaseBoardRow): Board => ({
  id: r.id,
  title: r.title,
  category: r.category,
  icon: r.icon,
  headerThumb: r.header_thumb ?? undefined,
  layout: r.layout,
  coverOverlayTitle: r.cover_overlay_title ?? undefined,
  coverOverlaySubtitle: r.cover_overlay_subtitle ?? undefined,
  characterImage: r.character_image ?? undefined,
  updatedAt: r.updated_at,
  items: Array.isArray(r.items) ? r.items : [],
  checklist: Array.isArray(r.checklist) ? r.checklist : [],
  collaborators: Array.isArray(r.collaborators) ? r.collaborators : [],
  extraCollaboratorCount: r.extra_collaborator_count ?? undefined,
  pinned: r.pinned,
  starred: r.starred,
  shared: r.shared,
  archived: r.archived,
  trashed: r.trashed,
  baseItemCountOffset: r.base_item_count_offset ?? undefined,
});

export type CloudSyncStatus = 'local' | 'syncing' | 'synced' | 'error';

export const supabaseCloudSync = {
  isEnabled: isSupabaseConfigured,

  async fetchBoards(): Promise<Board[] | null> {
    if (!supabase) return null;
    const { data, error } = await supabase
      .schema(REMINDER_SCHEMA)
      .from('boards')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      console.error('[Reminder Supabase] Fetch error:', error.message);
      throw error;
    }

    return (data as SupabaseBoardRow[]).map(rowToBoard);
  },

  async syncBoards(boards: Board[], userId: string): Promise<void> {
    if (!supabase) return;

    const rows = boards.map((b, idx) => boardToRow(b, idx, userId));

    // Upsert all current boards
    if (rows.length > 0) {
      const { error: upsertErr } = await supabase
        .schema(REMINDER_SCHEMA)
        .from('boards')
        .upsert(rows, { onConflict: 'id' });
      if (upsertErr) {
        console.error('[Reminder Supabase] Upsert error:', upsertErr.message);
        throw upsertErr;
      }
    }

    // Remove boards that were permanently deleted locally
    const { data: existing, error: listErr } = await supabase
      .schema(REMINDER_SCHEMA)
      .from('boards')
      .select('id');

    if (listErr) return;

    const currentIds = new Set(boards.map((b) => b.id));
    const toDelete = (existing as { id: string }[])
      .map((r) => r.id)
      .filter((id) => !currentIds.has(id));

    if (toDelete.length > 0) {
      await supabase
        .schema(REMINDER_SCHEMA)
        .from('boards')
        .delete()
        .in('id', toDelete);
    }
  },
};
