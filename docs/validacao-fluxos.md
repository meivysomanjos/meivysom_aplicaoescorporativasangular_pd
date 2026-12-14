# Validação dos fluxos principais

Este documento mostra como cada fluxo da aplicação foi validado e onde está a evidência. Atende à rubrica 4.4 (validar os principais fluxos).

## Estratégia de testes

| Nível | O que testa | Onde |
|---|---|---|
| Unitário | Serviços, stores, guardas, interceptors, validador, utilitário de busca e componentes isolados | `*.spec.ts` ao lado do código |
| Integração | Aplicação inteira (rotas, guardas, interceptors, stores, formulários e templates), com um servidor em memória no lugar do `json-server` | `src/app/integration/` |
| Navegador real | Conferência dos fluxos de leitura e da interface em Edge, com axe-core | Execução manual com script temporário (não faz parte do repositório) |

O servidor em memória está em `src/app/core/testing/backend-falso.ts`. Ele responde a listar, buscar por id, criar, alterar, excluir e conferir credenciais. Por isso os testes de integração exercitam o mesmo código que roda no navegador, e a única peça trocada é o servidor.

Comando: `ng test` (Vitest). Resultado atual: 34 arquivos, 128 testes passando.

## Fluxos validados

| # | Fluxo | Integração (arquivo: caso) | Navegador real |
|---|---|---|---|
| 1 | Sem sessão, qualquer rota vai para `/login` | `fluxo-login`: redirecionar quem não está autenticado | Sim |
| 2 | Senha errada mostra mensagem e não cria sessão | `fluxo-login`: recusar senha errada | Sim |
| 3 | Login válido leva ao dashboard com dados da API e envia o token | `fluxo-login`: entrar e mostrar o dashboard | Sim |
| 4 | Quem já está logado não vê o login | `fluxo-login`: mandar quem já está logado | Sim |
| 5 | Sair limpa a sessão e volta a exigir login | `fluxo-login`: sair e limpar a sessão | Sim |
| 6 | Criar tarefa pelo formulário e ver na lista | `fluxo-tarefas`: criar uma tarefa | Não (grava dados) |
| 7 | Formulário inválido não envia e mostra os erros | `fluxo-tarefas`, `fluxo-usuarios`: formulário inválido, e-mail inválido | Não |
| 8 | Editar tarefa carregando os valores atuais | `fluxo-tarefas`: editar | Não |
| 9 | Avançar status no dashboard e ver na lista | `fluxo-tarefas`: refletir o status | Não |
| 10 | Excluir com confirmação, e manter ao cancelar | `fluxo-tarefas`: excluir, cancelar a exclusão | Não |
| 11 | Detalhe de tarefa e de usuário (rota dinâmica) | `fluxo-tarefas`, `fluxo-usuarios`: detalhe | Parcial (404) |
| 12 | Registro inexistente leva à 404 | `fluxo-tarefas`, `fluxo-usuarios`: 404 | Sim |
| 13 | Sair de formulário alterado pede confirmação e permite ficar | `fluxo-tarefas`: pedir confirmação | Sim |
| 14 | Cadastrar usuário e ver na tabela | `fluxo-usuarios`: cadastrar | Não (grava dados) |
| 15 | Busca com atraso na tabela | `fluxo-usuarios`: filtrar com atraso | Não |
| 16 | Excluir usuário reflete nas tarefas ("Sem responsável") | `fluxo-usuarios`: excluir o usuário | Não |
| 17 | API com problema mostra erro e "Tentar novamente" | `fluxo-usuarios`: falha da API | Não |
| 18 | Menu em gaveta no celular, que fecha ao navegar | `layout-principal.spec` | Sim |

Os fluxos que gravam dados não foram repetidos no navegador para não alterar o `db.json` em uso. Eles estão cobertos pela integração.

## Navegador real: resultado (13 verificações)
Todas passaram: redirecionamento sem sessão, senha errada, login válido, carga do dashboard (4 cartões e 4 tarefas), login bloqueado para logado, 404 por id inexistente e por endereço desconhecido, diálogo ao sair de formulário alterado, formulário mantido ao cancelar, botão de menu no celular, gaveta sem violações de acessibilidade, gaveta fechando ao navegar, e logout.

Interface: 7 telas em 360, 768 e 1440 px, sem violações do axe (WCAG 2 A/AA e 2.1 A/AA) e sem rolagem horizontal.

## Os testes detectam falhas?
Para conferir, foi introduzida uma falha de propósito: a guarda de autenticação foi desativada na rota principal. Três testes falharam (um de rotas e dois de login), e o código foi restaurado em seguida.

## Defeitos encontrados durante a validação
| Defeito | Como apareceu | Correção |
|---|---|---|
| Menu lateral com cerca de 360 px no desktop | Captura de tela | Largura definida pela variável do Material |
| Barra superior sem a cor do tema | Captura de tela | Variáveis CSS do toolbar |
| Botão "Excluir" cortado no celular | Captura de tela em 360 px | Botões empilhados em telas pequenas |
| Testes de exclusão passavam sem o diálogo responder | Falha ao tornar o teste mais rígido | Helper espera o diálogo abrir e fechar |
| `ng build` falhava (`vi` não existe fora dos testes) | Build rodado depois de os testes passarem | Pasta `core/testing` excluída do `tsconfig.app.json` |

## Limites
- Não há testes de ponta a ponta automatizados no repositório; a verificação no navegador foi manual.
- O login é simulado (senha em texto no `db.json`) e serve só para o contexto acadêmico.
- Fontes e ícones do Material vêm da internet.