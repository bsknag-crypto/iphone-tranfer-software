import React from 'react';
import { Video, Grid, List, Search, ArrowUpDown, Download, Upload, Check, Play, FileVideo, AlertCircle } from 'lucide-react';
import { MediaItem } from '../types';
import { formatBytes } from '../services/mediaStore';

interface VideosPageProps {
  videos: MediaItem[];
  selectedIds: string[];
  onToggleSelection: (id: string) => void;
  onSelectAll: (ids: string[]) => void;
  onClearSelection: () => void;
  onImportToPC: (items: MediaItem[]) => void;
  onExportToiPhone: (files: FileList | MediaItem[]) => void;
}

type SizeLayout = 'compact' | 'standard' | 'list';
type SortKey = 'date-desc' | 'date-asc' | 'size-desc' | 'size-asc' | 'name';

export default function VideosPage({
  videos,
  selectedIds,
  onToggleSelection,
  onSelectAll,
  onClearSelection,
  onImportToPC,
  onExportToiPhone
}: VideosPageProps) {
  const [activeCategory, setActiveCategory] = React.useState<string>('all');
  const [layout, setLayout] = React.useState<SizeLayout>('standard');
  const [sort, setSort] = React.useState<SortKey>('date-desc');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [isDragging, setIsDragging] = React.useState<boolean>(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Filter & sort
  const filteredVideos = React.useMemo(() => {
    return videos
      .filter((video) => {
        // category match
        if (activeCategory !== 'all') {
          if (activeCategory === 'favorites') {
            return video.category === 'favorites';
          }
          if (video.category !== activeCategory) return false;
        }
        // search query
        return video.name.toLowerCase().includes(searchQuery.toLowerCase());
      })
      .sort((a, b) => {
        if (sort === 'date-desc') {
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        }
        if (sort === 'date-asc') {
          return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        }
        if (sort === 'size-desc') {
          return b.size - a.size;
        }
        if (sort === 'size-asc') {
          return a.size - b.size;
        }
        return a.name.localeCompare(b.name);
      });
  }, [videos, activeCategory, sort, searchQuery]);

  // Drag and drop implementation
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onExportToiPhone(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onExportToiPhone(e.target.files);
    }
  };

  const handleSelectPageItems = () => {
    onSelectAll(filteredVideos.map(v => v.id));
  };

  return (
    <div
      className="relative flex flex-1 flex-col overflow-hidden bg-transparent select-none animate-fadeIn"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      id="videos-page-view"
    >
      {/* File dragging shade visual layer */}
      {isDragging && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-blue-950/95 border-2 border-dashed border-blue-500 backdrop-blur-sm transition-all duration-300">
          <FileVideo className="h-16 w-16 text-blue-400 animate-bounce" />
          <h2 className="mt-4 text-lg font-bold text-white">Drag to Export Videos to iPhone</h2>
          <p className="mt-1.5 text-xs text-blue-300/85 max-w-xs text-center leading-relaxed">
            Drop MP4, MOV, or M4V files here to register them in your transfer workflow, converting and exporting securely over USB.
          </p>
        </div>
      )}

      {/* Control Utility Toolbar */}
      <div className="flex flex-col border-b border-white/5 glass px-6 py-4 space-y-3.5 animate-fadeIn">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Video className="h-5 w-5 text-blue-400" />
            <h1 className="font-sans text-lg font-bold text-white">Device Videos Gallery</h1>
            <span className="rounded-full bg-blue-500/15 px-3 py-0.5 font-mono text-xs font-semibold text-blue-400 border border-blue-500/20">
              {filteredVideos.length} Videos found
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-1.5 text-xs font-semibold shadow-[0_4px_12px_rgba(37,99,235,0.3)] transition active:scale-95 cursor-pointer"
              title="Select real video files from PC to write to iPhone camera list"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Export PC to iPhone</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              multiple
              accept="video/*"
              className="hidden"
            />
          </div>
        </div>

        {/* Filters and category controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {/* Quick Category tabs */}
          <div className="flex space-x-1 overflow-x-auto pb-1 select-none">
            {[
              { id: 'all', label: 'All Videos' },
              { id: 'camera', label: 'Camera Roll' },
              { id: 'whatsapp', label: 'WhatsApp' },
              { id: 'favorites', label: 'Favorites' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                  activeCategory === cat.id
                    ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30 font-bold'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Sortings and Layout switches */}
          <div className="flex items-center space-x-3">
            {/* Search inputs */}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search video name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-44 rounded-lg bg-black/20 px-2.5 py-1.5 pl-8 font-sans text-xs text-slate-200 border border-white/5 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            {/* Sort options */}
            <div className="flex items-center space-x-1.5 bg-black/20 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-slate-400">
              <ArrowUpDown className="h-3 w-3 text-blue-400" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="bg-transparent text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="date-desc" className="bg-[#12131a]">Newest Date</option>
                <option value="date-asc" className="bg-[#12131a]">Oldest Date</option>
                <option value="size-desc" className="bg-[#12131a]">Largest Size</option>
                <option value="size-asc" className="bg-[#12131a]">Smallest Size</option>
                <option value="name" className="bg-[#12131a]">Alphanumeric</option>
              </select>
            </div>

            {/* Grid Layout controls */}
            <div className="flex bg-black/20 border border-white/5 rounded-lg p-0.5 animate-fadeIn">
              <button
                onClick={() => setLayout('standard')}
                className={`p-1 rounded transition ${layout === 'standard' ? 'bg-white/10 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
                title="Comfort Grid"
              >
                <Grid className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setLayout('list')}
                className={`p-1 rounded transition ${layout === 'list' ? 'bg-white/10 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
                title="Detailed list"
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main layout contents */}
      <div className="flex-1 overflow-y-auto px-6 py-6" id="videos-grid-scroll">
        {filteredVideos.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-center">
            <AlertCircle className="h-10 w-10 text-slate-700 animate-pulse" />
            <p className="mt-3 text-sm text-slate-500">No matching videos discovered in folders.</p>
          </div>
        ) : layout === 'list' ? (
          /* Videos table lists */
          <div className="overflow-hidden rounded-2xl border border-white/5 glass">
            <table className="w-full text-left text-xs font-sans text-slate-400 border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/5 font-semibold text-slate-200">
                  <th className="py-3 px-4 w-12 text-center">
                    <input
                      type="checkbox"
                      checked={filteredVideos.length > 0 && filteredVideos.every(v => selectedIds.includes(v.id))}
                      onChange={(e) => {
                        if (e.target.checked) handleSelectPageItems();
                        else onClearSelection();
                      }}
                      className="cursor-pointer"
                    />
                  </th>
                  <th className="py-3 px-4">Thumbnail</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Resolution</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4">Format</th>
                  <th className="py-3 px-4">Creation Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredVideos.map((video) => {
                  const isChecked = selectedIds.includes(video.id);
                  return (
                    <tr
                      key={video.id}
                      onClick={() => onToggleSelection(video.id)}
                      className={`hover:bg-white/5 cursor-pointer transition ${isChecked ? 'bg-blue-500/10' : ''}`}
                    >
                      <td className="py-2.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleSelection(video.id)}
                          className="cursor-pointer"
                        />
                      </td>
                      <td className="py-1.5 px-4 relative">
                        <div className="relative h-10 w-16 overflow-hidden rounded-lg bg-slate-900 border border-white/10">
                          <img
                            src={video.url}
                            alt={video.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover opacity-80"
                          />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white">
                              <Play className="h-2 w-2 stroke-[3] ml-0.5" />
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-200 truncate max-w-xs">{video.name}</td>
                      <td className="py-2.5 px-4 font-mono font-bold text-blue-400">{video.duration || '0:00'}</td>
                      <td className="py-2.5 px-4 font-mono text-xxs text-slate-500">{video.width} × {video.height}</td>
                      <td className="py-2.5 px-4 font-mono text-slate-300">{formatBytes(video.size, 1)}</td>
                      <td className="py-2.5 px-2">
                        <span className="rounded bg-black/40 border border-white/5 px-1.5 py-0.5 text-xxs font-mono text-slate-400">
                          {video.format}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-mono text-xxs text-slate-500">
                        {new Date(video.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Grid View Layout */
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredVideos.map((video) => {
              const isChecked = selectedIds.includes(video.id);
              return (
                <div
                  key={video.id}
                  onClick={() => onToggleSelection(video.id)}
                  className={`group relative flex flex-col overflow-hidden rounded-2xl glass-light border cursor-pointer aspect-video transition duration-200 hover:shadow-lg ${
                    isChecked
                      ? 'border-blue-500 ring-1 ring-blue-500/50'
                      : 'border-white/5 hover:border-white/15'
                  }`}
                  id={`video-card-${video.id}`}
                >
                  <div className="relative flex-1 bg-slate-950 flex items-center justify-center overflow-hidden">
                    <img
                      src={video.url}
                      alt={video.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 opacity-70"
                    />

                    {/* Visual filter play buttons */}
                    <div className="absolute inset-0 flex items-center justify-center z-10">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm border border-white/10 group-hover:bg-blue-600 group-hover:scale-110 transition shadow-lg">
                        <Play className="h-4 w-4 ml-0.5 fill-current" />
                      </div>
                    </div>

                    {/* Micro checks */}
                    <div className="absolute left-3 top-3 z-20">
                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-full border transition backdrop-blur-sm ${
                          isChecked
                            ? 'bg-blue-500 border-blue-400 text-white shadow-[0_0_8px_rgba(59,130,246,0.6)]'
                            : 'bg-black/35 border-white/40 text-transparent opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </div>
                    </div>

                    {/* Time pill bottom right overlay */}
                    <div className="absolute bottom-2.5 right-2.5 z-20 rounded-lg bg-black/75 border border-white/5 px-2 py-0.5 font-mono text-[10px] font-bold text-blue-450 tracking-wider">
                      {video.duration || '0:00'}
                    </div>

                    {/* Details row overlays */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/30 to-transparent p-2.5 flex justify-between items-end opacity-0 group-hover:opacity-100 transition duration-200">
                      <span className="font-mono text-[10px] text-slate-300">{video.format}</span>
                    </div>
                  </div>

                  {/* Standard details footer block */}
                  <div className="p-2.5 border-t border-white/5 bg-black/40 backdrop-blur-md flex flex-col space-y-0.5 select-none">
                    <p className="font-sans text-xs font-semibold text-slate-200 truncate" title={video.name}>
                      {video.name}
                    </p>
                    <div className="flex items-center justify-between font-mono text-[9px] text-slate-500">
                      <span>{new Date(video.timestamp).toLocaleDateString()}</span>
                      <span className="text-slate-400">{formatBytes(video.size, 1)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Selector bar */}
      {selectedIds.length > 0 && (
        <div
          className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center space-x-6 rounded-full glass-dark bg-black/70 backdrop-blur-lg shadow-2xl border border-white/10 py-3 px-6 animate-fadeIn"
          id="videos-selection-bar"
        >
          <div className="text-xs">
            <span className="font-sans font-bold text-blue-400">{selectedIds.length}</span>
            <span className="text-slate-300 font-medium ml-1">Videos Selected</span>
            <span className="text-slate-500 block sm:inline font-mono text-xxs sm:ml-2">
              (~{formatBytes(videos.filter(v => selectedIds.includes(v.id)).reduce((acc, v) => acc + v.size, 0), 1)})
            </span>
          </div>

          <div className="h-5 w-px bg-white/10" />

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                const selectedVideos = videos.filter(v => selectedIds.includes(v.id));
                onImportToPC(selectedVideos);
                onClearSelection();
              }}
              className="flex items-center space-x-1.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-2 px-4.5 transition shadow-[0_4px_12px_rgba(37,99,235,0.3)] cursor-pointer active:scale-95"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Import to PC</span>
            </button>
            <button
              onClick={onClearSelection}
              className="rounded-full bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white text-xs py-2 px-4.5 border border-white/10 transition cursor-pointer active:scale-95"
            >
              Cancel Selection
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
