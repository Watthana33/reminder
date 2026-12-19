import { useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  CheckCircle2,
  Filter,
  FolderOpen,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { AddNewCard } from './components/AddNewCard';
import { AuthScreen } from './components/AuthScreen';
import { BoardCard } from './components/BoardCard';
import { BoardDetailModal } from './components/BoardDetailModal';
import { HeroBanner } from './components/HeroBanner';
import { NewBoardModal } from './components/NewBoardModal';
import { ProModal } from './components/ProModal';
import { Sidebar, type FilterCounts } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { UniversalSaveModal } from './components/UniversalSaveModal';
import { INITIAL_WORKSPACE } from './data/mockData';
import {
  localStorageRepository,
  supabaseCloudSync,
  type CloudSyncStatus,
} from './services/storageService';
import { supabase } from './services/supabaseClient';
import type {
  Board,
  BoardItem,
  NavSection,
  PinoraWorkspaceState,
  QuickFilter,
} from './types/pinora';
import {
  THEMES,
  loadSavedTheme,
  saveTheme,
  type ThemeId,
} from './types/theme';

const SESSION_STORAGE_KEY = 'reminder_session_v1';

interface SavedSession {
  activeNav: NavSection;
  activeFilter: QuickFilter;
  searchQuery: string;
  selectedBoardId: string | null;
  saveModalOpen: boolean;
  saveTargetBoardId?: string;
}

function loadSavedSession(): Partial<SavedSession> {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<SavedSession>;
  } catch {
    return {};
  }
}

