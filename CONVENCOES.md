# Convenções de código

Resumo de onde cada coisa vai. O que está marcado como **(lint)** é cobrado por
`eslint.config.mjs`; o resto é combinado e vale em revisão.

## Camadas

```
app/  ->  components/  ->  lib/
```

A dependência só desce. **(lint)** O `npm run quality:boundaries` confere de novo pelo caminho resolvido
(pega import relativo) e proíbe ciclo entre módulos; regras em `.dependency-cruiser.cjs`.

- `app/` roteia, lê params, chama o carregamento de dados e compõe. Não guarda
  tipo nem função que outra camada precise.
- `components/` desenha. Recebe dados prontos por props.
- `lib/` é regra, acesso a dados e utilitário. Não importa de `components/` nem
  de `app/`.
- `components/ui/` é o genérico (botão, input, card base): não depende de nenhuma
  entidade. **(lint)**

## Onde mora cada coisa

| O que é | Onde |
|---|---|
| Peça reutilizável de uma entidade (card, filtro, seção) | `components/<entidade>/` |
| Página inteira de uma entidade (`XPage`, `XDetailPage`, `XRoute`) | `components/<entidade>/` |
| Tela transversal, sem entidade (busca, calendário, hub) | `components/busca/`, `components/calendario/`, `components/guias/` (uma pasta por tela) |
| Peça usada por **uma** rota só | `app/<rota>/components/` |
| Dados e regra de **uma** rota só | `app/<rota>/lib/` |
| Regra ou acesso a dados compartilhado | `lib/<dominio>/` |
| Genérico sem entidade | `components/ui/` |

Regra de decisão: comece pela pasta da rota. Só suba para `components/<entidade>/`
ou `lib/<dominio>/` quando uma segunda rota precisar.

## Camadas de `components/`

1. **Peças básicas (`components/ui/`)**: não conhecem artista, grupo, produção nem loja. Recebem tudo por props.
   Só podem depender de `providers`, `navegacao`, `i18n`, `seo` e `blocks`; o `depcruise` falha o CI se
   alguém quebrar isso (regra `ui-nao-importa-dominio`).
   Anúncios moram em `components/anuncios/`, o quiz em `components/quiz/` e a loja (`Loja*`, `StoreCard`,
   `store-card/`) em `components/loja/`.
   A antiga pasta `features/` não existe mais: conta (painel, perfil, listas) em `components/conta/`, busca em
   `components/busca/`, calendário em `components/calendario/`, catálogo localizado em `components/catalogo/`, hub de
   guias em `components/guias/`. Pasta nova precisa de um dono claro; "misc" e "features" não entram.
2. **Cartões por entidade**: uma família por endereço (tabela abaixo).
3. **Blocos de conteúdo (`components/blocks/`, endereço próprio e separado das entidades)**: recebem dado pronto e servem a mais de um tipo de página. Se duas ou mais entidades
   mostram o mesmo tipo de bloco (discografia, métricas, capítulos, prêmios, relacionados), ele é compartilhado,
   com um adaptador pequeno por entidade; o que é só de uma página fica na pasta dela.
   Contrato de todo bloco compartilhado: props tipadas (nada de `any`), sem busca de dados, sem texto fixo de uma
   entidade (rótulos chegam por props ou i18n), opções para as particularidades de cada página, teste próprio e
   uma linha na tabela "Uma família, um endereço". `components/blocks/` não importa pastas de entidade (regra
   `blocks-nao-importa-dominio`); quem converte o dado da entidade em props é um adaptador em `lib/<entidade>/`.
4. **Páginas** (`app/` e `<Entidade>Detail`): só compõem blocos, sem lógica de dados.

