# Landing, login e painel claramente identificados

## Objetivo
Transformar a entrada do sistema em uma landing page real da Lojora e deixar `/auth` e `/painel` visualmente reconhecíveis como áreas do SaaS, sem alterar o template público usado pelas lojas em `/loja/{slug}`.

## Alterações
- Reconstruir `/` como landing page completa da plataforma, com apresentação clara da Lojora, chamada para criar loja, benefícios, funcionamento, exemplo visual do catálogo e acesso ao login.
- Reestruturar `/auth` com título explícito “Área do lojista”, abas visíveis para entrar/criar conta e contexto visual próprio de autenticação.
- Ajustar o shell compartilhado para exibir a marca Lojora e navegação da plataforma, mantendo elementos visuais inspirados no `/index.html` sem fingir que login e painel são uma loja.
- Melhorar o topo de `/painel` para mostrar que é o dashboard administrativo, com navegação interna, status da loja, acesso à vitrine e saída segura.
- Preservar integralmente as rotas e o HTML das vitrines; nenhuma mudança em `/loja/{slug}`, páginas de produto ou no template global.

## Validação
- Conferir landing, login e painel em viewport de celular.
- Confirmar que os CTAs levam às rotas corretas e que a vitrine existente permanece intacta.
- Verificar títulos, descrições e ausência de erros no navegador.

## Detalhes técnicos
- Alterações somente em componentes React de apresentação e rotas do SaaS.
- Uso dos componentes e tokens existentes; sem mudanças no banco, autenticação ou regras de negócio.
