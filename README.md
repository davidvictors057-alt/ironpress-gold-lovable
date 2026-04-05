# Ironpress Gold — Plataforma de Análise Biomecânica IA 🏋️

> Sistema completo de análise biomecânica para powerlifting com MediaPipe Pose, IA Gemini e gestão de protocolos.
> Stack: React 18 · Vite · TypeScript · Tailwind CSS · MediaPipe · Dexie · Recharts · Framer Motion

---

## ✨ Funcionalidades Implementadas

### 🎯 Análise Biomecânica REAL (MediaPipe Pose)
- Processamento frame-a-frame de vídeos de supino
- Detecção de 33 landmarks corporais via GPU
- Cálculo automático de:
  - Ângulos articulares (cotovelo, quadril, ombro)
  - Simetria bilateral
  - Pausa no peito (obrigatória GPC/IPF)
  - Velocidade angular e vetor de força
  - Trajetória da barra
- Relatório com nota 0-100 baseado em regras GPC
- Feedback corretivo via Gemini AI (ou mock)
- Armazenamento de análises em IndexedDB

### 💊 Protocolo Hormonal com Cálculo Automático
- Gestão completa de ciclos por semanas
- Adicionar medicamentos com:
  - Concentração (mg/ml ou mg/tab)
  - Dose (ml ou tab)
  - Frequência semanal
- Cálculo automático: `mg/semana = concentração × dose × frequência`
- Total do ciclo em destaque dourado
- Duplicar semanas (facilita preenchimento)
- CRUD completo com modais responsivos
- Persistência em localStorage

### 📊 Dashboard e Visualizações
- Perfil do atleta com metas RAW e F8
- Countdown para próximo campeonato
- Gráficos de evolução (8 semanas)
- Histórico de análises biomecânicas
- Registro de dores vs performance
- Monitoramento de suplementação

