# Gerador de propostas comerciais

I.A que cria propostas personalizadas para cada cliente em minutos, com linguagem profissional.

Sistema feito no Builder do Núcleo de I.A. Este arquivo explica como rodar, o que tem dentro, como mudar e como colocar no ar.

## Do zero ao sistema rodando

1. Descompacte este ZIP numa pasta do seu computador.
2. Instale o Node.js, versão 20 ou mais nova (https://nodejs.org, a versão LTS). É uma vez só.
3. Abra o terminal nesta pasta:
   - no Mac: clique com o botão direito na pasta, depois em Serviços, Novo Terminal na Pasta;
   - no Windows: abra a pasta, clique na barra de endereço, escreva `cmd` e aperte Enter.
4. Rode `npm install`. Ele baixa o que o sistema precisa (só na primeira vez).
5. Rode `npm run dev` e abra no navegador o endereço que aparecer (normalmente http://localhost:5173).

Com a tela aberta, siga [PRIMEIROS-AJUSTES.md](./PRIMEIROS-AJUSTES.md): primeira tarefa útil, três pedidos de personalização e um teste antes de usar no negócio.

## O que tem dentro

- `src/App.tsx`: a tela principal, por onde o sistema começa.
- `src/components/`: as peças da tela (botões, cartões, formulários).
- `src/lib/`: as regras e os dados de exemplo.
- `src/telas/`: as telas do sistema.
- `src/nucleo.ts`: onde o sistema guarda os dados. Fora do Builder, fica tudo guardado no seu navegador.
- `index.html`, `package.json`, `vite.config.ts` e `tsconfig.json`: o que faz o projeto rodar. Não precisa mexer.

## Como mudar o sistema

- **Com I.A no seu computador:** abra esta pasta no Claude Code, no Cursor ou no Codex e peça em português, do jeito que você pediria pra uma pessoa ("muda a cor do botão principal pra verde", "coloca um campo de telefone no cadastro").
- **No Builder do Núcleo de I.A:** os botões de adaptação voltam a [este sistema ou sua base](https://app.nucleodeia.com/estudio/novo?aula=f008bdbb-db68-435d-bcad-13d55f9cccfa) e colocam a sugestão no campo para você revisar antes de enviar.
- As alterações feitas nesta pasta não são sincronizadas com o Builder. Para levar a versão local modificada, importe o código antes de pedir uma adaptação.

## O que muda fora do Builder

- Os dados ficam guardados só neste navegador. Os dados que você cadastrou no Builder não vêm junto.
- Cada projeto ou modelo tem seu próprio espaço de dados, mesmo no mesmo localhost. Baixar novamente a mesma origem preserva esse espaço; limpar o navegador ou trocar o endereço/porta não preserva os dados.
- Downloads antigos usavam um espaço compartilhado. Esses dados não são importados automaticamente para evitar misturar sistemas. Um ZIP sem origem conhecida tem identidade própria a cada download.
- Se os dados locais estiverem ilegíveis ou o navegador bloquear o armazenamento, o sistema interrompe a leitura e a gravação. Preserve uma cópia do armazenamento antes de tentar recuperá-lo; apagar os dados do navegador remove os cadastros.
- As imagens enviadas também ficam guardadas no navegador.
- As conexões com outros serviços e a I.A do sistema só funcionam dentro do Builder. Aqui elas mostram um aviso.
- O visual usa o Tailwind pela internet (cdn.tailwindcss.com), igual ao Builder.
- Pra guardar os dados num servidor de verdade fora do Builder, troque o `src/nucleo.ts` por um banco de dados. Peça pra I.A: "troque o nucleo.ts por um banco no Supabase".

## Colocar no ar

1. Rode `npm run build`. Ele gera a pasta `dist`, que é o site pronto.
2. Suba essa pasta numa hospedagem de site, como Vercel, Netlify ou Cloudflare Pages. Na Vercel, por exemplo: Add New, Project, envie o projeto e deixe o comando `npm run build` com a pasta `dist`.
