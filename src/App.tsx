import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smartphone, RefreshCw, X, AlertCircle, CheckCircle } from 'lucide-react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import DevicePage from './pages/DevicePage';
import PhotosPage from './pages/PhotosPage';
import VideosPage from './pages/VideosPage';
import TransferPage from './pages/TransferPage';
import SettingsPage from './pages/SettingsPage';
import { electronService } from './services/electronService';
import { RAW_MOCK_MEDIA } from './services/mediaStore';
import { Device, MediaItem, Settings, QueueItem, QueueStatus } from './types';

export default function App() {
  const [activeTab, setActiveTab] = React.useState<string>('device');
  const [isConnected, setIsConnected] = React.useState<boolean>(true);
  const [isConnecting, setIsConnecting] = React.useState<boolean>(false);
  const [device, setDevice] = React.useState<Device | null>(null);
  const [photos, setPhotos] = React.useState<MediaItem[]>([]);
  const [videos, setVideos] = React.useState<MediaItem[]>([]);
  
  // Selection states
  const [selectedPhotoIds, setSelectedPhotoIds] = React.useState<string[]>([]);
  const [selectedVideoIds, setSelectedVideoIds] = React.useState<string[]>([]);

  // Queue and Settings states
  const [queue, setQueue] = React.useState<QueueItem[]>([]);
  const [settings, setSettings] = React.useState<Settings>({
    importPath: 'C:\\Users\\User\\Pictures\\iPhoneTransfer',
    createDateFolders: true,
    deviceSyncPrefs: true,
    savedImportPathHistory: [],
    exportTarget: 'files_app',
    sharingAppFolder: 'File Sharing/LocalDocuments',
  });

  // Toasts
  const [toasts, setToasts] = React.useState<{ id: string; message: string; type: 'success' | 'info' | 'error' }[]>([]);

  const addToast = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    const id = Math.random().toString(36).substring(7);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Initial load
  React.useEffect(() => {
    async function init() {
      // Load stored configurations
      const savedSettings = await electronService.getSettings();
      setSettings(savedSettings);

      // Perform device scan
      setIsConnecting(true);
      try {
        const connectedDevice = await electronService.detectiPhone(true);
        if (connectedDevice.isConnected) {
          setDevice(connectedDevice);
          setIsConnected(true);
          // Distribute mock media formats
          setPhotos(RAW_MOCK_MEDIA.filter((m) => m.type === 'photo'));
          setVideos(RAW_MOCK_MEDIA.filter((m) => m.type === 'video'));
          addToast("iPhone linked successfully over USB!", "success");
        } else {
          setIsConnected(false);
        }
      } catch (err) {
        console.error('Core scan error:', err);
        setIsConnected(false);
      } finally {
        setIsConnecting(false);
      }
    }
    init();
  }, []);

  // USB Plug toggler for full testing in browser sandbox
  const handleToggleConnection = async () => {
    if (isConnected) {
      // Unplug
      setIsConnected(false);
      setDevice(null);
      setPhotos([]);
      setVideos([]);
      setSelectedPhotoIds([]);
      setSelectedVideoIds([]);
      setActiveTab('device');
      addToast("iPhone USB interface disconnected", "info");
    } else {
      // Plug-in simulation
      setIsConnecting(true);
      addToast("Synchronizing pairing certificate commands...", "info");
      try {
        const connectedDevice = await electronService.detectiPhone(true);
        setDevice(connectedDevice);
        setIsConnected(true);
        setPhotos(RAW_MOCK_MEDIA.filter((m) => m.type === 'photo'));
        setVideos(RAW_MOCK_MEDIA.filter((m) => m.type === 'video'));
        addToast("iPhone USB pairing successfully authenticated!", "success");
      } catch (err) {
        addToast("Device pairing aborted", "error");
      } finally {
        setIsConnecting(false);
      }
    }
  };

  // Device Refresh
  const handleRefreshDevice = async () => {
    if (!isConnected) return;
    setIsConnecting(true);
    addToast("Re-scanning hardware specs...", "info");
    try {
      const connectedDevice = await electronService.detectiPhone(true);
      if (connectedDevice && connectedDevice.storage) {
        // Randomize battery and storage specs slightly to represent active polling
        connectedDevice.batteryLevel = Math.max(12, Math.min(100, connectedDevice.batteryLevel - 3 + Math.floor(Math.random() * 7)));
        connectedDevice.storage.free = connectedDevice.storage.free + (Math.random() > 0.5 ? 100000000 : -100000000);
        connectedDevice.storage.used = connectedDevice.storage.total - connectedDevice.storage.free;
        
        setDevice(connectedDevice);
        addToast("Hardware specifications updated successfully!", "success");
      } else {
        addToast("Scanning resolved no active device specifications", "error");
      }
    } catch {
      addToast("Scanning failed", "error");
    } finally {
      setIsConnecting(false);
    }
  };

  // Photo Selection mechanics
  const handleTogglePhotoSelection = (id: string) => {
    setSelectedPhotoIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllPhotos = (ids: string[]) => {
    setSelectedPhotoIds(ids);
  };

  // Video Selection mechanics
  const handleToggleVideoSelection = (id: string) => {
    setSelectedVideoIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllVideos = (ids: string[]) => {
    setSelectedVideoIds(ids);
  };

  // Triggering the Import process
  const handleImportToPC = (items: MediaItem[]) => {
    addToast(`Queuing ${items.length} files for importing to PC...`, "info");
    
    // Add raw elements to our bulk state
    const newQueueItems: QueueItem[] = items.map((item) => ({
      id: Math.random().toString(36).substring(7),
      file: item,
      progress: 0,
      status: 'pending',
      speed: '0.0 MB/s',
      type: 'import',
      timestamp: Date.now(),
    }));

    setQueue((prev) => {
      const merged = [...prev, ...newQueueItems];
      // If there are no active transfers, immediately start the first added element
      const activeTransferring = merged.some((q) => q.status === 'transferring');
      if (!activeTransferring) {
        const firstPendingIdx = merged.findIndex((q) => q.status === 'pending');
        if (firstPendingIdx !== -1) {
          merged[firstPendingIdx].status = 'transferring';
          merged[firstPendingIdx].speed = `${(35 + Math.random() * 40).toFixed(1)} MB/s`;
        }
      }
      return merged;
    });

    // Jump view to the active transfer queue dashboard automatically!
    setActiveTab('transfer');
  };

  // Triggering simulated Export to iPhone
  const handleExportToiPhone = (files: FileList | MediaItem[]) => {
    let rawItems: { name: string; size: number; type: 'photo' | 'video'; format: string; timestamp: string }[] = [];
    
    if (files instanceof FileList) {
      // Process standard browser selected files (real document dragging!)
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const ext = f.name.split('.').pop()?.toUpperCase() || 'PNG';
        rawItems.push({
          name: f.name,
          size: f.size,
          type: f.type.startsWith('video/') ? 'video' : 'photo',
          format: ext,
          timestamp: new Date().toISOString(),
        });
      }
    } else {
      // Process list
      rawItems = files.map((item) => ({
        name: item.name,
        size: item.size,
        type: item.type,
        format: item.format,
        timestamp: item.timestamp,
      }));
    }

    addToast(`Initiated write validation for ${rawItems.length} files...`, "info");

    const newQueueItems: QueueItem[] = rawItems.map((item) => ({
      id: Math.random().toString(36).substring(7),
      file: {
        id: Math.random().toString(36).substring(7),
        ...item,
      },
      progress: 0,
      status: 'pending',
      speed: '0.0 MB/s',
      type: 'export',
      timestamp: Date.now(),
    }));

    // Insert items into DCIM mock tables dynamically so that newly exported photos appear in galleries!
    const newlyAddedPhotos: MediaItem[] = [];
    const newlyAddedVideos: MediaItem[] = [];

    rawItems.forEach((item, index) => {
      const newItem: MediaItem = {
        id: `added-${Date.now()}-${index}`,
        name: item.name,
        size: item.size,
        type: item.type,
        format: item.format,
        timestamp: item.timestamp,
        url: item.type === 'video'
          ? 'https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=600&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=600&auto=format&fit=crop&q=80',
        category: 'camera',
        width: 1920,
        height: 1085,
      };
      if (item.type === 'video') newlyAddedVideos.push(newItem);
      else newlyAddedPhotos.push(newItem);
    });

    // Merge into our tables
    setPhotos(prev => [...newlyAddedPhotos, ...prev]);
    setVideos(prev => [...newlyAddedVideos, ...prev]);

    // Push into queue
    setQueue((prev) => {
      const merged = [...prev, ...newQueueItems];
      const activeTransferring = merged.some((q) => q.status === 'transferring');
      if (!activeTransferring) {
        const firstPendingIdx = merged.findIndex((q) => q.status === 'pending');
        if (firstPendingIdx !== -1) {
          merged[firstPendingIdx].status = 'transferring';
          merged[firstPendingIdx].speed = `${(35 + Math.random() * 40).toFixed(1)} MB/s`;
        }
      }
      return merged;
    });

    setActiveTab('transfer');
  };

  // Queue Interval Ticker: Runs sequential, multi-thread simulation processing
  React.useEffect(() => {
    const activeItems = queue.filter((q) => q.status === 'transferring');
    if (activeItems.length === 0) return;

    const ticker = setInterval(() => {
      setQueue((prev) => {
        // Find compiling targets
        const activeIdx = prev.findIndex((q) => q.status === 'transferring');
        if (activeIdx === -1) return prev;

        const currentActive = prev[activeIdx];
        const isFailureChance = Math.random() < 0.015; // 1.5% chance to simulate standard physical port packet disconnect frame failure

        const updatedQueue = [...prev];

        if (isFailureChance && currentActive.progress > 10 && currentActive.progress < 90) {
          // Simulate standard connection issue so their "retry failed items" instruction is fully observable and testable!
          updatedQueue[activeIdx] = {
            ...currentActive,
            status: 'failed',
            speed: '0.0 MB/s',
            errorMessage: 'USB Sync Timeout: I/O Packet CRC Error (0x80072F7D)',
          };
          addToast(`Failed writing ${currentActive.file.name}. Please retry.`, "error");

          // Auto-kick start the next queue item if available, keeping transfer process live
          const nextPending = updatedQueue.findIndex((q) => q.status === 'pending');
          if (nextPending !== -1) {
            updatedQueue[nextPending] = {
              ...updatedQueue[nextPending],
              status: 'transferring',
              speed: `${(45 + Math.random() * 35).toFixed(1)} MB/s`,
            };
          }
        } else {
          // Normal progressive increment calculation
          const currentSpeed = 35 + Math.random() * 50; // MB/s fluctuating speed rates
          // chunk size processed in 400ms ticker: (MB/s * scale bytes) * timing threshold
          const chunkBytes = (currentSpeed * 1024 * 1024) * 0.4;
          const chunkPct = (chunkBytes / currentActive.file.size) * 100;
          const targetProgress = Math.min(currentActive.progress + Math.max(chunkPct, 2.5), 100);

          if (targetProgress >= 100) {
            // Success write complete!
            updatedQueue[activeIdx] = {
              ...currentActive,
              progress: 100,
              status: 'success',
              speed: '0.0 MB/s',
            };
            addToast(`Finished transferring ${currentActive.file.name}!`, "success");

            // Execute actual file export on host system if running context is real native Electron wrapper!
            if (electronService.isElectron()) {
              electronService.executeTransferTask([currentActive.file], currentActive.type, settings.importPath);
            }

            // Move to next pending target sequentially
            const nextPending = updatedQueue.findIndex((q) => q.status === 'pending');
            if (nextPending !== -1) {
              updatedQueue[nextPending] = {
                ...updatedQueue[nextPending],
                status: 'transferring',
                speed: `${(40 + Math.random() * 40).toFixed(1)} MB/s`,
              };
            }
          } else {
            // Standard progressive update
            updatedQueue[activeIdx] = {
              ...currentActive,
              progress: targetProgress,
              speed: `${currentSpeed.toFixed(1)} MB/s`,
            };
          }
        }

        return updatedQueue;
      });
    }, 400);

    return () => clearInterval(ticker);
  }, [queue, settings.importPath]);

  // Queue actions handlers
  const handleCancelQueueItem = (id: string) => {
    setQueue((prev) => {
      const target = prev.find((q) => q.id === id);
      const cleaned = prev.filter((q) => q.id !== id);
      
      // If the canceled element was actively transferring, trigger the next one
      if (target && target.status === 'transferring') {
        const nextPending = cleaned.findIndex((q) => q.status === 'pending');
        if (nextPending !== -1) {
          cleaned[nextPending] = {
            ...cleaned[nextPending],
            status: 'transferring',
            speed: `${(45 + Math.random() * 35).toFixed(1)} MB/s`,
          };
        }
      }
      return cleaned;
    });
    addToast("Transfer canceled", "info");
  };

  const handleRetryQueueItem = (id: string) => {
    setQueue((prev) => {
      const idx = prev.findIndex((q) => q.id === id);
      if (idx === -1) return prev;

      const updated = [...prev];
      const hasActive = updated.some((q) => q.status === 'transferring');

      updated[idx] = {
        ...updated[idx],
        status: hasActive ? 'pending' : 'transferring',
        progress: 0,
        speed: hasActive ? '0.0 MB/s' : `${(45 + Math.random() * 35).toFixed(1)} MB/s`,
        errorMessage: undefined,
      };

      return updated;
    });
    addToast("Re-queueing item for transfer retry...", "info");
  };

  const handlePauseQueueItem = (id: string) => {
    setQueue((prev) => {
      const idx = prev.findIndex((q) => q.id === id);
      if (idx === -1) return prev;

      const updated = [...prev];
      updated[idx] = {
        ...updated[idx],
        status: 'paused',
        speed: '0.0 MB/s',
      };

      // Trigger next task since this channel is held
      const nextPending = updated.findIndex((q) => q.status === 'pending');
      if (nextPending !== -1) {
        updated[nextPending] = {
          ...updated[nextPending],
          status: 'transferring',
          speed: `${(45 + Math.random() * 35).toFixed(1)} MB/s`,
        };
      }
      return updated;
    });
    addToast("Transfer paused", "info");
  };

  const handleResumeQueueItem = (id: string) => {
    setQueue((prev) => {
      const idx = prev.findIndex((q) => q.id === id);
      if (idx === -1) return prev;

      const updated = [...prev];
      const hasActive = updated.some((q) => q.status === 'transferring');

      updated[idx] = {
        ...updated[idx],
        status: hasActive ? 'pending' : 'transferring',
        speed: hasActive ? '0.0 MB/s' : `${(45 + Math.random() * 35).toFixed(1)} MB/s`,
      };
      return updated;
    });
    addToast("Transfer resumed", "info");
  };

  const handleClearCompleted = () => {
    setQueue((prev) => prev.filter((q) => q.status !== 'success'));
    addToast("Finished queue items cleared", "info");
  };

  const handlePauseAll = () => {
    setQueue((prev) =>
      prev.map((q) => (q.status === 'transferring' || q.status === 'pending' ? { ...q, status: 'paused', speed: '0.0 MB/s' } : q))
    );
    addToast("Entire queue paused", "info");
  };

  const handleResumeAll = () => {
    setQueue((prev) => {
      const updated = prev.map((q) => (q.status === 'paused' ? { ...q, status: 'pending' } : q));
      const hasActive = updated.some((q) => q.status === 'transferring');
      if (!hasActive) {
        const firstPending = updated.findIndex((q) => q.status === 'pending');
        if (firstPending !== -1) {
          updated[firstPending] = {
            ...updated[firstPending],
            status: 'transferring',
            speed: `${(45 + Math.random() * 35).toFixed(1)} MB/s`,
          };
        }
      }
      return updated;
    });
    addToast("Resumed all paused queue elements", "info");
  };

  const handleCancelAll = () => {
    setQueue([]);
    addToast("Transfer queue reset completely", "info");
  };

  // Settings Save
  const handleSaveSettings = async (newSettings: Settings) => {
    // Generate fresh backup history lists to display of recent directory selections
    const currentHist = settings.savedImportPathHistory || [];
    let updatedHist = [...currentHist];
    if (newSettings.importPath && !updatedHist.includes(newSettings.importPath)) {
      updatedHist = [newSettings.importPath, ...updatedHist].slice(0, 3);
    }

    const compiled: Settings = {
      ...newSettings,
      savedImportPathHistory: updatedHist,
    };

    setSettings(compiled);
    await electronService.saveSettings(compiled);
    addToast("Application preferences saved successfully!", "success");
  };

  // Cache Maintenance reset handler
  const handleClearCache = () => {
    setSelectedPhotoIds([]);
    setSelectedVideoIds([]);
    setQueue([]);
    addToast("Core application buffers successfully recycled!", "success");
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#07080c] text-gray-300 antialiased font-sans select-none">
      {/* Absolute floating notifications toast pile */}
      <div className="absolute right-6 top-16 z-50 flex flex-col space-y-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 100, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.95 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className={`flex items-center space-x-3 rounded-lg border p-4 shadow-2xl backdrop-blur-md pointer-events-auto max-w-sm ${
                toast.type === 'success'
                  ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-300'
                  : toast.type === 'error'
                  ? 'bg-red-950/80 border-red-500/30 text-red-300'
                  : 'bg-gray-950/85 border-gray-800 text-gray-200'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle className="h-5 w-5 text-emerald-400 flex-shrink-0" />
              ) : toast.type === 'error' ? (
                <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
              ) : (
                <Smartphone className="h-5 w-5 text-teal-400 flex-shrink-0" />
              )}
              <span className="text-xs font-semibold leading-normal">{toast.message}</span>
              <button
                onClick={() => setToasts((p) => p.filter((t) => t.id !== toast.id))}
                className="text-gray-500 hover:text-white transition"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Frame top header */}
      <Header
        isConnected={isConnected}
        isConnecting={isConnecting}
        onToggleConnection={handleToggleConnection}
        deviceName={device?.deviceName || 'iOS Device'}
      />

      {/* Frame double body split container */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isConnected={isConnected}
          queueSize={queue.filter((q) => q.status !== 'success').length}
        />

        {/* Modular Page View with smooth animations */}
        <main className="flex flex-1 flex-col overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="flex flex-1 flex-col overflow-hidden"
            >
              {activeTab === 'device' && (
                <DevicePage
                  device={device!}
                  isConnected={isConnected}
                  onRefresh={handleRefreshDevice}
                  isRefreshing={isConnecting}
                />
              )}

              {activeTab === 'photos' && (
                <PhotosPage
                  photos={photos}
                  selectedIds={selectedPhotoIds}
                  onToggleSelection={handleTogglePhotoSelection}
                  onSelectAll={handleSelectAllPhotos}
                  onClearSelection={() => setSelectedPhotoIds([])}
                  onImportToPC={handleImportToPC}
                  onExportToiPhone={handleExportToiPhone}
                />
              )}

              {activeTab === 'videos' && (
                <VideosPage
                  videos={videos}
                  selectedIds={selectedVideoIds}
                  onToggleSelection={handleToggleVideoSelection}
                  onSelectAll={handleSelectAllVideos}
                  onClearSelection={() => setSelectedVideoIds([])}
                  onImportToPC={handleImportToPC}
                  onExportToiPhone={handleExportToiPhone}
                />
              )}

              {activeTab === 'transfer' && (
                <TransferPage
                  queue={queue}
                  settings={settings}
                  onCancelItem={handleCancelQueueItem}
                  onRetryItem={handleRetryQueueItem}
                  onPauseItem={handlePauseQueueItem}
                  onResumeItem={handleResumeQueueItem}
                  onClearCompleted={handleClearCompleted}
                  onPauseAll={handlePauseAll}
                  onResumeAll={handleResumeAll}
                  onCancelAll={handleCancelAll}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsPage
                  settings={settings}
                  onSaveSettings={handleSaveSettings}
                  onClearCache={handleClearCache}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
