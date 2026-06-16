import { Settings, Device } from '../types';

declare global {
  interface Window {
    electron?: {
      isElectron: boolean;
      minimize: () => void;
      maximize: () => void;
      close: () => void;
      detectiPhone: () => Promise<any>;
      getSettings: () => Promise<Settings>;
      saveSettings: (settings: Settings) => Promise<boolean>;
      selectDirectory: () => Promise<string | null>;
      executeTransferTask: (payload: { files: any[]; type: string; customPath?: string }) => Promise<any>;
    };
  }
}

const DEFAULT_MOCK_SETTINGS: Settings = {
  importPath: 'C:\\Users\\User\\Pictures\\iPhoneTransfer',
  createDateFolders: true,
  deviceSyncPrefs: true,
  savedImportPathHistory: ['C:\\Users\\User\\Pictures\\iPhoneTransfer', 'D:\\MediaBackups\\iPhone'],
  exportTarget: 'files_app',
  sharingAppFolder: 'File Sharing/LocalDocuments',
};

const MOCK_IPHONE: Device = {
  isConnected: true,
  deviceName: "Alex's iPhone 15 Pro",
  iosVersion: 'iOS 17.5.1',
  serialNumber: 'DX3C98FJ0WQS991A',
  model: 'iPhone 15 Pro Max',
  phoneNumber: '+1 (555) 0192-383',
  batteryLevel: 88,
  storage: {
    total: 256000000000, // 256 GB
    free: 98120000000,  // 98.12 GB free
    used: 157880000000, // 157.88 GB used
    media: 86450000000, // 86.45 GB allocated to photos/videos
    system: 71430000000, // 71.43 GB system files + apps
  },
  isSimulated: true,
};

export const electronService = {
  isElectron(): boolean {
    return !!(window.electron && window.electron.isElectron);
  },

  // Window chrome operations (Windows Aero custom frames)
  minimize(): void {
    if (this.isElectron()) {
      window.electron!.minimize();
    } else {
      console.log('[Mock Window] Minimize clicked');
    }
  },

  maximize(): void {
    if (this.isElectron()) {
      window.electron!.maximize();
    } else {
      console.log('[Mock Window] Maximize clicked');
    }
  },

  close(): void {
    if (this.isElectron()) {
      window.electron!.close();
    } else {
      console.log('[Mock Window] Close clicked. (Simulator running safely in active browser)');
    }
  },

  // Device detection
  async detectiPhone(shouldConnectMock = true): Promise<Device> {
    if (this.isElectron()) {
      const nativeRes = await window.electron!.detectiPhone();
      if (nativeRes && nativeRes.isConnected) {
        return nativeRes as Device;
      }
    }

    // Browser Simulator fallback Mode
    await new Promise((resolve) => setTimeout(resolve, 800)); // Simulate light USB handshaking latency
    if (shouldConnectMock) {
      return { ...MOCK_IPHONE, isConnected: true };
    }
    return {
      isConnected: false,
      deviceName: 'Disconnected',
      iosVersion: '',
      serialNumber: '',
      model: '',
      phoneNumber: '',
      batteryLevel: 0,
      storage: { total: 0, free: 0, used: 0, media: 0, system: 0 },
      isSimulated: true,
    };
  },

  // Settings layer
  async getSettings(): Promise<Settings> {
    if (this.isElectron()) {
      return await window.electron!.getSettings();
    }
    
    // Fallback to localStorage for settings persistence in browser simulator
    const local = localStorage.getItem('iphone_transfer_settings');
    if (local) {
      try {
        return JSON.parse(local);
      } catch {
        return DEFAULT_MOCK_SETTINGS;
      }
    }
    return DEFAULT_MOCK_SETTINGS;
  },

  async saveSettings(settings: Settings): Promise<boolean> {
    if (this.isElectron()) {
      return await window.electron!.saveSettings(settings);
    }
    
    try {
      localStorage.setItem('iphone_transfer_settings', JSON.stringify(settings));
      return true;
    } catch {
      return false;
    }
  },

  // Folder Pick Dialog trigger
  async selectDirectory(): Promise<string | null> {
    if (this.isElectron()) {
      return await window.electron!.selectDirectory();
    }

    // React fallback simulated response
    await new Promise((resolve) => setTimeout(resolve, 150));
    const sampleDirs = [
      'C:\\Users\\User\\Pictures\\iPhoneBackups',
      'D:\\Backups\\iPhone_Photos',
      'C:\\Users\\User\\Desktop\\Imported_MyPhone',
    ];
    return sampleDirs[Math.floor(Math.random() * sampleDirs.length)];
  },

  // Execute actual transfer via Electron, or let simulator handle live progression
  async executeTransferTask(
    files: any[],
    type: 'import' | 'export',
    customPath?: string
  ): Promise<any[]> {
    if (this.isElectron()) {
      return await window.electron!.executeTransferTask({ files, type, customPath });
    }

    // In simulating environment: wait and return successes
    await new Promise((resolve) => setTimeout(resolve, 500));
    return files.map((f) => ({
      id: f.id,
      status: 'success',
      path: `${customPath || 'C:\\mock-path'}\\${f.name}`,
    }));
  },
};
