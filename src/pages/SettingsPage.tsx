import React from 'react';
import { Sliders, FolderOpen, Save, RefreshCw, Smartphone, Check, AlertCircle, Trash2 } from 'lucide-react';
import { Settings } from '../types';
import { electronService } from '../services/electronService';

interface SettingsPageProps {
  settings: Settings;
  onSaveSettings: (settings: Settings) => void;
  onClearCache: () => void;
}

export default function SettingsPage({ settings, onSaveSettings, onClearCache }: SettingsPageProps) {
  const [importPath, setImportPath] = React.useState<string>(settings.importPath);
  const [createDateFolders, setCreateDateFolders] = React.useState<boolean>(settings.createDateFolders);
  const [deviceSyncPrefs, setDeviceSyncPrefs] = React.useState<boolean>(settings.deviceSyncPrefs);
  const [exportTarget, setExportTarget] = React.useState<'photos_app' | 'files_app'>(settings.exportTarget || 'files_app');
  const [sharingAppFolder, setSharingAppFolder] = React.useState<string>(settings.sharingAppFolder || 'File Sharing/LocalDocuments');
  const [saveSuccess, setSaveSuccess] = React.useState<boolean>(false);
  const [isBrowsing, setIsBrowsing] = React.useState<boolean>(false);

  React.useEffect(() => {
    // Sync React states if settings prop resets
    setImportPath(settings.importPath);
    setCreateDateFolders(settings.createDateFolders);
    setDeviceSyncPrefs(settings.deviceSyncPrefs);
    setExportTarget(settings.exportTarget || 'files_app');
    setSharingAppFolder(settings.sharingAppFolder || 'File Sharing/LocalDocuments');
  }, [settings]);

  const handleBrowse = async () => {
    setIsBrowsing(true);
    try {
      const selected = await electronService.selectDirectory();
      if (selected) {
        setImportPath(selected);
      }
    } catch (err) {
      console.error('Error during directory picking:', err);
    } finally {
      setIsBrowsing(false);
    }
  };

  const handleSave = () => {
    onSaveSettings({
      ...settings,
      importPath,
      createDateFolders,
      deviceSyncPrefs,
      exportTarget,
      sharingAppFolder,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-6 lg:p-8 select-none animate-fadeIn" id="settings-page">
      {/* Primary header */}
      <div className="mb-6">
        <h1 className="font-sans text-2xl font-bold tracking-tight text-white flex items-center space-x-2.5">
          <Sliders className="h-5.5 w-5.5 text-blue-400" />
          <span>Application Settings</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Customize sync pathways, storage models, database directories, and physical USB connection choices.
        </p>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* Sync Directories Configuration Block */}
        <div className="rounded-2xl border border-white/5 glass bg-black/10 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white">Storage & File Destinations</h3>
          
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-400">
              Default PC Import Folder
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={importPath}
                onChange={(e) => setImportPath(e.target.value)}
                className="flex-1 rounded-lg bg-black/35 px-3.5 py-2 font-mono text-xs text-slate-200 border border-white/5 focus:outline-none focus:border-blue-500 transition-all"
              />
              <button
                onClick={handleBrowse}
                disabled={isBrowsing}
                className="flex items-center space-x-2 rounded-lg bg-white/10 border border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/15 hover:text-white transition cursor-pointer"
                title="Browse PC filesystem directories"
              >
                <FolderOpen className="h-3.5 w-3.5 text-slate-400" />
                <span>{isBrowsing ? 'Browsing...' : 'Browse'}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500 leading-normal">
              All selected photos and videos extracted from the Apple mobile device will write directly into this local directory.
            </p>
          </div>

          {/* Directory History lists */}
          {settings.savedImportPathHistory && settings.savedImportPathHistory.length > 0 && (
            <div className="pt-2">
              <span className="block text-[11px] font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Recent choices</span>
              <div className="space-y-1.5">
                {settings.savedImportPathHistory.map((path, idx) => (
                  <button
                    key={idx}
                    onClick={() => setImportPath(path)}
                    className="block w-full text-left font-mono text-[10px] text-slate-400 hover:text-blue-400 bg-white/5 hover:bg-white/10 rounded-lg p-2.5 truncate border border-white/5 transition"
                  >
                    {path}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* iOS Write & Export Strategy (New configuration section) */}
        <div className="rounded-2xl border border-white/5 glass bg-black/10 p-5 space-y-4" id="ios-export-strategy-card">
          <div className="flex items-center space-x-2 text-indigo-400">
            <Smartphone className="h-4.5 w-4.5" />
            <h3 className="text-sm font-semibold text-white">iPhone Writing &amp; iOS Export Strategy</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Export Destination on Connected iPhone
              </label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setExportTarget('files_app')}
                  className={`flex flex-col items-start text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    exportTarget === 'files_app'
                      ? 'bg-blue-500/10 border-blue-500 text-white shadow-md shadow-blue-500/5'
                      : 'bg-black/20 border-white/5 text-slate-450 hover:border-white/15 hover:bg-black/30'
                  }`}
                >
                  <span className="text-xs font-bold block mb-1">
                    📁 Files App Shared Sandbox
                  </span>
                  <span className="text-[10px] leading-relaxed text-slate-400">
                    Saves straight to an app's File Sharing folder over USB. 100% iOS compliant, bypasses system database locks.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setExportTarget('photos_app')}
                  className={`flex flex-col items-start text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    exportTarget === 'photos_app'
                      ? 'bg-amber-500/10 border-amber-500 text-white shadow-md shadow-amber-500/5'
                      : 'bg-black/20 border-white/5 text-slate-450 hover:border-amber-500/25 hover:bg-black/30'
                  }`}
                >
                  <span className="text-xs font-bold block mb-1">
                    🌌 iOS Photos app (Blocked / Locked)
                  </span>
                  <span className="text-[10px] leading-relaxed text-slate-400">
                    Attempts direct DCIM Photo Library insertion. Read-only by default on stock non-jailbroken iOS devices.
                  </span>
                </button>
              </div>
            </div>

            {/* Explanation box for Files App */}
            {exportTarget === 'files_app' && (
              <div className="rounded-xl bg-blue-500/5 border border-blue-500/15 p-3.5 space-y-2.5 animate-fadeIn">
                <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                  💡 <strong className="text-blue-400">Files App Sharing Mechanism:</strong> Writing to iOS over USB using the Apple File Connection (AFC) protocol is restricted to app sandboxes. 
                  By enabling <code className="text-blue-300 font-mono bg-blue-500/10 px-1 py-0.5 rounded">UIFileSharingEnabled</code> and <code className="text-blue-300 font-mono bg-blue-500/10 px-1 py-0.5 rounded">LSSupportsOpeningDocumentsInPlace</code> in an on-device app's Info.plist, a physical folder becomes visible in the Files app under <strong>"On My iPhone &gt; [App Name]"</strong>.
                </p>
                
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5">
                    Target Shared App Directory
                  </label>
                  <select
                    value={sharingAppFolder}
                    onChange={(e) => setSharingAppFolder(e.target.value)}
                    className="w-full rounded-lg bg-black/45 px-3 py-2 font-mono text-xs text-slate-200 border border-white/10 focus:outline-none focus:border-blue-500 transition-all cursor-pointer"
                  >
                    <option value="File Sharing/LocalDocuments">On My iPhone / iTunes File Sharing (General)</option>
                    <option value="File Sharing/VLC">On My iPhone / VLC Documents Folder</option>
                    <option value="File Sharing/Keynote">On My iPhone / Keynote Shared Sandbox</option>
                    <option value="File Sharing/Documents">On My iPhone / Readdle Documents App</option>
                  </select>
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Select which shared sandboxed directory the USB utility should target during PC-to-Device write exports.
                  </span>
                </div>
              </div>
            )}

            {/* Explanation / limitation details for Photos App */}
            {exportTarget === 'photos_app' && (
              <div className="rounded-xl bg-amber-500/5 border border-amber-500/15 p-4 space-y-3 animate-fadeIn">
                <div className="flex items-start space-x-2 text-amber-500">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span className="text-xs font-bold">iOS System-level Photos Write Limitations</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Due to Apple's strict sandboxing rules, direct write imports to the iPhone Camera Roll (Photo Library) over raw USB MTP/AFC protocols are <span className="text-amber-400 font-bold">locked by iOS</span>. 
                  Drop-inserting files into the device's physical <code className="text-amber-300 font-mono bg-amber-500/10 px-1 rounded">/DCIM/100APPLE</code> folder will result in iOS ignoring the newly added elements because the background indexing service daemon (<code className="text-amber-300 font-mono bg-amber-500/10 px-1 rounded">assetsd</code>) only reads from the locked, secure SQLite catalog (<code className="text-amber-300 font-mono bg-amber-500/10 px-1 rounded">Photos.sqlite</code>).
                </p>
                <div className="text-[10.5px] text-slate-400 pl-3 border-l border-amber-500/20 space-y-1">
                  <p className="font-semibold text-slate-300">Minimum requirements for native Photos writing:</p>
                  <p>1. A custom iOS app installed on the device acting as a USB gateway server.</p>
                  <p>2. The developer gateway app must use local Apple <code className="text-slate-300 font-mono">PhotoKit</code> API calls (<code className="text-amber-450 font-mono">PHPhotoLibrary.shared().performChanges(...)</code>).</p>
                  <p>3. Explicit runtime permissions from the end-user on screen (e.g. "Grant Photos Access").</p>
                </div>
                <p className="text-[10.5px] text-amber-500/80 font-medium animate-pulse">
                  ⚠️ This application will run in simulated Developer Sandbox mode if selected, but stock iOS will force fallback transfers through compliant Files App Shared directories instead.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Date Structure Configuration */}
        <div className="rounded-2xl border border-white/5 glass bg-black/10 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white">Automatic Folder Structures</h3>

          <div className="flex items-start space-x-3">
            <div className="flex h-5 items-center">
              <input
                type="checkbox"
                id="create-date-folders-cb"
                checked={createDateFolders}
                onChange={(e) => setCreateDateFolders(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded border-white/20 bg-black/40 text-blue-500 focus:ring-blue-500/50"
              />
            </div>
            <div className="space-y-0.5">
              <label htmlFor="create-date-folders-cb" className="block text-xs font-semibold text-slate-200 cursor-pointer">
                Create subfolders automatically by date
              </label>
              <p className="text-[11px] text-slate-500 leading-normal">
                Files will be sorted dynamically inside hierarchies representing photo capture timestamps: <span className="font-mono text-blue-400 font-bold bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">YYYY/MM/DD/IMG_XXXX.JPG</span>
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="flex h-5 items-center">
              <input
                type="checkbox"
                id="remember-sync-prefs-cb"
                checked={deviceSyncPrefs}
                onChange={(e) => setDeviceSyncPrefs(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded border-white/20 bg-black/40 text-blue-500 focus:ring-blue-500/50"
              />
            </div>
            <div className="space-y-0.5">
              <label htmlFor="remember-sync-prefs-cb" className="block text-xs font-semibold text-slate-200 cursor-pointer">
                Remember connection and restore lists
              </label>
              <p className="text-[11px] text-slate-500 leading-normal">
                Re-scans USB hubs every 5 seconds to automatically query device specs and sync the media tables if trusted connection exists.
              </p>
            </div>
          </div>
        </div>

        {/* Diagnostics & Cache Maintenance */}
        <div className="rounded-2xl border border-white/5 glass bg-black/10 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-red-400 flex items-center space-x-1.5">
            <AlertCircle className="h-4 w-4 text-red-400" />
            <span>Diagnostics & Maintenance</span>
          </h3>
          <p className="text-xs text-slate-500 leading-normal">
            If you encounter indexing failures or thumb rendering blockages, clean out temporary application memory buffers.
          </p>
          <div>
            <button
              onClick={onClearCache}
              className="flex items-center space-x-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/15 text-red-400 px-3.5 py-1.5 text-xs font-bold border border-red-500/20 transition cursor-pointer active:scale-95"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Reset Temporary Storage Cache</span>
            </button>
          </div>
        </div>

        {/* Save button banner */}
        <div className="flex items-center space-x-4 pt-2">
          <button
            onClick={handleSave}
            className="flex items-center space-x-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 text-xs font-bold shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>Save Settings</span>
          </button>

          {saveSuccess && (
            <div className="flex items-center space-x-1.5 text-emerald-400 text-xs font-semibold animate-fadeIn">
              <Check className="h-4 w-4" />
              <span>Configurations Saved Successfully!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
