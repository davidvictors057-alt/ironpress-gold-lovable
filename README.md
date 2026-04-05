# Ironpress Gold — Plataforma de Análise Biomecânica IA

> Protótipo de alta fidelidade para apresentação ao cliente.
> Stack: React 18 · Vite · TypeScript · Tailwind CSS · Shadcn/UI · Recharts · Framer Motion

---

## 🚀 Deploy no Lovable

1. **Faça push deste repositório para o GitHub**
2. Acesse [lovable.dev](https://lovable.dev) → **Import from GitHub**
3. Selecione o repositório `ironpress-gold`
4. Lovable detectará automaticamente Vite + React

### Variáveis de Ambiente (opcional)
Em Lovable → Settings → Environment Variables:
```
VITE_GEMINI_API_KEY=sua_chave_aqui
```
Se não configurada, o app usa respostas mock realistas.

---

## 🏗️ Estrutura do Projeto

```
src/
├── components/
│   ├── biomech/
│   │   └── BiomechAnalysisPanel.tsx  ← Overlay de análise com gráficos
│   ├── video/
│   │   └── VideoPlayerCapture.tsx   ← Player preparado para MediaPipe
│   └── BottomNav.tsx
├── pages/
│   ├── Dashboard.tsx    ← Visão geral do atleta
│   ├── Videos.tsx       ← Biblioteca + análise IA
│   ├── Trainings.tsx    ← Histórico de treinos
│   ├── Championships.tsx ← Campeonatos e metas
│   ├── Health.tsx       ← Monitoramento físico
│   └── Coach.tsx        ← Chat com Coach IA (Gemini)
├── services/
│   ├── biomech/
│   │   └── mockAnalysisService.ts   ← Pipeline de análise simulada
│   ├── gemini/
│   │   └── geminiService.ts         ← Integração Google AI Studio
│   └── storage/
│       └── storageService.ts        ← LocalStorage → Supabase ready
└── types/index.ts                   ← Tipos do domínio + IStorageService
```

---

## 🔮 Integração MediaPipe (Próximos Passos)

O `VideoPlayerCapture.tsx` expõe refs de `<video>` e `<canvas>` via `forwardRef`:
```tsx
const playerRef = useRef<VideoPlayerHandle>(null);
// playerRef.current.videoElement → pronto para getPoseLandmarker()
// playerRef.current.canvasElement → para desenhar landmarks
```

O modelo `pose_landmarker_lite.task` deve ser colocado em `public/models/`.

---

## 🗄️ Migração para Supabase

Trocar `storageService.ts` é a única mudança necessária.
Tabelas SQL prontas como comentários no arquivo.

Instale `@supabase/supabase-js` e substitua os métodos internos:
```ts
// Antes (localStorage):
async getVideos() { return load<VideoRecord[]>(KEYS.videos, defaultVideos); }

// Depois (Supabase):
async getVideos() {
  const { data } = await supabase.from('videos').select('*').order('created_at', { ascending: false });
  return data ?? [];
}
```

---

## 🎨 Design System

- **Cores**: Gold `#F5B700`, Dark `#050505–#2A2A2A`, Orange accent `#FF8C00`
- **Fontes**: Bebas Neue (headings) · DM Sans (body)
- **Classes utilitárias**: `.card`, `.card-gold`, `.btn-gold`, `.btn-outline-gold`, `.badge-gold`, `.section-header`
