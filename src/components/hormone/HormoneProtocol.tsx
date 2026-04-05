/**
 * HormoneProtocol.tsx — Gestão de ciclos hormonais com cálculo automático
 *
 * Features:
 *   - Accordion por semana (duplicar semana anterior)
 *   - Cada medicamento: nome, concentração, dose, frequência
 *   - Cálculo automático: mg/semana = concentração × dose × frequência
 *   - Total semanal em destaque dourado
 *   - CRUD completo com modal
 *   - Persistência em localStorage
 */

import { useState, useEffect } from "react";
import { Plus, Trash2, Copy, ChevronDown, ChevronUp, Pill, CreditCard as Edit2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface HormoneMed {
  id: string;
  name: string;
  concentration: number; // mg/ml ou mg/tab
  dose: number; // ml ou tab
  frequencyPerWeek: number;
  unit: "ml" | "tab";
}

interface HormoneWeek {
  id: string;
  weekNumber: number;
  medications: HormoneMed[];
  totalMgPerWeek: number;
}

const STORAGE_KEY = "ironpress_hormone_protocol";

function loadProtocol(): HormoneWeek[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveProtocol(weeks: HormoneWeek[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(weeks));
}

function calculateTotal(medications: HormoneMed[]): number {
  return medications.reduce(
    (sum, med) => sum + med.concentration * med.dose * med.frequencyPerWeek,
    0
  );
}

/* ── Modal de Medicamento ───────────────────────────────────── */
function MedModal({
  med,
  onSave,
  onClose,
}: {
  med: HormoneMed | null;
  onSave: (m: HormoneMed) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(med?.name ?? "");
  const [concentration, setConcentration] = useState(med?.concentration ?? 0);
  const [dose, setDose] = useState(med?.dose ?? 0);
  const [frequency, setFrequency] = useState(med?.frequencyPerWeek ?? 0);
  const [unit, setUnit] = useState<"ml" | "tab">(med?.unit ?? "ml");

  const handleSave = () => {
    if (!name.trim() || concentration <= 0 || dose <= 0 || frequency <= 0) return;
    onSave({
      id: med?.id ?? `med${Date.now()}`,
      name: name.trim(),
      concentration,
      dose,
      frequencyPerWeek: frequency,
      unit,
    });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-md rounded-2xl p-6 space-y-4"
        style={{ background: "#1A1A1A", border: "1px solid #2A2A2A" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 pb-2" style={{ borderBottom: "1px solid #2A2A2A" }}>
          <Pill size={18} className="text-[#F5B700]" />
          <p className="text-white font-bold text-lg">
            {med ? "Editar Medicamento" : "Novo Medicamento"}
          </p>
        </div>

        {/* Nome */}
        <div>
          <label className="block text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
            Nome
          </label>
          <input
            className="w-full rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#F5B700]/50"
            style={{ background: "#0A0A0A", border: "1px solid #2A2A2A" }}
            placeholder="Ex: Testosterona Cipionato"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {/* Concentração */}
        <div>
          <label className="block text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
            Concentração
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              className="flex-1 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#F5B700]/50"
              style={{ background: "#0A0A0A", border: "1px solid #2A2A2A" }}
              placeholder="200"
              value={concentration || ""}
              onChange={(e) => setConcentration(parseFloat(e.target.value) || 0)}
            />
            <div className="grid grid-cols-2 gap-1 w-32">
              {(["ml", "tab"] as const).map((u) => (
                <button
                  key={u}
                  onClick={() => setUnit(u)}
                  className={cn(
                    "py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all",
                    unit === u
                      ? "bg-[#F5B700] text-black"
                      : "bg-[#0A0A0A] text-gray-400 border border-[#2A2A2A]"
                  )}
                >
                  mg/{u}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dose */}
        <div>
          <label className="block text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
            Dose ({unit})
          </label>
          <input
            type="number"
            step="0.1"
            className="w-full rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#F5B700]/50"
            style={{ background: "#0A0A0A", border: "1px solid #2A2A2A" }}
            placeholder="1.0"
            value={dose || ""}
            onChange={(e) => setDose(parseFloat(e.target.value) || 0)}
          />
        </div>

        {/* Frequência */}
        <div>
          <label className="block text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
            Frequência por Semana
          </label>
          <input
            type="number"
            className="w-full rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#F5B700]/50"
            style={{ background: "#0A0A0A", border: "1px solid #2A2A2A" }}
            placeholder="2"
            value={frequency || ""}
            onChange={(e) => setFrequency(parseInt(e.target.value) || 0)}
          />
        </div>

        {/* Preview cálculo */}
        {concentration > 0 && dose > 0 && frequency > 0 && (
          <div className="rounded-xl p-3" style={{ background: "rgba(245,183,0,0.08)", border: "1px solid rgba(245,183,0,0.2)" }}>
            <p className="text-gray-400 text-xs mb-1">Total semanal:</p>
            <p className="text-[#F5B700] font-black text-2xl" style={{ fontFamily: "Bebas Neue, sans-serif" }}>
              {(concentration * dose * frequency).toFixed(0)} <span className="text-base">mg</span>
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all"
            style={{ background: "#0A0A0A", border: "1px solid #2A2A2A", color: "#999" }}
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim() || concentration <= 0 || dose <= 0 || frequency <= 0}
            className="flex-1 btn-gold py-3 text-sm font-bold uppercase tracking-wider disabled:opacity-40"
          >
            Salvar
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Week Card (Accordion) ──────────────────────────────────── */
function WeekCard({
  week,
  onUpdate,
  onDelete,
  onDuplicate,
}: {
  week: HormoneWeek;
  onUpdate: (w: HormoneWeek) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showMedModal, setShowMedModal] = useState(false);
  const [editingMed, setEditingMed] = useState<HormoneMed | null>(null);

  const handleAddMed = (med: HormoneMed) => {
    const updated = {
      ...week,
      medications: [...week.medications, med],
    };
    updated.totalMgPerWeek = calculateTotal(updated.medications);
    onUpdate(updated);
  };

  const handleEditMed = (med: HormoneMed) => {
    const updated = {
      ...week,
      medications: week.medications.map((m) => (m.id === med.id ? med : m)),
    };
    updated.totalMgPerWeek = calculateTotal(updated.medications);
    onUpdate(updated);
  };

  const handleDeleteMed = (id: string) => {
    const updated = {
      ...week,
      medications: week.medications.filter((m) => m.id !== id),
    };
    updated.totalMgPerWeek = calculateTotal(updated.medications);
    onUpdate(updated);
  };

  return (
    <>
      <div className="rounded-2xl overflow-hidden" style={{ background: "#1A1A1A", border: "1px solid #2A2A2A" }}>
        {/* Header */}
        <button
          onClick={() => setExpanded((v) => !v)}
          className="w-full p-4 flex items-center justify-between hover:bg-[#0A0A0A]/50 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F5B700]/10 border border-[#F5B700]/30 flex items-center justify-center">
              <span className="text-[#F5B700] font-black text-lg" style={{ fontFamily: "Bebas Neue, sans-serif" }}>
                {week.weekNumber}
              </span>
            </div>
            <div className="text-left">
              <p className="text-white font-bold text-sm">Semana {week.weekNumber}</p>
              <p className="text-gray-500 text-xs">{week.medications.length} medicamento(s)</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[#F5B700] font-black text-2xl leading-none" style={{ fontFamily: "Bebas Neue, sans-serif" }}>
                {week.totalMgPerWeek.toFixed(0)}
              </p>
              <p className="text-gray-500 text-[10px] uppercase tracking-wider">mg/semana</p>
            </div>
            {expanded ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
          </div>
        </button>

        {/* Body */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-3" style={{ borderTop: "1px solid #2A2A2A" }}>
                {/* Medications */}
                {week.medications.map((med) => (
                  <div
                    key={med.id}
                    className="rounded-xl p-3 flex items-center justify-between"
                    style={{ background: "#0A0A0A", border: "1px solid #2A2A2A" }}
                  >
                    <div className="flex-1">
                      <p className="text-white font-semibold text-sm">{med.name}</p>
                      <p className="text-gray-500 text-xs mt-0.5">
                        {med.concentration}mg/{med.unit} · {med.dose}{med.unit} · {med.frequencyPerWeek}x/sem
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right mr-2">
                        <p className="text-[#F5B700] font-bold text-lg leading-none">
                          {(med.concentration * med.dose * med.frequencyPerWeek).toFixed(0)}
                        </p>
                        <p className="text-gray-600 text-[9px]">mg/sem</p>
                      </div>
                      <button
                        onClick={() => {
                          setEditingMed(med);
                          setShowMedModal(true);
                        }}
                        className="p-2 rounded-lg bg-[#1A1A1A] border border-[#2A2A2A] hover:border-[#F5B700]/30 transition-all"
                      >
                        <Edit2 size={12} className="text-gray-400" />
                      </button>
                      <button
                        onClick={() => handleDeleteMed(med.id)}
                        className="p-2 rounded-lg bg-[#1A1A1A] border border-[#2A2A2A] hover:border-red-800/40 transition-all"
                      >
                        <Trash2 size={12} className="text-red-400" />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Actions */}
                <div className="grid grid-cols-3 gap-2 pt-2">
                  <button
                    onClick={() => {
                      setEditingMed(null);
                      setShowMedModal(true);
                    }}
                    className="col-span-2 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-all"
                    style={{ background: "rgba(245,183,0,0.1)", border: "1px solid rgba(245,183,0,0.3)", color: "#F5B700" }}
                  >
                    <Plus size={14} />
                    Adicionar
                  </button>
                  <button
                    onClick={onDuplicate}
                    className="py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-all"
                    style={{ background: "#0A0A0A", border: "1px solid #2A2A2A", color: "#999" }}
                  >
                    <Copy size={13} />
                  </button>
                </div>

                <button
                  onClick={onDelete}
                  className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all"
                  style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444" }}
                >
                  Excluir Semana
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showMedModal && (
          <MedModal
            med={editingMed}
            onSave={editingMed ? handleEditMed : handleAddMed}
            onClose={() => {
              setShowMedModal(false);
              setEditingMed(null);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Main Component ─────────────────────────────────────────── */
export default function HormoneProtocol() {
  const [weeks, setWeeks] = useState<HormoneWeek[]>([]);

  useEffect(() => {
    setWeeks(loadProtocol());
  }, []);

  useEffect(() => {
    if (weeks.length > 0) saveProtocol(weeks);
  }, [weeks]);

  const handleAddWeek = () => {
    const newWeek: HormoneWeek = {
      id: `week${Date.now()}`,
      weekNumber: weeks.length + 1,
      medications: [],
      totalMgPerWeek: 0,
    };
    setWeeks([...weeks, newWeek]);
  };

  const handleUpdateWeek = (updated: HormoneWeek) => {
    setWeeks(weeks.map((w) => (w.id === updated.id ? updated : w)));
  };

  const handleDeleteWeek = (id: string) => {
    const filtered = weeks.filter((w) => w.id !== id);
    // Renumerar semanas
    const renumbered = filtered.map((w, i) => ({ ...w, weekNumber: i + 1 }));
    setWeeks(renumbered);
  };

  const handleDuplicateWeek = (week: HormoneWeek) => {
    const duplicated: HormoneWeek = {
      id: `week${Date.now()}`,
      weekNumber: weeks.length + 1,
      medications: week.medications.map((m) => ({ ...m, id: `med${Date.now()}_${Math.random()}` })),
      totalMgPerWeek: week.totalMgPerWeek,
    };
    setWeeks([...weeks, duplicated]);
  };

  const grandTotal = weeks.reduce((sum, w) => sum + w.totalMgPerWeek, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Pill size={18} className="text-[#F5B700]" />
          <h3 className="text-xs font-bold uppercase tracking-[0.15em]" style={{ color: "#F5B700" }}>
            Protocolo Hormonal
          </h3>
        </div>
        <button
          onClick={handleAddWeek}
          className="btn-gold px-4 py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
        >
          <Plus size={14} />
          Nova Semana
        </button>
      </div>

      {/* Grand total */}
      {weeks.length > 0 && (
        <div className="rounded-2xl p-5 text-center" style={{ background: "rgba(245,183,0,0.1)", border: "1px solid rgba(245,183,0,0.35)" }}>
          <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
            Total do Ciclo ({weeks.length} semanas)
          </p>
          <p className="text-[#F5B700] font-black text-4xl" style={{ fontFamily: "Bebas Neue, sans-serif" }}>
            {grandTotal.toFixed(0)} <span className="text-xl">mg</span>
          </p>
        </div>
      )}

      {/* Weeks */}
      <div className="space-y-3">
        <AnimatePresence>
          {weeks.map((week) => (
            <motion.div
              key={week.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <WeekCard
                week={week}
                onUpdate={handleUpdateWeek}
                onDelete={() => handleDeleteWeek(week.id)}
                onDuplicate={() => handleDuplicateWeek(week)}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {weeks.length === 0 && (
        <div className="rounded-2xl p-12 text-center" style={{ background: "#1A1A1A", border: "1px solid #2A2A2A" }}>
          <Pill size={40} className="text-gray-700 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Nenhum ciclo configurado</p>
          <p className="text-gray-600 text-xs mt-1">Clique em "Nova Semana" para começar</p>
        </div>
      )}
    </div>
  );
}
