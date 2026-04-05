/**
 * db.ts — IndexedDB via Dexie
 *
 * Stores:
 *   - media: vídeos/fotos como Blob (conquistas, análises)
 *   - thumbnails: thumbnails gerados dos vídeos
 *   - analysis: resultados de análise biomecânica
 *   - hormones: ciclos hormonais (backup do localStorage)
 */

import Dexie, { Table } from "dexie";

export interface MediaRecord {
  id?: number;
  type: "video" | "image";
  blob: Blob;
  filename: string;
  associatedId: string; // ID da conquista, vídeo, etc
  createdAt: number;
}

export interface ThumbnailRecord {
  id?: number;
  mediaId: number;
  blob: Blob;
  createdAt: number;
}

export interface AnalysisRecord {
  id?: number;
  videoId: string;
  videoTitle: string;
  score: number;
  metrics: {
    avgLeftElbow: number;
    avgRightElbow: number;
    symmetry: number;
    pauseDetected: boolean;
    pauseDurationMs: number;
    hipAngle: number;
    shoulderWidth: number;
    barPath: number[];
    velocityAngular: number;
    forceVector: number;
    tempo: number;
  };
  flags: string[];
  strengths: string[];
  suggestions: string[];
  summary: string;
  framesAnalyzed: number;
  createdAt: number;
}

export interface HormoneWeek {
  id?: number;
  weekNumber: number;
  cycleId: string;
  medications: HormoneMed[];
  totalMgPerWeek: number;
  createdAt: number;
}

export interface HormoneMed {
  name: string;
  concentration: number; // mg/ml or mg/tab
  dose: number; // ml or tab
  frequencyPerWeek: number;
  mgPerWeek: number;
  unit: "ml" | "tab";
}

class IronpressDB extends Dexie {
  media!: Table<MediaRecord>;
  thumbnails!: Table<ThumbnailRecord>;
  analysis!: Table<AnalysisRecord>;
  hormones!: Table<HormoneWeek>;

  constructor() {
    super("IronpressGoldDB");
    this.version(1).stores({
      media: "++id, type, associatedId, createdAt",
      thumbnails: "++id, mediaId, createdAt",
      analysis: "++id, videoId, score, createdAt",
      hormones: "++id, cycleId, weekNumber, createdAt",
    });
  }
}

export const db = new IronpressDB();

/**
 * Helper: gera thumbnail de vídeo (primeiro frame)
 */
export async function generateVideoThumbnail(
  videoBlob: Blob
): Promise<Blob | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    const url = URL.createObjectURL(videoBlob);

    video.onloadeddata = () => {
      video.currentTime = 0.1;
    };

    video.onseeked = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 320;
      canvas.height = 180;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        resolve(null);
        return;
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(url);
        resolve(blob);
      }, "image/jpeg", 0.7);
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };

    video.src = url;
  });
}

/**
 * Solicita persistência do storage
 */
export async function requestPersistence() {
  if (navigator.storage && navigator.storage.persist) {
    const granted = await navigator.storage.persist();
    console.log(
      `[Dexie] Storage persistence ${granted ? "granted" : "denied"}`
    );
  }
}
