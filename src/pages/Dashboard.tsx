import { useState, useEffect } from "react";
import { Trophy, Crown, Flame, Camera, ChevronRight, Dumbbell, Target, TrendingUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { motion } from "framer-motion";
import { athlete, competitions, evolutionData, biomechHistory } from "@/mockData";
import { useNavigate } from "@/hooks/useNavigate";

function getDaysUntil(dateStr: string): number {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86400000));
}

const fadeUp = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };

export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const navigate = useNavigate();
  useEffect(() => setMounted(true), []);

  const comp = competitions[0];
  const days = getDaysUntil(comp.date);

  return (
    <div className="pb-6 space-y-4 bg-grid">
      {/* ── Hero ── */}
      <motion.div
        {...fadeUp}
        transition={{ delay: 0.05 }}
        className="text-center pt-8 pb-4 px-4 relative"
      >
        <div className="relative inline-block mb-4">
          <div
            className="w-20 h-20 rounded-full bg-[#F5B700] flex items-center justify-center shadow-xl animate-pulse_gold"
          >
            <span className="text-black font-black text-2xl" style={{ fontFamily: "Bebas Neue, sans-serif", letterSpacing: 2 }}>IR</span>
          </div>
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-green-500 border-2 border-[#050505]" />
        </div>
        <h1
          className="text-5xl font-black text-[#F5B700] tracking-[0.15em]"
          style={{ fontFamily: "Bebas Neue, sans-serif", textShadow: "0 0 30px rgba(245,183,0,0.4)" }}
        >
          IRONSIDE
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          {athlete.name} · {athlete.weight}kg · Cat. {athlete.category}kg
        </p>
      </motion.div>

      {/* ── Record badge ── */}
      <motion.div {...fadeUp} transition={{ delay: 0.1 }} className="mx-4">
        <div className="card-gold p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#F5B700]/10 flex items-center justify-center flex-shrink-0">
            <Crown size={18} className="text-[#F5B700]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#F5B700]">Recordista Brasileiro F8</p>
            <p className="text-white font-black text-xl leading-none">280<span className="text-[#F5B700] text-base">kg</span></p>
          </div>
          <Flame size={20} className="text-orange-500 flex-shrink-0" />
        </div>
      </motion.div>

      {/* ── Stats row ── */}
      <motion.div {...fadeUp} transition={{ delay: 0.15 }} className="mx-4 grid grid-cols-2 gap-3">
        {[
          { label: "Supino RAW", value: athlete.rawMax, goal: athlete.rawGoal, color: "#F5B700" },
          { label: "Supino F8", value: athlete.equippedMax, goal: athlete.equippedGoal, color: "#FF8C00" },
        ].map(({ label, value, goal, color }) => (
          <div key={label} className="card p-3 text-center">
            <p className="text-gray-400 text-[10px] uppercase tracking-wider mb-1">{label}</p>
            <p className="font-black text-3xl text-white leading-none">
              {value}<span className="text-base ml-0.5" style={{ color }}>kg</span>
            </p>
            <div className="mt-2 w-full h-1 rounded-full bg-[#2A2A2A]">
              <div
                className="h-1 rounded-full transition-all"
                style={{ width: `${(value / goal) * 100}%`, background: color }}
              />
            </div>
            <p className="text-gray-600 text-[10px] mt-1">Meta: {goal}kg</p>
          </div>
        ))}
      </motion.div>

      {/* ── Countdown ── */}
      <motion.div {...fadeUp} transition={{ delay: 0.2 }} className="mx-4">
        <div className="card-gold p-4">
          <div className="flex items-center gap-2 mb-3">
            <Trophy size={16} className="text-[#F5B700]" />
            <span className="section-header">Próximo Campeonato</span>
            <span className="ml-auto badge-raw">{comp.modality}</span>
          </div>
          <p className="text-white font-bold leading-tight">{comp.name}</p>
          <p className="text-gray-400 text-xs mt-0.5 mb-3">{comp.date.split("-").reverse().join("/")} · {comp.location}</p>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div
                className="text-5xl font-black text-[#F5B700]"
                style={{ fontFamily: "Bebas Neue, sans-serif", textShadow: "0 0 20px rgba(245,183,0,0.5)" }}
              >
                {days}
              </div>
              <div className="text-[10px] text-gray-400 uppercase tracking-wider">dias</div>
            </div>
            <div className="h-14 w-px bg-[#2A2A2A]" />
            <div>
              <div className="text-gray-400 text-xs">Meta</div>
              <div className="text-white font-black text-2xl leading-none">
                {comp.goal}<span className="text-[#F5B700] text-lg">kg</span>
              </div>
              <div className="text-gray-500 text-xs">Estimativa: {comp.currentEstimate}kg</div>
            </div>
            <div className="ml-auto">
              <div className="w-12 h-12 rounded-full border-2 border-[#F5B700]/30 flex items-center justify-center">
                <span className="text-[#F5B700] font-bold text-sm">
                  {Math.round((comp.currentEstimate / comp.goal) * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Today's training ── */}
      <motion.div {...fadeUp} transition={{ delay: 0.25 }} className="mx-4">
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-3">
            <Dumbbell size={16} className="text-[#F5B700]" />
            <span className="section-header">Treino de Hoje</span>
          </div>
          <p className="text-white font-semibold">Supino Reto RAW</p>
          <p className="text-gray-300 text-sm">4×6 @ 185kg — RPE 8</p>
          <div className="flex items-center gap-1 mt-1 mb-4">
            <Target size={11} className="text-[#F5B700]" />
            <span className="text-gray-400 text-xs">Alvo: 190kg</span>
          </div>
          <button className="btn-gold w-full py-2.5 text-sm font-bold">
            Registrar Treino
          </button>
        </div>
      </motion.div>

      {/* ── Evolution chart ── */}
      {mounted && (
        <motion.div {...fadeUp} transition={{ delay: 0.3 }} className="mx-4">
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={16} className="text-[#F5B700]" />
              <span className="section-header">Evolução 1RM — 8 Semanas</span>
            </div>
            <ResponsiveContainer width="100%" height={190}>
              <LineChart data={evolutionData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
                <XAxis dataKey="week" tick={{ fill: "#666", fontSize: 10 }} />
                <YAxis tick={{ fill: "#666", fontSize: 10 }} domain={["auto", "auto"]} />
                <Tooltip
                  contentStyle={{ background: "#111", border: "1px solid #F5B700", borderRadius: 8, fontSize: 11 }}
                  labelStyle={{ color: "#F5B700" }}
                />
                <Legend formatter={(v) => <span style={{ color: "#999", fontSize: 11 }}>{v === "raw" ? "RAW" : "F8"}</span>} />
                <Line type="monotone" dataKey="raw" stroke="#F5B700" strokeWidth={2.5} dot={{ fill: "#F5B700", r: 3 }} name="raw" />
                <Line type="monotone" dataKey="equipped" stroke="#FF8C00" strokeWidth={2.5} dot={{ fill: "#FF8C00", r: 3 }} name="equipped" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {/* ── Biomech history mini ── */}
      <motion.div {...fadeUp} transition={{ delay: 0.35 }} className="mx-4">
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="section-header">Análises Recentes</span>
            <button
              className="text-[10px] text-[#F5B700] font-semibold uppercase tracking-wider"
              onClick={() => navigate("/videos")}
            >
              Ver todos →
            </button>
          </div>
          <div className="space-y-2">
            {biomechHistory.slice(0, 3).map((item, i) => {
              const color = item.score >= 85 ? "#4ade80" : item.score >= 65 ? "#F5B700" : "#ef4444";
              return (
                <div key={i} className="flex items-center justify-between py-1.5">
                  <div>
                    <p className="text-white text-sm font-medium">{item.exercise}</p>
                    <p className="text-gray-500 text-xs">{item.date}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full border-2 flex items-center justify-center" style={{ borderColor: color }}>
                    <span className="font-bold text-sm" style={{ color }}>{item.score}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* ── Upload CTA ── */}
      <motion.div {...fadeUp} transition={{ delay: 0.4 }} className="mx-4">
        <button
          className="btn-outline-gold w-full py-3.5 flex items-center justify-center gap-2 font-semibold text-sm"
          onClick={() => navigate("/videos")}
        >
          <Camera size={17} className="text-[#F5B700]" />
          <span>Analisar Novo Vídeo</span>
          <ChevronRight size={14} />
        </button>
      </motion.div>

      {/* ── Achievements ── */}
      <motion.div {...fadeUp} transition={{ delay: 0.45 }} className="mx-4 space-y-2">
        <p className="section-header">Conquistas</p>
        {athlete.achievements.map((ach, i) => (
          <div key={i} className="card p-3 flex items-center gap-3">
            <Trophy size={16} className="text-[#F5B700] flex-shrink-0" />
            <span className="text-gray-200 text-sm">{ach.label}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