Medição de 02/01/2027 (60 páginas, 527 componentes alcançados): 84 componentes aparecem em 3 ou mais tipos de
página. Anúncio, loja e quiz saíram de `ui/` (eram o que mais se repetia ali). Fora dela, a ficha
de artista e a de grupo dividem cerca de 17 blocos `Group*` (discografia, métricas, capítulos, troféus, Spotify…)
que vivem na pasta de grupos; são os primeiros candidatos a bloco compartilhado.

## Desenho dos blocos de perfil

A página de ficha (artista, grupo, agência, produção) é uma **receita**: uma lista ordenada de blocos
(`ProfileBlockDef`: `id`, `nav`, `present`, `weight`, `render`). Três peças, cada uma no seu lugar:

1. **Bloco** (`components/blocks/`): componente puro. Recebe dado pronto, `accent`, rótulo e textos opcionais;
   sem dado vazio devolve `null`; sem busca, sem texto fixo de entidade.
2. **Adaptador** (`lib/<entidade>/`): converte o dado da entidade nas props do bloco (ex.: acervo de grupo em
   `AlbumDaDiscografia[]`). É o único lugar que conhece os dois lados.
3. **Receita da página** (`components/profiles/`): escolhe os blocos por `id`, na ordem e com o peso da
   entidade. Duas entidades que mostram o mesmo bloco usam o **mesmo `id`** (âncora, navegação e medição
   `data-bloco` iguais em todas).

Variação por natureza da página entra por opção do bloco, nunca por cópia:
- `weight` (`spine`, `pillar`, `reference`) muda o ritmo vertical; o bloco não sabe de qual entidade veio;
- densidade e textos (`compacto`, rótulos por props ou i18n do bloco) cobrem o que muda de página para página;
- o que só uma entidade tem entra por espaço extra (`children`, `rodape`), não por `if (entidade)` dentro do bloco.

Cada bloco novo ou movido para `components/blocks/` precisa de: props tipadas, um teste de contrato (vazio devolve
`null`; dado mínimo renderiza sem erro; as opções de cada página cobertas) e uma linha na tabela abaixo.

## Uma família, um endereço

Componente parecido não se copia: vira **uma família** com um só endereço, onde ficam o componente, as
variantes e a **lógica que só ele usa** (formatação, escolha de destaque, textos). Mudou a regra? Muda num
lugar só. Quem precisa de algo a mais passa uma opção (prop ou textos opcionais); nunca se corta
informação de uma página para padronizar. Sem a opção, o componente fica enxuto.

