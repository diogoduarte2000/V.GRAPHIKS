# V.GRAPHIKS — Sanity Studio

O Studio é local; os conteúdos e imagens ficam no Sanity Content Lake. Falta associar o Project ID real. Não há tokens no frontend.

## Associar

1. Criar/selecionar um projeto em https://www.sanity.io/manage e um dataset público (por exemplo `production`).
2. Copiar `cms/.env.example` para `cms/.env` e preencher `SANITY_STUDIO_PROJECT_ID` e `SANITY_STUDIO_DATASET`.
3. Copiar `.env.example` da raiz para `.env.local` e preencher os mesmos identificadores em `VITE_SANITY_PROJECT_ID` e `VITE_SANITY_DATASET`.
4. Nas definições API / CORS do Sanity, permitir `http://127.0.0.1:5173` para leitura pública sem credenciais e `http://127.0.0.1:3333` para o Studio autenticado. Adicionar os equivalentes localhost apenas se os usares.
5. Na raiz: `npm run cms`. Abrir http://127.0.0.1:3333 e iniciar sessão com a tua conta Sanity. Reiniciar o Vite após alterar as variáveis.

## Publicar

No Studio, abrir **Projetos** e escolher **Todos os projetos**, **Websites**, **Logótipos** ou **Identidade visual**. Cada projeto é um documento independente. Preencher título, slug, origem (cliente real ou conceptual), descrição e capa. Para um website, indicar o **Link do site final**; para um logótipo ou identidade, esse campo não é exigido. Os campos opcionais **Instagram**, **X / Twitter** e **Behance** só geram ligações no caso de estudo quando têm um URL válido. Ativar **Mostrar em Projetos Selecionados** para mostrar o cartão na homepage e publicar.

LEXORA, FORMA, VOLTA e Mussulanda estão preparados em `seed-projects.json`. Numa conta com acesso de edição ao projeto Sanity, executar `npx sanity documents create seed-projects.json --missing` dentro de `cms/`. O comando cria apenas documentos ausentes. Depois, abrir a Mussulanda no Studio, carregar `../public/images/mussulanda-logo.webp` no campo **Capa** e publicar. Os quatro projetos mantêm as capas locais enquanto nenhuma capa estiver carregada no CMS. Se o Studio indicar que a conta não é membro do projeto, adicionar a conta nas definições de membros do Sanity antes de importar.

O frontend lê documentos publicados, ordenados por ordem e título. A opção de destaque controla a presença na homepage. Os quatro projetos iniciais têm cópias locais para funcionar sem rede; quando existir um documento publicado com o mesmo slug, o texto e a capa carregada no Sanity substituem o conteúdo local. O site completo de um projeto continua a viver no seu próprio endereço; o CMS gere o cartão, o caso de estudo e o link. Novos websites usam o modelo de caso de estudo comum, enquanto logótipos e identidades mostram a peça visual sem simular um site.

`npm test` e `npm run build` verificam o frontend. `npm run cms:build` compila o Studio depois de configurar o Project ID. Datasets privados exigem um backend autenticado, nunca um token VITE_*.

A implementação Strapi anterior foi parada e guardada em `.strapi-backup.local/`, ignorada pelo Git, para preservar os dados locais. Já não é usada pelos comandos nem pelo site.

Documentação: https://www.sanity.io/docs/studio/configuration

## Project records (November 2026)

Five public project documents use root IDs with hyphens, including `project-forest`. The prior namespaced documents remain in place with a `migratedTo` field and are excluded from the Studio lists and frontend query. `migrate-public-projects.js` records the migration. Do not re-import legacy dot-separated IDs. FOREST is a fictional website concept, with its own category and cover.
