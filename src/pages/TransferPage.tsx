import React from 'react';
import { ArrowUpDown, Download, Upload, Trash2, Play, Pause, RotateCw, X, CheckCircle, AlertTriangle, RefreshCw, Layers } from 'lucide-react';
import { QueueItem, QueueStatus, Settings } from '../types';
import { formatBytes } from '../services/mediaStore';

interface TransferPageProps {
  queue: QueueItem[];
  settings: Settings;
  onCancelItem: (id: string) => void;
  onRetryItem: (id: string) => void;
  onPauseItem: (id: string) => void;
  onResumeItem: (id: string) => void;
  onClearCompleted: () => void;
  onPauseAll: () => void;
  onResumeAll: () => void;
  onCancelAll: () => void;
}

export default function TransferPage({
  queue,
  settings,
  onCancelItem,
  onRetryItem,
  onPauseItem,
  onResumeItem,
  onClearCompleted,
  onPauseAll,
  onResumeAll,
  onCancelAll,
}: TransferPageProps) {
  // Compute queue totals
  const totalItems = queue.length;
  const activeItems = queue.filter(q => q.status === 'transferring').length;
  const pendingItems = queue.filter(q => q.status === 'pending').length;
  const completedItems = queue.filter(q => q.status === 'success').length;
  const failedItems = queue.filter(q => q.status === 'failed').length;
  const pausedItems = queue.filter(q => q.status === 'paused').length;

  const totalBytesInQueue = queue.reduce((acc, q) => acc + (q.file.size || 0), 0);
  const transferredBytes = queue.reduce((acc, q) => acc + ((q.file.size || 0) * q.progress) / 100, 0);
  const overallProgress = totalBytesInQueue > 0 ? (transferredBytes / totalBytesInQueue) * 100 : 0;

  // Find active transfer speed
  const activeSpeed = React.useMemo(() => {
    if (activeItems === 0) return '0.0 MB/s';
    // Return average speed from transferring items
    const transferring = queue.filter(q => q.status === 'transferring');
    const speeds = transferring.map(t => parseFloat(t.speed) || 0);
    const avg = speeds.reduce((sum, s) => sum + s, 0);
    return `${avg.toFixed(1)} MB/s`;
  }, [queue, activeItems]);

  return (
    <div className="flex-1 overflow-hidden bg-transparent flex flex-col select-none animate-fadeIn" id="transfer-queue-page">
      {/* Top statistics summary ribbon card */}
      <div className="border-b border-white/5 glass px-6 py-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center space-x-2.5 font-sans text-xl font-bold text-white">
              <ArrowUpDown className="h-5 w-5 text-blue-400" />
              <span>Bulk Sync Manager</span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Manage incoming USB imports and outbound mobile exports from a central command queue.
            </p>
          </div>

          {/* Quick action triggers */}
          <div className="flex items-center space-x-2 self-start sm:self-center">
            {activeItems > 0 ? (
              <button
                onClick={onPauseAll}
                className="flex items-center space-x-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/15 text-amber-500 border border-amber-500/20 px-3 py-1.5 text-xs font-semibold hover:text-amber-400 transition cursor-pointer active:scale-95"
              >
                <Pause className="h-3.5 w-3.5" />
                <span>Pause Transfers</span>
              </button>
            ) : pausedItems > 0 || pendingItems > 0 ? (
              <button
                onClick={onResumeAll}
                className="flex items-center space-x-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/15 text-blue-450 px-3 py-1.5 text-xs font-semibold border border-blue-500/20 hover:text-blue-400 transition cursor-pointer active:scale-95"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Resume Queue</span>
              </button>
            ) : null}

            {completedItems > 0 && (
              <button
                onClick={onClearCompleted}
                className="flex items-center space-x-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 px-3 py-1.5 text-xs font-semibold border border-white/10 transition cursor-pointer active:scale-95"
              >
                <Trash2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Clean Finished</span>
              </button>
            )}

            {totalItems > 0 && (
              <button
                onClick={onCancelAll}
                className="flex items-center space-x-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/15 text-red-500 px-3 py-1.5 text-xs font-semibold border border-red-500/20 hover:text-red-400 transition cursor-pointer active:scale-95"
              >
                <X className="h-3.5 w-3.5" />
                <span>Abort Queue</span>
              </button>
            )}
          </div>
        </div>

        {/* Global Progress Indicator */}
        {totalItems > 0 ? (
          <div className="mt-5 rounded-2xl glass bg-black/10 p-4 border border-white/5 flex flex-col space-y-3">
            <div className="flex flex-wrap justify-between items-center text-xs font-medium">
              <div className="flex items-center space-x-5.5">
                <div className="flex items-center space-x-1.5 text-slate-400">
                  <Layers className="h-3.5 w-3.5 text-slate-500" />
                  <span>Queue status:</span>
                  <span className="font-mono text-slate-200 font-bold ml-1">{completedItems}/{totalItems} Complete</span>
                </div>
                {activeItems > 0 && (
                  <span className="font-mono text-blue-450 animate-pulse font-semibold">
                    ⚡ Transferring Speed: {activeSpeed}
                  </span>
                )}
              </div>
              <span className="font-mono text-slate-200 text-sm font-bold">
                {overallProgress.toFixed(1)}%
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-black/45">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-350 shadow-[0_0_8px_rgba(59,130,246,0.6)]"
                style={{ width: `${overallProgress}%` }}
              />
            </div>

            {/* Quick status counter bars */}
            <div className="flex flex-wrap gap-4 text-[10px] font-mono font-semibold text-slate-500 pl-1">
              <span className="text-blue-400">● {activeItems} Active</span>
              <span className="text-slate-400">● {pendingItems} Pending</span>
              <span className="text-amber-500">● {pausedItems} Paused</span>
              <span className="text-emerald-500">● {completedItems} Successes</span>
              {failedItems > 0 && <span className="text-red-500 font-bold animate-pulse">● {failedItems} Errors</span>}
            </div>
          </div>
        ) : null}
      </div>

      {/* Main Queue items checklist */}
      <div className="flex-1 overflow-y-auto px-6 py-5" id="transfer-list-scroll">
        {queue.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-center">
            <CheckCircle className="h-12 w-12 text-slate-705" />
            <p className="mt-4 text-base font-semibold text-slate-400">No active transfers</p>
            <p className="mt-1.5 max-w-xs text-xs text-slate-500 leading-relaxed">
              Browse your photos or videos tab, choose your files, and click "Import to PC" or drag local documents over to populate queue.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {queue.map((item) => {
              // Status colored rules
              let barColor = 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]';
              let statusText = 'Processing...';
              let statusBadgeBg = 'bg-blue-500/10 text-blue-400 border-blue-500/20';

              if (item.status === 'pending') {
                barColor = 'bg-slate-605';
                statusText = 'In queue, waiting...';
                statusBadgeBg = 'bg-slate-800/40 text-slate-400 border-white/5';
              } else if (item.status === 'paused') {
                barColor = 'bg-amber-500';
                statusText = 'Transfer paused';
                statusBadgeBg = 'bg-amber-500/10 text-amber-500 border-amber-500/20';
              } else if (item.status === 'success') {
                barColor = 'bg-emerald-500';
                statusText = 'Transfer Success';
                statusBadgeBg = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
              } else if (item.status === 'failed') {
                barColor = 'bg-red-500';
                statusText = item.errorMessage || 'Write failed (Error 0xAFC3)';
                statusBadgeBg = 'bg-red-500/10 text-red-400 border-red-500/20';
              }

              return (
                <div
                  key={item.id}
                  className={`flex flex-col p-4 rounded-xl border glass-light transition hover:bg-white/5 ${
                    item.status === 'failed'
                      ? 'border-red-500/20'
                      : item.status === 'success'
                      ? 'border-emerald-500/15'
                      : 'border-white/5'
                  }`}
                  id={`queue-card-${item.id}`}
                >
                  <div className="flex items-center justify-between gap-4">
                    {/* File description left card */}
                    <div className="flex items-center space-x-3.5 overflow-hidden flex-1">
                      <div className="relative h-11 w-11 flex-shrink-0 overflow-hidden rounded bg-slate-900 border border-white/10 flex items-center justify-center">
                        {/* If it has an active preview image, show it. Otherwise show default */}
                        {('url' in item.file) ? (
                          <img
                            src={item.file.url}
                            alt={item.file.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="font-mono text-[9px] font-bold text-slate-500">
                            {item.file.format}
                          </span>
                        )}
                        
                        {/* Directive Badge Overlay */}
                        <div className="absolute right-0.5 bottom-0.5 bg-black/85 rounded p-0.5 border border-white/10">
                          {item.type === 'import' ? (
                            <Download className="h-2 w-2 text-blue-400" />
                          ) : (
                            <Upload className="h-2 w-2 text-indigo-400" />
                          )}
                        </div>
                      </div>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center space-x-2">
                          <p className="font-sans text-xs font-semibold text-slate-200 truncate" title={item.file.name}>
                            {item.file.name}
                          </p>
                          <span className="rounded bg-black/40 border border-white/5 px-1.5 py-0.2 font-mono text-[9px] text-slate-400">
                            {item.file.format}
                          </span>
                        </div>
                        <p className="font-mono text-xxs text-slate-500 flex items-center">
                          <span>{formatBytes(item.file.size, 1)}</span>
                          <span className="mx-1.5">•</span>
                          <span className="truncate max-w-[280px]">
                            {item.type === 'import' ? (
                              <span>To PC (<span className="text-slate-400 font-mono text-[10px]" title={settings.importPath}>{settings.importPath ? (settings.importPath.length > 25 ? '...' + settings.importPath.slice(-22) : settings.importPath) : 'DefaultFolder'}</span>)</span>
                            ) : (
                              <span>
                                To iPhone ({settings.exportTarget === 'files_app' ? (
                                  <span className="text-blue-400 font-medium">Files Sandbox: {settings.sharingAppFolder ? settings.sharingAppFolder.split('/').pop() : 'LocalDocuments'}</span>
                                ) : (
                                  <span className="text-amber-400 font-medium">Camera Roll / DCIM Direct</span>
                                )})
                              </span>
                            )}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Progress details + Inline control actions */}
                    <div className="flex items-center space-x-5.5 flex-shrink-0">
                      {/* Metric lines */}
                      <div className="text-right space-y-0.5 select-none hidden sm:block">
                        <div className="flex items-center space-x-2.5 justify-end">
                          <span className={`inline-block rounded px-2 py-0.5 font-mono text-[9px] font-bold border ${statusBadgeBg} tracking-wide uppercase`}>
                            {item.status}
                          </span>
                          {item.status === 'transferring' && (
                            <span className="font-mono text-xxs text-blue-400 font-bold">
                              {item.speed}
                            </span>
                          )}
                        </div>
                        <p className="font-mono text-xxs text-slate-500">
                          {statusText}
                        </p>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center space-x-1.5">
                        {item.status === 'failed' && (
                          <button
                            onClick={() => onRetryItem(item.id)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition cursor-pointer"
                            title="Retry transfer upload task"
                          >
                            <RotateCw className="h-3.5 w-3.5 hover:rotate-180 transition-transform duration-300" />
                          </button>
                        )}

                        {item.status === 'transferring' && (
                          <button
                            onClick={() => onPauseItem(item.id)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 border border-white/10 text-slate-450 hover:text-white transition cursor-pointer"
                            title="Pause transfer channel"
                          >
                            <Pause className="h-3.5 w-3.5" />
                          </button>
                        )}

                        {item.status === 'paused' && (
                          <button
                            onClick={() => onResumeItem(item.id)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition cursor-pointer"
                            title="Resume transfer uploads"
                          >
                            <Play className="h-3.5 w-3.5" />
                          </button>
                        )}

                        {/* Always support Cancel/Delete except finished */}
                        {item.status !== 'success' && (
                          <button
                            onClick={() => onCancelItem(item.id)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 border border-white/10 text-slate-500 hover:text-red-400 hover:border-red-500/30 transition cursor-pointer"
                            title="Abort task from sync pipeline"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Progressive indicator strip line */}
                  <div className="mt-3.5 flex items-center space-x-3 select-none">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/40">
                      <div
                        className={`h-full rounded-full transition-all duration-350 ${barColor}`}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] font-bold text-slate-400 w-8.5 text-right">
                      {Math.floor(item.progress)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
