/**
 * geminiService.ts
 *
 * Estrutura pronta para integração com Google AI Studio (Gemini).
 *
 * Para ativar:
 *   1. Obtenha sua API key em https://aistudio.google.com
 *   2. Defina VITE_GEMINI_API_KEY no arquivo .env
 *   3. A função analyzeWithGemini() já está preparada para uso real
 *
 * O Mock retorna feedback simulado quando a chave não está configurada.
 */

import type { BiomechMetrics } from "@/types";

const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

/* ── Prompt Template ─────────────────────────────────────────── */
function buildBiomechPrompt(
  metrics: BiomechMetrics,
  exercise: string = "Supino",
  athleteName: string = "Atleta"
): string {
  return `
Você é um biomecânico especialista em powerlifting. Analise as métricas abaixo e gere um feedback corretivo personalizado em português para o atleta ${athleteName}.

**Exercício:** ${exercise}

**Métricas Capturadas (MediaPipe):**
- Ângulo médio cotovelo esquerdo: ${metrics.avgLeftElbow.toFixed(1)}°
- Ângulo médio cotovelo direito: ${metrics.avgRightElbow.toFixed(1)}°
- Assimetria bilateral: ${metrics.symmetry.toFixed(1)}°
- Pausa no peito detectada: ${metrics.pauseDetected ? `Sim (${(metrics.pauseDurationMs / 1000).toFixed(2)}s)` : "Não"}
- Ângulo do quadril: ${metrics.hipAngle.toFixed(1)}°
- Largura de ombros (normalizada): ${metrics.shoulderWidth.toFixed(2)}
- Velocidade angular média: ${metrics.velocityAngular.toFixed(1)}°/s
- Vetor de força estimado: ${metrics.forceVector.toFixed(1)}N
- Tempo de execução: ${metrics.tempo.toFixed(1)}s

**Instruções:**
1. Identifique 2-3 pontos positivos da execução
2. Aponte 2-3 aspectos críticos a corrigir com justificativa biomecânica
3. Forneça exercícios corretivos específicos
4. Use linguagem motivacional e técnica
5. Máximo de 250 palavras
6. Formato: parágrafos curtos, sem markdown excessivo

Responda diretamente com o feedback, sem introduções genéricas.
`.trim();
}

/* ── Mock Responses ──────────────────────────────────────────── */
const MOCK_RESPONSES = [
  `Excelente execução técnica! Sua simetria bilateral de braços está dentro do padrão olímpico, indicando um desenvolvimento muscular equilibrado — ponto essencial para levantadores de elite.

Atenção ao ângulo de cotovelo no descent: os ${Math.floor(Math.random() * 20 + 70)}° registrados estão ligeiramente acima do ideal para powerlifting RAW. Ajuste a abertura para ~75° reduzirá o estresse na glenoumeral e aumentará a transferência de força.

A pausa no peito foi detectada com duração adequada. Mantenha este padrão — juízes são criteriosos neste quesito em competição.

**Exercício corretivo sugerido:** Supino com pausa 3s a 60% 1RM (4x5) para reforçar o controle neural na posição de maior risco.`,

  `Análise concluída. Seu vetor de força está direcionado corretamente para cima e levemente para trás — padrão ideal para maximizar a eficiência mecânica no supino equipado.

O delta de assimetria registrado merece atenção. Uma diferença acima de 8° entre os cotovelos pode indicar dominância compensatória do lado direito, aumentando o risco de lesão no longo prazo.

**Protocolo corretivo:** Dumbbell unilateral 3x12 a RPE 6, priorizando o lado não-dominante. Inclua também rotação externa de ombro com elástico pré-treino.

Sua velocidade angular na fase concêntrica é um diferencial competitivo — continue desenvolvendo a explosão inicial.`,

  `Performance acima da média para sua categoria. O tempo de execução registrado demonstra controle excecional do movimento — evidência de anos de prática intencional.

Ponto de melhoria: o ângulo de quadril sugere que o arco poderia ser otimizado. Um setup com arco mais pronunciado redistribuiria a carga para os peitoral maior, potencialmente adicionando 5-8% à sua carga máxima.

**Próximos passos:** Trabalhe posicionamento com rolo de espuma e exercícios de mobilidade torácica. Reserve 10min pré-treino para este protocolo.`,
];

/* ── API Call ────────────────────────────────────────────────── */
export async function analyzeWithGemini(
  metrics: BiomechMetrics,
  exercise?: string,
  athleteName?: string
): Promise<string> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

  // Use mock when no API key
  if (!apiKey) {
    await new Promise((r) => setTimeout(r, 1800 + Math.random() * 1200));
    return MOCK_RESPONSES[Math.floor(Math.random() * MOCK_RESPONSES.length)];
  }

  const prompt = buildBiomechPrompt(metrics, exercise, athleteName);

  const res = await fetch(`${GEMINI_ENDPOINT}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 512,
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini API error: ${res.status}`);
  }

  const data = await res.json();
  return (
    data?.candidates?.[0]?.content?.parts?.[0]?.text ??
    "Não foi possível gerar o feedback. Tente novamente."
  );
}
