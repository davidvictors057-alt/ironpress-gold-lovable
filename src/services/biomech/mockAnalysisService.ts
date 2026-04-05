/**
 * mockAnalysisService.ts
 *
 * Simulates a complete biomechanical analysis pipeline.
 * In production, replace runMockAnalysis() with real MediaPipe processing.
 */

import type { BiomechReport, BiomechMetrics } from "@/types";

export type AnalysisStage =
  | "idle"
  | "uploading"
  | "extracting-frames"
  | "loading-model"
  | "detecting-pose"
  | "computing-vectors"
  | "generating-report"
  | "gemini-insight"
  | "done"
  | "error";

export interface AnalysisProgress {
  stage: AnalysisStage;
  pct: number;
  message: string;
}

const STAGE_MESSAGES: Record<AnalysisStage, string> = {
  idle: "Aguardando vídeo...",
  uploading: "Carregando vídeo para análise...",
  "extracting-frames": "Extraindo frames-chave do vídeo...",
  "loading-model": "Inicializando modelo MediaPipe Pose...",
  "detecting-pose": "Detectando pontos-chave do corpo...",
  "computing-vectors": "Calculando vetores de força biomecânica...",
  "generating-report": "Gerando relatório de performance...",
  "gemini-insight": "Processando biomecânica via IA Gemini...",
  done: "Análise concluída!",
  error: "Erro durante a análise.",
};

const AI_LOADING_MESSAGES = [
  "Analisando vetores de força...",
  "Processando biomecânica via IA...",
  "Calculando ângulos articulares...",
  "Detectando assimetrias bilaterais...",
  "Estimando trajetória da barra...",
  "Avaliando padrão de ativação muscular...",
  "Gerando insights de performance...",
  "Consultando base de dados biomecânica...",
];

export function getLoadingMessage(stage: AnalysisStage): string {
  if (stage === "gemini-insight") {
    return AI_LOADING_MESSAGES[Math.floor(Math.random() * AI_LOADING_MESSAGES.length)];
  }
  return STAGE_MESSAGES[stage];
}

function rand(min: number, max: number, decimals = 1): number {
  const v = Math.random() * (max - min) + min;
  return parseFloat(v.toFixed(decimals));
}

function generateMockMetrics(): BiomechMetrics {
  const leftElbow = rand(68, 92);
  const rightElbow = rand(68, 92);
  const symmetry = Math.abs(leftElbow - rightElbow);

  return {
    avgLeftElbow: leftElbow,
    avgRightElbow: rightElbow,
    symmetry,
    pauseDetected: Math.random() > 0.3,
    pauseDurationMs: rand(800, 2400, 0),
    hipAngle: rand(15, 45),
    shoulderWidth: rand(1.2, 1.8),
    barPath: Array.from({ length: 12 }, () => rand(-5, 5)),
    velocityAngular: rand(45, 180),
    forceVector: rand(850, 2200, 0),
    tempo: rand(2.1, 4.8),
  };
}

function buildReport(metrics: BiomechMetrics): BiomechReport {
  let score = 100;
  const flags: string[] = [];
  const strengths: string[] = [];
  const suggestions: string[] = [];

  // Symmetry scoring
  if (metrics.symmetry > 12) {
    score -= 15;
    flags.push(`Assimetria bilateral elevada: ${metrics.symmetry.toFixed(1)}° (ideal < 8°)`);
    suggestions.push("Inclua trabalho unilateral com halteres 2x/semana para corrigir o desequilíbrio.");
  } else if (metrics.symmetry > 6) {
    score -= 7;
    flags.push(`Assimetria moderada detectada: ${metrics.symmetry.toFixed(1)}°`);
  } else {
    strengths.push(`Simetria bilateral excelente (${metrics.symmetry.toFixed(1)}° de diferença)`);
  }

  // Elbow angle
  const avgElbow = (metrics.avgLeftElbow + metrics.avgRightElbow) / 2;
  if (avgElbow < 70 || avgElbow > 90) {
    score -= 10;
    flags.push(`Ângulo de cotovelo fora da faixa ideal: ${avgElbow.toFixed(1)}° (ideal: 70-90°)`);
    suggestions.push("Ajuste o grip width: mais fechado para reduzir o ângulo.");
  } else {
    strengths.push(`Posição de cotovelo dentro dos padrões de powerlifting (${avgElbow.toFixed(1)}°)`);
  }

  // Pause
  if (!metrics.pauseDetected) {
    score -= 20;
    flags.push("Pausa no peito não detectada — reprova em competição regulamentada");
    suggestions.push("Treine com pausa de 1s mínimo em 70-80% dos sets.");
  } else if (metrics.pauseDurationMs < 1000) {
    score -= 8;
    flags.push(`Pausa curta detectada: ${(metrics.pauseDurationMs / 1000).toFixed(2)}s (mínimo recomendado: 1s)`);
  } else {
    strengths.push(`Pausa no peito adequada: ${(metrics.pauseDurationMs / 1000).toFixed(2)}s`);
  }

  // Hip angle (arch)
  if (metrics.hipAngle < 15) {
    score -= 5;
    flags.push("Arco muito reduzido — possível perda de ROM e eficiência");
  } else if (metrics.hipAngle > 40) {
    suggestions.push("Trabalhe mobilidade torácica para manter o arco dentro das regras");
  } else {
    strengths.push(`Arco lombar dentro dos limites regulamentares (${metrics.hipAngle.toFixed(1)}°)`);
  }

  // Velocity
  if (metrics.velocityAngular < 60) {
    score -= 8;
    flags.push("Velocidade concêntrica baixa — pode indicar fadiga ou limitação de força");
    suggestions.push("Inclua trabalho de velocidade (55-65% 1RM, máxima intenção) 1x/semana.");
  } else if (metrics.velocityAngular > 140) {
    strengths.push("Explosividade concêntrica excepcional — vantagem competitiva");
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  const summaryMap: [number, string][] = [
    [90, "Execução de nível elite — pequenos refinamentos para a competição."],
    [75, "Técnica consistente com áreas de melhoria identificadas."],
    [60, "Fundação sólida. Foque nos pontos de atenção antes de aumentar a carga."],
    [0, "Execução com falhas técnicas significativas. Priorize a correção antes de progredir."],
  ];

  const summary = summaryMap.find(([min]) => score >= min)?.[1] ?? summaryMap[summaryMap.length - 1][1];

  return { score, summary, metrics, strengths, flags, suggestions };
}

/* ── Async Pipeline with Progress ───────────────────────────── */
export async function runMockAnalysis(
  onProgress: (p: AnalysisProgress) => void
): Promise<BiomechReport> {
  const steps: Array<[AnalysisStage, number, number]> = [
    ["uploading",          5,  400],
    ["extracting-frames", 20, 700],
    ["loading-model",     38, 900],
    ["detecting-pose",    58, 1100],
    ["computing-vectors", 78, 800],
    ["generating-report", 90, 600],
    ["gemini-insight",    97, 1600],
  ];

  for (const [stage, pct, delay] of steps) {
    onProgress({ stage, pct, message: STAGE_MESSAGES[stage] });
    await new Promise((r) => setTimeout(r, delay));
  }

  const metrics = generateMockMetrics();
  const report = buildReport(metrics);

  onProgress({ stage: "done", pct: 100, message: STAGE_MESSAGES.done });
  return report;
}
