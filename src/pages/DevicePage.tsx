import React from 'react';
import { Smartphone, HardDrive, ShieldCheck, Battery, Zap, Info, Wifi, Copy, Check, RefreshCw } from 'lucide-react';
import { Device } from '../types';
import { formatBytes } from '../services/mediaStore';

interface DevicePageProps {
  device: Device;
  isConnected: boolean;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export default function DevicePage({ device, isConnected, onRefresh, isRefreshing }: DevicePageProps) {
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  if (!isConnected || !device) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center bg-transparent px-6 text-center select-none animate-fadeIn" id="device-offline-view">
        <div className="relative mb-6">
          <div className="absolute inset-0 animate-ping rounded-full bg-blue-950/40" />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full glass bg-blue-950/30 text-blue-400 border border-blue-500/30">
            <Smartphone className="h-10 w-10 animate-pulse" />
          </div>
        </div>
        <h2 className="font-sans text-xl font-bold text-white">
          {!isConnected ? 'No Device Connected' : 'Reading Device Specifications...'}
        </h2>
        <p className="mt-2 max-w-sm text-sm text-slate-400">
          {!isConnected 
            ? "We couldn't detect any active iOS device. Plug your iPhone in via a USB data cable and trust this computer."
            : "Establishing secure SSL certificate handshake with USB device interface..."}
        </p>
        
        {/* Helper instruction zone */}
        <div className="mt-8 rounded-xl glass-dark p-4 text-left border border-white/5 max-w-md">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Simulating USB Connection</h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Since you are running this app inside the browser preview container, physically attaching a USB port from your desk requires clicking the <span className="text-blue-400 font-bold">"USB disconnected" / "iPhone Connected"</span> toggle badge located near the top-left of the application header.
          </p>
        </div>
      </div>
    );
  }

  // Calculate storage percentages
  const storageTotal = device.storage.total;
  const storageUsed = device.storage.used;
  const storageFree = device.storage.free;
  const mediaSize = device.storage.media;
  const systemSize = device.storage.system;

  const usedPct = (storageUsed / storageTotal) * 100;
  const freePct = (storageFree / storageTotal) * 100;
  const mediaPct = (mediaSize / storageTotal) * 100;
  const systemPct = (systemSize / storageTotal) * 100;

  const specsList = [
    { label: 'Device Name', value: device.deviceName, copyable: true, key: 'name' },
    { label: 'Model', value: device.model, copyable: false, key: 'model' },
    { label: 'iOS Version', value: device.iosVersion, copyable: false, key: 'ios' },
    { label: 'Serial Number', value: device.serialNumber, copyable: true, key: 'serial' },
    { label: 'Phone Number', value: device.phoneNumber, copyable: true, key: 'phone' },
    { label: 'Battery Health', value: '95% (Excellent)', copyable: false, key: 'battery_health' },
    { label: 'USB Transfer rate', value: 'Up to 10 Gbps (USB 3.0)', copyable: false, key: 'speed_class' },
    { label: 'Connection Status', value: 'Trusted, Secure', copyable: false, key: 'trust_state' },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-transparent p-6 lg:p-8 animate-fadeIn" id="device-page">
      {/* Title block */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-sans text-2xl font-bold tracking-tight text-white">
            Device Information
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time diagnostics diagnostics of your physical core interface syncing via USB.
          </p>
        </div>
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="flex items-center space-x-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white border border-white/10 px-3.5 py-1.5 text-xs font-semibold transition-all shadow-[0_4px_12px_rgba(0,0,0,0.1)] active:scale-95"
        >
          <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>{isRefreshing ? 'Refreshing Specs...' : 'Refresh Specs'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Visual Simulated iPhone chassis */}
        <div className="flex flex-col items-center justify-center rounded-2xl glass-dark p-6 border border-white/5 lg:col-span-4" id="iphone-chassis-container">
          <div className="relative h-[340px] w-[170px] rounded-[36px] bg-slate-900 border-4 border-slate-700 p-2.5 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)]">
            {/* Dynamic Island */}
            <div className="absolute left-1/2 top-4 h-4 w-12 -translate-x-1/2 rounded-full bg-black flex items-center justify-end px-1.5 space-x-1 z-20">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500/80" />
            </div>

            {/* Inner screen content */}
            <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-[26px] bg-[#050505] p-4 text-center select-none border border-black/40 relative">
              <div className="absolute inset-0 bg-gradient-to-b from-blue-950/10 via-black to-black opacity-60 z-0" />
              
              <div className="z-10 mt-6 space-y-1">
                <span className="rounded-full bg-blue-500/15 border border-blue-500/30 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-blue-400">
                  {device.iosVersion}
                </span>
                <h3 className="font-sans text-sm font-bold text-slate-100 truncate mt-1">
                  {device.deviceName}
                </h3>
                <p className="font-mono text-[10px] text-slate-500">
                  {device.model}
                </p>
              </div>

              {/* Graphical widgets representing live charge */}
              <div className="z-10 py-6 flex flex-col items-center">
                <div className="relative flex h-24 w-24 items-center justify-center">
                  {/* Battery Radial indicator */}
                  <svg className="absolute inset-0 h-full w-full rotate-270">
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="rgba(255,255,255,0.05)"
                      strokeWidth="5"
                      fill="transparent"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="#3b82f6"
                      strokeWidth="5.5"
                      fill="transparent"
                      strokeDasharray={251.2}
                      strokeDashoffset={251.2 - (251.2 * device.batteryLevel) / 100}
                    />
                  </svg>
                  <div className="flex flex-col items-center">
                    <Battery className="h-5 w-5 text-blue-400" />
                    <span className="font-mono text-lg font-bold text-slate-100 mt-1">
                      {device.batteryLevel}%
                    </span>
                  </div>
                </div>
                <div className="mt-3 flex items-center space-x-1 text-blue-400 animate-pulse text-[10px] font-medium tracking-wider">
                  <Zap className="h-3 w-3" />
                  <span>USB POWER CONNECTED</span>
                </div>
              </div>

              {/* App storage status line summary */}
              <div className="z-10 glass border border-white/5 rounded-xl p-2 font-mono text-[10px] text-slate-400 mt-auto">
                <p className="text-slate-500 uppercase tracking-wider text-[8px]">Available Space</p>
                <p className="text-slate-100 font-bold mt-0.5">{formatBytes(storageFree, 1)} / {formatBytes(storageTotal, 0)}</p>
              </div>
            </div>
          </div>
          
          <div className="mt-4 flex items-center space-x-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>USB Pairing Layer Encrypted</span>
          </div>
        </div>

        {/* Detailed technical card with memory parameters */}
        <div className="space-y-6 lg:col-span-8">
          {/* Storage Information breakdown card */}
          <div className="rounded-2xl glass p-5" id="storage-breakdown-card">
            <h3 className="flex items-center space-x-2 text-sm font-semibold tracking-wide text-white">
              <HardDrive className="h-4 w-4 text-blue-400" />
              <span>Storage Allocation Layout</span>
            </h3>

            {/* Split bar metric */}
            <div className="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-white/5 p-0.5 flex">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all duration-500"
                style={{ width: `${mediaPct}%` }}
                title={`Photos & Videos: ${formatBytes(mediaSize, 1)} (${mediaPct.toFixed(1)}%)`}
              />
              <div
                className="bg-indigo-500 rounded-full transition-all duration-500 -ml-1"
                style={{ width: `${systemPct}%` }}
                title={`System Files & Apps: ${formatBytes(systemSize, 1)} (${systemPct.toFixed(1)}%)`}
              />
              <div
                className="bg-transparent rounded-full transition-all duration-500"
                style={{ width: `${freePct}%` }}
                title={`Free Space: ${formatBytes(storageFree, 1)} (${freePct.toFixed(1)}%)`}
              />
            </div>

            {/* Graphical Color Keys */}
            <div className="mt-5 grid grid-cols-3 gap-4 border-t border-white/5 pt-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  <span className="text-xs font-medium text-slate-300">Photos & Videos</span>
                </div>
                <p className="font-mono text-sm font-bold text-white pl-4.5">
                  {formatBytes(mediaSize, 1)}
                </p>
                <p className="text-[10px] text-slate-500 pl-4.5">{mediaPct.toFixed(1)}%</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                  <span className="text-xs font-medium text-slate-300">System & Apps</span>
                </div>
                <p className="font-mono text-sm font-bold text-white pl-4.5">
                  {formatBytes(systemSize, 1)}
                </p>
                <p className="text-[10px] text-slate-500 pl-4.5">{systemPct.toFixed(1)}%</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-700" />
                  <span className="text-xs font-medium text-slate-300">Free Space</span>
                </div>
                <p className="font-mono text-sm font-bold text-white pl-4.5">
                  {formatBytes(storageFree, 1)}
                </p>
                <p className="text-[10px] text-slate-500 pl-4.5">{freePct.toFixed(1)}%</p>
              </div>
            </div>
          </div>

          {/* Device Hardware Spec Specifications table */}
          <div className="rounded-2xl glass p-5" id="specifications-table">
            <h3 className="flex items-center space-x-2 text-sm font-semibold tracking-wide text-white">
              <Info className="h-4 w-4 text-blue-400" />
              <span>Hardware Specifications</span>
            </h3>

            <div className="mt-4 grid grid-cols-1 gap-y-3 gap-x-6 sm:grid-cols-2">
              {specsList.map((spec) => (
                <div
                  key={spec.key}
                  className="flex items-center justify-between border-b border-white/5 pb-2.5 text-xs"
                >
                  <span className="text-slate-400 font-medium">{spec.label}</span>
                  <div className="flex items-center space-x-1.5 font-mono text-slate-200">
                    <span className="truncate max-w-[150px]" title={spec.value}>
                      {spec.value}
                    </span>
                    {spec.copyable && (
                      <button
                        onClick={() => copyToClipboard(spec.value, spec.key)}
                        className="text-slate-500 hover:text-blue-400 transition-colors"
                        title="Copy to clipboard"
                      >
                        {copiedKey === spec.key ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
