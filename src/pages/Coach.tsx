import { useState, useRef, useEffect } from "react";
import { BrainCircuit, Send, Zap, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { analyzeWithGemini } from "@/services/gemini/geminiService";

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
  loading?: boolean;
}

const QUICK_QUESTIONS = [
  "Qual carga ideal para amanhã?",
  "Devo arriscar 210kg no Arnold?",
  "Como está minha progressão?",
  "Qual abertura recomendada?",
];

const MOCK_METRICS = {
  avgLeftElbow: 78, avgRightElbow: 80, symmetry: 2, pauseDetected: true,
  pauseDurationMs: 1200, hipAngle: 28, shoulderWidth: 1.5, barPath: [],
  velocityAngular: 95, forceVector: 1680, tempo: 3.2,
};

export default function Coach() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "assistant",
      text: "Olá, Ironside! Sou seu Coach IA, potencializado pelo Gemini. Posso analisar sua biomecânica, sugerir cargas e criar estratégias de competição. O que deseja consultar hoje?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(text?: string) {
    const msg = text ?? input.trim();
    if (!msg || loading) return;
    setInput("");

    const userMsg: Message = { id: Date.now(), role: "user", text: msg };
    const loadingMsg: Message = { id: Date.now() + 1, role: "assistant", text: "", loading: true };

    setMessages((prev) => [...prev, userMsg, loadingMsg]);
    setLoading(true);

    try {
      // Enrich query with biomech context
      const enrichedPrompt = `
Contexto do atleta: Leonardo "Ironside" Rodrigues, 95kg, cat. 100kg.
Supino RAW 1RM: 190kg (meta: 210kg). Supino F8 1RM: 280kg (meta: 300kg).
Próximo campeonato: Arnold Classic Brasil em breve.

Pergunta do atleta: ${msg}

Responda de forma direta, motivacional e técnica. Máximo 120 palavras.
      `.trim();

      const response = await analyzeWithGemini(MOCK_METRICS, enrichedPrompt, "Leonardo Ironside");

      setMessages((prev) =>
        prev.map((m) => (m.loading ? { ...m, text: response, loading: false } : m))
      );
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.loading
            ? { ...m, text: "Erro ao consultar a IA. Tente novamente.", loading: false }
            : m
        )
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-screen bg-grid">
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
        style={{ borderBottom: "1px solid #1A1A1A", background: "#050505" }}
      >
        <div className="w-9 h-9 rounded-xl bg-[#F5B700]/10 border border-[#F5B700]/30 flex items-center justify-center">
          <BrainCircuit size={18} className="text-[#F5B700]" />
        </div>
        <div>
          <p className="text-white font-bold text-sm leading-none">Coach IA</p>
          <p className="text-gray-500 text-[10px] flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
            Gemini · Online
          </p>
        </div>
        <div className="ml-auto">
          <Zap size={14} className="text-[#F5B700]" />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-36">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "assistant" && (
                <div className="w-6 h-6 rounded-full bg-[#F5B700]/10 border border-[#F5B700]/30 flex items-center justify-center mr-2 mt-0.5 flex-shrink-0">
                  <BrainCircuit size={12} className="text-[#F5B700]" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "text-black font-medium"
                    : "text-gray-200"
                }`}
                style={
                  msg.role === "user"
                    ? { background: "linear-gradient(135deg, #F5B700, #FF8C00)" }
                    : { background: "#111", border: "1px solid #2A2A2A" }
                }
              >
                {msg.loading ? (
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <div
                          key={i}
                          className="w-1.5 h-1.5 rounded-full bg-[#F5B700] animate-bounce"
                          style={{ animationDelay: `${i * 0.15}s` }}
                        />
                      ))}
                    </div>
                    <span className="text-[#F5B700] text-xs">Processando via Gemini...</span>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                )}
              </div>
              {msg.role === "user" && (
                <div className="w-6 h-6 rounded-full bg-[#2A2A2A] flex items-center justify-center ml-2 mt-0.5 flex-shrink-0">
                  <User size={12} className="text-gray-400" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Quick questions */}
      <div
        className="px-3 py-2 flex gap-2 overflow-x-auto scrollbar-hide flex-shrink-0"
        style={{ borderTop: "1px solid #111" }}
      >
        {QUICK_QUESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => handleSend(q)}
            className="flex-shrink-0 text-[11px] font-medium px-3 py-1.5 rounded-full transition-all"
            style={{ background: "#111", border: "1px solid #2A2A2A", color: "#B0B0B0", whiteSpace: "nowrap" }}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <div
        className="px-4 pb-24 pt-3 flex-shrink-0"
        style={{ background: "#050505", borderTop: "1px solid #1A1A1A" }}
      >
        <div className="flex gap-2">
          <input
            className="flex-1 rounded-2xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#F5B700]/50"
            style={{ background: "#111", border: "1px solid #2A2A2A" }}
            placeholder="Pergunte ao seu Coach IA..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            disabled={loading}
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="btn-gold w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 disabled:opacity-40"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
