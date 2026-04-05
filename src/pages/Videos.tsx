import { useState, useEffect } from "react";
import { Play, Crown, Activity, Plus, Trash2, Search, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import BiomechAnalysisPanelV2 from "@/components/biomech/BiomechAnalysisPanelV2";
import VideoPlayerCapture from "@/components/video/VideoPlayerCapture";
import { storageService } from "@/services/storage/storageService";
import type { VideoRecord } from "@/types";
import { cn } from "@/lib/utils";

/* ── Add Video Sheet ─────────────────────────────────────────── */
function AddVideoSheet({ onAdd, onClose }: { onAdd: (v: VideoRecord) => void; onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [modality, setModality] = useState<"RAW" | "EQUIPADO F8">("RAW");
  const [isRecord, setIsRecord] = useState(false);

  function handleAdd() {
    if (!title.trim() || !date.trim()) return;
    onAdd({
      id: `v${Date.now()}`,
      title: title.trim(),
      date,
      modality,
      isRecord,
      tags: [],
      createdAt: Date.now(),
    });
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 flex items-end z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        className="w-full rounded-t-3xl p-5 space-y-4"
        style={{ background: "#111", border: "1px solid #2A2A2A" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[#2A2A2A] rounded-full mx-auto" />
        <p className="text-[#F5B700] font-black text-lg" style={{ fontFamily: "Bebas Neue, sans-serif", letterSpacing: 2 }}>
          NOVO VÍDEO
        </p>
        <input
          className="w-full rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#F5B700]"
          style={{ background: "#0A0A0A", border: "1px solid #2A2A2A" }}
          placeholder="Título do vídeo"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="w-full rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#F5B700]"
          style={{ background: "#0A0A0A", border: "1px solid #2A2A2A" }}
          placeholder="Data (DD/MM/AAAA)"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-2">
          {(["RAW", "EQUIPADO F8"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setModality(m)}
              className={cn(
                "py-2.5 rounded-xl text-sm font-semibold transition-all",
                modality === m
                  ? "bg-[#F5B700] text-black"
                  : "border border-[#2A2A2A] text-gray-400"
              )}
            >
              {m}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <div
            onClick={() => setIsRecord((v) => !v)}
            className={cn(
              "w-5 h-5 rounded flex items-center justify-center transition-all",
              isRecord ? "bg-[#F5B700]" : "bg-[#1A1A1A] border border-[#2A2A2A]"
            )}
          >
            {isRecord && <span className="text-black text-xs">✓</span>}
          </div>
          <span className="text-gray-300 text-sm">Marcar como recorde</span>
        </label>
        <button
          className="btn-gold w-full py-3 font-black text-sm"
          onClick={handleAdd}
          disabled={!title.trim() || !date.trim()}
        >
          Adicionar Vídeo
        </button>
      </motion.div>
    </motion.div>
  );
}

/* ── Video Card ─────────────────────────────────────────────── */
function VideoCard({
  video,
  onAnalyze,
  onDelete,
}: {
  video: VideoRecord;
  onAnalyze: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="card p-4 transition-all hover:border-[#F5B700]/30"
      style={{ borderColor: video.isRecord ? "rgba(245,183,0,0.2)" : undefined }}
    >
      <div className="flex gap-3">
        {/* Thumbnail */}
        <div className="w-20 h-14 rounded-xl bg-[#0A0A0A] border border-[#2A2A2A] flex items-center justify-center flex-shrink-0">
          <Play size={22} className="text-[#F5B700]" fill="#F5B700" />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-1 mb-1">
            {video.isRecord && <Crown size={12} className="text-[#F5B700] flex-shrink-0 mt-0.5" />}
            <p className="text-white font-semibold text-sm leading-tight line-clamp-2">{video.title}</p>
          </div>
          <p className="text-gray-500 text-xs mb-1.5">{video.date}</p>
          <div className="flex gap-1 flex-wrap">
            <span className={video.modality === "RAW" ? "badge-raw" : "badge-equipped"}>
              {video.modality}
            </span>
            {video.isRecord && (
              <span className="rounded-full text-[10px] font-bold px-2 py-0.5 bg-[#F5B700] text-black uppercase">
                RECORDE
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-1.5">
          <button
            title="Análise Biomecânica"
            onClick={onAnalyze}
            className="p-2 rounded-xl bg-[#F5B700]/10 border border-[#F5B700]/30 hover:bg-[#F5B700]/20 transition-all"
          >
            <Activity size={14} className="text-[#F5B700]" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 rounded-xl bg-[#1A1A1A] border border-[#2A2A2A] hover:border-red-800/40 hover:bg-red-900/10 transition-all"
          >
            <Trash2 size={13} className="text-red-400" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/* ── Main ───────────────────────────────────────────────────── */
export default function Videos() {
  const [videos, setVideos] = useState<VideoRecord[]>([]);
  const [analyzeVideo, setAnalyzeVideo] = useState<VideoRecord | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<"all" | "RAW" | "EQUIPADO F8">("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    storageService.getVideos().then(setVideos);
  }, []);

  async function handleAdd(v: VideoRecord) {
    await storageService.saveVideo(v);
    setVideos(await storageService.getVideos());
  }

  async function handleDelete(id: string) {
    await storageService.deleteVideo(id);
    setVideos(await storageService.getVideos());
  }

  const filtered = videos.filter((v) => {
    const matchFilter = filter === "all" || v.modality === filter;
    const matchSearch = !search || v.title.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div className="pb-6 bg-grid">
      {/* Header */}
      <div className="px-4 pt-6 pb-3">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-black text-white" style={{ fontFamily: "Bebas Neue, sans-serif", letterSpacing: 3 }}>
              VÍDEOS
            </h1>
            <p className="text-gray-500 text-xs">Biblioteca com análise biomecânica IA</p>
          </div>
          <button
            className="btn-gold px-4 py-2 text-xs font-bold flex items-center gap-1.5"
            onClick={() => setShowAdd(true)}
          >
            <Plus size={14} />
            Novo
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            className="w-full rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#F5B700]/50"
            style={{ background: "#111", border: "1px solid #2A2A2A" }}
            placeholder="Buscar vídeos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filter pills */}
        <div className="flex gap-2">
          {(["all", "RAW", "EQUIPADO F8"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "text-xs px-3 py-1.5 rounded-full font-semibold transition-all",
                filter === f
                  ? "bg-[#F5B700] text-black"
                  : "bg-[#1A1A1A] text-gray-400 border border-[#2A2A2A]"
              )}
            >
              {f === "all" ? "Todos" : f}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-1 text-gray-500 text-xs">
            <Filter size={11} />
            <span>{filtered.length}</span>
          </div>
        </div>
      </div>

      {/* Video Player for upload preview */}
      <div className="mx-4 mb-4">
        <VideoPlayerCapture
          className="w-full"
          showPoseOverlay={false}
        />
      </div>

      {/* List */}
      <div className="mx-4 space-y-3">
        <AnimatePresence>
          {filtered.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              onAnalyze={() => setAnalyzeVideo(video)}
              onDelete={() => handleDelete(video.id)}
            />
          ))}
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <Play size={32} className="text-gray-700 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Nenhum vídeo encontrado</p>
          </div>
        )}
      </div>

      {/* Analysis overlay */}
      <AnimatePresence>
        {analyzeVideo && (
          <motion.div
            key="analysis"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <BiomechAnalysisPanelV2
              video={analyzeVideo}
              onClose={() => setAnalyzeVideo(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add sheet */}
      <AnimatePresence>
        {showAdd && (
          <AddVideoSheet onAdd={handleAdd} onClose={() => setShowAdd(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
