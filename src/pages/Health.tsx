import { useState } from "react";
import { HeartPulse, Pill, CircleAlert as AlertCircle, TrendingDown, Activity } from "lucide-react";
import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { motion } from "framer-motion";
import HormoneProtocol from "@/components/hormone/HormoneProtocol";

const HEALTH_DATA = [
  { session: 1, pain: 2, performance: 99 }, { session: 2, pain: 3, performance: 97 },
  { session: 3, pain: 5, performance: 88 }, { session: 4, pain: 1, performance: 100 },
  { session: 5, pain: 4, performance: 93 }, { session: 6, pain: 2, performance: 98 },
  { session: 7, pain: 6, performance: 84 },
];

const MEDS = [
  { name: "Creatina", dose: "5g/dia", stock: 25, unit: "dias", status: "ok" },
  { name: "Ômega-3", dose: "2g/dia", stock: 8, unit: "dias", status: "low" },
  { name: "Vitamina D", dose: "2000UI/dia", stock: 30, unit: "dias", status: "ok" },
  { name: "ZMA", dose: "1cp/noite", stock: 14, unit: "dias", status: "medium" },
];

const PAIN_LOG = [
  { region: "Ombro Direito", intensity: 2, date: "04/04" },
  { region: "Punho Esquerdo", intensity: 3, date: "02/04" },
  { region: "Peitoral Menor", intensity: 1, date: "01/04" },
];

export default function Health() {
  const [activeTab, setActiveTab] = useState<"health" | "hormone">("health");

  return (
    <div className="pb-6" style={{ background: "#0A0A0A" }}>
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#F5B700]/10 border border-[#F5B700]/30 flex items-center justify-center">
            <HeartPulse size={20} className="text-[#F5B700]" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white uppercase tracking-[0.15em]" style={{ fontFamily: "Bebas Neue, sans-serif" }}>
              SAÚDE
            </h1>
            <p className="text-gray-500 text-xs">Monitoramento e protocolos</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-2">
          {(["health", "hormone"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all ${
                activeTab === tab
                  ? "bg-[#F5B700] text-black"
                  : "bg-[#1A1A1A] border border-[#2A2A2A] text-gray-400"
              }`}
            >
              {tab === "health" ? "Saúde" : "Protocolo"}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "health" ? (
        <div className="space-y-4">{/* Conteúdo de saúde */}

      {/* Pain vs Performance scatter */}
      <div className="mx-4 mb-4 rounded-2xl p-5" style={{ background: "#1A1A1A", border: "1px solid #2A2A2A" }}>
        <div className="flex items-center gap-2 mb-4">
          <Activity size={15} className="text-[#F5B700]" />
          <span className="text-xs font-bold uppercase tracking-[0.15em]" style={{ color: "#F5B700" }}>
            Dor vs Performance
          </span>
        </div>
        <ResponsiveContainer width="100%" height={170}>
          <ScatterChart margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A" />
            <XAxis dataKey="pain" name="Dor (0-10)" tick={{ fill: "#666", fontSize: 10 }} label={{ value: "Dor", fill: "#666", fontSize: 9, position: "insideBottom" }} />
            <YAxis dataKey="performance" name="Performance %" tick={{ fill: "#666", fontSize: 10 }} />
            <Tooltip
              contentStyle={{ background: "#111", border: "1px solid #F5B700", borderRadius: 8, fontSize: 11 }}
              cursor={{ strokeDasharray: "3 3" }}
            />
            <Scatter data={HEALTH_DATA} fill="#F5B700" fillOpacity={0.8} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Pain log */}
      <div className="mx-4 mb-4">
        <p className="section-header mb-2 flex items-center gap-1">
          <AlertCircle size={11} />
          Registro de Dores
        </p>
        <div className="space-y-2">
          {PAIN_LOG.map((p, i) => {
            const color = p.intensity <= 2 ? "#4ade80" : p.intensity <= 4 ? "#F5B700" : "#ef4444";
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl p-4 flex items-center justify-between"
                style={{ background: "#1A1A1A", border: "1px solid #2A2A2A" }}
              >
                <div>
                  <p className="text-white text-sm font-medium">{p.region}</p>
                  <p className="text-gray-500 text-xs">{p.date}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full border-2 flex items-center justify-center" style={{ borderColor: color }}>
                    <span className="font-bold text-xs" style={{ color }}>{p.intensity}</span>
                  </div>
                  <HeartPulse size={14} style={{ color }} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Supplements */}
      <div className="mx-4">
        <p className="section-header mb-2 flex items-center gap-1">
          <Pill size={11} />
          Suplementação
        </p>
        <div className="space-y-2">
          {MEDS.map((m, i) => {
            const color = m.status === "ok" ? "#4ade80" : m.status === "medium" ? "#F5B700" : "#ef4444";
            const pct = Math.min(100, (m.stock / 30) * 100);
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="rounded-xl p-4"
                style={{ background: "#1A1A1A", border: "1px solid #2A2A2A" }}
              >
                <div className="flex justify-between mb-1.5">
                  <div>
                    <p className="text-white font-semibold text-sm">{m.name}</p>
                    <p className="text-gray-500 text-xs">{m.dose}</p>
                  </div>
                  <span className="text-sm font-bold" style={{ color }}>
                    {m.stock} {m.unit}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#1A1A1A]">
                  <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
        </div>
      ) : (
        <div className="px-4">
          <HormoneProtocol />
        </div>
      )}
    </div>
  );
}
