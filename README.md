# Job Tracker

Um quadro kanban para acompanhar candidaturas de emprego: cada vaga é um card
que percorre as etapas do processo seletivo (**Interessado → Aplicado → Em
processo → Oferta → Encerrado**), com uma linha do tempo de eventos por vaga
e histórico automático a cada mudança de etapa.

**Deploy:** [job-tracker-beige-five.vercel.app](https://job-tracker-beige-five.vercel.app/)

## Screenshots

|                                Board                                |                             Board (dark mode)                             |
| :-----------------------------------------------------------------: | :-----------------------------------------------------------------------: |
| ![Board do Job Tracker em modo claro](docs/readme-assets/board.png) | ![Board do Job Tracker em modo escuro](docs/readme-assets/board-dark.png) |

|                                               Detalhe da vaga                                               |                                   Login                                   |
| :---------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------: |
| ![Tela de detalhe de uma vaga, com stepper de etapas e linha do tempo](docs/readme-assets/vaga-detalhe.png) | ![Tela de login com e-mail/senha ou Google](docs/readme-assets/login.png) |

## Funcionalidades

- **Board kanban** com colunas fixas de etapa; cada card mostra empresa,
  cargo e (quando aplicável) data da candidatura.
- **Detalhe da vaga**: formulário completo (empresa, cargo, etapa, data da
  aplicação, salário, local/modalidade, origem, link, descrição).
- **Linha do tempo por vaga**: eventos manuais (ex: "Entrevista técnica") e
  eventos automáticos gerados ao mudar a etapa (ex: "Movido para Aplicado").
- **Autenticação própria** (e-mail/senha com sessão em cookie + bcrypt) e
  **login com Google** via OAuth.
- **Modo claro/escuro** com preferência persistida.

## Stack

- **Next.js 14** (Pages Router) + `next-connect` para as rotas de API
- **JavaScript** (sem TypeScript), imports absolutos a partir da raiz
- **PostgreSQL** via `pg` puro (sem ORM) + `node-pg-migrate` para migrações
- **Autenticação própria**: sessão por cookie persistida no banco, senha com
  `bcryptjs` + pepper; login social com Google via `arctic`
- **Tailwind CSS** na UI, **SWR** para data fetching no client
- **Jest** com testes de integração reais contra Postgres (via Docker) —
  todo endpoint nasce com teste de sucesso e de erro antes do código
- **Docker Compose** para o Postgres de desenvolvimento/teste
- **Husky + Commitlint + Commitizen** (Conventional Commits) e ESLint/Prettier
- Deploy contínuo na **Vercel**

## Arquitetura

Padrão MVC simples: `models/` concentra regra de negócio e SQL, os
controllers ficam em `pages/api/v1/`, e as views em `pages/` + `components/`.
Todo erro de API segue o formato padronizado
`{ name, message, action, status_code }`.

## Rodando localmente

```bash
npm install
npm run services:up          # sobe o Postgres via Docker
npm run migrations:up        # aplica as migrações
npm run dev                  # sobe o Next.js em http://localhost:3000
```

Para rodar os testes (sobe os serviços, roda o Next.js e o Jest juntos):

```bash
npm test
```

## Autor

[Yunguer Dvorak Mendes](https://www.yunguer.dev.br) — [GitHub](https://github.com/Yunguer) · [LinkedIn](https://www.linkedin.com/in/yunguer-dvorak/)