### 🎨 Visual Premium
- Design system baseado em screenshots reais
- Fundo escuro (#0A0A0A) com cards (#1A1A1A)
- Dourado (#F5B700) como cor de destaque
- Tipografia impactante (Bebas Neue + DM Sans)
- Animações fluidas com Framer Motion
- Totalmente responsivo (mobile-first)

---

## 🚀 Quick Start

### 1. Instalação

```bash
git clone <seu-repositorio>
cd ironpress-gold
npm install
```

### 2. Baixar Modelo MediaPipe

```bash
cd public/models
wget https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task
```

Ou faça download manual e coloque em `public/models/pose_landmarker_lite.task`

### 3. Executar

```bash
npm run dev
```

Acesse: `http://localhost:5173`

---

## 📋 Configuração (Opcional)

### Google AI Studio (Gemini)

Para feedback IA real (não mock):

1. Obtenha API key em [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Crie arquivo `.env`:
   ```bash
   cp .env.example .env
   ```
3. Adicione sua chave:
   ```
   VITE_GEMINI_API_KEY=sua_chave_aqui
   ```

Se não configurado, o sistema usa respostas mock realistas.

---

## 🏗️ Arquitetura do Projeto

```
src/
├── components/
│   ├── biomech/
│   │   ├── BiomechAnalysisPanelV2.tsx  ← Análise MediaPipe (UI)
│   │   └── (legacy) BiomechAnalysisPanel.tsx
│   ├── hormone/
│   │   └── HormoneProtocol.tsx         ← Gestão de ciclos
│   └── video/
│       └── VideoPlayerCapture.tsx     ← Player com refs
├── pages/
│   ├── Dashboard.tsx    ← Visão geral + contador campeonato
│   ├── Videos.tsx       ← Biblioteca + análise biomecânica
│   ├── Trainings.tsx    ← Histórico de treinos
│   ├── Championships.tsx ← Campeonatos e metas
│   ├── Health.tsx       ← Saúde + Protocolo Hormonal (tabs)
│   └── Coach.tsx        ← Chat com IA (Gemini mock)
├── services/
│   ├── biomech/
│   │   ├── poseLandmarkerService.ts   ← Singleton MediaPipe
│   │   ├── videoSampler.ts            ← Processamento frame-a-frame
│   │   ├── benchMetrics.ts            ← Cálculo de métricas
│   │   └── reportBuilder.ts           ← Geração de relatório
│   ├── gemini/
│   │   └── geminiService.ts           ← Google AI Studio (+ mock)
│   ├── db/
│   │   └── db.ts                      ← IndexedDB (Dexie)
│   └── storage/
│       └── storageService.ts          ← LocalStorage → Supabase ready
└── types/index.ts                     ← Tipos TypeScript
```

---

## 🧪 Como Testar

### Análise Biomecânica

1. Ir em **Vídeos**
2. Clicar em qualquer vídeo → **Analisar**
3. Fazer upload de vídeo de supino (MP4, MOV, WebM)
4. Aguardar processamento (10-30s)
5. Visualizar relatório com score, flags e sugestões

**Dicas**:
- Câmera lateral (90°) ou 45° para melhor precisão
- Vídeos de 5-15s são ideais
- Boa iluminação melhora detecção

### Protocolo Hormonal

1. Ir em **Saúde** → Aba **Protocolo**
2. Clicar em **Nova Semana**
3. Adicionar medicamento (ex: Testosterona Cipionato, 200mg/ml, 1ml, 2x/sem)
4. Verificar cálculo automático (400mg/sem)
5. Duplicar semana para ciclos progressivos

---

## 🗄️ Persistência de Dados

### Atual (LocalStorage + IndexedDB)

- **localStorage**: Vídeos, treinos, protocolos hormonais
- **IndexedDB (Dexie)**: Blobs de mídia, análises biomecânicas

### Futuro (Supabase)

Migração documentada em `SUPABASE_MIGRATION.md`:
- Tabelas: `videos`, `analysis_logs`, `hormone_weeks`, `achievements`
- Storage buckets: `videos`, `media`
- RLS policies completas
- Troca de `storageService.ts` é a única mudança necessária

---

## 🎨 Design System

### Cores
- **Dourado**: `#F5B700` (primária)
- **Fundo**: `#0A0A0A` → `#1A1A1A` → `#2A2A2A` (hierarquia)
- **Verde status**: `#10B981`
- **Laranja acento**: `#F59E0B`
- **Vermelho alerta**: `#ef4444`

### Tipografia
- **Display**: Bebas Neue (títulos, números grandes)
- **Body**: DM Sans (textos, UI)
- **Mono**: JetBrains Mono (códigos, métricas)

### Classes Utilitárias
- `.card` — Card padrão (#1A1A1A, border #2A2A2A)
- `.card-gold` — Card com destaque dourado
- `.btn-gold` — Botão primário (gradiente gold)
- `.btn-outline-gold` — Botão secundário (outline)
- `.section-header` — Título de seção (gold, uppercase, tracking)
- `.metric-card` — Card de métricas

---

## 📦 Build e Deploy

### Build Local

```bash
npm run build
npm run preview
```

### Deploy no Lovable

1. Push para GitHub
2. Acesse [lovable.dev](https://lovable.dev) → **Import from GitHub**
3. Selecione repositório `ironpress-gold`
4. Lovable detecta Vite + React automaticamente
5. Configure variáveis de ambiente (opcional):
   - `VITE_GEMINI_API_KEY`

**Importante**: O modelo `pose_landmarker_lite.task` deve estar em `public/models/` no build final.

---

## 🔧 Troubleshooting

### "Failed to load model"
- Verificar se `pose_landmarker_lite.task` está em `public/models/`
- Conferir URL no console
- Limpar cache do navegador

### Análise lenta
- Reduzir `SAMPLE_INTERVAL` em `videoSampler.ts`
- Usar vídeos mais curtos
- Verificar se GPU está habilitada

### Dados não persistem
- Verificar se localStorage está habilitado
- Solicitar persistência: `navigator.storage.persist()`

---

## 📚 Documentação

- `INTEGRATION_GUIDE.md` — Guia completo de integração
- `SUPABASE_MIGRATION.md` — Migração para Supabase
- `public/models/README.md` — Setup do MediaPipe

---

## 🎯 Roadmap

- [x] Análise biomecânica real (MediaPipe)
- [x] Protocolo hormonal com cálculo automático
- [x] Visual premium baseado em screenshots
- [ ] Conquistas clicáveis com foto/vídeo
- [ ] CRUD completo em todas as telas
- [ ] IA contextual local (motor de regras)
- [ ] Backup/restore de dados
- [ ] Colaboração com treinadores
- [ ] Meet Day Mode (timer de tentativas)

---

## 📄 Licença

Proprietary — Ironpress Gold © 2025
