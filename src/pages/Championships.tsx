import { Trophy, MapPin, Calendar, Target, TrendingUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { motion } from "framer-motion";
import { competitions } from "@/mockData";

const progressData = {
  1: [
    { week: "S1", val: 183, meta: 210 }, { week: "S2", val: 185, meta: 210 },
    { week: "S3", val: 186, meta: 210 }, { week: "S4", val: 187, meta: 210 },
    { week: "S5", val: 188, meta: 210 }, { week: "S6", val: 190, meta: 210 },
    { week: "S7", val: 202, meta: 210 }, { week: "S8", val: 205, meta: 210 },
  ],
  2: [
    { week: "S1", val: 270, meta: 300 }, { week: "S2", val: 272, meta: 300 },
    { week: "S3", val: 274, meta: 300 }, { week: "S4", val: 276, meta: 300 },
    { week: "S5", val: 278, meta: 300 }, { week: "S6", val: 280, meta: 300 },
    { week: "S7", val: 282, meta: 300 }, { week: "S8", val: 285, meta: 300 },
  ],
};

function getDaysUntil(dateStr: string): number {
  return Math.max(0, Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000));
}

export default function Championships() {
  return (
    <div className="pb-6 bg-grid">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-3xl font-black text-white" style={{ fontFamily: "Bebas Neue, sans-serif", letterSpacing: 3 }}>
          CAMPEONATOS
        </h1>
        <p className="text-gray-500 text-xs">Preparação e metas de competição</p>
      </div>

      <div className="mx-4 space-y-5">
        {competitions.map((comp, i) => {
          const days = getDaysUntil(comp.date);
          const data = progressData[comp.id as 1 | 2];
          const pct = Math.round((comp.currentEstimate / comp.goal) * 100);

          return (
            <motion.div
              key={comp.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="card-gold p-4 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <Trophy size={14} className="text-[#F5B700]" />
                      <span className="section-header">Próximo</span>
                    </div>
                    <p className="text-white font-black text-lg leading-tight">{comp.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-black text-[#F5B700]" style={{ fontFamily: "Bebas Neue, sans-serif" }}>
                      {days}
                    </p>
                    <p className="text-gray-400 text-[10px] uppercase tracking-wider">dias</p>
                  </div>
                </div>

                {/* Details */}
                <div className="flex gap-3 text-xs text-gray-400">
                  <span className="flex items-center gap-1"><Calendar size={10} />{comp.date.split("-").reverse().join("/")}</span>
                  <span className="flex items-center gap-1"><MapPin size={10} />{comp.location}</span>
                </div>

                {/* Goal progress */}
                <div>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-gray-400 text-xs flex items-center gap-1">
                      <Target size={10} />
                      Estimativa atual
                    </span>
                    <span className="text-[#F5B700] font-bold text-sm">
                      {comp.currentEstimate}kg / {comp.goal}kg
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#1A1A1A]">
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        background: "linear-gradient(90deg, #F5B700, #FF8C00)",
                      }}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-gray-600 text-[10px]">{pct}% da meta</span>
                    <span className={`badge-raw text-[9px] ${comp.modality === "RAW" ? "" : "badge-equipped"}`}>{comp.modality}</span>
                  </div>
                </div>

                {/* Chart */}
                <div>
                  <p className="section-header mb-2 flex items-center gap-1">
                    <TrendingUp size={11} />
                    Progressão — 8 Semanas
                  </p>
                  <ResponsiveContainer width="100%" height={140}>
                    <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                      <XAxis dataKey="week" tick={{ fill: "#555", fontSize: 9 }} />
                      <YAxis tick={{ fill: "#555", fontSize: 9 }} domain={["auto", "auto"]} />
                      <Tooltip
                        contentStyle={{ background: "#111", border: "1px solid #F5B700", borderRadius: 8, fontSize: 10 }}
                        labelStyle={{ color: "#F5B700" }}
                      />
                      <ReferenceLine y={comp.goal} stroke="#FF8C00" strokeDasharray="4 4" strokeWidth={1.5} label={{ value: "Meta", fill: "#FF8C00", fontSize: 9 }} />
                      <Line type="monotone" dataKey="val" stroke="#F5B700" strokeWidth={2.5} dot={{ fill: "#F5B700", r: 3 }} name="Carga (kg)" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
