import React from 'react';
import { Smartphone, MonitorPlay, Wifi, Battery, Volume2, Settings, Minimize2, Square, X, RefreshCw, AlertCircle } from 'lucide-react';
import { electronService } from '../services/electronService';

interface HeaderProps {
  isConnected: boolean;
  isConnecting: boolean;
  onToggleConnection: () => void;
  deviceName: string;
}

export default function Header({ isConnected, isConnecting, onToggleConnection, deviceName }: HeaderProps) {
  const isDesktop = electronService.isElectron();

  return (
    <header className="flex h-12 w-full select-none items-center justify-between border-b border-white/5 glass px-4 animate-fadeIn" id="app-header">
      {/* Left section: App Brand & Connection widget */}
      <div className="flex items-center space-x-3">
        <div className="flex h-7 w-7 items-center justify-center rounded bg-blue-600 font-mono text-xs font-bold text-white shadow-[0_0_12px_rgba(37,99,235,0.4)]">
          iT
        </div>
        <span className="font-sans text-sm font-semibold tracking-wide text-white">
          iPhone Transfer
        </span>
        <div className="h-4 w-px bg-white/10" />
        
        {/* Dynamic USB toggle widget for physical sandbox simulation */}
        <button
          onClick={onToggleConnection}
          disabled={isConnecting}
          id="mock-usb-toggle"
          className={`flex items-center space-x-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition-all duration-300 ${
            isConnecting
              ? 'bg-amber-950/40 text-amber-400 border border-amber-800/40 animate-pulse'
              : isConnected
              ? 'bg-blue-950/40 text-blue-400 border border-blue-800/60 hover:bg-blue-950/60'
              : 'bg-red-950/40 text-red-400 border border-red-800/60 hover:bg-red-950/60'
          }`}
          title={isConnected ? "Click to unplug simulated iPhone USB" : "Click to plug in simulated iPhone USB"}
        >
          <span className={`h-2 w-2 rounded-full ${
            isConnecting ? 'bg-amber-400' : isConnected ? 'bg-blue-400 animate-pulse shadow-[0_0_8px_rgba(96,165,250,0.8)]' : 'bg-red-400'
          }`} />
          <span>
            {isConnecting ? 'Detecting USB...' : isConnected ? 'iPhone Connected' : 'USB disconnected'}
          </span>
          <RefreshCw className={`h-3 w-3 ml-1 ${isConnecting ? 'animate-spin' : 'opacity-60'}`} />
        </button>
      </div>

      {/* Middle section: Active phone name display / info line */}
      <div className="hidden items-center space-x-2 md:flex">
        {isConnected ? (
          <div className="flex items-center space-x-1 font-mono text-[11px] text-slate-400">
            <Smartphone className="h-3 w-3 text-blue-400" />
            <span className="font-semibold text-slate-200">{deviceName}</span>
            <span>•</span>
            <span>AeroUSB Engine v1.4.0</span>
          </div>
        ) : (
          <div className="flex items-center space-x-1 font-mono text-[11px] text-red-400">
            <AlertCircle className="h-3 w-3 animate-pulse" />
            <span>Connect iPhone via USB cable to transfer media</span>
          </div>
        )}
      </div>

      {/* Right section: System Window Chrome Mock controls */}
      <div className="flex items-center space-x-4">
        {/* Web browser frame label */}
        {!isDesktop && (
          <span className="rounded bg-gray-900/80 px-2 py-0.5 font-mono text-[10px] text-gray-500 border border-gray-800/50">
            Browser Preview Mode
          </span>
        )}

        <div className="flex items-center -mr-2">
          {/* Minimize */}
          <button
            onClick={() => electronService.minimize()}
            id="win-minimize"
            className="flex h-12 w-11 items-center justify-center text-gray-400 transition hover:bg-gray-800 hover:text-white"
          >
            <Minimize2 className="h-3.5 w-3.5" />
          </button>
          
          {/* Maximize */}
          <button
            onClick={() => electronService.maximize()}
            id="win-maximize"
            className="flex h-12 w-11 items-center justify-center text-gray-400 transition hover:bg-gray-800 hover:text-white"
          >
            <Square className="h-3 w-3" />
          </button>

          {/* Close */}
          <button
            onClick={() => electronService.close()}
            id="win-close"
            className="flex h-12 w-11 items-center justify-center text-gray-400 transition hover:bg-red-600 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
