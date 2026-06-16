import React from 'react';
import { Smartphone, Image, Video, ArrowUpDown, Sliders, HardDrive, Cpu, AlertTriangle } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isConnected: boolean;
  queueSize: number;
}

export default function Sidebar({ activeTab, setActiveTab, isConnected, queueSize }: SidebarProps) {
  const menuItems = [
    { id: 'device', label: 'My Device', icon: Smartphone, requiresConnection: false },
    { id: 'photos', label: 'Photos', icon: Image, requiresConnection: true },
    { id: 'videos', label: 'Videos', icon: Video, requiresConnection: true },
    { id: 'transfer', label: 'Transfer Queue', icon: ArrowUpDown, requiresConnection: false, badge: queueSize > 0 ? queueSize : undefined },
    { id: 'settings', label: 'Settings', icon: Sliders, requiresConnection: false },
  ];

  return (
    <aside className="flex w-64 flex-col justify-between border-r border-white/5 glass-dark py-4 select-none animate-fadeIn" id="sidebar">
      {/* Platform Branding details and Navigation lists */}
      <div className="space-y-6">
        <div className="px-6">
          <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <HardDrive className="h-3.5 w-3.5 text-blue-400" />
            <span>Connection Hub</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between rounded-lg glass p-2.5 border border-white/5">
            <div className="flex items-center space-x-2">
              <div className={`h-2 h-2 w-2 rounded-full ${isConnected ? 'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]' : 'bg-red-500 animate-pulse'}`} />
              <p className="font-mono text-xs text-slate-300">
                {isConnected ? 'USB Mode: Active' : 'Offline / Standby'}
              </p>
            </div>
            {isConnected && (
              <span className="rounded bg-blue-950/80 px-1.5 py-0.5 font-mono text-[9px] text-blue-400 border border-blue-800/40">
                USB 3.0
              </span>
            )}
          </div>
        </div>

        {/* Actionable menus */}
        <nav className="space-y-1.5 px-3">
          {menuItems.map((item) => {
            const isDisabled = item.requiresConnection && !isConnected;
            const IconComponent = item.icon;
            const isSelected = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => !isDisabled && setActiveTab(item.id)}
                disabled={isDisabled}
                id={`sidebar-tab-${item.id}`}
                className={`group flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isDisabled
                    ? 'cursor-not-allowed text-slate-600 opacity-40 hover:bg-transparent'
                    : isSelected
                    ? 'bg-blue-500/15 text-blue-400 border-l-[3px] border-blue-500 font-semibold'
                    : 'text-slate-400 hover:bg-white/5 hover:text-blue-400'
                }`}
                title={isDisabled ? 'Please plug inside the simulated device first' : item.label}
              >
                <div className="flex items-center space-x-3">
                  <IconComponent
                    className={`h-4 w-4 transition-colors ${
                      isDisabled
                        ? 'text-slate-700'
                        : isSelected
                        ? 'text-blue-400'
                        : 'text-slate-500 group-hover:text-blue-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                
                {/* Badge for items like active queues */}
                {item.badge !== undefined ? (
                  <span className="flex h-5 items-center justify-center rounded-full bg-blue-600 px-2 font-mono text-xxs font-bold text-white shadow-[0_0_8px_rgba(37,99,235,0.4)]">
                    {item.badge}
                  </span>
                ) : isDisabled ? (
                  <span className="rounded-full bg-black/40 px-1.5 py-0.5 text-xxs text-slate-600 border border-white/5">
                    Locked
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer statistics device diagnostics details */}
      <div className="px-6 space-y-4">
        {isConnected ? (
          <div className="rounded-lg glass p-3 border border-white/5 space-y-2">
            <div className="flex items-center justify-between text-xxs text-slate-500">
              <span className="flex items-center gap-1">
                <Cpu className="h-2.5 w-2.5" /> Processor
              </span>
              <span className="font-mono text-slate-300">Apple A17 Pro</span>
            </div>
            <div className="flex items-center justify-between text-xxs text-slate-500">
              <span>Sync Protocol</span>
              <span className="font-mono text-slate-300">AppleAFC/USB</span>
            </div>
          </div>
        ) : (
          <div className="rounded-lg bg-amber-950/10 p-3 border border-amber-500/10 text-center space-y-1">
            <div className="flex items-center justify-center space-x-1.5 text-amber-500">
              <AlertTriangle className="h-3.5 w-3.5 animate-pulse" />
              <span className="font-mono text-[10px] uppercase font-bold tracking-wider">No Connection</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Simulate plug-in using the USB header button to unlock media folders.
            </p>
          </div>
        )}

        <div className="text-center font-mono text-[10px] text-slate-600">
          <p>© 2026 iPhone Transfer</p>
          <p className="text-[9px]">v1.0.0 Stable Build</p>
        </div>
      </div>
    </aside>
  );
}
