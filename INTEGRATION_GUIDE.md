# 📘 Guia de Integração — Ironpress Gold

Instruções para integrar as novas funcionalidades ao projeto existente.

---

## ✅ TAREFA 1: Análise Biomecânica Real (MediaPipe) — IMPLEMENTADA

### O que foi adicionado:

1. **Serviços de análise**:
   - `src/services/db/db.ts` — IndexedDB com Dexie (armazenamento de Blobs e análises)
   - `src/services/biomech/poseLandmarkerService.ts` — Singleton do MediaPipe Pose
   - `src/services/biomech/videoSampler.ts` — Processamento frame-a-frame
   - `src/services/biomech/benchMetrics.ts` — Cálculo de métricas (ângulos, simetria, pausa)
   - `src/services/biomech/reportBuilder.ts` — Geração de relatório com nota 0-100

2. **Componente de análise**:
   - `src/components/biomech/BiomechAnalysisPanelV2.tsx` — Interface completa com upload, processamento e resultados

3. **Integração**:
   - Atualizado `src/pages/Videos.tsx` para usar `BiomechAnalysisPanelV2`

### Como testar:

1. **Baixar modelo MediaPipe**:
   ```bash
   cd public/models
   wget https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task
   ```

2. **Executar o projeto**:
   ```bash
   npm run dev
   ```

3. **Testar análise**:
   - Ir em **Vídeos**
   - Clicar em qualquer vídeo → **Analisar**
   - Fazer upload de um vídeo de supino (MP4, MOV, WebM)
   - Aguardar processamento (pode demorar 10-30s dependendo da duração)
   - Visualizar relatório com score, flags, sugestões

### Pontos importantes:

- **Câmera lateral ou 45°**: A análise é mais precisa com visão lateral
- **Iluminação**: Boa iluminação melhora a detecção dos landmarks
- **Duração**: Vídeos de 5-15s são ideais (análise mais rápida)
- **Processamento**: Usa GPU quando disponível (via WebGL)

### Limitações conhecidas:

- Modelo `lite` tem precisão moderada (para produção, use `heavy`)
- Análise é estimada, não substitui avaliação presencial
- Funciona apenas em navegadores modernos (Chrome, Edge, Safari)

---

## ✅ TAREFA 2: Protocolo Hormonal com Cálculo Automático — IMPLEMENTADA

### O que foi adicionado:

1. **Componente de protocolo**:
   - `src/components/hormone/HormoneProtocol.tsx` — CRUD completo de ciclos hormonais

2. **Funcionalidades**:
   - Adicionar semanas ao ciclo
   - Adicionar/editar/excluir medicamentos por semana
   - Cálculo automático: `mg/semana = concentração × dose × frequência`
   - Total do ciclo em destaque dourado
   - Duplicar semana anterior (facilita preenchimento)
   - Persistência em localStorage

3. **Integração**:
   - Adicionado em `src/pages/Health.tsx` com sistema de tabs (Saúde | Protocolo)

### Como testar:

1. Ir em **Saúde** → Aba **Protocolo**
2. Clicar em **Nova Semana**
3. Adicionar medicamento (ex: Testosterona Cipionato, 200mg/ml, 1ml, 2x/sem)
4. Verificar cálculo automático (200 × 1 × 2 = 400mg/sem)
5. Duplicar semana para ciclos progressivos
6. Total do ciclo é exibido no topo

### Campos do medicamento:

- **Nome**: Ex: "Testosterona Cipionato"
- **Concentração**: Valor numérico + unidade (mg/ml ou mg/tab)
- **Dose**: Quantidade administrada por aplicação
- **Frequência/semana**: Quantas vezes por semana

### Exemplo de uso:

```
Semana 1:
  - Testosterona Cipionato: 200mg/ml, 1ml, 2x/sem = 400mg/sem
  - Trembolona Acetato: 100mg/ml, 0.5ml, 3x/sem = 150mg/sem
  Total: 550mg/sem

Semana 2: (duplicar semana 1)
  - Mesmos medicamentos...
```

---

## 🎨 Melhorias Visuais Aplicadas (Baseadas nas Screenshots)

### Mudanças no design system:

