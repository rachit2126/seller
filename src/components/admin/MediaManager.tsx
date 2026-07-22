'use client';

import { useState, useRef, ChangeEvent, DragEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, Image as ImageIcon, Video, Folder, Grid, List, Search, Trash2,
  Copy, Download, Star, Check, Edit3, Crop, RotateCw, FlipHorizontal, FlipVertical,
  Sliders, Eye, Maximize2, X, Plus, Play, Pause, Volume2, VolumeX, RefreshCw,
  Zap, AlertCircle, FileText, CheckCircle2, ChevronLeft, ChevronRight, Layers, Sparkles
} from 'lucide-react';
import { MediaImageObject, MediaVideoObject } from '@/utils/db';
import { useToastStore } from '@/store/toastStore';

interface UploadQueueItem {
  id: string;
  name: string;
  size: number;
  type: 'image' | 'video';
  format: string;
  progress: number;
  status: 'uploading' | 'completed' | 'failed';
  previewUrl: string;
  folder: string;
}

interface MediaManagerProps {
  images: MediaImageObject[];
  videos: MediaVideoObject[];
  onUpdateImages: (images: MediaImageObject[]) => void;
  onUpdateVideos: (videos: MediaVideoObject[]) => void;
}

const SUPPORTED_IMAGE_FORMATS = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif', 'svg'];
const SUPPORTED_VIDEO_FORMATS = ['mp4', 'webm', 'mov', 'avi', 'mkv'];

const DEFAULT_FOLDERS = [
  'All Media',
  'Hero Images',
  'Product Images',
  'Weapon Images',
  'Vehicle Images',
  'Videos',
  'Thumbnails',
  'Gallery'
];

