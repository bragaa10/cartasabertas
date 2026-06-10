# Cartas para Ela — Diário de Amor Digital

"Cartas para Ela" é um diário de amor digital completo e profissional feito para escrever, publicar e gerir cartas românticas, além de administrar uma galeria de fotos e um hero carousel de forma interativa e dinâmica.

---

## 🚀 Como Iniciar Localmente

### 1. Clonar o projeto e instalar dependências
Após obter o código do projeto, abra o terminal na pasta raiz e execute:
```bash
npm install
```

### 2. Configurar Variáveis de Ambiente
Copie o ficheiro `.env.local.example` para `.env.local`:
```bash
cp .env.local.example .env.local
```
Abra o ficheiro `.env.local` e configure as variáveis:
- `NEXT_PUBLIC_SUPABASE_URL`: O URL do seu projeto Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: A chave anónima (anon/public) do seu projeto Supabase.
- `NEXT_PUBLIC_DATA_INICIO`: Data em formato `AAAA-MM-DD` que assinala o início do vosso namoro.
- `NEXT_PUBLIC_NOME_DELA`: O nome da sua namorada.
- `NEXT_PUBLIC_MEU_NOME`: O seu nome.

### 3. Iniciar o Servidor de Desenvolvimento
```bash
npm run dev
```
Abra [http://localhost:3000](http://localhost:3000) no seu navegador para visualizar o diário.

---

## 🛠️ Configuração da Base de Dados (Supabase)

Aceda ao painel do seu projeto no **Supabase** (https://supabase.com), abra o **SQL Editor** e execute as seguintes queries para criar as tabelas e políticas RLS (Row Level Security):

### 1. Criar Tabelas

```sql
-- Criar tabela de cartas
CREATE TABLE public.cartas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo TEXT NOT NULL,
    corpo TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'rascunho' CHECK (status IN ('publicada', 'rascunho')),
    foto_capa_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    published_at TIMESTAMPTZ
);

-- Criar tabela de fotos
CREATE TABLE public.fotos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    url TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    legenda TEXT,
    tipo TEXT NOT NULL CHECK (tipo IN ('carousel', 'galeria')),
    ordem INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);
```

### 2. Ativar Row Level Security (RLS)

```sql
ALTER TABLE public.cartas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fotos ENABLE ROW LEVEL SECURITY;
```

### 3. Criar Políticas RLS

```sql
-- Políticas para a tabela CARTAS
CREATE POLICY "Leitura pública de cartas publicadas" 
ON public.cartas FOR SELECT 
USING (status = 'publicada');

CREATE POLICY "Modificação apenas para autenticados" 
ON public.cartas FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Políticas para a tabela FOTOS
CREATE POLICY "Leitura pública de fotos" 
ON public.fotos FOR SELECT 
USING (true);

CREATE POLICY "Modificação apenas para autenticados" 
ON public.fotos FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);
```

---

## 📁 Supabase Storage

1. Aceda ao separador **Storage** no menu lateral do Supabase.
2. Crie um novo bucket público chamado **imagens**:
   - Clique em **Create Bucket**.
   - Defina o nome como `imagens`.
   - Ative a opção **Public bucket** (isto permite carregar as imagens e obter URLs públicas sem autenticação na leitura).
3. Nas configurações adicionais (opcional), limite o tamanho do ficheiro para **5MB** e defina os MIME types permitidos para:
   - `image/jpeg`
   - `image/png`
   - `image/webp`
   - `image/gif`

### Políticas de RLS do Storage

Execute o seguinte SQL para permitir leitura pública e apenas utilizadores autenticados alterarem ficheiros:

```sql
-- Permitir leitura pública dos ficheiros no bucket 'imagens'
CREATE POLICY "Leitura pública do storage" 
ON storage.objects FOR SELECT 
TO public 
USING (bucket_id = 'imagens');

-- Permitir carregamento e edição apenas para utilizadores autenticados
CREATE POLICY "Upload apenas para autenticados" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'imagens');

-- Permitir eliminação apenas para utilizadores autenticados
CREATE POLICY "Eliminar apenas para autenticados" 
ON storage.objects FOR DELETE 
TO authenticated 
USING (bucket_id = 'imagens');
```

---

## 💾 SQL de Seed (Exemplos de Dados)

Pode opcionalmente executar este SQL no **SQL Editor** do Supabase para ter dados iniciais de exemplo (use URLs de imagem reais se desejar):

```sql
-- Inserir 2 cartas de exemplo
INSERT INTO public.cartas (titulo, corpo, slug, status, foto_capa_url, published_at)
VALUES 
('O início de tudo', 'Este é o primeiro registo no nosso diário digital. Lembro-me exatamente do dia em que começámos a falar...', 'o-inicio-de-tudo', 'publicada', 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&q=80&w=800', now()),
('Promessa de amor', 'Prometo estar sempre aqui para te apoiar em cada etapa da tua vida. És o meu porto seguro...', 'promessa-de-amor', 'publicada', null, now());

-- Inserir 2 fotos de exemplo (uma no carousel, outra na galeria)
INSERT INTO public.fotos (url, storage_path, legenda, tipo, ordem)
VALUES 
('https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&q=80&w=800', 'carousel/seed-carousel.jpg', 'O melhor abraço do mundo ❤️', 'carousel', 1),
('https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=80&w=800', 'galeria/seed-galeria.jpg', 'As nossas viagens preferidas.', 'galeria', 0);
```

---

## 🔐 Como Aceder ao Admin e Fazer Login

1. No Supabase, aceda a **Authentication > Users** e clique em **Add User > Create User** para criar uma conta com E-mail e Palavra-passe.
2. No seu site, aceda ao URL `/admin` ou clique no pequeno ícone de cadeado no canto superior direito da página.
3. Introduza as credenciais criadas para iniciar sessão e aceder ao painel.
4. No painel de administração, poderá:
   - Escrever e gerir Cartas de Amor (incluindo imagens de capa e salvar rascunhos).
   - Fazer upload de múltiplas fotos para o Carousel (reordenáveis por número).
   - Adicionar e legendar fotos na Galeria de Recordações.

---

## ☁️ Deploy na Vercel

1. Publique o código num repositório privado no **GitHub**.
2. Conecte o repositório na **Vercel** (https://vercel.com).
3. Adicione as mesmas variáveis de ambiente configuradas no `.env.local` na secção **Environment Variables** da Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_DATA_INICIO`
   - `NEXT_PUBLIC_NOME_DELA`
   - `NEXT_PUBLIC_MEU_NOME`
4. Clique em **Deploy**! A Vercel configurará e hospedará o seu site automaticamente.
