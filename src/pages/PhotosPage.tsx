import React from 'react';
import { Image, Grid, List, Search, ArrowUpDown, ChevronDown, Download, Upload, Check, Trash2, Heart, Plus, AlertCircle, FilePlus } from 'lucide-react';
import { MediaItem } from '../types';
import { formatBytes } from '../services/mediaStore';

interface PhotosPageProps {
  photos: MediaItem[];
  selectedIds: string[];
  onToggleSelection: (id: string) => void;
  onSelectAll: (ids: string[]) => void;
  onClearSelection: () => void;
  onImportToPC: (items: MediaItem[]) => void;
  onExportToiPhone: (files: FileList | MediaItem[]) => void;
}

type SizeLayout = 'compact' | 'standard' | 'list';
type SortKey = 'date-desc' | 'date-asc' | 'size-desc' | 'size-asc' | 'name';

export default function PhotosPage({
  photos,
  selectedIds,
  onToggleSelection,
  onSelectAll,
  onClearSelection,
  onImportToPC,
  onExportToiPhone
}: PhotosPageProps) {
  const [activeCategory, setActiveCategory] = React.useState<string>('all');
  const [layout, setLayout] = React.useState<SizeLayout>('standard');
  const [sort, setSort] = React.useState<SortKey>('date-desc');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [isDragging, setIsDragging] = React.useState<boolean>(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Filter & sort
  const filteredPhotos = React.useMemo(() => {
    return photos
      .filter((photo) => {
        // category match
        if (activeCategory !== 'all') {
          if (activeCategory === 'favorites') {
            return photo.category === 'favorites';
          }
          if (photo.category !== activeCategory) return false;
        }
        // search query
        return photo.name.toLowerCase().includes(searchQuery.toLowerCase());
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
  }, [photos, activeCategory, sort, searchQuery]);

  // Drag and Drop implementation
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
    onSelectAll(filteredPhotos.map(p => p.id));
  };

  return (
    <div
      className="relative flex flex-1 flex-col overflow-hidden bg-transparent select-none animate-fadeIn"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      id="photos-page-view"
    >
      {/* File dragging visual shade overlay */}
      {isDragging && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-blue-950/90 border-2 border-dashed border-blue-500 backdrop-blur-sm transition-all duration-300">
          <FilePlus className="h-16 w-16 text-blue-400 animate-bounce" />
          <h2 className="mt-4 text-lg font-bold text-white">Drag to Export to iPhone</h2>
          <p className="mt-1.5 text-xs text-blue-300/80 max-w-xs text-center leading-relaxed">
            Release your files here. They will be registered in the sync pipeline and fast-copied straight to your connected device DCIM folder structure.
          </p>
        </div>
      )}

      {/* Control Utility Toolbar */}
      <div className="flex flex-col border-b border-white/5 glass px-6 py-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Image className="h-5 w-5 text-blue-400" />
            <h1 className="font-sans text-lg font-bold text-white">Device Photos Gallery</h1>
            <span className="rounded-full bg-blue-500/15 px-3 py-0.5 font-mono text-xs font-semibold text-blue-400 border border-blue-500/20">
              {filteredPhotos.length} Items found
            </span>
          </div>

          <div className="flex items-center space-x-2">
            {/* Native Browse action trigger */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-1.5 text-xs font-semibold shadow-[0_4px_12px_rgba(37,99,235,0.3)] transition active:scale-95 cursor-pointer"
              title="Select real photos from local host to simulate writing them to iPhone"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Export PC to iPhone</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              multiple
              accept="image/*"
              className="hidden"
            />
          </div>
        </div>

        {/* Filters and Search toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {/* Quick Category tabs */}
          <div className="flex space-x-1 overflow-x-auto pb-1 select-none">
            {[
              { id: 'all', label: 'All Photos' },
              { id: 'camera', label: 'Camera Roll' },
              { id: 'whatsapp', label: 'WhatsApp' },
              { id: 'screenshots', label: 'Screenshots' },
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

          {/* Sorters, View Layout toggles, Search filter */}
          <div className="flex items-center space-x-3">
            {/* Search inputs */}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search photo name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-44 rounded-lg bg-black/20 px-2.5 py-1.5 pl-8 font-sans text-xs text-slate-200 border border-white/5 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            {/* Sort modifier */}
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

            {/* Layout selectors with compact and standard grids */}
            <div className="flex bg-black/20 border border-white/5 rounded-lg p-0.5">
              <button
                onClick={() => setLayout('standard')}
                className={`p-1 rounded transition ${layout === 'standard' ? 'bg-white/10 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
                title="Comfort Grid Layout"
              >
                <Grid className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setLayout('compact')}
                className={`p-1 rounded transition ${layout === 'compact' ? 'bg-white/10 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
                title="Compact Grid Layout"
              >
                <div className="flex gap-0.5">
                  <span className="w-1.5 h-3 bg-current rounded-sm" />
                  <span className="w-1.5 h-3 bg-current rounded-sm" />
                  <span className="w-1.5 h-3 bg-current rounded-sm" />
                </div>
              </button>
              <button
                onClick={() => setLayout('list')}
                className={`p-1 rounded transition ${layout === 'list' ? 'bg-white/10 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
                title="Details List Layout"
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid Scroll Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6" id="photos-grid-scroll">
        {filteredPhotos.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-center">
            <AlertCircle className="h-10 w-10 text-slate-700 animate-pulse" />
            <p className="mt-3 text-sm text-slate-500">No matching photos found in this category.</p>
          </div>
        ) : layout === 'list' ? (
          /* List Details View */
          <div className="overflow-hidden rounded-2xl border border-white/5 glass">
            <table className="w-full text-left text-xs font-sans text-slate-400 border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/5 font-semibold text-slate-200">
                  <th className="py-3 px-4 w-12 text-center">
                    <input
                      type="checkbox"
                      checked={filteredPhotos.length > 0 && filteredPhotos.every(p => selectedIds.includes(p.id))}
                      onChange={(e) => {
                        if (e.target.checked) handleSelectPageItems();
                        else onClearSelection();
                      }}
                      className="cursor-pointer"
                    />
                  </th>
                  <th className="py-3 px-4">Thumbnail</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Resolution</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4">Format</th>
                  <th className="py-3 px-4">Created Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredPhotos.map((photo) => {
                  const isChecked = selectedIds.includes(photo.id);
                  return (
                    <tr
                      key={photo.id}
                      onClick={() => onToggleSelection(photo.id)}
                      className={`hover:bg-white/5 cursor-pointer transition ${isChecked ? 'bg-blue-500/10' : ''}`}
                    >
                      <td className="py-2.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleSelection(photo.id)}
                          className="cursor-pointer"
                        />
                      </td>
                      <td className="py-1.5 px-4">
                        <img
                          src={photo.url}
                          alt={photo.name}
                          referrerPolicy="no-referrer"
                          className="h-10 w-14 rounded object-cover border border-white/10 bg-slate-900"
                        />
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-250 truncate max-w-xs">{photo.name}</td>
                      <td className="py-2.5 px-4 font-mono text-xxs text-slate-500">{photo.width} × {photo.height}</td>
                      <td className="py-2.5 px-4 font-mono text-slate-300">{formatBytes(photo.size, 1)}</td>
                      <td className="py-2.5 px-2">
                        <span className="rounded bg-black/40 border border-white/5 px-1.5 py-0.5 text-xxs font-mono text-slate-400">
                          {photo.format}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-mono text-xxs text-slate-500">
                        {new Date(photo.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Grid View Standard / Compact modes */
          <div className={`grid gap-4 ${layout === 'compact' ? 'grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'}`}>
            {filteredPhotos.map((photo) => {
              const isChecked = selectedIds.includes(photo.id);
              return (
                <div
                  key={photo.id}
                  onClick={() => onToggleSelection(photo.id)}
                  className={`group relative flex flex-col items-stretch overflow-hidden rounded-xl glass-light border cursor-pointer aspect-square transition duration-250 hover:shadow-lg ${
                    isChecked
                      ? 'border-blue-500 ring-1 ring-blue-500/50'
                      : 'border-white/5 hover:border-white/15'
                  }`}
                  id={`photo-card-${photo.id}`}
                >
                  {/* Photo Visual thumbnail container */}
                  <div className="relative flex-1 bg-slate-950 flex items-center justify-center overflow-hidden">
                    <img
                      src={photo.url}
                      alt={photo.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />

                    {/* Checkbox badge visual */}
                    <div className="absolute left-2.5 top-2.5 z-10">
                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-full border transition backdrop-blur-sm ${
                          isChecked
                            ? 'bg-blue-500 border-blue-400 text-white shadow-[0_0_8px_rgba(59,130,246,0.6)]'
                            : 'bg-black/30 border-white/50 text-transparent opacity-0 group-hover:opacity-100 hover:scale-105'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </div>
                    </div>

                    {/* Info shadow slide up in Standard mode */}
                    {layout === 'standard' && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-2 pt-6 transform translate-y-2 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 transition duration-200 flex flex-col justify-end">
                        <span className="font-mono text-[10px] text-slate-300 truncate">{photo.format}</span>
                        <span className="font-mono text-[9px] text-slate-500">{formatBytes(photo.size, 0)}</span>
                      </div>
                    )}
                  </div>

                  {/* Name and size footer row - Standard layout only */}
                  {layout === 'standard' && (
                    <div className="p-2 border-t border-white/5 bg-black/40 backdrop-blur-md flex flex-col space-y-0.5 select-none">
                      <p className="font-sans text-[11px] font-semibold text-slate-200 truncate" title={photo.name}>
                        {photo.name}
                      </p>
                      <p className="font-mono text-[9px] text-slate-500">
                        {new Date(photo.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Selection Footer Menu */}
      {selectedIds.length > 0 && (
        <div
          className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center space-x-6 rounded-full glass-dark bg-black/70 backdrop-blur-lg shadow-2xl border border-white/10 py-3 px-6 animate-fadeIn"
          id="photos-selection-bar"
        >
          <div className="text-xs">
            <span className="font-sans font-bold text-blue-400">{selectedIds.length}</span>
            <span className="text-slate-300 font-medium ml-1">Photos Selected</span>
            <span className="text-slate-500 block sm:inline font-mono text-xxs sm:ml-2">
              (~{formatBytes(photos.filter(p => selectedIds.includes(p.id)).reduce((acc, p) => acc + p.size, 0), 1)})
            </span>
          </div>

          <div className="h-5 w-px bg-white/10" />

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                const selectedPhotos = photos.filter(p => selectedIds.includes(p.id));
                onImportToPC(selectedPhotos);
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
              Deselect All
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
