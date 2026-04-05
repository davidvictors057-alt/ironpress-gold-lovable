/**
 * videoSampler.ts — Processa vídeo e extrai landmarks frame-a-frame
 *
 * Usa requestVideoFrameCallback (quando disponível) ou fallback para setInterval.
 * Amostra a cada N frames para performance.
 */

import { getPoseLandmarker, PoseLandmarkerResult } from "./poseLandmarkerService";

export interface LandmarkFrame {
  timestamp: number;
  landmarks: PoseLandmarkerResult["landmarks"][0] | null;
}

export interface SamplerProgress {
  stage: "loading" | "processing" | "done" | "error";
  pct: number;
  framesProcessed: number;
  totalFrames: number;
}

const SAMPLE_INTERVAL = 3; // Processa 1 a cada 3 frames (reduz carga)

/**
 * Processa vídeo e extrai landmarks
 */
export async function processVideo(
  videoElement: HTMLVideoElement,
  onProgress: (p: SamplerProgress) => void
): Promise<LandmarkFrame[]> {
  const landmarker = await getPoseLandmarker();
  const frames: LandmarkFrame[] = [];

  return new Promise((resolve, reject) => {
    videoElement.currentTime = 0;
    let frameCount = 0;
    let lastProcessedTime = -1;

    const duration = videoElement.duration;
    const fps = 30; // Estimativa
    const estimatedTotalFrames = Math.floor(duration * fps);

    onProgress({
      stage: "processing",
      pct: 0,
      framesProcessed: 0,
      totalFrames: estimatedTotalFrames,
    });

    const processFrame = (now: number, metadata?: any) => {
      const currentTime = videoElement.currentTime;

      // Amostragem: processa apenas a cada SAMPLE_INTERVAL frames
      if (
        currentTime !== lastProcessedTime &&
        frameCount % SAMPLE_INTERVAL === 0
      ) {
        try {
          const result = landmarker.detectForVideo(
            videoElement,
            performance.now()
          );

          frames.push({
            timestamp: currentTime,
            landmarks: result.landmarks[0] ?? null,
          });

          lastProcessedTime = currentTime;

          onProgress({
            stage: "processing",
            pct: Math.min(95, (currentTime / duration) * 100),
            framesProcessed: frames.length,
            totalFrames: estimatedTotalFrames,
          });
        } catch (err) {
          console.error("[VideoSampler] Detection error:", err);
        }
      }

      frameCount++;

      // Continua processando
      if (currentTime < duration - 0.05) {
        if ("requestVideoFrameCallback" in videoElement) {
          (videoElement as any).requestVideoFrameCallback(processFrame);
        } else {
          requestAnimationFrame(() => processFrame(performance.now()));
        }
      } else {
        // Fim do vídeo
        onProgress({
          stage: "done",
          pct: 100,
          framesProcessed: frames.length,
          totalFrames: frames.length,
        });
        resolve(frames);
      }
    };

    videoElement.onloadedmetadata = () => {
      videoElement.muted = true;
      videoElement.play().then(() => {
        if ("requestVideoFrameCallback" in videoElement) {
          (videoElement as any).requestVideoFrameCallback(processFrame);
        } else {
          requestAnimationFrame(() => processFrame(performance.now()));
        }
      });
    };

    videoElement.onerror = () => {
      onProgress({
        stage: "error",
        pct: 0,
        framesProcessed: 0,
        totalFrames: 0,
      });
      reject(new Error("Erro ao carregar vídeo"));
    };
  });
}
