# Painel de Usuários e Tarefas

Aplicação Angular 21 para gerenciar usuários e tarefas, com login, dashboard, CRUD, formulários reativos e estado com signals. A API é simulada com `json-server`.

## Tecnologias

- Angular 21 (standalone components, signals, lazy loading)
- Angular Material + Tailwind CSS 4
- NgRx Signals (`@ngrx/signals`) para stores
- RxJS + HttpClient
- json-server (API falsa) e Vitest (testes)

## O que precisa para rodar

Requisitos: Node.js 20+ e npm.

Use **dois terminais**, na raiz do projeto:

```bash
npm install

# Terminal 1: API falsa em http://localhost:3000
npm run api

# Terminal 2: aplicação em http://localhost:4200
npm start
```

Login de teste (definido em `db.json`, coleção `credentials`):

| E-mail | Senha |
|---|---|
| ana@exemplo.com | 123456 |
| bruno@exemplo.com | 123456 |

> Sem a API rodando, o login e as listagens não funcionam. A URL da API fica em `src/app/core/config/api.config.ts`.

## Scripts

| Comando | Para que serve |
|---|---|
| `npm start` | Sobe o front em modo desenvolvimento |
| `npm run api` | Sobe o `json-server` na porta 3000 |
| `npm run build` | Gera o build de produção em `dist/` |
| `npm test` | Roda os testes (Vitest) |

## Como rodar os testes

```bash
npm test
```

- **Unitários:** arquivos `*.spec.ts` ao lado do código (serviços, stores, guardas, interceptors, componentes).
- **Integração:** `src/app/integration/` (login, usuários e tarefas), usando um servidor em memória (`src/app/core/testing/backend-falso.ts`). Não precisa do `json-server` rodando.
- Detalhes dos fluxos validados: [docs/validacao-fluxos.md](docs/validacao-fluxos.md).

## Estrutura do projeto

```
src/
  main.ts
  app/                                # inicia a aplicação e guarda o que é global
    app.ts, app.config.ts, app.routes.ts
    layout/
      default/                        # LayoutPrincipal (toolbar + menu)
    core/
      config/                         # URL da API
      models/                         # Usuario, Tarefa, Sessao, TarefaExibida
      services/                       # AutenticacaoServico, NotificacaoServico,
                                      # UsuarioApiServico, TarefaApiServico
      stores/                         # UsuariosStore, TarefasStore (NgRx Signals)
      guards/                         # autenticação, formulário alterado,
                                      # registro existente
      interceptors/                   # token, erro HTTP
      testing/                        # backend falso e dados para testes
    integration/                      # testes de integração dos fluxos
  shared/                             # reutilizáveis, sem regra de negócio
    components/                       # CampoBusca, CartaoResumo, DialogoConfirmacao,
                                      # EstadoVazio, IndicadorCarregando, ItemTarefa,
                                      # MensagemErro, SeloStatus
    utils/                            # filtro com atraso (debounce)
    validators/                       # semEspacosVazios
  features/                           # uma pasta por funcionalidade (lazy loading)
    auth/                             # PageLogin
    dashboard/                        # PageDashboard
    users/                            # PageListaUsuarios, PageFormularioUsuario,
                                      # PageDetalheUsuario, TabelaUsuarios, users.routes
    tasks/                            # PageListaTarefas, PageFormularioTarefa,
                                      # PageDetalheTarefa, tasks.routes
    not-found/                        # PageNaoEncontrada
```

Aliases de import (`tsconfig.json`): `@app/*`, `@shared/*`, `@features/*`.

## Rotas

| Rota | Tela | Proteção |
|---|---|---|
| `/login` | Login | só para não autenticados |
| `/` | Dashboard | autenticado |
| `/users`, `/users/novo`, `/users/:id`, `/users/:id/editar` | Usuários | autenticado; `:id` valida se existe; formulário avisa se há alterações não salvas |
| `/tasks`, `/tasks/novo`, `/tasks/:id`, `/tasks/:id/editar` | Tarefas | igual a usuários |
| `**` | Página não encontrada | autenticado |

