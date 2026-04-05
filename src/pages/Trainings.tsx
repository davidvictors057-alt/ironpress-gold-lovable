import { useState } from "react";
import { Dumbbell, TrendingUp, Calendar, Plus, CheckCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { motion } from "framer-motion";

const SESSIONS = [
  { date: "04/04", exercise: "Supino RAW", weight: 190, sets: 4, reps: 1, rpe: 9.5, modality: "RAW" as const },
  { date: "03/04", exercise: "Supino F8", weight: 280, sets: 3, reps: 1, rpe: 9, modality: "EQUIPADO F8" as const },
  { date: "02/04", exercise: "Supino RAW", weight: 185, sets: 5, reps: 3, rpe: 8, modality: "RAW" as const },
  { date: "01/04", exercise: "Supino F8", weight: 275, sets: 4, reps: 2, rpe: 8.5, modality: "EQUIPADO F8" as const },
  { date: "30/03", exercise: "Supino RAW", weight: 180, sets: 6, reps: 4, rpe: 7.5, modality: "RAW" as const },
];

const WEEKLY = [
  { day: "Seg", raw: 185, f8: 0 },
  { day: "Ter", raw: 0, f8: 275 },
  { day: "Qua", raw: 187, f8: 0 },
  { day: "Qui", raw: 0, f8: 278 },
  { day: "Sex", raw: 190, f8: 0 },
  { day: "Sáb", raw: 0, f8: 280 },
];

export default function Trainings() {
  const [view, setView] = useState<"list" | "chart">("list");

  return (
    <div className="pb-6 bg-grid">
      {/* Header */}
      <div className="px-4 pt-6 pb-3">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-3xl font-black text-white" style={{ fontFamily: "Bebas Neue, sans-serif", letterSpacing: 3 }}>
            TREINOS
          </h1>
          <button className="btn-gold px-3 py-2 text-xs font-bold flex items-center gap-1">
            <Plus size={13} />
            Registrar
          </button>
        </div>
        <p className="text-gray-500 text-xs">Histórico e progressão de cargas</p>
      </div>

      {/* Toggle */}
      <div className="mx-4 mb-4 grid grid-cols-2 gap-2">
        {(["list", "chart"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`py-2 rounded-xl text-sm font-semibold transition-all ${
              view === v ? "btn-gold" : "bg-[#111] border border-[#2A2A2A] text-gray-400"
            }`}
          >
            {v === "list" ? "Sessões" : "Gráfico"}
          </button>
        ))}
      </div>

      {view === "list" ? (
        <div className="mx-4 space-y-3">
          {SESSIONS.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card p-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={s.modality === "RAW" ? "badge-raw" : "badge-equipped"}>
                      {s.modality}
                    </span>
                    <span className="text-gray-500 text-xs flex items-center gap-1">
                      <Calendar size={10} />
                      {s.date}
                    </span>
                  </div>
                  <p className="text-white font-semibold">{s.exercise}</p>
                  <p className="text-gray-400 text-sm">
                    {s.sets}×{s.reps} @ {s.weight}kg · RPE {s.rpe}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-[#F5B700]" style={{ fontFamily: "Bebas Neue, sans-serif" }}>
                    {s.weight}<span className="text-sm">kg</span>
                  </p>
                  <div className="flex items-center gap-1 text-green-400 text-xs">
                    <CheckCircle size={10} />
                    <span>Concluído</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="mx-4 card p-4">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-[#F5B700]" />
            <span className="section-header">Carga por Dia — Semana Atual</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={WEEKLY} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
              <XAxis dataKey="day" tick={{ fill: "#666", fontSize: 11 }} />
              <YAxis tick={{ fill: "#666", fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: "#111", border: "1px solid #F5B700", borderRadius: 8, fontSize: 11 }}
                labelStyle={{ color: "#F5B700" }}
              />
              <Bar dataKey="raw" fill="#F5B700" name="RAW" radius={[4, 4, 0, 0]} />
              <Bar dataKey="f8" fill="#FF8C00" name="F8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-3 justify-center">
            <span className="flex items-center gap-1.5 text-xs text-gray-400">
              <span className="w-3 h-3 rounded-sm inline-block" style={{ background: "#F5B700" }} /> RAW
            </span>
            <span className="flex items-center gap-1.5 text-xs text-gray-400">
              <span className="w-3 h-3 rounded-sm inline-block" style={{ background: "#FF8C00" }} /> Equipado F8
            </span>
          </div>
        </div>
      )}

      {/* Weekly summary */}
      <div className="mx-4 mt-4 grid grid-cols-3 gap-2">
        {[
          { label: "Sessões", value: "6", sub: "esta semana" },
          { label: "Volume", value: "~7.2t", sub: "tonelagem" },
          { label: "RPE Médio", value: "8.3", sub: "intensidade" },
        ].map(({ label, value, sub }) => (
          <div key={label} className="metric-card text-center">
            <p className="text-[#F5B700] font-black text-xl" style={{ fontFamily: "Bebas Neue, sans-serif" }}>{value}</p>
            <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-wider">{label}</p>
            <p className="text-gray-600 text-[9px]">{sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
