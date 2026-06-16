export interface StorageBreakdown {
  total: number;
  free: number;
  used: number;
  media: number;
  system: number;
}

export interface Device {
  isConnected: boolean;
  deviceName: string;
  iosVersion: string;
  serialNumber: string;
  model: string;
  phoneNumber: string;
  batteryLevel: number;
  storage: StorageBreakdown;
  isSimulated: boolean;
}

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  size: number;
  type: 'photo' | 'video';
  format: string; // HEIC, JPG, PNG, MOV, MP4
  timestamp: string; // ISO date string
  duration?: string; // e.g. "0:42" for videos
  category: 'camera' | 'whatsapp' | 'screenshots' | 'favorites';
  width: number;
  height: number;
}

export interface Settings {
  importPath: string;
  createDateFolders: boolean;
  deviceSyncPrefs: boolean;
  savedImportPathHistory: string[];
  exportTarget: 'photos_app' | 'files_app';
  sharingAppFolder: string;
}

export type QueueStatus = 'pending' | 'transferring' | 'success' | 'failed' | 'paused';

export interface QueueItem {
  id: string;
  file: MediaItem | { id: string; name: string; size: number; type: 'photo' | 'video'; format: string; timestamp: string };
  progress: number;
  status: QueueStatus;
  speed: string; // e.g. "45.1 MB/s"
  type: 'import' | 'export';
  errorMessage?: string;
  timestamp: number;
}
