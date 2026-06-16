import { MediaItem } from '../types';

export const RAW_MOCK_MEDIA: MediaItem[] = [
  {
    id: 'ph-1',
    name: 'IMG_4829.JPG',
    url: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&auto=format&fit=crop&q=80',
    size: 2410000, // ~2.4 MB
    type: 'photo',
    format: 'JPG',
    timestamp: '2026-06-10T14:24:11Z',
    category: 'camera',
    width: 4032,
    height: 3024,
  },
  {
    id: 'ph-2',
    name: 'IMG_4830.HEIC',
    url: 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=600&auto=format&fit=crop&q=80',
    size: 1820000, // ~1.8 MB
    type: 'photo',
    format: 'HEIC',
    timestamp: '2026-06-11T09:12:00Z',
    category: 'camera',
    width: 4032,
    height: 3024,
  },
  {
    id: 'ph-3',
    name: 'IMG_4831.HEIC',
    url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&auto=format&fit=crop&q=80',
    size: 1950000,
    type: 'photo',
    format: 'HEIC',
    timestamp: '2026-06-11T16:34:21Z',
    category: 'favorites',
    width: 4032,
    height: 3024,
  },
  {
    id: 'ph-4',
    name: 'IMG_4832.PNG',
    url: 'https://images.unsplash.com/photo-1513829096999-497860229414?w=600&auto=format&fit=crop&q=80',
    size: 4700000, // ~4.7 MB Screen
    type: 'photo',
    format: 'PNG',
    timestamp: '2026-06-12T22:15:02Z',
    category: 'screenshots',
    width: 1290,
    height: 2796,
  },
  {
    id: 'ph-5',
    name: 'IMG_4833.JPG',
    url: 'https://images.unsplash.com/photo-1472214222541-d510753a8707?w=600&auto=format&fit=crop&q=80',
    size: 3200000,
    type: 'photo',
    format: 'JPG',
    timestamp: '2026-06-13T10:05:12Z',
    category: 'camera',
    width: 4032,
    height: 3024,
  },
  {
    id: 'ph-6',
    name: 'WA_000291.JPG',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',
    size: 670000, // ~670 KB Whatsapp
    type: 'photo',
    format: 'JPG',
    timestamp: '2026-06-14T11:45:30Z',
    category: 'whatsapp',
    width: 1200,
    height: 900,
  },
  {
    id: 'ph-7',
    name: 'IMG_4834.HEIC',
    url: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=600&auto=format&fit=crop&q=80',
    size: 2110000,
    type: 'photo',
    format: 'HEIC',
    timestamp: '2026-06-14T15:30:00Z',
    category: 'favorites',
    width: 4032,
    height: 3024,
  },
  {
    id: 'ph-8',
    name: 'IMG_4835.PNG',
    url: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=600&auto=format&fit=crop&q=80',
    size: 5120000,
    type: 'photo',
    format: 'PNG',
    timestamp: '2026-06-15T01:22:45Z',
    category: 'screenshots',
    width: 2796,
    height: 1290,
  },
  {
    id: 'vd-1',
    name: 'VID_0023.MP4',
    url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=600&auto=format&fit=crop&q=80', // Beautiful forest path proxy
    size: 45700000, // ~45.7 MB video
    type: 'video',
    format: 'MP4',
    timestamp: '2026-06-12T15:02:10Z',
    duration: '0:22',
    category: 'camera',
    width: 1920,
    height: 1080,
  },
  {
    id: 'vd-2',
    name: 'VID_0024.MOV',
    url: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=600&auto=format&fit=crop&q=80', // Mountain sunset proxy
    size: 112400000, // ~112.4 MB high res ProRes
    type: 'video',
    format: 'MOV',
    timestamp: '2026-06-13T19:40:55Z',
    duration: '1:14',
    category: 'favorites',
    width: 3840,
    height: 2160,
  },
  {
    id: 'vd-3',
    name: 'WA_VID_01.MP4',
    url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600&auto=format&fit=crop&q=80', // Sunlight trees proxy
    size: 12800000, // 12.8 MB Whatsapp video
    type: 'video',
    format: 'MP4',
    timestamp: '2026-06-14T08:14:02Z',
    duration: '0:15',
    category: 'whatsapp',
    width: 1280,
    height: 720,
  },
  {
    id: 'vd-4',
    name: 'VID_0025.MP4',
    url: 'https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=600&auto=format&fit=crop&q=80', // Mist mountain proxy
    size: 78500000,
    type: 'video',
    format: 'MP4',
    timestamp: '2026-06-15T18:55:00Z',
    duration: '0:48',
    category: 'camera',
    width: 1920,
    height: 1080,
  }
];

export const formatBytes = (bytes: number, decimals = 2): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};
