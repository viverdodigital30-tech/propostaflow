# Primeiros ajustes: Gerador de propostas comerciais

## Sua primeira tarefa útil

Troque o cliente de exemplo, inclua um serviço e confira o total e as pendências antes de gerar o PDF.

Use dados de teste nesta primeira volta. Uma tela com exemplos não representa dados reais do seu negócio.

## Três pedidos para evoluir

Abra esta pasta no Claude Code, Cursor ou Codex. Faça um pedido por vez e confira o resultado antes de seguir. No Builder, copie o pedido para revisar e enviar quando estiver pronto.

### 1. Uma proposta com minha marca

Ajuste a proposta à minha marca, serviços e linguagem. Inclua os dados comerciais da empresa e preserve o cálculo dos itens.

### 2. Acompanhar cada proposta

Crie uma lista de propostas com validade, responsável, próxima conversa e situação: rascunho, enviada, aceita ou recusada. Não marque como enviada ao apenas gerar o PDF.

### 3. Cobrar após o aceite

Prepare uma integração com meu conector Asaas para criar uma cobrança a partir de uma proposta aceita. Mostre cliente, valor e vencimento e peça confirmação antes de emitir.

## Um teste depois de cada mudança

1. Repita a primeira tarefa útil com um registro de teste e confira campos, totais e situação.
2. Tente salvar sem um campo obrigatório: a tela deve explicar o que falta e conservar o restante do formulário.
3. Quando o sistema disser que salvou, recarregue a mesma página. O cadastro local deve continuar disponível; uma consulta de integração pode ser temporária.
4. Confira o que o botão realmente faz. Abrir uma mensagem ou preparar um rascunho não comprova envio. Teste qualquer integração antes de usá-la com clientes.
5. Rode `npm run build` e corrija os erros antes de publicar uma versão modificada.

## O que este download leva

O cadastro local funciona no seu navegador. Conectores, I.A e sincronização do Builder precisam de outra configuração para funcionar fora dele.

- É uma cópia do código, com exemplos que fazem parte dele. Não é um backup dos registros, contas, créditos ou autorizações guardados no Builder.
- Os registros criados localmente ficam neste navegador e endereço. Cada projeto/modelo tem seu próprio espaço. Limpar os dados do site remove esses cadastros; outro navegador, computador ou porta não compartilha o mesmo armazenamento.
- Downloads da mesma origem usam o mesmo espaço local. Downloads sem origem conhecida ganham uma identidade própria. Dados de versões antigas com armazenamento compartilhado não são copiados automaticamente.
- O visual carrega o Tailwind pela internet. Conexões e I.A do SDK local exibem um aviso; configurar outra integração exige seu próprio acesso.
- Alterações feitas nesta pasta não voltam automaticamente ao Builder. Para continuar lá com a versão local modificada, importe seu código primeiro.

## Aprender e continuar

- Formação [7 Níveis de Claude](https://app.nucleodeia.com/trilhas/claude): aprenda a pedir, revisar e testar suas alterações. O acesso à formação é conferido pela sua conta.
- [Voltar ao projeto ou modelo no Builder](https://app.nucleodeia.com/estudio/novo?aula=f008bdbb-db68-435d-bcad-13d55f9cccfa). Os pedidos ficam para revisão; abrir o link não envia uma edição automaticamente.
- Entre com **sua própria conta**. Este ZIP não concede acesso ao projeto de outra pessoa, à formação, a conectores ou ao saldo de créditos. Não compartilhe senhas nem chaves no código.

O passo a passo para instalar e rodar está em [LEIA-ME.md](./LEIA-ME.md).
