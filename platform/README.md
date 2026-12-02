# Mixium — plataforma web (`platform/`)

Front-end e camada de contas da plataforma Mixium: catálogo de ferramentas,
autenticação, perfis e painel. Stack: **Next.js 16 (App Router) + TypeScript +
Supabase + GSAP/ScrollTrigger**.

> Esta pasta é independente. **Nada na raiz do repositório é alterado**
> (`app.py`, `routes.py`, `models.py`, `db_connect.py`, `templates/`,
> `requirements.txt` e `railway.toml` pertencem à ferramenta do Enrico).

## Rodar localmente

```bash
cd platform
cp .env.example .env.local   # preencha as variáveis do Supabase 
npm install                  # se não estiver com a pasta node modules aparecendo dentro da pasta platform
npm run dev                  # http://localhost:3000
```

Sem variáveis do Supabase o site sobe normalmente (páginas públicas, catálogo
vazio); apenas login, ferramentas específicas (como a calculadora de ipt do enrico) e perfil ficam indisponíveis.

## Banco de dados (Supabase compartilhado)

O projeto Supabase já contém o banco do Enrico. Por isso:

- **Todo objeto da plataforma usa o prefixo `mixium_`** (tabelas, tipos,
  funções, gatilhos, índices, políticas). Os nomes de tabelas ficam
  centralizados em `src/lib/tables.ts`; nunca use nomes soltos no código.
- A migração `supabase/migrations/0001_mixium_platform_base.sql` é **aditiva e
  idempotente**: não altera nem lê tabelas existentes e não cria gatilhos em
  `auth.users`.
- O perfil (`mixium_profiles`) é criado no primeiro salvamento em `/perfil`, não
  por gatilho, para nunca interferir no cadastro de outros sistemas do projeto.

Ordem sugerida: revise e rode `0001_mixium_platform_base.sql`,
`0002_enrico_concrete_data_api.sql` e `0003_enrico_temporary_public_access.sql`
no SQL Editor do projeto Supabase que contém o dump. As migrações não importam
o dump: elas pressupõem que suas tabelas já existem.

A rota `/laboratorio` mantém as telas de consulta e cadastro do banco técnico.
As calculadoras independentes ficam no catálogo `/ferramentas`, como cards de
módulos. A migração `0003` do modo temporário de teste permite acesso sem login,
mas deixa as seis tabelas técnicas legíveis, editáveis e apagáveis por qualquer
visitante. Ao encerrar os testes, execute o bloco **REVERSÃO DO MODO PÚBLICO**
no fim de `0003`; não publique esse modo em produção.

## Módulos de cálculo Python

A API FastAPI fica em `backend/`. O primeiro módulo é `ipt-epusp`; o catálogo de
`/ferramentas` cria um card para cada módulo retornado pela API, e a mesma página
genérica renderiza qualquer schema Pydantic. Para iniciar, consulte
[`backend/COMO_CRIAR_MODULO.md`](backend/COMO_CRIAR_MODULO.md). Configure a URL
privada do PostgreSQL em `backend/.env` e a URL pública da API em
`NEXT_PUBLIC_MODULES_API_URL`. A migração Alembic `backend/alembic/versions/0001_create_mixium_calculations.py`
cria a tabela comum de histórico, com entradas e saídas em JSONB.

## Isolamento das ferramentas de terceiros

O layout raiz (`src/app/layout.tsx`) é mínimo e **não importa CSS nem JS**. Todo o
visual, o GSAP e o ScrollTrigger pertencem ao grupo de rotas `(site)`.

1. **Ferramentas rodam em `<iframe sandbox>`** (`src/components/tools/ToolFrame.tsx`),
   sem receber CSS/JS da plataforma.
2. **`allow-same-origin` só é concedido a ferramentas de origem diferente** da
   plataforma. Defina `NEXT_PUBLIC_SITE_URL`; sem ela, o sandbox é sempre
   estrito. Script + same-origin na mesma origem permitiria escapar do sandbox e
   ler a sessão do usuário.
3. **Só URLs `https`** são embutidas (`src/lib/tools.ts`).
4. **CSS da plataforma é escopado**: variáveis `--mx-*`, classes `mx-*` e
   resets dentro de `:where(.mx-app)`, sem seletores globais de elemento.
5. **GSAP entra por um único módulo** (`src/lib/gsap.ts`) e só nos componentes
   da plataforma. Sem smooth scroll global.
6. Se algum dia uma ferramenta for hospedada **dentro** deste app, ela deve ficar
   em um grupo de rotas próprio, com layout próprio, fora de `(site)`.

Recomendação para produção: servir ferramentas de um subdomínio (ex.:
`tools.mixium.app`).

## Estrutura

```
platform/
├─ supabase/migrations/     SQL da plataforma (prefixo mixium_)
└─ src/
   ├─ app/
   │  ├─ layout.tsx         raiz mínima (sem CSS/JS)
   │  ├─ (site)/            plataforma: home, sobre, ferramentas, contato,
   │  │                     entrar, painel, perfil
   │  └─ auth/callback/     confirmação de e-mail
   ├─ components/           site/ home/ tools/ auth/ profile/
   ├─ lib/                  supabase/, data/, tables.ts, tools.ts, gsap.ts
   ├─ styles/               tokens.css (tema), base.css, components.css
   └─ proxy.ts              renova sessão e protege /painel e /perfil
```

## Design

Paleta derivada do CEPIN-CIS, só copiei e colei (cores: verde `#07240f` sobre cinza-azulado `#e1e9eb`, tema
escuro `#0b110d` / `#85bf9a`), com tema alternável salvo em `localStorage`
(`mixium-theme`). Tipografia: Aldrich (títulos) e Chivo (texto). O hero é uma
seção transversal de concreto em SVG animada com GSAP; o fluxo "Do material ao
laudo" usa ScrollTrigger com pin. Movimento reduzido é respeitado.

## Deploy (Railway)

Crie um **serviço novo** apontando para este repositório com *Root Directory*
`platform/`. Não reutilize nem edite o `railway.toml` da raiz (é da ferramenta
do Enrico para linkar no railway já existente). Variáveis: as quatro de `.env.example`.

## Próximos passos

- Envio e revisão de ferramentas por usuários (fluxo `draft → pending → published`).
- Notificações, área de administração e workspaces.
- CSP com `frame-src` restrito às origens de ferramentas aprovadas.
