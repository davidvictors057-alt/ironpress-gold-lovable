/**
 * reportBuilder.ts — Gera relatório biomecânico com nota e flags
 *
 * Regras baseadas em GPC (Global Powerlifting Committee):
 *   - Pausa obrigatória no peito (mínimo 1s)
 *   - Proibido retrocesso da barra
 *   - Ângulos de cotovelo ideais: 70-90°
 *   - Simetria bilateral <8° (elite)
 */

import type { BiomechMetrics, BiomechReport } from "@/types";

export function buildBenchReport(metrics: BiomechMetrics): BiomechReport {
  let score = 100;
  const flags: string[] = [];
  const strengths: string[] = [];
  const suggestions: string[] = [];

  // ── Simetria ──
  if (metrics.symmetry > 12) {
    score -= 15;
    flags.push(`Assimetria bilateral crítica: ${metrics.symmetry.toFixed(1)}° (ideal <8°)`);
    suggestions.push(
      "Trabalho unilateral com halteres 3x/semana para corrigir o desequilíbrio muscular"
    );
  } else if (metrics.symmetry > 8) {
    score -= 8;
    flags.push(`Assimetria moderada: ${metrics.symmetry.toFixed(1)}°`);
    suggestions.push("Inclua exercícios de estabilização escapular (YTW, face pulls)");
  } else {
    strengths.push(
      `Simetria bilateral excelente (${metrics.symmetry.toFixed(1)}° — padrão olímpico)`
    );
  }

  // ── Ângulo de cotovelo ──
  const avgElbow = (metrics.avgLeftElbow + metrics.avgRightElbow) / 2;
  if (avgElbow < 65 || avgElbow > 95) {
    score -= 12;
    flags.push(
      `Ângulo de cotovelo fora da zona de força: ${avgElbow.toFixed(1)}° (ideal: 70-90°)`
    );
    suggestions.push(
      avgElbow < 65
        ? "Aumente o grip width para reduzir a sobrecarga nos ombros"
        : "Feche o grip para otimizar alavanca mecânica e potência"
    );
  } else if (avgElbow < 70 || avgElbow > 90) {
    score -= 5;
    flags.push(`Ângulo de cotovelo aceitável mas sub-ótimo: ${avgElbow.toFixed(1)}°`);
  } else {
    strengths.push(
      `Posicionamento de cotovelo ideal para powerlifting (${avgElbow.toFixed(1)}°)`
    );
  }

  // ── Pausa (OBRIGATÓRIA EM COMPETIÇÃO GPC) ──
  if (!metrics.pauseDetected) {
    score -= 25;
    flags.push(
      "⚠️ PAUSA NÃO DETECTADA — movimento REPROVADO em competição GPC/IPF"
    );
    suggestions.push(
      "Treine com comando audível: aguarde 'PRESS' do juiz antes de subir a barra (mínimo 1s de pausa)"
    );
  } else if (metrics.pauseDurationMs < 1000) {
    score -= 10;
    flags.push(
      `Pausa curta: ${(metrics.pauseDurationMs / 1000).toFixed(2)}s (mínimo regulamentar: 1s)`
    );
    suggestions.push("Aumente o tempo de pausa para 1.5-2s nos treinos técnicos");
  } else {
    strengths.push(
      `Pausa no peito adequada: ${(metrics.pauseDurationMs / 1000).toFixed(2)}s — aprovado em competição`
    );
  }

  // ── Arco (quadril) ──
  if (metrics.hipAngle < 12) {
    score -= 6;
    flags.push("Arco lombar muito reduzido — perda de ROM e vantagem mecânica");
    suggestions.push(
      "Trabalhe mobilidade torácica (foam rolling + extensões) para aumentar o arco"
    );
  } else if (metrics.hipAngle > 45) {
    flags.push(
      "Arco excessivo — risco de desclassificação por levantamento de glúteos (regra GPC)"
    );
    suggestions.push("Mantenha glúteos em contato com o banco durante toda a execução");
  } else {
    strengths.push(
      `Arco lombar dentro dos limites regulamentares (${metrics.hipAngle.toFixed(1)}°)`
    );
  }

  // ── Velocidade concêntrica ──
  if (metrics.velocityAngular < 50) {
    score -= 8;
    flags.push("Velocidade concêntrica baixa — possível fadiga ou carga excessiva");
    suggestions.push(
      "Protocolo de velocidade: 3x3 @ 60% 1RM com máxima intenção de aceleração"
    );
  } else if (metrics.velocityAngular > 120) {
    strengths.push("Explosividade concêntrica excepcional — vantagem competitiva clara");
  }

  // ── Tempo de execução ──
  if (metrics.tempo > 5) {
    score -= 4;
    flags.push("Execução lenta — pode indicar fadiga ou técnica sub-ótima");
  } else if (metrics.tempo < 2) {
    flags.push("Execução muito rápida — verifique se a pausa foi respeitada");
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  // ── Resumo textual ──
  let summary = "";
  if (score >= 90) {
    summary =
      "Execução de elite — técnica refinada. Pequenos ajustes te colocarão no pódio do Arnold Classic.";
  } else if (score >= 75) {
    summary =
      "Técnica sólida com pontos de melhoria identificados. Foque nas correções antes de aumentar a carga.";
  } else if (score >= 60) {
    summary =
      "Fundação adequada, mas com falhas técnicas que limitam a performance. Priorize treinos de técnica a 70-80% 1RM.";
  } else {
    summary =
      "Execução com desvios críticos — RISCO DE LESÃO. Reduza a carga e trabalhe com coach presencial.";
  }

  return {
    score,
    summary,
    metrics,
    strengths,
    flags,
    suggestions,
  };
}
