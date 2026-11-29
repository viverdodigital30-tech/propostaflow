# Conectar Supabase e colocar o PropostaFlow no ar

O PropostaFlow funciona em **modo híbrido**:
- **Sem variáveis `.env.local`:** roda 100% no navegador (`localStorage`), ideal para testar, personalizar e demonstrar.
- **Com Supabase configurado:** ativa automaticamente login por e-mail/senha, isolamento multi-empresa no PostgreSQL (Row Level Security) e upload real de logotipos no Supabase Storage.

## 1. Criar o projeto no Supabase (gratuito para começar)

1. Acesse [supabase.com](https://supabase.com) e crie um novo projeto.
2. No menu lateral do projeto, abra **SQL Editor**.
3. Copie todo o conteúdo do arquivo `supabase/schema.sql` deste repositório, cole no editor e clique em **Run**.
   - Isso cria as tabelas `empresas`, `clientes`, `servicos`, `modelos` e `propostas`, ativa o isolamento por usuário (`RLS`) e cria o bucket `logos`.
4. Em **Authentication → Providers → Email**, confirme que o provedor **Email** está habilitado.

## 2. Configurar as chaves localmente

1. No Supabase, abra **Project Settings → API**.
2. Copie:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon / public key** (`VITE_SUPABASE_ANON_KEY`)
3. Crie o arquivo `.env.local` na raiz deste projeto (baseado em `.env.example`):

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-aqui
```

4. Reinicie o servidor local (`npm run dev`). A tela de **Login / Cadastro** passará a aparecer automaticamente e os dados serão salvos na nuvem.

## 3. Publicar no ar (Vercel ou Cloudflare Pages)

1. Suba o projeto para um repositório no GitHub.
2. Conecte o repositório na **Vercel** (ou **Cloudflare Pages**):
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
3. Adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` em **Environment Variables** no painel da hospedagem.
4. Faça o deploy e adicione a URL publicada em **Supabase → Authentication → URL Configuration → Site URL**.
