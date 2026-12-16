# Idioma no site: onde cada coisa mora

Todo idioma leva prefixo no endereço (`/pt`, `/en`, `/es`, `/ja`). A única exceção é a home em português, em `/`.

| Preciso de | Use | Nunca |
|---|---|---|
| Lista de idiomas, idioma padrão | `idiomas.mjs` | lista própria em página |
| Caminho de uma rota | `href(rota, params, locale)` (`routes.ts`) | montar `/${locale}/...` |
| Endereço absoluto | `urlPublica(caminho, locale)` (`url-publica.ts`) | `${SITE_URL}/pagina` |
| Link na página | `components/i18n/LocalizedLink` | `next/link` ou `<a href="/...">` |
| Links dentro do texto do WordPress | `localizarLinksEm` (`localizar-caminho.ts`) | |
| hreflang | `buildAlternates`, `hreflangDe`, `comPt` (`alternates.ts`) | objeto `languages` à mão |
| Comparar o caminho atual com um link | `semPrefixoPt` (`endereco-pt.mjs`) | comparar `pathname` direto |
| Página nova em português | uma linha em `rotas-migradas.mjs` (rewrite e redirecionamento saem dela) | |

## Regras do hreflang
- Cada página se declara e declara as outras versões com o mesmo conjunto (ida e volta).
- Português: `pt-BR`, `pt` e `x-default` apontam para a mesma URL.
- Página que só existe em português também se declara.
- Nunca apontar para página `noindex`, 404 ou redirecionamento.
- O sitemap repete o que a página declara.

`enderecos-publicos.test.ts` reprova as formas erradas mais comuns.