| Família | Endereço | Lógica que mora junto |
|---|---|---|
| Cartão de produção | `components/productions/ProductionCard.tsx` | `lib/productions/cartao.ts` (`ganchoProducao`), `lib/productions/nota.ts` (`formatarNota`) |
| Cartão de artista | `components/artists/ArtistCard.tsx` | `lib/artists/cartao.ts` (`destaqueDe`, `grupoDe`) |
| Cartão de grupo | `components/groups/lista/GroupTile.tsx` (opções: `emAltaVisivel`, `cor`, `textos.status`, `textos.desde`; a página da agência usa as três últimas) | `lib/groups/cartao.ts` (`metaTipoAno`, `fandomValido`) |
| Cartão de integrante | `components/groups/integrante/CartaoDeIntegrante.tsx` (`completo`, `ficha`, `formacao`) | — |
| Selo "em alta" | `components/ui/SeloEmAlta.tsx` | `lib/constants/em-alta` |
| Estado vazio | `components/ui/EmptyState.tsx` | — |
| Player do Spotify | `components/blocks/PlayerSpotify.tsx` | `toSpotifyEmbedUrl` |
| Cartão da loja | `components/loja/StoreCard.tsx` + `ui/store-card/` | preço e queda |
| Cabeçalho de seção | `components/ui/BlockHeader.tsx` | — |
| Divisor numerado | `components/ui/DivisorNumerado.tsx` | — |
| Paginação | `components/ui/Pagination.tsx` | `janelaDePaginas` |
| Chip e pílula de filtro | `lib/ui/listagem.ts` (`chipListagem`, `chipCompacto`, `pilulaFiltro`) | — |
| Métricas-chave (com número em destaque) | `components/blocks/MetricasChave.tsx` (serve artista e grupo) | `components/blocks/NumeroEmDestaque.tsx` |
| Números-chave em grade emoldurada (agência) | `components/blocks/GradeDeNumeros.tsx` (adaptador: `AgencyKeyMetrics`) | o de artista e grupo é o `MetricasChave` |
| Artigos relacionados (artista e grupo / produção) | `components/blocks/PostsRelacionados.tsx` / `components/blocks/ArtigosEmCartoes.tsx` (adaptador: `ProductionBlogGrid`) | destaque grande + grade de 2, ou 3 cartões: jeitos de ler de cada página |
| Capítulos da história e citação destacada | `components/blocks/CapitulosDaHistoria.tsx`, `components/blocks/CitacaoDestacada.tsx` (servem artista, grupo e empresa) | `components/blocks/SobreposicaoDeGrao.tsx` |
| Breadcrumb (JSON-LD) | `components/seo/BreadcrumbJsonLd.tsx` | `lib/seo/jsonld` |
| Link que abre em outra aba | `components/ui/LinkExterno.tsx` (tipos: normal, nofollow, patrocinado, patrocinado-nofollow, perfil) | um teste barra `target="_blank"` escrito à mão |
| Rótulo curto em caixa alta (eyebrow) | utilitários `rotulo` (10 px) e `rotulo-md` (11 px) em `styles/globals.css`; cor e margem por classe | um teste barra a receita longa `font-mono text-[10px] font-black uppercase tracking-[…]` |
| Cor de destaque da entidade | `comDestaque(accent)` de `lib/ui/corDeDestaque.ts` no elemento e `text-(--ac)`, `border-(--ac)`, `bg-(--ac)` por classe | um teste barra `style={{ color|borderColor|background: accent }}` (2 exceções anotadas no teste) |
| Carregar e montar os dados de uma página (chamadas a `lib/wordpress`, metadados) | `lib/<entidade>/` (ex.: `lib/agencies/carregarAgencia.ts`, `lib/groups/montarDetalhe.ts`, `lib/layout/montarNavegacao.ts`); o componente recebe o resultado por props | um teste barra arquivo `carregar*` ou `montar*` dentro de `components/` |
| Seção de ficha (âncora, filete e espaço vertical) | utilitários `secao-ficha` (artista) e `secao-ficha-compacta` (grupo) em `styles/globals.css` | um teste barra a receita `scroll-mt-28 border-t border-border py-…` |
| Bloco que abre e fecha (botão "ver ficha completa", link "ver mais / ver menos") | `components/ui/Expansivel.tsx` (`<details>` nativo; `resumo`, `resumoAberto`, `resumoClassName`) | teste de contrato do componente |
| Pílula de informação do cabeçalho de ficha (categoria, região, site) | utilitários `pilula` e `pilula-positiva` em `styles/globals.css`; cor do texto e hover por classe | um teste barra a receita longa `px-3 py-1 rounded-full border … font-mono text-sz-11` |
| Botão e link-botão (contorno, destaque, cheio) | utilitários `botao-contorno` (h-11), `botao-destaque` e `botao-cheio` (h-12) em `styles/globals.css` | um teste barra as receitas longas `touch-target … h-1N … border …` |
| Tamanho de texto de 10 a 28 px | tokens `text-sz-10` … `text-sz-28` em `tailwind.config.ts` (só `font-size`, sem altura de linha) | um teste barra `text-[Npx]` para esses tamanhos; acima de 28 px segue livre |
| HTML que vem do WordPress (texto de ficha, artigo, legenda) | `components/ui/HtmlDoWordPress.tsx` | um teste barra `dangerouslySetInnerHTML` fora dele e dos arquivos de JSON-LD, CSS e scripts do site |
| Discografia | `components/blocks/Discografia.tsx` (tipo `AlbumDaDiscografia`; serve artista e grupo) | — |
| Degradê sem foto | `lib/ui/gradienteDoNome.ts` | — |

