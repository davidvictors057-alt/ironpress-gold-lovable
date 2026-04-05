/**
 * storageService.ts
 *
 * LocalStorage implementation of IStorageService.
 * To migrate to Supabase, replace the internals of each method
 * with Supabase client calls — the interface stays identical.
 *
 * Supabase tables to create:
 *   CREATE TABLE users (id uuid PRIMARY KEY, name text, email text, created_at timestamptz DEFAULT now());
 *   CREATE TABLE workouts (id uuid PRIMARY KEY, user_id uuid REFERENCES users, date text, exercise text, modality text, sets jsonb, rpe numeric, notes text);
 *   CREATE TABLE analysis_logs (id uuid PRIMARY KEY, user_id uuid REFERENCES users, video_id text, score int, metrics jsonb, flags text[], summary text, gemini_insight text, created_at timestamptz DEFAULT now());
 */

import type { IStorageService, VideoRecord, WorkoutSession, AnalysisLog } from "@/types";

const KEYS = {
  videos: "ironpress_videos",
  workouts: "ironpress_workouts",
  analysisLogs: "ironpress_analysis_logs",
} as const;

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function persist<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const storageService: IStorageService = {
  /* ── Videos ── */
  async getVideos() {
    return load<VideoRecord[]>(KEYS.videos, defaultVideos);
  },
  async saveVideo(video) {
    const all = await storageService.getVideos();
    const idx = all.findIndex((v) => v.id === video.id);
    if (idx >= 0) all[idx] = video;
    else all.unshift(video);
    persist(KEYS.videos, all);
  },
  async deleteVideo(id) {
    const all = await storageService.getVideos();
    persist(KEYS.videos, all.filter((v) => v.id !== id));
  },

  /* ── Workouts ── */
  async getWorkouts() {
    return load<WorkoutSession[]>(KEYS.workouts, []);
  },
  async saveWorkout(session) {
    const all = await storageService.getWorkouts();
    const idx = all.findIndex((w) => w.id === session.id);
    if (idx >= 0) all[idx] = session;
    else all.unshift(session);
    persist(KEYS.workouts, all);
  },

  /* ── Analysis Logs ── */
  async getAnalysisLogs(videoId?: string) {
    const all = load<AnalysisLog[]>(KEYS.analysisLogs, []);
    return videoId ? all.filter((l) => l.videoId === videoId) : all;
  },
  async saveAnalysisLog(log) {
    const all = await storageService.getAnalysisLogs();
    all.unshift(log);
    // Keep last 50
    persist(KEYS.analysisLogs, all.slice(0, 50));
  },
};

/* ── Seed Data ───────────────────────────────────────────────── */
const defaultVideos: VideoRecord[] = [
  {
    id: "v1",
    title: "Supino RAW — 190kg (recorde pessoal)",
    date: "01/04/2025",
    modality: "RAW",
    isRecord: true,
    tags: ["recorde", "competição"],
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 4,
  },
  {
    id: "v2",
    title: "Supino Equipado F8 — 280kg (recorde brasileiro)",
    date: "28/03/2025",
    modality: "EQUIPADO F8",
    isRecord: true,
    tags: ["recorde", "brasileiro"],
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
  },
  {
    id: "v3",
    title: "Treino Técnico — Pegada e Setup",
    date: "25/03/2025",
    modality: "RAW",
    isRecord: false,
    tags: ["técnico"],
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 10,
  },
  {
    id: "v4",
    title: "Preparação F8 — 275kg",
    date: "20/03/2025",
    modality: "EQUIPADO F8",
    isRecord: false,
    tags: ["preparação"],
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 15,
  },
];