export default function MediaManager({
  images,
  videos,
  onUpdateImages,
  onUpdateVideos
}: MediaManagerProps) {
  const addToast = useToastStore((state) => state.addToast);

  // Gallery UI states
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFolder, setSelectedFolder] = useState<string>('All Media');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState(false);

  // Upload Queue state
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  // Lightbox state
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);
  const [lightboxZoom, setLightboxZoom] = useState<number>(1);

  // Image Editor Modal state
  const [editingImage, setEditingImage] = useState<MediaImageObject | null>(null);
  const [editorState, setEditorState] = useState({
    rotation: 0,
    flipH: false,
    flipV: false,
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
    compressionQuality: 85,
    cropRatio: 'free' // '16:9' | '4:3' | '1:1' | 'free'
  });

  // Metadata Edit Modal state
  const [editingMetaItem, setEditingMetaItem] = useState<MediaImageObject | MediaVideoObject | null>(null);

  // Combine media into unified list for management
  const allMediaItems = [
    ...images.map((img, idx) => ({ ...img, mediaType: 'image' as const, sortOrder: img.order ?? idx })),
    ...videos.map((vid, idx) => ({ ...vid, mediaType: 'video' as const, sortOrder: vid.order ?? (images.length + idx) }))
  ].sort((a, b) => a.sortOrder - b.sortOrder);

  // Filtered media by folder and search
  const filteredMedia = allMediaItems.filter((item) => {
    const matchesFolder =
      selectedFolder === 'All Media' ||
      (selectedFolder === 'Videos' && item.mediaType === 'video') ||
      (item.folder && item.folder.toLowerCase() === selectedFolder.toLowerCase());

    const titleOrAlt = ('alt' in item ? item.alt : '') || ('title' in item ? item.title : '') || item.url;
    const matchesSearch = !searchQuery || titleOrAlt.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFolder && matchesSearch;
  });

  // Counters
  const totalImageCount = images.length;
  const totalVideoCount = videos.length;
  const totalSize = allMediaItems.reduce((acc, curr) => acc + (curr.size || 500000), 0);

  // --- UPLOAD HANDLERS ---
  const handleFilesAdded = (files: FileList | File[]) => {
    const fileArray = Array.from(files);

    const newQueueItems: UploadQueueItem[] = fileArray.map((file) => {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const isVid = SUPPORTED_VIDEO_FORMATS.includes(ext);
      const isImg = SUPPORTED_IMAGE_FORMATS.includes(ext);

      return {
        id: `up-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: file.name,
        size: file.size,
        type: isVid ? 'video' : 'image',
        format: ext || (isVid ? 'mp4' : 'png'),
        progress: 0,
        status: 'uploading',
        previewUrl: URL.createObjectURL(file),
        folder: selectedFolder === 'All Media' ? (isVid ? 'Videos' : 'Product Images') : selectedFolder
      };
    });

    setUploadQueue((prev) => [...prev, ...newQueueItems]);

    // Simulate progressive bulk upload & optimization
    newQueueItems.forEach((queueItem) => {
      let currentProgress = 0;
      const interval = setInterval(() => {
        currentProgress += Math.floor(Math.random() * 25) + 15;
        if (currentProgress >= 100) {
          currentProgress = 100;
          clearInterval(interval);

          // Update upload queue status
          setUploadQueue((prev) =>
            prev.map((item) => (item.id === queueItem.id ? { ...item, progress: 100, status: 'completed' } : item))
          );

          // Add to state
          if (queueItem.type === 'image') {
            const newImg: MediaImageObject = {
              id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
              url: queueItem.previewUrl,
              thumbnail: queueItem.previewUrl,
              alt: queueItem.name.replace(/\.[^/.]+$/, ''),
              title: queueItem.name,
              isPrimary: images.length === 0,
              order: images.length + 1,
              width: 1920,
              height: 1080,
              folder: queueItem.folder,
              size: queueItem.size,
              createdAt: new Date().toISOString()
            };
            onUpdateImages([...images, newImg]);
          } else {
            const newVid: MediaVideoObject = {
              id: `vid-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
              url: queueItem.previewUrl,
              poster: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600',
              thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=300',
              duration: '00:30',
              title: queueItem.name,
              folder: queueItem.folder,
              size: queueItem.size,
              createdAt: new Date().toISOString()
            };
            onUpdateVideos([...videos, newVid]);
          }

          addToast(`Uploaded & optimized ${queueItem.name}`, 'success');
        } else {
          setUploadQueue((prev) =>
            prev.map((item) => (item.id === queueItem.id ? { ...item, progress: currentProgress } : item))
          );
        }
      }, 300);
    });
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesAdded(e.dataTransfer.files);
    }
  };

  // --- ACTIONS ---
  const handleSetPrimary = (imgId: string) => {
    const updated = images.map((img) => ({
      ...img,
      isPrimary: img.id === imgId
    }));
    onUpdateImages(updated);
    addToast('Primary image updated!', 'success');
  };

  const handleDeleteImage = (imgId: string) => {
    onUpdateImages(images.filter((img) => img.id !== imgId));
    addToast('Image removed', 'info');
  };

  const handleDeleteVideo = (vidId: string) => {
    onUpdateVideos(videos.filter((vid) => vid.id !== vidId));
    addToast('Video removed', 'info');
  };

  const handleDuplicateImage = (img: MediaImageObject) => {
    const copy: MediaImageObject = {
      ...img,
      id: `img-copy-${Date.now()}`,
      title: `${img.title || 'Image'} (Copy)`,
      isPrimary: false
    };
    onUpdateImages([...images, copy]);
    addToast('Image duplicated', 'success');
  };

  const handleSaveEditor = () => {
    if (!editingImage) return;
    // Apply edits simulated back into images array
    const updated = images.map((img) =>
      img.id === editingImage.id
        ? {
            ...img,
            title: editingImage.title,
            alt: editingImage.alt,
            caption: editingImage.caption
          }
        : img
    );
    onUpdateImages(updated);
    setEditingImage(null);
    addToast('Image edits & adjustments saved!', 'success');
  };

  return (
    <div className="space-y-6 text-white font-sans">
      {/* --- TOP BAR: COUNTERS & ACTION BUTTONS --- */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-3xl glass-panel-elevated border border-white/10 bg-bg-surface/80 backdrop-blur-2xl">
        <div>
          <span className="text-[10px] font-mono text-purple-neon font-bold uppercase tracking-widest flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Media Management System
          </span>
          <h2 className="text-2xl font-bold font-display text-white mt-1">
            Product Assets & Gallery Center
          </h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Upload unlimited images and videos with WebP/AVIF auto-compression, image editing, and drag reordering.
          </p>
        </div>

        {/* Counter Badges */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-center">
            <span className="text-[10px] text-text-muted font-mono uppercase block">Images</span>
            <span className="text-sm font-bold text-purple-neon font-numeric">{totalImageCount}</span>
          </div>
          <div className="px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-center">
            <span className="text-[10px] text-text-muted font-mono uppercase block">Videos</span>
            <span className="text-sm font-bold text-blue-glow font-numeric">{totalVideoCount}</span>
          </div>
          <div className="px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-center">
            <span className="text-[10px] text-text-muted font-mono uppercase block">Total Size</span>
            <span className="text-sm font-bold text-gold-accent font-numeric">
              {(totalSize / (1024 * 1024)).toFixed(1)} MB
            </span>
          </div>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-neon to-purple-deep hover:from-purple-deep hover:to-purple-neon border border-purple-neon/50 text-xs font-bold text-white shadow-lg shadow-purple-neon/20 transition-all flex items-center gap-2"
          >
            <Upload className="w-4 h-4" /> Upload Files
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => e.target.files && handleFilesAdded(e.target.files)}
          />
        </div>
      </div>

      {/* --- DRAG & DROP UPLOAD ZONE --- */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative p-8 rounded-3xl border-2 border-dashed transition-all duration-300 text-center flex flex-col items-center justify-center gap-3 cursor-pointer ${
          isDragOver
            ? 'border-purple-neon bg-purple-neon/10 scale-[1.01]'
            : 'border-white/15 bg-white/[0.01] hover:border-purple-neon/40 hover:bg-white/[0.02]'
        }`}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="w-16 h-16 rounded-2xl bg-purple-neon/10 border border-purple-neon/30 flex items-center justify-center text-purple-neon shadow-lg shadow-purple-neon/10">
          <Upload className="w-8 h-8 animate-bounce" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white font-display">
            Drag & Drop Unlimited Images or Videos Here
          </h3>
          <p className="text-xs text-text-secondary mt-1 max-w-md mx-auto">
            Supports JPG, PNG, WebP, AVIF, GIF, SVG, MP4, WebM, MOV, AVI, MKV. Folder & bulk drop ready.
          </p>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-text-muted font-mono">
            Auto-WebP Compression
          </span>
          <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-text-muted font-mono">
            Multi-File Upload
          </span>
          <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-text-muted font-mono">
            360° View Ready
          </span>
        </div>
      </div>

      {/* --- LIVE UPLOADING QUEUE --- */}
      {uploadQueue.length > 0 && (
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-text-muted font-bold">
            <span>Upload Queue ({uploadQueue.length})</span>
            <button
              onClick={() => setUploadQueue([])}
              className="text-text-muted hover:text-white"
            >
              Clear Queue
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-48 overflow-y-auto">
            {uploadQueue.map((item) => (
              <div key={item.id} className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center gap-3">
                <img src={item.previewUrl} alt="" className="w-10 h-10 rounded-lg object-cover border border-white/10" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-xs font-bold text-white">
                    <span className="truncate">{item.name}</span>
                    <span className="font-mono text-purple-neon">{item.progress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-1.5">
                    <div className="h-full bg-gradient-to-r from-purple-neon to-blue-glow transition-all duration-200" style={{ width: `${item.progress}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- FOLDER NAVIGATION & SEARCH FILTER BAR --- */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/10">
        {/* Folder pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          {DEFAULT_FOLDERS.map((folder) => (
            <button
              key={folder}
              onClick={() => setSelectedFolder(folder)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                selectedFolder === folder
                  ? 'bg-purple-neon text-white shadow-md shadow-purple-neon/30'
                  : 'bg-white/5 text-text-secondary border border-white/10 hover:text-white'
              }`}
            >
              <Folder className="w-3.5 h-3.5" />
              {folder}
            </button>
          ))}
        </div>

        {/* Search & View toggles */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search media by title/alt..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-text-muted focus:outline-none focus:border-purple-neon"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-purple-neon text-white' : 'text-text-muted hover:text-white'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-purple-neon text-white' : 'text-text-muted hover:text-white'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* --- MEDIA GALLERY GRID / LIST --- */}
      {filteredMedia.length === 0 ? (
        <div className="py-20 text-center rounded-3xl glass-panel border border-white/10 space-y-3">
          <ImageIcon className="w-12 h-12 text-text-muted mx-auto" />
          <h4 className="text-base font-bold text-white">No Media Items Found</h4>
          <p className="text-xs text-text-secondary">Drag and drop images/videos above to populate this collection.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredMedia.map((item, index) => {
            const isVid = item.mediaType === 'video';
            const isPrimary = 'isPrimary' in item && item.isPrimary;

            return (
              <div
                key={item.id}
                className={`relative group rounded-2xl overflow-hidden glass-panel border transition-all duration-300 hover:scale-[1.02] ${
                  isPrimary ? 'border-gold-accent ring-2 ring-gold-accent/40 shadow-lg shadow-gold-accent/20' : 'border-white/10 hover:border-purple-neon/50'
                }`}
              >
                {/* Media Image / Video Poster */}
                <div className="relative aspect-square bg-black/60 overflow-hidden cursor-pointer" onClick={() => setActiveLightboxIndex(index)}>
                  <img src={item.url} alt={('alt' in item ? item.alt : '') || ''} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {isVid && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <div className="w-10 h-10 rounded-full bg-purple-neon/80 backdrop-blur-md flex items-center justify-center text-white">
                        <Play className="w-4 h-4 fill-white ml-0.5" />
                      </div>
                    </div>
                  )}

                  {/* Primary Badge */}
                  {isPrimary && (
                    <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full bg-gold-accent text-black font-bold text-[9px] uppercase tracking-wider flex items-center gap-1">
                      <Star className="w-2.5 h-2.5 fill-black" /> Primary
                    </span>
                  )}
                </div>

                {/* OVERLAY ACTION CONTROLS ON HOVER */}
                <div className="p-3 bg-bg-surface/90 flex items-center justify-between text-xs border-t border-white/5">
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-white truncate block">
                      {('title' in item && item.title) || ('alt' in item && item.alt) || 'Media Asset'}
                    </span>
                    <span className="text-[10px] text-text-muted font-mono uppercase">
                      {isVid ? 'Video' : 'Image'} · {('size' in item && item.size) ? (item.size / 1024).toFixed(0) + 'KB' : 'Optimized'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
                    {!isVid && (
                      <button
                        onClick={() => handleSetPrimary(item.id)}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          isPrimary ? 'bg-gold-accent/20 border-gold-accent text-gold-accent' : 'bg-white/5 border-white/10 text-text-muted hover:text-gold-accent'
                        }`}
                        title="Set as Primary Image"
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {!isVid && (
                      <button
                        onClick={() => setEditingImage(item as MediaImageObject)}
                        className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-text-muted hover:text-purple-neon transition-colors"
                        title="Edit & Crop Image"
                      >
                        <Crop className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={() => (isVid ? handleDeleteVideo(item.id) : handleDeleteImage(item.id))}
                      className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-text-muted hover:text-rose-400 transition-colors"
                      title="Delete Asset"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW TABLE */
        <div className="rounded-2xl glass-panel border border-white/10 overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] text-text-muted font-mono uppercase">
                <th className="p-3">Asset</th>
                <th className="p-3">Title / Alt</th>
                <th className="p-3">Folder</th>
                <th className="p-3">Type</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredMedia.map((item, idx) => (
                <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-3">
                    <img src={item.url} alt="" className="w-12 h-10 object-cover rounded-lg border border-white/10" />
                  </td>
                  <td className="p-3 font-bold text-white">
                    {('title' in item && item.title) || ('alt' in item && item.alt) || item.url.slice(-20)}
                  </td>
                  <td className="p-3 text-text-secondary font-mono">{item.folder || 'Default'}</td>
                  <td className="p-3 uppercase font-mono text-purple-neon font-bold">{item.mediaType}</td>
                  <td className="p-3 font-mono">
                    {'isPrimary' in item && item.isPrimary ? (
                      <span className="text-gold-accent font-bold">Primary</span>
                    ) : (
                      <span className="text-emerald-400">Ready</span>
                    )}
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {item.mediaType === 'image' && (
                        <button onClick={() => handleSetPrimary(item.id)} className="p-1.5 text-gold-accent hover:underline">
                          Primary
                        </button>
                      )}
                      <button onClick={() => (item.mediaType === 'video' ? handleDeleteVideo(item.id) : handleDeleteImage(item.id))} className="p-1.5 text-rose-400 hover:underline">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- IMAGE EDITOR MODAL --- */}
      {editingImage && (
        <AnimatePresence>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditingImage(null)} className="fixed inset-0 bg-black/80 backdrop-blur-xl" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-4xl glass-panel-elevated rounded-3xl p-6 border border-white/10 shadow-2xl z-10 bg-bg-surface/95 my-8">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <h3 className="text-lg font-bold text-white font-display flex items-center gap-2">
                  <Crop className="w-5 h-5 text-purple-neon" /> Professional Image Editor
                </h3>
                <button onClick={() => setEditingImage(null)} className="p-2 text-text-muted hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-6">
                {/* PREVIEW CANVAS */}
                <div className="md:col-span-2 aspect-video bg-black/60 rounded-2xl border border-white/10 overflow-hidden flex items-center justify-center relative">
                  <img
                    src={editingImage.url}
                    alt=""
                    style={{
                      transform: `rotate(${editorState.rotation}deg) scaleX(${editorState.flipH ? -1 : 1}) scaleY(${editorState.flipV ? -1 : 1})`,
                      filter: `brightness(${editorState.brightness}%) contrast(${editorState.contrast}%) saturate(${editorState.saturation}%) blur(${editorState.blur}px)`
                    }}
                    className="max-h-full max-w-full object-contain transition-all duration-200"
                  />
                </div>

                {/* EDIT CONTROLS */}
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="text-text-muted font-mono block mb-1">Rotation & Flip</label>
                    <div className="flex gap-2">
                      <button onClick={() => setEditorState((prev) => ({ ...prev, rotation: (prev.rotation + 90) % 360 }))} className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white flex items-center gap-1">
                        <RotateCw className="w-4 h-4" /> 90°
                      </button>
                      <button onClick={() => setEditorState((prev) => ({ ...prev, flipH: !prev.flipH }))} className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white flex items-center gap-1">
                        <FlipHorizontal className="w-4 h-4" /> Flip H
                      </button>
                      <button onClick={() => setEditorState((prev) => ({ ...prev, flipV: !prev.flipV }))} className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white flex items-center gap-1">
                        <FlipVertical className="w-4 h-4" /> Flip V
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-text-muted font-mono block mb-1">Brightness ({editorState.brightness}%)</label>
                    <input type="range" min="50" max="150" value={editorState.brightness} onChange={(e) => setEditorState({ ...editorState, brightness: parseInt(e.target.value) })} className="w-full accent-purple-neon" />
                  </div>

                  <div>
                    <label className="text-text-muted font-mono block mb-1">Contrast ({editorState.contrast}%)</label>
                    <input type="range" min="50" max="150" value={editorState.contrast} onChange={(e) => setEditorState({ ...editorState, contrast: parseInt(e.target.value) })} className="w-full accent-purple-neon" />
                  </div>

                  <div>
                    <label className="text-text-muted font-mono block mb-1">WebP Compression ({editorState.compressionQuality}%)</label>
                    <input type="range" min="30" max="100" value={editorState.compressionQuality} onChange={(e) => setEditorState({ ...editorState, compressionQuality: parseInt(e.target.value) })} className="w-full accent-purple-neon" />
                  </div>

                  <div>
                    <label className="text-text-muted font-mono block mb-1">Alt Text (SEO)</label>
                    <input type="text" value={editingImage.alt || ''} onChange={(e) => setEditingImage({ ...editingImage, alt: e.target.value })} className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-white" />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
                <button onClick={() => setEditingImage(null)} className="px-5 py-2.5 rounded-xl bg-white/5 text-xs text-text-muted font-bold">Cancel</button>
                <button onClick={handleSaveEditor} className="px-6 py-2.5 rounded-xl bg-gradient-primary text-xs text-white font-bold">Save Changes</button>
              </div>
            </motion.div>
          </div>
        </AnimatePresence>
      )}

      {/* --- FULLSCREEN LIGHTBOX MODAL --- */}
      {activeLightboxIndex !== null && filteredMedia[activeLightboxIndex] && (
        <AnimatePresence>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl">
            <button onClick={() => setActiveLightboxIndex(null)} className="absolute top-6 right-6 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 z-20">
              <X className="w-6 h-6" />
            </button>

            <button
              onClick={() => setActiveLightboxIndex((prev) => (prev! === 0 ? filteredMedia.length - 1 : prev! - 1))}
              className="absolute left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 z-20"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <button
              onClick={() => setActiveLightboxIndex((prev) => (prev! === filteredMedia.length - 1 ? 0 : prev! + 1))}
              className="absolute right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 z-20"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            <div className="max-w-5xl max-h-[85vh] flex items-center justify-center">
              {filteredMedia[activeLightboxIndex].mediaType === 'video' ? (
                <video src={filteredMedia[activeLightboxIndex].url} controls autoPlay className="max-h-[80vh] rounded-2xl shadow-2xl" />
              ) : (
                <img src={filteredMedia[activeLightboxIndex].url} alt="" className="max-h-[80vh] object-contain rounded-2xl shadow-2xl" />
              )}
            </div>
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}