## Rubricas: onde encontrar cada uma

### 1. Angular básico: configuração, data binding, diretivas e componentes

- 1.1 Projeto configurado com Angular CLI e estrutura inicial organizada: `angular.json`, `src/app/app.config.ts`
- 1.2 Componentes com arquivos e responsabilidades organizados: `src/features/dashboard/page-dashboard/page-dashboard.ts`, `src/features/dashboard/page-dashboard/page-dashboard.html`
- 1.3 Data binding para apresentar e atualizar informações: `src/shared/components/campo-busca/campo-busca.html`, `src/features/dashboard/page-dashboard/page-dashboard.html`
- 1.4 Diretivas e eventos para comportamento dinâmico: `src/features/dashboard/page-dashboard/page-dashboard.html`, `src/app/layout/default/layout-principal.html`

### 2. Componentes, serviços, módulos e injeção de dependência

- 2.1 Componentes reutilizáveis e separação de responsabilidades: `src/shared/components/cartao-resumo/cartao-resumo.ts`, `src/shared/components/selo-status/selo-status.ts`
- 2.2 Serviços que centralizam a lógica: `src/app/core/services/notificacao.servico.ts`, `src/app/core/services/usuario-api.servico.ts`
- 2.3 Injeção de dependência e comunicação entre componentes e serviços: `src/app/core/stores/usuarios.store.ts`, `src/shared/components/item-tarefa/item-tarefa.ts`
- 2.4 Organização modular e escalável: `src/app/app.routes.ts`, `src/features/users/users.routes.ts`

### 3. Formulários reativos, APIs e estado

- 3.1 Formulários reativos com validações: `src/features/users/page-formulario-usuario/page-formulario-usuario.ts`, `src/shared/validators/sem-espacos-vazios.ts`
- 3.2 Integração com API via HttpClient: `src/app/core/services/usuario-api.servico.ts`, `src/app/core/services/autenticacao.servico.ts`
- 3.3 RxJS e observables nos fluxos assíncronos: `src/app/core/stores/usuarios.store.ts`, `src/shared/utils/filtro-com-atraso.ts`
- 3.4 Gerenciamento de estado previsível: `src/app/core/stores/usuarios.store.ts`, `src/app/core/stores/tarefas.store.ts`

### 4. Roteamento, UI responsiva e testes

- 4.1 Rotas dinâmicas, guardas e lazy loading: `src/app/app.routes.ts`, `src/app/core/guards/registro-existente.guard.ts`
- 4.2 Interface consistente e responsiva: `src/app/layout/default/layout-principal.html`, `src/features/users/tabela-usuarios/tabela-usuarios.html`
- 4.3 Testes unitários e de integração: `src/app/core/stores/usuarios.store.spec.ts`, `src/app/integration/fluxo-usuarios.spec.ts`
- 4.4 Validação dos fluxos, decisões técnicas e avaliação crítica do uso de IA: `docs/validacao-fluxos.md`, seção "Avaliação crítica do uso de IA" abaixo

## Avaliação crítica do uso de IA

A IA(Kiro) foi utilizada como suporte e apoio, pesquisas com configuração do MCP do angular(https://angular.dev/ai/mcp) para avaliação de melhores prativas junto a documentação.

### Utilização da IA e solicitações em prompts

- Análise de código gerado com SKILL de Reviewer
- Melhor arquitetura com isolamento de responsabilidades
- Gerar testes de integração, fluxo e componentes (foi feita correções depois da criação da v1 de testes com IA)
- Auxilio na utilização do json-server para gerar uma api fake
- Como utilizar json-server para fazer login e ter controle de autenticação via token fake
- Auxilio na criação de docuemntação do projeto do README.md