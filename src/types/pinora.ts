export type ItemType = 'image' | 'video' | 'file' | 'link' | 'note';

export type NavSection = 'home' | 'boards' | 'shared' | 'archive' | 'trash';

export type QuickFilter = 'all' | 'image' | 'video' | 'file' | 'link' | 'task';

export type BoardLayoutVariant =
  | 'hero-overlay'
  | 'collage-grid'
  | 'video-featured'
  | 'clean-cover'
  | 'asymmetric-collage'
  | 'media-mix'
  | 'checklist-character';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface BoardItem {
  id: string;
  type: ItemType;
  title: string;
  url?: string;
  thumbnail?: string;
  content?: string; // for notes or descriptions
  duration?: string; // for videos e.g. "12:34"
  fileSize?: string; // for files e.g. "24 MB"
  fileExt?: string; // e.g. "ZIP", "PDF"
  tags?: string[];
  createdAt: string;
}

export interface Collaborator {
  id: string;
  name: string;
  avatar: string;
}

export interface Board {
  id: string;
  title: string;
  category: string;
  icon: 'gamepad' | 'plane' | 'graduation' | 'briefcase' | 'lightbulb' | 'film' | 'heart' | 'folder' | 'sparkles';
  headerThumb?: string;
  layout: BoardLayoutVariant;
  coverOverlayTitle?: string;
  coverOverlaySubtitle?: string;
  characterImage?: string;
  updatedAt: string;
  items: BoardItem[];
  checklist: ChecklistItem[];
  collaborators: Collaborator[];
  extraCollaboratorCount?: number;
  pinned?: boolean;
  starred?: boolean;
  shared?: boolean;
  archived?: boolean;
  trashed?: boolean;
  baseItemCountOffset?: number; // keeps rich realistic counts while also reflecting new adds
}

export interface PinoraNotification {
  id: string;
  title: string;
  description: string;
  timeAgo: string;
  read: boolean;
}

export interface PinoraWorkspaceState {
  boards: Board[];
  notifications: PinoraNotification[];
  storageUsedGB: number;
  storageLimitGB: number;
}
