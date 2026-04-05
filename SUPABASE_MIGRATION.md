# 🚀 Migração para Supabase — Ironpress Gold

Este documento descreve a migração completa de localStorage/IndexedDB para Supabase.

---

## 📋 Estrutura de Dados Atual

### LocalStorage
- `ironpress_videos` → VideoRecord[]
- `ironpress_hormone_protocol` → HormoneWeek[]

### IndexedDB (Dexie)
- `media` → MediaRecord (Blobs de vídeos/imagens)
- `thumbnails` → ThumbnailRecord (Thumbnails gerados)
- `analysis` → AnalysisRecord (Resultados de análises biomecânicas)

---

## 🗄️ Schema Supabase

### 1. Tabela `videos`

```sql
CREATE TABLE videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  modality TEXT CHECK (modality IN ('RAW', 'EQUIPADO F8')),
  is_record BOOLEAN DEFAULT false,
  tags TEXT[],
  video_url TEXT, -- Supabase Storage URL
  thumbnail_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own videos"
  ON videos FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own videos"
  ON videos FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own videos"
  ON videos FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own videos"
  ON videos FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
```

### 2. Tabela `analysis_logs`

```sql
CREATE TABLE analysis_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
  video_title TEXT NOT NULL,
  score INT CHECK (score >= 0 AND score <= 100),
  metrics JSONB NOT NULL,
  flags TEXT[],
  strengths TEXT[],
  suggestions TEXT[],
  summary TEXT,
  gemini_insight TEXT,
  frames_analyzed INT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE analysis_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own analysis"
  ON analysis_logs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own analysis"
  ON analysis_logs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
```

### 3. Tabela `hormone_weeks`

```sql
CREATE TABLE hormone_weeks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  cycle_id TEXT NOT NULL,
  week_number INT NOT NULL,
  medications JSONB NOT NULL,
  total_mg_per_week NUMERIC(10, 2),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE hormone_weeks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own hormone data"
  ON hormone_weeks FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

### 4. Tabela `achievements`

```sql
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  date TEXT NOT NULL,
  location TEXT,
  weight_kg NUMERIC(6, 2),
  modality TEXT,
  notes TEXT,
  media_url TEXT, -- Supabase Storage
  thumbnail_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own achievements"
  ON achievements FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

---

## 📦 Supabase Storage Buckets

### 1. Bucket `videos`

```sql
-- Criar bucket público com RLS
INSERT INTO storage.buckets (id, name, public)
VALUES ('videos', 'videos', true);

-- Policy: usuários podem fazer upload de seus vídeos
CREATE POLICY "Users can upload own videos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'videos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Policy: todos podem visualizar vídeos públicos
CREATE POLICY "Anyone can view videos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'videos');
```

### 2. Bucket `media`

```sql
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true);

CREATE POLICY "Users can upload own media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'media' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Anyone can view media"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'media');
```

---

## 🔄 Migração de Código

### Substituir `src/services/storage/storageService.ts`

```typescript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

export const storageService: IStorageService = {
  async getVideos() {
    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data ?? [];
  },

  async saveVideo(video) {
    const { error } = await supabase
      .from('videos')
      .upsert({
        id: video.id,
        title: video.title,
        date: video.date,
        modality: video.modality,
        is_record: video.isRecord,
        tags: video.tags,
        user_id: (await supabase.auth.getUser()).data.user?.id,
      });

    if (error) throw error;
  },

  async deleteVideo(id) {
    const { error } = await supabase
      .from('videos')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // ... demais métodos seguem o mesmo padrão
};
```

### Upload de Vídeos para Storage

```typescript
async function uploadVideo(file: File, videoId: string) {
  const userId = (await supabase.auth.getUser()).data.user?.id;
  const filePath = `${userId}/${videoId}.${file.name.split('.').pop()}`;

  const { data, error } = await supabase.storage
    .from('videos')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
    });

  if (error) throw error;

  // Retornar URL pública
  const { data: { publicUrl } } = supabase.storage
    .from('videos')
    .getPublicUrl(filePath);

  return publicUrl;
}
```

---

## ✅ Checklist de Migração

- [ ] Criar schema no Supabase (tabelas + RLS)
- [ ] Criar buckets de storage
- [ ] Instalar `@supabase/supabase-js`
- [ ] Configurar `.env` com credenciais
- [ ] Substituir `storageService.ts`
- [ ] Migrar dados existentes do localStorage/IndexedDB
- [ ] Testar autenticação e permissões
- [ ] Remover dependência do Dexie (opcional, manter cache local)

---

## 🔐 Autenticação

Adicionar em `src/App.tsx`:

```typescript
import { useEffect, useState } from 'react';
import { supabase } from './services/supabase';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  if (!user) return <Login />;

  return <Dashboard />;
}
```

---

## 📝 Notas Importantes

1. **Blobs grandes**: Vídeos devem ir para Storage, não JSONB
2. **RLS é obrigatório**: Todas as tabelas devem ter políticas
3. **Índices**: Criar índices em `user_id`, `created_at`, `video_id`
4. **Backup local**: Manter Dexie como cache offline (PWA)

---

## 🚀 Deploy

Após migração completa:
1. Deploy no Lovable → Auto-detecta Supabase
2. Configurar variáveis de ambiente no dashboard
3. Testar em produção com dados reais