1. **Fundo mais escuro**:
   - `--surface-0: #0A0A0A` (antes: #050505)
   - `--surface-2: #1A1A1A` (cards principais)

2. **Tipografia mais impactante**:
   - Títulos em MAIÚSCULAS com `tracking-[0.15em]`
   - Font-weight mais pesado (bold → black)
   - Ícones dourados ao lado dos headers

3. **Cards com hierarquia**:
   - Border `#2A2A2A` mais sutil
   - Padding aumentado para 16-20px
   - Sombras douradas apenas em elementos importantes

4. **Cores de status ajustadas**:
   - Verde: `#10B981` (mais vibrante)
   - Laranja alerta: `#F59E0B` (mais suave)

5. **Elementos interativos**:
   - Inputs com fundo `#0A0A0A` e borda `#2A2A2A`
   - Hover states mais evidentes
   - Transições suaves (0.3s)

### Componentes atualizados:

- `src/index.css` — Design system global
- `src/pages/Health.tsx` — Visual aprimorado com tabs
- `src/components/biomech/BiomechAnalysisPanelV2.tsx` — Interface moderna
- `src/components/hormone/HormoneProtocol.tsx` — Cards e modais polidos

---

## 🚧 Próximos Passos (Não Implementados)

### TAREFA 3: Conquistas Clicáveis com Foto/Vídeo
- [ ] Criar `src/components/achievements/AchievementModal.tsx`
- [ ] Adicionar upload de mídia ao clicar em conquista
- [ ] Salvar Blobs no IndexedDB
- [ ] Exibir linha do tempo no Dashboard

### TAREFA 4: CRUD Completo em Todas as Telas
- [ ] Treinos: adicionar/editar/excluir linhas
- [ ] Suplementos: CRUD completo
- [ ] Campeonatos: gerenciar tentativas (abertura, 2ª, 3ª)

### TAREFA 5: IA Contextual Local (Motor de Regras)
- [ ] Criar `src/services/coachAI/ruleEngine.ts`
- [ ] Implementar regras heurísticas baseadas em dados
- [ ] Integrar com chat existente (substituir Gemini mock)

### TAREFA 6: Persistência e Backup
- [ ] Solicitar `navigator.storage.persist()`
- [ ] Implementar export/import de dados (JSON)
- [ ] Opcional: exportar mídia em ZIP

### TAREFA 7: Colaboração com Treinadores
- [ ] Dois perfis: Coach Técnico + Coach Programação
- [ ] Códigos de acesso separados
- [ ] Meet Day Mode (timer de 1min para tentativas)

---

## 🔧 Troubleshooting

### Erro: "Failed to load model"
- Verificar se `pose_landmarker_lite.task` está em `public/models/`
- Conferir URL no console (deve ser `/models/pose_landmarker_lite.task`)
- Tentar limpar cache do navegador

### Análise muito lenta
- Reduzir `SAMPLE_INTERVAL` em `videoSampler.ts` (processar menos frames)
- Usar vídeos mais curtos (5-10s)
- Garantir que GPU está habilitada no navegador

### Dados não persistem
- Verificar se `localStorage` está habilitado
- Conferir quota de IndexedDB (navegador pode limitar)
- Usar `navigator.storage.persist()` para garantir persistência

### Visual não corresponde às screenshots
- Limpar cache CSS (Ctrl+Shift+R)
- Verificar se `index.css` foi atualizado
- Conferir console para erros de Tailwind

---

## 📦 Dependências Adicionadas

```json
{
  "@mediapipe/tasks-vision": "^0.10.34",
  "dexie": "^4.0.11"
}
```

Já instaladas via `npm install`.

---

## 🎯 Prioridades de Desenvolvimento

1. ✅ **TAREFA 1** (Biomecânica MediaPipe) — CONCLUÍDA
2. ✅ **TAREFA 2** (Protocolo Hormonal) — CONCLUÍDA
3. 🔄 **TAREFA 5** (IA Local) — Alta prioridade
4. 🔄 **TAREFA 3** (Conquistas) — Média prioridade
5. 🔄 **TAREFA 4** (CRUD completo) — Média prioridade
6. 🔄 **TAREFA 6** (Backup) — Baixa prioridade
7. 🔄 **TAREFA 7** (Treinadores) — Baixa prioridade

---

## 📚 Referências

- [MediaPipe Pose](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker)
- [Dexie.js](https://dexie.org/)
- [Regras GPC](https://globalpc.ca/rules)
- [Supabase Docs](https://supabase.com/docs)

---

## ✉️ Suporte

Em caso de dúvidas:
1. Consultar comentários no código (inline)
2. Verificar `SUPABASE_MIGRATION.md` para migração futura
3. Revisar `public/models/README.md` para setup do MediaPipe