Antes de criar um componente novo, procure a família aqui. Ao unificar, liste o que o antigo mostra e confira
no novo (`node scripts/olhar.mjs --comparar` ajuda), e inclua a família nesta tabela.

### Parecem iguais, mas não são (não unificar)

Conferido em 02/01/2027, com o código lado a lado. Cada par abaixo compartilha no máximo o aspecto geral, não o dado nem o desenho.

| Par | Por que ficam separados |
|---|---|
| `AgencyHistory` e `CapitulosDaHistoria` | Só o cabeçalho (rótulo, título, introdução, contador de anos) se repete. Os capítulos da agência têm imagem, link da fonte, link do perfil do grupo e âncoras `capitulo-N`; os do artista e do grupo têm citação sobre a foto e fundo desfocado. |
| `AgencyAchievements` e `MuralDeTrofeus` | O da agência recebe frases de conquista; o mural recebe curiosidades classificadas por categoria com ícone. |
| `AgencyMilestones` | Linha do tempo vertical de ano e descrição, sem equivalente em `blocks/`. |
| `LojaArtista` e `LojaGrupo` | São idênticos, mas a loja é área de receita: só unificar com aval do dono (agora há testes). |

Antes de propor unificar um par novo: ler os dois lado a lado, listar o que cada um mostra e só seguir se o dado for o mesmo.

## Padrão de página de detalhe

Modelo: `app/(site)/agencies/[slug]/`.

- `page.tsx`: `generateMetadata` e a composição das seções. Sem lógica de dados.
- `lib/carregar<Entidade>.ts`: busca e deriva tudo; devolve `null` quando não
  existe (a página chama `notFound()`).
- `lib/metadata.ts`: título, descrição e imagem social.
- `components/<Entidade><Secao>.tsx`: uma seção por arquivo; recebe `view`.

## Páginas de listagem

Use `lib/listagem` (paginação, URL canônica, robots). A página sem filtro é
**estática**; filtro, paginação e busca vão para `<lista>/filtrado` por rewrite em
`next.config.mjs` (as chaves ficam lá, em `chavesDasListagens`). Ler `searchParams`
na página principal a torna dinâmica e `no-store`.

Controles de filtro leem a query no evento (`queryAtual()`), nunca com
`useSearchParams()` no render: em página estática isso exige Suspense e o
conteúdo só chega no cliente.

## Textos de interface

Texto visível não fica literal no JSX: vai para `messages/pt` e `messages/en` e
entra por `next-intl`. O `eslint.config.mjs` proíbe literal em JSX nas pastas já
extraídas (hoje `components/i18n`, `components/layout`, `components/auth`, `components/institucional` e `components/home`); a lista só cresce. Ao
extrair uma pasta, acrescente-a lá no mesmo PR, e rode
`npm run i18n:lock -- --write` depois de revisar o EN.

## Nomes

- Componentes: `PascalCase.tsx`, um por arquivo, nome igual ao export. O nome do arquivo é único em `components/` (um teste barra repetição); exceções: `Secao*` das fichas e `comum.tsx` de cada pasta.
- Módulos de `lib/`: arquivo novo em `camelCase.ts` ou, melhor, dentro de uma
  pasta de domínio; não crie arquivo solto na raiz de `lib/`.
- Testes ao lado do arquivo: `X.test.ts(x)`.
- Idioma: termos de domínio do negócio em português (`listagem`, `carregarAgencia`);
  termos técnicos em inglês (`view`, `props`). Não renomeie em massa.

## Refatoração

Um passo por PR, sem mudar comportamento. Em página renderizada, compare o HTML
antes e depois em páginas reais; para rotas estáticas, confira `cache-control`
após o deploy.
