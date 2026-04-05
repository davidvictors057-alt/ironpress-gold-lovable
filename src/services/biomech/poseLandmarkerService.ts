/**
 * poseLandmarkerService.ts — MediaPipe Pose Landmarker singleton
 *
 * Carrega o modelo .task e fornece instância para análise de vídeos.
 * Modelo oficial: https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task
 */

import {
  PoseLandmarker,
  FilesetResolver,
  PoseLandmarkerResult,
} from "@mediapipe/tasks-vision";

let poseLandmarkerInstance: PoseLandmarker | null = null;
let isInitializing = false;

export async function getPoseLandmarker(): Promise<PoseLandmarker> {
  if (poseLandmarkerInstance) return poseLandmarkerInstance;

  if (isInitializing) {
    // Aguarda inicialização em progresso
    await new Promise((r) => setTimeout(r, 500));
    return getPoseLandmarker();
  }

  isInitializing = true;

  try {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );

    poseLandmarkerInstance = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "/models/pose_landmarker_lite.task",
        delegate: "GPU",
      },
      runningMode: "VIDEO",
      numPoses: 1,
      minPoseDetectionConfidence: 0.5,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    console.log("[MediaPipe] PoseLandmarker initialized");
    return poseLandmarkerInstance;
  } catch (err) {
    console.error("[MediaPipe] Init error:", err);
    throw new Error("Falha ao carregar modelo MediaPipe");
  } finally {
    isInitializing = false;
  }
}

export type { PoseLandmarkerResult };
