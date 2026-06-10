-- ============================================================================
-- "Cartas para Ela" — SCRIPT DE BANCO DE DADOS (SUPABASE SQL EDITOR)
-- Copie e cole este código no SQL Editor do seu projeto Supabase.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. CRIAÇÃO DAS TABELAS
-- ----------------------------------------------------------------------------

-- Tabela de cartas
CREATE TABLE IF NOT EXISTS public.cartas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo TEXT NOT NULL,
    corpo TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'rascunho' CHECK (status IN ('publicada', 'rascunho')),
    foto_capa_url TEXT,
    unlock_date TIMESTAMPTZ,  -- Se definido, a carta só pode ser lida após esta data
    created_at TIMESTAMPTZ DEFAULT now(),
    published_at TIMESTAMPTZ
);

-- Tabela de fotos (carousel e galeria)
CREATE TABLE IF NOT EXISTS public.fotos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    url TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    legenda TEXT,
    tipo TEXT NOT NULL CHECK (tipo IN ('carousel', 'galeria')),
    ordem INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Tabela de marcos (timeline do relacionamento)
CREATE TABLE IF NOT EXISTS public.marcos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo TEXT NOT NULL,
    descricao TEXT,
    data DATE NOT NULL,
    foto_url TEXT,
    emoji TEXT DEFAULT '❤️',
    ordem INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Tabela de datas especiais (contagens regressivas)
CREATE TABLE IF NOT EXISTS public.datas_especiais (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome TEXT NOT NULL,
    data DATE NOT NULL,
    emoji TEXT DEFAULT '🎉',
    recorrente BOOLEAN DEFAULT false,  -- Se true, repete anualmente
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 2. HABILITAR ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.cartas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fotos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marcos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.datas_especiais ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 3. POLÍTICAS DE SEGURANÇA (RLS)
-- ----------------------------------------------------------------------------

-- Políticas para a tabela "cartas"
DROP POLICY IF EXISTS "Leitura pública de cartas publicadas" ON public.cartas;
CREATE POLICY "Leitura pública de cartas publicadas" 
ON public.cartas FOR SELECT 
USING (status = 'publicada');

DROP POLICY IF EXISTS "Modificação apenas para autenticados" ON public.cartas;
CREATE POLICY "Modificação apenas para autenticados" 
ON public.cartas FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Políticas para a tabela "fotos"
DROP POLICY IF EXISTS "Leitura pública de fotos" ON public.fotos;
CREATE POLICY "Leitura pública de fotos" 
ON public.fotos FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Modificação apenas para autenticados" ON public.fotos;
CREATE POLICY "Modificação apenas para autenticados" 
ON public.fotos FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Políticas para a tabela "marcos"
DROP POLICY IF EXISTS "Leitura pública de marcos" ON public.marcos;
CREATE POLICY "Leitura pública de marcos" 
ON public.marcos FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Modificação apenas para autenticados" ON public.marcos;
CREATE POLICY "Modificação apenas para autenticados" 
ON public.marcos FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Políticas para a tabela "datas_especiais"
DROP POLICY IF EXISTS "Leitura pública de datas especiais" ON public.datas_especiais;
CREATE POLICY "Leitura pública de datas especiais" 
ON public.datas_especiais FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Modificação apenas para autenticados" ON public.datas_especiais;
CREATE POLICY "Modificação apenas para autenticados" 
ON public.datas_especiais FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 4. POLÍTICAS PARA O STORAGE (BUCKET "imagens")
-- ----------------------------------------------------------------------------

-- Criar o bucket público "imagens" se não existir
INSERT INTO storage.buckets (id, name, public)
VALUES ('imagens', 'imagens', true)
ON CONFLICT (id) DO NOTHING;

-- Permitir leitura pública de arquivos do bucket 'imagens'
DROP POLICY IF EXISTS "Leitura pública do storage" ON storage.objects;
CREATE POLICY "Leitura pública do storage" 
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'imagens');

-- Permitir uploads apenas para utilizadores autenticados
DROP POLICY IF EXISTS "Upload apenas para autenticados" ON storage.objects;
CREATE POLICY "Upload apenas para autenticados" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'imagens');

-- Permitir eliminação apenas para utilizadores autenticados
DROP POLICY IF EXISTS "Eliminar apenas para autenticados" ON storage.objects;
CREATE POLICY "Eliminar apenas para autenticados" 
ON storage.objects FOR DELETE 
TO authenticated 
USING (bucket_id = 'imagens');


-- Tabela de músicas (rádio digital)
CREATE TABLE IF NOT EXISTS public.musicas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo TEXT NOT NULL,
    url TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Habilitar RLS para músicas
ALTER TABLE public.musicas ENABLE ROW LEVEL SECURITY;

-- Políticas para a tabela "musicas"
DROP POLICY IF EXISTS "Leitura pública de músicas" ON public.musicas;
CREATE POLICY "Leitura pública de músicas" 
ON public.musicas FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Modificação de músicas apenas para autenticados" ON public.musicas;
CREATE POLICY "Modificação de músicas apenas para autenticados" 
ON public.musicas FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- 6. POLÍTICAS PARA O STORAGE (BUCKET "musicas")
-- ----------------------------------------------------------------------------

-- Criar o bucket público "musicas" se não existir
INSERT INTO storage.buckets (id, name, public)
VALUES ('musicas', 'musicas', true)
ON CONFLICT (id) DO NOTHING;

-- Permitir leitura pública de arquivos do bucket 'musicas'
DROP POLICY IF EXISTS "Leitura pública de musicas" ON storage.objects;
CREATE POLICY "Leitura pública de musicas" 
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'musicas');

-- Permitir uploads no bucket 'musicas' apenas para utilizadores autenticados
DROP POLICY IF EXISTS "Upload de musicas apenas para autenticados" ON storage.objects;
CREATE POLICY "Upload de musicas apenas para autenticados" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'musicas');

-- Permitir eliminação no bucket 'musicas' apenas para utilizadores autenticados
DROP POLICY IF EXISTS "Eliminar musicas apenas para autenticados" ON storage.objects;
CREATE POLICY "Eliminar musicas apenas para autenticados" 
ON storage.objects FOR DELETE 
TO authenticated 
USING (bucket_id = 'musicas');


