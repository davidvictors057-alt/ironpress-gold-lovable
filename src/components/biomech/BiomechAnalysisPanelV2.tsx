/**
 * BiomechAnalysisPanelV2.tsx — Análise biomecânica REAL com MediaPipe
 *
 * Visual aprimorado baseado nas screenshots:
 * - Fundo #0A0A0A
 * - Cards #1A1A1A com bordas #2A2A2A
 * - Tipografia mais impactante
 * - Hierarquia visual clara
 */

import { useState, useCallback, useRef } from "react";
import { X, Activity, CircleCheck as CheckCircle, TriangleAlert as AlertTriangle, BrainCircuit, Zap, Target, ChartBar as BarChart2, RefreshCw, ChevronDown, ChevronUp, Camera, Upload } from "lucide-react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  RadialBarChart, RadialBar, AreaChart, Area, XAxis, YAxis, Tooltip,
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { processVideo } from "@/services/biomech/videoSampler";
import { computeBenchMetrics } from "@/services/biomech/benchMetrics";
import { buildBenchReport } from "@/services/biomech/reportBuilder";
import { analyzeWithGemini } from "@/services/gemini/geminiService";
import { db } from "@/services/db/db";
import type { BiomechReport, VideoRecord } from "@/types";
import { cn } from "@/lib/utils";

interface Props {
  video: VideoRecord;
  onClose: () => void;
}

/* ── Loading Screen (MediaPipe processando) ─────────────────── */
const STAGE_MESSAGES = {
  loading: "Carregando modelo MediaPipe...",
  processing: "Detectando pontos biomecânicos...",
  done: "Análise concluída",
  error: "Erro durante processamento",
};

function LoadingScreen({ stage, pct, framesProcessed }: { stage: string; pct: number; framesProcessed: number }) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 px-6 py-12 gap-8" style={{ background: "#0A0A0A" }}>
      {/* Animated rings */}
      <div className="relative w-32 h-32 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-[#F5B700]/10 animate-ping" />
        <div
          className="absolute inset-2 rounded-full border-2 border-t-[#F5B700] border-r-[#FF8C00] border-b-transparent border-l-transparent animate-spin"
          style={{ animationDuration: "1.2s" }}
        />
        <div
          className="absolute inset-6 rounded-full border border-t-[#F5B700]/40 border-transparent animate-spin"
          style={{ animationDuration: "2.5s", animationDirection: "reverse" }}
        />
        <div className="w-12 h-12 rounded-full bg-[#F5B700]/15 flex items-center justify-center">
          <Activity size={24} className="text-[#F5B700]" />
        </div>
      </div>

      {/* Stage label */}
      <div className="text-center space-y-2">
        <p className="text-[#F5B700] font-bold text-lg uppercase tracking-wider" style={{ fontFamily: "DM Sans, sans-serif" }}>
          {STAGE_MESSAGES[stage as keyof typeof STAGE_MESSAGES] || "Processando..."}
        </p>
        <p className="text-gray-500 text-sm">
          MediaPipe Pose Landmarker · GPU Accelerated
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-full space-y-2">
        <div className="flex justify-between text-sm text-gray-400">
          <span className="font-mono font-bold text-[#F5B700]">{Math.round(pct)}%</span>
          <span>{framesProcessed} frames processados</span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #F5B700, #FF8C00)" }}
            animate={{ width: `${pct}%` }}
            transition={{ ease: "easeOut", duration: 0.3 }}
          />
        </div>
      </div>

      {/* Warning */}
      <div className="rounded-xl p-4 space-y-1.5" style={{ background: "rgba(245,183,0,0.08)", border: "1px solid rgba(245,183,0,0.2)" }}>
        <div className="flex items-center gap-2">
          <Camera size={14} className="text-[#F5B700]" />
          <span className="text-[#F5B700] text-xs font-bold uppercase tracking-wider">Aviso Técnico</span>
        </div>
        <p className="text-gray-300 text-xs leading-relaxed">
          Para melhor precisão, posicione a câmera <span className="text-[#F5B700] font-semibold">lateral (90°) ou 45°</span> em relação ao atleta. Iluminação adequada melhora a detecção dos landmarks.
        </p>
      </div>
    </div>
  );
}

