/* ── Domain Types ────────────────────────────────────────────── */

export interface Athlete {
  id: string;
  name: string;
  nickname: string;
  weight: number;
  category: number;
  rawMax: number;
  rawGoal: number;
  equippedMax: number;
  equippedGoal: number;
  achievements: Achievement[];
}

export interface Achievement {
  label: string;
  icon: string;
}

export interface Competition {
  id: number;
  name: string;
  date: string;
  modality: string;
  goal: number;
  location: string;
  status: "upcoming" | "past";
  currentEstimate: number;
}

export interface VideoRecord {
  id: string;
  title: string;
  date: string;
  modality: "RAW" | "EQUIPADO F8";
  isRecord: boolean;
  tags?: string[];
  createdAt: number;
}

export interface WorkoutSession {
  id: string;
  date: string;
  exercise: string;
  modality: "RAW" | "EQUIPADO F8";
  sets: WorkoutSet[];
  notes?: string;
  rpe: number;
}

export interface WorkoutSet {
  weight: number;
  reps: number;
  rpe?: number;
}

/* ── Biomechanics Types ──────────────────────────────────────── */

export interface BiomechMetrics {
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
}

export interface BiomechReport {
  score: number;
  summary: string;
  metrics: BiomechMetrics;
  strengths: string[];
  flags: string[];
  suggestions: string[];
  geminiInsight?: string;
}

export interface AnalysisLog {
  id?: number;
  videoId: string;
  videoTitle: string;
  score: number;
  metrics: BiomechMetrics;
  flags: string[];
  strengths: string[];
  suggestions: string[];
  summary: string;
  geminiInsight?: string;
  framesAnalyzed: number;
  createdAt: number;
}

/* ── Supabase-ready Storage Interface ───────────────────────── */

/**
 * This interface is designed so that swapping localStorage
 * for Supabase is a single-file change in storageService.ts
 *
 * Tables to create in Supabase:
 *   - users        (id, name, email, created_at)
 *   - workouts     (id, user_id, date, exercise, modality, sets, rpe, notes)
 *   - analysis_logs (id, user_id, video_id, score, metrics, flags, summary, gemini_insight, created_at)
 */
export interface IStorageService {
  getVideos(): Promise<VideoRecord[]>;
  saveVideo(video: VideoRecord): Promise<void>;
  deleteVideo(id: string): Promise<void>;

  getWorkouts(): Promise<WorkoutSession[]>;
  saveWorkout(session: WorkoutSession): Promise<void>;

  getAnalysisLogs(videoId?: string): Promise<AnalysisLog[]>;
  saveAnalysisLog(log: AnalysisLog): Promise<void>;
}