export function App() {
  const initialSession = useMemo(() => loadSavedSession(), []);
  const [theme, setTheme] = useState<ThemeId>(() => loadSavedTheme());
  const [authSession, setAuthSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(
    supabaseCloudSync.isEnabled,
  );
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>(() =>
    supabaseCloudSync.isEnabled ? 'syncing' : 'local',
  );
  const hasHydratedCloudRef = useRef(false);
  const [workspace, setWorkspace] = useState<PinoraWorkspaceState>(() =>
    localStorageRepository.loadWorkspace(INITIAL_WORKSPACE),
  );
  const [activeNav, setActiveNav] = useState<NavSection>(
    initialSession.activeNav || 'home',
  );
  const [activeFilter, setActiveFilter] = useState<QuickFilter>(
    initialSession.activeFilter || 'all',
  );
  const [searchQuery, setSearchQuery] = useState(
    initialSession.searchQuery || '',
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals (restored across mobile app switching!)
  const [newBoardOpen, setNewBoardOpen] = useState(false);
  const [proModalOpen, setProModalOpen] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(
    Boolean(initialSession.saveModalOpen),
  );
  const [saveTargetBoardId, setSaveTargetBoardId] = useState<string | undefined>(
    initialSession.saveTargetBoardId,
  );
  const [saveInitialDrop, setSaveInitialDrop] = useState<{
    files?: File[];
    text?: string;
  } | null>(null);
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(
    initialSession.selectedBoardId ?? null,
  );

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  // Apply theme to document root & persist
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  // Auto-save UI Session so switching apps on mobile never loses where you were!
  useEffect(() => {
    const session: SavedSession = {
      activeNav,
      activeFilter,
      searchQuery,
      selectedBoardId,
      saveModalOpen,
      saveTargetBoardId,
    };
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // ignore
    }
  }, [
    activeNav,
    activeFilter,
    searchQuery,
    selectedBoardId,
    saveModalOpen,
    saveTargetBoardId,
  ]);

  // Listen to Supabase Auth session (auto-persisted across reloads like LINE!)
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setAuthSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setAuthSession(session);
        setAuthLoading(false);
        if (!session) {
          hasHydratedCloudRef.current = false;
        }
      },
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Hydrate from Supabase (schema: reminder) once logged in
  useEffect(() => {
    if (!supabaseCloudSync.isEnabled || !authSession?.user?.id) return;
    let cancelled = false;

    (async () => {
      try {
        setCloudStatus('syncing');
        const remoteBoards = await supabaseCloudSync.fetchBoards();
        if (cancelled) return;

        if (remoteBoards && remoteBoards.length > 0) {
          setWorkspace((prev) => ({ ...prev, boards: remoteBoards }));
        } else {
          // First time connecting: seed Supabase with current local boards for this user
          await supabaseCloudSync.syncBoards(workspace.boards, authSession.user.id);
        }
        hasHydratedCloudRef.current = true;
        setCloudStatus('synced');
      } catch {
        if (!cancelled) setCloudStatus('error');
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authSession?.user?.id]);

  // Persist to LocalStorage + debounced sync to Supabase whenever workspace changes
  useEffect(() => {
    localStorageRepository.saveWorkspace(workspace);

    if (
      !supabaseCloudSync.isEnabled ||
      !authSession?.user?.id ||
      !hasHydratedCloudRef.current
    ) {
      return;
    }

    const userId = authSession.user.id;
    setCloudStatus('syncing');
    const timer = window.setTimeout(async () => {
      try {
        await supabaseCloudSync.syncBoards(workspace.boards, userId);
        setCloudStatus('synced');
      } catch {
        setCloudStatus('error');
      }
    }, 650);

    return () => window.clearTimeout(timer);
  }, [workspace, authSession?.user?.id]);

  // Global keyboard shortcuts: Ctrl+K / Cmd+K for search, Escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === 'Escape') {
        if (saveModalOpen) setSaveModalOpen(false);
        else if (newBoardOpen) setNewBoardOpen(false);
        else if (selectedBoardId) setSelectedBoardId(null);
        else if (proModalOpen) setProModalOpen(false);
        else if (searchQuery) setSearchQuery('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [saveModalOpen, newBoardOpen, selectedBoardId, proModalOpen, searchQuery]);

  // Global Paste (Ctrl+V) outside inputs -> Universal Save
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (saveModalOpen || newBoardOpen || selectedBoardId) return;

      const files = Array.from(e.clipboardData?.files || []);
      const text = e.clipboardData?.getData('text/plain')?.trim();

      if (files.length > 0) {
        setSaveInitialDrop({ files });
        setSaveTargetBoardId(undefined);
        setSaveModalOpen(true);
      } else if (text) {
        setSaveInitialDrop({ text });
        setSaveTargetBoardId(undefined);
        setSaveModalOpen(true);
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [saveModalOpen, newBoardOpen, selectedBoardId]);

  const activeBoards = useMemo(
    () => workspace.boards.filter((b) => !b.archived && !b.trashed),
    [workspace.boards],
  );

  const archiveBoards = useMemo(
    () => workspace.boards.filter((b) => b.archived && !b.trashed),
    [workspace.boards],
  );

  const trashBoards = useMemo(
    () => workspace.boards.filter((b) => b.trashed),
    [workspace.boards],
  );

  // Dynamic Quick Filter counts across active boards
  const filterCounts: FilterCounts = useMemo(() => {
    let image = 0;
    let video = 0;
    let file = 0;
    let link = 0;
    let note = 0;
    let task = 0;

    for (const board of activeBoards) {
      for (const item of board.items) {
        if (item.type === 'image') image++;
        else if (item.type === 'video') video++;
        else if (item.type === 'file') file++;
        else if (item.type === 'link') link++;
        else if (item.type === 'note') note++;
      }
      task += board.checklist.length;
    }

    const all = image + video + file + link + note + task;
    return { all, image, video, file, link, task };
  }, [activeBoards]);

  const completedTasksCount = useMemo(() => {
    return activeBoards.reduce(
      (sum, b) => sum + b.checklist.filter((c) => c.done).length,
      0,
    );
  }, [activeBoards]);

  // Filter boards by nav, quick filter, and real-time search query
  const visibleBoards = useMemo(() => {
    let list: Board[] = [];
    if (activeNav === 'archive') {
      list = archiveBoards;
    } else if (activeNav === 'trash') {
      list = trashBoards;
    } else if (activeNav === 'shared') {
      list = activeBoards.filter((b) => b.shared || b.collaborators.length > 0);
    } else {
      list = activeBoards;
    }

    // Apply quick filter
    if (activeFilter !== 'all') {
      list = list.filter((b) => {
        if (activeFilter === 'task') {
          return b.checklist.length > 0;
        }
        return b.items.some((item) => item.type === activeFilter);
      });
    }

    // Apply real-time search query
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((b) => {
        const matchBoard =
          b.title.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          (b.coverOverlayTitle?.toLowerCase().includes(q) ?? false);
        const matchItems = b.items.some(
          (i) =>
            i.title.toLowerCase().includes(q) ||
            (i.content?.toLowerCase().includes(q) ?? false) ||
            (i.url?.toLowerCase().includes(q) ?? false) ||
            (i.tags?.some((t) => t.toLowerCase().includes(q)) ?? false),
        );
        const matchTasks = b.checklist.some((c) =>
          c.text.toLowerCase().includes(q),
        );
        return matchBoard || matchItems || matchTasks;
      });
    }

    // Keep pinned boards prominent on Home/Boards
    return [...list].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return 0;
    });
  }, [activeNav, activeBoards, archiveBoards, trashBoards, activeFilter, searchQuery]);

  const selectedBoard = useMemo(
    () => workspace.boards.find((b) => b.id === selectedBoardId) ?? null,
    [workspace.boards, selectedBoardId],
  );

  // Handlers
  const handleToggleChecklist = (boardId: string, checklistId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      boards: prev.boards.map((b) =>
        b.id !== boardId
          ? b
          : {
              ...b,
              updatedAt: 'Updated now',
              checklist: b.checklist.map((c) =>
                c.id === checklistId ? { ...c, done: !c.done } : c,
              ),
            },
      ),
    }));
  };

  const handleAddChecklistTask = (boardId: string, text: string) => {
    setWorkspace((prev) => ({
      ...prev,
      boards: prev.boards.map((b) =>
        b.id !== boardId
          ? b
          : {
              ...b,
              updatedAt: 'Updated now',
              checklist: [
                ...b.checklist,
                { id: `chk-${Date.now()}`, text, done: false },
              ],
            },
      ),
    }));
    showToast('เพิ่ม Task ใน Checklist แล้ว');
  };

  const handleDeleteChecklistTask = (boardId: string, checklistId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      boards: prev.boards.map((b) =>
        b.id !== boardId
          ? b
          : {
              ...b,
              checklist: b.checklist.filter((c) => c.id !== checklistId),
            },
      ),
    }));
  };

  const handleSaveItem = (
    boardId: string,
    itemData: Omit<BoardItem, 'id' | 'createdAt'>,
  ) => {
    const newItem: BoardItem = {
      ...itemData,
      id: `item-${Date.now()}`,
      createdAt: 'Just now',
    };
    const boardName =
      workspace.boards.find((b) => b.id === boardId)?.title ?? 'Board';

    setWorkspace((prev) => ({
      ...prev,
      storageUsedGB: Number((prev.storageUsedGB + 0.02).toFixed(2)),
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: `Saved to ${boardName}`,
          description: `${newItem.title} (${newItem.type}) added.`,
          timeAgo: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
      boards: prev.boards.map((b) =>
        b.id !== boardId
          ? b
          : {
              ...b,
              updatedAt: 'Updated now',
              items: [newItem, ...b.items],
            },
      ),
    }));
    showToast(`บันทึก "${newItem.title}" ลงใน ${boardName} แล้ว`);
  };

  const handleDeleteItem = (boardId: string, itemId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      boards: prev.boards.map((b) =>
        b.id !== boardId
          ? b
          : {
              ...b,
              items: b.items.filter((i) => i.id !== itemId),
            },
      ),
    }));
    showToast('ลบรายการออกจากบอร์ดแล้ว');
  };

  const handleCreateBoard = (newBoard: Board) => {
    setWorkspace((prev) => ({
      ...prev,
      boards: [newBoard, ...prev.boards],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: `Created "${newBoard.title}"`,
          description: 'New visual board is ready for your links and notes.',
          timeAgo: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    setActiveNav('home');
    setActiveFilter('all');
    showToast(`สร้างบอร์ด "${newBoard.title}" เรียบร้อยแล้ว`);
  };

  const handleTogglePin = (boardId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      boards: prev.boards.map((b) =>
        b.id === boardId ? { ...b, pinned: !b.pinned } : b,
      ),
    }));
  };

  const handleToggleStar = (boardId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      boards: prev.boards.map((b) =>
        b.id === boardId ? { ...b, starred: !b.starred } : b,
      ),
    }));
  };

  const handleArchiveBoard = (boardId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      boards: prev.boards.map((b) =>
        b.id === boardId ? { ...b, archived: true } : b,
      ),
    }));
    showToast('ย้ายบอร์ดไปที่ Archive แล้ว');
  };

  const handleTrashBoard = (boardId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      boards: prev.boards.map((b) =>
        b.id === boardId ? { ...b, trashed: true } : b,
      ),
    }));
    showToast('ย้ายบอร์ดไปที่ Trash แล้ว');
  };

  const handleRestoreBoard = (boardId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      boards: prev.boards.map((b) =>
        b.id === boardId ? { ...b, archived: false, trashed: false } : b,
      ),
    }));
    showToast('กู้คืนบอร์ดเรียบร้อยแล้ว');
  };

  const handlePermanentDelete = (boardId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      boards: prev.boards.filter((b) => b.id !== boardId),
    }));
    showToast('ลบบอร์ดอย่างถาวรแล้ว');
  };

  const handleEmptyTrash = () => {
    setWorkspace((prev) => ({
      ...prev,
      boards: prev.boards.filter((b) => !b.trashed),
    }));
    showToast('ล้าง Trash เรียบร้อยแล้ว');
  };

  const handleMarkAllRead = () => {
    setWorkspace((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const handleClearNotifications = () => {
    setWorkspace((prev) => ({
      ...prev,
      notifications: [],
    }));
    showToast('ล้างการแจ้งเตือนทั้งหมดแล้ว');
  };

  const handleExportBackup = () => {
    const json = localStorageRepository.exportWorkspaceJson(workspace);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reminder-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('ดาวน์โหลดไฟล์ Backup (JSON) แล้ว');
  };

  const handleResetDemo = () => {
    const fresh = localStorageRepository.resetWorkspace(INITIAL_WORKSPACE);
    setWorkspace(fresh);
    setActiveNav('home');
    setActiveFilter('all');
    setSearchQuery('');
    showToast('รีเซ็ตข้อมูลตัวอย่างเริ่มต้นแล้ว');
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    // Clear sensitive local cache on Sign Out (protects shared/school PCs)
    try {
      window.localStorage.removeItem('reminder_workspace_v2');
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      window.localStorage.removeItem('reminder_save_draft_v1');
    } catch {
      // ignore
    }
    setWorkspace(INITIAL_WORKSPACE);
    setSelectedBoardId(null);
    setSaveModalOpen(false);
    setSearchQuery('');
    showToast('ออกจากระบบและล้างข้อมูลแคชในเครื่องเรียบร้อยแล้ว');
  };

  const navHeading: Record<NavSection, string> = {
    home: 'Workspace',
    boards: 'My Boards',
    shared: 'Shared with me',
    archive: 'Archived Boards',
    trash: 'Trash',
  };

  // Auth Gate when Supabase is configured
  if (supabaseCloudSync.isEnabled && authLoading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <div className="glass-surface rounded-2xl px-6 py-4 text-[14px] font-semibold text-[var(--text-main)]">
          กำลังตรวจสอบสิทธิ์การเข้าใช้งาน...
        </div>
      </div>
    );
  }

  if (supabaseCloudSync.isEnabled && !authSession) {
    return <AuthScreen theme={theme} />;
  }

  return (
    <div className="flex min-h-screen w-full text-[#112A22]">
      {/* Left Sidebar */}
      <Sidebar
        theme={theme}
        activeNav={activeNav}
        activeFilter={activeFilter}
        counts={filterCounts}
        archiveCount={archiveBoards.length}
        trashCount={trashBoards.length}
        onSelectNav={(nav) => setActiveNav(nav)}
        onSelectFilter={(filter) => {
          setActiveFilter(filter);
          if (activeNav === 'archive' || activeNav === 'trash') {
            setActiveNav('home');
          }
        }}
        onNewBoard={() => setNewBoardOpen(true)}
        onOpenProModal={() => setProModalOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Right Main Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <TopBar
          theme={theme}
          cloudStatus={cloudStatus}
          userEmail={authSession?.user?.email}
          onSignOut={handleSignOut}
          onChangeTheme={(nextTheme) => {
            setTheme(nextTheme);
            showToast(`เปลี่ยนเป็นธีม ${THEMES[nextTheme].thaiLabel} (${THEMES[nextTheme].label}) แล้ว`);
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          notifications={workspace.notifications}
          onMarkAllRead={handleMarkAllRead}
          onClearNotifications={handleClearNotifications}
          onExportBackup={handleExportBackup}
          onResetDemo={handleResetDemo}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenQuickSave={() => {
            setSaveInitialDrop(null);
            setSaveTargetBoardId(undefined);
            setSaveModalOpen(true);
          }}
          searchInputRef={searchInputRef}
        />

        <main className="flex-1 px-4 pb-10 pt-1 sm:px-6 lg:px-7 max-w-[1520px] w-full mx-auto space-y-6">
          {/* Hero Banner on Home */}
          {activeNav === 'home' && !searchQuery.trim() && activeFilter === 'all' && (
            <HeroBanner
              theme={theme}
              boardCount={activeBoards.length}
              storageUsedGB={workspace.storageUsedGB}
              storageLimitGB={workspace.storageLimitGB}
              completedTasks={completedTasksCount}
              onCreateBoard={() => setNewBoardOpen(true)}
            />
          )}

          {/* Contextual Header when filtering / searching / in sub-views */}
          {(activeNav !== 'home' || activeFilter !== 'all' || searchQuery.trim()) && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/80 backdrop-blur-md border border-[#EDE9FE] px-5 py-3.5 shadow-xs">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-[17px] font-extrabold text-[#1E1B4B]">
                  {navHeading[activeNav]}
                </h2>
                {activeFilter !== 'all' && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6FAF0] px-3 py-1 text-[12px] font-semibold text-[#0F7A43] capitalize">
                    <Filter className="h-3 w-3" />
                    {activeFilter}s
                    <button
                      onClick={() => setActiveFilter('all')}
                      className="ml-0.5 rounded-full hover:bg-[#D0F5E2] p-0.5 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {searchQuery.trim() && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3FBF6] border border-[#8CE8B2] px-3 py-1 text-[12px] font-semibold text-[#0F7A43]">
                    Search: &ldquo;{searchQuery}&rdquo; ({visibleBoards.length} found)
                    <button
                      onClick={() => setSearchQuery('')}
                      className="ml-0.5 rounded-full hover:bg-[#E6FAF0] p-0.5 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
              </div>

              {activeNav === 'trash' && trashBoards.length > 0 && (
                <button
                  onClick={handleEmptyTrash}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2 text-[12.5px] font-semibold text-rose-600 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Empty Trash
                </button>
              )}
            </div>
          )}

          {/* Masonry Visual Board Cards */}
          {visibleBoards.length === 0 && (activeNav === 'archive' || activeNav === 'trash' || searchQuery.trim()) ? (
            <div className="glass-surface flex flex-col items-center justify-center rounded-3xl py-16 px-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED] mb-3.5">
                <FolderOpen className="h-7 w-7" />
              </div>
              <h3 className="text-[17px] font-bold text-[#1E1B4B]">
                {searchQuery.trim()
                  ? `ไม่พบข้อมูลที่ตรงกับ "${searchQuery}"`
                  : activeNav === 'trash'
                  ? 'Trash ว่างเปล่า'
                  : 'ยังไม่มีบอร์ดในหมวดนี้'}
              </h3>
              <p className="mt-1 text-[13px] text-[#6B7280] max-w-sm">
                {searchQuery.trim()
                  ? 'ลองค้นหาด้วยคำอื่น หรือล้างตัวกรองเพื่อดูบอร์ดทั้งหมดของคุณ'
                  : 'บอร์ดที่คุณจัดเก็บหรือย้ายมาที่นี่จะแสดงในหน้านี้'}
              </p>
              {(searchQuery.trim() || activeFilter !== 'all') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveFilter('all');
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-[13px] font-semibold text-white shadow-sm hover:bg-[#6D28D9] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <section className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-5">
              {visibleBoards.map((board) => (
                <BoardCard
                  key={board.id}
                  board={board}
                  onOpenBoard={(b) => setSelectedBoardId(b.id)}
                  onToggleChecklist={handleToggleChecklist}
                  onQuickAddItem={(id) => {
                    setSaveTargetBoardId(id);
                    setSaveInitialDrop(null);
                    setSaveModalOpen(true);
                  }}
                  onTogglePin={handleTogglePin}
                  onToggleStar={handleToggleStar}
                  onArchiveBoard={handleArchiveBoard}
                  onTrashBoard={handleTrashBoard}
                  onRestoreBoard={handleRestoreBoard}
                  onPermanentDelete={handlePermanentDelete}
                />
              ))}

              {/* Universal Save "+ Add New Card" Dropzone */}
              {activeNav !== 'archive' && activeNav !== 'trash' && (
                <AddNewCard
                  onClickOpenModal={() => {
                    setSaveTargetBoardId(undefined);
                    setSaveInitialDrop(null);
                    setSaveModalOpen(true);
                  }}
                  onDropFilesOrText={(payload) => {
                    setSaveTargetBoardId(undefined);
                    setSaveInitialDrop(payload);
                    setSaveModalOpen(true);
                  }}
                />
              )}
            </section>
          )}
        </main>
      </div>

      {/* Modals */}
      <UniversalSaveModal
        isOpen={saveModalOpen}
        boards={workspace.boards}
        defaultBoardId={saveTargetBoardId}
        initialDrop={saveInitialDrop}
        onClose={() => setSaveModalOpen(false)}
        onSaveItem={handleSaveItem}
        onSaveTask={handleAddChecklistTask}
      />

      <NewBoardModal
        isOpen={newBoardOpen}
        onClose={() => setNewBoardOpen(false)}
        onCreateBoard={handleCreateBoard}
      />

      <BoardDetailModal
        board={selectedBoard}
        onClose={() => setSelectedBoardId(null)}
        onToggleChecklist={handleToggleChecklist}
        onAddChecklistTask={handleAddChecklistTask}
        onDeleteChecklistTask={handleDeleteChecklistTask}
        onDeleteItem={handleDeleteItem}
        onOpenAddItem={(id) => {
          setSaveTargetBoardId(id);
          setSaveInitialDrop(null);
          setSaveModalOpen(true);
        }}
      />

      <ProModal isOpen={proModalOpen} onClose={() => setProModalOpen(false)} />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-[#112A22] px-4 py-3 text-[13px] font-medium text-white shadow-xl border border-[#56DC8F]/40">
          <CheckCircle2 className="h-4 w-4 text-[#56DC8F] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
