# Drawers de compra e finalização

## Objetivo
Reproduzir o fluxo visual enviado sem alterar o restante do tema da loja.

## Implementação
- Fazer os botões de compra dos cards abrirem um drawer lateral de produto, mantendo imagem, nome, preço, quantidade e opções reais cadastradas.
- Manter os dois comandos do drawer: adicionar à sacola e compra rápida; ambos respeitam letra/tamanho obrigatório. Compra rápida adiciona o item e abre a sacola.
- Refazer o drawer da sacola conforme a referência, com itens, opções escolhidas, quantidades, preços, total e botão “Garantir meu pedido”.
- Incluir um order bump no rodapé da sacola usando um produto real da mesma loja que ainda não esteja no carrinho, com ação “Levar junto”.
- Ao clicar em “Garantir meu pedido”, abrir um popup para nome, WhatsApp, e-mail opcional, forma de pagamento e observação.
- O botão final do popup registra o pedido, preserva variantes e estoque, e redireciona para o WhatsApp com todos os dados.
- Ajustar desktop e mobile para que drawers, fundo escurecido, rolagem e fechamento sigam as proporções das capturas.

## Validação
- Conferir visualmente em desktop e celular.
- Testar produto sem opção, produto com letra/tamanho, order bump, alteração de quantidade e finalização.
- Confirmar que a opção escolhida aparece no pedido e na mensagem do WhatsApp.