/* ── Score Ring ─────────────────────────────────────────────── */
function ScoreRing({ score }: { score: number }) {
  const color = score >= 85 ? "#10B981" : score >= 65 ? "#F5B700" : "#ef4444";
  const label = score >= 85 ? "ELITE" : score >= 65 ? "BOM" : "CRÍTICO";
  const data = [{ name: "score", value: score, fill: color }];

  return (
    <div className="rounded-2xl p-5 text-center" style={{ background: "#1A1A1A", border: `1px solid ${color}40` }}>
      <p className="text-xs font-bold uppercase tracking-[0.15em] mb-4" style={{ color: "#F5B700" }}>
        Score de Execução
      </p>
      <div className="relative w-36 h-36 mx-auto">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%" cy="50%"
            innerRadius="65%" outerRadius="95%"
            data={data} startAngle={90} endAngle={-270}
          >
            <RadialBar dataKey="value" cornerRadius={8} background={{ fill: "#0A0A0A" }} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-black text-4xl" style={{ color, fontFamily: "Bebas Neue, sans-serif" }}>
            {score}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-widest mt-1" style={{ color }}>
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ── Radar Chart ─────────────────────────────────────────────── */
function BiomechRadar({ report }: { report: BiomechReport }) {
  const { metrics } = report;
  const symScore = Math.max(0, 100 - metrics.symmetry * 8);
  const pauseScore = metrics.pauseDetected ? Math.min(100, (metrics.pauseDurationMs / 2000) * 100) : 0;
  const veloScore = Math.min(100, (metrics.velocityAngular / 180) * 100);
  const elbowScore = Math.max(0, 100 - Math.abs(((metrics.avgLeftElbow + metrics.avgRightElbow) / 2) - 80) * 3);
  const tempoScore = metrics.tempo >= 2.5 && metrics.tempo <= 4 ? 90 : 60;

  const data = [
    { subject: "Simetria",   A: Math.round(symScore) },
    { subject: "Pausa",      A: Math.round(pauseScore) },
    { subject: "Velocidade", A: Math.round(veloScore) },
    { subject: "Cotovelo",   A: Math.round(elbowScore) },
    { subject: "Tempo",      A: Math.round(tempoScore) },
  ];

  return (
    <div className="rounded-2xl p-5" style={{ background: "#1A1A1A", border: "1px solid #2A2A2A" }}>
      <p className="text-xs font-bold uppercase tracking-[0.15em] mb-4" style={{ color: "#F5B700" }}>
        Perfil Biomecânico
      </p>
      <ResponsiveContainer width="100%" height={210}>
        <RadarChart data={data}>
          <PolarGrid stroke="#2A2A2A" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: "#999", fontSize: 11, fontWeight: 600 }} />
          <Radar dataKey="A" stroke="#F5B700" fill="#F5B700" fillOpacity={0.18} strokeWidth={2.5} dot={{ fill: "#F5B700", r: 4 }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ── Main Panel ─────────────────────────────────────────────── */
export default function BiomechAnalysisPanelV2({ video, onClose }: Props) {
  const [state, setState] = useState<"idle" | "loading-file" | "running" | "done" | "error">("idle");
  const [progress, setProgress] = useState({ stage: "idle", pct: 0, framesProcessed: 0 });
  const [report, setReport] = useState<BiomechReport | null>(null);
  const [geminiText, setGeminiText] = useState<string>("");
  const [error, setError] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !videoRef.current) return;

    setState("loading-file");
    const url = URL.createObjectURL(file);
    videoRef.current.src = url;

    videoRef.current.onloadedmetadata = () => {
      setState("idle");
    };
  }, []);

  const handleStart = useCallback(async () => {
    if (!videoRef.current || !videoRef.current.src) {
      setError("Nenhum vídeo carregado");
      setState("error");
      return;
    }

    setState("running");
    setReport(null);
    setGeminiText("");

    try {
      // 1. Processar vídeo com MediaPipe
      setProgress({ stage: "loading", pct: 5, framesProcessed: 0 });

      const frames = await processVideo(videoRef.current, (p) => {
        setProgress({ stage: p.stage, pct: p.pct, framesProcessed: p.framesProcessed });
      });

      // 2. Calcular métricas
      setProgress({ stage: "processing", pct: 90, framesProcessed: frames.length });
      const metrics = computeBenchMetrics(frames);

      // 3. Gerar relatório
      const reportData = buildBenchReport(metrics);
      setReport(reportData);
      setState("done");

      // 4. Salvar no IndexedDB
      await db.analysis.add({
        videoId: video.id,
        videoTitle: video.title,
        score: reportData.score,
        metrics: reportData.metrics,
        flags: reportData.flags,
        strengths: reportData.strengths,
        suggestions: reportData.suggestions,
        summary: reportData.summary,
        framesAnalyzed: frames.length,
        createdAt: Date.now(),
      });

      // 5. Gemini insight (opcional)
      try {
        const insight = await analyzeWithGemini(metrics, "Supino", "Ironside");
        setGeminiText(insight);
      } catch {}

    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
      setState("error");
    }
  }, [video]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: "#0A0A0A" }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-4 flex-shrink-0"
        style={{ borderBottom: "1px solid #2A2A2A" }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#F5B700]/10 border border-[#F5B700]/30 flex items-center justify-center">
            <Activity size={18} className="text-[#F5B700]" />
          </div>
          <div>
            <p className="text-white font-bold text-base leading-none">Análise Biomecânica</p>
            <p className="text-gray-500 text-[11px] truncate max-w-[220px] mt-1">{video.title}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-xl hover:bg-[#1A1A1A] transition-all"
        >
          <X size={20} className="text-gray-400" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {/* ── Idle (upload) ── */}
          {state === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-5 space-y-5"
            >
              {/* Upload area */}
              <div className="rounded-2xl p-6 text-center space-y-4" style={{ background: "#1A1A1A", border: "1px solid #2A2A2A" }}>
                <div className="w-16 h-16 rounded-2xl bg-[#F5B700]/10 border border-[#F5B700]/30 flex items-center justify-center mx-auto">
                  <Upload size={28} className="text-[#F5B700]" />
                </div>
                <div>
                  <p className="text-white font-semibold mb-1">Carregue um vídeo para análise</p>
                  <p className="text-gray-500 text-xs">MP4, MOV, WebM • Máx. 60s recomendado</p>
                </div>
                <button
                  className="btn-gold w-full py-3.5 text-sm font-black uppercase tracking-wider"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Selecionar Vídeo
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={handleFileSelect}
                />
              </div>

              {/* Preview */}
              {videoRef.current?.src && (
                <div className="rounded-2xl overflow-hidden" style={{ background: "#1A1A1A", border: "1px solid #2A2A2A" }}>
                  <video
                    ref={videoRef}
                    className="w-full aspect-video object-contain"
                    controls
                    playsInline
                  />
                  <div className="p-4">
                    <button
                      className="btn-gold w-full py-3.5 flex items-center justify-center gap-2 font-black text-sm uppercase tracking-wider"
                      onClick={handleStart}
                    >
                      <Zap size={18} />
                      Iniciar Análise Biomecânica
                    </button>
                  </div>
                </div>
              )}

              {/* Info banner */}
              <div className="rounded-xl p-4 flex gap-3" style={{ background: "#1A1A1A", border: "1px solid #2A2A2A" }}>
                <Target size={16} className="text-[#F5B700] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#F5B700] text-xs font-bold uppercase tracking-wider mb-1">Análise com IA</p>
                  <p className="text-gray-400 text-xs leading-relaxed">
                    Sistema processa frames com MediaPipe Pose e gera métricas: ângulos articulares, simetria, pausa no peito, vetor de força. Feedback via Gemini AI.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Loading/Running ── */}
          {state === "running" && (
            <LoadingScreen
              stage={progress.stage}
              pct={progress.pct}
              framesProcessed={progress.framesProcessed}
            />
          )}

          {/* ── Error ── */}
          {state === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-5 space-y-4"
            >
              <div className="rounded-2xl p-8 text-center space-y-4" style={{ background: "#1A1A1A", border: "1px solid rgba(239,68,68,0.3)" }}>
                <AlertTriangle size={48} className="text-red-400 mx-auto" />
                <p className="text-red-300 font-bold text-lg">Erro na análise</p>
                <p className="text-gray-400 text-sm leading-relaxed">{error}</p>
                <button className="btn-outline-gold w-full py-3 text-sm font-semibold" onClick={() => setState("idle")}>
                  Tentar Novamente
                </button>
              </div>
            </motion.div>
          )}

          {/* ── Done (results) ── */}
          {state === "done" && report && (
            <motion.div
              key="done"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-5 space-y-5 pb-10"
            >
              {/* Score + Radar */}
              <div className="grid grid-cols-2 gap-4">
                <ScoreRing score={report.score} />
                <BiomechRadar report={report} />
              </div>

              {/* Summary */}
              <div className="rounded-2xl p-4" style={{ background: "#1A1A1A", border: "1px solid #2A2A2A" }}>
                <p className="text-gray-200 text-sm leading-relaxed">{report.summary}</p>
              </div>

              {/* Strengths */}
              {report.strengths.length > 0 && (
                <div className="rounded-xl p-5 space-y-2.5" style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.25)" }}>
                  <div className="flex items-center gap-2">
                    <CheckCircle size={15} className="text-[#10B981]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#10B981]">Pontos Fortes</span>
                  </div>
                  {report.strengths.map((s, i) => (
                    <p key={i} className="text-gray-200 text-sm leading-relaxed">• {s}</p>
                  ))}
                </div>
              )}

              {/* Flags */}
              {report.flags.length > 0 && (
                <div className="rounded-xl p-5 space-y-2.5" style={{ background: "rgba(245,183,0,0.06)", border: "1px solid rgba(245,183,0,0.25)" }}>
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={15} className="text-[#F5B700]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#F5B700]">Pontos de Atenção</span>
                  </div>
                  {report.flags.map((f, i) => (
                    <p key={i} className="text-gray-200 text-sm leading-relaxed">• {f}</p>
                  ))}
                </div>
              )}

              {/* Suggestions */}
              {report.suggestions.length > 0 && (
                <div className="rounded-xl p-5 space-y-2.5" style={{ background: "rgba(96,165,250,0.06)", border: "1px solid rgba(96,165,250,0.2)" }}>
                  <div className="flex items-center gap-2">
                    <BarChart2 size={15} className="text-blue-400" />
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Exercícios Corretivos</span>
                  </div>
                  {report.suggestions.map((s, i) => (
                    <p key={i} className="text-gray-200 text-sm leading-relaxed">• {s}</p>
                  ))}
                </div>
              )}

              {/* Gemini */}
              {geminiText && (
                <div className="rounded-xl p-5 space-y-3" style={{ background: "rgba(245,183,0,0.06)", border: "1px solid rgba(245,183,0,0.3)" }}>
                  <div className="flex items-center gap-2">
                    <BrainCircuit size={15} className="text-[#F5B700]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#F5B700]">Análise IA — Gemini</span>
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{geminiText}</p>
                </div>
              )}

              {/* Actions */}
              <button
                className="btn-outline-gold w-full py-4 flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-wider"
                onClick={() => { setState("idle"); setReport(null); }}
              >
                <RefreshCw size={16} />
                Nova Análise
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Hidden video */}
      {state !== "idle" && (
        <video
          ref={videoRef}
          className="hidden"
          playsInline
          muted
          crossOrigin="anonymous"
        />
      )}
    </div>
  );
}
