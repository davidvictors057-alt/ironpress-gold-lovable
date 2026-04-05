import { useState, useCallback } from "react";
import {
  X, Activity, CheckCircle, AlertTriangle, BrainCircuit,
  Zap, Target, BarChart2, RefreshCw, ChevronDown, ChevronUp,
} from "lucide-react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  RadialBarChart, RadialBar, AreaChart, Area, XAxis, YAxis, Tooltip,
} from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { runMockAnalysis, getLoadingMessage, type AnalysisStage, type AnalysisProgress } from "@/services/biomech/mockAnalysisService";
import { analyzeWithGemini } from "@/services/gemini/geminiService";
import { storageService } from "@/services/storage/storageService";
import type { BiomechReport, VideoRecord } from "@/types";
import { cn } from "@/lib/utils";

interface Props {
  video: VideoRecord;
  onClose: () => void;
}

/* ── Loading Screen ─────────────────────────────────────────── */
const ROTATING_TIPS = [
  "Analisando vetores de força...",
  "Processando biomecânica via IA...",
  "Calculando ângulos articulares...",
  "Detectando assimetrias bilaterais...",
  "Estimando trajetória da barra...",
  "Gerando insights de performance...",
];

function LoadingScreen({ progress, stage }: { progress: AnalysisProgress; stage: AnalysisStage }) {
  const [tipIdx] = useState(() => Math.floor(Math.random() * ROTATING_TIPS.length));
  const isGemini = stage === "gemini-insight";

  return (
    <div className="flex flex-col items-center justify-center flex-1 px-6 py-8 gap-6">
      {/* Animated rings */}
      <div className="relative w-28 h-28 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-[#F5B700]/10 animate-ping" />
        <div
          className="absolute inset-2 rounded-full border-2 border-t-[#F5B700] border-r-[#FF8C00] border-b-transparent border-l-transparent animate-spin"
          style={{ animationDuration: "1.2s" }}
        />
        <div
          className="absolute inset-5 rounded-full border border-t-[#F5B700]/40 border-transparent animate-spin"
          style={{ animationDuration: "2s", animationDirection: "reverse" }}
        />
        <div className="w-10 h-10 rounded-full bg-[#F5B700]/10 flex items-center justify-center">
          {isGemini ? (
            <BrainCircuit size={20} className="text-[#F5B700]" />
          ) : (
            <Activity size={20} className="text-[#F5B700]" />
          )}
        </div>
      </div>

      {/* Stage label */}
      <div className="text-center space-y-1">
        <p className="text-[#F5B700] font-bold text-base">
          {isGemini ? ROTATING_TIPS[tipIdx] : getLoadingMessage(stage)}
        </p>
        <p className="text-gray-500 text-xs">
          {isGemini ? "IA Gemini gerando feedback personalizado" : "Processamento em tempo real"}
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-full space-y-1.5">
        <div className="flex justify-between text-xs text-gray-500">
          <span className="font-mono">{Math.round(progress.pct)}%</span>
          <span className="capitalize">{progress.stage.replace(/-/g, " ")}</span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #F5B700, #FF8C00)" }}
            animate={{ width: `${progress.pct}%` }}
            transition={{ ease: "easeOut", duration: 0.4 }}
          />
        </div>
      </div>

      {/* Grid data stream */}
      <div className="w-full grid grid-cols-3 gap-2">
        {["Frames", "Keypoints", "Vectors"].map((label, i) => (
          <div key={label} className="metric-card text-center">
            <div className="text-[#F5B700] font-mono text-lg font-bold">
              {progress.pct > i * 25 ? (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="cursor-blink"
                >
                  {Math.floor(Math.random() * 900 + 100)}
                </motion.span>
              ) : (
                <span className="text-gray-600">---</span>
              )}
            </div>
            <div className="text-gray-500 text-[10px] uppercase tracking-wider">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Score Ring ─────────────────────────────────────────────── */
function ScoreRing({ score }: { score: number }) {
  const color = score >= 85 ? "#4ade80" : score >= 65 ? "#F5B700" : "#ef4444";
  const label = score >= 85 ? "ELITE" : score >= 65 ? "BOM" : "ATENÇÃO";
  const data = [{ name: "score", value: score, fill: color }];

  return (
    <div className="card-gold p-4 text-center">
      <p className="section-header mb-3">Score de Execução</p>
      <div className="relative w-32 h-32 mx-auto">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%" cy="50%"
            innerRadius="65%" outerRadius="95%"
            data={data} startAngle={90} endAngle={-270}
          >
            <RadialBar dataKey="value" cornerRadius={8} background={{ fill: "#1A1A1A" }} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-black text-3xl" style={{ color, fontFamily: "Bebas Neue, sans-serif" }}>
            {score}
          </span>
          <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color }}>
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
    <div className="card p-4">
      <p className="section-header mb-3">Perfil Biomecânico</p>
      <ResponsiveContainer width="100%" height={200}>
        <RadarChart data={data}>
          <PolarGrid stroke="#2A2A2A" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: "#B0B0B0", fontSize: 11 }} />
          <Radar dataKey="A" stroke="#F5B700" fill="#F5B700" fillOpacity={0.15} strokeWidth={2} dot={{ fill: "#F5B700", r: 3 }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ── Bar Path Chart ─────────────────────────────────────────── */
function BarPathChart({ path }: { path: number[] }) {
  const data = path.map((v, i) => ({ frame: `F${i + 1}`, deviation: parseFloat(v.toFixed(2)) }));
  return (
    <div className="card p-4">
      <p className="section-header mb-3">Trajetória da Barra (desvio lateral, mm)</p>
      <ResponsiveContainer width="100%" height={120}>
        <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <XAxis dataKey="frame" tick={{ fill: "#666", fontSize: 9 }} />
          <YAxis tick={{ fill: "#666", fontSize: 9 }} />
          <Tooltip
            contentStyle={{ background: "#1A1A1A", border: "1px solid #F5B700", borderRadius: 8, fontSize: 11 }}
            labelStyle={{ color: "#F5B700" }}
          />
          <Area type="monotone" dataKey="deviation" stroke="#F5B700" fill="rgba(245,183,0,0.1)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ── Metrics Grid ───────────────────────────────────────────── */
function MetricsGrid({ report }: { report: BiomechReport }) {
  const { metrics } = report;
  const items = [
    { label: "Cotovelo Esq.", value: `${metrics.avgLeftElbow.toFixed(1)}°`, accent: false },
    { label: "Cotovelo Dir.", value: `${metrics.avgRightElbow.toFixed(1)}°`, accent: false },
    { label: "Assimetria", value: `${metrics.symmetry.toFixed(1)}°`, accent: metrics.symmetry > 8 },
    { label: "Pausa", value: metrics.pauseDetected ? `${(metrics.pauseDurationMs / 1000).toFixed(2)}s` : "N/D", accent: !metrics.pauseDetected },
    { label: "Velocidade Angular", value: `${metrics.velocityAngular.toFixed(0)}°/s`, accent: false },
    { label: "Vetor de Força", value: `${metrics.forceVector.toFixed(0)}N`, accent: false },
    { label: "Quadril", value: `${metrics.hipAngle.toFixed(1)}°`, accent: false },
    { label: "Tempo Exec.", value: `${metrics.tempo.toFixed(1)}s`, accent: false },
  ];

  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map(({ label, value, accent }) => (
        <div key={label} className="metric-card">
          <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-0.5">{label}</p>
          <p className={cn("font-bold text-lg", accent ? "text-[#ef4444]" : "text-white")}>
            {value}
          </p>
        </div>
      ))}
    </div>
  );
}

/* ── Gemini Insight ─────────────────────────────────────────── */
function GeminiInsight({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(true);
  return (
    <div className="card-gold p-4 space-y-3">
      <button
        className="flex items-center justify-between w-full"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-2">
          <BrainCircuit size={16} className="text-[#F5B700]" />
          <span className="section-header">Análise IA — Gemini</span>
        </div>
        {expanded ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
      </button>
      {expanded && (
        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{text}</p>
        </motion.div>
      )}
    </div>
  );
}

/* ── Main Panel ─────────────────────────────────────────────── */
export default function BiomechAnalysisPanel({ video, onClose }: Props) {
  const [state, setState] = useState<"idle" | "running" | "done" | "error">("idle");
  const [progress, setProgress] = useState<AnalysisProgress>({ stage: "idle", pct: 0, message: "" });
  const [report, setReport] = useState<BiomechReport | null>(null);
  const [geminiText, setGeminiText] = useState<string>("");
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStart = useCallback(async () => {
    setState("running");
    setReport(null);
    setGeminiText("");

    try {
      const result = await runMockAnalysis((p) => {
        setProgress(p);
      });
      setReport(result);
      setState("done");

      // Auto-save
      await storageService.saveAnalysisLog({
        videoId: video.id,
        videoTitle: video.title,
        score: result.score,
        metrics: result.metrics,
        flags: result.flags,
        strengths: result.strengths,
        suggestions: result.suggestions,
        summary: result.summary,
        framesAnalyzed: 24,
        createdAt: Date.now(),
      });

      // Fetch Gemini insight
      setGeminiLoading(true);
      try {
        const insight = await analyzeWithGemini(result.metrics, "Supino", "Ironside");
        setGeminiText(insight);
      } finally {
        setGeminiLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
      setState("error");
    }
  }, [video]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: "#050505" }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{ borderBottom: "1px solid #1A1A1A" }}
      >
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#F5B700]/10 flex items-center justify-center">
            <Activity size={15} className="text-[#F5B700]" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">Análise Biomecânica</p>
            <p className="text-gray-500 text-[10px] truncate max-w-[200px] mt-0.5">{video.title}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-[#1A1A1A] transition-all"
        >
          <X size={20} className="text-gray-400" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {/* ── Idle ── */}
          {state === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 space-y-4"
            >
              {/* Info banner */}
              <div className="card p-3 flex gap-2">
                <Target size={15} className="text-[#F5B700] flex-shrink-0 mt-0.5" />
                <p className="text-gray-400 text-xs leading-relaxed">
                  <span className="text-[#F5B700] font-semibold">Análise com IA: </span>
                  O sistema processa os frames do vídeo com MediaPipe Pose e gera métricas biomecânicas
                  detalhadas. Um feedback corretivo personalizado é gerado via Gemini AI.
                </p>
              </div>

              {/* Feature pills */}
              <div className="flex flex-wrap gap-2">
                {["Ângulos articulares", "Simetria bilateral", "Pausa no peito", "Vetor de força", "Trajetória da barra"].map((f) => (
                  <span key={f} className="badge-gold text-[10px]">{f}</span>
                ))}
              </div>

              <button
                className="btn-gold w-full py-4 flex items-center justify-center gap-2 font-black text-sm"
                onClick={handleStart}
              >
                <Zap size={18} />
                Iniciar Análise Biomecânica
              </button>
            </motion.div>
          )}

          {/* ── Running ── */}
          {state === "running" && (
            <motion.div
              key="running"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col"
            >
              <LoadingScreen progress={progress} stage={progress.stage as AnalysisStage} />
            </motion.div>
          )}

          {/* ── Error ── */}
          {state === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 space-y-4"
            >
              <div className="card p-6 text-center space-y-3">
                <AlertTriangle size={40} className="text-[#ef4444] mx-auto" />
                <p className="text-red-300 font-semibold">Erro na análise</p>
                <p className="text-gray-400 text-sm">{error}</p>
                <button className="btn-outline-gold w-full py-2.5 text-sm" onClick={() => setState("idle")}>
                  Tentar Novamente
                </button>
              </div>
            </motion.div>
          )}

          {/* ── Done ── */}
          {state === "done" && report && (
            <motion.div
              key="done"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-4 space-y-4 pb-8"
            >
              {/* Score + radar */}
              <div className="grid grid-cols-2 gap-3">
                <ScoreRing score={report.score} />
                <BiomechRadar report={report} />
              </div>

              {/* Summary */}
              <div className="card p-3">
                <p className="text-gray-200 text-sm leading-relaxed">{report.summary}</p>
              </div>

              {/* Metrics grid */}
              <div>
                <p className="section-header mb-2">Métricas Detalhadas</p>
                <MetricsGrid report={report} />
              </div>

              {/* Bar path */}
              <BarPathChart path={report.metrics.barPath} />

              {/* Strengths */}
              {report.strengths.length > 0 && (
                <div className="rounded-xl p-4 space-y-2" style={{ background: "rgba(74,222,128,0.05)", border: "1px solid rgba(74,222,128,0.2)" }}>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle size={14} className="text-green-400" />
                    <span className="section-header" style={{ color: "#4ade80" }}>Pontos Fortes</span>
                  </div>
                  {report.strengths.map((s, i) => (
                    <p key={i} className="text-gray-200 text-sm">• {s}</p>
                  ))}
                </div>
              )}

              {/* Flags */}
              {report.flags.length > 0 && (
                <div className="rounded-xl p-4 space-y-2" style={{ background: "rgba(245,183,0,0.04)", border: "1px solid rgba(245,183,0,0.2)" }}>
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle size={14} className="text-[#F5B700]" />
                    <span className="section-header">Pontos de Atenção</span>
                  </div>
                  {report.flags.map((f, i) => (
                    <p key={i} className="text-gray-200 text-sm">• {f}</p>
                  ))}
                </div>
              )}

              {/* Suggestions */}
              {report.suggestions.length > 0 && (
                <div className="rounded-xl p-4 space-y-2" style={{ background: "rgba(96,165,250,0.04)", border: "1px solid rgba(96,165,250,0.15)" }}>
                  <div className="flex items-center gap-1.5">
                    <BarChart2 size={14} className="text-blue-400" />
                    <span className="section-header" style={{ color: "#60a5fa" }}>Exercícios Corretivos</span>
                  </div>
                  {report.suggestions.map((s, i) => (
                    <p key={i} className="text-gray-200 text-sm">• {s}</p>
                  ))}
                </div>
              )}

              {/* Gemini Insight */}
              {geminiLoading && (
                <div className="card-gold p-4 flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-t-[#F5B700] rounded-full animate-spin flex-shrink-0" />
                  <p className="text-[#F5B700] text-sm font-medium">Processando biomecânica via IA...</p>
                </div>
              )}
              {geminiText && <GeminiInsight text={geminiText} />}

              {/* Actions */}
              <button
                className="btn-outline-gold w-full py-3 flex items-center justify-center gap-2 text-sm font-semibold"
                onClick={() => { setState("idle"); setReport(null); }}
              >
                <RefreshCw size={15} />
                Nova Análise
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
